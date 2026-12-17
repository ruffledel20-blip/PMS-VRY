const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const adapterModule = require('../CoreExecutionPhysicalPortAdapter.gs');
const physical = require('../CoreExecutionPhysicalContract.gs');
const domain = require('../CoreExecutionDomain.gs');

globalThis.PMS_CORE_EXECUTION_ENTITY_CONTRACT = domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT;

function canonical(value) { return physical.pmsCorePhysicalCanonicalJson(value); }
function clone(value) { return value == null ? value : JSON.parse(JSON.stringify(value)); }
function sha256(value) { return crypto.createHash('sha256').update(String(value), 'utf8').digest('hex'); }

function makePort(options = {}) {
  const state = {
    entities: {Project: [], Module: [], Activity: [], Task: [], Sub_Task: []},
    requests: [], requestEvents: [], operations: [], operationEvents: [],
    evidence: [], audits: [], locked: false, writes: 0, compensations: 0
  };
  Object.keys(options.seed || {}).forEach(k => state.entities[k] = clone(options.seed[k]));
  const physicalToDomain = {Projects:'Project', Modules:'Module', Activities:'Activity', Tasks:'Task', Sub_Tasks:'Sub_Task'};
  let seq = 0, entityWriteAfterPersist = false, auditAfterPersist = false;
  let failRequestProjection = false, failRequestProjectionAfterPersist = false;
  let failOperationProjection = false, failOperationProjectionAfterPersist = false;
  const port = {
    acquireLock() { if (state.locked) throw Error('LOCK_BUSY'); state.locked = true; return 'LOCK'; },
    releaseLock(token) {
      assert.equal(token, 'LOCK');
      state.locked = false;
      if (options.failReleaseAfterPersist) throw Error('LOCK_RELEASE_RESPONSE_LOST');
    },
    flush() {},
    resolveActor() { return {userId: 'USR-1', identitySnapshot: canonical({userId:'USR-1', email:'actor@example.invalid'})}; },
    authorize(actor, projectId, resource, action) {
      if (!actor || actor.userId !== 'USR-1' || !resource || !action) throw Error('AUTH_DENIED');
      if (options.denyAuthorization) throw Error('AUTH_DENIED');
      return {projectId: projectId || ''};
    },
    readEntity(entityKey, id) {
      const entity = physicalToDomain[entityKey], cfg = domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity];
      return clone(state.entities[entity].find(r => r[cfg.idField] === id) || null);
    },
    readHierarchy() {
      return {Projects:clone(state.entities.Project), Modules:clone(state.entities.Module),
        Activities:clone(state.entities.Activity), Tasks:clone(state.entities.Task), Sub_Tasks:clone(state.entities.Sub_Task)};
    },
    writeEntity(entityKey, id, expected, after) {
      if (options.assertPreparedAuditIntent) {
        const prepared = state.operationEvents.find(e => e.Event_Type === 'OPERATION_PREPARED');
        assert.ok(prepared, 'prepared operation event must precede entity write');
        const details = JSON.parse(prepared.Event_Details);
        assert.ok(details.auditId);
        assert.match(details.descriptorFingerprint, /^[a-f0-9]{64}$/);
      }
      const entity = physicalToDomain[entityKey];
      const cfg = domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity], rows = state.entities[entity];
      const ix = rows.findIndex(r => r[cfg.idField] === id), current = ix < 0 ? null : rows[ix];
      if (canonical(current) !== canonical(expected)) throw Error('ENTITY_CAS_CONFLICT');
      if (current === null) rows.push(clone(after)); else rows[ix] = clone(after);
      state.writes++;
      if (options.externalChangeAfterWrite) rows[ix < 0 ? rows.length - 1 : ix].External_Change = true;
      if (entityWriteAfterPersist) { entityWriteAfterPersist = false; throw Error('ENTITY_WRITE_RESPONSE_LOST'); }
    },
    compensateCreatedEntity(entityKey, id, expectedAfter) {
      const entity = physicalToDomain[entityKey];
      const cfg = domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity], rows = state.entities[entity];
      const ix = rows.findIndex(r => r[cfg.idField] === id);
      if (ix < 0 || canonical(rows[ix]) !== canonical(expectedAfter)) throw Error('CREATE_COMPENSATION_CAS_CONFLICT');
      rows.splice(ix, 1); state.compensations++;
    },
    findRequestByScope(scope) { return clone(state.requests.find(r => r.Scope_Key === scope) || null); },
    appendRequestRow(row) {
      if (state.requests.some(r => r.Scope_Key === row.Scope_Key)) throw Error('DUPLICATE_REQUEST_SCOPE');
      state.requests.push(clone(row));
    },
    updateRequestProjection(id, expected, next) {
      if (failRequestProjection) { failRequestProjection = false; throw Error('REQUEST_PROJECTION_WRITE_FAILED'); }
      const ix = state.requests.findIndex(r => r.Request_ID === id);
      if (ix < 0 || canonical(state.requests[ix]) !== canonical(expected)) throw Error('REQUEST_PROJECTION_CAS');
      state.requests[ix] = clone(next);
      if (failRequestProjectionAfterPersist) {
        failRequestProjectionAfterPersist = false;
        throw Error('REQUEST_PROJECTION_RESPONSE_LOST');
      }
    },
    appendRequestEvent(row) { state.requestEvents.push(clone(row)); },
    findRequestEventById(id) { return clone(state.requestEvents.find(r => r.Request_Event_ID === id) || null); },
    findOperationById(id) { return clone(state.operations.find(r => r.Operation_ID === id) || null); },
    appendOperationRow(row) { state.operations.push(clone(row)); },
    updateOperationProjection(id, expected, next) {
      if (failOperationProjection) {
        failOperationProjection = false;
        throw Error('OPERATION_PROJECTION_WRITE_FAILED');
      }
      const ix = state.operations.findIndex(r => r.Operation_ID === id);
      if (ix < 0 || canonical(state.operations[ix]) !== canonical(expected)) throw Error('OPERATION_PROJECTION_CAS');
      state.operations[ix] = clone(next);
      if (failOperationProjectionAfterPersist) {
        failOperationProjectionAfterPersist = false;
        throw Error('OPERATION_PROJECTION_RESPONSE_LOST');
      }
    },
    appendOperationEvent(row) { state.operationEvents.push(clone(row)); },
    findOperationEventById(id) { return clone(state.operationEvents.find(r => r.Operation_Event_ID === id) || null); },
    appendEvidenceChunks(rows) { state.evidence.push(...clone(rows)); },
    listEvidenceChunks(id) { return clone(state.evidence.filter(r => r.Evidence_ID === id)); },
    findAuditByOperationId(id) { return clone(state.audits.find(r => r.Operation_ID === id) || null); },
    findAuditById(id) { return clone(state.audits.find(r => r.Audit_ID === id) || null); },
    appendAuditRow(row) {
      if (state.audits.some(r => r.Operation_ID === row.Operation_ID || r.Audit_ID === row.Audit_ID)) throw Error('DUPLICATE_AUDIT');
      state.audits.push(clone(row));
      if (auditAfterPersist) { auditAfterPersist = false; throw Error('AUDIT_RESPONSE_LOST'); }
    },
    newId(prefix) { return prefix + '-' + (++seq); },
    now() { return '2026-12-16T00:00:00.000Z'; },
    expiryAt(stamp) { return new Date(Date.parse(stamp) + 90 * 86400000).toISOString(); },
    fingerprint(value) { return sha256(canonical(value)); },
    makeScopeKey(actor, endpoint, project, key) { return [actor, endpoint, project, key].join('|'); },
    sha256
  };
  return {
    port, state,
    failEntityWriteAfterPersist() { entityWriteAfterPersist = true; },
    failAuditAfterPersist() { auditAfterPersist = true; },
    failNextRequestProjection() { failRequestProjection = true; },
    failNextRequestProjectionAfterPersist() { failRequestProjectionAfterPersist = true; },
    failNextOperationProjection() { failOperationProjection = true; },
    failNextOperationProjectionAfterPersist() { failOperationProjectionAfterPersist = true; }
  };
}

