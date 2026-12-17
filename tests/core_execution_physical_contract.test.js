const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const physical = require('../CoreExecutionPhysicalContract.gs');

function sha256(value) {
  return crypto.createHash('sha256').update(String(value), 'utf8').digest('hex');
}

test('approved physical headers are exact and ordered', () => {
  assert.equal(physical.pmsCorePhysicalAssertHeaders(
    'API_Request_Ledger', physical.PMS_CORE_PHYSICAL_HEADERS.API_Request_Ledger), true);
  const wrong = physical.PMS_CORE_PHYSICAL_HEADERS.Audit_Logs.slice().reverse();
  assert.throws(() => physical.pmsCorePhysicalAssertHeaders('Audit_Logs', wrong), /PHYSICAL_HEADER_MISMATCH/);
  assert.throws(() => physical.pmsCorePhysicalAssertHeaders('Unknown', []), /UNKNOWN_PHYSICAL_TABLE/);
});

test('request row uses canonical actor snapshot and response evidence columns only', () => {
  const row = physical.pmsCorePhysicalBuildRequestRow({
    requestId:'REQ-1',scopeKey:'scope',endpoint:'CoreExecution.create.Module',
    idempotencyKey:'idempotency-key-0001',payloadFingerprint:'fingerprint',
    status:'COMPLETED',responseJson:'{"ok":true}',createdAt:'2026-12-16T00:00:00Z',
    actorUserId:'USR-1',actorIdentitySnapshot:'User One'
  });
  assert.deepEqual(Object.keys(row), physical.PMS_CORE_PHYSICAL_HEADERS.API_Request_Ledger);
  assert.equal(row.Actor_User_ID, 'USR-1');
  assert.equal(row.Actor_Identity_Snapshot, 'User One');
  assert.equal(row.Actor_ID, undefined);
  assert.equal(row.Response_Evidence_ID, '');
  assert.throws(() => physical.pmsCorePhysicalBuildRequestRow({
    requestId:'REQ-2',scopeKey:'scope',endpoint:'endpoint',idempotencyKey:'key',
    payloadFingerprint:'fp',status:'COMPLETED',createdAt:'now',
    actorUserId:'USR-1',actorIdentitySnapshot:'snapshot'
  }), /EXACTLY_ONE_RESPONSE_REPRESENTATION/);
});

test('request row permits an empty idempotency key for non-idempotent intents', () => {
  const row = physical.pmsCorePhysicalBuildRequestRow({
    requestId:'REQ-NON-IDEMPOTENT',scopeKey:'scope-unique',endpoint:'apiExportScopedDatasetCsv',
    idempotencyKey:'',payloadFingerprint:'f'.repeat(64),status:'IN_PROGRESS',
    createdAt:'2026-12-17T00:00:00.000Z',actorUserId:'USR-1',
    actorIdentitySnapshot:'User One',projectId:'PRJ-1'
  });
  assert.equal(row.Idempotency_Key,'');
});

test('operation row uses evidence references and canonical actor fields', () => {
  const row = physical.pmsCorePhysicalBuildOperationRow({
    operationId:'OP-1',requestId:'REQ-1',operationSequence:1,attemptNumber:1,
    entityKey:'Modules',entityId:'MOD-1',projectId:'PRJ-1',actionKey:'create',
    actorUserId:'USR-1',actorIdentitySnapshot:'User One',afterEvidenceId:'E-AFTER',
    afterImageHash:'hash-after',createdAt:'now'
  });
  assert.deepEqual(Object.keys(row), physical.PMS_CORE_PHYSICAL_HEADERS.Core_Execution_Operation_Journal);
  assert.equal(row.Before_Image_JSON, undefined);
  assert.equal(row.Actor_ID, undefined);
  assert.equal(row.After_Image_Evidence, 'E-AFTER');
  assert.throws(() => physical.pmsCorePhysicalBuildOperationRow({
    operationId:'OP-2',requestId:'REQ-1',operationSequence:1,attemptNumber:1,
    entityKey:'Modules',entityId:'MOD-1',actionKey:'edit',actorUserId:'USR-1',
    actorIdentitySnapshot:'User One',afterEvidenceId:'E-AFTER',afterImageHash:'hash-after',createdAt:'now'
  }), /BEFORE_IMAGE_EVIDENCE_REQUIRED/);
});

test('operation transitions reject skipped or repeated terminal states', () => {
  assert.equal(physical.pmsCorePhysicalAssertOperationTransition('', 'PREPARED'), true);
  assert.equal(physical.pmsCorePhysicalAssertOperationTransition('PREPARED', 'APPLIED'), true);
  assert.equal(physical.pmsCorePhysicalAssertOperationTransition('APPLIED', 'COMMITTED'), true);
  for (const prior of ['PREPARED','APPLIED','ROLLBACK_FAILED','RECONCILIATION_REQUIRED']) {
    assert.equal(physical.pmsCorePhysicalAssertOperationTransition(prior,'ROLLED_BACK'),true);
  }
  assert.throws(() => physical.pmsCorePhysicalAssertOperationTransition('PREPARED', 'COMMITTED'), /INVALID_OPERATION_TRANSITION/);
  assert.throws(() => physical.pmsCorePhysicalAssertOperationTransition('COMMITTED', 'ROLLED_BACK'), /INVALID_OPERATION_TRANSITION/);
});

