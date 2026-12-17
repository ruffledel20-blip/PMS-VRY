'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const validator = require('./core_execution_schema_spec_validator');
const physical = require('../CoreExecutionPhysicalContract.gs');

const rootDir = path.resolve(__dirname, '..');
const schemaPath = path.join(rootDir, 'docs', 'modernization', 'CORE_EXECUTION_CANONICAL_SCHEMA_V1.json');
const matrixPath = path.join(rootDir, 'docs', 'modernization', 'CANONICAL_RESOURCE_ACTION_APPLICABILITY_MATRIX.csv');
const pmoPath = path.join(rootDir, 'docs', 'modernization', 'PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv');

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function readSpec() {
  return JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
}

function readMatrix() {
  return validator.parseCsv(fs.readFileSync(matrixPath, 'utf8'));
}

function readPmo() {
  return validator.parseCsv(fs.readFileSync(pmoPath, 'utf8'));
}

test('first-slice schema package and closure registers validate without storage access', () => {
  const report = validator.validateCoreExecutionPackage(rootDir);
  assert.equal(report.valid, true, JSON.stringify(report.errors, null, 2));
  assert.equal(report.metrics.schema.tableCount, 14);
  assert.equal(report.metrics.schema.columnCount, 133);
  assert.equal(report.metrics.schema.fieldContractGapCount, 0);
  assert.equal(report.metrics.schema.resolvedFieldContractCount, 4);
  assert.equal(report.metrics.applicability.resourceCount, 28);
  assert.equal(report.metrics.applicability.actionCount, 9);
  assert.equal(report.metrics.applicability.cellCount, 252);
  assert.equal(report.metrics.pmo.dispositionCount, 14);
  assert.equal(report.metrics.closure.closureMatrixRows, 1402);
  assert.equal(report.metrics.closure.sourceFieldsCovered, 771);
  assert.equal(report.metrics.closure.targetFieldsCovered, 109);
  assert.equal(report.metrics.closure.partialAndUnclassifiedFields, 72);
  assert.equal(report.metrics.closure.sourceInventoryTables, 47);
  assert.equal(report.metrics.closure.hierarchyEntityMappings, 5);
  assert.equal(report.metrics.closure.typedReferenceRecords, 124);
  assert.equal(report.metrics.closure.relationshipRegisterRows, 206);
  assert.equal(report.metrics.closure.targetDictionaryRows, 249);
  assert.equal(report.metrics.closure.proposedLogicalDocumentControlFields, 140);
  assert.equal(report.metrics.closure.proposedDocumentControlActorRelationships, 4);
  assert.equal(report.metrics.closure.proposedDocumentControlTraceFields, 140);
  assert.equal(report.metrics.closure.proposedDocumentControlTraceRelationships, 54);
  assert.equal(report.metrics.closure.proposedDocumentControlRelationships, 54);
  assert.equal(report.metrics.closure.acceptanceTraceabilityRecords, 1199);
});

test('DEC-024 Project Drive folder field is logical only until physical schema review', () => {
  const spec = readSpec();
  const dictionary = validator.parseCsv(fs.readFileSync(path.join(rootDir, 'docs', 'modernization', 'CANONICAL_TARGET_FIELD_DICTIONARY.csv'), 'utf8'));
  const row = dictionary.rows.find(item => item.table_key === 'Projects' && item.field_name === 'Drive_Folder_ID');
  assert.ok(row);
  assert.equal(row.metadata_status, 'APPROVED_LOGICAL_CONTRACT');
  const projects = spec.tables.find(table => table.name === 'Projects');
  assert.ok(projects);
  assert.equal(projects.headers.includes('Drive_Folder_ID'), false);
});

