/* Repository-interface adapter over the injected mutation port coordinator.
 * The port remains synthetic in this branch; this file never opens a Sheet.
 */
function pmsCreateCoreExecutionPortRepository(dependencies) {
  dependencies = dependencies || {};
  var port = dependencies.port;
  var coordinator = dependencies.coordinator;
  if (typeof dependencies.validateHierarchy !== 'function') throw new Error('DOMAIN_VALIDATOR_REQUIRED');
  if (!dependencies.entityContract || typeof dependencies.entityContract !== 'object') throw new Error('ENTITY_CONTRACT_REQUIRED');
  if (typeof dependencies.canArchive !== 'function' || typeof dependencies.canRestore !== 'function') throw new Error('LIFECYCLE_DOMAIN_DEPENDENCIES_REQUIRED');
  if (!port || !coordinator || typeof coordinator.executeMutation !== 'function') {
    throw new Error('PORT_AND_COORDINATOR_REQUIRED');
  }
  function config(entity) {
    var value = dependencies.entityContract[entity];
    if (!value) throw new Error('UNKNOWN_ENTITY');
    return value;
  }
  function clone(value) {
    if (Array.isArray(value)) return value.map(clone);
    if (value && typeof value === 'object') {
      var copy = {};
      Object.keys(value).forEach(function (key) { copy[key] = clone(value[key]); });
      return copy;
    }
    return value;
  }
  function rows(entity) {
    var snapshot = port.readHierarchy();
    if (!snapshot || !Array.isArray(snapshot[entity])) throw new Error('ENTITY_TABLE_UNAVAILABLE');
    var integrity = dependencies.validateHierarchy(snapshot);
    if (!integrity || integrity.valid !== true) throw new Error('HIERARCHY_INTEGRITY_ERROR');
    return snapshot[entity];
  }
  function unique(entity, id) {
    var cfg = config(entity);
    var found = rows(entity).filter(function (row) {
      return String(row[cfg.idField] || '').trim() === String(id || '').trim();
    });
    if (found.length > 1) throw new Error('DUPLICATE_TYPED_ID');
    return found.length ? clone(found[0]) : null;
  }
  function request(input, operation) {
    input = input || {};
    return {
      actorId: String(input.actorId || '').trim(),
      requestKey: String(input.requestKey || '').trim(),
      reason: String(input.reason || ''),
      endpoint: 'CoreExecution.' + operation
    };
  }
  function execute(entity, action, id, projectId, before, after, expectedVersion, req) {
    var result = coordinator.executeMutation({
      actorId: req.actorId, requestKey: req.requestKey, endpoint: req.endpoint,
      entity: entity, entityId: id, projectId: projectId || '',
      action: action, before: before, after: after,
      expectedVersion: expectedVersion, reason: req.reason
    });
    return { record: clone(result.result.record), replayed: result.replayed === true };
  }

  return {
    get: function (entity, id) { return unique(entity, id); },
    listByProject: function (entity, projectId) {
      return rows(entity).filter(function (row) {
        return String(row.Project_ID || '') === String(projectId || '');
      }).map(clone);
    },
    create: function (entity, record, rawRequest) {
      var cfg = config(entity), req = request(rawRequest, 'create.' + entity);
      if (!req.actorId || !req.requestKey) throw new Error('SERVER_ACTOR_AND_REQUEST_KEY_REQUIRED');
      var after = clone(record || {});
      var id = String(after[cfg.idField] || '').trim();
      if (!id) throw new Error('IMMUTABLE_ID_REQUIRED');
      if (entity === 'Project') after.Project_ID = id;
      after.Lifecycle_State = after.Lifecycle_State || 'ACTIVE';
      after.Record_Version = 1;
      var projectId = entity === 'Project' ? '' : String(after.Project_ID || '');
      return execute(entity, 'create', id, projectId, null, after, null, req);
    },
    update: function (entity, id, patch, expectedVersion, rawRequest) {
      var cfg = config(entity), req = request(rawRequest, 'update.' + entity);
      if (!req.actorId || !req.requestKey) throw new Error('SERVER_ACTOR_AND_REQUEST_KEY_REQUIRED');
      var before = unique(entity, id);
      if (!before) throw new Error('RECORD_NOT_FOUND');
      if (Number(before.Record_Version || 1) !== Number(expectedVersion)) throw new Error('STALE_RECORD_VERSION');
      var clean = clone(patch || {});
      [cfg.idField, 'Project_ID', cfg.parentIdField, 'Record_Version', 'Lifecycle_State'].filter(Boolean).forEach(function (field) {
        if (Object.prototype.hasOwnProperty.call(clean, field) &&
            String(clean[field]) !== String(before[field])) throw new Error('IMMUTABLE_RELATIONSHIP_FIELD');
        delete clean[field];
      });
      var after = Object.assign({}, before, clean, { Record_Version: Number(before.Record_Version || 1) + 1 });
      return execute(entity, 'edit', id, String(before.Project_ID || (entity === 'Project' ? id : '')),
        before, after, expectedVersion, req);
    },
    archive: function (entity, id, expectedVersion, rawRequest) {
      var req = request(rawRequest, 'archive.' + entity), before = unique(entity, id);
      if (!req.actorId || !req.requestKey) throw new Error('SERVER_ACTOR_AND_REQUEST_KEY_REQUIRED');
      if (!before) throw new Error('RECORD_NOT_FOUND');
      if (Number(before.Record_Version || 1) !== Number(expectedVersion)) throw new Error('STALE_RECORD_VERSION');
      var check = dependencies.canArchive(port.readHierarchy(), entity, id);
      if (!check.allowed) throw new Error(check.reason);
      var after = Object.assign({}, before, {
        Lifecycle_State: 'ARCHIVED', Record_Version: Number(before.Record_Version || 1) + 1
      });
      return execute(entity, 'archive', id, String(before.Project_ID || (entity === 'Project' ? id : '')),
        before, after, expectedVersion, req);
    },
    restore: function (entity, id, expectedVersion, rawRequest) {
      var req = request(rawRequest, 'restore.' + entity), before = unique(entity, id);
      if (!req.actorId || !req.requestKey) throw new Error('SERVER_ACTOR_AND_REQUEST_KEY_REQUIRED');
      if (!before) throw new Error('RECORD_NOT_FOUND');
      if (Number(before.Record_Version || 1) !== Number(expectedVersion)) throw new Error('STALE_RECORD_VERSION');
      var check = dependencies.canRestore(port.readHierarchy(), entity, id);
      if (!check.allowed) throw new Error(check.reason);
      var after = Object.assign({}, before, {
        Lifecycle_State: 'ACTIVE', Record_Version: Number(before.Record_Version || 1) + 1
      });
      return execute(entity, 'restore', id, String(before.Project_ID || (entity === 'Project' ? id : '')),
        before, after, expectedVersion, req);
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { pmsCreateCoreExecutionPortRepository: pmsCreateCoreExecutionPortRepository };
}
