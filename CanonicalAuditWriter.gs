/*
 * Shared canonical Audit_Logs writer.
 * Pure/injected-port prototype only; no Apps Script services or live storage.
 * Audit_ID is predeclared by the immutable request audit intent. Ambiguous
 * writes are resolved by exact Audit_ID read-back; this writer never retries
 * an append or deletes an audit row.
 */
function pmsCreateCanonicalAuditWriter(dependencies) {
  dependencies = dependencies || {};
  var port = dependencies.port;
  var contract = dependencies.contract || {};
  if (!port || typeof port.findAuditById !== 'function' ||
      typeof port.appendAuditRow !== 'function' || typeof port.sha256 !== 'function' ||
      typeof port.canonicalJson !== 'function' || typeof port.flush !== 'function') {
    throw new Error('CANONICAL_AUDIT_PORT_REQUIRED');
  }
  if (!Array.isArray(contract.resources) || !Array.isArray(contract.actions) ||
      !Array.isArray(contract.entityKeys) || typeof contract.isApplicable !== 'function') {
    throw new Error('CANONICAL_AUDIT_CONTRACT_REQUIRED');
  }

  function same(a, b) {
    return port.canonicalJson(a) === port.canonicalJson(b);
  }
  function text(value, field, allowBlank) {
    if (typeof value !== 'string' || (!allowBlank && !value.trim()) ||
        value !== value.trim()) throw new Error('CANONICAL_AUDIT_FIELD_INVALID:' + field);
    return value;
  }
  function descriptor(intent) {
    return {
      Audit_ID: intent.auditId,
      Occurred_At: intent.occurredAt,
      Resource_Key: intent.resourceKey,
      Entity_Key: intent.entityKey,
      Entity_ID: intent.entityId,
      Project_ID: intent.projectId,
      Action_Key: intent.actionKey,
      Before_Image_Evidence_ID: intent.beforeImageEvidenceId,
      After_Image_Evidence_ID: intent.afterImageEvidenceId,
      Reason: intent.reason
    };
  }
  function buildRow(input) {
    var intent = input.auditIntent;
    if (!intent || typeof intent !== 'object' || Array.isArray(intent)) {
      throw new Error('CANONICAL_AUDIT_INTENT_REQUIRED');
    }
    var intentFields = [
      'auditId','sequence','descriptorFingerprint','resourceKey','actionKey',
      'entityKey','entityId','projectId','occurredAt','reason',
      'beforeImageEvidenceId','afterImageEvidenceId'
    ];
    Object.keys(intent).forEach(function (key) {
      if (intentFields.indexOf(key) === -1) throw new Error('CANONICAL_AUDIT_INTENT_FIELD_NOT_ALLOWED:' + key);
    });
    intentFields.forEach(function (key) {
      if (!Object.prototype.hasOwnProperty.call(intent,key)) throw new Error('CANONICAL_AUDIT_INTENT_FIELD_MISSING:' + key);
    });
    if (!Number.isInteger(intent.sequence) || intent.sequence < 1) throw new Error('CANONICAL_AUDIT_SEQUENCE_INVALID');
    var auditId = text(intent.auditId, 'Audit_ID', false);
    if (!/^[A-Za-z0-9._:-]{1,128}$/.test(auditId)) throw new Error('CANONICAL_AUDIT_ID_INVALID');
    var resourceKey = text(intent.resourceKey, 'Resource_Key', true);
    var actionKey = text(intent.actionKey, 'Action_Key', false);
    var entityKey = text(intent.entityKey, 'Entity_Key', true);
    var entityId = text(intent.entityId, 'Entity_ID', true);
    var projectId = text(intent.projectId, 'Project_ID', true);
    var occurredAt = text(intent.occurredAt, 'Occurred_At', false);
    if (!Number.isFinite(Date.parse(occurredAt)) || new Date(occurredAt).toISOString() !== occurredAt) {
      throw new Error('CANONICAL_AUDIT_TIMESTAMP_INVALID');
    }
    var reason = text(intent.reason, 'Reason', false);
    if (reason.length > 500) throw new Error('CANONICAL_AUDIT_REASON_INVALID');
    var beforeId = text(intent.beforeImageEvidenceId, 'Before_Image_Evidence_ID', true);
    var afterId = text(intent.afterImageEvidenceId, 'After_Image_Evidence_ID', true);
    [beforeId,afterId].forEach(function (id) {
      if (id && !/^[A-Za-z0-9._:-]{1,128}$/.test(id)) throw new Error('CANONICAL_AUDIT_EVIDENCE_ID_INVALID');
    });
    if (contract.resources.indexOf(resourceKey) === -1 && resourceKey !== '') {
      throw new Error('CANONICAL_AUDIT_RESOURCE_INVALID');
    }
    if (contract.actions.indexOf(actionKey) === -1) throw new Error('CANONICAL_AUDIT_ACTION_INVALID');
    if ((entityKey === '') !== (entityId === '') ||
        (entityKey && contract.entityKeys.indexOf(entityKey) === -1)) {
      throw new Error('CANONICAL_AUDIT_TYPED_ENTITY_INVALID');
    }
    if (resourceKey === '' && (entityKey || entityId || projectId)) {
      throw new Error('CANONICAL_AUDIT_GLOBAL_SCOPE_INVALID');
    }
    if (resourceKey !== '' && contract.isApplicable(resourceKey, actionKey) !== true) {
      throw new Error('CANONICAL_AUDIT_ACTION_NOT_APPLICABLE');
    }
    if (typeof intent.descriptorFingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(intent.descriptorFingerprint)) {\n      throw new Error('CANONICAL_AUDIT_DESCRIPTOR_FINGERPRINT_INVALID');\n    }\n    var expectedFingerprint = port.sha256(port.canonicalJson(descriptor(intent)));
    if (intent.descriptorFingerprint !== expectedFingerprint) {
      throw new Error('CANONICAL_AUDIT_DESCRIPTOR_FINGERPRINT_MISMATCH');
    }
    var actorUserId = text(input.actorUserId, 'Actor_User_ID', false);
    var actorSnapshot = text(input.actorIdentitySnapshot, 'Actor_Identity_Snapshot', false);
    var requestId = text(input.requestId, 'Request_ID', false);\n    if (!/^[A-Za-z0-9._:-]{1,128}$/.test(requestId)) throw new Error('CANONICAL_AUDIT_REQUEST_ID_INVALID');
    var operationId = input.operationId == null ? '' : text(input.operationId, 'Operation_ID', true);
    if (operationId && !/^[A-Za-z0-9._:-]{1,128}$/.test(operationId)) {
      throw new Error('CANONICAL_AUDIT_OPERATION_ID_INVALID');
    }
    return {
      Audit_ID: auditId,
      Occurred_At: occurredAt,
      Actor_User_ID: actorUserId,
      Actor_Identity_Snapshot: actorSnapshot,
      Resource_Key: resourceKey,
      Entity_Key: entityKey,
      Entity_ID: entityId,
      Project_ID: projectId,
      Action_Key: actionKey,
      Before_Image_Evidence_ID: beforeId,
      After_Image_Evidence_ID: afterId,
      Reason: reason,
      Request_ID: requestId,
      Operation_ID: operationId
    };
  }

  function append(input) {
    var expected = buildRow(input);
    var existing = port.findAuditById(expected.Audit_ID);
    if (existing) {
      if (!same(existing, expected)) throw new Error('CANONICAL_AUDIT_ID_COLLISION');
      return {replayed:true,row:existing};
    }
    try {
      port.appendAuditRow(expected);
    } catch (writeError) {
      try { port.flush(); } catch (flushError) { /* read-back below remains authoritative */ }
      var recovered = port.findAuditById(expected.Audit_ID);
      if (recovered && same(recovered, expected)) return {replayed:false,row:recovered,recoveredAfterAmbiguousWrite:true};
      throw new Error('CANONICAL_AUDIT_APPEND_INDETERMINATE:' + String(writeError.message || writeError));
    }
    port.flush();
    var observed = port.findAuditById(expected.Audit_ID);
    if (!observed || !same(observed, expected)) {
      throw new Error('CANONICAL_AUDIT_READBACK_MISMATCH');
    }
    return {replayed:false,row:observed};
  }

  return Object.freeze({append:append,buildRow:buildRow});
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {pmsCreateCanonicalAuditWriter:pmsCreateCanonicalAuditWriter};
}