const project = {Project_ID:'PRJ-1', Project_Name:'Project', Lifecycle_State:'ACTIVE', Record_Version:1};
function input(overrides = {}) {
  return Object.assign({
    requestKey:'request-key-0001', endpoint:'apiCreateModule', entity:'Module',
    entityId:'MOD-1', projectId:'PRJ-1', action:'create', reason:'Create module',
    before:null,
    after:{Module_ID:'MOD-1', Project_ID:'PRJ-1', Module_Name:'Module',
      Lifecycle_State:'ACTIVE', Record_Version:1}
  }, overrides);
}
function setup(options = {}, adapterOptions = {}) {
  const fake = makePort(Object.assign({seed:{Project:[project]}}, options));
  const adapter = adapterModule.pmsCreateCoreExecutionPhysicalPortAdapter({
    port:fake.port, physical, entityContract:domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT,
    validateHierarchy:domain.pmsCoreExecutionValidateHierarchy, ...adapterOptions
  });
  return {fake, adapter};
}

test('writes canonical physical DTOs, immutable events, evidence and one audit row', () => {
  const x = setup({assertPreparedAuditIntent:true});
  const result = x.adapter.executeMutation(input());
  assert.equal(result.replayed, false);
  assert.equal(x.fake.state.requests[0].Status, 'COMPLETED');
  assert.equal(x.fake.state.requests[0].Actor_User_ID, 'USR-1');
  assert.ok(x.fake.state.requests[0].Actor_Identity_Snapshot);
  assert.equal('Actor_ID' in x.fake.state.requests[0], false);
  assert.equal(x.fake.state.operations[0].Entity_Key, 'Modules');
  assert.equal('Before_Image_JSON' in x.fake.state.operations[0], false);
  assert.equal('After_Image_JSON' in x.fake.state.operations[0], false);
  assert.equal(x.fake.state.operations[0].Status, 'COMMITTED');
  assert.equal(x.fake.state.operations[0].Operation_Sequence, 1);
  assert.equal(x.fake.state.operations[0].Attempt_Number, 1);
  assert.equal(x.fake.state.operationEvents.map(e => e.New_Status).join(','), 'PREPARED,APPLIED,COMMITTED');
  assert.equal(x.fake.state.requestEvents.map(e => e.New_Status).join(','), 'IN_PROGRESS,COMPLETED');
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.audits[0].Operation_ID, x.fake.state.operations[0].Operation_ID);
  const preparedDetails = JSON.parse(x.fake.state.operationEvents[0].Event_Details);
  assert.equal(preparedDetails.auditId, x.fake.state.audits[0].Audit_ID);
  assert.equal(preparedDetails.descriptorFingerprint, sha256(canonical(x.fake.state.audits[0])));
  assert.ok(x.fake.state.evidence.some(e => e.Payload_Kind === 'AFTER_IMAGE'));
  assert.equal(x.fake.state.locked, false);
});

