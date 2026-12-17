'use strict';

// Node.js-only offline design validator. This file is under tests/ and is never
// loaded by the Google Apps Script runtime. It reports inconsistencies only;
// it never edits, normalizes, or repairs source/schema artifacts.

const fs = require('node:fs');
const path = require('node:path');

const EXPECTED_TABLE_HEADERS = {
  Projects: ['Project_ID', 'Project_Name', 'Lifecycle_State', 'Record_Version'],
  Modules: ['Module_ID', 'Project_ID', 'Module_Name', 'Lifecycle_State', 'Record_Version'],
  Activities: ['Activity_ID', 'Project_ID', 'Module_ID', 'Activity_Name', 'Lifecycle_State', 'Record_Version'],
  Tasks: ['Task_ID', 'Project_ID', 'Activity_ID', 'Task_Name', 'Lifecycle_State', 'Record_Version'],
  Sub_Tasks: ['Sub_Task_ID', 'Project_ID', 'Task_ID', 'Sub_Task_Name', 'Lifecycle_State', 'Record_Version'],
  Project_Assignments: ['Assignment_ID', 'User_ID', 'User_Email', 'Project_ID', 'Assignment_Status', 'Assigned_By_User_ID', 'Assigned_By_Identity_Snapshot', 'Assigned_At', 'Updated_At'],
  Permission_Grants: ['Assignment_ID', 'Resource_Key', 'Action_Key', 'Is_Allowed', 'Grant_Version', 'Created_At', 'Updated_At'],
  Permission_Grant_Events: ['Grant_Event_ID', 'Assignment_ID', 'Resource_Key', 'Action_Key', 'Prior_Is_Allowed', 'New_Is_Allowed', 'Grant_Version', 'Actor_User_ID', 'Actor_Identity_Snapshot', 'Reason', 'Request_ID', 'Created_At'],
  API_Request_Ledger: ['Request_ID', 'Scope_Key', 'Endpoint', 'Idempotency_Key', 'Payload_Fingerprint', 'Status', 'Response_JSON', 'Created_At', 'Updated_At', 'Expires_At', 'Failure_Message', 'Project_ID', 'Actor_User_ID', 'Actor_Identity_Snapshot', 'Response_Evidence_ID'],
  API_Request_Events: ['Request_Event_ID', 'Request_ID', 'Prior_Status', 'New_Status', 'Event_Type', 'Actor_User_ID', 'Actor_Identity_Snapshot', 'Event_Details', 'Created_At'],
  Core_Execution_Operation_Journal: ['Operation_ID', 'Request_ID', 'Operation_Sequence', 'Attempt_Number', 'Entity_Key', 'Entity_ID', 'Project_ID', 'Action_Key', 'Actor_User_ID', 'Actor_Identity_Snapshot', 'Expected_Record_Version', 'Before_Image_Evidence', 'After_Image_Evidence', 'Before_Image_Hash', 'After_Image_Hash', 'Status', 'Audit_ID', 'Failure_Details', 'Compensation_Details', 'Created_At', 'Updated_At'],
  Core_Execution_Operation_Events: ['Operation_Event_ID', 'Operation_ID', 'Prior_Status', 'New_Status', 'Event_Type', 'Actor_User_ID', 'Actor_Identity_Snapshot', 'Event_Details', 'Created_At'],
  Core_Execution_Evidence_Chunks: ['Evidence_ID', 'Owner_Type', 'Owner_ID', 'Payload_Kind', 'Chunk_Index', 'Chunk_Count', 'Payload_Chunk', 'Chunk_SHA256', 'Full_SHA256', 'Created_At'],
  Audit_Logs: ['Audit_ID', 'Occurred_At', 'Actor_User_ID', 'Actor_Identity_Snapshot', 'Resource_Key', 'Entity_Key', 'Entity_ID', 'Project_ID', 'Action_Key', 'Before_Image_Evidence_ID', 'After_Image_Evidence_ID', 'Reason', 'Request_ID', 'Operation_ID']
};
const EXPECTED_TABLE_ORDER = Object.keys(EXPECTED_TABLE_HEADERS);
const EXPECTED_PRIMARY_KEYS = {
  Projects: ['Project_ID'], Modules: ['Module_ID'], Activities: ['Activity_ID'],
  Tasks: ['Task_ID'], Sub_Tasks: ['Sub_Task_ID'], Project_Assignments: ['Assignment_ID'],
  Permission_Grants: ['Assignment_ID', 'Resource_Key', 'Action_Key'],
  Permission_Grant_Events: ['Grant_Event_ID'], API_Request_Ledger: ['Request_ID'],
  API_Request_Events: ['Request_Event_ID'], Core_Execution_Operation_Journal: ['Operation_ID'],
  Core_Execution_Operation_Events: ['Operation_Event_ID'],
  Core_Execution_Evidence_Chunks: ['Evidence_ID', 'Chunk_Index'], Audit_Logs: ['Audit_ID']
};
const EXPECTED_UNIQUE_KEYS = {
  Permission_Grant_Events: [['Assignment_ID', 'Resource_Key', 'Action_Key', 'Grant_Version']],
  API_Request_Ledger: [['Scope_Key', 'Idempotency_Key']],
  Core_Execution_Operation_Journal: [['Request_ID', 'Operation_Sequence', 'Attempt_Number']]
};
const EXPECTED_CONDITIONAL_KEYS = {
  Project_Assignments: [['User_ID', 'Project_ID']],
  Audit_Logs: [['Operation_ID']]
};
const EXPECTED_ACTIONS = ['view', 'create', 'edit', 'delete', 'approve', 'import', 'export', 'archive', 'restore'];
const EXPECTED_RESOURCES = [
  'Action_Register', 'Activities', 'Approvals', 'Audit_Logs', 'Change_Management',
  'Deliverables', 'Document_Control', 'Excel_Import_Export', 'Financial_Monitoring',
  'Issues', 'Meeting_Management', 'Milestones', 'Modules', 'Permits', 'Portfolio',
  'Procurement_Logistics', 'Progress', 'Project_Schedule', 'Projects',
  'Quality_Management', 'Repository', 'Risks', 'Schedule_Dependencies',
  'Sub_Tasks', 'Tasks', 'Team_Workload', 'Users_Admin', 'Weekly_Reports'
];
const EXPECTED_MATRIX_HEADERS = [
  'Resource_Key', 'Action_Key', 'Applicability_Code', 'Assignment_Grant_Eligible',
  'Applicability_Rule', 'Evidence_Reference', 'Contract_Status'
];
const EXPECTED_PMO_HEADERS = [
  'Capability', 'Candidate_Resource_or_Action', 'Disposition',
  'Canonical_Resource_Action_Contract', 'Additional_Mandatory_Controls',
  'Source_Evidence', 'Approval_Status'
];
const EVIDENCE_PAYLOAD_KINDS = [
  'BEFORE_IMAGE', 'AFTER_IMAGE', 'RESPONSE_JSON',
  'FAILURE_DETAILS', 'COMPENSATION_DETAILS', 'EVENT_DETAILS'
];
const OWNER_TABLES = {
  OPERATION: 'Core_Execution_Operation_Journal',
  REQUEST: 'API_Request_Ledger'
};
const CORE_EXECUTION_ENTITY_KEYS = ['Projects', 'Modules', 'Activities', 'Tasks', 'Sub_Tasks'];
const DOCUMENT_CONTROL_AUDIT_TARGETS = {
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
const EXPECTED_AUDIT_ENTITY_KEYS = [...CORE_EXECUTION_ENTITY_KEYS, ...Object.keys(DOCUMENT_CONTROL_AUDIT_TARGETS)];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        value += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        value += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(value);
      value = '';
    } else if (ch === '\n') {
      row.push(value.replace(/\r$/, ''));
      if (row.some(cell => cell !== '')) rows.push(row);
      row = [];
      value = '';
    } else {
      value += ch;
    }
  }
  if (quoted) throw new Error('CSV_UNCLOSED_QUOTE');
  if (value !== '' || row.length) {
    row.push(value.replace(/\r$/, ''));
    if (row.some(cell => cell !== '')) rows.push(row);
  }
  if (!rows.length) return { headers: [], rows: [] };
  const headers = rows[0];
  return {
    headers,
    rowWidths: rows.slice(1).map(cells => cells.length),
    rows: rows.slice(1).map(cells => {
      const out = {};
      headers.forEach((header, index) => { out[header] = cells[index] === undefined ? '' : cells[index]; });
      return out;
    })
  };
}

function compositeParts(value) {
  return String(value || '').split('+').map(part => part.trim()).filter(Boolean);
}

function keyFields(definition) {
  if (Array.isArray(definition)) return definition;
  if (definition && Array.isArray(definition.fields)) return definition.fields;
  return [];
}

function tableKeySets(table) {
  const sets = [];
  if (Array.isArray(table.primary_key)) sets.push(table.primary_key);
  for (const key of (table.unique_keys || [])) sets.push(keyFields(key));
  for (const key of (table.conditional_unique_keys || [])) sets.push(keyFields(key));
  for (const key of (table.group_keys || [])) sets.push(keyFields(key));
  return sets;
}

