/*
 * PMS-VRY Core Execution Domain Kernel
 *
 * Pure, persistence-independent contract functions for the canonical
 * Project -> Module -> Activity -> Task -> Sub-Task hierarchy.
 *
 * This file deliberately performs no SpreadsheetApp, PropertiesService,
 * LockService, network, UI, or live-data operations. It is safe to load in an
 * isolated test harness. Runtime integration is a separate implementation
 * step after the persistence and authorization adapters are approved.
 */

var PMS_CORE_EXECUTION_ENTITY_CONTRACT = Object.freeze({
  Project: Object.freeze({ idField: 'Project_ID', nameField: 'Project_Name', parentEntity: null, parentIdField: null, resource: 'Projects' }),
  Module: Object.freeze({ idField: 'Module_ID', nameField: 'Module_Name', parentEntity: 'Project', parentIdField: 'Project_ID', resource: 'Modules' }),
  Activity: Object.freeze({ idField: 'Activity_ID', nameField: 'Activity_Name', parentEntity: 'Module', parentIdField: 'Module_ID', resource: 'Activities' }),
  Task: Object.freeze({ idField: 'Task_ID', nameField: 'Task_Name', parentEntity: 'Activity', parentIdField: 'Activity_ID', resource: 'Tasks' }),
  Sub_Task: Object.freeze({ idField: 'Sub_Task_ID', nameField: 'Sub_Task_Name', parentEntity: 'Task', parentIdField: 'Task_ID', resource: 'Sub_Tasks' })
});

var PMS_CORE_EXECUTION_ACTIONS = Object.freeze(['view', 'create', 'edit', 'delete', 'approve', 'import', 'export', 'archive', 'restore']);

var PMS_CORE_EXECUTION_ADMIN_ONLY_RESOURCES = Object.freeze([
  'Users_Admin', 'Project_Assignments', 'Permission_Grants', 'Audit_Logs',
  'System_Settings', 'System_Readiness', 'Triggers', 'Script_Properties',
  'Database_Backup', 'Database_Import', 'Database_Reset'
]);

function pmsCoreExecutionText_(value) {
  return String(value === undefined || value === null ? '' : value).trim();
}

function pmsCoreExecutionLifecycle_(record) {
  var state = pmsCoreExecutionText_(record && record.Lifecycle_State).toUpperCase();
  return state === 'ACTIVE' || state === 'ARCHIVED' ? state : 'INVALID';
}

function pmsCoreExecutionIndex_(records, idField) {
  var index = Object.create(null);
  (records || []).forEach(function (record) {
    var id = pmsCoreExecutionText_(record && record[idField]);
    if (!id) return;
    if (!index[id]) index[id] = [];
    index[id].push(record);
  });
  return index;
}

/**
 * Validates typed identities, Project scope, immediate-parent references and
 * lifecycle ancestry. IDs are unique within an entity, not across all entity
 * types; a typed reference is always (entity type, record ID).
 *
 * Expected input shape:
 * {
 *   Project: [...], Module: [...], Activity: [...], Task: [...], Sub_Task: [...]
 * }
 */