test('matching completed request replays without another mutation or audit', () => {
  const x = setup();
  const first = x.adapter.executeMutation(input());
  const second = x.adapter.executeMutation(input());
  assert.equal(second.replayed, true);
  assert.deepEqual(second.result, first.result);
  assert.equal(x.fake.state.writes, 1);
  assert.equal(x.fake.state.audits.length, 1);
});

test('blank idempotency key is rejected before lock acquisition or reservation', () => {
  const x = setup();
  assert.throws(() => x.adapter.executeMutation(input({requestKey:''})), /INVALID_IDEMPOTENCY_KEY/);
  assert.equal(x.fake.state.locked, false);
  assert.equal(x.fake.state.requests.length, 0);
  assert.equal(x.fake.state.requestEvents.length, 0);
  assert.equal(x.fake.state.writes, 0);
});

test('the physical-port prototype fails closed when its own lock is already held', () => {
  const x = setup();
  x.fake.state.locked = true;
  assert.throws(() => x.adapter.executeMutation(input()), /LOCK_BUSY/);
  assert.equal(x.fake.state.locked, true);
  assert.equal(x.fake.state.requests.length, 0);
  assert.equal(x.fake.state.writes, 0);
});

test('oversized response is stored as REQUEST-owned evidence and replayed exactly', () => {
  const x = setup({}, {inlineResponseLimit:10, evidenceChunkSize:17});
  const first = x.adapter.executeMutation(input());
  const request = x.fake.state.requests[0];
  assert.equal(request.Response_JSON, '');
  assert.ok(request.Response_Evidence_ID);
  const rows = x.fake.state.evidence.filter(r => r.Evidence_ID === request.Response_Evidence_ID);
  assert.equal(rows[0].Owner_Type, 'REQUEST');
  assert.equal(rows[0].Owner_ID, request.Request_ID);
  assert.equal(rows[0].Payload_Kind, 'RESPONSE_JSON');
  assert.deepEqual(x.adapter.executeMutation(input()).result, first.result);
});

test('ambiguous persisted entity write is resolved by exact read-back', () => {
  const x = setup();
  x.fake.failEntityWriteAfterPersist();
  const result = x.adapter.executeMutation(input());
  assert.equal(result.result.id, 'MOD-1');
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.compensations, 0);
});

test('ambiguous persisted audit append is resolved by Operation_ID and Audit_ID lookup', () => {
  const x = setup();
  x.fake.failAuditAfterPersist();
  const result = x.adapter.executeMutation(input());
  assert.ok(result.operation.Audit_ID);
  assert.equal(x.fake.state.audits.length, 1);
});

test('failed audit append compensates only the exact uncommitted create', () => {
  const x = setup();
  x.fake.port.appendAuditRow = () => { throw Error('AUDIT_NOT_WRITTEN'); };
  assert.throws(() => x.adapter.executeMutation(input()), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module.length, 0);
  assert.equal(x.fake.state.compensations, 1);
  assert.equal(x.fake.state.audits.length, 0);
  assert.equal(x.fake.state.operations[0].Status, 'ROLLED_BACK');
});

test('foreign after-image change blocks create compensation', () => {
  const x = setup({externalChangeAfterWrite:true});
  assert.throws(() => x.adapter.executeMutation(input()), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.operations[0].Status, 'ROLLBACK_FAILED');
  assert.equal(x.fake.state.requests[0].Status, 'RECONCILIATION_REQUIRED');
});

test('flush failure after commit preserves the operation and reconciles the completed request', () => {
  const x = setup();
  let flushCalls = 0;
  x.fake.port.flush = () => {
    flushCalls++;
    if (flushCalls === 1) throw Error('FLUSH_RESPONSE_LOST');
  };
  assert.throws(
    () => x.adapter.executeMutation(input()),
    /COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION/
  );
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.operations[0].Status, 'COMMITTED');
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.requests[0].Status, 'RECONCILIATION_REQUIRED');
  assert.deepEqual(
    x.fake.state.requestEvents.map(e => [e.Prior_Status, e.New_Status]),
    [['', 'IN_PROGRESS'], ['IN_PROGRESS', 'COMPLETED'], ['COMPLETED', 'RECONCILIATION_REQUIRED']]
  );
  assert.equal(flushCalls, 2);
  assert.equal(x.fake.state.locked, false);
});

test('final lock-release flush failure after commit requires request reconciliation', () => {
  const x = setup();
  let flushCalls = 0;
  x.fake.port.flush = () => {
    flushCalls++;
    if (flushCalls === 2) throw Error('FINAL_FLUSH_FAILED');
  };
  assert.throws(
    () => x.adapter.executeMutation(input()),
    /COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION/
  );
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.operations[0].Status, 'COMMITTED');
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.requests[0].Status, 'RECONCILIATION_REQUIRED');
  assert.deepEqual(
    x.fake.state.requestEvents.map(e => [e.Prior_Status, e.New_Status]),
    [['', 'IN_PROGRESS'], ['IN_PROGRESS', 'COMPLETED'], ['COMPLETED', 'RECONCILIATION_REQUIRED']]
  );
  assert.equal(flushCalls, 2);
  assert.equal(x.fake.state.locked, false);
});

