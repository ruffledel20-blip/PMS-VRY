/* Pure in-memory reference repository for offline synthetic tests only.
 * No Apps Script services, Sheets, Properties, locks, network or live data.
 * The production adapter must implement the same contract behind a separate
 * implementation and must revalidate under its mutation lock.
 */
var PMS_CORE_REPOSITORY_ENTITY_CONFIG = {
  Project: { idField: 'Project_ID', nameField: 'Project_Name', parentEntity: null, parentIdField: null },
  Module: { idField: 'Module_ID', nameField: 'Module_Name', parentEntity: 'Project', parentIdField: 'Project_ID' },
  Activity: { idField: 'Activity_ID', nameField: 'Activity_Name', parentEntity: 'Module', parentIdField: 'Module_ID' },
  Task: { idField: 'Task_ID', nameField: 'Task_Name', parentEntity: 'Activity', parentIdField: 'Activity_ID' },
  Sub_Task: { idField: 'Sub_Task_ID', nameField: 'Sub_Task_Name', parentEntity: 'Task', parentIdField: 'Task_ID' }
};

function pmsCoreRepositoryClone_(value) {
  if (Array.isArray(value)) return value.map(pmsCoreRepositoryClone_);
  if (value && typeof value === 'object') {
    var copy = {};
    Object.keys(value).forEach(function (key) { copy[key] = pmsCoreRepositoryClone_(value[key]); });
    return copy;
  }
  return value;
}

function pmsCoreRepositoryStable_(value) {
  if (Array.isArray(value)) return '[' + value.map(pmsCoreRepositoryStable_).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(function (key) {
      return JSON.stringify(key) + ':' + pmsCoreRepositoryStable_(value[key]);
    }).join(',') + '}';
  }
  return JSON.stringify(value);
}

function pmsCoreRepositoryRequireRequest_(request) {
  request = request || {};
  var actorId = String(request.actorId || '').trim();
  var requestKey = String(request.requestKey || '').trim();
  if (!actorId || !requestKey) throw new Error('SERVER_ACTOR_AND_REQUEST_KEY_REQUIRED');
  return { actorId: actorId, requestKey: requestKey, reason: String(request.reason || '') };
}

/**
 * Creates an isolated in-memory adapter. The optional beforeCommit hook is a
 * deterministic failure-injection seam; it runs before state replacement.
 */
