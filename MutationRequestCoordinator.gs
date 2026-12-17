/*
 * Shared Mutation Request Coordinator — isolated injected-port prototype.
 * No RPC wiring, Apps Script service access, schema initialization or live I/O.
 * Implements one lock owner, immutable request context and durable reservation.
 */
function pmsCreateMutationRequestCoordinator(dependencies) {
  dependencies = dependencies || {};
  var port = dependencies.port;
  var physical = dependencies.physical;
  if (!port || !physical) throw new Error('COORDINATOR_DEPENDENCIES_REQUIRED');

  var required = [
    'acquireLock','releaseLock','isLockHeld','flush','resolveActor','findRequestByScope',
    'appendRequestRow','appendRequestEvent','findRequestEventById','newId','now',
    'expiryAt','fingerprint','makeScopeKey','sha256','appendEvidenceChunks','listEvidenceChunks'
  ];
  required.forEach(function (name) {
    if (typeof port[name] !== 'function') throw new Error('PORT_METHOD_REQUIRED:' + name);
  });
  if (typeof dependencies.preflight !== 'function') throw new Error('PREFLIGHT_REQUIRED');

  var issuedCapabilities = typeof WeakSet === 'function' ? new WeakSet() : null;
  var consumedCapabilities = typeof WeakSet === 'function' ? new WeakSet() : null;
  var capabilityModes = ['CALLER_OWNS_LOCK','TOP_LEVEL_TRANSFER'];
  var issuedRequestContexts = typeof WeakSet === 'function' ? new WeakSet() : null;
  var issuedOperationContexts = typeof WeakSet === 'function' ? new WeakSet() : null;

  function clone(value) {
    if (Array.isArray(value)) return value.map(clone);
    if (value && typeof value === 'object') {
      var out = {};
      Object.keys(value).forEach(function (key) { out[key] = clone(value[key]); });
      return out;
    }
    return value;
  }
  function freezeDeep(value) {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.keys(value).forEach(function (key) { freezeDeep(value[key]); });
    return Object.freeze(value);
  }
  function same(a, b) {
    return physical.pmsCorePhysicalCanonicalJson(a) === physical.pmsCorePhysicalCanonicalJson(b);
  }
  function requiredText(value, field) {
    if (typeof value !== 'string' || !value.trim() || value !== value.trim()) {
      throw new Error('INVALID_REQUEST_CONTEXT:' + field);
    }
    return value;
  }
  function makeEventDetailsEvidence(requestId, details) {
    var serialized = physical.pmsCorePhysicalCanonicalJson(details);
    var limit = Number(dependencies.inlineEventDetailsLimit || 20000);
    if (serialized.length <= limit) return {details: details};
    var evidenceId = port.newId('EVD');
    var rows = physical.pmsCorePhysicalCreateEvidence({
      evidenceId: evidenceId, ownerType: 'REQUEST', ownerId: requestId,
      payloadKind: 'EVENT_DETAILS', payload: serialized,
      chunkSize: Number(dependencies.evidenceChunkSize || 30000),
      createdAt: port.now()
    }, {sha256: port.sha256});
    try {
      port.appendEvidenceChunks(rows);
    } catch (error) {
      var recovered = physical.pmsCorePhysicalReconstructEvidence(
        port.listEvidenceChunks(evidenceId), {sha256: port.sha256});
      if (recovered.evidenceId !== evidenceId || recovered.ownerType !== 'REQUEST' ||
          recovered.ownerId !== requestId || recovered.payloadKind !== 'EVENT_DETAILS' ||
          recovered.payload !== serialized) {
        throw new Error('REQUEST_EVENT_EVIDENCE_INDETERMINATE:' + String(error.message || error));
      }
    }
    var observed = physical.pmsCorePhysicalReconstructEvidence(
      port.listEvidenceChunks(evidenceId), {sha256: port.sha256});
    if (observed.evidenceId !== evidenceId || observed.ownerType !== 'REQUEST' ||
        observed.ownerId !== requestId || observed.payloadKind !== 'EVENT_DETAILS' ||
        observed.payload !== serialized) throw new Error('REQUEST_EVENT_EVIDENCE_READBACK_MISMATCH');
    return {detailsEvidenceId: evidenceId};
  }
  function auditIntentDescriptor(intent) {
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
  function validateAuditIntents(intents, projectId) {
    if (intents === undefined) return [];
    if (!Array.isArray(intents) || intents.length < 1 || intents.length > 101) {
      throw new Error('AUDIT_INTENT_CARDINALITY_INVALID');
    }
    var contract = dependencies.auditIntentContract || {};
    var resources = contract.resources || [];
    var actions = contract.actions || [];
    var entityKeys = contract.entityKeys || [];
    if (!resources.length || !actions.length || !entityKeys.length) {
      throw new Error('AUDIT_INTENT_CONTRACT_REQUIRED');
    }
    var seen = Object.create(null);
    var allowed = [
      'auditId','sequence','descriptorFingerprint','resourceKey','actionKey',
      'entityKey','entityId','projectId','occurredAt','reason',
      'beforeImageEvidenceId','afterImageEvidenceId'
    ];
    return intents.map(function (source, index) {
      if (!source || typeof source !== 'object' || Array.isArray(source)) {
        throw new Error('AUDIT_INTENT_OBJECT_REQUIRED:' + index);
      }
      Object.keys(source).forEach(function (key) {
        if (allowed.indexOf(key) === -1) throw new Error('AUDIT_INTENT_FIELD_NOT_ALLOWED:' + key);
      });
      allowed.forEach(function (key) {
        if (!Object.prototype.hasOwnProperty.call(source, key)) {
          throw new Error('AUDIT_INTENT_FIELD_MISSING:' + key);
        }
      });
      var item = clone(source);
      if (typeof item.auditId !== 'string' || !/^[A-Za-z0-9._:-]{1,128}$/.test(item.auditId) || seen[item.auditId]) {
        throw new Error('AUDIT_INTENT_ID_INVALID_OR_DUPLICATE');
      }
      seen[item.auditId] = true;
      if (!Number.isInteger(item.sequence) || item.sequence !== index + 1) {
        throw new Error('AUDIT_INTENT_SEQUENCE_INVALID');
      }
      if (typeof item.resourceKey !== 'string' ||
          (item.resourceKey !== '' && resources.indexOf(item.resourceKey) === -1)) {
        throw new Error('AUDIT_INTENT_RESOURCE_INVALID');
      }
      if (typeof item.actionKey !== 'string' || actions.indexOf(item.actionKey) === -1) {
        throw new Error('AUDIT_INTENT_ACTION_INVALID');
      }
      if (typeof item.entityKey !== 'string' || typeof item.entityId !== 'string' ||
          ((item.entityKey === '') !== (item.entityId === '')) ||
          (item.entityKey !== '' && entityKeys.indexOf(item.entityKey) === -1)) {
        throw new Error('AUDIT_INTENT_TYPED_ENTITY_INVALID');
      }
      if (typeof item.projectId !== 'string' || item.projectId !== item.projectId.trim() ||
          item.projectId !== projectId) {
        throw new Error('AUDIT_INTENT_PROJECT_SCOPE_INVALID');
      }
      if (item.resourceKey === '' && (item.entityKey !== '' || item.entityId !== '' || item.projectId !== '')) {
        throw new Error('AUDIT_INTENT_GLOBAL_SCOPE_INVALID');
      }
      if (typeof item.occurredAt !== 'string' || !Number.isFinite(Date.parse(item.occurredAt)) ||
          new Date(item.occurredAt).toISOString() !== item.occurredAt) {
        throw new Error('AUDIT_INTENT_TIMESTAMP_INVALID');
      }
      if (typeof item.reason !== 'string' || !item.reason.trim() || item.reason.length > 500) {
        throw new Error('AUDIT_INTENT_REASON_INVALID');
      }
      ['beforeImageEvidenceId','afterImageEvidenceId'].forEach(function (field) {
        if (typeof item[field] !== 'string' ||
            (item[field] !== '' && !/^[A-Za-z0-9._:-]{1,128}$/.test(item[field]))) {
          throw new Error('AUDIT_INTENT_EVIDENCE_ID_INVALID:' + field);
        }
      });
      if (typeof item.descriptorFingerprint !== 'string' ||
          !/^[a-f0-9]{64}$/.test(item.descriptorFingerprint)) {
        throw new Error('AUDIT_INTENT_FINGERPRINT_INVALID');
      }
      var expectedFingerprint = port.sha256(physical.pmsCorePhysicalCanonicalJson(auditIntentDescriptor(item)));
      if (item.descriptorFingerprint !== expectedFingerprint) {
        throw new Error('AUDIT_INTENT_DESCRIPTOR_TAMPERED');
      }
      return freezeDeep(item);
    });
  }

  function appendReservedEvent(request, actor, endpoint, extraDetails) {
    var details = Object.assign({endpoint: endpoint}, extraDetails || {});
    var detailRef = makeEventDetailsEvidence(request.Request_ID, details);
    var row = physical.pmsCorePhysicalBuildEventRow({
      eventId: port.newId('REQEVT'), requestId: request.Request_ID,
      priorStatus: '', newStatus: 'IN_PROGRESS', type: 'REQUEST_RESERVED',
      actorUserId: actor.userId, actorIdentitySnapshot: actor.identitySnapshot,
      details: detailRef.details, detailsEvidenceId: detailRef.detailsEvidenceId,
      createdAt: port.now()
    }, 'REQUEST');
    try {
      port.appendRequestEvent(row);
    } catch (error) {
      var recovered = port.findRequestEventById(row.Request_Event_ID);
      if (!recovered || !same(recovered, row)) {
        throw new Error('REQUEST_RESERVED_EVENT_INDETERMINATE:' + String(error.message || error));
      }
      return recovered;
    }
    var observed = port.findRequestEventById(row.Request_Event_ID);
    if (!observed || !same(observed, row)) throw new Error('REQUEST_RESERVED_EVENT_READBACK_MISMATCH');
    return observed;
  }
  function replayResponse(row) {
    var serialized = row.Response_JSON || '';
    if (!serialized && row.Response_Evidence_ID) {
      var evidence = physical.pmsCorePhysicalReconstructEvidence(
        port.listEvidenceChunks(row.Response_Evidence_ID), {sha256: port.sha256});
      if (evidence.evidenceId !== row.Response_Evidence_ID || evidence.ownerType !== 'REQUEST' ||
          evidence.ownerId !== row.Request_ID || evidence.payloadKind !== 'RESPONSE_JSON') {
        throw new Error('IDEMPOTENCY_RESPONSE_EVIDENCE_OWNER_MISMATCH');
      }
      serialized = evidence.payload;
    }
    if (!serialized) throw new Error('IDEMPOTENCY_REPLAY_UNAVAILABLE');
    return JSON.parse(serialized);
  }

  function createLockCapability(mode) {
    if (capabilityModes.indexOf(mode) === -1) throw new Error('INVALID_LOCK_OWNER_MODE');
    if (!issuedCapabilities || !consumedCapabilities) throw new Error('LOCK_CAPABILITY_UNAVAILABLE');
    if (port.isLockHeld() !== true) throw new Error('CALLER_LOCK_NOT_HELD');
    var capability = Object.freeze({mode: mode});
    issuedCapabilities.add(capability);
    return capability;
  }

  function reserve(input) {
    input = input || {};
    var endpoint = requiredText(input.endpoint, 'endpoint');
    var idempotent = input.idempotent === true;
    var key = input.idempotencyKey == null ? '' : input.idempotencyKey;
    if (typeof key !== 'string') throw new Error('INVALID_IDEMPOTENCY_KEY');
    if (idempotent && (!/^[A-Za-z0-9._:-]{16,128}$/.test(key))) {
      throw new Error('IDEMPOTENCY_KEY_REQUIRED');
    }
    if (!idempotent && key !== '') throw new Error('NON_IDEMPOTENT_KEY_MUST_BE_BLANK');
    if (input.payload === undefined) throw new Error('REQUEST_PAYLOAD_REQUIRED');

    var mode = input.lockOwnerMode || 'COORDINATOR_OWNS_LOCK';
    var lockToken = null, ownsLock = false, capability = input.lockCapability;
    if (mode === 'COORDINATOR_OWNS_LOCK') {
      if (capability !== undefined) throw new Error('UNEXPECTED_LOCK_CAPABILITY');
      lockToken = port.acquireLock();
      ownsLock = true;
    } else {
      if (capabilityModes.indexOf(mode) === -1 || !issuedCapabilities ||
          !capability || !issuedCapabilities.has(capability) || consumedCapabilities.has(capability) ||
          capability.mode !== mode || port.isLockHeld() !== true) throw new Error('LOCK_OWNERSHIP_CAPABILITY_REQUIRED');
      consumedCapabilities.add(capability);
    }

    var result;
    var operationError = null;
    try {
      var actor = port.resolveActor();
      if (!actor || requiredText(actor.userId, 'Actor_User_ID') !== actor.userId ||
          requiredText(actor.identitySnapshot, 'Actor_Identity_Snapshot') !== actor.identitySnapshot) {
        throw new Error('TRUSTED_ACTOR_CONTEXT_REQUIRED');
      }
      var preflight = dependencies.preflight({
        actor: clone(actor), endpoint: endpoint, payload: clone(input.payload),
        lockOwnerMode: mode
      });
      if (!preflight || preflight.valid !== true) throw new Error('REQUEST_PREFLIGHT_DENIED');
      var projectId = preflight.projectId == null ? '' : String(preflight.projectId);
      if (projectId !== projectId.trim()) throw new Error('INVALID_REQUEST_CONTEXT:Project_ID');
      if (input.projectId !== undefined && String(input.projectId || '') !== projectId) {
        throw new Error('UNVALIDATED_PROJECT_SCOPE_MISMATCH');
      }
      var auditIntents = validateAuditIntents(input.auditIntents, projectId);
      var fingerprint = port.fingerprint({
        endpoint: endpoint, projectId: projectId, payload: clone(input.payload),
        auditIntents: auditIntents
      });
      if (typeof fingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(fingerprint)) {
        throw new Error('INVALID_PAYLOAD_FINGERPRINT');
      }

      var requestId = '';
      var scopeKey;
      if (idempotent) {
        scopeKey = port.makeScopeKey(actor.userId, endpoint, projectId, key);
        var prior = port.findRequestByScope(scopeKey);
        if (prior) {
          if (prior.Actor_User_ID !== actor.userId || prior.Endpoint !== endpoint ||
              prior.Project_ID !== projectId || prior.Idempotency_Key !== key ||
              prior.Scope_Key !== scopeKey) throw new Error('IDEMPOTENCY_SCOPE_ROW_MISMATCH');
          if (prior.Payload_Fingerprint !== fingerprint) throw new Error('IDEMPOTENCY_KEY_REUSE_CONFLICT');
          if (prior.Status !== 'COMPLETED') {
            throw new Error('IDEMPOTENCY_RECONCILIATION_REQUIRED:' + prior.Status);
          }
          result = {
            replayed: true, response: replayResponse(prior), requestId: prior.Request_ID,
            context: freezeDeep({
              Request_ID: prior.Request_ID, Actor_User_ID: actor.userId,
              Actor_Identity_Snapshot: actor.identitySnapshot, Endpoint: endpoint,
              Project_ID: projectId, Idempotency_Key: key, Scope_Key: scopeKey,
              Payload_Fingerprint: fingerprint, Lock_Owner_Mode: mode,
              Audit_Intents: []
            })
          };
          return result;
        }
      } else {
        requestId = port.newId('REQ');
        scopeKey = port.makeScopeKey(actor.userId, endpoint, projectId, '', requestId);
      }
      if (!requestId) requestId = port.newId('REQ');
      if (typeof scopeKey !== 'string' || !scopeKey) throw new Error('REQUEST_SCOPE_KEY_REQUIRED');
      var stamp = port.now();
      var request = physical.pmsCorePhysicalBuildRequestRow({
        requestId: requestId, scopeKey: scopeKey, endpoint: endpoint,
        idempotencyKey: key, payloadFingerprint: fingerprint, status: 'IN_PROGRESS',
        createdAt: stamp, actorUserId: actor.userId,
        actorIdentitySnapshot: actor.identitySnapshot, projectId: projectId,
        expiresAt: port.expiryAt(stamp)
      });
      try {
        port.appendRequestRow(request);
      } catch (error) {
        var recoveredRequest = port.findRequestByScope(scopeKey);
        if (!recoveredRequest || !same(recoveredRequest, request)) {
          throw new Error('REQUEST_APPEND_OUTCOME_INDETERMINATE:' + String(error.message || error));
        }
      }
      var observedRequest = port.findRequestByScope(scopeKey);
      if (!observedRequest || !same(observedRequest, request)) {
        throw new Error('REQUEST_APPEND_READBACK_MISMATCH');
      }
      var reservationDetails = clone(preflight.eventDetails || {});
      if (auditIntents.length) reservationDetails.auditIntents = auditIntents.map(clone);
      appendReservedEvent(observedRequest, actor, endpoint, reservationDetails);
      var requestContext = freezeDeep({
        Request_ID: requestId, Actor_User_ID: actor.userId,
        Actor_Identity_Snapshot: actor.identitySnapshot, Endpoint: endpoint,
        Project_ID: projectId, Idempotency_Key: key, Scope_Key: scopeKey,
        Payload_Fingerprint: fingerprint, Lock_Owner_Mode: mode,
        Audit_Intents: auditIntents
      });
      if (issuedRequestContexts) issuedRequestContexts.add(requestContext);
      result = {replayed: false, response: null, requestId: requestId, context: requestContext};
      return result;
    } catch (error) {
      operationError = error;
      throw error;
    } finally {
      if (ownsLock) {
        try {
          port.flush();
        } catch (flushError) {
          if (!operationError) throw new Error('REQUEST_RESERVATION_FLUSH_UNVERIFIED:' + String(flushError.message || flushError));
        } finally {
          port.releaseLock(lockToken);
        }
      }
    }
  }

  function forOperation(requestContext, sequence, operationId) {
    if (!issuedRequestContexts || !requestContext || !issuedRequestContexts.has(requestContext)) {
      throw new Error('REQUEST_CONTEXT_NOT_ISSUED_BY_COORDINATOR');
    }
    if (!Number.isInteger(sequence) || sequence < 1 || sequence > requestContext.Audit_Intents.length) {
      throw new Error('OPERATION_SEQUENCE_OUT_OF_AUDIT_INTENT_RANGE');
    }
    if (typeof operationId !== 'string' || !/^[A-Za-z0-9._:-]{1,128}$/.test(operationId)) {
      throw new Error('OPERATION_ID_INVALID');
    }
    var intent = requestContext.Audit_Intents[sequence - 1];
    var operationContext = freezeDeep({
      Request_ID: requestContext.Request_ID,
      Actor_User_ID: requestContext.Actor_User_ID,
      Actor_Identity_Snapshot: requestContext.Actor_Identity_Snapshot,
      Project_ID: requestContext.Project_ID,
      Lock_Owner_Mode: requestContext.Lock_Owner_Mode,
      Operation_ID: operationId,
      Operation_Sequence: sequence,
      Audit_ID: intent.auditId,
      Audit_Descriptor_Fingerprint: intent.descriptorFingerprint,
      auditId: intent.auditId,
      descriptorFingerprint: intent.descriptorFingerprint,
      Audit_Intent: intent
    });
    if (issuedOperationContexts) issuedOperationContexts.add(operationContext);
    return operationContext;
  }

  function isOperationContext(context) {
    return !!(issuedOperationContexts && context && issuedOperationContexts.has(context));
  }

  function isRequestContext(context) {
    return !!(issuedRequestContexts && context && issuedRequestContexts.has(context));
  }

  return Object.freeze({
    createLockCapability: createLockCapability,
    reserve: reserve,
    forOperation: forOperation,
    isOperationContext: isOperationContext,
    isRequestContext: isRequestContext
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {pmsCreateMutationRequestCoordinator: pmsCreateMutationRequestCoordinator};
}