test('schema specification has the exact 14 table names and ordered headers', () => {
  const spec = readSpec();
  assert.deepEqual(spec.tables.map(table => table.name), validator.EXPECTED_TABLE_ORDER);
  for (const table of spec.tables) {
    assert.deepEqual(table.headers, validator.EXPECTED_TABLE_HEADERS[table.name], table.name);
    assert.equal(new Set(table.headers).size, table.headers.length, table.name);
  }
});

test('DEC-018 types Audit_Logs to Document Control targets without broadening the Core Execution journal', () => {
  const spec = readSpec();
  const documentControlTargets = {
    Document_Revisions: 'Document_Revision_ID',
    Document_Revision_Review_Attempts: 'Review_Attempt_ID',
    Document_Revision_Events: 'Revision_Event_ID',
    Document_Transmittals: 'Transmittal_ID',
    Document_Transmittal_Events: 'Transmittal_Event_ID',
    External_Recipients: 'External_Recipient_ID',
    Transmittal_Recipient_Assignments: 'Recipient_Assignment_ID',
    Transmittal_Recipient_Assignment_Events: 'Assignment_Event_ID',
    Transmittal_Receipts: 'Transmittal_Receipt_ID',
    Transmittal_Recipient_Verification_Attempts: 'Verification_Attempt_ID'
  };
  const hierarchyTypes = ['Projects', 'Modules', 'Activities', 'Tasks', 'Sub_Tasks'];
  const audit = spec.tables.find(table => table.name === 'Audit_Logs');
  const operation = spec.tables.find(table => table.name === 'Core_Execution_Operation_Journal');
  assert.deepEqual(operation.typed_reference.allowed_types, hierarchyTypes);
  assert.deepEqual(audit.typed_reference.allowed_types, [...hierarchyTypes, ...Object.keys(documentControlTargets)]);
  for (const [entity, idField] of Object.entries(documentControlTargets)) {
    const external = spec.external_reference_tables.find(row => row.name === entity);
    assert.deepEqual(external.primary_key, [idField], entity);
    assert.match(external.scope, /Audit_Logs\.Entity_Key/);
  }
});

test('schema validator rejects duplicate table names and duplicate columns', () => {
  const duplicateTable = readSpec();
  duplicateTable.tables[1].name = duplicateTable.tables[0].name;
  assert.ok(validator.validateSchemaSpec(duplicateTable).errors.some(error => error.code === 'DUPLICATE_TABLE_NAME'));

  const duplicateColumn = readSpec();
  duplicateColumn.tables[0].headers.push('Project_ID');
  const report = validator.validateSchemaSpec(duplicateColumn);
  assert.ok(report.errors.some(error => error.code === 'DUPLICATE_COLUMN_NAME'));
  assert.ok(report.errors.some(error => error.code === 'ORDERED_HEADER_MISMATCH'));
});

test('schema validator rejects an unknown or unkeyed foreign-key target', () => {
  const unknownTarget = readSpec();
  unknownTarget.tables.find(table => table.name === 'Modules').foreign_keys[0][1] = 'Unknown_Table';
  assert.ok(validator.validateSchemaSpec(unknownTarget).errors.some(error => error.code === 'FOREIGN_KEY_TARGET_TABLE_UNDECLARED'));

  const unkeyedTarget = readSpec();
  unkeyedTarget.tables.find(table => table.name === 'API_Request_Ledger').foreign_keys.find(fk => fk[1] === 'Core_Execution_Evidence_Chunks')[2] = 'Chunk_Index';
  assert.ok(validator.validateSchemaSpec(unkeyedTarget).errors.some(error => error.code === 'FOREIGN_KEY_TARGET_NOT_KEYED'));
});

test('schema validator enforces the exact external Users identity reference', () => {
  const spec = readSpec();
  spec.external_reference_tables = [];
  assert.ok(validator.validateSchemaSpec(spec).errors.some(error => error.code === 'USERS_EXTERNAL_REFERENCE_MISSING'));
});

