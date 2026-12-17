/*
 * PMS-VRY Core Execution physical-contract primitives.
 * Pure/offline module: no Apps Script services, storage, locks or network.
 * Exact schema authority: DEC-016/017/018/019 and the approved physical adapter contract.
 */
var PMS_CORE_PHYSICAL_HEADERS = Object.freeze({
  API_Request_Ledger: Object.freeze([
    'Request_ID','Scope_Key','Endpoint','Idempotency_Key','Payload_Fingerprint','Status',
    'Response_JSON','Created_At','Updated_At','Expires_At','Failure_Message','Project_ID',
    'Actor_User_ID','Actor_Identity_Snapshot','Response_Evidence_ID'
  ]),
  API_Request_Events: Object.freeze([
    'Request_Event_ID','Request_ID','Prior_Status','New_Status','Event_Type',
    'Actor_User_ID','Actor_Identity_Snapshot','Event_Details','Created_At'
  ]),
  Core_Execution_Operation_Journal: Object.freeze([
    'Operation_ID','Request_ID','Operation_Sequence','Attempt_Number','Entity_Key','Entity_ID',
    'Project_ID','Action_Key','Actor_User_ID','Actor_Identity_Snapshot','Expected_Record_Version',
    'Before_Image_Evidence','After_Image_Evidence','Before_Image_Hash','After_Image_Hash',
    'Status','Audit_ID','Failure_Details','Compensation_Details','Created_At','Updated_At'
  ]),
  Core_Execution_Operation_Events: Object.freeze([
    'Operation_Event_ID','Operation_ID','Prior_Status','New_Status','Event_Type',
    'Actor_User_ID','Actor_Identity_Snapshot','Event_Details','Created_At'
  ]),
  Core_Execution_Evidence_Chunks: Object.freeze([
    'Evidence_ID','Owner_Type','Owner_ID','Payload_Kind','Chunk_Index','Chunk_Count',
    'Payload_Chunk','Chunk_SHA256','Full_SHA256','Created_At'
  ]),
  Audit_Logs: Object.freeze([
    'Audit_ID','Occurred_At','Actor_User_ID','Actor_Identity_Snapshot','Resource_Key',
    'Entity_Key','Entity_ID','Project_ID','Action_Key','Before_Image_Evidence_ID',
    'After_Image_Evidence_ID','Reason','Request_ID','Operation_ID'
  ])
});

var PMS_CORE_PHYSICAL_ENUMS = Object.freeze({
  Owner_Type: Object.freeze(['OPERATION','REQUEST']),
  Payload_Kind: Object.freeze([
    'BEFORE_IMAGE','AFTER_IMAGE','RESPONSE_JSON','FAILURE_DETAILS',
    'COMPENSATION_DETAILS','EVENT_DETAILS'
  ]),
  Entity_Key: Object.freeze(['Projects','Modules','Activities','Tasks','Sub_Tasks']),
  Action_Key: Object.freeze(['create','edit','archive','restore']),
  Operation_Status: Object.freeze([
    'PREPARED','APPLIED','COMMITTED','ROLLED_BACK','ROLLBACK_FAILED','RECONCILIATION_REQUIRED'
  ])
});

var PMS_CORE_OPERATION_TRANSITIONS = Object.freeze({
  '': Object.freeze(['PREPARED']),
  PREPARED: Object.freeze(['APPLIED','ROLLED_BACK','ROLLBACK_FAILED','RECONCILIATION_REQUIRED']),
  APPLIED: Object.freeze(['COMMITTED','ROLLED_BACK','ROLLBACK_FAILED','RECONCILIATION_REQUIRED']),
  ROLLBACK_FAILED: Object.freeze(['RECONCILIATION_REQUIRED','ROLLED_BACK']),
  RECONCILIATION_REQUIRED: Object.freeze(['ROLLED_BACK'])
});

function pmsCorePhysicalText_(value) {
  return String(value === undefined || value === null ? '' : value).trim();
}

function pmsCorePhysicalCanonicalJson(value) {
  function normalize(input) {
    if (Array.isArray(input)) return input.map(normalize);
    if (input && typeof input === 'object') {
      var output = {};
      Object.keys(input).sort().forEach(function (key) {
        if (input[key] === undefined) throw new Error('UNDEFINED_JSON_VALUE');
        output[key] = normalize(input[key]);
      });
      return output;
    }
    if (typeof input === 'number' && !isFinite(input)) throw new Error('NON_FINITE_JSON_NUMBER');
    return input;
  }
  return JSON.stringify(normalize(value));
}