function pmsCoreExecutionValidateHierarchy(data) {
  data = data || {};
  var errors = [];
  var indexes = Object.create(null);
  var entityNames = Object.keys(PMS_CORE_EXECUTION_ENTITY_CONTRACT);

  entityNames.forEach(function (entity) {
    var config = PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity];
    var rows = Array.isArray(data[entity]) ? data[entity] : [];
    indexes[entity] = pmsCoreExecutionIndex_(rows, config.idField);
    Object.keys(indexes[entity]).forEach(function (id) {
      if (indexes[entity][id].length > 1) {
        errors.push({ code: 'DUPLICATE_TYPED_ID', entity: entity, id: id,
          message: entity + ' identity is duplicated: ' + id });
      }
    });
  });

  entityNames.forEach(function (entity) {
    var config = PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity];
    var rows = Array.isArray(data[entity]) ? data[entity] : [];
    rows.forEach(function (record) {
      var id = pmsCoreExecutionText_(record && record[config.idField]);
      var projectId = pmsCoreExecutionText_(record && record.Project_ID);
      if (!id) errors.push({ code: 'MISSING_ID', entity: entity, id: '', message: entity + ' identity is required.' });
      if (!pmsCoreExecutionText_(record && record[config.nameField])) {
        errors.push({ code: 'MISSING_NAME', entity: entity, id: id, message: entity + ' name is required.' });
      }
      var lifecycle = pmsCoreExecutionLifecycle_(record);
      if (lifecycle === 'INVALID') {
        errors.push({ code: 'INVALID_LIFECYCLE', entity: entity, id: id,
          message: 'Lifecycle_State must be ACTIVE or ARCHIVED.' });
      }

      if (entity === 'Project') {
        if (projectId !== id) {
          errors.push({ code: 'PROJECT_IDENTITY_MISMATCH', entity: entity, id: id,
            message: 'A Project Project_ID must equal its Project identity.' });
        }
        return;
      }

      var projectMatches = indexes.Project[projectId] || [];
      if (!projectId || projectMatches.length !== 1) {
        errors.push({ code: projectMatches.length > 1 ? 'AMBIGUOUS_PROJECT' : 'PROJECT_NOT_FOUND',
          entity: entity, id: id, message: 'The record must resolve to exactly one Project in its declared Project scope.' });
      }

      var parentEntity = config.parentEntity;
      var parentConfig = PMS_CORE_EXECUTION_ENTITY_CONTRACT[parentEntity];
      var parentId = pmsCoreExecutionText_(record && record[config.parentIdField]);
      var parentMatches = (indexes[parentEntity] && indexes[parentEntity][parentId]) || [];
      if (!parentId || parentMatches.length !== 1) {
        errors.push({ code: parentMatches.length > 1 ? 'AMBIGUOUS_TYPED_PARENT' : 'PARENT_NOT_FOUND',
          entity: entity, id: id, message: entity + ' must reference exactly one immediate ' + parentEntity + '.' });
        return;
      }
      var parent = parentMatches[0];
      if (pmsCoreExecutionText_(parent.Project_ID) !== projectId) {
        errors.push({ code: 'CROSS_PROJECT_PARENT', entity: entity, id: id,
          message: 'The immediate parent must belong to the same Project.' });
      }
      if (pmsCoreExecutionLifecycle_(record) === 'ACTIVE' &&
          pmsCoreExecutionLifecycle_(parent) !== 'ACTIVE') {
        errors.push({ code: 'ACTIVE_CHILD_UNDER_INACTIVE_PARENT', entity: entity, id: id,
          message: 'An active record cannot be placed beneath an archived or invalid parent.' });
      }
      // Guard against accidental contract drift: the configured FK must target
      // the declared parent's canonical identity field.
      if (config.parentIdField !== parentConfig.idField) {
        errors.push({ code: 'INVALID_PARENT_CONTRACT', entity: entity, id: id,
          message: 'The configured parent reference does not match the immediate parent identity field.' });
      }
    });
  });

  return { valid: errors.length === 0, errors: errors };
}

/**
 * Evaluates authorization against trusted server-resolved identity and
 * Assignment_ID-scoped grants. Role labels are deliberately ignored.
 *
 * Input:
 * {
 *   actor: { userId, email, isTrustedAdministrator },
 *   projectId, resource, action,
 *   assignments: [{ assignmentId, projectId, userId, email, active }],
 *   grants: [{ assignmentId, resource, action, allowed }]
 * }
 *
 * The actor object must be created server-side; never accept the trusted
 * Administrator flag or assignment/grant collections from browser payloads.
 */
function pmsCoreExecutionAuthorize(input) {
  input = input || {};
  var actor = input.actor || {};
  var resource = pmsCoreExecutionText_(input.resource);
  var action = pmsCoreExecutionText_(input.action).toLowerCase();
  var projectId = pmsCoreExecutionText_(input.projectId);
  var trustedAdmin = actor.isTrustedAdministrator === true;

  var knownResources = Object.keys(PMS_CORE_EXECUTION_ENTITY_CONTRACT).map(function (entity) {
    return PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity].resource;
  }).concat(['Project_Schedule', 'Schedule_Dependencies'], PMS_CORE_EXECUTION_ADMIN_ONLY_RESOURCES);
  if (!resource || !action || knownResources.indexOf(resource) === -1 || PMS_CORE_EXECUTION_ACTIONS.indexOf(action) === -1) {
    return { allowed: false, reason: 'INVALID_REQUEST' };
  }
  if (PMS_CORE_EXECUTION_ADMIN_ONLY_RESOURCES.indexOf(resource) !== -1) {
    return trustedAdmin
      ? { allowed: true, reason: 'TRUSTED_ADMINISTRATOR' }
      : { allowed: false, reason: 'ADMINISTRATOR_ONLY' };
  }
  if (trustedAdmin) return { allowed: true, reason: 'TRUSTED_ADMINISTRATOR' };

  // Project creation has no existing Assignment to scope a grant to. It is
  // therefore unavailable to non-Administrators in this first contract.
  if (resource === 'Projects' && action === 'create' && !projectId) {
    return { allowed: false, reason: 'PROJECT_CREATION_REQUIRES_TRUSTED_ADMINISTRATOR' };
  }
  if (!projectId) return { allowed: false, reason: 'PROJECT_SCOPE_REQUIRED' };

  var actorUserId = pmsCoreExecutionText_(actor.userId);
  // DEC-016: stable authenticated User_ID is mandatory for non-Administrators.
  // Email is a display/consistency snapshot only and must never authorize access.
  if (!actorUserId) {
    return { allowed: false, reason: 'AUTHENTICATED_USER_ID_REQUIRED' };
  }
  var assignments = (input.assignments || []).filter(function (assignment) {
    if (!assignment || assignment.active !== true) return false;
    if (pmsCoreExecutionText_(assignment.projectId) !== projectId) return false;
    return pmsCoreExecutionText_(assignment.userId) === actorUserId;
  });

  if (assignments.length !== 1) {
    return { allowed: false, reason: assignments.length ? 'AMBIGUOUS_ACTIVE_ASSIGNMENT' : 'ACTIVE_ASSIGNMENT_REQUIRED' };
  }

  var assignmentId = pmsCoreExecutionText_(assignments[0].assignmentId);
  if (!assignmentId) return { allowed: false, reason: 'INVALID_ASSIGNMENT_IDENTITY' };

  var matchingGrants = (input.grants || []).filter(function (grant) {
    return grant &&
      pmsCoreExecutionText_(grant.assignmentId) === assignmentId &&
      pmsCoreExecutionText_(grant.resource) === resource &&
      pmsCoreExecutionText_(grant.action).toLowerCase() === action;
  });
  if (matchingGrants.length !== 1) {
    return { allowed: false, reason: matchingGrants.length ? 'AMBIGUOUS_GRANT' : 'EXPLICIT_GRANT_REQUIRED' };
  }
  if (matchingGrants[0].allowed !== true) return { allowed: false, reason: 'GRANT_NOT_ALLOWED' };
  return { allowed: true, reason: 'ASSIGNMENT_SCOPED_GRANT', assignmentId: assignmentId };
}