test('schema validator rejects invalid typed entity and evidence-owner contracts', () => {
  const wrongEntity = readSpec();
  wrongEntity.tables.find(table => table.name === 'Audit_Logs').typed_reference.allowed_types.push('Permission_Grants');
  assert.ok(validator.validateSchemaSpec(wrongEntity).errors.some(error => error.code === 'TYPED_REFERENCE_TARGET_INVALID'));

  const wrongOwner = readSpec();
  wrongOwner.tables.find(table => table.name === 'Core_Execution_Evidence_Chunks').typed_owner.owner_id_fields.OPERATION = 'Project_ID';
  assert.ok(validator.validateSchemaSpec(wrongOwner).errors.some(error => error.code === 'TYPED_OWNER_TARGET_INVALID'));

  const missingPayload = readSpec();
  missingPayload.tables.find(table => table.name === 'Core_Execution_Evidence_Chunks').payload_kinds.pop();
  assert.ok(validator.validateSchemaSpec(missingPayload).errors.some(error => error.code === 'EVIDENCE_PAYLOAD_KIND_SET_MISMATCH'));
});

test('DEC-019 applicability matrix has every exact resource/action cell and fail-closed eligibility', () => {
  const matrix = readMatrix();
  const report = validator.validateApplicabilityMatrix(matrix);
  assert.equal(report.valid, true, JSON.stringify(report.errors, null, 2));
  assert.equal(report.metrics.cellCount, 252);

  const changed = clone(matrix);
  const eligible = changed.rows.find(row => row.Applicability_Code === 'S');
  eligible.Assignment_Grant_Eligible = 'NO';
  assert.ok(validator.validateApplicabilityMatrix(changed).errors.some(error => error.code === 'GRANT_ELIGIBILITY_MISMATCH'));

  const duplicate = clone(matrix);
  duplicate.rows.push(clone(duplicate.rows[0]));
  assert.ok(validator.validateApplicabilityMatrix(duplicate).errors.some(error => error.code === 'DUPLICATE_APPLICABILITY_CELL'));
});

test('DEC-019 PMO endpoint disposition has 14 binding rows', () => {
  const pmo = readPmo();
  const report = validator.validatePmoDisposition(pmo);
  assert.equal(report.valid, true, JSON.stringify(report.errors, null, 2));
  assert.equal(report.metrics.dispositionCount, 14);

  const changed = clone(pmo);
  changed.rows[0].Approval_Status = 'PROPOSED';
  assert.ok(validator.validatePmoDisposition(changed).errors.some(error => error.code === 'PMO_DISPOSITION_NOT_DEC019_BOUND'));
});

test('closure matrix covers every source field, target field and unresolved dictionary field', () => {
  const report = validator.validateClosureRegisters(rootDir);
  assert.equal(report.valid, true, JSON.stringify(report.errors, null, 2));
  assert.equal(report.metrics.sourceFieldsCovered, 771);
  assert.equal(report.metrics.targetFieldsCovered, 109);
  assert.equal(report.metrics.partialAndUnclassifiedFields, 72);
  assert.equal(report.metrics.matrixRelationshipRecords, 207);
});


test('request and operation event fields use non-null initial status and exact canonical details', () => {
  const request = physical.pmsCorePhysicalBuildEventRow({
    eventId: 'REQEVT-1', requestId: 'REQ-1', priorStatus: '', newStatus: 'IN_PROGRESS',
    type: 'REQUEST_RESERVED', actorUserId: 'USR-1', actorIdentitySnapshot: '{"userId":"USR-1"}',
    createdAt: '2026-12-17T00:00:00.000Z', details: {endpoint: 'createModule'}
  }, 'REQUEST');
  assert.equal(request.Prior_Status, '');
  assert.equal(request.Event_Details, '{"endpoint":"createModule"}');
  assert.equal(request.Prior_Status === null, false);

  const operation = physical.pmsCorePhysicalBuildEventRow({
    eventId: 'OPEVT-1', operationId: 'OP-1', priorStatus: '', newStatus: 'PREPARED',
    type: 'OPERATION_PREPARED', actorUserId: 'USR-1', actorIdentitySnapshot: '{"userId":"USR-1"}',
    createdAt: '2026-12-17T00:00:00.000Z', details: {entityKey: 'Modules'}
  }, 'OPERATION');
  assert.equal(operation.Prior_Status, '');
  assert.equal(operation.Event_Details, '{"entityKey":"Modules"}');
  assert.equal(operation.Prior_Status === null, false);
});