function pmsCorePhysicalAssertHeaders(tableName, actualHeaders) {
  var expected = PMS_CORE_PHYSICAL_HEADERS[tableName];
  if (!expected) throw new Error('UNKNOWN_PHYSICAL_TABLE:' + tableName);
  if (!Array.isArray(actualHeaders) || actualHeaders.length !== expected.length) {
    throw new Error('PHYSICAL_HEADER_WIDTH_MISMATCH:' + tableName);
  }
  for (var i = 0; i < expected.length; i++) {
    if (actualHeaders[i] !== expected[i]) {
      throw new Error('PHYSICAL_HEADER_MISMATCH:' + tableName + ':' + i);
    }
  }
  return true;
}

function pmsCorePhysicalBuildRequestRow(input) {
  input = input || {};
  var required = ['requestId','scopeKey','endpoint','payloadFingerprint',
    'createdAt','actorUserId','actorIdentitySnapshot'];
  var idempotencyKey = input.idempotencyKey == null ? '' : String(input.idempotencyKey);
  if (idempotencyKey !== idempotencyKey.trim()) throw new Error('INVALID_IDEMPOTENCY_KEY');
  required.forEach(function (key) {
    if (!pmsCorePhysicalText_(input[key])) throw new Error('REQUEST_FIELD_REQUIRED:' + key);
  });
  var response = input.responseJson == null ? '' : String(input.responseJson);
  var evidenceId = pmsCorePhysicalText_(input.responseEvidenceId);
  if (input.status === 'COMPLETED' && Boolean(response) === Boolean(evidenceId)) {
    throw new Error('COMPLETED_REQUEST_REQUIRES_EXACTLY_ONE_RESPONSE_REPRESENTATION');
  }
  if (response && evidenceId) throw new Error('REQUEST_RESPONSE_REPRESENTATION_CONFLICT');
  return {
    Request_ID: input.requestId, Scope_Key: input.scopeKey, Endpoint: input.endpoint,
    Idempotency_Key: idempotencyKey, Payload_Fingerprint: input.payloadFingerprint,
    Status: input.status || 'IN_PROGRESS', Response_JSON: response,
    Created_At: input.createdAt, Updated_At: input.updatedAt || input.createdAt,
    Expires_At: input.expiresAt || '', Failure_Message: input.failureMessage || '',
    Project_ID: input.projectId || '', Actor_User_ID: input.actorUserId,
    Actor_Identity_Snapshot: input.actorIdentitySnapshot, Response_Evidence_ID: evidenceId
  };
}

function pmsCorePhysicalBuildOperationRow(input) {
  input = input || {};
  ['operationId','requestId','operationSequence','attemptNumber','entityKey','entityId',
    'actionKey','actorUserId','actorIdentitySnapshot','createdAt'].forEach(function (key) {
    if (input[key] === undefined || input[key] === null || String(input[key]).trim() === '') {
      throw new Error('OPERATION_FIELD_REQUIRED:' + key);
    }
  });
  if (PMS_CORE_PHYSICAL_ENUMS.Entity_Key.indexOf(input.entityKey) === -1) throw new Error('INVALID_ENTITY_KEY');
  if (PMS_CORE_PHYSICAL_ENUMS.Action_Key.indexOf(input.actionKey) === -1) throw new Error('INVALID_ACTION_KEY');
  if (input.operationSequence < 1 || input.attemptNumber < 1) throw new Error('INVALID_OPERATION_SEQUENCE');
  var create = input.actionKey === 'create';
  if (create && (input.beforeEvidenceId || input.beforeImageHash)) throw new Error('CREATE_MUST_NOT_HAVE_BEFORE_IMAGE');
  if (!create && (!input.beforeEvidenceId || !input.beforeImageHash)) throw new Error('BEFORE_IMAGE_EVIDENCE_REQUIRED');
  if (!input.afterEvidenceId || !input.afterImageHash) throw new Error('AFTER_IMAGE_EVIDENCE_REQUIRED');
  return {
    Operation_ID: input.operationId, Request_ID: input.requestId,
    Operation_Sequence: input.operationSequence, Attempt_Number: input.attemptNumber,
    Entity_Key: input.entityKey, Entity_ID: input.entityId, Project_ID: input.projectId || '',
    Action_Key: input.actionKey, Actor_User_ID: input.actorUserId,
    Actor_Identity_Snapshot: input.actorIdentitySnapshot,
    Expected_Record_Version: input.expectedRecordVersion == null ? '' : input.expectedRecordVersion,
    Before_Image_Evidence: input.beforeEvidenceId || '', After_Image_Evidence: input.afterEvidenceId,
    Before_Image_Hash: input.beforeImageHash || '', After_Image_Hash: input.afterImageHash,
    Status: 'PREPARED', Audit_ID: '', Failure_Details: '', Compensation_Details: '',
    Created_At: input.createdAt, Updated_At: input.createdAt
  };
}