test('operation projection failure after COMMITTED event is recovered by exact guarded read-back', () => {
  const x = setup();
  const originalUpdate = x.fake.port.updateOperationProjection;
  let committedProjectionFailureInjected = false;
  x.fake.port.updateOperationProjection = (id, expected, next) => {
    if (next.Status === 'COMMITTED' && !committedProjectionFailureInjected) {
      committedProjectionFailureInjected = true;
      throw Error('OPERATION_PROJECTION_WRITE_FAILED');
    }
    return originalUpdate(id, expected, next);
  };
  assert.throws(() => x.adapter.executeMutation(input()), /COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION/);
  assert.equal(committedProjectionFailureInjected, true);
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.operations[0].Status, 'COMMITTED');
  assert.ok(x.fake.state.operations[0].Audit_ID);
  assert.equal(x.fake.state.operationEvents.map(e => e.New_Status).join(','), 'PREPARED,APPLIED,COMMITTED');
  assert.equal(x.fake.state.requests[0].Status, 'RECONCILIATION_REQUIRED');
  assert.equal(x.fake.state.locked, false);
});

test('changed committed operation projection is preserved for trusted reconciliation', () => {
  const x = setup();
  const originalUpdate = x.fake.port.updateOperationProjection;
  let committedUpdateCalls = 0;
  x.fake.port.updateOperationProjection = (id, expected, next) => {
    if (next.Status === 'COMMITTED') {
      committedUpdateCalls++;
      const row = x.fake.state.operations.find(r => r.Operation_ID === id);
      row.Failure_Details = 'FOREIGN_PROJECTION_CHANGE';
      throw Error('OPERATION_PROJECTION_WRITE_FAILED');
    }
    return originalUpdate(id, expected, next);
  };
  assert.throws(() => x.adapter.executeMutation(input()), /COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION/);
  assert.equal(committedUpdateCalls, 1);
  assert.equal(x.fake.state.operations[0].Status, 'APPLIED');
  assert.equal(x.fake.state.operations[0].Failure_Details, 'FOREIGN_PROJECTION_CHANGE');
  assert.equal(x.fake.state.operationEvents.map(e => e.New_Status).join(','), 'PREPARED,APPLIED,COMMITTED');
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.requests[0].Status, 'RECONCILIATION_REQUIRED');
});

test('post-audit response projection failure never rolls back committed entity', () => {
  const x = setup();
  x.fake.failNextRequestProjection();
  assert.throws(() => x.adapter.executeMutation(input()), /COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.operations[0].Status, 'COMMITTED');
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.compensations, 0);
});

test('request projection write that persists then throws is resolved by exact read-back', () => {
  const x = setup();
  x.fake.failNextRequestProjectionAfterPersist();
  const result = x.adapter.executeMutation(input());
  assert.equal(result.result.id, 'MOD-1');
  assert.equal(x.fake.state.requests[0].Status, 'COMPLETED');
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.compensations, 0);
});

test('request projection failure before persistence records reconciliation without losing committed state', () => {
  const x = setup();
  x.fake.failNextRequestProjection();
  assert.throws(() => x.adapter.executeMutation(input()), /COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.requests[0].Status, 'RECONCILIATION_REQUIRED');
  assert.deepEqual(
    x.fake.state.requestEvents.map(e => [e.Prior_Status, e.New_Status]),
    [['', 'IN_PROGRESS'], ['IN_PROGRESS', 'COMPLETED'], ['COMPLETED', 'RECONCILIATION_REQUIRED']]
  );
});

test('operation projection failure before persistence compensates create and aligns event history', () => {
  const x = setup();
  x.fake.failNextOperationProjection();
  assert.throws(() => x.adapter.executeMutation(input()), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module.length, 0);
  assert.equal(x.fake.state.audits.length, 0);
  assert.equal(x.fake.state.compensations, 1);
  assert.equal(x.fake.state.operations[0].Status, 'ROLLED_BACK');
  assert.deepEqual(
    x.fake.state.operationEvents.map(e => [e.Prior_Status, e.New_Status]),
    [['', 'PREPARED'], ['PREPARED', 'APPLIED'], ['APPLIED', 'ROLLED_BACK']]
  );
});


test('silent operation projection no-op preserves event chain and fails closed for reconciliation', () => {
  const x = setup();
  x.fake.port.updateOperationProjection = () => {};
  assert.throws(() => x.adapter.executeMutation(input()), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module.length, 0);
  assert.equal(x.fake.state.audits.length, 0);
  assert.equal(x.fake.state.compensations, 1);
  assert.equal(x.fake.state.operations[0].Status, 'PREPARED');
  assert.deepEqual(
    x.fake.state.operationEvents.map(e => [e.Prior_Status, e.New_Status]),
    [['', 'PREPARED'], ['PREPARED', 'APPLIED'], ['APPLIED', 'ROLLED_BACK']]
  );
  assert.equal(x.fake.state.locked, false);
});

test('silent request projection no-op records reconciliation after the completed event without undoing commit', () => {
  const x = setup();
  x.fake.port.updateRequestProjection = () => {};
  assert.throws(() => x.adapter.executeMutation(input()), /COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.requests[0].Status, 'IN_PROGRESS');
  assert.deepEqual(
    x.fake.state.requestEvents.map(e => [e.Prior_Status, e.New_Status]),
    [['', 'IN_PROGRESS'], ['IN_PROGRESS', 'COMPLETED'], ['COMPLETED', 'RECONCILIATION_REQUIRED']]
  );
  assert.equal(x.fake.state.locked, false);
});

test('operation projection write that persists then throws is resolved by exact read-back', () => {
  const x = setup();
  x.fake.failNextOperationProjectionAfterPersist();
  const result = x.adapter.executeMutation(input());
  assert.equal(result.result.id, 'MOD-1');
  assert.equal(x.fake.state.operations[0].Status, 'COMMITTED');
  assert.equal(x.fake.state.operationEvents.map(e => e.New_Status).join(','), 'PREPARED,APPLIED,COMMITTED');
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.compensations, 0);
});

