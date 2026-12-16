const test = require('node:test');
const assert = require('node:assert/strict');
const domain = require('../CoreExecutionDomain.gs');
const repositoryModule = require('../CoreExecutionRepository.gs');
const serviceModule = require('../CoreExecutionService.gs');

const seed = () => ({
  Project: [{ Project_ID: 'PRJ-SYN-001', Project_Name: 'Synthetic Project', Lifecycle_State: 'ACTIVE', Record_Version: 1 }],
  Module: [{ Module_ID: 'MOD-SYN-001', Project_ID: 'PRJ-SYN-001', Module_Name: 'Module A', Lifecycle_State: 'ACTIVE', Record_Version: 1 }],
  Activity: [{ Activity_ID: 'ACT-SYN-001', Project_ID: 'PRJ-SYN-001', Module_ID: 'MOD-SYN-001', Activity_Name: 'Activity A', Lifecycle_State: 'ACTIVE', Record_Version: 1 }],
  Task: [{ Task_ID: 'TSK-SYN-001', Project_ID: 'PRJ-SYN-001', Activity_ID: 'ACT-SYN-001', Task_Name: 'Task A', Lifecycle_State: 'ACTIVE', Record_Version: 1 }],
  Sub_Task: [{ Sub_Task_ID: 'SUB-SYN-001', Project_ID: 'PRJ-SYN-001', Task_ID: 'TSK-SYN-001', Sub_Task_Name: 'Sub-task A', Lifecycle_State: 'ACTIVE', Record_Version: 1 }]
});
const assignment = (projectId='PRJ-SYN-001') => ({
  assignmentId: 'ASN-SYN-001', projectId, userId: 'USR-SYN-001',
  email: 'member@example.invalid', active: true
});
const grants = (resource, action, allowed=true) => ({
  assignmentId: 'ASN-SYN-001', resource, action, allowed
});
const serviceDomainDependencies = {
  entityContract: domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT,
  authorize: domain.pmsCoreExecutionAuthorize
};
function createRepository(data) {
  return repositoryModule.pmsCreateCoreExecutionMemoryRepository(data, {
    validateHierarchy: domain.pmsCoreExecutionValidateHierarchy,
    canArchive: domain.pmsCoreExecutionCanArchive,
    canRestore: domain.pmsCoreExecutionCanRestore
  });
}

function makeService(options={}) {
  const repository = createRepository(seed());
  const actor = options.actor || {
    authenticated: true, userId: 'USR-SYN-001',
    email: 'member@example.invalid', role: 'Project Manager',
    isTrustedAdministrator: false
  };
  const assignments = options.assignments === undefined ? [assignment()] : options.assignments;
  const grantRows = options.grants === undefined
    ? ['Projects','Modules','Activities','Tasks','Sub_Tasks'].flatMap(resource =>
        ['view','create','edit','archive','restore'].map(action => grants(resource, action)))
    : options.grants;
  let resolveCalls = 0;
  const service = serviceModule.pmsCreateCoreExecutionService({
    ...serviceDomainDependencies,
    repository,
    resolveActor: () => { resolveCalls++; return actor; },
    listAssignments: () => assignments,
    listGrants: () => grantRows,
    isActionApplicable: (resource, action) => ['Projects','Modules','Activities','Tasks','Sub_Tasks'].includes(resource) && ['view','create','edit','archive','restore'].includes(action)
  });
  return { service, repository, getResolveCalls: () => resolveCalls };
}

test('authorizes child create and derives audit actor from server identity, not request payload', () => {
  const x = makeService();
  x.service.create('Task', {
    Task_ID: 'TSK-SYN-002', Project_ID: 'PRJ-SYN-001',
    Activity_ID: 'ACT-SYN-001', Task_Name: 'New task'
  }, { actorId: 'BROWSER-SPOOF', requestKey: 'create-task' });
  assert.equal(x.repository.getAuditLog()[0].actorId, 'USR-SYN-001');
  assert.equal(x.getResolveCalls(), 1);
});

