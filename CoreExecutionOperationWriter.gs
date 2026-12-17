/*
 * Hierarchy-only Core Execution Operation Writer.
 * Consumes an issued shared request operation-context; never creates a
 * Request_ID, resolves an actor, acquires a lock, or performs RPC dispatch.
 */
function pmsCreateCoreExecutionOperationWriter(dependencies) {
  dependencies = dependencies || {};
  var port = dependencies.port;
  var physical = dependencies.physical;
  var auditWriter = dependencies.auditWriter;
  var contract = dependencies.contract || {};
  if (typeof dependencies.isIssuedOperationContext !== 'function') throw new Error('OPERATION_CONTEXT_VERIFIER_REQUIRED');
  if (!port || !physical || !auditWriter ||
      typeof auditWriter.append !== 'function') throw new Error('OPERATION_WRITER_DEPENDENCIES_REQUIRED');
  [
    'newId','now','sha256','flush','isLockHeld','readEntity','appendEvidenceChunks','listEvidenceChunks',
    'appendOperationRow','findOperationById','appendOperationEvent',
    'findOperationEventById','updateOperationProjection'
  ].forEach(function (name) {
    if (typeof port[name] !== 'function') throw new Error('OPERATION_WRITER_PORT_METHOD_REQUIRED:' + name);
  });
  if (!Array.isArray(contract.entityKeys) || !Array.isArray(contract.actionKeys)) {
    throw new Error('OPERATION_WRITER_CONTRACT_REQUIRED');
  }

  var preparedHandles = typeof WeakSet === 'function' ? new WeakSet() : null;
  function clone(value) {
    if (Array.isArray(value)) return value.map(clone);
    if (value && typeof value === 'object') {
      var out = {};
      Object.keys(value).forEach(function (key) { out[key] = clone(value[key]); });
      return out;
    }
    return value;
  }
  function same(a,b) {
    return physical.pmsCorePhysicalCanonicalJson(a) === physical.pmsCorePhysicalCanonicalJson(b);
  }
  function requiredText(value, field, allowBlank) {
    if (typeof value !== 'string' || value !== value.trim() || (!allowBlank && !value)) {
      throw new Error('OPERATION_WRITER_FIELD_INVALID:' + field);
    }
    return value;
  }
  function reconstructEvidence(evidenceId, operationId, kind, payload) {
    var evidence = physical.pmsCorePhysicalReconstructEvidence(
      port.listEvidenceChunks(evidenceId), {sha256:port.sha256});
    if (evidence.evidenceId !== evidenceId || evidence.ownerType !== 'OPERATION' ||
        evidence.ownerId !== operationId || evidence.payloadKind !== kind || evidence.payload !== payload) {
      throw new Error('OPERATION_EVIDENCE_READBACK_MISMATCH:' + kind);
    }
    return evidence;
  }
  function appendEvidence(evidenceId, operationId, kind, payload) {
    if (!evidenceId) throw new Error('OPERATION_EVIDENCE_ID_REQUIRED:' + kind);
    var existingChunks = port.listEvidenceChunks(evidenceId);
    if (existingChunks && existingChunks.length) {
      reconstructEvidence(evidenceId,operationId,kind,payload);
      return {id:evidenceId,hash:port.sha256(payload)};
    }
    var chunks = physical.pmsCorePhysicalCreateEvidence({
      evidenceId:evidenceId, ownerType:'OPERATION', ownerId:operationId,
      payloadKind:kind, payload:payload,
      chunkSize:dependencies.evidenceChunkSize || 30000, createdAt:port.now()
    }, {sha256:port.sha256});
    try { port.appendEvidenceChunks(chunks); }
    catch (writeError) {
      try { reconstructEvidence(evidenceId,operationId,kind,payload); }
      catch (readError) {
        throw new Error('OPERATION_EVIDENCE_APPEND_INDETERMINATE:' + String(writeError.message || writeError));
      }
    }
    reconstructEvidence(evidenceId,operationId,kind,payload);
    return {id:evidenceId,hash:port.sha256(payload)};
  }
  function appendEvent(operation, context, priorStatus, nextStatus, eventType, details) {
    var eventId = 'OPEVT-' + port.sha256(operation.Operation_ID + '|' + eventType);
    var row = physical.pmsCorePhysicalBuildEventRow({
      eventId:eventId, operationId:operation.Operation_ID,
      priorStatus:priorStatus, newStatus:nextStatus, type:eventType,
      actorUserId:context.Actor_User_ID,
      actorIdentitySnapshot:context.Actor_Identity_Snapshot,
      details:details || {}, createdAt:eventType === 'OPERATION_PREPARED' ? operation.Created_At : operation.Updated_At
    },'OPERATION');
    var existingEvent = port.findOperationEventById(eventId);
    if (existingEvent) {
      if (!same(existingEvent,row)) throw new Error('OPERATION_EVENT_ID_COLLISION');
      return existingEvent;
    }
    try { port.appendOperationEvent(row); }
    catch (writeError) {
      var recovered = port.findOperationEventById(row.Operation_Event_ID);
      if (!recovered || !same(recovered,row)) {
        throw new Error('OPERATION_EVENT_APPEND_INDETERMINATE:' + String(writeError.message || writeError));
      }
      return recovered;
    }
    var observed = port.findOperationEventById(row.Operation_Event_ID);
    if (!observed || !same(observed,row)) throw new Error('OPERATION_EVENT_READBACK_MISMATCH');
    return observed;
  }
  function updateProjection(current, next) {
    try { port.updateOperationProjection(current.Operation_ID,current,next); }
    catch (writeError) {
      var afterError = port.findOperationById(current.Operation_ID);
      if (!afterError || !same(afterError,next)) {
        throw new Error('OPERATION_PROJECTION_UPDATE_INDETERMINATE:' + String(writeError.message || writeError));
      }
      return afterError;
    }
    var observed = port.findOperationById(current.Operation_ID);
    if (!observed || !same(observed,next)) throw new Error('OPERATION_PROJECTION_READBACK_MISMATCH');
    return observed;
  }

  function assertSharedLockHeld(context) {
    if (!context || context.Lock_Owner_Mode === 'COORDINATOR_OWNS_LOCK' || port.isLockHeld() !== true) {
      throw new Error('SHARED_TRANSACTION_LOCK_NOT_HELD');
    }
  }

  function prepare(operationContext, input) {
    input = input || {};
    if (!operationContext || typeof operationContext !== 'object' || dependencies.isIssuedOperationContext(operationContext) !== true) throw new Error('ISSUED_OPERATION_CONTEXT_REQUIRED');
    assertSharedLockHeld(operationContext);
    var requestId = requiredText(operationContext.Request_ID,'Request_ID',false);
    var actorUserId = requiredText(operationContext.Actor_User_ID,'Actor_User_ID',false);
    var actorSnapshot = requiredText(operationContext.Actor_Identity_Snapshot,'Actor_Identity_Snapshot',false);
    var projectId = requiredText(operationContext.Project_ID,'Project_ID',false);
    var operationId = requiredText(operationContext.Operation_ID,'Operation_ID',false);
    if (!/^[A-Za-z0-9._:-]{1,128}$/.test(operationId)) throw new Error('OPERATION_ID_INVALID');
    var sequence = operationContext.Operation_Sequence;
    var intent = operationContext.Audit_Intent;
    if (!Number.isInteger(sequence) || sequence < 1 || !intent ||
        intent.sequence !== sequence || intent.auditId !== operationContext.Audit_ID ||
        intent.auditId !== operationContext.auditId ||
        intent.descriptorFingerprint !== operationContext.Audit_Descriptor_Fingerprint ||
        intent.descriptorFingerprint !== operationContext.descriptorFingerprint) {
      throw new Error('OPERATION_CONTEXT_AUDIT_INTENT_MISMATCH');
    }
    var entityKey = requiredText(input.entityKey,'Entity_Key',false);
    var entityId = requiredText(input.entityId,'Entity_ID',false);
    var actionKey = requiredText(input.actionKey,'Action_Key',false);
    var operationProjectId = requiredText(input.projectId,'Project_ID',false);
    var reason = requiredText(input.reason,'Reason',false);
    if (contract.entityKeys.indexOf(entityKey) === -1 ||
        contract.actionKeys.indexOf(actionKey) === -1) throw new Error('OPERATION_ENTITY_ACTION_NOT_ALLOWED');
    if (operationProjectId !== projectId || intent.projectId !== projectId ||
        intent.entityKey !== entityKey || intent.entityId !== entityId ||
        intent.actionKey !== actionKey || intent.reason !== reason) {
      throw new Error('OPERATION_CONTEXT_SCOPE_OR_DESCRIPTOR_MISMATCH');
    }
    var create = actionKey === 'create';
    if (create && input.beforeImage != null) throw new Error('CREATE_BEFORE_IMAGE_NOT_ALLOWED');
    if (!create && (input.beforeImage == null || typeof input.beforeImage !== 'object')) {
      throw new Error('BEFORE_IMAGE_REQUIRED');
    }
    if (!input.afterImage || typeof input.afterImage !== 'object' || Array.isArray(input.afterImage)) throw new Error('AFTER_IMAGE_REQUIRED');
    if (!create && Array.isArray(input.beforeImage)) throw new Error('BEFORE_IMAGE_INVALID');
    if (create && intent.beforeImageEvidenceId !== '') throw new Error('CREATE_BEFORE_EVIDENCE_MUST_BE_BLANK');
    if (!create && !intent.beforeImageEvidenceId) throw new Error('BEFORE_EVIDENCE_ID_REQUIRED');
    if (!intent.afterImageEvidenceId) throw new Error('AFTER_EVIDENCE_ID_REQUIRED');

    var attemptNumber = input.attemptNumber == null ? 1 : input.attemptNumber;
    if (!Number.isInteger(attemptNumber) || attemptNumber < 1) throw new Error('OPERATION_ATTEMPT_INVALID');
    var currentEntity = port.readEntity(entityKey,entityId);
    if (create && currentEntity !== null) throw new Error('CREATE_ENTITY_ALREADY_EXISTS');
    if (!create && !same(currentEntity,input.beforeImage)) throw new Error('STALE_BEFORE_IMAGE');
    var beforeJson = create ? '' : physical.pmsCorePhysicalCanonicalJson(input.beforeImage);
    var afterJson = physical.pmsCorePhysicalCanonicalJson(input.afterImage);
    var beforeEvidence = create ? null :
      appendEvidence(intent.beforeImageEvidenceId,operationId,'BEFORE_IMAGE',beforeJson);
    var afterEvidence = appendEvidence(intent.afterImageEvidenceId,operationId,'AFTER_IMAGE',afterJson);
    var stamp = port.now();
    var operation = physical.pmsCorePhysicalBuildOperationRow({
      operationId:operationId, requestId:requestId, operationSequence:sequence,
      attemptNumber:attemptNumber, entityKey:entityKey, entityId:entityId,
      projectId:projectId, actionKey:actionKey, actorUserId:actorUserId,
      actorIdentitySnapshot:actorSnapshot, expectedRecordVersion:input.expectedRecordVersion,
      beforeEvidenceId:beforeEvidence && beforeEvidence.id,
      afterEvidenceId:afterEvidence.id,
      beforeImageHash:beforeEvidence && beforeEvidence.hash,
      afterImageHash:afterEvidence.hash, createdAt:stamp
    });
    var existing = port.findOperationById(operationId);
    if (existing) {
      operation.Created_At = existing.Created_At;
      operation.Updated_At = existing.Updated_At;
      if (!same(existing,operation)) throw new Error('OPERATION_ID_ALREADY_EXISTS');
    }
    if (!existing) {
      try { port.appendOperationRow(operation); }
      catch (writeError) {
        var recovered = port.findOperationById(operationId);
        if (!recovered || !same(recovered,operation)) {
          throw new Error('OPERATION_APPEND_INDETERMINATE:' + String(writeError.message || writeError));
        }
      }
    }
    var stored = port.findOperationById(operationId);
    if (!stored || !same(stored,operation)) throw new Error('OPERATION_APPEND_READBACK_MISMATCH');
    appendEvent(stored,operationContext,'','PREPARED','OPERATION_PREPARED',{
      entityKey:entityKey, auditId:intent.auditId,
      descriptorFingerprint:intent.descriptorFingerprint
    });
    port.flush();
    var handle = Object.freeze({
      operation:freeze(stored), operationContext:freeze(clone(operationContext)),
      beforeImageJson:beforeJson, afterImageJson:afterJson
    });
    if (preparedHandles) preparedHandles.add(handle);
    return handle;
  }
  function freeze(value) {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.keys(value).forEach(function (key) { freeze(value[key]); });
    return Object.freeze(value);
  }

  function markEntityWriteVerified(handle) {
    if (!preparedHandles || !handle || !preparedHandles.has(handle)) throw new Error('PREPARED_OPERATION_HANDLE_REQUIRED');
    assertSharedLockHeld(handle.operationContext);
    var expected = JSON.parse(handle.afterImageJson);
    var current = port.findOperationById(handle.operation.Operation_ID);
    if (!current) throw new Error('OPERATION_NOT_FOUND');
    var observedAfterImage = port.readEntity(current.Entity_Key,current.Entity_ID);
    if (!same(expected,observedAfterImage)) throw new Error('ENTITY_AFTER_IMAGE_READBACK_MISMATCH');
    if (current.Status === 'COMMITTED') return current;
    if (current.Status === 'APPLIED') {
      appendEvent(current,handle.operationContext,'PREPARED','APPLIED','ENTITY_WRITE_VERIFIED',{});
      return current;
    }
    if (current.Status !== 'PREPARED') throw new Error('OPERATION_NOT_PREPARED:' + current.Status);
    var next = clone(current);
    physical.pmsCorePhysicalAssertOperationTransition(current.Status,'APPLIED');
    next.Status = 'APPLIED';
    next.Updated_At = port.now();
    var stored = updateProjection(current,next);
    appendEvent(stored,handle.operationContext,'PREPARED','APPLIED','ENTITY_WRITE_VERIFIED',{});
    port.flush();
    return stored;
  }

  function commit(handle) {
    if (!preparedHandles || !handle || !preparedHandles.has(handle)) throw new Error('PREPARED_OPERATION_HANDLE_REQUIRED');
    var applied = markEntityWriteVerified(handle);
    var context = handle.operationContext;
    var intent = context.Audit_Intent;
    if (applied.Status === 'COMMITTED' && applied.Audit_ID !== intent.auditId) {
      throw new Error('COMMITTED_AUDIT_ID_MISMATCH');
    }
    var auditResult = auditWriter.append({
      actorUserId:context.Actor_User_ID,
      actorIdentitySnapshot:context.Actor_Identity_Snapshot,
      requestId:context.Request_ID,
      operationId:context.Operation_ID,
      auditIntent:intent
    });
    var stored = applied;
    if (applied.Status !== 'COMMITTED') {
      var next = clone(applied);
      physical.pmsCorePhysicalAssertOperationTransition(applied.Status,'COMMITTED');
      next.Status = 'COMMITTED';
      next.Audit_ID = intent.auditId;
      next.Updated_At = port.now();
      stored = updateProjection(applied,next);
    }
    appendEvent(stored,context,'APPLIED','COMMITTED','UNIQUE_AUDIT_VERIFIED',{auditId:intent.auditId});
    port.flush();
    return {replayed:auditResult.replayed === true,operation:stored,audit:auditResult.row};
  }

  return Object.freeze({prepare:prepare,markEntityWriteVerified:markEntityWriteVerified,commit:commit});
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {pmsCreateCoreExecutionOperationWriter:pmsCreateCoreExecutionOperationWriter};
}