function validateSchemaSpec(spec) {
  const errors = [];
  const add = (code, detail) => errors.push({ code, detail });
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) {
    return { valid: false, errors: [{ code: 'SCHEMA_SPEC_NOT_OBJECT', detail: 'Expected a JSON object.' }], metrics: {} };
  }
  if (spec.specification_id !== 'PMS-VRY-CORE-EXECUTION-CANONICAL-SCHEMA') add('SPECIFICATION_ID_MISMATCH', spec.specification_id);
  if (spec.status !== 'APPROVED_FOR_IMPLEMENTATION_PLANNING_NOT_INITIALIZED') add('SCHEMA_STATUS_MISMATCH', spec.status);
  if (!spec.scope || !spec.scope.includes('first Core Project Execution vertical slice')) add('SCHEMA_SCOPE_NOT_BOUNDED', spec.scope || '');
  const tables = Array.isArray(spec.tables) ? spec.tables : [];
  if (tables.length !== 14) add('TABLE_COUNT_MISMATCH', 'Expected 14 tables; found ' + tables.length + '.');
  const names = tables.map(table => table && table.name);
  if (new Set(names).size !== names.length) add('DUPLICATE_TABLE_NAME', 'Table names must be unique.');
  if (JSON.stringify(names) !== JSON.stringify(EXPECTED_TABLE_ORDER)) add('TABLE_ORDER_OR_NAME_MISMATCH', 'The 14 approved table names and order must match the first-slice contract.');
  const tableMap = new Map(tables.filter(table => table && typeof table.name === 'string').map(table => [table.name, table]));
  const externalRows = Array.isArray(spec.external_reference_tables) ? spec.external_reference_tables : [];
  const externalMap = new Map(externalRows.filter(row => row && row.name).map(row => [row.name, row]));
  if (externalMap.size !== externalRows.length) add('DUPLICATE_EXTERNAL_REFERENCE_TABLE', 'External reference declarations must be unique.');
  const users = externalMap.get('Users');
  if (!users || JSON.stringify(users.primary_key) !== JSON.stringify(['User_ID'])) add('USERS_EXTERNAL_REFERENCE_MISSING', 'Users.User_ID must be declared as the stable external identity reference.');

  let columnCount = 0;
  for (const expectedName of EXPECTED_TABLE_ORDER) {
    const table = tableMap.get(expectedName);
    if (!table) continue;
    const headers = Array.isArray(table.headers) ? table.headers : [];
    columnCount += headers.length;
    if (!headers.length) add('TABLE_HEADERS_MISSING', expectedName);
    if (new Set(headers).size !== headers.length) add('DUPLICATE_COLUMN_NAME', expectedName);
    if (JSON.stringify(headers) !== JSON.stringify(EXPECTED_TABLE_HEADERS[expectedName])) add('ORDERED_HEADER_MISMATCH', expectedName);
    const primary = Array.isArray(table.primary_key) ? table.primary_key : [];
    if (!primary.length) add('PRIMARY_KEY_MISSING', expectedName);
    if (JSON.stringify(primary) !== JSON.stringify(EXPECTED_PRIMARY_KEYS[expectedName])) add('PRIMARY_KEY_CONTRACT_MISMATCH', expectedName);
    for (const field of primary) if (!headers.includes(field)) add('PRIMARY_KEY_FIELD_MISSING', expectedName + '.' + field);

    for (const kind of ['unique_keys', 'conditional_unique_keys', 'group_keys']) {
      for (const definition of (table[kind] || [])) {
        const fields = keyFields(definition);
        if (!fields.length) add('KEY_DEFINITION_EMPTY', expectedName + '.' + kind);
        if (new Set(fields).size !== fields.length) add('DUPLICATE_KEY_FIELD', expectedName + '.' + kind);
        for (const field of fields) if (!headers.includes(field)) add('KEY_FIELD_MISSING', expectedName + '.' + field);
      }
    }
    const actualUnique = (table.unique_keys || []).map(keyFields);
    const expectedUnique = EXPECTED_UNIQUE_KEYS[expectedName] || [];
    if (JSON.stringify(actualUnique) !== JSON.stringify(expectedUnique)) add('UNIQUE_KEY_CONTRACT_MISMATCH', expectedName);
    const actualConditional = (table.conditional_unique_keys || []).map(keyFields);
    const expectedConditional = EXPECTED_CONDITIONAL_KEYS[expectedName] || [];
    if (JSON.stringify(actualConditional) !== JSON.stringify(expectedConditional)) add('CONDITIONAL_KEY_CONTRACT_MISMATCH', expectedName);

    for (const fk of (table.foreign_keys || [])) {
      if (!Array.isArray(fk) || fk.length !== 3) {
        add('FOREIGN_KEY_SHAPE_INVALID', expectedName);
        continue;
      }
      const sourceFields = compositeParts(fk[0]);
      const targetName = fk[1];
      const targetFields = compositeParts(fk[2]);
      if (!sourceFields.length || sourceFields.length !== targetFields.length) add('FOREIGN_KEY_ARITY_MISMATCH', expectedName + '.' + String(fk[0]));
      for (const field of sourceFields) if (!headers.includes(field)) add('FOREIGN_KEY_SOURCE_FIELD_MISSING', expectedName + '.' + field);
      const target = tableMap.get(targetName);
      const external = externalMap.get(targetName);
      if (!target && !external) {
        add('FOREIGN_KEY_TARGET_TABLE_UNDECLARED', expectedName + ' -> ' + targetName);
      } else {
        const targetHeaders = target ? (target.headers || []) : (external.headers || []);
        for (const field of targetFields) if (!targetHeaders.includes(field) && !(external && (external.primary_key || []).includes(field))) {
          add('FOREIGN_KEY_TARGET_FIELD_MISSING', targetName + '.' + field);
        }
        if (target) {
          const targetKeys = tableKeySets(target).map(key => JSON.stringify(key));
          const targetKeyJson = JSON.stringify(targetFields);
          if (!targetKeys.includes(targetKeyJson)) add('FOREIGN_KEY_TARGET_NOT_KEYED', targetName + '.' + targetFields.join('+'));
        } else if (JSON.stringify(external.primary_key || []) !== JSON.stringify(targetFields)) {
          add('EXTERNAL_FOREIGN_KEY_NOT_PRIMARY', targetName + '.' + targetFields.join('+'));
        }
      }
    }

    const typed = table.typed_reference;
    if (typed) {
      if (!headers.includes(typed.type_field) || !headers.includes(typed.id_field)) add('TYPED_REFERENCE_FIELDS_MISSING', expectedName);
      const allowed = Array.isArray(typed.allowed_types) ? typed.allowed_types : [];
      const idFields = typed.id_fields || {};
      if (!allowed.length) add('TYPED_REFERENCE_TYPES_MISSING', expectedName);
      if (JSON.stringify(Object.keys(idFields).sort()) !== JSON.stringify(allowed.slice().sort())) add('TYPED_REFERENCE_ID_FIELD_MAP_MISMATCH', expectedName);
      for (const targetName of allowed) {
        const target = tableMap.get(targetName);
        const externalTarget = externalMap.get(targetName);
        const targetIdField = idFields[targetName];
        const targetPrimaryKey = target ? target.primary_key : (externalTarget && externalTarget.primary_key);
        if ((!target && !externalTarget) || !Array.isArray(targetPrimaryKey) || !targetIdField || !targetPrimaryKey.includes(targetIdField)) {
          add('TYPED_REFERENCE_TARGET_INVALID', expectedName + ' -> ' + targetName + '.' + targetIdField);
        }
      }
    }

    const owner = table.typed_owner;
    if (owner) {
      if (!headers.includes(owner.type_field) || !headers.includes(owner.id_field)) add('TYPED_OWNER_FIELDS_MISSING', expectedName);
      const allowed = Array.isArray(owner.allowed_types) ? owner.allowed_types : [];
      const ownerTables = owner.owner_tables || {};
      if (!allowed.length) add('TYPED_OWNER_TYPES_MISSING', expectedName);
      const ownerIdFields = owner.owner_id_fields || {};
      for (const ownerType of allowed) {
        const targetName = ownerTables[ownerType];
        const target = tableMap.get(targetName);
        const ownerIdField = ownerIdFields[ownerType];
        if (!target || !Array.isArray(target.primary_key) || !ownerIdField || !target.primary_key.includes(ownerIdField)) {
          add('TYPED_OWNER_TARGET_INVALID', expectedName + ' -> ' + ownerType + ':' + targetName + '.' + ownerIdField);
        }
      }
      for (const ownerType of Object.keys(ownerTables)) if (!allowed.includes(ownerType)) add('TYPED_OWNER_UNDECLARED_TYPE', expectedName + '.' + ownerType);
      const payloadKinds = Array.isArray(table.payload_kinds) ? table.payload_kinds : [];
      if (!payloadKinds.length) add('TYPED_OWNER_PAYLOAD_KINDS_MISSING', expectedName);
      if (new Set(payloadKinds).size !== payloadKinds.length) add('DUPLICATE_PAYLOAD_KIND', expectedName);
    }

    for (const typedRef of (table.typed_references || [])) {
      if (!headers.includes(typedRef.field)) add('TYPED_EVIDENCE_FIELD_MISSING', expectedName + '.' + typedRef.field);
      const evidenceTable = tableMap.get(typedRef.target_table);
      if (!evidenceTable || !evidenceTable.typed_owner) add('TYPED_EVIDENCE_TARGET_INVALID', expectedName + ' -> ' + typedRef.target_table);
      if (!Object.prototype.hasOwnProperty.call(OWNER_TABLES, typedRef.owner_type)) add('TYPED_EVIDENCE_OWNER_TYPE_INVALID', expectedName + '.' + typedRef.owner_type);
      if (!headers.includes(typedRef.owner_id_field)) add('TYPED_EVIDENCE_OWNER_ID_FIELD_MISSING', expectedName + '.' + typedRef.owner_id_field);
      const ownerTable = tableMap.get(OWNER_TABLES[typedRef.owner_type]);
      if (!ownerTable || !(ownerTable.primary_key || []).includes(typedRef.owner_id_field)) add('TYPED_EVIDENCE_OWNER_KEY_INVALID', expectedName + '.' + typedRef.owner_id_field);
      if (evidenceTable && evidenceTable.typed_owner && !(evidenceTable.typed_owner.allowed_types || []).includes(typedRef.owner_type)) add('TYPED_EVIDENCE_OWNER_NOT_ALLOWED', expectedName + '.' + typedRef.owner_type);
      if (evidenceTable && !(evidenceTable.payload_kinds || []).includes(typedRef.payload_kind)) add('TYPED_EVIDENCE_PAYLOAD_KIND_INVALID', expectedName + '.' + typedRef.payload_kind);
    }
  }

  const auditEntityTypes = tableMap.get('Audit_Logs')?.typed_reference?.allowed_types || [];
  if (JSON.stringify(auditEntityTypes) !== JSON.stringify(EXPECTED_AUDIT_ENTITY_KEYS)) {
    add('AUDIT_ENTITY_TYPE_SET_MISMATCH', 'Audit_Logs must allow the five Core Execution entities and ten DEC-018 Document Control audit entity keys.');
  }
  const operationEntityTypes = tableMap.get('Core_Execution_Operation_Journal')?.typed_reference?.allowed_types || [];
  if (JSON.stringify(operationEntityTypes) !== JSON.stringify(CORE_EXECUTION_ENTITY_KEYS)) {
    add('OPERATION_JOURNAL_ENTITY_TYPE_SET_MISMATCH', 'Core_Execution_Operation_Journal remains limited to the five hierarchy entities.');
  }
  for (const [entityName, idField] of Object.entries(DOCUMENT_CONTROL_AUDIT_TARGETS)) {
    const external = externalMap.get(entityName);
    if (!external || JSON.stringify(external.primary_key) !== JSON.stringify([idField]) || !String(external.scope || '').includes('Audit_Logs.Entity_Key')) {
      add('DOCUMENT_CONTROL_AUDIT_TARGET_REFERENCE_INVALID', entityName + '.' + idField);
    }
  }
  const expectedExternalNames = ['Users', ...Object.keys(DOCUMENT_CONTROL_AUDIT_TARGETS)].sort();
  if (JSON.stringify(externalRows.map(row => row.name).sort()) !== JSON.stringify(expectedExternalNames)) {
    add('EXTERNAL_REFERENCE_TABLE_SET_MISMATCH', 'Only Users and the ten explicit logical Document Control Audit_Logs targets may be declared outside the 14-table slice.');
  }

  const evidence = tableMap.get('Core_Execution_Evidence_Chunks');
  if (!evidence || JSON.stringify(evidence.group_keys) !== JSON.stringify([['Evidence_ID']])) add('EVIDENCE_GROUP_KEY_MISSING', 'Evidence_ID must identify a complete chunk group.');
  if (evidence && JSON.stringify(evidence.payload_kinds) !== JSON.stringify(EVIDENCE_PAYLOAD_KINDS)) add('EVIDENCE_PAYLOAD_KIND_SET_MISMATCH', 'Evidence payload kinds must match DEC-018.');
  const audit = tableMap.get('Audit_Logs');
  if (!audit || JSON.stringify(audit.primary_key) !== JSON.stringify(['Audit_ID'])) add('AUDIT_PRIMARY_KEY_MISMATCH', 'Audit_ID is the approved immutable target key.');
  const operationUnique = audit && (audit.conditional_unique_keys || []).some(key => JSON.stringify(keyFields(key)) === JSON.stringify(['Operation_ID']));
  if (!operationUnique) add('AUDIT_OPERATION_UNIQUENESS_MISSING', 'Nonblank Operation_ID must be conditionally unique.');
  const linked = spec.linked_acceptance_scenarios;
  if (!linked || !Array.isArray(linked.ids) || !linked.ids.length || linked.status !== 'NOT_STARTED') add('ACCEPTANCE_TRACEABILITY_INVALID', 'Existing acceptance IDs must be linked without promoting their status.');
  const gaps = Array.isArray(spec.field_contract_gaps) ? spec.field_contract_gaps : [];
  if (gaps.length !== 0) add('FIELD_CONTRACT_GAP_REGISTER_MISMATCH', 'All four event-field gaps should now be closed from offline builder/adapter evidence.');
  const resolved = Array.isArray(spec.resolved_field_contracts) ? spec.resolved_field_contracts : [];
  if (resolved.length !== 4) add('RESOLVED_FIELD_CONTRACT_REGISTER_MISMATCH', 'Expected four resolved event-field contracts; found ' + resolved.length + '.');
  const resolvedKeys = new Set(resolved.map(row => row.table + '.' + row.field));
  for (const key of ['API_Request_Events.Prior_Status', 'API_Request_Events.Event_Details', 'Core_Execution_Operation_Events.Prior_Status', 'Core_Execution_Operation_Events.Event_Details']) {
    if (!resolvedKeys.has(key)) add('RESOLVED_FIELD_CONTRACT_MISSING', key);
  }
  const eventContracts = spec.event_details_contracts || {};
  const expectedEvents = {
    request: {
      event_table: 'API_Request_Events', owner_type: 'REQUEST', owner_id_field: 'Request_ID',
      event_types: {
        REQUEST_RESERVED: {required: ['endpoint'], allowed: ['endpoint', 'changeSetId', 'changeRequestId', 'reconciliationOfRequestId', 'auditIntents']},
        MUTATION_COMPLETED: {required: ['operationId'], allowed: ['operationId', 'operationIds']},
        REQUEST_COMPLETED: {required: ['endpoint'], allowed: ['endpoint', 'rowCount', 'resourceKeys', 'responseEvidenceId', 'changeSetId', 'appliedOperationCount', 'changeSetStatus']},
        REQUEST_FAILED: {required: ['endpoint', 'failure'], allowed: ['endpoint', 'failure', 'changeSetId', 'changeRequestId']},
        POST_COMMIT_RESPONSE_FAILURE: {required: ['failure'], allowed: ['failure']},
        POST_COMMIT_FINAL_FLUSH_FAILURE: {required: ['failure'], allowed: ['failure']},
        MUTATION_FAILED: {required: ['failure'], allowed: ['failure']},
        RESET_INVALIDATED: {required: ['reason'], allowed: ['reason']},
        RECONCILIATION_RESOLVED: {required: ['resolution', 'evidenceRefs'], allowed: ['resolution', 'evidenceRefs', 'reconciliationRequestId', 'changeSetId']},
        RECONCILIATION_RESUMED: {required: ['attemptNumber', 'operationId'], allowed: ['attemptNumber', 'operationId', 'operationIds', 'reconciliationRequestId', 'changeSetId']}
      }
    },
    operation: {
      event_table: 'Core_Execution_Operation_Events', owner_type: 'OPERATION', owner_id_field: 'Operation_ID',
      event_types: {
        OPERATION_PREPARED: {required: ['entityKey'], allowed: ['entityKey', 'auditId', 'descriptorFingerprint']},
        ENTITY_WRITE_VERIFIED: {required: [], allowed: []},
        UNIQUE_AUDIT_VERIFIED: {required: ['auditId'], allowed: ['auditId']},
        MUTATION_FAILED: {required: ['failure', 'compensation'], allowed: ['failure', 'compensation']},
        RECONCILIATION_RESOLVED: {required: ['resolution','evidenceRefs','auditId','descriptorFingerprint','observedEntityHash'],
          allowed: ['resolution','evidenceRefs','auditId','descriptorFingerprint','observedEntityHash']}
      }
    }
  };

  const expectedPayloadConstraints = {
    request: { REQUEST_RESERVED: { auditIntents: {
      type: 'array', min_items: 1, max_items: 101, unique_by: 'auditId',
      sequence_field: 'sequence', sequence_rule: 'contiguous_ascending_from_1',
      item_required_fields: ['auditId','sequence','descriptorFingerprint','resourceKey','actionKey','entityKey','entityId','projectId','occurredAt','reason','beforeImageEvidenceId','afterImageEvidenceId'],
      item_allowed_fields: ['auditId','sequence','descriptorFingerprint','resourceKey','actionKey','entityKey','entityId','projectId','occurredAt','reason','beforeImageEvidenceId','afterImageEvidenceId'],
      descriptor_fingerprint: 'SHA256_OF_CANONICAL_AUDIT_LOGS_ROW_LOWERCASE_HEX_64',
      resource_key: 'BLANK_OR_ONE_OF_28_CANONICAL_RESOURCE_KEYS',
      action_key: 'ONE_OF_NINE_CANONICAL_ACTION_KEYS',
      entity_key_entity_id: 'BOTH_BLANK_OR_BOTH_PRESENT_AND_TYPED_BY_AUDIT_LOGS_ALLOWLIST',
      project_id: 'BLANK_FOR_GLOBAL_SCOPE_OR_EXACT_VALIDATED_PROJECT_ID',
      occurred_at: 'ISO_8601_UTC',
      reason: 'NONBLANK_MAX_500_CHARACTERS',
      evidence_ids: 'BLANK_OR_EXISTING_TYPED_EVIDENCE_ID'
    }}},
    operation: {
      OPERATION_PREPARED: {
        audit_intent_pair: 'AUDIT_ID_AND_DESCRIPTOR_FINGERPRINT_MUST_BE_BOTH_PRESENT_OR_BOTH_ABSENT',
        audit_id: 'OPAQUE_UNIQUE_AUDIT_ID',
        descriptor_fingerprint: 'SHA256_OF_CANONICAL_AUDIT_LOGS_ROW_LOWERCASE_HEX_64; REQUIRED_FOR_NEW_TARGET_OPERATION_WRITES'
      },
      RECONCILIATION_RESOLVED: {
        resolution: 'NO_COMMIT_VERIFIED',
        evidence_refs: 'EXACT_OWNER_TYPED_BEFORE_IMAGE_WHEN_PRESENT_AND_AFTER_IMAGE',
        audit_id: 'EXACT_OP_PREPARED_AUDIT_ID_AND_ABSENT_FROM_AUDIT_LOGS',
        descriptor_fingerprint: 'EXACT_OP_PREPARED_SHA256_FINGERPRINT',
        observed_entity_hash: 'BEFORE_IMAGE_SHA256_OR_ABSENT_FOR_CREATE'
      }
    }
  };
  for (const kind of ['request','operation']) {
    const actualTypes = (eventContracts[kind] || {}).event_types || {};
    for (const [eventType, expectedConstraints] of Object.entries(expectedPayloadConstraints[kind])) {
      if (JSON.stringify((actualTypes[eventType] || {}).payload_constraints || {}) !== JSON.stringify(expectedConstraints)) {
        add('EVENT_DETAILS_PAYLOAD_CONSTRAINT_MISMATCH', kind + '.' + eventType);
      }
    }
  }

  for (const kind of ['request', 'operation']) {
    const actual = eventContracts[kind] || {};
    const expected = expectedEvents[kind];
    if (actual.event_table !== expected.event_table || actual.owner_type !== expected.owner_type || actual.owner_id_field !== expected.owner_id_field) add('EVENT_OWNER_CONTRACT_MISMATCH', kind);
    const actualTypes = actual.event_types || {};
    if (JSON.stringify(Object.keys(actualTypes).sort()) !== JSON.stringify(Object.keys(expected.event_types).sort())) add('EVENT_TYPE_SET_MISMATCH', kind);
    for (const [eventType, definitionExpected] of Object.entries(expected.event_types)) {
      const definition = actualTypes[eventType] || {};
      if (JSON.stringify(definition.required_fields) !== JSON.stringify(definitionExpected.required) ||
          JSON.stringify(definition.allowed_fields) !== JSON.stringify(definitionExpected.allowed)) {
        add('EVENT_DETAILS_PAYLOAD_SCHEMA_MISMATCH', kind + '.' + eventType);
      }
    }
    const eventTable = tableMap.get(expected.event_table);
    const prior = eventTable && eventTable.column_contracts && eventTable.column_contracts.Prior_Status;
    const details = eventTable && eventTable.column_contracts && eventTable.column_contracts.Event_Details;
    if (!prior || prior.physical_type !== 'TEXT' || prior.nullability !== 'NOT_NULL' || prior.initial_event_value !== '') add('EVENT_PRIOR_STATUS_CONTRACT_MISMATCH', expected.event_table);
    if (!details || details.physical_type !== 'TEXT' || details.nullability !== 'NOT_NULL' || details.inline_representation !== 'CANONICAL_COMPACT_JSON_OBJECT' || details.empty_details_representation !== '{}' || details.oversize_representation !== 'Evidence_ID_REFERENCE_IN_SAME_FIELD' || details.oversize_payload_kind !== 'EVENT_DETAILS' || details.owner_type !== expected.owner_type || details.owner_id_field !== expected.owner_id_field) add('EVENT_DETAILS_COLUMN_CONTRACT_MISMATCH', expected.event_table);
  }

  const requestMachine = spec.request_state_machine || {};
  const expectedRequestMachine = {
  "statuses": [
    "IN_PROGRESS",
    "COMPLETED",
    "FAILED",
    "INDETERMINATE",
    "RECONCILIATION_REQUIRED",
    "RESET_INVALIDATED"
  ],
  "initial_transition": {
    "from": "",
    "to": "IN_PROGRESS",
    "event_type": "REQUEST_RESERVED",
    "authority": "server_request_coordinator"
  },
  "replay_eligible_statuses": [
    "COMPLETED"
  ],
  "replay_blocked_statuses": [
    "IN_PROGRESS",
    "FAILED",
    "INDETERMINATE",
    "RECONCILIATION_REQUIRED",
    "RESET_INVALIDATED"
  ],
  "terminal_statuses": [
    "FAILED",
    "RESET_INVALIDATED"
  ],
  "transitions": [
    {
      "from": "IN_PROGRESS",
      "to": "COMPLETED",
      "event_type": "MUTATION_COMPLETED",
      "authority": "transaction_coordinator"
    },
    {
      "from": "IN_PROGRESS",
      "to": "COMPLETED",
      "event_type": "REQUEST_COMPLETED",
      "authority": "transaction_coordinator"
    },
    {
      "from": "IN_PROGRESS",
      "to": "FAILED",
      "event_type": "MUTATION_FAILED",
      "authority": "transaction_coordinator"
    },
    {
      "from": "IN_PROGRESS",
      "to": "FAILED",
      "event_type": "REQUEST_FAILED",
      "authority": "transaction_coordinator"
    },
    {
      "from": "IN_PROGRESS",
      "to": "INDETERMINATE",
      "event_type": "MUTATION_FAILED",
      "authority": "transaction_coordinator"
    },
    {
      "from": "IN_PROGRESS",
      "to": "INDETERMINATE",
      "event_type": "REQUEST_FAILED",
      "authority": "transaction_coordinator"
    },
    {
      "from": "IN_PROGRESS",
      "to": "RECONCILIATION_REQUIRED",
      "event_type": "MUTATION_FAILED",
      "authority": "transaction_coordinator"
    },
    {
      "from": "IN_PROGRESS",
      "to": "RECONCILIATION_REQUIRED",
      "event_type": "REQUEST_FAILED",
      "authority": "transaction_coordinator"
    },
    {
      "from": "COMPLETED",
      "to": "RECONCILIATION_REQUIRED",
      "event_type": "POST_COMMIT_RESPONSE_FAILURE",
      "authority": "transaction_coordinator"
    },
    {
      "from": "COMPLETED",
      "to": "RECONCILIATION_REQUIRED",
      "event_type": "POST_COMMIT_FINAL_FLUSH_FAILURE",
      "authority": "transaction_coordinator"
    },
    {
      "from": "COMPLETED",
      "to": "RESET_INVALIDATED",
      "event_type": "RESET_INVALIDATED",
      "authority": "trusted_administrator"
    },
    {
      "from": "INDETERMINATE",
      "to": "COMPLETED",
      "event_type": "RECONCILIATION_RESOLVED",
      "authority": "trusted_administrator"
    },
    {
      "from": "INDETERMINATE",
      "to": "FAILED",
      "event_type": "RECONCILIATION_RESOLVED",
      "authority": "trusted_administrator"
    },
    {
      "from": "INDETERMINATE",
      "to": "IN_PROGRESS",
      "event_type": "RECONCILIATION_RESUMED",
      "authority": "trusted_administrator"
    },
    {
      "from": "RECONCILIATION_REQUIRED",
      "to": "COMPLETED",
      "event_type": "RECONCILIATION_RESOLVED",
      "authority": "trusted_administrator"
    },
    {
      "from": "RECONCILIATION_REQUIRED",
      "to": "FAILED",
      "event_type": "RECONCILIATION_RESOLVED",
      "authority": "trusted_administrator"
    },
    {
      "from": "RECONCILIATION_REQUIRED",
      "to": "IN_PROGRESS",
      "event_type": "RECONCILIATION_RESUMED",
      "authority": "trusted_administrator"
    }
  ],
  "invariants": [
    "IN_PROGRESS reservation and REQUEST_RESERVED event are both read-back verified before any business write.",
    "COMPLETED requires all business operations, audit references, response representation and terminal event to be verified.",
    "FAILED requires proof of no business write or verified compensation to the exact before-image and no audit commit.",
    "INDETERMINATE and RECONCILIATION_REQUIRED block automatic replay and require trusted-Administrator evidence-based resolution.",
    "A resumed request keeps the same Request_ID and receives a new Operation_ID and incremented Attempt_Number.",
    "RESET_INVALIDATED retains the request row and all history; it only disables replay of the prior response.",
    "An ambiguous event append cannot be followed by another transition from a stale Prior_Status.",
    "Audited non-mutating RPC actions such as exports receive a durable Request_ID, complete through REQUEST_COMPLETED and leave Operation_ID blank."
  ]
};
  if (JSON.stringify(requestMachine) !== JSON.stringify(expectedRequestMachine)) {
    add('REQUEST_STATE_MACHINE_MISMATCH', 'Request states, allowed transitions, replay rules and invariants must match the approved request lifecycle contract.');
  }
  const expectedOperationReconciliation = {
    no_commit_resolution: {
      authority: 'independent_trusted_administrator',
      prior_statuses: ['PREPARED','APPLIED','ROLLBACK_FAILED','RECONCILIATION_REQUIRED'],
      resolved_status: 'ROLLED_BACK',
      event_type: 'RECONCILIATION_RESOLVED',
      required_checks: [
        'exact_request_event_chain_and_original_request_identity',
        'exact_operation_event_chain_and_OP_PREPARED_audit_intent',
        'reconstructed_owner_typed_before_and_after_image_evidence',
        'current_entity_equals_exact_before_image_or_create_absence',
        'no_Audit_Logs_row_for_intended_Audit_ID',
        'no_Audit_Logs_row_for_prior_Operation_ID',
        'no_UNIQUE_AUDIT_VERIFIED_event',
        'shared_transaction_lock_held_through_readback_and_flush'
      ],
      event_details: {
        resolution: 'NO_COMMIT_VERIFIED',
        evidenceRefs: 'exact_before_image_when_present_and_after_image',
        auditId: 'exact_predeclared_Audit_ID',
        descriptorFingerprint: 'exact_OP_PREPARED_descriptor_fingerprint',
        observedEntityHash: 'before_image_SHA256_or_ABSENT_for_create'
      },
      retry_identity: {
        Request_ID: 'unchanged',
        Operation_Sequence: 'unchanged',
        Operation_ID: 'new_unique_ID',
        Attempt_Number: 'max_prior_attempt_for_same_Request_ID_and_Operation_Sequence_plus_one'
      },
      blocked_conditions: [
        'any_audit_row_exists_or_audit_lookup_is_ambiguous',
        'entity_matches_neither_exact_before_image_nor_create_absence',
        'entity_matches_after_image_but_no_audit_commit_is_verified',
        'operation_event_or_projection_chain_is_missing_conflicting_or_unreadable',
        'evidence_owner_kind_hash_or_payload_mismatch',
        'request_or_operation_event_append_projection_or_flush_is_unverified'
      ],
      committed_attempt_rule: 'A COMMITTED attempt with exact Audit_ID row and UNIQUE_AUDIT_VERIFIED event is immutable and is never repeated.',
      no_commit_attempt_rule: 'Only an attempt resolved to ROLLED_BACK by exact read-back may be superseded by a new attempt. Existing attempt rows, events and evidence are never overwritten or deleted.',
      physical_schema_change: false
    }
  };
  if (JSON.stringify(spec.operation_reconciliation_contract) !== JSON.stringify(expectedOperationReconciliation)) {
    add('OPERATION_RECONCILIATION_CONTRACT_MISMATCH', 'No-commit resolution must require trusted evidence, exact read-back and a new immutable attempt identity without physical schema changes.');
  }

  if (eventContracts.inline_representation !== 'Canonical compact JSON object; empty detail payload is the literal {}.' ||
      eventContracts.oversize_representation !== 'The Event_Details cell contains the Evidence_ID; payload is stored as immutable evidence chunks with Payload_Kind EVENT_DETAILS and matching typed owner.') {
    add('EVENT_DETAILS_REPRESENTATION_MISMATCH', 'Inline and oversize event detail representations must be explicit.');
  }

  return {
    valid: errors.length === 0,
    errors,
    metrics: { tableCount: tables.length, columnCount, externalReferenceCount: externalRows.length, fieldContractGapCount: gaps.length, resolvedFieldContractCount: resolved.length }
  };
}


