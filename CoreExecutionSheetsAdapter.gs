/* Injected-port transaction coordinator for the Core Execution Sheets prototype.
 * This is NOT a SpreadsheetApp adapter. The port is supplied by tests or a
 * future approved runtime implementation. No live spreadsheet is opened here.
 */
function pmsCreateCoreExecutionPortAdapter(dependencies) {
  dependencies = dependencies || {};
  var port = dependencies.port;
  if (!port) throw new Error('PORT_REQUIRED');
  if (typeof dependencies.validateHierarchy !== 'function') throw new Error('DOMAIN_VALIDATOR_REQUIRED');
  if (!dependencies.entityContract || typeof dependencies.entityContract !== 'object') throw new Error('ENTITY_CONTRACT_REQUIRED');
  [
    'acquireLock','releaseLock','authorize','readEntity','readHierarchy','writeEntity','deleteEntity',
    'findRequestByScope','insertRequest','updateRequest','findOperation','insertOperation',
    'updateOperation','appendAudit','readAudit','newId','now','expiryAt','fingerprint','makeScopeKey'
  ].forEach(function (method) {
    if (typeof port[method] !== 'function') throw new Error('PORT_METHOD_REQUIRED:' + method);
  });

  function clone(value) {
    if (Array.isArray(value)) return value.map(clone);
    if (value && typeof value === 'object') {
      var result = {};
      Object.keys(value).forEach(function (key) { result[key] = clone(value[key]); });
      return result;
    }
    return value;
  }
  function stable(value) {
    if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
    if (value && typeof value === 'object') {
      return '{' + Object.keys(value).sort().map(function (key) {
        return JSON.stringify(key) + ':' + stable(value[key]);
      }).join(',') + '}';
    }
    return JSON.stringify(value);
  }
  function same(a, b) { return stable(a) === stable(b); }
  function requireInput(input) {
    input = input || {};
    ['actorId','requestKey','endpoint','entity','entityId','action'].forEach(function (key) {
      if (!String(input[key] || '').trim()) throw new Error('REQUIRED:' + key);
    });
    if (!/^[A-Za-z0-9._:-]{16,128}$/.test(String(input.requestKey))) throw new Error('INVALID_IDEMPOTENCY_KEY');
    if (!['create','edit','archive','restore'].includes(String(input.action))) throw new Error('INVALID_ACTION');
    if (!input.after || typeof input.after !== 'object') throw new Error('AFTER_IMAGE_REQUIRED');
    var entityContract = dependencies.entityContract[input.entity];
    if (!entityContract) throw new Error('UNKNOWN_ENTITY');
    if (String(input.after[entityContract.idField] || '').trim() !== String(input.entityId).trim()) throw new Error('AFTER_IMAGE_ID_MISMATCH');
    if (input.entity !== 'Project' && String(input.after.Project_ID || '').trim() !== String(input.projectId || '').trim()) throw new Error('AFTER_IMAGE_PROJECT_MISMATCH');
    if (input.before && String(input.before[entityContract.idField] || '').trim() !== String(input.entityId).trim()) throw new Error('BEFORE_IMAGE_ID_MISMATCH');
    return clone(input);
  }
  function requestRow(input, requestId, scopeKey, fingerprint, stamp) {
    return {
      Request_ID: requestId, Scope_Key: scopeKey, Endpoint: input.endpoint,
      Actor_ID: input.actorId, Project_ID: input.projectId || '',
      Idempotency_Key: input.requestKey, Payload_Fingerprint: fingerprint,
      Status: 'IN_PROGRESS', Response_JSON: '', Created_At: stamp,
      Updated_At: stamp, Expires_At: input.expiresAt || port.expiryAt(stamp),
      Failure_Message: ''
    };
  }
  function operationRow(input, operationId, requestId, before, after, stamp) {
    return {
      Operation_ID: operationId, Request_ID: requestId,
      Entity_Key: input.entity, Entity_ID: input.entityId,
      Project_ID: input.projectId || '', Action_Key: input.action,
      Actor_ID: input.actorId, Expected_Record_Version: input.expectedVersion == null ? '' : input.expectedVersion,
      Before_Image_JSON: before == null ? '' : JSON.stringify(before),
      After_Image_JSON: JSON.stringify(after),
      Before_Image_Hash: port.fingerprint(before),
      After_Image_Hash: port.fingerprint(after),
      Status: 'PREPARED', Failure_Details: '', Compensation_Details: '',
      Created_At: stamp, Updated_At: stamp
    };
  }
  function verifyRequest(scopeKey, expected) {
    var actual = port.findRequestByScope(scopeKey);
    if (!actual || !same(actual, expected)) throw new Error('REQUEST_LEDGER_READBACK_MISMATCH');
    return actual;
  }
  function verifyOperation(operationId, expected) {
    var actual = port.findOperation(operationId);
    if (!actual || !same(actual, expected)) throw new Error('OPERATION_JOURNAL_READBACK_MISMATCH');
    return actual;
  }
  function updateOperation(operation, patch) {
    var next = Object.assign({}, operation, patch, { Updated_At: port.now() });
    try { port.updateOperation(operation.Operation_ID, operation, next); }
    catch (writeError) {
      var observed = port.findOperation(operation.Operation_ID);
      if (!observed || !same(observed, next)) throw writeError;
      return observed; // write may persist before the Sheets call reports failure
    }
    return verifyOperation(operation.Operation_ID, next);
  }
  function updateRequest(request, patch) {
    var next = Object.assign({}, request, patch, { Updated_At: port.now() });
    try { port.updateRequest(request.Request_ID, request, next); }
    catch (writeError) {
      var observed = port.findRequestByScope(request.Scope_Key);
      if (!observed || !same(observed, next)) throw writeError;
      return observed; // exact read-back is authoritative after an ambiguous response
    }
    return verifyRequest(request.Scope_Key, next);
  }

  return {
    executeMutation: function (rawInput) {
      var input = requireInput(rawInput);
      var scopeKey = port.makeScopeKey(input.actorId, input.endpoint, input.projectId || '', input.requestKey);
      var payloadFingerprint = port.fingerprint({
        endpoint: input.endpoint, entity: input.entity, entityId: input.entityId,
        projectId: input.projectId || '', action: input.action,
        expectedVersion: input.expectedVersion == null ? null : input.expectedVersion,
        before: input.before == null ? null : input.before, after: input.after
      });
      var lock = port.acquireLock();
      var request = null, operation = null, entityWriteObserved = false;
      var before = input.before == null ? null : clone(input.before);
      var after = clone(input.after);
      try {
        // Re-check identity, assignment, explicit grant and Project state while locked.
        var entityContract = dependencies.entityContract[input.entity];
        if (!entityContract) throw new Error('UNKNOWN_ENTITY');
        port.authorize(input.actorId, input.projectId || '', entityContract.resource, input.action);
        var prior = port.findRequestByScope(scopeKey);
        if (prior) {
          if (prior.Payload_Fingerprint !== payloadFingerprint) throw new Error('IDEMPOTENCY_KEY_REUSE_CONFLICT');
          if (prior.Status === 'COMPLETED') {
            try { return { result: JSON.parse(prior.Response_JSON), replayed: true }; }
            catch (_) { throw new Error('IDEMPOTENCY_REPLAY_UNAVAILABLE'); }
          }
          throw new Error('IDEMPOTENCY_RECONCILIATION_REQUIRED:' + prior.Status);
        }

        var stamp = port.now();
        request = requestRow(input, port.newId('REQ'), scopeKey, payloadFingerprint, stamp);
        port.insertRequest(request);
        verifyRequest(scopeKey, request);

        operation = operationRow(input, port.newId('OP'), request.Request_ID, before, after, stamp);
        if (port.findOperation(operation.Operation_ID)) throw new Error('DUPLICATE_OPERATION_ID');
        port.insertOperation(operation);
        verifyOperation(operation.Operation_ID, operation);

        var hierarchy = port.readHierarchy();
        var hierarchyCheck = dependencies.validateHierarchy(hierarchy);
        if (!hierarchyCheck || hierarchyCheck.valid !== true) throw new Error('EXISTING_HIERARCHY_INVALID');
        var current = port.readEntity(input.entity, input.entityId);
        if (!same(current, before)) throw new Error('STALE_BEFORE_IMAGE');
        if (input.expectedVersion != null && before &&
            Number(before.Record_Version) !== Number(input.expectedVersion)) {
          throw new Error('STALE_RECORD_VERSION');
        }

        var stagedHierarchy = clone(hierarchy);
        var entityRows = stagedHierarchy[input.entity];
        var idField = dependencies.entityContract[input.entity] && dependencies.entityContract[input.entity].idField;
        if (!idField || !Array.isArray(entityRows)) throw new Error('UNKNOWN_ENTITY');
        if (input.action === 'create') entityRows.push(clone(after));
        else {
          var stagedIndex = entityRows.findIndex(function (row) { return String(row[idField]) === String(input.entityId); });
          if (stagedIndex < 0) throw new Error('RECORD_NOT_FOUND');
          entityRows[stagedIndex] = clone(after);
        }
        var stagedCheck = dependencies.validateHierarchy(stagedHierarchy);
        if (!stagedCheck || stagedCheck.valid !== true) throw new Error('HIERARCHY_VALIDATION_FAILED');

        try {
          if (input.action === 'create') {
            if (current !== null) throw new Error('DUPLICATE_TYPED_ID');
            port.writeEntity(input.entity, input.entityId, null, after);
          } else {
            if (current === null) throw new Error('RECORD_NOT_FOUND');
            port.writeEntity(input.entity, input.entityId, before, after);
          }
        } catch (writeError) {
          var afterWrite = port.readEntity(input.entity, input.entityId);
          if (same(afterWrite, after)) entityWriteObserved = true;
          else throw writeError;
        }
        var persisted = port.readEntity(input.entity, input.entityId);
        var persistedHierarchy = port.readHierarchy();
        var persistedHierarchyCheck = dependencies.validateHierarchy(persistedHierarchy);
        if (!persistedHierarchyCheck || persistedHierarchyCheck.valid !== true) {
          entityWriteObserved = !same(persisted, before);
          throw new Error('PERSISTED_HIERARCHY_INVALID');
        }
        if (!same(persisted, after)) {
          // If the row differs from both before- and after-images, an external
          // writer or partial mutation intervened. Treat it as uncertain and
          // let guarded compensation refuse to overwrite the foreign state.
          entityWriteObserved = !same(persisted, before);
          throw new Error('ENTITY_AFTER_IMAGE_MISMATCH');
        }
        entityWriteObserved = true;

        var auditEvent = {
          Request_ID: request.Request_ID, Operation_ID: operation.Operation_ID,
          Actor_ID: input.actorId, Project_ID: input.projectId || '',
          Entity_Key: input.entity, Entity_ID: input.entityId,
          Action_Key: input.action, Before_Image: before, After_Image: after,
          Outcome: 'COMMITTED', Occurred_At: port.now()
        };
        var auditId = port.appendAudit(auditEvent);
        var audit = port.readAudit(auditId);
        if (!audit || audit.Audit_ID !== auditId || !same(audit.Event, auditEvent)) {
          throw new Error('AUDIT_READBACK_MISMATCH');
        }

        operation = updateOperation(operation, {
          Status: 'COMMITTED', Audit_ID: auditId
        });
        var committedOperation = operation;
        var result = { entity: input.entity, id: input.entityId, record: after, operationId: operation.Operation_ID };
        updateRequest(request, { Status: 'COMPLETED', Response_JSON: JSON.stringify(result), Failure_Message: '' });
        return { result: result, replayed: false, operation: committedOperation };
      } catch (error) {
        var message = String(error && error.message || error);
        var compensation = 'NOT_REQUIRED';
        var journalError = '';
        if (operation && entityWriteObserved) {
          try {
            var currentAfterFailure = port.readEntity(input.entity, input.entityId);
            if (!same(currentAfterFailure, after)) {
              throw new Error('CURRENT_ROW_DIFFERS_FROM_ATTEMPTED_AFTER_IMAGE');
            }
            if (before === null) port.deleteEntity(input.entity, input.entityId, after);
            else port.writeEntity(input.entity, input.entityId, after, before);
            var restored = port.readEntity(input.entity, input.entityId);
            if (!same(restored, before)) throw new Error('BEFORE_IMAGE_RESTORE_NOT_VERIFIED');
            compensation = 'VERIFIED';
          } catch (compensationError) {
            compensation = 'FAILED';
            message += '; COMPENSATION: ' + String(compensationError && compensationError.message || compensationError);
          }
        }
        if (entityWriteObserved) {
          try {
            var rollbackEvent = {
              Request_ID: request && request.Request_ID || '', Operation_ID: operation && operation.Operation_ID || '',
              Actor_ID: input.actorId, Project_ID: input.projectId || '', Entity_Key: input.entity,
              Entity_ID: input.entityId, Action_Key: input.action,
              Before_Image: before, After_Image: after,
              Outcome: compensation === 'VERIFIED' ? 'ROLLED_BACK' : 'ROLLBACK_FAILED',
              Occurred_At: port.now(), Failure_Details: message
            };
            var rollbackAuditId = port.appendAudit(rollbackEvent);
            var rollbackAudit = port.readAudit(rollbackAuditId);
            if (!rollbackAudit || rollbackAudit.Audit_ID !== rollbackAuditId || !same(rollbackAudit.Event, rollbackEvent)) {
              throw new Error('ROLLBACK_AUDIT_READBACK_MISMATCH');
            }
            message += '; ROLLBACK_AUDIT_ID=' + rollbackAuditId;
          } catch (rollbackAuditError) {
            message += '; ROLLBACK_AUDIT_FAILED=' + String(rollbackAuditError && rollbackAuditError.message || rollbackAuditError);
          }
        }
        if (operation) {
          try {
            updateOperation(operation, {
              Status: compensation === 'FAILED' ? 'ROLLBACK_FAILED' : 'ROLLED_BACK',
              Failure_Details: message, Compensation_Details: compensation
            });
          } catch (journalFailure) {
            journalError = String(journalFailure && journalFailure.message || journalFailure);
          }
        }
        if (request) {
          try {
            updateRequest(request, {
              Status: 'INDETERMINATE', Response_JSON: '',
              Failure_Message: (message + (journalError ? '; JOURNAL: ' + journalError : '')).slice(0, 500)
            });
          } catch (_) {
            // A missing/unverifiable request after an attempted write remains a
            // recovery exception; never manufacture a completed response.
          }
        }
        throw new Error('EXECUTION_OUTCOME_REQUIRES_RECONCILIATION:' + message);
      } finally {
        port.releaseLock(lock);
      }
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { pmsCreateCoreExecutionPortAdapter: pmsCreateCoreExecutionPortAdapter };
}
