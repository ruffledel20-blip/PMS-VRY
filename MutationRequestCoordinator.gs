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
      var fingerprint = port.fingerprint({
        endpoint: endpoint, projectId: projectId, payload: clone(input.payload)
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
      appendReservedEvent(observedRequest, actor, endpoint, preflight.eventDetails || {});
      result = {
        replayed: false, response: null, requestId: requestId,
        context: freezeDeep({
          Request_ID: requestId, Actor_User_ID: actor.userId,
          Actor_Identity_Snapshot: actor.identitySnapshot, Endpoint: endpoint,
          Project_ID: projectId, Idempotency_Key: key, Scope_Key: scopeKey,
          Payload_Fingerprint: fingerprint, Lock_Owner_Mode: mode,
          Audit_Intents: []
        })
      };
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

  return Object.freeze({
    createLockCapability: createLockCapability,
    reserve: reserve
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {pmsCreateMutationRequestCoordinator: pmsCreateMutationRequestCoordinator};
}