function pmsCorePhysicalAssertOperationTransition(priorStatus, nextStatus) {
  var allowed = PMS_CORE_OPERATION_TRANSITIONS[pmsCorePhysicalText_(priorStatus)] || [];
  if (allowed.indexOf(nextStatus) === -1) throw new Error('INVALID_OPERATION_TRANSITION:' + priorStatus + '>' + nextStatus);
  return true;
}

function pmsCorePhysicalBuildEventRow(input, eventType) {
  input = input || {};
  if (eventType !== 'REQUEST' && eventType !== 'OPERATION') throw new Error('INVALID_EVENT_OWNER_TYPE');
  var requestEvent = eventType === 'REQUEST';
  var ownerId = requestEvent ? input.requestId : input.operationId;
  if (!pmsCorePhysicalText_(ownerId) || !pmsCorePhysicalText_(input.eventId) ||
      !pmsCorePhysicalText_(input.newStatus) || !pmsCorePhysicalText_(input.actorUserId) ||
      !pmsCorePhysicalText_(input.actorIdentitySnapshot) || !pmsCorePhysicalText_(input.createdAt)) {
    throw new Error('EVENT_REQUIRED_FIELD_MISSING');
  }
  if (!requestEvent) pmsCorePhysicalAssertOperationTransition(input.priorStatus || '', input.newStatus);
  return requestEvent ? {
    Request_Event_ID: input.eventId, Request_ID: ownerId,
    Prior_Status: input.priorStatus || '', New_Status: input.newStatus,
    Event_Type: input.type || 'STATE_TRANSITION', Actor_User_ID: input.actorUserId,
    Actor_Identity_Snapshot: input.actorIdentitySnapshot,
    Event_Details: input.detailsEvidenceId || pmsCorePhysicalCanonicalJson(input.details || {}),
    Created_At: input.createdAt
  } : {
    Operation_Event_ID: input.eventId, Operation_ID: ownerId,
    Prior_Status: input.priorStatus || '', New_Status: input.newStatus,
    Event_Type: input.type || 'STATE_TRANSITION', Actor_User_ID: input.actorUserId,
    Actor_Identity_Snapshot: input.actorIdentitySnapshot,
    Event_Details: input.detailsEvidenceId || pmsCorePhysicalCanonicalJson(input.details || {}),
    Created_At: input.createdAt
  };
}

