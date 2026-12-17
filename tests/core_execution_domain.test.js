const test = require('node:test');
const assert = require('node:assert/strict');
const domain = require('../CoreExecutionDomain.gs');

const validData = () => ({
  Project: [
    { Project_ID: 'PRJ-001', Project_Name: 'Synthetic Alpha', Lifecycle_State: 'ACTIVE' },
    { Project_ID: 'PRJ-002', Project_Name: 'Synthetic Beta', Lifecycle_State: 'ACTIVE' }
  ],
  Module: [
    { Module_ID: 'MOD-001', Project_ID: 'PRJ-001', Module_Name: 'Design', Lifecycle_State: 'ACTIVE' },
    { Module_ID: 'MOD-002', Project_ID: 'PRJ-002', Module_Name: 'Design', Lifecycle_State: 'ACTIVE' }
  ],
  Activity: [
    { Activity_ID: 'ACT-001', Project_ID: 'PRJ-001', Module_ID: 'MOD-001', Activity_Name: 'Prepare', Lifecycle_State: 'ACTIVE' },
    { Activity_ID: 'ACT-002', Project_ID: 'PRJ-002', Module_ID: 'MOD-002', Activity_Name: 'Prepare', Lifecycle_State: 'ACTIVE' }
  ],
  Task: [
    { Task_ID: 'TSK-001', Project_ID: 'PRJ-001', Activity_ID: 'ACT-001', Task_Name: 'Draft', Lifecycle_State: 'ACTIVE' },
    { Task_ID: 'TSK-002', Project_ID: 'PRJ-002', Activity_ID: 'ACT-002', Task_Name: 'Draft', Lifecycle_State: 'ACTIVE' }
  ],
  Sub_Task: [
    { Sub_Task_ID: 'SUB-001', Project_ID: 'PRJ-001', Task_ID: 'TSK-001', Sub_Task_Name: 'Review', Lifecycle_State: 'ACTIVE' },
    { Sub_Task_ID: 'SUB-002', Project_ID: 'PRJ-002', Task_ID: 'TSK-002', Sub_Task_Name: 'Review', Lifecycle_State: 'ACTIVE' }
  ]
});

const assignmentContext = (overrides = {}) => ({
  actor: { userId: 'USR-SYN-001', email: 'member@example.invalid', isTrustedAdministrator: false },
  projectId: 'PRJ-001',
  resource: 'Tasks',
  action: 'edit',
  assignments: [{ assignmentId: 'ASN-SYN-001', projectId: 'PRJ-001', userId: 'USR-SYN-001', email: 'member@example.invalid', active: true }],
  grants: [{ assignmentId: 'ASN-SYN-001', resource: 'Tasks', action: 'edit', allowed: true }],
  ...overrides
});

test('accepts a complete, correctly scoped five-level hierarchy', () => {
  assert.deepEqual(domain.pmsCoreExecutionValidateHierarchy(validData()), { valid: true, errors: [] });
});

test('rejects an Activity linked to a Module in another Project', () => {
  const data = validData();
  data.Activity[0].Module_ID = 'MOD-002';
  const result = domain.pmsCoreExecutionValidateHierarchy(data);
  assert.ok(result.errors.some(e => e.code === 'CROSS_PROJECT_PARENT'));
});

test('rejects a missing immediate parent', () => {
  const data = validData();
  data.Task[0].Activity_ID = 'ACT-MISSING';
  const result = domain.pmsCoreExecutionValidateHierarchy(data);
  assert.ok(result.errors.some(e => e.code === 'PARENT_NOT_FOUND'));
});

test('allows identical textual IDs across different entity types because references are typed', () => {
  const data = validData();
  data.Module[0].Module_ID = 'DUP-001';
  data.Activity[0].Module_ID = 'DUP-001';
  data.Activity[0].Activity_ID = 'DUP-001';
  data.Task[0].Activity_ID = 'DUP-001';
  const result = domain.pmsCoreExecutionValidateHierarchy(data);
  assert.equal(result.errors.some(e => e.code === 'DUPLICATE_TYPED_ID'), false);
  assert.equal(result.errors.some(e => e.code === 'PARENT_NOT_FOUND'), false);
});