function validateEventDetailPayload(spec, kind, eventType, payload) {
  const errors = [];
  const add = (code, detail) => errors.push({code, detail});
  const contracts = spec && spec.event_details_contracts && spec.event_details_contracts[kind];
  const definition = contracts && contracts.event_types && contracts.event_types[eventType];
  if (!definition) return {valid:false, errors:[{code:'UNKNOWN_EVENT_DETAIL_CONTRACT',detail:String(kind)+'.'+String(eventType)}]};
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return {valid:false,errors:[{code:'EVENT_DETAILS_OBJECT_REQUIRED',detail:eventType}]};
  for (const key of definition.required_fields || []) if (!Object.prototype.hasOwnProperty.call(payload,key)) add('EVENT_DETAIL_REQUIRED_FIELD_MISSING',key);
  for (const key of Object.keys(payload)) if (!(definition.allowed_fields || []).includes(key)) add('EVENT_DETAIL_FIELD_NOT_ALLOWED',key);
  const validId = value => typeof value === 'string' && /^[A-Za-z0-9._:-]{1,128}$/.test(value);
  const validHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
  if (kind === 'request' && eventType === 'REQUEST_RESERVED' && Object.prototype.hasOwnProperty.call(payload,'auditIntents')) {
    const intents = payload.auditIntents;
    if (!Array.isArray(intents) || intents.length < 1 || intents.length > 101) add('AUDIT_INTENT_CARDINALITY_INVALID','auditIntents must contain 1..101 ordered entries');
    else {
      const seen = new Set();
      const auditTable = (spec.tables || []).find(table => table.name === 'Audit_Logs');
      const entityKeys = new Set((auditTable && auditTable.typed_reference && auditTable.typed_reference.allowed_types) || CORE_EXECUTION_ENTITY_KEYS);
      const required = ['auditId','sequence','descriptorFingerprint','resourceKey','actionKey','entityKey','entityId','projectId','occurredAt','reason','beforeImageEvidenceId','afterImageEvidenceId'];
      for (let i=0;i<intents.length;i++) {
        const item=intents[i], label='auditIntents['+i+']';
        if (!item || typeof item !== 'object' || Array.isArray(item)) { add('AUDIT_INTENT_OBJECT_REQUIRED',label); continue; }
        for (const key of required) if (!Object.prototype.hasOwnProperty.call(item,key)) add('AUDIT_INTENT_FIELD_MISSING',label+'.'+key);
        for (const key of Object.keys(item)) if (!required.includes(key)) add('AUDIT_INTENT_FIELD_NOT_ALLOWED',label+'.'+key);
        if (!validId(item.auditId)) add('AUDIT_INTENT_ID_INVALID',label+'.auditId');
        else if (seen.has(item.auditId)) add('AUDIT_INTENT_ID_DUPLICATE',item.auditId);
        else seen.add(item.auditId);
        if (!Number.isInteger(item.sequence) || item.sequence !== i+1) add('AUDIT_INTENT_SEQUENCE_INVALID',label+'.sequence');
        if (!validHash(item.descriptorFingerprint)) add('AUDIT_INTENT_FINGERPRINT_INVALID',label+'.descriptorFingerprint');
        if (typeof item.resourceKey !== 'string' || (item.resourceKey !== '' && !EXPECTED_RESOURCES.includes(item.resourceKey))) add('AUDIT_INTENT_RESOURCE_INVALID',label+'.resourceKey');
        if (typeof item.actionKey !== 'string' || !EXPECTED_ACTIONS.includes(item.actionKey)) add('AUDIT_INTENT_ACTION_INVALID',label+'.actionKey');
        if (typeof item.entityKey !== 'string' || typeof item.entityId !== 'string' || ((item.entityKey === '') !== (item.entityId === '')) || (item.entityKey !== '' && !entityKeys.has(item.entityKey))) add('AUDIT_INTENT_TYPED_ENTITY_INVALID',label+'.entityKey/entityId');
        if (item.resourceKey === '' && (item.entityKey !== '' || item.entityId !== '' || item.projectId !== '')) add('AUDIT_INTENT_GLOBAL_SCOPE_INVALID',label);
        if (typeof item.projectId !== 'string') add('AUDIT_INTENT_PROJECT_ID_INVALID',label+'.projectId');
        if (typeof item.occurredAt !== 'string' || !Number.isFinite(Date.parse(item.occurredAt)) || new Date(item.occurredAt).toISOString() !== item.occurredAt) add('AUDIT_INTENT_TIMESTAMP_INVALID',label+'.occurredAt');
        if (typeof item.reason !== 'string' || !item.reason.trim() || item.reason.length > 500) add('AUDIT_INTENT_REASON_INVALID',label+'.reason');
        for (const field of ['beforeImageEvidenceId','afterImageEvidenceId']) if (typeof item[field] !== 'string' || (item[field] !== '' && !validId(item[field]))) add('AUDIT_INTENT_EVIDENCE_ID_INVALID',label+'.'+field);
      }
    }
  }
  if (kind === 'operation' && eventType === 'OPERATION_PREPARED') {
    const hasId=Object.prototype.hasOwnProperty.call(payload,'auditId'), hasHash=Object.prototype.hasOwnProperty.call(payload,'descriptorFingerprint');
    if (hasId !== hasHash) add('OPERATION_AUDIT_INTENT_PAIR_MISMATCH','auditId and descriptorFingerprint must be present together');
    if (hasId && !validId(payload.auditId)) add('OPERATION_AUDIT_ID_INVALID','auditId');
    if (hasHash && !validHash(payload.descriptorFingerprint)) add('OPERATION_AUDIT_FINGERPRINT_INVALID','descriptorFingerprint');
  }
  return {valid:errors.length===0,errors};
}