function pmsCorePhysicalCreateEvidence(input, services) {
  input = input || {};
  services = services || {};
  if (typeof services.sha256 !== 'function') throw new Error('SHA256_SERVICE_REQUIRED');
  var ownerType = pmsCorePhysicalText_(input.ownerType);
  if (PMS_CORE_PHYSICAL_ENUMS.Owner_Type.indexOf(ownerType) === -1) throw new Error('INVALID_EVIDENCE_OWNER_TYPE');
  if (!pmsCorePhysicalText_(input.ownerId) || !pmsCorePhysicalText_(input.evidenceId)) throw new Error('EVIDENCE_OWNER_AND_ID_REQUIRED');
  if (PMS_CORE_PHYSICAL_ENUMS.Payload_Kind.indexOf(input.payloadKind) === -1) throw new Error('INVALID_EVIDENCE_PAYLOAD_KIND');
  if (input.payload === undefined || input.payload === null || !pmsCorePhysicalText_(input.createdAt)) throw new Error('EVIDENCE_PAYLOAD_AND_TIMESTAMP_REQUIRED');
  var payload = String(input.payload);
  var chunkSize = Number(input.chunkSize);
  if (!isFinite(chunkSize) || chunkSize < 1 || Math.floor(chunkSize) !== chunkSize) throw new Error('INVALID_EVIDENCE_CHUNK_SIZE');
  var chunks = [];
  var cursor = 0;
  while (cursor < payload.length) {
    var end = Math.min(cursor + chunkSize, payload.length);
    // A UTF-16 surrogate pair must stay in one chunk.
    if (end < payload.length && end > cursor &&
        /[\uD800-\uDBFF]/.test(payload.charAt(end - 1)) &&
        /[\uDC00-\uDFFF]/.test(payload.charAt(end))) end -= 1;
    if (end === cursor) end = Math.min(cursor + 2, payload.length);
    chunks.push(payload.slice(cursor, end));
    cursor = end;
  }
  if (!chunks.length) chunks.push('');
  var fullHash = services.sha256(payload);
  return chunks.map(function (piece, index) {
    return {
      Evidence_ID: input.evidenceId, Owner_Type: ownerType, Owner_ID: input.ownerId,
      Payload_Kind: input.payloadKind, Chunk_Index: index + 1, Chunk_Count: chunks.length,
      Payload_Chunk: piece, Chunk_SHA256: services.sha256(piece),
      Full_SHA256: fullHash, Created_At: input.createdAt
    };
  });
}

function pmsCorePhysicalReconstructEvidence(rows, services) {
  services = services || {};
  if (typeof services.sha256 !== 'function') throw new Error('SHA256_SERVICE_REQUIRED');
  if (!Array.isArray(rows) || !rows.length) throw new Error('EVIDENCE_CHUNKS_MISSING');
  var sorted = rows.slice().sort(function (a,b) { return Number(a.Chunk_Index) - Number(b.Chunk_Index); });
  var first = sorted[0], count = Number(first.Chunk_Count);
  if (!count || sorted.length !== count) throw new Error('EVIDENCE_CHUNK_COUNT_MISMATCH');
  var seen = Object.create(null), payload = '';
  sorted.forEach(function (row, index) {
    if (row.Evidence_ID !== first.Evidence_ID || row.Owner_Type !== first.Owner_Type ||
        row.Owner_ID !== first.Owner_ID || row.Payload_Kind !== first.Payload_Kind ||
        Number(row.Chunk_Count) !== count || row.Full_SHA256 !== first.Full_SHA256) {
      throw new Error('EVIDENCE_CHUNK_METADATA_MISMATCH');
    }
    var chunkIndex = Number(row.Chunk_Index);
    if (chunkIndex !== index + 1 || seen[chunkIndex]) throw new Error('EVIDENCE_CHUNK_SEQUENCE_INVALID');
    seen[chunkIndex] = true;
    if (services.sha256(String(row.Payload_Chunk)) !== row.Chunk_SHA256) throw new Error('EVIDENCE_CHUNK_HASH_MISMATCH');
    payload += String(row.Payload_Chunk);
  });
  if (services.sha256(payload) !== first.Full_SHA256) throw new Error('EVIDENCE_FULL_HASH_MISMATCH');
  return { payload: payload, evidenceId: first.Evidence_ID, ownerType: first.Owner_Type,
    ownerId: first.Owner_ID, payloadKind: first.Payload_Kind };
}

function pmsCorePhysicalBuildAuditRow(input) {
  input = input || {};
  ['auditId','occurredAt','actorUserId','actorIdentitySnapshot','resourceKey','entityKey',
    'entityId','actionKey','reason','requestId','operationId'].forEach(function (key) {
    if (!pmsCorePhysicalText_(input[key])) throw new Error('AUDIT_REQUIRED_FIELD:' + key);
  });
  if (PMS_CORE_PHYSICAL_ENUMS.Entity_Key.indexOf(input.entityKey) === -1) throw new Error('INVALID_AUDIT_ENTITY_KEY');
  if (PMS_CORE_PHYSICAL_ENUMS.Action_Key.indexOf(input.actionKey) === -1) throw new Error('INVALID_AUDIT_ACTION_KEY');
  if (input.resourceKey !== input.entityKey) throw new Error('AUDIT_RESOURCE_ENTITY_MISMATCH');
  return {
    Audit_ID: input.auditId, Occurred_At: input.occurredAt,
    Actor_User_ID: input.actorUserId, Actor_Identity_Snapshot: input.actorIdentitySnapshot,
    Resource_Key: input.resourceKey, Entity_Key: input.entityKey, Entity_ID: input.entityId,
    Project_ID: input.projectId || '', Action_Key: input.actionKey,
    Before_Image_Evidence_ID: input.beforeEvidenceId || '',
    After_Image_Evidence_ID: input.afterEvidenceId || '', Reason: input.reason,
    Request_ID: input.requestId, Operation_ID: input.operationId
  };
}

