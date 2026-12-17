'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8');
const security = fs.readFileSync(path.join(__dirname, '..', 'Security.gs'), 'utf8');
const governance = fs.readFileSync(path.join(__dirname, '..', 'Governance.gs'), 'utf8');

function extractFunction(source, name) {
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'function ' + name + ' must exist');
  const open = source.indexOf('{', start);
  let depth = 0, quote = '', escaped = false, lineComment = false, blockComment = false;
  for (let i = open; i < source.length; i++) {
    const c = source[i], next = source[i + 1];
    if (lineComment) { if (c === '\n') lineComment = false; continue; }
    if (blockComment) { if (c === '*' && next === '/') { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (c === '\\\\') { escaped = true; continue; }
      if (c === quote) quote = '';
      continue;
    }
    if (c === '/' && next === '/') { lineComment = true; i++; continue; }
    if (c === '/' && next === '*') { blockComment = true; i++; continue; }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}') {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error('Unterminated function ' + name);
}

function assignmentSandbox(rows) {
  const calls = { updates: [], inserts: [] };
  const sandbox = {
    DB_CONFIG: { TABS: { USERS: 'Users', PROJECT_ASSIGNMENTS: 'Project_Assignments', PROJECTS: 'Projects' } },
    getTableRecords_(tab) {
      if (tab === 'Users') return [{ User_ID: 'U-1', Email: 'same@example.com', Is_Active: 'TRUE' }];
      if (tab === 'Projects') return [{ Project_ID: 'P-1', Is_Archived: 'FALSE' }, { Project_ID: 'P-2', Is_Archived: 'FALSE' }];
      return rows;
    },
    normalizeRoleName_(role) { return role || 'Project Manager'; },
    isTruthySheetFlag_(value) { return value === true || String(value || '').trim().toUpperCase() === 'TRUE'; },
    getNowTimestamp_() { return 'NOW'; },
    batchUpdateRecordsById_(tab, key, updates) { calls.updates.push({ tab, key, updates }); },
    insertRecords_(tab, records) { calls.inserts.push({ tab, records }); }
  };
  vm.createContext(sandbox);
  vm.runInContext([
    extractFunction(code, 'isProjectAssignmentActive_'),
    extractFunction(code, 'isProjectAssignmentForUser_'),
    extractFunction(code, 'isProjectArchived_'),
    extractFunction(code, 'getUserAssignedProjectIds_'),
    extractFunction(code, 'assertExecutionTaskAssignee_'),
    extractFunction(code, 'syncUserProjectAssignments_')
  ].join('\n'), sandbox);
  return { sandbox, calls };
}

test('assignment lifecycle grants require explicit Active and TRUE values', () => {
  const { sandbox } = assignmentSandbox([]);
  assert.equal(sandbox.isProjectAssignmentActive_({ Assignment_Status: 'Active', Is_Active: 'TRUE' }), true);
  assert.equal(sandbox.isProjectAssignmentActive_({ Assignment_Status: 'Active', Is_Active: true }), true);
  assert.equal(sandbox.isProjectAssignmentActive_({ Assignment_Status: '', Is_Active: 'TRUE' }), false);
  assert.equal(sandbox.isProjectAssignmentActive_({ Assignment_Status: 'Active', Is_Active: '' }), false);
  assert.equal(sandbox.isProjectAssignmentActive_({ Assignment_Status: 'active', Is_Active: 'TRUE' }), false);
  assert.equal(sandbox.isProjectAssignmentActive_({ Assignment_Status: 'Active', Is_Active: 'YES' }), false);
  assert.equal(sandbox.isProjectAssignmentActive_({ Assignment_Status: 'Pending', Is_Active: 'TRUE' }), false);
});