function validateApplicabilityMatrix(matrix) {
  const errors = [];
  const add = (code, detail) => errors.push({ code, detail });
  if (!matrix || JSON.stringify(matrix.headers) !== JSON.stringify(EXPECTED_MATRIX_HEADERS)) {
    add('APPLICABILITY_MATRIX_HEADER_MISMATCH', 'Expected the exact seven DEC-019 columns.');
    return { valid: false, errors, metrics: {} };
  }
  const rows = matrix.rows || [];
  if (rows.length !== 252) add('APPLICABILITY_CELL_COUNT_MISMATCH', 'Expected 252 cells; found ' + rows.length + '.');
  const resources = new Set();
  const actions = new Set();
  const cells = new Set();
  for (const row of rows) {
    const resource = row.Resource_Key;
    const action = row.Action_Key;
    const code = row.Applicability_Code;
    const key = resource + '|' + action;
    resources.add(resource);
    actions.add(action);
    if (cells.has(key)) add('DUPLICATE_APPLICABILITY_CELL', key);
    cells.add(key);
    if (!EXPECTED_RESOURCES.includes(resource)) add('UNKNOWN_CANONICAL_RESOURCE', resource);
    if (!EXPECTED_ACTIONS.includes(action)) add('UNKNOWN_CANONICAL_ACTION', action);
    if (!['S', 'C', 'A', 'SYS', 'N'].includes(code)) add('INVALID_APPLICABILITY_CODE', key + ':' + code);
    const expectedEligible = (code === 'S' || code === 'C') ? 'YES' : 'NO';
    if (row.Assignment_Grant_Eligible !== expectedEligible) add('GRANT_ELIGIBILITY_MISMATCH', key + ':' + code);
    if (row.Contract_Status !== 'BINDING_TARGET_APPLICABILITY_DEC019') add('APPLICABILITY_NOT_DEC019_BOUND', key);
    if (!row.Applicability_Rule || !row.Evidence_Reference) add('APPLICABILITY_EVIDENCE_MISSING', key);
  }
  if (JSON.stringify([...resources].sort()) !== JSON.stringify(EXPECTED_RESOURCES)) add('RESOURCE_NAMESPACE_MISMATCH', 'Expected the exact 28-resource DEC-014 namespace.');
  if (JSON.stringify([...actions].sort()) !== JSON.stringify(EXPECTED_ACTIONS.slice().sort())) add('ACTION_NAMESPACE_MISMATCH', 'Expected the exact nine-action namespace.');
  if (cells.size !== 252) add('APPLICABILITY_CARTESIAN_COVERAGE_MISMATCH', 'Expected exactly 28 resources × nine actions.');
  return { valid: errors.length === 0, errors, metrics: { resourceCount: resources.size, actionCount: actions.size, cellCount: rows.length } };
}