function pmsCorePhysicalAppendUniqueAudit(port, expectedRow) {
  if (!port || typeof port.findAuditByOperationId !== 'function' ||
      typeof port.findAuditById !== 'function' || typeof port.appendAuditRow !== 'function') {
    throw new Error('AUDIT_PORT_METHODS_REQUIRED');
  }
  var existing = port.findAuditByOperationId(expectedRow.Operation_ID);
  var idCollision = port.findAuditById(expectedRow.Audit_ID);
  if (idCollision && (!existing || idCollision.Audit_ID !== existing.Audit_ID)) {
    throw new Error('AUDIT_ID_ALREADY_EXISTS');
  }
  if (existing) {
    if (!pmsCorePhysicalRowsEqual_(existing, expectedRow)) throw new Error('AUDIT_OPERATION_ID_CONFLICT');
    var existingById = port.findAuditById(expectedRow.Audit_ID);
    if (!existingById || !pmsCorePhysicalRowsEqual_(existingById, expectedRow)) {
      throw new Error('AUDIT_READBACK_MISMATCH');
    }
    return existingById;
  }
  try {
    port.appendAuditRow(expectedRow);
  } catch (writeError) {
    // An ambiguous append is resolved only by exact lookup; never blind-retry.
    var observed = port.findAuditByOperationId(expectedRow.Operation_ID);
    var observedById = port.findAuditById(expectedRow.Audit_ID);
    if (observed && observedById && pmsCorePhysicalRowsEqual_(observed, expectedRow) &&
        pmsCorePhysicalRowsEqual_(observedById, expectedRow)) return observed;
    throw new Error('AUDIT_APPEND_OUTCOME_INDETERMINATE:' + String(writeError.message || writeError));
  }
  var byOperation = port.findAuditByOperationId(expectedRow.Operation_ID);
  var byId = port.findAuditById(expectedRow.Audit_ID);
  if (!byOperation || !byId || !pmsCorePhysicalRowsEqual_(byOperation, expectedRow) ||
      !pmsCorePhysicalRowsEqual_(byId, expectedRow)) throw new Error('AUDIT_READBACK_MISMATCH');
  return byId;
}

function pmsCorePhysicalRowsEqual_(left, right) {
  return pmsCorePhysicalCanonicalJson(left) === pmsCorePhysicalCanonicalJson(right);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PMS_CORE_PHYSICAL_HEADERS: PMS_CORE_PHYSICAL_HEADERS,
    PMS_CORE_PHYSICAL_ENUMS: PMS_CORE_PHYSICAL_ENUMS,
    pmsCorePhysicalCanonicalJson: pmsCorePhysicalCanonicalJson,
    pmsCorePhysicalAssertHeaders: pmsCorePhysicalAssertHeaders,
    pmsCorePhysicalBuildRequestRow: pmsCorePhysicalBuildRequestRow,
    pmsCorePhysicalBuildOperationRow: pmsCorePhysicalBuildOperationRow,
    pmsCorePhysicalAssertOperationTransition: pmsCorePhysicalAssertOperationTransition,
    pmsCorePhysicalBuildEventRow: pmsCorePhysicalBuildEventRow,
    pmsCorePhysicalCreateEvidence: pmsCorePhysicalCreateEvidence,
    pmsCorePhysicalReconstructEvidence: pmsCorePhysicalReconstructEvidence,
    pmsCorePhysicalBuildAuditRow: pmsCorePhysicalBuildAuditRow,
    pmsCorePhysicalAppendUniqueAudit: pmsCorePhysicalAppendUniqueAudit
  };
}
