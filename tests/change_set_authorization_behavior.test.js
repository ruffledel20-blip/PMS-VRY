'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'ChangeSet.gs'), 'utf8');

function body(name) {
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'function ' + name + ' must exist');
  const open = source.indexOf('{', start);
  let depth = 0, quote = '', escaped = false, line = false, block = false;
  for (let i = open; i < source.length; i++) {
    const c = source[i], n = source[i + 1];
    if (line) { if (c === '\n') line = false; continue; }
    if (block) { if (c === '*' && n === '/') { block = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (c === '\\') { escaped = true; continue; }
      if (c === quote) quote = '';
      continue;
    }
    if (c === '/' && n === '/') { line = true; i++; continue; }
    if (c === '/' && n === '*') { block = true; i++; continue; }
    if (c === "'" || c === '"' || c.charCodeAt(0) === 96) { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error('Unterminated function ' + name);
}

test('Change Set adapter authorizes each domain against its exact canonical resource and operation action', () => {
  const calls = [];
  const sandbox = {
    assertPermission_(resource, action, projectId) {
      calls.push(['permission', resource, action, projectId]);
      return { email: 'approver@example.test' };
    },
    assertProjectAssignment_(ctx, projectId) { calls.push(['assignment', projectId]); }
  };
  vm.runInNewContext(body('createAppsScriptChangeSetAdapter_') +
    '\nthis.makeAdapter = createAppsScriptChangeSetAdapter_;', sandbox);
  const adapter = sandbox.makeAdapter('PRJ-1', 'approver@example.test');
  const resources = {
    scope: 'Modules', schedule: 'Activities', cost: 'Financial_Monitoring',
    resources: 'Team_Workload', risk: 'Risks', documents: 'Document_Control',
    quality: 'Quality_Management'
  };
  for (const [domain, resource] of Object.entries(resources)) {
    assert.equal(adapter.authorizeOperation({ domain, action: 'update' }), true);
    if (domain === 'documents' || domain === 'quality') {
      assert.throws(() => adapter.authorizeOperation({ domain, action: 'delete' }), /Generic Change Set delete is not authorized/);
    } else {
      assert.equal(adapter.authorizeOperation({ domain, action: 'delete' }), true);
    }
  }
  const permissionCalls = calls.filter(call => call[0] === 'permission');
  assert.deepEqual(permissionCalls.map(call => call.slice(1, 3)), [
    ['Modules', 'edit'], ['Modules', 'delete'],
    ['Activities', 'edit'], ['Activities', 'delete'],
    ['Financial_Monitoring', 'edit'], ['Financial_Monitoring', 'delete'],
    ['Team_Workload', 'edit'], ['Team_Workload', 'delete'],
    ['Risks', 'edit'], ['Risks', 'delete'],
    ['Document_Control', 'edit'],
    ['Quality_Management', 'edit']
  ]);
  assert.equal(calls.filter(call => call[0] === 'assignment').length, permissionCalls.length);
});

test('Unknown Change Set domain fails closed without requesting any permission', () => {
  let permissionCalls = 0;
  const sandbox = {
    assertPermission_() { permissionCalls++; return {}; },
    assertProjectAssignment_() {}
  };
  vm.runInNewContext(body('createAppsScriptChangeSetAdapter_') +
    '\nthis.makeAdapter = createAppsScriptChangeSetAdapter_;', sandbox);
  const adapter = sandbox.makeAdapter('PRJ-1', 'approver@example.test');
  assert.throws(() => adapter.authorizeOperation({ domain: 'legacy-wbs', action: 'update' }),
    /no canonical authorization resource/);
  assert.equal(permissionCalls, 0);
});

test('One denied Change Set operation prevents Prepared journal and every business write', () => {
  const writes = [];
  let reads = 0;
  const baselines = [
    { Baseline_ID: 'BASE-1', Revision_Number: 1, Status: 'Approved' },
    { Baseline_ID: 'BASE-2', Revision_Number: 2, Status: 'Approved' }
  ];
  const adapter = {
    withLock(callback) { return callback(); },
    getTransactionsForRequest() { return []; },
    getTransaction() { return null; },
    getChangeRequest() {
      return {
        Project_ID: 'PRJ-1', Status: 'Approved',
        Source_Baseline_ID: 'BASE-1', Source_Baseline_Revision: 1,
        Approved_Baseline_ID: 'BASE-2', Approved_Baseline_Revision: 2
      };
    },
    getApprovalSummary() { return { complete: true, rejected: false }; },
    getBaseline(id) { return baselines.find(row => row.Baseline_ID === id) || null; },
    authorizeOperation(operation) {
      if (operation.domain === 'schedule') throw new Error('PERMISSION_DENIED:Activities.edit');
      return true;
    },
    readRecord() { reads++; return null; },
    writeJournal() { writes.push('journal'); },
    writeAudit() { writes.push('audit'); },
    createRecord() { writes.push('create'); },
    updateRecord() { writes.push('update'); },
    deleteRecord() { writes.push('delete'); }
  };
  const sandbox = {
    changeSetFingerprint_: () => 'fingerprint',
    assertNoUnappliedApprovedChangeRequest_() {},
    getApprovedProjectBaselines_: () => baselines
  };
  vm.runInNewContext(body('executeApprovedChangeSetAppsScript_') +
    '\nthis.execute = executeApprovedChangeSetAppsScript_;', sandbox);
  const changeSet = {
    projectId: 'PRJ-1', changeRequestId: 'CR-1', changeSetId: 'CS-1',
    sourceBaselineId: 'BASE-1', sourceBaselineRevision: 1,
    targetBaselineId: 'BASE-2', targetBaselineRevision: 2,
    operations: [
      { domain: 'scope', action: 'update', recordId: 'MOD-1', expectedRevision: 1, payload: {} },
      { domain: 'schedule', action: 'update', recordId: 'ACT-1', expectedRevision: 1, payload: {} }
    ]
  };
  assert.throws(() => sandbox.execute(changeSet, 'approver@example.test', adapter),
    /PERMISSION_DENIED:Activities\.edit/);
  assert.equal(reads, 0);
  assert.deepEqual(writes, []);
});