function pmsCreateCoreExecutionMemoryRepository(seed, options) {
  options = options || {};
  if (typeof options.validateHierarchy !== 'function' ||
      typeof options.canArchive !== 'function' ||
      typeof options.canRestore !== 'function') {
    throw new Error('REPOSITORY_DOMAIN_DEPENDENCIES_REQUIRED');
  }
  var state = { data: pmsCoreRepositoryClone_(seed || {
    Project: [], Module: [], Activity: [], Task: [], Sub_Task: []
  }), audit: [], idempotency: {} };
  Object.keys(PMS_CORE_REPOSITORY_ENTITY_CONFIG).forEach(function (entity) {
    if (!Array.isArray(state.data[entity])) state.data[entity] = [];
  });

  function configFor(entity) {
    if (!PMS_CORE_REPOSITORY_ENTITY_CONFIG[entity]) throw new Error('UNKNOWN_ENTITY');
    return PMS_CORE_REPOSITORY_ENTITY_CONFIG[entity];
  }
  function matches(entity, id, rows) {
    var config = configFor(entity);
    return (rows || state.data[entity]).filter(function (row) {
      return String(row && row[config.idField] || '').trim() === String(id || '').trim();
    });
  }
  function requireUnique(entity, id, rows) {
    var found = matches(entity, id, rows);
    if (found.length !== 1) throw new Error(found.length ? 'DUPLICATE_TYPED_ID' : 'RECORD_NOT_FOUND');
    return found[0];
  }
  function validate(data) {
    var result = options.validateHierarchy(data);
    if (!result.valid) {
      var error = new Error('HIERARCHY_VALIDATION_FAILED');
      error.details = result.errors;
      throw error;
    }
  }
  function execute(request, operation, entity, id, payload, mutate) {
    var req = pmsCoreRepositoryRequireRequest_(request);
    var fingerprint = pmsCoreRepositoryStable_(payload);
    var idemKey = req.actorId + '|' + operation + '|' + req.requestKey;
    var prior = state.idempotency[idemKey];
    if (prior) {
      if (prior.fingerprint !== fingerprint) throw new Error('IDEMPOTENCY_KEY_REUSE_CONFLICT');
      if (prior.status !== 'COMPLETED') throw new Error('IDEMPOTENCY_RECONCILIATION_REQUIRED');
      return { record: pmsCoreRepositoryClone_(prior.result), replayed: true };
    }

    var staged = pmsCoreRepositoryClone_(state);
    var outcome = mutate(staged.data);
    validate(staged.data);
    var audit = {
      actorId: req.actorId, requestKey: req.requestKey, operation: operation,
      entityType: entity, entityId: String(id), projectId: String(outcome.record.Project_ID || ''),
      before: outcome.before ? pmsCoreRepositoryClone_(outcome.before) : null,
      after: pmsCoreRepositoryClone_(outcome.record)
    };
    staged.audit.push(audit);
    staged.idempotency[idemKey] = {
      status: 'COMPLETED', fingerprint: fingerprint,
      result: pmsCoreRepositoryClone_(outcome.record)
    };
    if (typeof options.beforeCommit === 'function') options.beforeCommit({
      operation: operation, entity: entity, id: id, staged: pmsCoreRepositoryClone_(staged)
    });
    state = staged;
    return { record: pmsCoreRepositoryClone_(outcome.record), replayed: false };
  }

  return {
    get: function (entity, id) {
      var found = matches(entity, id);
      if (!found.length) return null;
      if (found.length !== 1) throw new Error('DUPLICATE_TYPED_ID');
      return pmsCoreRepositoryClone_(found[0]);
    },
    listByProject: function (entity, projectId) {
      configFor(entity);
      return pmsCoreRepositoryClone_(state.data[entity].filter(function (row) {
        return String(row.Project_ID || '') === String(projectId || '');
      }));
    },
    create: function (entity, record, request) {
      var config = configFor(entity);
      record = pmsCoreRepositoryClone_(record || {});
      var id = String(record[config.idField] || '').trim();
      if (!id) throw new Error('IMMUTABLE_ID_REQUIRED');
      return execute(request, 'create:' + entity, entity, id, record, function (data) {
        if (matches(entity, id, data[entity]).length) throw new Error('DUPLICATE_TYPED_ID');
        var inserted = pmsCoreRepositoryClone_(record);
        inserted.Lifecycle_State = inserted.Lifecycle_State || 'ACTIVE';
        inserted.Record_Version = 1;
        data[entity].push(inserted);
        return { record: inserted, before: null };
      });
    },
    update: function (entity, id, patch, expectedVersion, request) {
      var config = configFor(entity);
      patch = pmsCoreRepositoryClone_(patch || {});
      return execute(request, 'update:' + entity, entity, id,
        { id: id, patch: patch, expectedVersion: expectedVersion }, function (data) {
          var current = requireUnique(entity, id, data[entity]);
          if (Number(current.Record_Version || 1) !== Number(expectedVersion)) throw new Error('STALE_RECORD_VERSION');
          [config.idField, 'Project_ID', config.parentIdField].filter(Boolean).forEach(function (field) {
            if (Object.prototype.hasOwnProperty.call(patch, field) &&
                String(patch[field]) !== String(current[field])) throw new Error('IMMUTABLE_RELATIONSHIP_FIELD');
          });
          var before = pmsCoreRepositoryClone_(current);
          Object.keys(patch).forEach(function (field) {
            if (field === config.idField || field === 'Project_ID' || field === config.parentIdField ||
                field === 'Record_Version' || field === 'Lifecycle_State') return;
            current[field] = patch[field];
          });
          current.Record_Version = Number(current.Record_Version || 1) + 1;
          return { record: current, before: before };
        });
    },
    archive: function (entity, id, expectedVersion, request) {
      var config = configFor(entity);
      return execute(request, 'archive:' + entity, entity, id,
        { id: id, expectedVersion: expectedVersion }, function (data) {
          var current = requireUnique(entity, id, data[entity]);
          if (Number(current.Record_Version || 1) !== Number(expectedVersion)) throw new Error('STALE_RECORD_VERSION');
          var check = options.canArchive(data, entity, id);
          if (!check.allowed) throw new Error(check.reason);
          var before = pmsCoreRepositoryClone_(current);
          current.Lifecycle_State = 'ARCHIVED';
          current.Record_Version = Number(current.Record_Version || 1) + 1;
          return { record: current, before: before };
        });
    },
    restore: function (entity, id, expectedVersion, request) {
      var config = configFor(entity);
      return execute(request, 'restore:' + entity, entity, id,
        { id: id, expectedVersion: expectedVersion }, function (data) {
          var current = requireUnique(entity, id, data[entity]);
          if (Number(current.Record_Version || 1) !== Number(expectedVersion)) throw new Error('STALE_RECORD_VERSION');
          var check = options.canRestore(data, entity, id);
          if (!check.allowed) throw new Error(check.reason);
          var before = pmsCoreRepositoryClone_(current);
          current.Lifecycle_State = 'ACTIVE';
          current.Record_Version = Number(current.Record_Version || 1) + 1;
          return { record: current, before: before };
        });
    },
    getAuditLog: function () { return pmsCoreRepositoryClone_(state.audit); },
    getIdempotencyCount: function () { return Object.keys(state.idempotency).length; },
    snapshot: function () { return pmsCoreRepositoryClone_(state.data); }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    pmsCreateCoreExecutionMemoryRepository: pmsCreateCoreExecutionMemoryRepository
  };
}