test('authorization denial reserves no request and releases lock', () => {
  const x = setup({denyAuthorization:true});
  assert.throws(() => x.adapter.executeMutation(input()), /AUTH_DENIED/);
  assert.equal(x.fake.state.requests.length, 0);
  assert.equal(x.fake.state.locked, false);
});

test('failed edit audit restores the exact before-image with compare-and-set', () => {
  const before = {Module_ID:'MOD-1', Project_ID:'PRJ-1', Module_Name:'Old name',
    Lifecycle_State:'ACTIVE', Record_Version:1};
  const after = {...before, Module_Name:'New name', Record_Version:2};
  const x = setup({seed:{Project:[project], Module:[before]}});
  x.fake.port.appendAuditRow = () => { throw Error('AUDIT_NOT_WRITTEN'); };
  assert.throws(() => x.adapter.executeMutation(input({
    requestKey:'request-key-edit-01', action:'edit', before, after
  })), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.deepEqual(x.fake.port.readEntity('Modules','MOD-1'), before);
  assert.equal(x.fake.state.operations[0].Status, 'ROLLED_BACK');
  assert.equal(x.fake.state.compensations, 0);
});

test('ambiguous persisted write with a foreign after-image is never labelled rolled back', () => {
  const x = setup({externalChangeAfterWrite:true});
  x.fake.failEntityWriteAfterPersist();
  assert.throws(() => x.adapter.executeMutation(input()), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.equal(x.fake.state.operations[0].Status, 'ROLLBACK_FAILED');
  assert.equal(x.fake.state.requests[0].Status, 'RECONCILIATION_REQUIRED');
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.entities.Module.length, 1);
});

test('oversized event details use owner-scoped EVENT_DETAILS evidence', () => {
  const x = setup({}, {inlineEventDetailsLimit:1});
  x.adapter.executeMutation(input());
  const event = x.fake.state.operationEvents[0];
  const evidenceId = event.Event_Details;
  const rows = x.fake.state.evidence.filter(r => r.Evidence_ID === evidenceId);
  assert.ok(rows.length > 0);
  assert.equal(rows[0].Owner_Type, 'OPERATION');
  assert.equal(rows[0].Owner_ID, x.fake.state.operations[0].Operation_ID);
  assert.equal(rows[0].Payload_Kind, 'EVENT_DETAILS');
});

test('event evidence chunking preserves Unicode and reconstructs exact payload', () => {
  const x = setup({}, {evidenceChunkSize:2});
  const payload = 'A😀B界C';
  const ev = physical.pmsCorePhysicalCreateEvidence({
    evidenceId:'E-1', ownerType:'REQUEST', ownerId:'R-1', payloadKind:'EVENT_DETAILS',
    payload, chunkSize:2, createdAt:'2026-12-16T00:00:00.000Z'
  }, {sha256});
  assert.equal(physical.pmsCorePhysicalReconstructEvidence(ev, {sha256}).payload, payload);
});


test('evidence contract reconstructs every payload kind for both approved owner types', () => {
  for (const ownerType of ['OPERATION', 'REQUEST']) {
    for (const payloadKind of physical.PMS_CORE_PHYSICAL_ENUMS.Payload_Kind) {
      const payload = JSON.stringify({ownerType, payloadKind, text:'Unicode 😀 界'});
      const rows = physical.pmsCorePhysicalCreateEvidence({
        evidenceId:`E-${ownerType}-${payloadKind}`, ownerType,
        ownerId:`${ownerType}-1`, payloadKind, payload, chunkSize:7,
        createdAt:'2026-12-16T00:00:00.000Z'
      }, {sha256});
      const reconstructed = physical.pmsCorePhysicalReconstructEvidence(rows, {sha256});
      assert.deepEqual(reconstructed, {
        payload, evidenceId:`E-${ownerType}-${payloadKind}`,
        ownerType, ownerId:`${ownerType}-1`, payloadKind
      });
    }
  }
});

test('evidence reconstruction is independent of storage row order', () => {
  const rows = physical.pmsCorePhysicalCreateEvidence({
    evidenceId:'E-REORDER', ownerType:'REQUEST', ownerId:'REQ-1',
    payloadKind:'RESPONSE_JSON', payload:'0123456789ABCDEFGHIJ', chunkSize:3,
    createdAt:'2026-12-16T00:00:00.000Z'
  }, {sha256});
  const shuffled = [rows[2], rows[0], rows[rows.length - 1], ...rows.slice(3, -1), rows[1]];
  assert.equal(
    physical.pmsCorePhysicalReconstructEvidence(shuffled, {sha256}).payload,
    '0123456789ABCDEFGHIJ'
  );
});

test('evidence reconstruction rejects missing and duplicate chunks', () => {
  const rows = physical.pmsCorePhysicalCreateEvidence({
    evidenceId:'E-COUNT', ownerType:'OPERATION', ownerId:'OP-1',
    payloadKind:'AFTER_IMAGE', payload:'a sufficiently long evidence payload', chunkSize:5,
    createdAt:'2026-12-16T00:00:00.000Z'
  }, {sha256});
  assert.throws(
    () => physical.pmsCorePhysicalReconstructEvidence(rows.slice(1), {sha256}),
    /EVIDENCE_CHUNK_COUNT_MISMATCH/
  );
  assert.throws(
    () => physical.pmsCorePhysicalReconstructEvidence([...rows, clone(rows[0])], {sha256}),
    /EVIDENCE_CHUNK_COUNT_MISMATCH/
  );
});

test('evidence reconstruction rejects corrupt chunk content and full-payload hashes', () => {
  const rows = physical.pmsCorePhysicalCreateEvidence({
    evidenceId:'E-HASH', ownerType:'REQUEST', ownerId:'REQ-2',
    payloadKind:'FAILURE_DETAILS', payload:'failure details requiring integrity', chunkSize:6,
    createdAt:'2026-12-16T00:00:00.000Z'
  }, {sha256});
  const corruptChunk = clone(rows);
  corruptChunk[0].Payload_Chunk += 'X';
  assert.throws(
    () => physical.pmsCorePhysicalReconstructEvidence(corruptChunk, {sha256}),
    /EVIDENCE_CHUNK_HASH_MISMATCH/
  );
  const corruptFullHash = clone(rows);
  corruptFullHash.forEach(row => { row.Full_SHA256 = '0'.repeat(64); });
  assert.throws(
    () => physical.pmsCorePhysicalReconstructEvidence(corruptFullHash, {sha256}),
    /EVIDENCE_FULL_HASH_MISMATCH/
  );
});

test('evidence reconstruction rejects mixed ownership, payload-kind and evidence metadata', () => {
  const rows = physical.pmsCorePhysicalCreateEvidence({
    evidenceId:'E-META', ownerType:'OPERATION', ownerId:'OP-2',
    payloadKind:'COMPENSATION_DETAILS', payload:'compensation details payload', chunkSize:5,
    createdAt:'2026-12-16T00:00:00.000Z'
  }, {sha256});
  const cases = [
    ['Owner_Type', 'REQUEST'],
    ['Owner_ID', 'OP-OTHER'],
    ['Payload_Kind', 'FAILURE_DETAILS'],
    ['Evidence_ID', 'E-OTHER'],
    ['Full_SHA256', 'f'.repeat(64)]
  ];
  for (const [field, value] of cases) {
    const mixed = clone(rows);
    mixed[1][field] = value;
    assert.throws(
      () => physical.pmsCorePhysicalReconstructEvidence(mixed, {sha256}),
      /EVIDENCE_CHUNK_METADATA_MISMATCH/
    );
  }
});

test('evidence reconstruction rejects non-contiguous chunk indexes', () => {
  const rows = physical.pmsCorePhysicalCreateEvidence({
    evidenceId:'E-GAP', ownerType:'OPERATION', ownerId:'OP-3',
    payloadKind:'BEFORE_IMAGE', payload:'a payload split into multiple chunks', chunkSize:4,
    createdAt:'2026-12-16T00:00:00.000Z'
  }, {sha256});
  const gap = clone(rows);
  gap[1].Chunk_Index = 99;
  assert.throws(
    () => physical.pmsCorePhysicalReconstructEvidence(gap, {sha256}),
    /EVIDENCE_CHUNK_SEQUENCE_INVALID/
  );
});


test('ambiguous evidence append rejects read-back under a different Evidence_ID', () => {
  const x = setup();
  x.fake.port.appendEvidenceChunks = rows => { x.fake.state.evidence.push(...clone(rows)); throw Error('EVIDENCE_APPEND_RESPONSE_LOST'); };
  x.fake.port.listEvidenceChunks = () => clone(x.fake.state.evidence).map(row => ({
    ...row, Evidence_ID:'FOREIGN-EVIDENCE-ID'
  }));
  assert.throws(
    () => x.adapter.executeMutation(input()),
    /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/
  );
  assert.equal(x.fake.state.audits.length, 0);
});


test('ambiguous persisted request-row append is resolved by exact scope read-back', () => {
  const x = setup();
  x.fake.port.appendRequestRow = row => {
    x.fake.state.requests.push(clone(row));
    throw Error('REQUEST_APPEND_RESPONSE_LOST');
  };
  const result = x.adapter.executeMutation(input());
  assert.equal(result.result.id, 'MOD-1');
  assert.equal(x.fake.state.requests.length, 1);
  assert.equal(x.fake.state.requests[0].Status, 'COMPLETED');
});

test('ambiguous persisted operation-row append is resolved by exact operation-ID read-back', () => {
  const x = setup();
  x.fake.port.appendOperationRow = row => {
    x.fake.state.operations.push(clone(row));
    throw Error('OPERATION_APPEND_RESPONSE_LOST');
  };
  const result = x.adapter.executeMutation(input());
  assert.equal(result.result.id, 'MOD-1');
  assert.equal(x.fake.state.operations.length, 1);
  assert.equal(x.fake.state.operations[0].Status, 'COMMITTED');
  assert.equal(x.fake.state.audits.length, 1);
});



test('unverified APPLIED event read-back never appends rollback from a stale PREPARED status', () => {
  const x = setup();
  const find = x.fake.port.findOperationEventById;
  x.fake.port.findOperationEventById = id => {
    const row = find(id);
    return row && row.New_Status === 'APPLIED' ? null : row;
  };
  assert.throws(() => x.adapter.executeMutation(input()), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module.length, 0);
  assert.equal(x.fake.state.compensations, 1);
  assert.equal(x.fake.state.operations[0].Status, 'PREPARED');
  assert.deepEqual(x.fake.state.operationEvents.map(e => e.New_Status), ['PREPARED', 'APPLIED']);
  assert.equal(x.fake.state.requests[0].Status, 'INDETERMINATE');
  assert.equal(x.fake.state.locked, false);
});

test('unverified COMPLETED request event is not followed by a fabricated reconciliation transition', () => {
  const x = setup();
  const find = x.fake.port.findRequestEventById;
  x.fake.port.findRequestEventById = id => {
    const row = find(id);
    return row && row.New_Status === 'COMPLETED' ? null : row;
  };
  assert.throws(() => x.adapter.executeMutation(input()), /COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.operations[0].Status, 'COMMITTED');
  assert.equal(x.fake.state.requests[0].Status, 'IN_PROGRESS');
  assert.deepEqual(x.fake.state.requestEvents.map(e => e.New_Status), ['IN_PROGRESS', 'COMPLETED']);
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.locked, false);
});