test('schema specification records all event-specific detail payload contracts', () => {
  const spec = readSpec();
  assert.deepEqual(spec.field_contract_gaps, []);
  assert.equal(spec.resolved_field_contracts.length, 4);
  assert.deepEqual(spec.event_details_contracts.request.event_types.REQUEST_RESERVED.required_fields, ['endpoint']);
  assert.deepEqual(spec.event_details_contracts.request.event_types.MUTATION_COMPLETED.required_fields, ['operationId']);
  assert.deepEqual(spec.event_details_contracts.request.event_types.MUTATION_COMPLETED.allowed_fields, ['operationId', 'operationIds']);
  assert.deepEqual(spec.event_details_contracts.request.event_types.REQUEST_COMPLETED.required_fields, ['endpoint']);
  assert.deepEqual(spec.event_details_contracts.request.event_types.REQUEST_FAILED.required_fields, ['endpoint', 'failure']);
  assert.deepEqual(spec.event_details_contracts.request.event_types.REQUEST_COMPLETED.allowed_fields, ['endpoint', 'rowCount', 'resourceKeys', 'responseEvidenceId', 'changeSetId', 'appliedOperationCount', 'changeSetStatus']);
  assert.deepEqual(spec.event_details_contracts.request.event_types.REQUEST_RESERVED.allowed_fields, ['endpoint', 'changeSetId', 'changeRequestId', 'reconciliationOfRequestId', 'auditIntents']);
  assert.deepEqual(spec.event_details_contracts.request.event_types.RECONCILIATION_RESOLVED.allowed_fields, ['resolution', 'evidenceRefs', 'reconciliationRequestId', 'changeSetId']);
  for (const type of ['REQUEST_COMPLETED', 'REQUEST_FAILED', 'POST_COMMIT_FINAL_FLUSH_FAILURE', 'RESET_INVALIDATED', 'RECONCILIATION_RESOLVED', 'RECONCILIATION_RESUMED']) {
    assert.ok(spec.event_details_contracts.request.event_types[type], 'missing request event type ' + type);
  }
  assert.deepEqual(spec.request_state_machine.replay_eligible_statuses, ['COMPLETED']);
  assert.deepEqual(spec.request_state_machine.terminal_statuses, ['FAILED', 'RESET_INVALIDATED']);
  assert.deepEqual(spec.event_details_contracts.operation.event_types.OPERATION_PREPARED.required_fields, ['entityKey']);
  assert.ok(spec.event_details_contracts.operation.event_types.OPERATION_PREPARED.allowed_fields.includes('auditId'));
  assert.ok(spec.event_details_contracts.operation.event_types.OPERATION_PREPARED.allowed_fields.includes('descriptorFingerprint'));
  assert.deepEqual(spec.event_details_contracts.operation.event_types.UNIQUE_AUDIT_VERIFIED.required_fields, ['auditId']);
  assert.deepEqual(spec.event_details_contracts.operation.event_types.MUTATION_FAILED.required_fields, ['failure', 'compensation']);
});