test('denies a missing explicit grant even when the role label is privileged', () => {
  const x = makeService({ grants: [] });
  assert.throws(() => x.service.create('Task', {
    Task_ID: 'TSK-DENY', Project_ID: 'PRJ-SYN-001',
    Activity_ID: 'ACT-SYN-001', Task_Name: 'Denied'
  }, { requestKey: 'deny' }), /PERMISSION_DENIED:EXPLICIT_GRANT_REQUIRED/);
});

test('denies duplicate grants and ambiguous active assignments', () => {
  const duplicateGrant = grants('Tasks', 'create');
  const x = makeService({ grants: [duplicateGrant, duplicateGrant] });
  assert.throws(() => x.service.create('Task', {
    Task_ID: 'TSK-DUP-GRANT', Project_ID: 'PRJ-SYN-001',
    Activity_ID: 'ACT-SYN-001', Task_Name: 'Denied'
  }, { requestKey: 'duplicate-grant' }), /PERMISSION_DENIED:AMBIGUOUS_GRANT/);
  const y = makeService({ assignments: [assignment(), { ...assignment(), assignmentId: 'ASN-SYN-002' }] });
  assert.throws(() => y.service.create('Task', {
    Task_ID: 'TSK-DUP-ASG', Project_ID: 'PRJ-SYN-001',
    Activity_ID: 'ACT-SYN-001', Task_Name: 'Denied'
  }, { requestKey: 'duplicate-assignment' }), /PERMISSION_DENIED:AMBIGUOUS_ACTIVE_ASSIGNMENT/);
});

test('denies non-Administrator Project creation and never auto-creates an Assignment', () => {
  const x = makeService();
  assert.throws(() => x.service.create('Project', {
    Project_ID: 'PRJ-SYN-002', Project_Name: 'New Project'
  }, { requestKey: 'project-denied' }), /PERMISSION_DENIED:PROJECT_CREATION_REQUIRES_TRUSTED_ADMINISTRATOR/);
  assert.equal(x.repository.snapshot().Project.length, 1);
});

test('trusted Administrator may create a Project without Assignment or grant fan-out', () => {
  const x = makeService({
    actor: { authenticated: true, userId: 'USR-ADMIN-SYN', email: 'admin@example.invalid', isTrustedAdministrator: true },
    assignments: [], grants: []
  });
  x.service.create('Project', { Project_ID: 'PRJ-SYN-002', Project_Name: 'Admin Project' }, { requestKey: 'admin-project' });
  assert.equal(x.repository.snapshot().Project.length, 2);
});

test('read and list operations require the explicit view grant', () => {
  const x = makeService({ grants: [grants('Tasks','create')] });
  assert.throws(() => x.service.get('Task','TSK-SYN-001'), /PERMISSION_DENIED:EXPLICIT_GRANT_REQUIRED/);
  assert.throws(() => x.service.listByProject('Task','PRJ-SYN-001'), /PERMISSION_DENIED:EXPLICIT_GRANT_REQUIRED/);
  const y = makeService({ grants: [grants('Tasks','view')] });
  assert.equal(y.service.get('Task','TSK-SYN-001').Task_ID, 'TSK-SYN-001');
  assert.equal(y.service.listByProject('Task','PRJ-SYN-001').length, 1);
});

test('update requires edit and preserves immutable parent references', () => {
  const x = makeService({ grants: [grants('Tasks','edit')] });
  const result = x.service.update('Task','TSK-SYN-001',{Task_Name:'Revised'},1,{requestKey:'edit'});
  assert.equal(result.record.Task_Name, 'Revised');
  assert.throws(() => x.service.update('Task','TSK-SYN-001',{Activity_ID:'ACT-OTHER'},2,{requestKey:'reparent'}), /IMMUTABLE_RELATIONSHIP_FIELD/);
});