test('unverified COMMITTED operation event after audit commit never compensates or appends a stale transition', () => {
  const x = setup();
  const find = x.fake.port.findOperationEventById;
  x.fake.port.findOperationEventById = id => {
    const row = find(id);
    return row && row.New_Status === 'COMMITTED' ? null : row;
  };
  assert.throws(
    () => x.adapter.executeMutation(input()),
    /COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION/
  );
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.operations[0].Status, 'APPLIED');
  assert.equal(x.fake.state.operationEvents.map(e => e.New_Status).join(','), 'PREPARED,APPLIED,COMMITTED');
  assert.equal(x.fake.state.requests[0].Status, 'RECONCILIATION_REQUIRED');
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.locked, false);
});

test('response replay rejects evidence returned under a different Evidence_ID', () => {
  const x = setup({}, {inlineResponseLimit:10, evidenceChunkSize:17});
  const first = x.adapter.executeMutation(input());
  const request = x.fake.state.requests[0];
  const list = x.fake.port.listEvidenceChunks;
  x.fake.port.listEvidenceChunks = id => list(id).map(row => ({...row, Evidence_ID:'FOREIGN-EVIDENCE-ID'}));
  assert.throws(() => x.adapter.executeMutation(input()), /IDEMPOTENCY_RESPONSE_EVIDENCE_OWNER_MISMATCH/);
  assert.equal(x.fake.state.writes, 1);
  assert.equal(x.fake.state.audits.length, 1);
  assert.ok(first.result);
  assert.ok(request.Response_Evidence_ID);
});