test('audit intent event details are bounded, typed and replay-verifiable', () => {
  const spec = readSpec();
  const intent = {
    auditId: 'AUD-1', sequence: 1, descriptorFingerprint: 'a'.repeat(64),
    resourceKey: 'Modules', actionKey: 'create', entityKey: 'Modules', entityId: 'MOD-1',
    projectId: 'PRJ-1', occurredAt: '2026-12-17T00:00:00.000Z',
    reason: 'Create module', beforeImageEvidenceId: '', afterImageEvidenceId: 'EVD-1'
  };
  const valid = validator.validateEventDetailPayload(spec,'request','REQUEST_RESERVED',{endpoint:'apiCreateModule',auditIntents:[intent]});
  assert.equal(valid.valid,true,JSON.stringify(valid.errors));
  const globalIntent = Object.assign({},intent,{auditId:'AUD-2',resourceKey:'',actionKey:'edit',entityKey:'',entityId:'',projectId:''});
  assert.equal(validator.validateEventDetailPayload(spec,'request','REQUEST_RESERVED',{endpoint:'apiDisableDigestTrigger',auditIntents:[globalIntent]}).valid,true);
  const duplicate = validator.validateEventDetailPayload(spec,'request','REQUEST_RESERVED',{endpoint:'apiCreateModule',auditIntents:[intent,Object.assign({},intent,{sequence:2})]});
  assert.ok(duplicate.errors.some(e=>e.code==='AUDIT_INTENT_ID_DUPLICATE'));
  const badTyped = validator.validateEventDetailPayload(spec,'request','REQUEST_RESERVED',{endpoint:'apiCreateModule',auditIntents:[Object.assign({},intent,{entityKey:'Modules',entityId:''})]});
  assert.ok(badTyped.errors.some(e=>e.code==='AUDIT_INTENT_TYPED_ENTITY_INVALID'));
  const badHash = validator.validateEventDetailPayload(spec,'request','REQUEST_RESERVED',{endpoint:'apiCreateModule',auditIntents:[Object.assign({},intent,{descriptorFingerprint:'bad'})]});
  assert.ok(badHash.errors.some(e=>e.code==='AUDIT_INTENT_FINGERPRINT_INVALID'));
  const tooMany = Array.from({length:102},(_,i)=>Object.assign({},intent,{auditId:'AUD-'+(i+1),sequence:i+1}));
  const overflow = validator.validateEventDetailPayload(spec,'request','REQUEST_RESERVED',{endpoint:'apiChangeSetApply',auditIntents:tooMany});
  assert.ok(overflow.errors.some(e=>e.code==='AUDIT_INTENT_CARDINALITY_INVALID'));
  const maxAllowed = Array.from({length:101},(_,i)=>Object.assign({},intent,{auditId:'AUD-MAX-'+(i+1),sequence:i+1}));
  const maxReport = validator.validateEventDetailPayload(spec,'request','REQUEST_RESERVED',{endpoint:'apiChangeSetApply',auditIntents:maxAllowed});
  assert.equal(maxReport.valid,true,JSON.stringify(maxReport.errors));
  const noAuditIntent = validator.validateEventDetailPayload(spec,'request','REQUEST_RESERVED',{endpoint:'apiCreateModule'});
  assert.equal(noAuditIntent.valid,true,JSON.stringify(noAuditIntent.errors));
  const longReason = validator.validateEventDetailPayload(spec,'request','REQUEST_RESERVED',{endpoint:'apiCreateModule',auditIntents:[Object.assign({},intent,{reason:'R'.repeat(501)})]});
  assert.ok(longReason.errors.some(e=>e.code==='AUDIT_INTENT_REASON_INVALID'));
  const prepared = validator.validateEventDetailPayload(spec,'operation','OPERATION_PREPARED',{entityKey:'Modules',auditId:'AUD-3',descriptorFingerprint:'b'.repeat(64)});
  assert.equal(prepared.valid,true,JSON.stringify(prepared.errors));
  const mismatched = validator.validateEventDetailPayload(spec,'operation','OPERATION_PREPARED',{entityKey:'Modules',auditId:'AUD-3'});
  assert.ok(mismatched.errors.some(e=>e.code==='OPERATION_AUDIT_INTENT_PAIR_MISMATCH'));
});