test('rejects duplicate identities within the same entity type', () => {
  const data = validData();
  data.Task.push({ ...data.Task[0] });
  const result = domain.pmsCoreExecutionValidateHierarchy(data);
  assert.ok(result.errors.some(e => e.code === 'DUPLICATE_TYPED_ID' && e.entity === 'Task'));
});

test('rejects an active child beneath an archived parent', () => {
  const data = validData();
  data.Activity[0].Lifecycle_State = 'ARCHIVED';
  const result = domain.pmsCoreExecutionValidateHierarchy(data);
  assert.ok(result.errors.some(e => e.code === 'ACTIVE_CHILD_UNDER_INACTIVE_PARENT'));
});

test('ignores role labels and requires an active matching Project Assignment', () => {
  const result = domain.pmsCoreExecutionAuthorize(assignmentContext({
    actor: { userId: 'USR-SYN-001', email: 'member@example.invalid', role: 'Project Manager', isTrustedAdministrator: false },
    grants: []
  }));
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'EXPLICIT_GRANT_REQUIRED');
});

test('allows a grant only for the exact Assignment, Project, resource and action', () => {
  assert.equal(domain.pmsCoreExecutionAuthorize(assignmentContext()).allowed, true);
  const otherProject = assignmentContext({ projectId: 'PRJ-002' });
  assert.equal(domain.pmsCoreExecutionAuthorize(otherProject).allowed, false);
  const otherAssignment = assignmentContext({
    assignments: [{ assignmentId: 'ASN-SYN-002', projectId: 'PRJ-001', userId: 'USR-SYN-001', email: 'member@example.invalid', active: true }]
  });
  assert.equal(domain.pmsCoreExecutionAuthorize(otherAssignment).allowed, false);
});

test('denies missing, inactive, duplicate or ambiguous assignment/grant evidence', () => {
  assert.equal(domain.pmsCoreExecutionAuthorize(assignmentContext({ assignments: [] })).reason, 'ACTIVE_ASSIGNMENT_REQUIRED');
  assert.equal(domain.pmsCoreExecutionAuthorize(assignmentContext({
    assignments: [{ assignmentId: 'ASN-SYN-001', projectId: 'PRJ-001', userId: 'USR-SYN-001', active: false }]
  })).reason, 'ACTIVE_ASSIGNMENT_REQUIRED');
  assert.equal(domain.pmsCoreExecutionAuthorize(assignmentContext({
    assignments: [
      { assignmentId: 'ASN-SYN-001', projectId: 'PRJ-001', userId: 'USR-SYN-001', active: true },
      { assignmentId: 'ASN-SYN-002', projectId: 'PRJ-001', userId: 'USR-SYN-001', active: true }
    ]
  })).reason, 'AMBIGUOUS_ACTIVE_ASSIGNMENT');
  assert.equal(domain.pmsCoreExecutionAuthorize(assignmentContext({
    grants: [
      { assignmentId: 'ASN-SYN-001', resource: 'Tasks', action: 'edit', allowed: true },
      { assignmentId: 'ASN-SYN-001', resource: 'Tasks', action: 'edit', allowed: false }
    ]
  })).reason, 'AMBIGUOUS_GRANT');
});

test('rejects unknown resources and actions instead of honoring arbitrary grants', () => {
  assert.equal(domain.pmsCoreExecutionAuthorize(assignmentContext({
    resource: 'Unrecognized_Resource',
    grants: [{ assignmentId: 'ASN-SYN-001', resource: 'Unrecognized_Resource', action: 'edit', allowed: true }]
  })).reason, 'INVALID_REQUEST');
  assert.equal(domain.pmsCoreExecutionAuthorize(assignmentContext({
    action: 'impersonate'
  })).reason, 'INVALID_REQUEST');
});

