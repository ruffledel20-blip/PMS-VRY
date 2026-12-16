const test = require('node:test');
const assert = require('node:assert/strict');
const domain = require('../CoreExecutionDomain.gs');
const repositoryModule = require('../CoreExecutionRepository.gs');

const seed = () => ({
  Project: [{ Project_ID: 'PRJ-SYN-001', Project_Name: 'Synthetic Project', Lifecycle_State: 'ACTIVE', Record_Version: 1 }],
  Module: [{ Module_ID: 'MOD-SYN-001', Project_ID: 'PRJ-SYN-001', Module_Name: 'Module A', Lifecycle_State: 'ACTIVE', Record_Version: 1 }],
  Activity: [{ Activity_ID: 'ACT-SYN-001', Project_ID: 'PRJ-SYN-001', Module_ID: 'MOD-SYN-001', Activity_Name: 'Activity A', Lifecycle_State: 'ACTIVE', Record_Version: 1 }],
  Task: [{ Task_ID: 'TSK-SYN-001', Project_ID: 'PRJ-SYN-001', Activity_ID: 'ACT-SYN-001', Task_Name: 'Task A', Lifecycle_State: 'ACTIVE', Record_Version: 1 }],
  Sub_Task: [{ Sub_Task_ID: 'SUB-SYN-001', Project_ID: 'PRJ-SYN-001', Task_ID: 'TSK-SYN-001', Sub_Task_Name: 'Sub-task A', Lifecycle_State: 'ACTIVE', Record_Version: 1 }]
});
const req = (key, actor='USR-SYN-001') => ({ actorId: actor, requestKey: key });
const domainDependencies = {
  validateHierarchy: domain.pmsCoreExecutionValidateHierarchy,
  canArchive: domain.pmsCoreExecutionCanArchive,
  canRestore: domain.pmsCoreExecutionCanRestore
};
function createRepository(data, options={}) {
  return repositoryModule.pmsCreateCoreExecutionMemoryRepository(data, {
    ...domainDependencies, ...options
  });
}


test('creates a child only when its typed parent and Project scope resolve', () => {
  const repo = createRepository(seed());
  const result = repo.create('Task', { Task_ID: 'TSK-SYN-002', Project_ID: 'PRJ-SYN-001', Activity_ID: 'ACT-SYN-001', Task_Name: 'Task B' }, req('create-task-2'));
  assert.equal(result.record.Record_Version, 1);
  assert.equal(repo.get('Task', 'TSK-SYN-002').Task_Name, 'Task B');
  assert.equal(repo.listByProject('Task', 'PRJ-SYN-001').length, 2);
  assert.equal(repo.getAuditLog().length, 1);
});

test('rejects duplicate identity within an entity type but allows typed identities', () => {
  const repo = createRepository(seed());
  assert.throws(() => repo.create('Task', { Task_ID: 'TSK-SYN-001', Project_ID: 'PRJ-SYN-001', Activity_ID: 'ACT-SYN-001', Task_Name: 'Duplicate' }, req('dup')), /DUPLICATE_TYPED_ID/);
  const result = repo.create('Module', { Module_ID: 'ACT-SYN-001', Project_ID: 'PRJ-SYN-001', Module_Name: 'Typed identity' }, req('typed'));
  assert.equal(result.record.Module_ID, 'ACT-SYN-001');
});

test('rejects missing and cross-Project parents', () => {
  const repo = createRepository(seed());
  assert.throws(() => repo.create('Task', { Task_ID: 'TSK-X', Project_ID: 'PRJ-SYN-001', Activity_ID: 'ACT-MISSING', Task_Name: 'Bad' }, req('missing')), /HIERARCHY_VALIDATION_FAILED/);
  const other = { Project_ID: 'PRJ-SYN-002', Project_Name: 'Other', Lifecycle_State: 'ACTIVE', Record_Version: 1 };
  repo.create('Project', { Project_ID: other.Project_ID, Project_Name: other.Project_Name, Lifecycle_State: other.Lifecycle_State }, req('create-project'));
  assert.throws(() => repo.create('Task', { Task_ID: 'TSK-CROSS', Project_ID: 'PRJ-SYN-002', Activity_ID: 'ACT-SYN-001', Task_Name: 'Bad scope' }, req('cross')), /HIERARCHY_VALIDATION_FAILED/);
});