/** A parent cannot be archived while it has active immediate children. */
function pmsCoreExecutionCanArchive(data, entity, recordId) {
  data = data || {};
  var config = PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity];
  if (!config) return { allowed: false, reason: 'UNKNOWN_ENTITY', children: [] };
  var records = Array.isArray(data[entity]) ? data[entity] : [];
  var recordMatches = records.filter(function (record) {
    return pmsCoreExecutionText_(record && record[config.idField]) === pmsCoreExecutionText_(recordId);
  });
  if (recordMatches.length !== 1) return { allowed: false, reason: 'RECORD_NOT_UNIQUE', children: [] };

  var childEntity = Object.keys(PMS_CORE_EXECUTION_ENTITY_CONTRACT).filter(function (candidate) {
    return PMS_CORE_EXECUTION_ENTITY_CONTRACT[candidate].parentEntity === entity;
  })[0];
  if (!childEntity) return { allowed: true, reason: 'NO_CHILD_ENTITY', children: [] };
  var childConfig = PMS_CORE_EXECUTION_ENTITY_CONTRACT[childEntity];
  var activeChildren = (data[childEntity] || []).filter(function (child) {
    return pmsCoreExecutionText_(child && child[childConfig.parentIdField]) === pmsCoreExecutionText_(recordId) &&
      pmsCoreExecutionLifecycle_(child) === 'ACTIVE';
  }).map(function (child) { return pmsCoreExecutionText_(child[childConfig.idField]); });
  return activeChildren.length
    ? { allowed: false, reason: 'ACTIVE_CHILDREN', children: activeChildren }
    : { allowed: true, reason: 'NO_ACTIVE_CHILDREN', children: [] };
}

/** A non-root record can be restored only beneath an active immediate parent. */
function pmsCoreExecutionCanRestore(data, entity, recordId) {
  data = data || {};
  var config = PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity];
  if (!config) return { allowed: false, reason: 'UNKNOWN_ENTITY' };
  var records = Array.isArray(data[entity]) ? data[entity] : [];
  var matches = records.filter(function (record) {
    return pmsCoreExecutionText_(record && record[config.idField]) === pmsCoreExecutionText_(recordId);
  });
  if (matches.length !== 1) return { allowed: false, reason: 'RECORD_NOT_UNIQUE' };
  if (!config.parentEntity) return { allowed: true, reason: 'ROOT_ENTITY' };
  var record = matches[0];
  var parentConfig = PMS_CORE_EXECUTION_ENTITY_CONTRACT[config.parentEntity];
  var parentId = pmsCoreExecutionText_(record[config.parentIdField]);
  var parents = (data[config.parentEntity] || []).filter(function (parent) {
    return pmsCoreExecutionText_(parent && parent[parentConfig.idField]) === parentId;
  });
  if (parents.length !== 1) return { allowed: false, reason: 'PARENT_NOT_UNIQUE' };
  if (pmsCoreExecutionLifecycle_(parents[0]) !== 'ACTIVE') {
    return { allowed: false, reason: 'PARENT_NOT_ACTIVE' };
  }
  return { allowed: true, reason: 'PARENT_ACTIVE' };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PMS_CORE_EXECUTION_ENTITY_CONTRACT: PMS_CORE_EXECUTION_ENTITY_CONTRACT,
    PMS_CORE_EXECUTION_ADMIN_ONLY_RESOURCES: PMS_CORE_EXECUTION_ADMIN_ONLY_RESOURCES,
    PMS_CORE_EXECUTION_ACTIONS: PMS_CORE_EXECUTION_ACTIONS,
    pmsCoreExecutionValidateHierarchy: pmsCoreExecutionValidateHierarchy,
    pmsCoreExecutionAuthorize: pmsCoreExecutionAuthorize,
    pmsCoreExecutionCanArchive: pmsCoreExecutionCanArchive,
    pmsCoreExecutionCanRestore: pmsCoreExecutionCanRestore
  };
}