function validatePmoDisposition(disposition) {
  const errors = [];
  const add = (code, detail) => errors.push({ code, detail });
  if (!disposition || JSON.stringify(disposition.headers) !== JSON.stringify(EXPECTED_PMO_HEADERS)) {
    add('PMO_DISPOSITION_HEADER_MISMATCH', 'Expected the exact seven DEC-019 disposition columns.');
    return { valid: false, errors, metrics: {} };
  }
  const rows = disposition.rows || [];
  if (rows.length !== 14) add('PMO_DISPOSITION_ROW_COUNT_MISMATCH', 'Expected 14 rows; found ' + rows.length + '.');
  const capabilities = new Set();
  for (const row of rows) {
    if (!row.Capability || !row.Candidate_Resource_or_Action || !row.Disposition || !row.Canonical_Resource_Action_Contract || !row.Source_Evidence) add('PMO_DISPOSITION_REQUIRED_VALUE_MISSING', row.Capability || '(blank capability)');
    if (capabilities.has(row.Capability)) add('DUPLICATE_PMO_CAPABILITY', row.Capability);
    capabilities.add(row.Capability);
    if (row.Approval_Status !== 'BINDING_TARGET_ENDPOINT_DISPOSITION_DEC019') add('PMO_DISPOSITION_NOT_DEC019_BOUND', row.Capability);
  }
  return { valid: errors.length === 0, errors, metrics: { dispositionCount: rows.length, uniqueCapabilityCount: capabilities.size } };
}