test('ambiguous persisted request-event append is resolved by exact event-ID read-back', () => {
  const x = setup();
  let first = true;
  x.fake.port.appendRequestEvent = row => {
    x.fake.state.requestEvents.push(clone(row));
    if (first) { first = false; throw Error('REQUEST_EVENT_RESPONSE_LOST'); }
  };
  const result = x.adapter.executeMutation(input());
  assert.equal(result.result.id, 'MOD-1');
  assert.equal(x.fake.state.requestEvents[0].New_Status, 'IN_PROGRESS');
  assert.equal(x.fake.state.requestEvents.filter(e => e.Request_Event_ID === x.fake.state.requestEvents[0].Request_Event_ID).length, 1);
});

test('ambiguous persisted operation-event append is resolved by exact event-ID read-back', () => {
  const x = setup();
  let first = true;
  x.fake.port.appendOperationEvent = row => {
    x.fake.state.operationEvents.push(clone(row));
    if (first) { first = false; throw Error('OPERATION_EVENT_RESPONSE_LOST'); }
  };
  const result = x.adapter.executeMutation(input());
  assert.equal(result.result.id, 'MOD-1');
  assert.equal(x.fake.state.operationEvents[0].New_Status, 'PREPARED');
  assert.equal(x.fake.state.operationEvents.filter(e => e.Operation_Event_ID === x.fake.state.operationEvents[0].Operation_Event_ID).length, 1);
});

test('failed update projection restores the exact before-image and records rollback', () => {
  const before = {Module_ID:'MOD-1', Project_ID:'PRJ-1', Module_Name:'Old name',
    Lifecycle_State:'ACTIVE', Record_Version:1};
  const after = {...before, Module_Name:'New name', Record_Version:2};
  const x = setup({seed:{Project:[project], Module:[before]}});
  x.fake.failNextOperationProjection();
  assert.throws(() => x.adapter.executeMutation(input({
    requestKey:'request-key-edit-02', action:'edit', before, after
  })), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.deepEqual(x.fake.port.readEntity('Modules','MOD-1'), before);
  assert.equal(x.fake.state.operations[0].Status, 'ROLLED_BACK');
  assert.deepEqual(
    x.fake.state.operationEvents.map(e => [e.Prior_Status, e.New_Status]),
    [['', 'PREPARED'], ['PREPARED', 'APPLIED'], ['APPLIED', 'ROLLED_BACK']]
  );
  assert.equal(x.fake.state.audits.length, 0);
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.locked, false);
});

