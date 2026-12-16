/* Pure service facade for the Core Execution vertical slice.
 * It accepts no browser-supplied actor, Administrator flag, assignment or grant.
 * Dependencies must resolve these from authenticated server-side sources.
 * This facade is intentionally not wired to current Apps Script RPC endpoints.
 */
function pmsCreateCoreExecutionService(dependencies) {
  dependencies = dependencies || {};
  if (!dependencies.repository || typeof dependencies.repository.get !== 'function') {
    throw new Error('REPOSITORY_DEPENDENCY_REQUIRED');
  }
  if (!dependencies.entityContract || typeof dependencies.entityContract !== 'object' ||
      typeof dependencies.authorize !== 'function') {
    throw new Error('SERVICE_DOMAIN_DEPENDENCIES_REQUIRED');
  }
  if (typeof dependencies.resolveActor !== 'function' ||
      typeof dependencies.listAssignments !== 'function' ||
      typeof dependencies.listGrants !== 'function' ||
      typeof dependencies.isActionApplicable !== 'function') {
    throw new Error('SERVER_AUTHORIZATION_DEPENDENCIES_REQUIRED');
  }

  function configFor(entity) {
    var config = dependencies.entityContract[entity];
    if (!config) throw new Error('UNKNOWN_ENTITY');
    return config;
  }
  function actorContext() {
    var actor = dependencies.resolveActor();
    if (!actor || actor.authenticated !== true || !String(actor.userId || '').trim()) {
      throw new Error('AUTHENTICATION_REQUIRED');
    }
    // Only this server resolver may assert trusted Administrator identity.
    return {
      userId: String(actor.userId).trim(),
      email: String(actor.email || '').trim().toLowerCase(),
      isTrustedAdministrator: actor.isTrustedAdministrator === true
    };
  }
  function authorize(actor, resource, action, projectId) {
    if (dependencies.isActionApplicable(resource, action) !== true) throw new Error('ACTION_NOT_APPLICABLE');
    var assignments = actor.isTrustedAdministrator
      ? []
      : dependencies.listAssignments(actor.userId, String(projectId || ''));
    var assignmentIds = (assignments || []).map(function (item) {
      return String(item && item.assignmentId || '').trim();
    }).filter(Boolean);
    var grants = actor.isTrustedAdministrator
      ? []
      : dependencies.listGrants(assignmentIds, resource, action);
    var decision = dependencies.authorize({
      actor: actor,
      projectId: String(projectId || ''),
      resource: resource,
      action: action,
      assignments: assignments || [],
      grants: grants || []
    });
    if (!decision.allowed) throw new Error('PERMISSION_DENIED:' + decision.reason);
    return decision;
  }
  function mutationRequest(actor, request) {
    request = request || {};
    return {
      actorId: actor.userId,
      requestKey: String(request.requestKey || '').trim(),
      reason: String(request.reason || '')
    };
  }
  function requireRecord(entity, id) {
    var record = dependencies.repository.get(entity, id);
    if (!record) throw new Error('RECORD_NOT_FOUND');
    return record;
  }

  return {
    get: function (entity, id) {
      var config = configFor(entity);
      var actor = actorContext();
      var record = dependencies.repository.get(entity, id);
      if (!record) return null;
      var projectId = entity === 'Project'
        ? String(record[config.idField] || '')
        : String(record.Project_ID || '');
      authorize(actor, config.resource, 'view', projectId);
      return record;
    },
    listByProject: function (entity, projectId) {
      var config = configFor(entity);
      var actor = actorContext();
      if (!dependencies.repository.get('Project', projectId)) throw new Error('PROJECT_NOT_FOUND');
      authorize(actor, config.resource, 'view', projectId);
      return dependencies.repository.listByProject(entity, projectId);
    },
    create: function (entity, record, request) {
      var config = configFor(entity);
      var actor = actorContext();
      var projectId = entity === 'Project' ? '' : String(record && record.Project_ID || '');
      authorize(actor, config.resource, 'create', projectId);
      return dependencies.repository.create(entity, record, mutationRequest(actor, request));
    },
    update: function (entity, id, patch, expectedVersion, request) {
      var config = configFor(entity);
      var actor = actorContext();
      var current = requireRecord(entity, id);
      var projectId = entity === 'Project'
        ? String(current[config.idField] || '')
        : String(current.Project_ID || '');
      authorize(actor, config.resource, 'edit', projectId);
      return dependencies.repository.update(entity, id, patch, expectedVersion, mutationRequest(actor, request));
    },
    archive: function (entity, id, expectedVersion, request) {
      var config = configFor(entity);
      var actor = actorContext();
      var current = requireRecord(entity, id);
      var projectId = entity === 'Project'
        ? String(current[config.idField] || '')
        : String(current.Project_ID || '');
      authorize(actor, config.resource, 'archive', projectId);
      return dependencies.repository.archive(entity, id, expectedVersion, mutationRequest(actor, request));
    },
    restore: function (entity, id, expectedVersion, request) {
      var config = configFor(entity);
      var actor = actorContext();
      var current = requireRecord(entity, id);
      var projectId = entity === 'Project'
        ? String(current[config.idField] || '')
        : String(current.Project_ID || '');
      authorize(actor, config.resource, 'restore', projectId);
      return dependencies.repository.restore(entity, id, expectedVersion, mutationRequest(actor, request));
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { pmsCreateCoreExecutionService: pmsCreateCoreExecutionService };
}