test('request state machine rejects unapproved transitions and terminal-state reopening', () => {
  const base = readSpec();
  assert.ok(base.request_state_machine.transitions.some(t => t.from === 'IN_PROGRESS' && t.to === 'COMPLETED' && t.event_type === 'REQUEST_COMPLETED'));
  assert.ok(base.request_state_machine.transitions.some(t => t.from === 'IN_PROGRESS' && t.to === 'FAILED' && t.event_type === 'REQUEST_FAILED'));
  assert.deepEqual(base.event_details_contracts.request.event_types.REQUEST_FAILED.allowed_fields, ['endpoint', 'failure', 'changeSetId', 'changeRequestId']);
  assert.equal(base.event_details_contracts.request.event_types.REQUEST_COMPLETED.allowed_fields.includes('operationId'), false);
  const invalid = readSpec();
  invalid.request_state_machine.transitions.push({
    from: 'FAILED', to: 'IN_PROGRESS', event_type: 'RECONCILIATION_RESUMED',
    authority: 'trusted_administrator'
  });
  const report = validator.validateSchemaSpec(invalid);
  assert.ok(report.errors.some(error => error.code === 'REQUEST_STATE_MACHINE_MISMATCH'));

  const missingEvent = readSpec();
  delete missingEvent.event_details_contracts.request.event_types.RESET_INVALIDATED;
  const eventReport = validator.validateSchemaSpec(missingEvent);
  assert.ok(eventReport.errors.some(error => error.code === 'EVENT_TYPE_SET_MISMATCH'));
});


test('schema contract defines evidence-based same-request no-commit reconciliation without physical columns', () => {
  const report = validator.validateCoreExecutionPackage(rootDir);
  assert.equal(report.valid,true,JSON.stringify(report.errors,null,2));
  const spec = readSpec();
  const contract = spec.operation_reconciliation_contract.no_commit_resolution;
  assert.equal(contract.authority,'independent_trusted_administrator');
  assert.equal(contract.resolved_status,'ROLLED_BACK');
  assert.equal(contract.physical_schema_change,false);
  assert.ok(contract.required_checks.includes('no_Audit_Logs_row_for_intended_Audit_ID'));
  assert.ok(contract.required_checks.includes('current_entity_equals_exact_before_image_or_create_absence'));
  const operation = spec.tables.find(table=>table.name==='Core_Execution_Operation_Journal');
  assert.deepEqual(operation.headers,validator.EXPECTED_TABLE_HEADERS.Core_Execution_Operation_Journal);
  assert.equal(operation.headers.includes('Reconciliation_ID'),false);
});

test('schema validator rejects weakened no-commit reconciliation evidence requirements', () => {
  const spec = readSpec();
  spec.operation_reconciliation_contract.no_commit_resolution.required_checks =
    spec.operation_reconciliation_contract.no_commit_resolution.required_checks.filter(x=>x!=='no_Audit_Logs_row_for_intended_Audit_ID');
  assert.ok(validator.validateSchemaSpec(spec).errors.some(error=>error.code==='OPERATION_RECONCILIATION_CONTRACT_MISMATCH'));

  const changedEvent = readSpec();
  changedEvent.event_details_contracts.operation.event_types.RECONCILIATION_RESOLVED.allowed_fields.pop();
  assert.ok(validator.validateSchemaSpec(changedEvent).errors.some(error=>error.code==='EVENT_DETAILS_PAYLOAD_SCHEMA_MISMATCH'));

  const changedConstraint = readSpec();
  changedConstraint.event_details_contracts.operation.event_types.RECONCILIATION_RESOLVED.payload_constraints.resolution='TRUSTED_OVERRIDE';
  assert.ok(validator.validateSchemaSpec(changedConstraint).errors.some(error=>error.code==='EVENT_DETAILS_PAYLOAD_CONSTRAINT_MISMATCH'));
});