test('update compensation that persists then throws is verified by exact before-image read-back', () => {
  const before = {Module_ID:'MOD-1', Project_ID:'PRJ-1', Module_Name:'Old name',
    Lifecycle_State:'ACTIVE', Record_Version:1};
  const after = {...before, Module_Name:'New name', Record_Version:2};
  const x = setup({seed:{Project:[project], Module:[before]}});
  const write = x.fake.port.writeEntity;
  x.fake.port.writeEntity = (entityKey, id, expected, next) => {
    write(entityKey, id, expected, next);
    if (expected && expected.Module_Name === 'New name' && next.Module_Name === 'Old name') {
      throw Error('UPDATE_COMPENSATION_RESPONSE_LOST');
    }
  };
  x.fake.port.appendAuditRow = () => { throw Error('AUDIT_NOT_WRITTEN'); };
  assert.throws(() => x.adapter.executeMutation(input({
    requestKey:'request-key-edit-compensation-01', action:'edit', before, after
  })), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.deepEqual(x.fake.port.readEntity('Modules','MOD-1'), before);
  assert.equal(x.fake.state.operations[0].Status, 'ROLLED_BACK');
  assert.equal(x.fake.state.operations[0].Compensation_Details, 'VERIFIED');
  assert.deepEqual(
    x.fake.state.operationEvents.map(e => [e.Prior_Status, e.New_Status]),
    [['', 'PREPARED'], ['PREPARED', 'APPLIED'], ['APPLIED', 'ROLLED_BACK']]
  );
  assert.equal(x.fake.state.audits.length, 0);
  assert.equal(x.fake.state.locked, false);
});

test('create compensation that persists then throws is verified by exact absence read-back', () => {
  const x = setup();
  const compensate = x.fake.port.compensateCreatedEntity;
  x.fake.port.compensateCreatedEntity = (entityKey, id, expectedAfter) => {
    compensate(entityKey, id, expectedAfter);
    throw Error('CREATE_COMPENSATION_RESPONSE_LOST');
  };
  x.fake.port.appendAuditRow = () => { throw Error('AUDIT_NOT_WRITTEN'); };
  assert.throws(() => x.adapter.executeMutation(input()), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.equal(x.fake.port.readEntity('Modules','MOD-1'), null);
  assert.equal(x.fake.state.compensations, 1);
  assert.equal(x.fake.state.operations[0].Status, 'ROLLED_BACK');
  assert.equal(x.fake.state.operations[0].Compensation_Details, 'VERIFIED');
  assert.equal(x.fake.state.audits.length, 0);
  assert.equal(x.fake.state.locked, false);
});

test('foreign change during update blocks compensation and requires reconciliation', () => {
  const before = {Module_ID:'MOD-1', Project_ID:'PRJ-1', Module_Name:'Old name',
    Lifecycle_State:'ACTIVE', Record_Version:1};
  const after = {...before, Module_Name:'New name', Record_Version:2};
  const x = setup({externalChangeAfterWrite:true, seed:{Project:[project], Module:[before]}});
  assert.throws(() => x.adapter.executeMutation(input({
    requestKey:'request-key-edit-03', action:'edit', before, after
  })), /EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  const current = x.fake.port.readEntity('Modules','MOD-1');
  assert.equal(current.Module_Name, 'New name');
  assert.equal(current.External_Change, true);
  assert.equal(x.fake.state.operations[0].Status, 'ROLLBACK_FAILED');
  assert.deepEqual(
    x.fake.state.operationEvents.map(e => [e.Prior_Status, e.New_Status]),
    [['', 'PREPARED'], ['PREPARED', 'ROLLBACK_FAILED']]
  );
  assert.equal(x.fake.state.requests[0].Status, 'RECONCILIATION_REQUIRED');
  assert.equal(x.fake.state.audits.length, 0);
  assert.equal(x.fake.state.locked, false);
});

test('unverified initial request event leaves the reservation in progress without a false transition', () => {
  const x = setup();
  x.fake.port.appendRequestEvent = () => { throw Error('REQUEST_EVENT_NOT_WRITTEN'); };
  assert.throws(
    () => x.adapter.executeMutation(input()),
    /REQUEST_IN_PROGRESS_EVENT_UNVERIFIED/
  );
  assert.equal(x.fake.state.requests.length, 1);
  assert.equal(x.fake.state.requests[0].Status, 'IN_PROGRESS');
  assert.equal(x.fake.state.requestEvents.length, 0);
  assert.equal(x.fake.state.operations.length, 0);
  assert.equal(x.fake.state.writes, 0);
  assert.equal(x.fake.state.locked, false);
});

test('unverified initial operation event leaves the attempt prepared and request indeterminate', () => {
  const x = setup();
  x.fake.port.appendOperationEvent = row => {
    if (row.New_Status === 'PREPARED') throw Error('OPERATION_EVENT_NOT_WRITTEN');
    x.fake.state.operationEvents.push(clone(row));
  };
  assert.throws(
    () => x.adapter.executeMutation(input()),
    /OPERATION_PREPARED_EVENT_UNVERIFIED/
  );
  assert.equal(x.fake.state.operations.length, 1);
  assert.equal(x.fake.state.operations[0].Status, 'PREPARED');
  assert.equal(x.fake.state.operationEvents.length, 0);
  assert.equal(x.fake.state.requests[0].Status, 'INDETERMINATE');
  assert.deepEqual(
    x.fake.state.requestEvents.map(e => [e.Prior_Status, e.New_Status]),
    [['', 'IN_PROGRESS'], ['IN_PROGRESS', 'INDETERMINATE']]
  );
  assert.equal(x.fake.state.writes, 0);
  assert.equal(x.fake.state.locked, false);
});



test('lock release response loss after commit reports committed outcome without compensation', () => {
  const x = setup({failReleaseAfterPersist:true});
  assert.throws(
    () => x.adapter.executeMutation(input()),
    /COMMITTED_OUTCOME_LOCK_RELEASE_UNCONFIRMED:LOCK_RELEASE_OUTCOME_UNCONFIRMED:LOCK_RELEASE_RESPONSE_LOST/
  );
  assert.equal(x.fake.state.entities.Module.length, 1);
  assert.equal(x.fake.state.audits.length, 1);
  assert.equal(x.fake.state.operations[0].Status, 'COMMITTED');
  assert.equal(x.fake.state.requests[0].Status, 'COMPLETED');
  assert.equal(x.fake.state.compensations, 0);
  assert.equal(x.fake.state.locked, false);
});