test('updates metadata with version increment and prevents identity, scope and parent changes', () => {
  const repo = createRepository(seed());
  const updated = repo.update('Task', 'TSK-SYN-001', { Task_Name: 'Revised' }, 1, req('update-1'));
  assert.equal(updated.record.Task_Name, 'Revised');
  assert.equal(updated.record.Record_Version, 2);
  assert.throws(() => repo.update('Task', 'TSK-SYN-001', { Activity_ID: 'ACT-OTHER' }, 2, req('update-parent')), /IMMUTABLE_RELATIONSHIP_FIELD/);
  assert.throws(() => repo.update('Task', 'TSK-SYN-001', { Task_ID: 'TSK-OTHER' }, 2, req('update-id')), /IMMUTABLE_RELATIONSHIP_FIELD/);
});

test('rejects stale expected version', () => {
  const repo = createRepository(seed());
  repo.update('Task', 'TSK-SYN-001', { Task_Name: 'First' }, 1, req('first'));
  assert.throws(() => repo.update('Task', 'TSK-SYN-001', { Task_Name: 'Stale' }, 1, req('stale')), /STALE_RECORD_VERSION/);
});

test('archives bottom-up and restores top-down', () => {
  const repo = createRepository(seed());
  assert.throws(() => repo.archive('Activity', 'ACT-SYN-001', 1, req('archive-activity')), /ACTIVE_CHILDREN/);
  repo.archive('Sub_Task', 'SUB-SYN-001', 1, req('archive-sub'));
  repo.archive('Task', 'TSK-SYN-001', 1, req('archive-task'));
  repo.archive('Activity', 'ACT-SYN-001', 1, req('archive-activity-ok'));
  assert.throws(() => repo.restore('Task', 'TSK-SYN-001', 2, req('restore-task')), /PARENT_NOT_ACTIVE/);
  repo.restore('Activity', 'ACT-SYN-001', 2, req('restore-activity'));
  repo.restore('Task', 'TSK-SYN-001', 2, req('restore-task-ok'));
});

test('returns prior result for identical idempotent retry without duplicate audit', () => {
  const repo = createRepository(seed());
  const payload = { Task_ID: 'TSK-RETRY', Project_ID: 'PRJ-SYN-001', Activity_ID: 'ACT-SYN-001', Task_Name: 'Retry safe' };
  const first = repo.create('Task', payload, req('same-key'));
  const retry = repo.create('Task', payload, req('same-key'));
  assert.equal(first.replayed, false);
  assert.equal(retry.replayed, true);
  assert.equal(repo.getAuditLog().length, 1);
});

test('rejects idempotency key reuse with a different payload', () => {
  const repo = createRepository(seed());
  const payload = { Task_ID: 'TSK-REUSE', Project_ID: 'PRJ-SYN-001', Activity_ID: 'ACT-SYN-001', Task_Name: 'Original' };
  repo.create('Task', payload, req('reuse-key'));
  assert.throws(() => repo.create('Task', { ...payload, Task_Name: 'Changed' }, req('reuse-key')), /IDEMPOTENCY_KEY_REUSE_CONFLICT/);
});

test('failed staged commit leaves records, audit and idempotency unchanged', () => {
  const repo = createRepository(seed(), {
    beforeCommit: () => { throw new Error('INJECTED_COMMIT_FAILURE'); }
  });
  const before = repo.snapshot();
  assert.throws(() => repo.create('Task', { Task_ID: 'TSK-ROLLBACK', Project_ID: 'PRJ-SYN-001', Activity_ID: 'ACT-SYN-001', Task_Name: 'Rollback' }, req('rollback')), /INJECTED_COMMIT_FAILURE/);
  assert.deepEqual(repo.snapshot(), before);
  assert.equal(repo.getAuditLog().length, 0);
  assert.equal(repo.getIdempotencyCount(), 0);
});

test('rejects malformed actor/request identity', () => {
  const repo = createRepository(seed());
  assert.throws(() => repo.create('Task', { Task_ID: 'TSK-X', Project_ID: 'PRJ-SYN-001', Activity_ID: 'ACT-SYN-001', Task_Name: 'Task' }, { requestKey: 'no-actor' }), /SERVER_ACTOR_AND_REQUEST_KEY_REQUIRED/);
});

test('requires explicit domain dependencies', () => {
  assert.throws(
    () => repositoryModule.pmsCreateCoreExecutionMemoryRepository(seed()),
    /REPOSITORY_DOMAIN_DEPENDENCIES_REQUIRED/
  );
});
