'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8');
const security = fs.readFileSync(path.join(__dirname, '..', 'Security.gs'), 'utf8');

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
    DB_CONFIG: { TABS: { PROJECT_ASSIGNMENTS: 'Project_Assignments', PROJECTS: 'Projects' } },
    getTableRecords_(tab) { return tab === 'Projects' ? [{ Project_ID: 'P-1' }, { Project_ID: 'P-2' }] : rows; },
    normalizeRoleName_(role) { return role || 'Project Manager'; },
    getNowTimestamp_() { return 'NOW'; },
    batchUpdateRecordsById_(tab, key, updates) { calls.updates.push({ tab, key, updates }); },
    insertRecords_(tab, records) { calls.inserts.push({ tab, records }); }
  };
  vm.createContext(sandbox);
  vm.runInContext([
    extractFunction(code, 'isProjectAssignmentActive_'),
    extractFunction(code, 'getUserAssignedProjectIds_'),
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
    DB_CONFIG: { TABS: { ROLE_PERMISSIONS: 'Role_Permissions', PROJECT_ASSIGNMENTS: 'Project_Assignments' } },
    normalizeRoleName_(role) { return role || 'Project Manager'; },
    getEffectiveRolePermissions_() { return {}; },
    getCachedTableRecords_() { return []; },
    getTableRecords_() { return rows; },
    getRolePageAccess_() { return {}; },
    Logger: { log() {} }
  };
  vm.createContext(sandbox);
  vm.runInContext([
    extractFunction(code, 'isProjectAssignmentActive_'),
    extractFunction(security, 'buildAuthenticatedUserContext_')
  ].join('\n'), sandbox);
  const context = sandbox.buildAuthenticatedUserContext_(
    { User_ID: 'U-1', Email: 'same@example.com', Role_Name: 'Project Manager' },
    'same@example.com',
    false
  );
  assert.deepEqual(Array.from(context.assignedProjectIds), ['P-1']);
});