function validateClosureRegisters(rootDir) {
  const errors = [];
  const add = (code, detail) => errors.push({ code, detail });
  const read = name => parseCsv(fs.readFileSync(path.join(rootDir, 'docs', 'modernization', name), 'utf8'));
  const matrix = read('CANONICAL_SCHEMA_CLOSURE_MATRIX.csv');
  if (matrix.rowWidths.some(width => width !== matrix.headers.length)) add('CLOSURE_MATRIX_ROW_WIDTH_MISMATCH', 'Every matrix row must have exactly 20 columns.');
  const crosswalk = read('WP03_ACCEPTANCE_TRACEABILITY.csv');
  const fieldDictionary = read('FIELD_DICTIONARY_BASELINE.csv');
  const targetDictionary = read('CANONICAL_TARGET_FIELD_DICTIONARY.csv');
  const schemaInventory = read('SCHEMA_INVENTORY.csv');
  const entityMap = read('LEGACY_TO_CANONICAL_MAPPING.csv');
  const relationshipRegister = read('RELATIONSHIP_REGISTER.csv');
  const typedReferences = read('CANONICAL_TYPED_REFERENCE_REGISTER.csv');
  const docTargetTableNames = new Set([
    'Document_Revisions',
    'Document_Revision_Review_Attempts',
    'Document_Revision_Events',
    'Document_Transmittals',
    'Document_Transmittal_Events',
    'External_Recipients',
    'Transmittal_Recipient_Assignments',
    'Transmittal_Recipient_Assignment_Events',
    'Transmittal_Receipts',
    'Transmittal_Recipient_Verification_Attempts'
  ]);
  const matrixRows = matrix.rows;
  const expectedMatrixHeaders = ['matrix_id', 'source_record_type', 'source_table_key', 'source_table_label', 'source_field', 'candidate_canonical_field', 'field_role_or_relationship_type', 'source_declared_type', 'source_requiredness', 'relationship_target', 'metadata_status_dictionary', 'metadata_status_crosswalk_before_reconciliation', 'metadata_status_crosswalk_current', 'semantic_review_status_crosswalk', 'traceability_status', 'source_evidence', 'target_disposition', 'target_contract_status', 'closure_gap', 'closure_rule'];
  if (JSON.stringify(matrix.headers) !== JSON.stringify(expectedMatrixHeaders)) add('CLOSURE_MATRIX_HEADER_MISMATCH', 'Expected the exact ordered 20-column closure matrix contract.');
  const matrixIds = matrixRows.map(row => row.matrix_id);
  if (new Set(matrixIds).size !== matrixIds.length) add('DUPLICATE_CLOSURE_MATRIX_ID', 'matrix_id values must be unique.');
  const typeCounts = {};
  for (const row of matrixRows) typeCounts[row.source_record_type] = (typeCounts[row.source_record_type] || 0) + 1;
  const expectedTypes = {
    FIELD_DICTIONARY: 94,
    ACCEPTANCE_CROSSWALK: 812,
    STATUS_RECONCILIATION: 40,
    RELATIONSHIP_REGISTER: 124,
    CANONICAL_TARGET_RELATIONSHIP: 83,
    APPROVED_TARGET_FIELD: 49,
    APPROVED_PHYSICAL_TARGET_FIELD: 60,
    PROPOSED_LOGICAL_TARGET_FIELD: 140
  };
  for (const [type, count] of Object.entries(expectedTypes)) if (typeCounts[type] !== count) add('CLOSURE_MATRIX_RECORD_COUNT_MISMATCH', type + ': expected ' + count + ', found ' + (typeCounts[type] || 0));

  const crossFieldRows = crosswalk.rows.filter(row => row.record_type === 'FIELD');
  const sourceFields = crossFieldRows.filter(row => row.source_table.includes(' / '));
  const targetFields = crossFieldRows.filter(row => !row.source_table.includes(' / '));
  if (sourceFields.length !== 771) add('SOURCE_CROSSWALK_FIELD_COUNT_MISMATCH', 'Expected 771 source fields; found ' + sourceFields.length + '.');
  if (targetFields.length !== 108) add('TARGET_CROSSWALK_FIELD_COUNT_MISMATCH', 'Expected 108 target fields; found ' + targetFields.length + '.');
  const matrixCrossKeys = new Set(matrixRows.filter(row => row.source_record_type === 'ACCEPTANCE_CROSSWALK').map(row => row.source_table_key + '|' + row.source_field));
  const sourceKeys = new Set(sourceFields.map(row => row.source_table.split(' / ')[0].trim().toUpperCase() + '|' + row.source_field));
  if (sourceKeys.size !== 771) add('SOURCE_CROSSWALK_KEY_COLLISION', 'Expected 771 unique source table/field keys; found ' + sourceKeys.size + '.');
  for (const key of sourceKeys) if (!matrixCrossKeys.has(key)) add('SOURCE_CROSSWALK_FIELD_MISSING_FROM_MATRIX', key);

  const targetMatrixRows = matrixRows.filter(row => row.source_record_type === 'APPROVED_TARGET_FIELD' || row.source_record_type === 'APPROVED_PHYSICAL_TARGET_FIELD');
  const targetMatrixCount = targetMatrixRows.length;
  const approvedTargetDictionaryRows = targetDictionary.rows.filter(row => row.metadata_status !== 'PROPOSED_LOGICAL_CONTRACT_PHYSICAL_SPEC_OPEN');
  const proposedDocumentControlDictionaryRows = targetDictionary.rows.filter(row => row.metadata_status === 'PROPOSED_LOGICAL_CONTRACT_PHYSICAL_SPEC_OPEN' && docTargetTableNames.has(row.table_key));
  const targetDictionaryKeys = targetDictionary.rows.map(row => row.table_key + '|' + row.field_name);
  if (targetDictionary.rows.length !== 249) add('TARGET_DICTIONARY_RECORD_COUNT_MISMATCH', 'Expected 249 target dictionary rows: 109 approved logical fields and 140 proposed Document Control fields.');
  if (new Set(targetDictionaryKeys).size !== targetDictionaryKeys.length) add('DUPLICATE_TARGET_DICTIONARY_FIELD', 'Target dictionary table_key/field_name pairs must be unique.');

  if (targetMatrixCount !== approvedTargetDictionaryRows.length || targetMatrixCount !== 109) add('TARGET_FIELD_TRACEABILITY_COUNT_MISMATCH', 'Approved target dictionary and logical matrix must both contain 109 fields; Projects.Drive_Folder_ID remains outside the physical package.');
  const targetMatrixKeys = new Set(targetMatrixRows.map(row => String(row.source_table_key).toUpperCase() + '|' + row.source_field));
  for (const row of approvedTargetDictionaryRows) if (!targetMatrixKeys.has(String(row.table_key).toUpperCase() + '|' + row.field_name)) add('TARGET_DICTIONARY_FIELD_MISSING_FROM_MATRIX', row.table_key + '|' + row.field_name);
  const proposedDocumentControlMatrixRows = matrixRows.filter(row => row.source_record_type === 'PROPOSED_LOGICAL_TARGET_FIELD' && docTargetTableNames.has(row.source_table_label));
  if (proposedDocumentControlDictionaryRows.length !== 140 || proposedDocumentControlMatrixRows.length !== 140) add('PROPOSED_DOCUMENT_CONTROL_FIELD_COUNT_MISMATCH', 'Expected 140 proposed Document Control fields in both dictionary and matrix after removing six Operation_ID fields under DEC-018.');
  const proposedDocumentControlMatrixKeys = new Set(proposedDocumentControlMatrixRows.map(row => String(row.source_table_key).toUpperCase() + '|' + row.source_field));
  for (const row of proposedDocumentControlDictionaryRows) if (!proposedDocumentControlMatrixKeys.has(String(row.table_key).toUpperCase() + '|' + row.field_name)) add('PROPOSED_DOCUMENT_CONTROL_DICTIONARY_FIELD_MISSING_FROM_MATRIX', row.table_key + '|' + row.field_name);
  if (proposedDocumentControlDictionaryRows.some(row => row.field_name === 'Operation_ID')) add('DOCUMENT_CONTROL_OPERATION_ID_FIELD_PRESENT', 'Document Control correlation uses Request_ID and typed Audit_Logs.Entity_Key + Entity_ID; no Operation_ID fields are approved.');
  for (const row of targetFields) if (!targetMatrixKeys.has(String(row.source_table).toUpperCase() + '|' + row.source_field)) add('TARGET_CROSSWALK_FIELD_MISSING_FROM_MATRIX', row.source_table + '|' + row.source_field);

  const dictRows = fieldDictionary.rows;
  const dictStatusCounts = {};
  for (const row of dictRows) dictStatusCounts[row.metadata_status] = (dictStatusCounts[row.metadata_status] || 0) + 1;
  // 2026-12-17 source review classified System_Settings.Setting_Key/Setting_Value as PARTIAL_EVIDENCE; total unresolved fields remain 72.
  if (dictRows.length !== 771 || dictStatusCounts.VERIFIED_SOURCE_REVIEW !== 699 || dictStatusCounts.PARTIAL_EVIDENCE !== 69 || dictStatusCounts.UNCLASSIFIED !== 3) add('FIELD_DICTIONARY_BASELINE_MISMATCH', JSON.stringify(dictStatusCounts));
  const unresolvedDictKeys = new Set(matrixRows.filter(row => row.source_record_type === 'FIELD_DICTIONARY').map(row => row.source_table_key + '|' + row.source_field));
  for (const row of dictRows.filter(row => row.metadata_status === 'PARTIAL_EVIDENCE' || row.metadata_status === 'UNCLASSIFIED')) {
    if (!unresolvedDictKeys.has(row.table_key + '|' + row.field_name)) add('UNRESOLVED_DICTIONARY_FIELD_MISSING', row.table_key + '|' + row.field_name);
  }

  if (schemaInventory.rows.length !== 47) add('SCHEMA_INVENTORY_TABLE_COUNT_MISMATCH', 'Expected 47 inventoried source tables.');
  if (entityMap.rows.length !== 5) add('ENTITY_MAPPING_ROW_COUNT_MISMATCH', 'Expected five hierarchy entity mappings.');
  const canonicalEntities = entityMap.rows.map(row => row.canonical_entity);
  if (JSON.stringify(canonicalEntities) !== JSON.stringify(['Project', 'Module', 'Activity', 'Task', 'Sub-Task'])) add('ENTITY_MAPPING_HIERARCHY_MISMATCH', JSON.stringify(canonicalEntities));
  if (typedReferences.rows.length !== 124) add('TYPED_REFERENCE_REGISTER_COUNT_MISMATCH', 'Expected 124 typed source-reference records.');
  if (relationshipRegister.rows.length !== 206) add('RELATIONSHIP_REGISTER_COUNT_MISMATCH', 'Expected 206 relationship records, including DEC-024 Project Drive folder mapping and proposed Document Control relationships; two pre-existing Project_Assignments duplicate tuples remain unchanged.');
  if (crosswalk.rows.filter(row => row.record_type === 'RELATIONSHIP').length !== 124) add('RELATIONSHIP_CROSSWALK_COUNT_MISMATCH', 'Expected 124 source relationship traceability rows.');
  const proposedDocumentControlTraceFields = crosswalk.rows.filter(row => row.record_type === 'TARGET_FIELD' && docTargetTableNames.has(row.target_table_or_entity));
  const proposedDocumentControlTraceRelationships = crosswalk.rows.filter(row => row.record_type === 'TARGET_RELATIONSHIP' && docTargetTableNames.has(row.source_table));
  if (proposedDocumentControlTraceFields.length !== 140) add('DOCUMENT_CONTROL_TRACE_FIELD_COUNT_MISMATCH', 'Expected 140 proposed target-field traceability records.');
  if (proposedDocumentControlTraceRelationships.length !== 54) add('DOCUMENT_CONTROL_TRACE_RELATIONSHIP_COUNT_MISMATCH', 'Expected 54 proposed target relationship traceability records.');
  const projectDriveFolderFieldRows = crosswalk.rows.filter(row => row.record_type === 'TARGET_FIELD' && row.target_table_or_entity === 'Projects' && row.target_key === 'Drive_Folder_ID');
  const projectDriveFolderRelationshipRows = crosswalk.rows.filter(row => row.record_type === 'TARGET_RELATIONSHIP' && row.source_table === 'Projects' && row.source_field === 'Drive_Folder_ID' && row.target_table_or_entity === 'Google Drive Folders' && row.target_key === 'Folder_ID');
  if (projectDriveFolderFieldRows.length !== 1 || projectDriveFolderRelationshipRows.length !== 1) add('PROJECT_DRIVE_FOLDER_TRACEABILITY_MISMATCH', 'DEC-024 requires exactly one logical Project Drive folder field and one external folder relationship trace.');
  const proposedDocumentControlTraceFieldKeys = new Set(proposedDocumentControlTraceFields.map(row => row.target_table_or_entity + '|' + row.target_key));
  for (const row of proposedDocumentControlDictionaryRows) if (!proposedDocumentControlTraceFieldKeys.has(row.table_key + '|' + row.field_name)) add('DOCUMENT_CONTROL_FIELD_TRACEABILITY_MISSING', row.table_key + '|' + row.field_name);
  const proposedDocumentControlTraceRelationshipKeys = new Set(proposedDocumentControlTraceRelationships.map(row => row.source_table + '|' + row.source_field + '|' + row.target_table_or_entity + '|' + row.target_key));
  const docActorRelationshipRows = relationshipRegister.rows.filter(row => (row.source_table === 'Document_Revision_Review_Attempts' && row.source_field === 'Submitted_By_User_ID') || (['Document_Revision_Events', 'Document_Transmittal_Events', 'Transmittal_Recipient_Assignment_Events'].includes(row.source_table) && row.source_field === 'Actor_User_ID'));
  for (const row of docActorRelationshipRows) if (!proposedDocumentControlTraceRelationshipKeys.has(row.source_table + '|' + row.source_field + '|' + row.target_table_or_entity + '|' + row.target_key)) add('DOCUMENT_CONTROL_ACTOR_RELATIONSHIP_TRACEABILITY_MISSING', row.source_table + '|' + row.source_field);
  const matrixSourceRelationshipKeys = new Set(matrixRows.filter(row => row.source_record_type === 'RELATIONSHIP_REGISTER').map(row => String(row.source_table_key).toLowerCase() + '|' + String(row.source_field).toLowerCase()));
  for (const row of typedReferences.rows) if (!matrixSourceRelationshipKeys.has(String(row.source_table).toLowerCase() + '|' + String(row.source_field).toLowerCase())) add('TYPED_REFERENCE_MISSING_FROM_MATRIX', row.source_table + '.' + row.source_field);

  const matrixRelationshipCount = (typeCounts.RELATIONSHIP_REGISTER || 0) + (typeCounts.CANONICAL_TARGET_RELATIONSHIP || 0);
  if (matrixRelationshipCount !== 207) add('RELATIONSHIP_MATRIX_COUNT_MISMATCH', 'Expected 207 source/target relationship records: 124 source relationships and 83 canonical target relationships, including DEC-024.');
  const canonicalMatrixRows = matrixRows.filter(row => row.source_record_type === 'CANONICAL_TARGET_RELATIONSHIP');
  const canonicalKey = row => [row.source_table, row.source_field, row.target_table_or_entity, row.target_key].map(v => String(v || '').replace(/\s+/g, ' ').trim().toLowerCase()).join('|');
  const matrixKey = row => [row.source_table_label, row.source_field, row.relationship_target, row.candidate_canonical_field].map(v => String(v || '').replace(/\s+/g, ' ').trim().toLowerCase()).join('|');
  const matrixRelationKeys = new Set(canonicalMatrixRows.map(matrixKey));
  const targetTableNames = new Set(EXPECTED_TABLE_ORDER);
  const targetRelationRows = relationshipRegister.rows.filter(row => targetTableNames.has(row.source_table) && /DEC-016|DEC-017|DEC-018|DEC-019|DEC-024/.test(row.source_evidence_or_open_question || ''));
  if (targetRelationRows.length !== 28) add('TARGET_RELATIONSHIP_REGISTER_COUNT_MISMATCH', 'Expected 28 target relationship rows including DEC-019 grant relations and the DEC-024 Project Drive folder mapping; found ' + targetRelationRows.length + '.');
  for (const row of targetRelationRows) if (!matrixRelationKeys.has(canonicalKey(row))) add('TARGET_RELATIONSHIP_MISSING_FROM_MATRIX', row.source_table + '.' + row.source_field);
  if (docActorRelationshipRows.length !== 4) add('DOCUMENT_CONTROL_ACTOR_RELATIONSHIP_COUNT_MISMATCH', 'Expected four conditional Document Control actor relationships.');
  for (const row of docActorRelationshipRows) if (!matrixRelationKeys.has(canonicalKey(row))) add('DOCUMENT_CONTROL_ACTOR_RELATIONSHIP_MISSING_FROM_MATRIX', row.source_table + '.' + row.source_field);

  const docTargetRelationshipRows = relationshipRegister.rows.filter(row => docTargetTableNames.has(row.source_table));
  const docTargetMatrixRows = canonicalMatrixRows.filter(row => docTargetTableNames.has(row.source_table_label));
  const docTargetTraceRows = proposedDocumentControlTraceRelationships.filter(row => docTargetTableNames.has(row.source_table));
  if (docTargetRelationshipRows.length !== 54 || docTargetMatrixRows.length !== 54 || docTargetTraceRows.length !== 54) {
    add('DOCUMENT_CONTROL_RELATIONSHIP_TRACEABILITY_COUNT_MISMATCH', JSON.stringify({
      relationshipRegister: docTargetRelationshipRows.length,
      closureMatrix: docTargetMatrixRows.length,
      acceptanceTraceability: docTargetTraceRows.length
    }));
  }
  const docTargetTraceKeys = new Set(docTargetTraceRows.map(canonicalKey));
  for (const row of docTargetRelationshipRows) {
    const key = canonicalKey(row);
    if (!matrixRelationKeys.has(key)) add('DOCUMENT_CONTROL_RELATIONSHIP_MISSING_FROM_MATRIX', key);
    if (!docTargetTraceKeys.has(key)) add('DOCUMENT_CONTROL_RELATIONSHIP_MISSING_FROM_ACCEPTANCE_TRACEABILITY', key);
  }
  const unsupportedOperationFks = docTargetRelationshipRows.filter(row =>
    row.source_field === 'Operation_ID' && row.target_table_or_entity === 'Core_Execution_Operation_Journal'
  );
  if (unsupportedOperationFks.length) add('DOCUMENT_CONTROL_UNAPPROVED_CORE_EXECUTION_OPERATION_FK', 'Document Control Operation_ID must not reference the hierarchy-only Core_Execution_Operation_Journal.');

  return {
    valid: errors.length === 0,
    errors,
    metrics: {
      closureMatrixRows: matrixRows.length,
      sourceFieldsCovered: sourceKeys.size,
      targetFieldsCovered: targetMatrixCount,
      targetDictionaryRows: targetDictionary.rows.length,
      proposedLogicalDocumentControlFields: proposedDocumentControlDictionaryRows.length,
      proposedDocumentControlActorRelationships: docActorRelationshipRows.length,
      proposedDocumentControlTraceFields: proposedDocumentControlTraceFields.length,
      proposedDocumentControlTraceRelationships: proposedDocumentControlTraceRelationships.length,
      proposedDocumentControlRelationships: docTargetRelationshipRows.length,
      partialAndUnclassifiedFields: dictStatusCounts.PARTIAL_EVIDENCE + dictStatusCounts.UNCLASSIFIED,
      sourceInventoryTables: schemaInventory.rows.length,
      hierarchyEntityMappings: entityMap.rows.length,
      typedReferenceRecords: typedReferences.rows.length,
      relationshipRegisterRows: relationshipRegister.rows.length,
      matrixRelationshipRecords: matrixRelationshipCount,
      acceptanceTraceabilityRecords: crosswalk.rows.length
    }
  };
}