test('assignment project reader uses exact User_ID and never falls back to email', () => {
  const rows = [
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-2', User_ID: 'U-2', User_Email: 'same@example.com', Project_ID: 'P-2', Assignment_Status: 'Active', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-3', User_ID: '', User_Email: 'same@example.com', Project_ID: 'P-2', Assignment_Status: 'Active', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-4', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-2', Assignment_Status: '', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-5', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-2', Assignment_Status: 'Active', Is_Active: '' },
    { Assignment_ID: 'A-6', User_ID: 'U-1', User_Email: 'other@example.com', Project_ID: 'P-2', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  const { sandbox } = assignmentSandbox(rows);
  assert.deepEqual(Array.from(sandbox.getUserAssignedProjectIds_('U-1', 'same@example.com')), ['P-1']);
  assert.deepEqual(Array.from(sandbox.getUserAssignedProjectIds_('', 'same@example.com')), []);
});

test('assignment synchronization leaves email-only and mismatched-identity rows untouched', () => {
  const rows = [
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-2', User_ID: 'U-2', User_Email: 'same@example.com', Project_ID: 'P-2', Assignment_Status: 'Active', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-3', User_ID: '', User_Email: 'same@example.com', Project_ID: 'P-2', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  const { sandbox, calls } = assignmentSandbox(rows);
  sandbox.syncUserProjectAssignments_({ User_ID: 'U-1', Email: 'same@example.com', Role_Name: 'Project Manager' }, [], null, 'NOW');
  assert.equal(calls.updates.length, 1);
  assert.deepEqual(Array.from(calls.updates[0].updates, x => x.id), ['A-1']);
  assert.equal(calls.updates[0].updates[0].updates.Assignment_Status, 'Inactive');
  assert.equal(calls.inserts.length, 0);
  assert.throws(() => sandbox.syncUserProjectAssignments_({ User_ID: '', Email: 'same@example.com' }, [], null), /stable User_ID is required/);
});

test('assignment synchronization refuses to rewrite a conflicting email snapshot', () => {
  const rows = [
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'other@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  const { sandbox, calls } = assignmentSandbox(rows);
  assert.throws(
    () => sandbox.syncUserProjectAssignments_({ User_ID: 'U-1', Email: 'same@example.com' }, ['P-1'], null),
    /User_Email that conflicts/
  );
  assert.equal(calls.updates.length, 0);
  assert.equal(calls.inserts.length, 0);
});

test('authenticated context derives Project assignments only from exact stable User_ID', () => {
  const rows = [
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-2', User_ID: 'U-2', User_Email: 'same@example.com', Project_ID: 'P-2', Assignment_Status: 'Active', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-3', User_ID: '', User_Email: 'same@example.com', Project_ID: 'P-2', Assignment_Status: 'Active', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-4', User_ID: 'U-1', User_Email: 'other@example.com', Project_ID: 'P-2', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  const sandbox = {
    DB_CONFIG: { TABS: { USERS: 'Users', PROJECTS: 'Projects', ROLE_PERMISSIONS: 'Role_Permissions', PROJECT_ASSIGNMENTS: 'Project_Assignments' } },
    normalizeRoleName_(role) { return role || 'Project Manager'; },
    isTruthySheetFlag_(value) { return value === true || String(value || '').trim().toUpperCase() === 'TRUE'; },
    getEffectiveRolePermissions_() { return {}; },
    getCachedTableRecords_() { return []; },
    getTableRecords_(tab) {
      if (tab === 'Users') return [{ User_ID: 'U-1', Email: 'same@example.com', Is_Active: 'TRUE' }];
      if (tab === 'Projects') return [{ Project_ID: 'P-1' }, { Project_ID: 'P-2' }];
      return rows;
    },
    getRolePageAccess_() { return {}; },
    Logger: { log() {} }
  };
  vm.createContext(sandbox);
  vm.runInContext([
    extractFunction(code, 'isProjectAssignmentActive_'),
    extractFunction(code, 'isProjectAssignmentForUser_'),
    extractFunction(code, 'isProjectArchived_'),
    extractFunction(code, 'getUserAssignedProjectIds_'),
    extractFunction(security, 'buildAuthenticatedUserContext_')
  ].join('\n'), sandbox);
  const context = sandbox.buildAuthenticatedUserContext_(
    { User_ID: 'U-1', Email: 'same@example.com', Role_Name: 'Project Manager' },
    'same@example.com',
    false
  );
  assert.deepEqual(Array.from(context.assignedProjectIds), ['P-1']);
});


test('assignment authorization fails closed for duplicate IDs, duplicate active pairs and ambiguous references', () => {
  const duplicateId = [
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-1', User_ID: 'U-2', User_Email: 'other@example.com', Project_ID: 'P-2', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  assert.deepEqual(Array.from(assignmentSandbox(duplicateId).sandbox.getUserAssignedProjectIds_('U-1', 'same@example.com')), []);

  const duplicatePair = [
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' },
    { Assignment_ID: 'A-2', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  assert.deepEqual(Array.from(assignmentSandbox(duplicatePair).sandbox.getUserAssignedProjectIds_('U-1', 'same@example.com')), []);

  const missingProject = [
    { Assignment_ID: 'A-3', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-MISSING', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  assert.deepEqual(Array.from(assignmentSandbox(missingProject).sandbox.getUserAssignedProjectIds_('U-1', 'same@example.com')), []);
});

test('assignment authorization requires unique User_ID and Project_ID references', () => {
  const rows = [
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  const { sandbox } = assignmentSandbox(rows);
  sandbox.getTableRecords_ = function (tab) {
    if (tab === 'Users') return [
      { User_ID: 'U-1', Email: 'same@example.com' },
      { User_ID: 'U-1', Email: 'same@example.com' }
    ];
    if (tab === 'Projects') return [{ Project_ID: 'P-1' }];
    return rows;
  };
  assert.deepEqual(Array.from(sandbox.getUserAssignedProjectIds_('U-1', 'same@example.com')), []);

  const projectAmbiguous = assignmentSandbox(rows);
  projectAmbiguous.sandbox.getTableRecords_ = function (tab) {
    if (tab === 'Users') return [{ User_ID: 'U-1', Email: 'same@example.com' }];
    if (tab === 'Projects') return [{ Project_ID: 'P-1' }, { Project_ID: 'P-1' }];
    return rows;
  };
  assert.deepEqual(Array.from(projectAmbiguous.sandbox.getUserAssignedProjectIds_('U-1', 'same@example.com')), []);
});

test('session User_ID resolution rejects missing or duplicate user identities', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(extractFunction(security, 'findUniqueUserById_'), sandbox);
  const user = { User_ID: 'U-1', Email: 'same@example.com' };
  assert.equal(sandbox.findUniqueUserById_([user], 'U-1'), user);
  assert.equal(sandbox.findUniqueUserById_([user, { User_ID: 'U-1' }], 'U-1'), null);
  assert.equal(sandbox.findUniqueUserById_([user], ''), null);
});

test('user profile and status lifecycle consumers do not resolve or mutate assignments by email alone', () => {
  const updateUser = extractFunction(code, 'apiUpdateUser');
  assert.match(updateUser, /isProjectAssignmentForUser_\(a, userId\)/);
  assert.match(updateUser, /conflictingActiveAssignments/);
  assert.doesNotMatch(updateUser, /assignmentEmail === oldEmail/);
  assert.doesNotMatch(updateUser, /originalEmail === oldEmail/);
  assert.match(updateUser, /if \(String\(a\.User_Email \|\| ''\)\.trim\(\)\) assignmentPatch\.User_Email = email/);
  assert.match(code, /const assignmentBeforeImages = !setActive\s*\? relatedAssignments\.filter\(isProjectAssignmentActive_\)/);
  assert.match(code, /return isProjectAssignmentForUser_\(row, id\);/);
});


test('assignment synchronization refuses new grants to archived Projects', () => {
  const { sandbox, calls } = assignmentSandbox([]);
  const original = sandbox.getTableRecords_;
  sandbox.getTableRecords_ = function (tab) {
    if (tab === 'Projects') return [{ Project_ID: 'P-1', Is_Archived: 'TRUE', Project_Status: 'Archived' }];
    return original(tab);
  };
  assert.throws(
    () => sandbox.syncUserProjectAssignments_({ User_ID: 'U-1', Email: 'same@example.com' }, ['P-1'], null, 'NOW'),
    /archived Project_ID/
  );
  assert.equal(calls.updates.length, 0);
  assert.equal(calls.inserts.length, 0);
});


test('Project archive state is shared and ordinary Project metadata updates are blocked', () => {
  const { sandbox } = assignmentSandbox([]);
  assert.equal(sandbox.isProjectArchived_({ Is_Archived: 'TRUE', Project_Status: 'Active' }), true);
  assert.equal(sandbox.isProjectArchived_({ Is_Archived: false, Project_Status: 'Archived' }), true);
  assert.equal(sandbox.isProjectArchived_({ Is_Archived: 'FALSE', Project_Status: 'Completed' }), false);
  const updateProject = extractFunction(code, 'apiUpdateProject');
  assert.match(updateProject, /if \(isProjectArchived_\(existing\)\)/);
  assert.match(updateProject, /Archived projects are read-only/);
});

test('new User creation preserves every pre-existing email-matched assignment row', () => {
  const createUser = extractFunction(code, 'apiCreateUser');
  assert.match(createUser, /Pre-existing assignment matched by email changed during user creation/);
  assert.match(createUser, /preservedFields\.every\(function \(field\) \{ return sameValue\(row\[field\], original\[field\]\); \}\)/);
  assert.doesNotMatch(createUser, /original\.User_ID, newUser\.User_ID/);
});


function governanceSandbox(assignments, users, projects) {
  const sandbox = {
    DB_CONFIG: { TABS: { USERS: 'Users', PROJECTS: 'Projects', PROJECT_ASSIGNMENTS: 'Project_Assignments' } },
    getTableRecords_(tab) {
      if (tab === 'Users') return users;
      if (tab === 'Projects') return projects;
      return assignments;
    },
    isTruthySheetFlag_(value) { return value === true || String(value || '').trim().toUpperCase() === 'TRUE'; }
  };
  vm.createContext(sandbox);
  vm.runInContext([
    extractFunction(code, 'isProjectAssignmentActive_'),
    extractFunction(code, 'isProjectAssignmentForUser_'),
    extractFunction(code, 'getUserAssignedProjectIds_'),
    extractFunction(governance, 'assertGovernanceProjectUser_')
  ].join('\n'), sandbox);
  return sandbox;
}

test('Governance user validation requires exact stable User_ID assignment identity', () => {
  const user = { User_ID: 'U-1', Email: 'same@example.com', Is_Active: 'TRUE' };
  const project = { Project_ID: 'P-1', Is_Archived: 'FALSE' };
  const valid = governanceSandbox([
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ], [user], [project]);
  assert.equal(valid.assertGovernanceProjectUser_('P-1', 'same@example.com', 'Approver'), user);

  const emailOnly = governanceSandbox([
    { Assignment_ID: 'A-1', User_ID: '', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ], [user], [project]);
  assert.throws(
    () => emailOnly.assertGovernanceProjectUser_('P-1', 'same@example.com', 'Approver'),
    /exact, explicitly active User_ID Project Assignment/
  );

  const nonCanonicalLifecycle = governanceSandbox([
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'active', Is_Active: 'TRUE' }
  ], [user], [project]);
  assert.throws(
    () => nonCanonicalLifecycle.assertGovernanceProjectUser_('P-1', 'same@example.com', 'Approver'),
    /exact, explicitly active User_ID Project Assignment/
  );
});


test('only the dedicated archive/restore endpoint can bypass archived Project write protection', () => {
  const permission = extractFunction(security, 'assertPermission_');
  const archiveProject = extractFunction(code, 'apiArchiveProject');
  const updateProject = extractFunction(code, 'apiUpdateProject');
  assert.match(permission, /pid && actionKey !== 'view' && allowArchivedProjectLifecycle !== true/);
  assert.doesNotMatch(permission, /moduleKey !== 'Projects' && actionKey !== 'view'/);
  assert.match(archiveProject, /assertPermission_\('Projects', 'edit', projectId, true\)/);
  assert.match(updateProject, /assertPermission_\('Projects', 'edit', projectId\)/);
  assert.doesNotMatch(updateProject, /assertPermission_\('Projects', 'edit', projectId, true\)/);
});


test('Task assignee validation requires exact active internal User_ID and Project Assignment', () => {
  const activeAssignment = [
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  const { sandbox } = assignmentSandbox(activeAssignment);
  assert.equal(sandbox.assertExecutionTaskAssignee_('P-1', 'U-1', 'same@example.com'), true);
  // Email-only values remain non-authorizing contact snapshots until the
  // existing UI can distinguish internal users from external contacts.
  assert.equal(sandbox.assertExecutionTaskAssignee_('P-1', '', 'same@example.com'), true);
  assert.equal(sandbox.assertExecutionTaskAssignee_('P-1', '', 'external@example.com'), true);
  assert.throws(
    () => sandbox.assertExecutionTaskAssignee_('P-1', 'U-1', 'other@example.com'),
    /email snapshot/
  );
  assert.throws(
    () => sandbox.assertExecutionTaskAssignee_('P-2', 'U-1', 'same@example.com'),
    /exact active Project Assignment/
  );
});

test('Task update preserves existing Assigned_To_User_ID when the UI omits that field', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(extractFunction(code, 'preserveExecutionFields_'), sandbox);
  const record = { Assigned_To_User_ID: '' };
  sandbox.preserveExecutionFields_(record, {}, { Assigned_To_User_ID: 'U-1' }, [
    ['Assigned_To_User_ID', 'Assigned_To_User_ID']
  ]);
  assert.equal(record.Assigned_To_User_ID, 'U-1');

  const task = extractFunction(code, 'apiSaveTask');
  assert.match(task, /hasOwnProperty\.call\(payload, 'Assigned_To_User_ID'\) && payload\.Assigned_To_User_ID !== undefined/);
  assert.match(task, /assertExecutionTaskAssignee_\(projectId, record\.Assigned_To_User_ID, record\.Assigned_To_Email\)/);
  assert.doesNotMatch(task, /Sequence: payload\.Sequence, Assigned_To_User_ID: payload\.Assigned_To_User_ID/);
});


test('Task internal assignee rejects an inactive or ambiguous Users identity', () => {
  const rows = [
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  const inactive = assignmentSandbox(rows);
  const originalGetter = inactive.sandbox.getTableRecords_;
  inactive.sandbox.getTableRecords_ = function (tab) {
    if (tab === 'Users') return [{ User_ID: 'U-1', Email: 'same@example.com', Is_Active: 'FALSE' }];
    return originalGetter(tab);
  };
  assert.throws(
    () => inactive.sandbox.assertExecutionTaskAssignee_('P-1', 'U-1', 'same@example.com'),
    /exactly one active Users record/
  );

  const duplicate = assignmentSandbox(rows);
  const duplicateGetter = duplicate.sandbox.getTableRecords_;
  duplicate.sandbox.getTableRecords_ = function (tab) {
    if (tab === 'Users') return [
      { User_ID: 'U-1', Email: 'same@example.com', Is_Active: 'TRUE' },
      { User_ID: 'U-1', Email: 'same@example.com', Is_Active: 'TRUE' }
    ];
    return duplicateGetter(tab);
  };
  assert.throws(
    () => duplicate.sandbox.assertExecutionTaskAssignee_('P-1', 'U-1', 'same@example.com'),
    /exactly one active Users record/
  );
});


test('inactive Users records receive no effective or newly synchronized Project assignments', () => {
  const rows = [
    { Assignment_ID: 'A-1', User_ID: 'U-1', User_Email: 'same@example.com', Project_ID: 'P-1', Assignment_Status: 'Active', Is_Active: 'TRUE' }
  ];
  const reader = assignmentSandbox(rows);
  const readerGetter = reader.sandbox.getTableRecords_;
  reader.sandbox.getTableRecords_ = function (tab) {
    if (tab === 'Users') return [{ User_ID: 'U-1', Email: 'same@example.com', Is_Active: 'FALSE' }];
    return readerGetter(tab);
  };
  assert.deepEqual(Array.from(reader.sandbox.getUserAssignedProjectIds_('U-1', 'same@example.com')), []);

  const sync = assignmentSandbox(rows);
  const syncGetter = sync.sandbox.getTableRecords_;
  sync.sandbox.getTableRecords_ = function (tab) {
    if (tab === 'Users') return [{ User_ID: 'U-1', Email: 'same@example.com', Is_Active: 'FALSE' }];
    return syncGetter(tab);
  };
  assert.throws(
    () => sync.sandbox.syncUserProjectAssignments_({ User_ID: 'U-1', Email: 'same@example.com', Is_Active: 'FALSE' }, ['P-1'], null, 'NOW'),
    /cannot be activated for an inactive Users record/
  );
  assert.equal(sync.calls.updates.length, 0);
  assert.equal(sync.calls.inserts.length, 0);

  sync.sandbox.syncUserProjectAssignments_({ User_ID: 'U-1', Email: 'same@example.com', Is_Active: 'FALSE' }, [], null, 'NOW');
  assert.equal(sync.calls.updates[0].updates[0].updates.Assignment_Status, 'Inactive');
});