test('event row is append-only projection data with actor snapshot', () => {
  const row = physical.pmsCorePhysicalBuildEventRow({
    eventId:'EV-1',operationId:'OP-1',priorStatus:'PREPARED',newStatus:'APPLIED',
    actorUserId:'USR-1',actorIdentitySnapshot:'User One',createdAt:'now',
    details:{phase:'entity-write'}
  }, 'OPERATION');
  assert.deepEqual(Object.keys(row), physical.PMS_CORE_PHYSICAL_HEADERS.Core_Execution_Operation_Events);
  assert.equal(row.Actor_User_ID, 'USR-1');
  assert.equal(row.Event_Details, '{"phase":"entity-write"}');
  assert.throws(() => physical.pmsCorePhysicalBuildEventRow({
    eventId:'EV-2',operationId:'OP-1',priorStatus:'PREPARED',newStatus:'COMMITTED',
    actorUserId:'USR-1',actorIdentitySnapshot:'User One',createdAt:'now'
  }, 'OPERATION'), /INVALID_OPERATION_TRANSITION/);
});

test('evidence chunking preserves Unicode surrogate pairs and verifies reconstruction', () => {
  const payload = 'Project 😀 – 日本語 – Sub-Task';
  const rows = physical.pmsCorePhysicalCreateEvidence({
    evidenceId:'E-1',ownerType:'REQUEST',ownerId:'REQ-1',payloadKind:'RESPONSE_JSON',
    payload:payload,chunkSize:5,createdAt:'now'
  }, {sha256});
  assert.ok(rows.length > 1);
  rows.forEach(row => {
    assert.equal(/[\uD800-\uDBFF]$/.test(row.Payload_Chunk), false);
    assert.equal(/^[\uDC00-\uDFFF]/.test(row.Payload_Chunk), false);
  });
  const rebuilt = physical.pmsCorePhysicalReconstructEvidence(rows, {sha256});
  assert.equal(rebuilt.payload, payload);
  assert.equal(rebuilt.ownerType, 'REQUEST');
  assert.equal(rebuilt.payloadKind, 'RESPONSE_JSON');
});

test('evidence rejects missing, duplicated, reordered and corrupt chunks', () => {
  const rows = physical.pmsCorePhysicalCreateEvidence({
    evidenceId:'E-2',ownerType:'OPERATION',ownerId:'OP-1',payloadKind:'AFTER_IMAGE',
    payload:'{"hello":"world"}',chunkSize:4,createdAt:'now'
  }, {sha256});
  assert.throws(() => physical.pmsCorePhysicalReconstructEvidence(rows.slice(1), {sha256}), /CHUNK_COUNT_MISMATCH/);
  const duplicate = rows.concat([rows[0]]);
  assert.throws(() => physical.pmsCorePhysicalReconstructEvidence(duplicate, {sha256}), /CHUNK_COUNT_MISMATCH/);
  const corrupt = rows.map(row => Object.assign({}, row));
  corrupt[0].Payload_Chunk += 'x';
  assert.throws(() => physical.pmsCorePhysicalReconstructEvidence(corrupt, {sha256}), /CHUNK_HASH_MISMATCH/);
});

test('audit row uses canonical fields and rejects incomplete attribution', () => {
  const row = physical.pmsCorePhysicalBuildAuditRow({
    auditId:'AUD-1',occurredAt:'now',actorUserId:'USR-1',actorIdentitySnapshot:'User One',
    resourceKey:'Modules',entityKey:'Modules',entityId:'MOD-1',projectId:'PRJ-1',
    actionKey:'create',afterEvidenceId:'E-AFTER',reason:'Create module',
    requestId:'REQ-1',operationId:'OP-1'
  });
  assert.deepEqual(Object.keys(row), physical.PMS_CORE_PHYSICAL_HEADERS.Audit_Logs);
  assert.equal(row.Actor_ID, undefined);
  assert.throws(() => physical.pmsCorePhysicalBuildAuditRow({
    auditId:'AUD-2',occurredAt:'now',actorUserId:'USR-1',actorIdentitySnapshot:'User One',
    resourceKey:'Modules',entityKey:'Modules',entityId:'MOD-1',actionKey:'create',
    afterEvidenceId:'E-AFTER',requestId:'REQ-1',operationId:'OP-2'
  }), /AUDIT_REQUIRED_FIELD:reason/);
});