function validateCoreExecutionPackage(rootDir) {
  const errors = [];
  let spec;
  try {
    spec = JSON.parse(fs.readFileSync(path.join(rootDir, 'docs', 'modernization', 'CORE_EXECUTION_CANONICAL_SCHEMA_V1.json'), 'utf8'));
  } catch (error) {
    return { valid: false, errors: [{ code: 'SCHEMA_SPEC_READ_OR_PARSE_FAILED', detail: error.message }], metrics: {} };
  }
  const matrix = parseCsv(fs.readFileSync(path.join(rootDir, 'docs', 'modernization', 'CANONICAL_RESOURCE_ACTION_APPLICABILITY_MATRIX.csv'), 'utf8'));
  const pmo = parseCsv(fs.readFileSync(path.join(rootDir, 'docs', 'modernization', 'PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv'), 'utf8'));
  const schemaReport = validateSchemaSpec(spec);
  const matrixReport = validateApplicabilityMatrix(matrix);
  const pmoReport = validatePmoDisposition(pmo);
  const closureReport = validateClosureRegisters(rootDir);
  for (const [name, report] of [['schema', schemaReport], ['applicability', matrixReport], ['PMO', pmoReport], ['closure', closureReport]]) {
    for (const error of report.errors) errors.push({ area: name, code: error.code, detail: error.detail });
  }
  return {
    valid: errors.length === 0,
    errors,
    metrics: {
      schema: schemaReport.metrics,
      applicability: matrixReport.metrics,
      pmo: pmoReport.metrics,
      closure: closureReport.metrics
    },
    openFieldContractGaps: spec.field_contract_gaps || [],
    scopeLimitations: spec.scope_limitations
  };
}

module.exports = {
  EXPECTED_TABLE_HEADERS,
  EXPECTED_TABLE_ORDER,
  EXPECTED_ACTIONS,
  EXPECTED_RESOURCES,
  parseCsv,
  validateSchemaSpec,
  validateEventDetailPayload,
  validateApplicabilityMatrix,
  validatePmoDisposition,
  validateClosureRegisters,
  validateCoreExecutionPackage
};

if (require.main === module) {
  const rootDir = path.resolve(__dirname, '..');
  const report = validateCoreExecutionPackage(rootDir);
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  if (!report.valid) process.exitCode = 1;
}
