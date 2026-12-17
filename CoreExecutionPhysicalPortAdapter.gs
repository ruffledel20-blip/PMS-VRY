/*
 * PMS-VRY Core Execution physical-port coordinator.
 * Offline/injected-port only. No SpreadsheetApp or live storage access.
 * Implements the DEC-018 physical DTO, event, evidence and unique-audit boundary.
 */
function pmsCreateCoreExecutionPhysicalPortAdapter(dependencies) {
  dependencies = dependencies || {};
  var port = dependencies.port;
  var physical = dependencies.physical;
  var entityContract = dependencies.entityContract;
  if (!port || !physical || !entityContract) throw new Error('PHYSICAL_ADAPTER_DEPENDENCIES_REQUIRED');
  if (typeof dependencies.validateHierarchy !== 'function') throw new Error('DOMAIN_VALIDATOR_REQUIRED');

  var required = [
    'acquireLock','releaseLock','flush','resolveActor','authorize','readEntity','readHierarchy',
    'writeEntity','compensateCreatedEntity','findRequestByScope','appendRequestRow',
    'updateRequestProjection','appendRequestEvent','findRequestEventById',
    'findOperationById','appendOperationRow','updateOperationProjection',
    'appendOperationEvent','findOperationEventById','appendEvidenceChunks','listEvidenceChunks',
    'findAuditByOperationId','findAuditById','appendAuditRow','newId','now','expiryAt',
    'fingerprint','makeScopeKey','sha256'
  ];
  required.forEach(function (name) {
    if (typeof port[name] !== 'function') throw new Error('PORT_METHOD_REQUIRED:' + name);
  });

  var physicalEntity = {
    Project: 'Projects', Module: 'Modules', Activity: 'Activities',
    Task: 'Tasks', Sub_Task: 'Sub_Tasks'
  };
  function toDomainHierarchy(snapshot) {
    snapshot = snapshot || {};
    return {
      Project: snapshot.Projects || [],
      Module: snapshot.Modules || [],
      Activity: snapshot.Activities || [],
      Task: snapshot.Tasks || [],
      Sub_Task: snapshot.Sub_Tasks || []
    };
  }

  function clone(value) {
    if (Array.isArray(value)) return value.map(clone);
    if (value && typeof value === 'object') {
      var result = {};
      Object.keys(value).forEach(function (key) { result[key] = clone(value[key]); });
      return result;
    }
    return value;
  }
  function same(a, b) {
    return physical.pmsCorePhysicalCanonicalJson(a) === physical.pmsCorePhysicalCanonicalJson(b);
  }
  function appendEvidence(ownerType, ownerId, kind, payload) {
    var evidenceId = port.newId('EVD');
    var chunks = physical.pmsCorePhysicalCreateEvidence({
      evidenceId: evidenceId, ownerType: ownerType, ownerId: ownerId,
      payloadKind: kind, payload: payload, chunkSize: dependencies.evidenceChunkSize || 30000,
      createdAt: port.now()
    }, {sha256: port.sha256});
    try { port.appendEvidenceChunks(chunks); }
    catch (writeError) {
      var afterErrorRows = port.listEvidenceChunks(evidenceId);
      try {
        var afterErrorEvidence = physical.pmsCorePhysicalReconstructEvidence(afterErrorRows, {sha256: port.sha256});
        if (afterErrorEvidence.evidenceId === evidenceId && afterErrorEvidence.payload === payload &&
            afterErrorEvidence.ownerType === ownerType && afterErrorEvidence.ownerId === ownerId &&
            afterErrorEvidence.payloadKind === kind) {
          return {id: evidenceId, hash: port.sha256(payload)};
        }
      } catch (_) {}
      throw new Error('EVIDENCE_APPEND_OUTCOME_INDETERMINATE:' + String(writeError.message || writeError));
    }
    var rows = port.listEvidenceChunks(evidenceId);
    var reconstructed = physical.pmsCorePhysicalReconstructEvidence(rows, {sha256: port.sha256});
    if (reconstructed.payload !== payload || reconstructed.evidenceId !== evidenceId ||
        reconstructed.ownerType !== ownerType || reconstructed.ownerId !== ownerId ||
        reconstructed.payloadKind !== kind) throw new Error('EVIDENCE_READBACK_MISMATCH:' + kind);
    return {id: evidenceId, hash: port.sha256(payload)};
  }
  function eventDetails(ownerType, ownerId, details) {
    var serialized = physical.pmsCorePhysicalCanonicalJson(details || {});
    var limit = dependencies.inlineEventDetailsLimit || 20000;
    if (serialized.length <= limit) return {details: details || {}};
    var evidence = appendEvidence(ownerType, ownerId, 'EVENT_DETAILS', serialized);
    return {detailsEvidenceId: evidence.id};
  }
  function appendRequestEvent(request, actor, priorStatus, nextStatus, type, details) {
    var detailRef = eventDetails('REQUEST', request.Request_ID, details);
    var row = physical.pmsCorePhysicalBuildEventRow({
      eventId: port.newId('REQEVT'), requestId: request.Request_ID,
      priorStatus: priorStatus || '', newStatus: nextStatus, type: type,
      actorUserId: actor.userId, actorIdentitySnapshot: actor.identitySnapshot,
      details: detailRef.details, detailsEvidenceId: detailRef.detailsEvidenceId,
      createdAt: port.now()
    }, 'REQUEST');
    try { port.appendRequestEvent(row); }
    catch (writeError) {
      var afterError = port.findRequestEventById(row.Request_Event_ID);
      if (!afterError || !same(afterError, row)) throw new Error('REQUEST_EVENT_APPEND_INDETERMINATE:' + String(writeError.message || writeError));
      return afterError;
    }
    var observed = port.findRequestEventById(row.Request_Event_ID);
    if (!observed || !same(observed, row)) throw new Error('REQUEST_EVENT_READBACK_MISMATCH');
    return row;
  }
  function appendOperationEvent(operation, actor, priorStatus, nextStatus, type, details) {
    var detailRef = eventDetails('OPERATION', operation.Operation_ID, details);
    var row = physical.pmsCorePhysicalBuildEventRow({
      eventId: port.newId('OPEVT'), operationId: operation.Operation_ID,
      priorStatus: priorStatus || '', newStatus: nextStatus, type: type,
      actorUserId: actor.userId, actorIdentitySnapshot: actor.identitySnapshot,
      details: detailRef.details, detailsEvidenceId: detailRef.detailsEvidenceId,
      createdAt: port.now()
    }, 'OPERATION');
    try { port.appendOperationEvent(row); }
    catch (writeError) {
      var afterError = port.findOperationEventById(row.Operation_Event_ID);
      if (!afterError || !same(afterError, row)) throw new Error('OPERATION_EVENT_APPEND_INDETERMINATE:' + String(writeError.message || writeError));
      return afterError;
    }
    var observed = port.findOperationEventById(row.Operation_Event_ID);
    if (!observed || !same(observed, row)) throw new Error('OPERATION_EVENT_READBACK_MISMATCH');
    return row;
  }
  function updateRequest(request, next) {
    var current = port.findRequestByScope(request.Scope_Key);
    if (!current || current.Request_ID !== request.Request_ID) throw new Error('REQUEST_PROJECTION_NOT_FOUND');
    if (!same(current, next)) {
      try { port.updateRequestProjection(request.Request_ID, current, next); }
      catch (writeError) {
        var afterError = port.findRequestByScope(request.Scope_Key);
        if (!afterError || !same(afterError, next)) throw writeError;
        return afterError;
      }
    }
    var observed = port.findRequestByScope(request.Scope_Key);
    if (!observed || !same(observed, next)) throw new Error('REQUEST_PROJECTION_READBACK_MISMATCH');
    return observed;
  }
  function updateOperation(operation, next) {
    var current = port.findOperationById(operation.Operation_ID);
    if (!current || current.Operation_ID !== operation.Operation_ID) throw new Error('OPERATION_PROJECTION_NOT_FOUND');
    if (!same(current, next)) {
      try { port.updateOperationProjection(operation.Operation_ID, current, next); }
      catch (writeError) {
        var afterError = port.findOperationById(operation.Operation_ID);
        if (!afterError || !same(afterError, next)) throw writeError;
        return afterError;
      }
    }
    var observed = port.findOperationById(operation.Operation_ID);
    if (!observed || !same(observed, next)) throw new Error('OPERATION_PROJECTION_READBACK_MISMATCH');
    return observed;
  }
  function recoverCommittedOperationProjection(expected, committed) {
    var current = port.findOperationById(expected.Operation_ID);
    if (!current || current.Operation_ID !== expected.Operation_ID) {
      throw new Error('COMMITTED_OPERATION_PROJECTION_UNREADABLE');
    }
    if (same(current, committed)) return current;
    if (!same(current, expected)) {
      throw new Error('COMMITTED_OPERATION_PROJECTION_CHANGED');
    }
    try {
      port.updateOperationProjection(expected.Operation_ID, current, committed);
    } catch (writeError) {
      var afterError = port.findOperationById(expected.Operation_ID);
      if (afterError && same(afterError, committed)) return afterError;
      throw new Error('COMMITTED_OPERATION_PROJECTION_RECOVERY_UNVERIFIED:' +
        String(writeError.message || writeError));
    }
    var observed = port.findOperationById(expected.Operation_ID);
    if (!observed || !same(observed, committed)) {
      throw new Error('COMMITTED_OPERATION_PROJECTION_READBACK_MISMATCH');
    }
    return observed;
  }

  function requireInput(input) {
    input = input || {};
    ['requestKey','endpoint','entity','entityId','action','reason'].forEach(function (key) {
      if (!String(input[key] || '').trim()) throw new Error('REQUIRED:' + key);
    });
    if (!/^[A-Za-z0-9._:-]{16,128}$/.test(String(input.requestKey))) throw new Error('INVALID_IDEMPOTENCY_KEY');
    if (!['create','edit','archive','restore'].includes(String(input.action))) throw new Error('INVALID_ACTION');
    if (!physicalEntity[input.entity] || !entityContract[input.entity]) throw new Error('UNKNOWN_ENTITY');
    if (!input.after || typeof input.after !== 'object') throw new Error('AFTER_IMAGE_REQUIRED');
    var cfg = entityContract[input.entity];
    if (String(input.after[cfg.idField] || '').trim() !== String(input.entityId).trim()) throw new Error('AFTER_IMAGE_ID_MISMATCH');
    if (input.entity !== 'Project' && String(input.after.Project_ID || '').trim() !== String(input.projectId || '').trim()) {
      throw new Error('AFTER_IMAGE_PROJECT_MISMATCH');
    }
    if (input.action === 'create' && input.before != null) throw new Error('CREATE_BEFORE_IMAGE_NOT_ALLOWED');
    if (input.action !== 'create' && !input.before) throw new Error('BEFORE_IMAGE_REQUIRED');
    if (input.before && String(input.before[cfg.idField] || '').trim() !== String(input.entityId).trim()) {
      throw new Error('BEFORE_IMAGE_ID_MISMATCH');
    }
    return clone(input);
  }

  return {
    executeMutation: function (rawInput) {
      var input = requireInput(rawInput);
      var actor = null, request = null, operation = null, auditRow = null, auditDescriptorFingerprint = '';
      var requestEventStatus = '', operationEventStatus = '';
      var requestEventUnverified = false, operationEventUnverified = false;
      var entityWriteObserved = false, auditCommitted = false, lock = port.acquireLock();
      var before = input.before == null ? null : clone(input.before);
      var after = clone(input.after);
      var message = '';
      function appendRequestTransition(requestRow, actorRow, priorStatus, nextStatus, type, details) {
        try { return appendRequestEvent(requestRow, actorRow, priorStatus, nextStatus, type, details); }
        catch (eventError) { requestEventUnverified = true; throw eventError; }
      }
      function appendOperationTransition(operationRow, actorRow, priorStatus, nextStatus, type, details) {
        try { return appendOperationEvent(operationRow, actorRow, priorStatus, nextStatus, type, details); }
        catch (eventError) { operationEventUnverified = true; throw eventError; }
      }
      try {
        actor = port.resolveActor();
        if (!actor || !String(actor.userId || '').trim() ||
            !String(actor.identitySnapshot || '').trim()) throw new Error('TRUSTED_ACTOR_CONTEXT_REQUIRED');
        var entityKey = physicalEntity[input.entity];
        var cfg = entityContract[input.entity];
        var authorization = port.authorize(actor, input.projectId || '', entityKey, input.action);
        if (!authorization || !Object.prototype.hasOwnProperty.call(authorization, 'projectId')) {
          throw new Error('VALIDATED_PROJECT_SCOPE_REQUIRED');
        }
        var validatedProjectId = String(authorization.projectId || '');
        if (validatedProjectId !== String(input.projectId || '')) {
          throw new Error('AUTHORIZED_PROJECT_SCOPE_MISMATCH');
        }

        var scopeKey = port.makeScopeKey(actor.userId, input.endpoint, validatedProjectId, input.requestKey);
        var fingerprint = port.fingerprint({
          endpoint: input.endpoint, entityKey: entityKey, entityId: input.entityId,
          projectId: validatedProjectId, action: input.action,
          expectedVersion: input.expectedVersion == null ? null : input.expectedVersion,
          before: before, after: after, reason: input.reason
        });
        var prior = port.findRequestByScope(scopeKey);
        if (prior) {
          if (prior.Payload_Fingerprint !== fingerprint) throw new Error('IDEMPOTENCY_KEY_REUSE_CONFLICT');
          if (prior.Status === 'COMPLETED') {
            var response = prior.Response_JSON;
            if (!response && prior.Response_Evidence_ID) {
              var responseRows = port.listEvidenceChunks(prior.Response_Evidence_ID);
              var reconstructedResponse = physical.pmsCorePhysicalReconstructEvidence(responseRows, {sha256: port.sha256});
              if (reconstructedResponse.evidenceId !== prior.Response_Evidence_ID ||
                  reconstructedResponse.ownerType !== 'REQUEST' ||
                  reconstructedResponse.ownerId !== prior.Request_ID ||
                  reconstructedResponse.payloadKind !== 'RESPONSE_JSON') {
                throw new Error('IDEMPOTENCY_RESPONSE_EVIDENCE_OWNER_MISMATCH');
              }
              response = reconstructedResponse.payload;
            }
            if (!response) throw new Error('IDEMPOTENCY_REPLAY_UNAVAILABLE');
            return {result: JSON.parse(response), replayed: true};
          }
          throw new Error('IDEMPOTENCY_RECONCILIATION_REQUIRED:' + prior.Status);
        }

        var stamp = port.now();
        request = physical.pmsCorePhysicalBuildRequestRow({
          requestId: port.newId('REQ'), scopeKey: scopeKey, endpoint: input.endpoint,
          idempotencyKey: input.requestKey, payloadFingerprint: fingerprint,
          status: 'IN_PROGRESS', createdAt: stamp, actorUserId: actor.userId,
          actorIdentitySnapshot: actor.identitySnapshot, projectId: validatedProjectId,
          expiresAt: port.expiryAt(stamp)
        });
        try { port.appendRequestRow(request); }
        catch (writeError) {
          var afterRequestAppendError = port.findRequestByScope(scopeKey);
          if (!afterRequestAppendError || !same(afterRequestAppendError, request)) {
            throw new Error('REQUEST_APPEND_OUTCOME_INDETERMINATE:' + String(writeError.message || writeError));
          }
        }
        var storedRequest = port.findRequestByScope(scopeKey);
        if (!storedRequest || !same(storedRequest, request)) throw new Error('REQUEST_APPEND_READBACK_MISMATCH');
        request = storedRequest;
        appendRequestTransition(request, actor, '', 'IN_PROGRESS', 'REQUEST_RESERVED', {endpoint: input.endpoint});
        requestEventStatus = 'IN_PROGRESS';

        var hierarchy = toDomainHierarchy(port.readHierarchy());
        var hierarchyCheck = dependencies.validateHierarchy(hierarchy);
        if (!hierarchyCheck || hierarchyCheck.valid !== true) throw new Error('EXISTING_HIERARCHY_INVALID');
        var current = port.readEntity(entityKey, input.entityId);
        if (!same(current, before)) throw new Error('STALE_BEFORE_IMAGE');
        if (input.expectedVersion != null && before &&
            Number(before.Record_Version) !== Number(input.expectedVersion)) throw new Error('STALE_RECORD_VERSION');

        var operationId = port.newId('OP');
        if (port.findOperationById(operationId)) throw new Error('DUPLICATE_OPERATION_ID');
        var beforeEvidence = before === null ? null :
          appendEvidence('OPERATION', operationId, 'BEFORE_IMAGE', physical.pmsCorePhysicalCanonicalJson(before));
        var afterEvidence = appendEvidence('OPERATION', operationId, 'AFTER_IMAGE', physical.pmsCorePhysicalCanonicalJson(after));
        auditRow = physical.pmsCorePhysicalBuildAuditRow({
          auditId: port.newId('AUD'), occurredAt: port.now(), actorUserId: actor.userId,
          actorIdentitySnapshot: actor.identitySnapshot, resourceKey: entityKey, entityKey: entityKey,
          entityId: input.entityId, projectId: validatedProjectId, actionKey: input.action,
          beforeEvidenceId: beforeEvidence && beforeEvidence.id, afterEvidenceId: afterEvidence.id,
          reason: input.reason, requestId: request.Request_ID, operationId: operationId
        });
        auditDescriptorFingerprint = port.sha256(physical.pmsCorePhysicalCanonicalJson(auditRow));
        operation = physical.pmsCorePhysicalBuildOperationRow({
          operationId: operationId, requestId: request.Request_ID, operationSequence: 1, attemptNumber: 1,
          entityKey: entityKey, entityId: input.entityId, projectId: validatedProjectId,
          actionKey: input.action, actorUserId: actor.userId, actorIdentitySnapshot: actor.identitySnapshot,
          expectedRecordVersion: input.expectedVersion, beforeEvidenceId: beforeEvidence && beforeEvidence.id,
          afterEvidenceId: afterEvidence.id, beforeImageHash: beforeEvidence && beforeEvidence.hash,
          afterImageHash: afterEvidence.hash, createdAt: stamp
        });
        try { port.appendOperationRow(operation); }
        catch (writeError) {
          var afterOperationAppendError = port.findOperationById(operationId);
          if (!afterOperationAppendError || !same(afterOperationAppendError, operation)) {
            throw new Error('OPERATION_APPEND_OUTCOME_INDETERMINATE:' + String(writeError.message || writeError));
          }
        }
        var storedOperation = port.findOperationById(operationId);
        if (!storedOperation || !same(storedOperation, operation)) throw new Error('OPERATION_APPEND_READBACK_MISMATCH');
        operation = storedOperation;
        appendOperationTransition(operation, actor, '', 'PREPARED', 'OPERATION_PREPARED', {entityKey: entityKey, auditId: auditRow.Audit_ID, descriptorFingerprint: auditDescriptorFingerprint});
        operationEventStatus = 'PREPARED';

        var staged = clone(hierarchy);
        var rows = staged[input.entity];
        if (!Array.isArray(rows)) throw new Error('HIERARCHY_ENTITY_COLLECTION_MISSING:' + input.entity);
        var idField = cfg.idField;
        var index = rows.findIndex(function (row) { return String(row[idField]) === String(input.entityId); });
        if (input.action === 'create') {
          if (current !== null || index !== -1) throw new Error('DUPLICATE_TYPED_ID');
          rows.push(after);
        } else {
          if (current === null || index < 0) throw new Error('RECORD_NOT_FOUND');
          rows[index] = after;
        }
        var stagedCheck = dependencies.validateHierarchy(staged);
        if (!stagedCheck || stagedCheck.valid !== true) throw new Error('HIERARCHY_VALIDATION_FAILED');

        try {
          if (input.action === 'create') port.writeEntity(entityKey, input.entityId, null, after);
          else port.writeEntity(entityKey, input.entityId, before, after);
        } catch (writeError) {
          // A write may persist even when the storage call reports failure.
          // Distinguish a proven no-write from an unknown/foreign after-image.
          var afterAmbiguousWrite;
          try {
            afterAmbiguousWrite = port.readEntity(entityKey, input.entityId);
          } catch (readError) {
            entityWriteObserved = true; // Force a guarded compensation attempt; it will fail closed if unreadable.
            throw new Error('ENTITY_WRITE_AND_READBACK_INDETERMINATE:' +
              String(writeError.message || writeError) + '; ' + String(readError.message || readError));
          }
          if (same(afterAmbiguousWrite, after)) {
            entityWriteObserved = true;
          } else if (same(afterAmbiguousWrite, before)) {
            throw writeError; // Exact before-image proves this attempt did not persist.
          } else {
            entityWriteObserved = true; // Do not label this ROLLED_BACK; guarded compensation must fail closed.
            throw new Error('ENTITY_WRITE_OUTCOME_FOREIGN_OR_INDETERMINATE:' + String(writeError.message || writeError));
          }
        }
        entityWriteObserved = true;
        var persisted = port.readEntity(entityKey, input.entityId);
        if (!same(persisted, after)) throw new Error('ENTITY_AFTER_IMAGE_MISMATCH');
        var persistedHierarchy = toDomainHierarchy(port.readHierarchy());
        var persistedCheck = dependencies.validateHierarchy(persistedHierarchy);
        if (!persistedCheck || persistedCheck.valid !== true) throw new Error('PERSISTED_HIERARCHY_INVALID');
        appendOperationTransition(operation, actor, operationEventStatus || 'PREPARED', 'APPLIED', 'ENTITY_WRITE_VERIFIED', {});
        operationEventStatus = 'APPLIED';
        var applied = Object.assign({}, operation, {Status: 'APPLIED', Updated_At: port.now()});
        operation = updateOperation(operation, applied);

        physical.pmsCorePhysicalAppendUniqueAudit(port, auditRow);
        auditCommitted = true;
        appendOperationTransition(operation, actor, operationEventStatus || 'APPLIED', 'COMMITTED', 'UNIQUE_AUDIT_VERIFIED', {auditId: auditRow.Audit_ID});
        operationEventStatus = 'COMMITTED';
        var committed = Object.assign({}, operation, {Status: 'COMMITTED', Audit_ID: auditRow.Audit_ID, Updated_At: port.now()});
        operation = updateOperation(operation, committed);

        var result = {entity: input.entity, id: input.entityId, record: after, operationId: operation.Operation_ID};
        var responseJson = physical.pmsCorePhysicalCanonicalJson(result);
        var responseEvidence = null, inlineResponse = responseJson;
        if (responseJson.length > (dependencies.inlineResponseLimit || 40000)) {
          responseEvidence = appendEvidence('REQUEST', request.Request_ID, 'RESPONSE_JSON', responseJson);
          inlineResponse = '';
        }
        appendRequestTransition(request, actor, requestEventStatus || 'IN_PROGRESS', 'COMPLETED', 'MUTATION_COMPLETED', {operationId: operation.Operation_ID});
        requestEventStatus = 'COMPLETED';
        var completed = Object.assign({}, request, {
          Status: 'COMPLETED', Response_JSON: inlineResponse,
          Response_Evidence_ID: responseEvidence ? responseEvidence.id : '',
          Updated_At: port.now(), Failure_Message: ''
        });
        request = updateRequest(request, completed);
        port.flush();
        return {result: result, replayed: false, operation: operation};
      } catch (error) {
        message = String(error && error.message || error);
        if (auditCommitted) {
          // A verified business audit is the commit point: never compensate afterward.
          // If the COMMITTED event was verified but its projection write failed,
          // recover only from the exact previously verified APPLIED projection.
          if (operation && operationEventStatus === 'COMMITTED' && committed) {
            try {
              operation = recoverCommittedOperationProjection(operation, committed);
            } catch (operationRecoveryError) {
              message += '; ' + String(operationRecoveryError.message || operationRecoveryError);
            }
          }
          if (request) {
            if (requestEventUnverified) {
              message += '; REQUEST_EVENT_TRANSITION_UNVERIFIED';
            } else {
              try {
                appendRequestTransition(request, actor, requestEventStatus || request.Status, 'RECONCILIATION_REQUIRED',
                  'POST_COMMIT_RESPONSE_FAILURE', {failure: message});
                requestEventStatus = 'RECONCILIATION_REQUIRED';
                var reconciliation = Object.assign({}, request, {
                  Status: 'RECONCILIATION_REQUIRED', Failure_Message: message.slice(0, 500),
                  Updated_At: port.now()
                });
                request = updateRequest(request, reconciliation);
              } catch (_) {}
            }
          }
          throw new Error('COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION:' + message);
        }
        var compensation = 'NOT_REQUIRED';
        if (entityWriteObserved) {
          var compensationAttempted = false;
          var compensationWriteError = null;
          try {
            var currentAfterFailure = port.readEntity(entityKey, input.entityId);
            if (!same(currentAfterFailure, after)) throw new Error('CURRENT_ROW_DIFFERS_FROM_ATTEMPTED_AFTER_IMAGE');
            compensationAttempted = true;
            if (before === null) port.compensateCreatedEntity(entityKey, input.entityId, after);
            else port.writeEntity(entityKey, input.entityId, after, before);
          } catch (compensationError) {
            compensationWriteError = compensationError;
          }
          // A storage call can persist the exact compensation and still lose its
          // response. Classify by read-back, not by the thrown response alone.
          if (compensationAttempted) {
            try {
              if (same(port.readEntity(entityKey, input.entityId), before)) {
                compensation = 'VERIFIED';
                if (compensationWriteError) {
                  message += '; COMPENSATION_RESPONSE_LOST_BUT_BEFORE_IMAGE_VERIFIED:' +
                    String(compensationWriteError.message || compensationWriteError);
                }
              } else {
                compensation = 'FAILED';
                message += '; COMPENSATION:' +
                  String(compensationWriteError && (compensationWriteError.message || compensationWriteError) ||
                    'COMPENSATION_READBACK_MISMATCH');
              }
            } catch (compensationReadError) {
              compensation = 'FAILED';
              message += '; COMPENSATION_READBACK:' +
                String(compensationReadError.message || compensationReadError);
            }
          } else {
            compensation = 'FAILED';
            message += '; COMPENSATION:' +
              String(compensationWriteError && (compensationWriteError.message || compensationWriteError) ||
                'COMPENSATION_NOT_ATTEMPTED');
          }
        }
        if (operation) {
          if (!operationEventStatus) {
            // The initial PREPARED event was not verified. Do not manufacture a
            // later transition from a state whose entry event is unresolved.
            message += '; OPERATION_PREPARED_EVENT_UNVERIFIED';
          } else if (operationEventUnverified) {
            // A later event may have persisted despite failed read-back. Never
            // append another transition from the stale last-verified status.
            message += '; OPERATION_EVENT_TRANSITION_UNVERIFIED';
          } else {
            try {
              var nextStatus = compensation === 'FAILED' ? 'ROLLBACK_FAILED' : 'ROLLED_BACK';
              appendOperationTransition(operation, actor, operationEventStatus, nextStatus, 'MUTATION_FAILED', {
                failure: message, compensation: compensation
              });
              var failedOperation = Object.assign({}, operation, {
                Status: nextStatus, Failure_Details: message.slice(0, 500),
                Compensation_Details: compensation, Updated_At: port.now()
              });
              operation = updateOperation(operation, failedOperation);
            } catch (journalError) {
              message += '; OPERATION_JOURNAL:' + String(journalError.message || journalError);
            }
          }
        }
        if (request) {
          if (!requestEventStatus) {
            // Keep the reservation IN_PROGRESS when its first event is
            // unverified; a later event must not imply a missing transition.
            message += '; REQUEST_IN_PROGRESS_EVENT_UNVERIFIED';
          } else if (requestEventUnverified) {
            // A later event may have persisted despite failed read-back. Do not
            // append from the stale last-verified request status.
            message += '; REQUEST_EVENT_TRANSITION_UNVERIFIED';
          } else {
            try {
              var requestStatus = compensation === 'FAILED' ? 'RECONCILIATION_REQUIRED' : 'INDETERMINATE';
              appendRequestTransition(request, actor, requestEventStatus, requestStatus, 'MUTATION_FAILED', {failure: message});
              requestEventStatus = requestStatus;
              var failedRequest = Object.assign({}, request, {
                Status: requestStatus, Failure_Message: message.slice(0, 500), Updated_At: port.now()
              });
              request = updateRequest(request, failedRequest);
            } catch (requestError) {
              message += '; REQUEST_JOURNAL:' + String(requestError.message || requestError);
            }
          }
        }
        throw new Error('EXECUTION_OUTCOME_REQUIRES_RECONCILIATION:' + message);
      } finally {
        try {
          port.flush();
        } catch (finalFlushError) {
          if (auditCommitted) {
            message = 'FINAL_LOCK_RELEASE_FLUSH_FAILED:' +
              String(finalFlushError && (finalFlushError.message || finalFlushError) || finalFlushError);
            if (request && requestEventStatus !== 'RECONCILIATION_REQUIRED' && !requestEventUnverified) {
              try {
                appendRequestTransition(request, actor, requestEventStatus || request.Status,
                  'RECONCILIATION_REQUIRED', 'POST_COMMIT_FINAL_FLUSH_FAILURE', {failure: message});
                requestEventStatus = 'RECONCILIATION_REQUIRED';
                var finalFlushReconciliation = Object.assign({}, request, {
                  Status: 'RECONCILIATION_REQUIRED', Failure_Message: message.slice(0, 500),
                  Updated_At: port.now()
                });
                request = updateRequest(request, finalFlushReconciliation);
              } catch (finalFlushJournalError) {
                message += '; REQUEST_RECONCILIATION:' +
                  String(finalFlushJournalError && (finalFlushJournalError.message || finalFlushJournalError) ||
                    finalFlushJournalError);
              }
            } else if (requestEventUnverified) {
              message += '; REQUEST_EVENT_TRANSITION_UNVERIFIED';
            }
            throw new Error('COMMITTED_OUTCOME_REQUIRES_REQUEST_RECONCILIATION:' + message);
          }
          throw finalFlushError;
        } finally {
          try {
            port.releaseLock(lock);
          } catch (releaseError) {
            var releaseDetail = 'LOCK_RELEASE_OUTCOME_UNCONFIRMED:' +
              String(releaseError && (releaseError.message || releaseError) || releaseError);
            if (message) releaseDetail += '; PRIOR_FINALIZATION_OUTCOME:' + message;
            if (auditCommitted) {
              // The business mutation and unique audit are already committed.
              // Never compensate or rewrite completed request evidence because
              // the lock-release call's response is ambiguous.
              throw new Error('COMMITTED_OUTCOME_LOCK_RELEASE_UNCONFIRMED:' + releaseDetail);
            }
            throw new Error('EXECUTION_OUTCOME_LOCK_RELEASE_UNCONFIRMED:' + releaseDetail);
          }
        }
      }
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {pmsCreateCoreExecutionPhysicalPortAdapter: pmsCreateCoreExecutionPhysicalPortAdapter};
}