test('audit append verifies unique Operation_ID and resolves ambiguous persisted write without retry', () => {
  const rows = [];
  let appends = 0;
  const port = {
    findAuditByOperationId(id) { return rows.find(row => row.Operation_ID === id) || null; },
    findAuditById(id) { return rows.find(row => row.Audit_ID === id) || null; },
    appendAuditRow(row) { appends++; rows.push(JSON.parse(JSON.stringify(row))); throw Error('WRITE_RESPONSE_LOST'); }
  };
  const expected = {
    Audit_ID:'AUD-3',Occurred_At:'now',Actor_User_ID:'USR-1',
    Actor_Identity_Snapshot:'User One',Resource_Key:'Modules',Entity_Key:'Modules',
    Entity_ID:'MOD-1',Project_ID:'PRJ-1',Action_Key:'create',
    Before_Image_Evidence_ID:'',After_Image_Evidence_ID:'E-AFTER',
    Reason:'Create module',Request_ID:'REQ-1',Operation_ID:'OP-3'
  };
  const actual = physical.pmsCorePhysicalAppendUniqueAudit(port, expected);
  assert.deepEqual(actual, expected);
  assert.equal(appends, 1);
  assert.deepEqual(physical.pmsCorePhysicalAppendUniqueAudit(port, expected), expected);
  assert.equal(appends, 1);
  assert.throws(() => physical.pmsCorePhysicalAppendUniqueAudit(port,
    Object.assign({}, expected, {Audit_ID:'AUD-4'})), /AUDIT_OPERATION_ID_CONFLICT/);
});

test('existing Operation_ID match requires exact Audit_ID full-row verification', () => {
  const expected = {
    Audit_ID:'AUD-5',Occurred_At:'now',Actor_User_ID:'USR-1',
    Actor_Identity_Snapshot:'User One',Resource_Key:'Modules',Entity_Key:'Modules',
    Entity_ID:'MOD-1',Project_ID:'PRJ-1',Action_Key:'create',
    Before_Image_Evidence_ID:'',After_Image_Evidence_ID:'E-AFTER',
    Reason:'Create module',Request_ID:'REQ-1',Operation_ID:'OP-5'
  };
  let appends = 0;
  const port = {
    findAuditByOperationId(id) { return id === expected.Operation_ID ? expected : null; },
    findAuditById(id) {
      return id === expected.Audit_ID
        ? Object.assign({}, expected, {Reason:'altered after append'})
        : null;
    },
    appendAuditRow() { appends++; throw Error('WRITE_RESPONSE_LOST'); }
  };
  assert.throws(() => physical.pmsCorePhysicalAppendUniqueAudit(port, expected),
    /AUDIT_READBACK_MISMATCH/);
  assert.equal(appends, 0);
});

test('successful audit append is not accepted unless Audit_ID read-back is exact', () => {
  const expected = {
    Audit_ID:'AUD-6',Occurred_At:'now',Actor_User_ID:'USR-1',
    Actor_Identity_Snapshot:'User One',Resource_Key:'Modules',Entity_Key:'Modules',
    Entity_ID:'MOD-1',Project_ID:'PRJ-1',Action_Key:'create',
    Before_Image_Evidence_ID:'',After_Image_Evidence_ID:'E-AFTER',
    Reason:'Create module',Request_ID:'REQ-1',Operation_ID:'OP-6'
  };
  let appends = 0;
  const port = {
    findAuditByOperationId() { return appends ? expected : null; },
    findAuditById() { return null; },
    appendAuditRow() { appends++; }
  };
  assert.throws(() => physical.pmsCorePhysicalAppendUniqueAudit(port, expected),
    /AUDIT_READBACK_MISMATCH/);
  assert.equal(appends, 1);
});

test('audit ID collision is detected before appending', () => {
  const existing = {Audit_ID:'AUD-4',Operation_ID:'OP-OTHER'};
  let appends = 0;
  const port = {
    findAuditByOperationId() { return null; },
    findAuditById(id) { return id === 'AUD-4' ? existing : null; },
    appendAuditRow() { appends++; }
  };
  const expected = {Audit_ID:'AUD-4',Operation_ID:'OP-4'};
  assert.throws(() => physical.pmsCorePhysicalAppendUniqueAudit(port, expected), /AUDIT_ID_ALREADY_EXISTS/);
  assert.equal(appends, 0);
});


test('trusted reconciliation can resolve only verified no-commit operation attempts', () => {
  const details = {
    resolution:'NO_COMMIT_VERIFIED',
    evidenceRefs:['EVD-BEFORE-1','EVD-AFTER-1'],
    auditId:'AUD-1',
    descriptorFingerprint:'a'.repeat(64),
    observedEntityHash:'b'.repeat(64)
  };
  const row = physical.pmsCorePhysicalBuildEventRow({
    eventId:'OPEVT-RESOLVE-1',operationId:'OP-1',
    priorStatus:'RECONCILIATION_REQUIRED',newStatus:'ROLLED_BACK',
    type:'RECONCILIATION_RESOLVED',actorUserId:'USR-ADMIN',
    actorIdentitySnapshot:'Administrator identity snapshot',
    details,createdAt:'2026-12-17T00:00:00.000Z'
  },'OPERATION');
  assert.equal(row.New_Status,'ROLLED_BACK');
  assert.equal(row.Actor_User_ID,'USR-ADMIN');
  assert.deepEqual(JSON.parse(row.Event_Details),details);
  assert.throws(() => physical.pmsCorePhysicalAssertOperationTransition('COMMITTED','ROLLED_BACK'),
    /INVALID_OPERATION_TRANSITION/);
});