test('does not let matching email override a mismatched authenticated User_ID', () => {
  const result = domain.pmsCoreExecutionAuthorize(assignmentContext({
    assignments: [{ assignmentId: 'ASN-SYN-001', projectId: 'PRJ-001', userId: 'USR-OTHER', email: 'member@example.invalid', active: true }]
  }));
  assert.equal(result.reason, 'ACTIVE_ASSIGNMENT_REQUIRED');
});

test('denies authorization when authenticated User_ID is missing even if email matches', () => {
  const result = domain.pmsCoreExecutionAuthorize(assignmentContext({
    actor: { email: 'member@example.invalid', isTrustedAdministrator: false },
    assignments: [{ assignmentId: 'ASN-SYN-001', projectId: 'PRJ-001', email: 'member@example.invalid', active: true }]
  }));
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'AUTHENTICATED_USER_ID_REQUIRED');
});

test('denies an Assignment without an exact stable User_ID even when email matches', () => {
  const result = domain.pmsCoreExecutionAuthorize(assignmentContext({
    assignments: [{ assignmentId: 'ASN-SYN-001', projectId: 'PRJ-001', email: 'member@example.invalid', active: true }]
  }));
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'ACTIVE_ASSIGNMENT_REQUIRED');
});

test('trusted Administrator authority is identity-derived and covers global administration', () => {
  const trusted = assignmentContext({
    actor: { userId: 'USR-ADMIN-SYN', email: 'admin@example.invalid', isTrustedAdministrator: true },
    resource: 'Permission_Grants',
    projectId: ''
  });
  assert.equal(domain.pmsCoreExecutionAuthorize(trusted).allowed, true);
  const spoofed = assignmentContext({
    actor: { userId: 'USR-SYN-001', email: 'member@example.invalid', role: 'Administrator', isTrustedAdministrator: false },
    resource: 'Permission_Grants',
    projectId: ''
  });
  assert.equal(domain.pmsCoreExecutionAuthorize(spoofed).reason, 'ADMINISTRATOR_ONLY');
});

test('non-Administrators cannot create a Project without an existing Assignment', () => {
  const result = domain.pmsCoreExecutionAuthorize(assignmentContext({
    resource: 'Projects', action: 'create', projectId: '', assignments: [], grants: []
  }));
  assert.equal(result.reason, 'PROJECT_CREATION_REQUIRES_TRUSTED_ADMINISTRATOR');
});

test('archive is blocked while active immediate children exist', () => {
  const data = validData();
  const result = domain.pmsCoreExecutionCanArchive(data, 'Activity', 'ACT-001');
  assert.deepEqual(result, { allowed: false, reason: 'ACTIVE_CHILDREN', children: ['TSK-001'] });
});

test('archive is allowed after active children are archived', () => {
  const data = validData();
  data.Task[0].Lifecycle_State = 'ARCHIVED';
  const result = domain.pmsCoreExecutionCanArchive(data, 'Activity', 'ACT-001');
  assert.deepEqual(result, { allowed: true, reason: 'NO_ACTIVE_CHILDREN', children: [] });
});

test('restore is blocked until the immediate parent is active', () => {
  const data = validData();
  data.Activity[0].Lifecycle_State = 'ARCHIVED';
  data.Task[0].Lifecycle_State = 'ARCHIVED';
  assert.deepEqual(domain.pmsCoreExecutionCanRestore(data, 'Task', 'TSK-001'),
    { allowed: false, reason: 'PARENT_NOT_ACTIVE' });
  data.Activity[0].Lifecycle_State = 'ACTIVE';
  assert.deepEqual(domain.pmsCoreExecutionCanRestore(data, 'Task', 'TSK-001'),
    { allowed: true, reason: 'PARENT_ACTIVE' });
});