test('archive and restore are distinct grants and obey hierarchy preconditions', () => {
  const x = makeService({ grants: [grants('Sub_Tasks','archive'), grants('Tasks','archive'), grants('Activities','archive'), grants('Activities','restore'), grants('Tasks','restore')] });
  assert.throws(() => x.service.archive('Activity','ACT-SYN-001',1,{requestKey:'archive-parent'}), /ACTIVE_CHILDREN/);
  x.service.archive('Sub_Task','SUB-SYN-001',1,{requestKey:'archive-sub'});
  x.service.archive('Task','TSK-SYN-001',1,{requestKey:'archive-task'});
  x.service.archive('Activity','ACT-SYN-001',1,{requestKey:'archive-activity'});
  x.service.restore('Activity','ACT-SYN-001',2,{requestKey:'restore-activity'});
  x.service.restore('Task','TSK-SYN-001',2,{requestKey:'restore-task'});
});

test('denies cross-Project assignment scope before repository mutation', () => {
  const x = makeService({ assignments: [assignment('PRJ-SYN-002')] });
  assert.throws(() => x.service.create('Task', {
    Task_ID: 'TSK-CROSS', Project_ID: 'PRJ-SYN-001',
    Activity_ID: 'ACT-SYN-001', Task_Name: 'Cross scope'
  }, { requestKey: 'cross-project' }), /PERMISSION_DENIED:ACTIVE_ASSIGNMENT_REQUIRED/);
  assert.equal(x.repository.get('Task','TSK-CROSS'), null);
});

test('re-resolves server identity on every operation and rejects unauthenticated context', () => {
  const x = makeService();
  x.service.get('Task','TSK-SYN-001');
  x.service.get('Task','TSK-SYN-001');
  assert.equal(x.getResolveCalls(), 2);
  const y = makeService({ actor: { authenticated: false, userId: 'USR-SYN-001', isTrustedAdministrator: false } });
  assert.throws(() => y.service.get('Task','TSK-SYN-001'), /AUTHENTICATION_REQUIRED/);
});

test('completed retries remain idempotent after authorization is checked', () => {
  const x = makeService();
  const record = { Task_ID: 'TSK-RETRY', Project_ID: 'PRJ-SYN-001', Activity_ID: 'ACT-SYN-001', Task_Name: 'Retry' };
  const first = x.service.create('Task', record, { requestKey: 'retry' });
  const retry = x.service.create('Task', record, { requestKey: 'retry' });
  assert.equal(first.replayed, false);
  assert.equal(retry.replayed, true);
  assert.equal(x.repository.getAuditLog().length, 1);
});


test('fails closed when an action is not applicable to a resource', () => {
  const repository = createRepository(seed());
  const service = serviceModule.pmsCreateCoreExecutionService({
    ...serviceDomainDependencies,
    repository,
    resolveActor: () => ({ authenticated: true, userId: 'USR-SYN-001', isTrustedAdministrator: true }),
    listAssignments: () => [],
    listGrants: () => [],
    isActionApplicable: () => false
  });
  assert.throws(() => service.create('Project', {
    Project_ID: 'PRJ-SYN-002', Project_Name: 'Not applicable'
  }, { requestKey: 'not-applicable' }), /ACTION_NOT_APPLICABLE/);
});

test('requires authentication before returning missing-record results', () => {
  const x = makeService({ actor: { authenticated: false, userId: '', isTrustedAdministrator: false } });
  assert.throws(() => x.service.get('Task', 'DOES-NOT-EXIST'), /AUTHENTICATION_REQUIRED/);
});

test('requires explicit domain contract and authorization dependencies', () => {
  const repository = createRepository(seed());
  assert.throws(
    () => serviceModule.pmsCreateCoreExecutionService({
      repository,
      resolveActor: () => ({ authenticated: true, userId: 'USR-SYN-001' }),
      listAssignments: () => [],
      listGrants: () => [],
      isActionApplicable: () => true
    }),
    /SERVICE_DOMAIN_DEPENDENCIES_REQUIRED/
  );
});
