'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const code = read('Code.gs');
const security = read('Security.gs');
const ui = read('index.html');

function body(source, name) {
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'function ' + name + ' must exist');
  const open = source.indexOf('{', start);
  let depth = 0, quote = '', escaped = false, line = false, block = false;
  for (let i = open; i < source.length; i++) {
    const c = source[i], n = source[i + 1];
    if (line) { if (c === '\n') line = false; continue; }
    if (block) { if (c === '*' && n === '/') { block = false; i++; } continue; }
    if (quote) { if (escaped) { escaped = false; continue; } if (c === '\\\\') { escaped = true; continue; } if (c === quote) quote = ''; continue; }
    if (c === '/' && n === '/') { line = true; i++; continue; }
    if (c === '/' && n === '*') { block = true; i++; continue; }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error('Unterminated function ' + name);
}

function runExport(datasetKey, grants, sourceRows, role = 'Project Manager', email = 'pm@example.test') {
  const calls = { permission: [], reads: 0, audits: [] };
  const ctx = { role, email, permissions: {}, isAdmin: false, assignedProjectIds: ['P-1'] };
  const moduleName = datasetKey === 'progress' ? 'Progress' : 'Weekly_Reports';
  ctx.permissions[moduleName] = { export: grants };
  const sandbox = {
    DB_CONFIG: { TABS: { PROGRESS_UPDATES: 'Progress_Updates', WEEKLY_REPORTS: 'Weekly_Reports' } },
    assertPermission_(resource, action, projectId) {
      calls.permission.push({ resource, action, projectId });
      if (resource !== moduleName || action !== 'export' || projectId !== 'P-1' || grants !== true) throw new Error('Permission Denied: Export is not enabled.');
      return ctx;
    },
    normalizeRoleName_: value => String(value || '').trim(),
    getTableRecords_(tab) { calls.reads++; assert.equal(tab, datasetKey === 'progress' ? 'Progress_Updates' : 'Weekly_Reports'); return sourceRows; },
    convertRecordsToCsv_: rows => 'rows:' + rows.length,
    writeAuditLog_(...args) { calls.audits.push(args); }
  };
  vm.runInNewContext(body(code, 'apiGetProgressAndWeeklyReportExportData') + '\nthis.run = apiGetProgressAndWeeklyReportExportData;', sandbox);
  return { result: sandbox.run(datasetKey, 'P-1'), calls };
}

function runGenericProgressExport(role, email, sourceRows) {
  const calls = { permissions: [], reads: 0, audits: [] };
  const ctx = { role, email, permissions: { Progress: { export: true } }, isAdmin: false, assignedProjectIds: ['P-1'] };
  const spreadsheet = { getSheetByName: name => name === 'Progress_Updates' ? {} : null };
  const sandbox = {
    DB_CONFIG: { TABS: { PROGRESS_UPDATES: 'Progress_Updates' } },
    assertPermission_(resource, action, projectId) {
      calls.permissions.push({ resource, action, projectId });
      assert.deepEqual({ resource, action, projectId }, { resource: 'Progress', action: 'export', projectId: 'P-1' });
      return ctx;
    },
    normalizeRoleName_: value => String(value || '').trim(),
    resolvePhase12TabName_: kind => kind === 'progress' ? 'Progress_Updates' : kind,
    getMasterSpreadsheet_() { return spreadsheet; },
    getTableRecords_(tab) { calls.reads++; assert.equal(tab, 'Progress_Updates'); return sourceRows; },
    convertRecordsToCsv_: rows => JSON.stringify(rows),
    writeAuditLog_(...args) { calls.audits.push(args); }
  };
  vm.runInNewContext(body(code, 'apiExportScopedDatasetCsv') + '\nthis.run = apiExportScopedDatasetCsv;', sandbox);
  return { result: sandbox.run('progress', 'P-1'), calls };
}

test('Progress and Weekly report export denies before source reads or audit without the exact Export grant', () => {
  for (const key of ['progress', 'weekly_reports']) {
    const calls = { reads: 0, audits: 0 };
    const sandbox = {
      DB_CONFIG: { TABS: { PROGRESS_UPDATES: 'Progress_Updates', WEEKLY_REPORTS: 'Weekly_Reports' } },
      assertPermission_() { throw new Error('Permission Denied: Export is not enabled.'); },
      getTableRecords_() { calls.reads++; return []; },
      convertRecordsToCsv_() { return ''; },
      writeAuditLog_() { calls.audits++; }
    };
    vm.runInNewContext(body(code, 'apiGetProgressAndWeeklyReportExportData') + '\nthis.run = apiGetProgressAndWeeklyReportExportData;', sandbox);
    assert.throws(() => sandbox.run(key, 'P-1'), /Permission Denied/);
    assert.deepEqual(calls, { reads: 0, audits: 0 });
  }
});

test('Progress export rechecks the grant and returns only same-Project rows owned by a Team Member', () => {
  const rows = [
    { Project_ID: 'P-1', Log_ID: 'L-1', Submitted_By_Email: 'member@example.test', _rowIndex: 2 },
    { Project_ID: 'P-1', Log_ID: 'L-2', Submitted_By_Email: 'other@example.test' },
    { Project_ID: 'P-1', Log_ID: 'L-4', Submitted_By: 'Legacy member@example.test display snapshot only' },
    { Project_ID: 'P-2', Log_ID: 'L-3', Submitted_By_Email: 'member@example.test' }
  ];
  const { result, calls } = runExport('progress', true, rows, 'Project Team Member', 'member@example.test');
  assert.deepEqual(JSON.parse(JSON.stringify(result.rows)), [{ Project_ID: 'P-1', Log_ID: 'L-1', Submitted_By_Email: 'member@example.test' }]);
  assert.equal(result.rowCount, 1);
  assert.equal(result.csvContent, 'rows:1');
  assert.equal(calls.reads, 1);
  assert.equal(calls.audits.length, 1);
  assert.equal(calls.audits[0][1], 'EXPORT_REPORT');
  assert.equal(calls.audits[0][2], 'Progress');
});

test('Dedicated Progress report export never falls back to legacy display-name ownership', () => {
  const rows = [{ Project_ID: 'P-1', Log_ID: 'L-legacy', Submitted_By: 'member@example.test (legacy display)' }];
  const { result } = runExport('progress', true, rows, 'Project Team Member', 'member@example.test');
  assert.deepEqual(JSON.parse(JSON.stringify(result.rows)), []);
  assert.equal(result.rowCount, 0);
});

test('Generic Progress CSV export applies the same exact actor-email ownership filter', () => {
  const rows = [
    { Project_ID: 'P-1', Log_ID: 'L-own', Submitted_By_Email: 'member@example.test' },
    { Project_ID: 'P-1', Log_ID: 'L-other', Submitted_By_Email: 'other@example.test' },
    { Project_ID: 'P-1', Log_ID: 'L-legacy', Submitted_By: 'member@example.test (legacy display)' },
    { Project_ID: 'P-2', Log_ID: 'L-foreign', Submitted_By_Email: 'member@example.test' }
  ];
  const { result, calls } = runGenericProgressExport('Project Team Member', 'member@example.test', rows);
  const exported = JSON.parse(result.csvContent);
  assert.deepEqual(exported.map(row => row.Log_ID), ['L-own']);
  assert.equal(result.rowCount, 1);
  assert.equal(calls.reads, 1);
  assert.equal(calls.audits.length, 1);
  assert.equal(calls.audits[0][1], 'EXPORT_CSV');
});

test('Generic Progress CSV export returns no Team Member rows when authenticated actor email is missing', () => {
  const rows = [
    { Project_ID: 'P-1', Log_ID: 'L-own', Submitted_By_Email: 'member@example.test' },
    { Project_ID: 'P-1', Log_ID: 'L-legacy', Submitted_By: 'member@example.test' }
  ];
  const { result } = runGenericProgressExport('Project Team Member', '', rows);
  assert.deepEqual(JSON.parse(result.csvContent), []);
  assert.equal(result.rowCount, 0);
});

test('Team Member Progress export denies all rows when the authenticated actor email is missing', () => {
  const rows = [{ Project_ID: 'P-1', Log_ID: 'L-1', Submitted_By: 'Legacy member name' }];
  const { result } = runExport('progress', true, rows, 'Project Team Member', '');
  assert.deepEqual(JSON.parse(JSON.stringify(result.rows)), []);
  assert.equal(result.rowCount, 0);
});

test('Weekly Reports export rechecks its own grant and filters to the selected Project', () => {
  const rows = [
    { Project_ID: 'P-1', Report_ID: 'W-1', _rowIndex: 4 },
    { Project_ID: 'P-2', Report_ID: 'W-2' }
  ];
  const { result, calls } = runExport('weekly_reports', true, rows);
  assert.deepEqual(JSON.parse(JSON.stringify(result.rows)), [{ Project_ID: 'P-1', Report_ID: 'W-1' }]);
  assert.equal(result.rowCount, 1);
  assert.equal(calls.permission[0].resource, 'Weekly_Reports');
  assert.equal(calls.permission[0].action, 'export');
  assert.equal(calls.audits.length, 1);
  assert.equal(calls.audits[0][2], 'Weekly_Reports');
});




test('Project Register data requires Projects.view before reading Project rows', () => {
  const endpoint = body(code, 'apiGetProjectRegisterData');
  let reads = 0;
  let pageChecks = 0;
  const denied = {
    assertPermission_(resource, action, projectId) {
      assert.deepEqual({ resource, action, projectId }, { resource: 'Projects', action: 'view', projectId: null });
      throw new Error('Permission denied: Projects view is not enabled.');
    },
    assertPageAccess_() { pageChecks++; return {}; },
    getTableRecords_() { reads++; return []; }
  };
  vm.runInNewContext(endpoint + '\nthis.readRegister = apiGetProjectRegisterData;', denied);
  assert.throws(() => denied.readRegister({}), /Projects view is not enabled/);
  assert.equal(reads, 0);
  assert.equal(pageChecks, 0);

  const ctx = { isAdmin: false, role: 'Project Manager', assignedProjectIds: ['P-1'], permissions: { Projects: { view: true } } };
  const allowed = {
    DB_CONFIG: { TABS: { PROJECTS: 'Projects' } },
    assertPermission_(resource, action, projectId) {
      assert.deepEqual({ resource, action, projectId }, { resource: 'Projects', action: 'view', projectId: null });
      return ctx;
    },
    assertPageAccess_() { pageChecks++; throw new Error('legacy page map must not authorize Project Register data'); },
    getTableRecords_() {
      reads++;
      return [
        { Project_ID: 'P-1', Project_Name: 'Assigned Project', Project_Status: 'Active' },
        { Project_ID: 'P-2', Project_Name: 'Foreign Project', Project_Status: 'Active' }
      ];
    },
    isTruthySheetFlag_: value => String(value || '').toUpperCase() === 'TRUE',
    assertUniqueProjectIdsForRollup_() {}
  };
  vm.runInNewContext(endpoint + '\nthis.readRegister = apiGetProjectRegisterData;', allowed);
  const result = allowed.readRegister({});
  assert.deepEqual(JSON.parse(JSON.stringify(result.projects)), [
    { Project_ID: 'P-1', Project_Name: 'Assigned Project', Project_Status: 'Active' }
  ]);
  assert.equal(result.success, true);
  assert.equal(reads, 1);
  assert.equal(pageChecks, 0);
});

test('Project Register exposes Create/Edit forms and row actions only for the matching Projects grants', () => {
  const grantHelper = body(ui, 'hasProjectActionGrant_');
  const sandbox = { APP_STATE: { ctx: { isAdmin: false, permissions: { Projects: { create: true, edit: false } } } } };
  vm.runInNewContext(grantHelper + '\nthis.hasGrant = hasProjectActionGrant_;', sandbox);
  assert.equal(sandbox.hasGrant('create'), true);
  assert.equal(sandbox.hasGrant('edit'), false);
  sandbox.APP_STATE.ctx.isAdmin = true;
  assert.equal(sandbox.hasGrant('restore'), true);

  assert.match(ui, /const canEditProjects = hasProjectActionGrant_\('edit'\);/);
  assert.match(ui, /const canViewProjectRegister = hasProjectActionGrant_\('view'\);/);
  assert.match(ui, /viewName === 'register' && !hasProjectActionGrant_\('view'\)/);
  assert.match(ui, /const editDisabled = archived \|\| !canEditProjects;/);
  assert.match(ui, /card\.classList\.toggle\('hidden', !canCreate && !\(canEdit && editingId\)\);/);

  const editHandler = body(ui, 'startEditProject');
  assert.match(editHandler, /if \(!hasProjectActionGrant_\('edit'\)\)/);
  assert.ok(editHandler.indexOf("alert('Projects Edit permission is required.')") < editHandler.indexOf("document.getElementById('editing-project-id')"));
  let domReads = 0;
  const denied = {
    APP_STATE: { ctx: { isAdmin: false, permissions: { Projects: { edit: false } } } },
    hasProjectActionGrant_: () => false,
    alert() {},
    document: { getElementById() { domReads++; return { value: '' }; } }
  };
  vm.runInNewContext(editHandler + '\nthis.edit = startEditProject;', denied);
  denied.edit({ Project_ID: 'P-1' });
  assert.equal(domReads, 0);
});

test('Database transfer UI is exposed only to trusted Administrator context and its handler denies before DOM access', () => {
  assert.match(ui, /APP_STATE\.ctx && APP_STATE\.ctx\.isAdmin === true \? `[\s\S]*?Database Import \/ Export \(Admin\)/);
  const handler = body(ui, 'openDatabaseTransferModal_');
  assert.match(handler, /if \(!APP_STATE\.ctx \|\| APP_STATE\.ctx\.isAdmin !== true\)/);
  assert.ok(handler.indexOf('alert(') < handler.indexOf("document.getElementById('database-transfer-modal')"));
  let domReads = 0;
  const sandbox = {
    APP_STATE: { ctx: { isAdmin: false } },
    alert() {},
    document: { getElementById() { domReads++; return null; } }
  };
  vm.runInNewContext(handler + '\nthis.open = openDatabaseTransferModal_;', sandbox);
  sandbox.open();
  assert.equal(domReads, 0);
});

test('Progress and Weekly export/print controls are gated and use the server-side export boundary', () => {
  assert.match(ui, /const canExport = isLogs \? st\.permissions\.progressExport === true : st\.permissions\.weeklyExport === true;/);
  assert.match(ui, /\$\{canExport \? `[\s\S]*?Export Excel \/ CSV[\s\S]*?Print \/ Save PDF[\s\S]*?: ''\}/);
  assert.equal((ui.match(/\.apiGetProgressAndWeeklyReportExportData\(/g) || []).length, 2);
  const csv = body(ui, 'exportPhase8Csv');
  assert.match(csv, /if \(!canExport\)/);
  assert.match(csv, /apiGetProgressAndWeeklyReportExportData/);
  assert.doesNotMatch(csv, /st\.logs\.map|st\.weeklyReports\.map/);
  const print = body(ui, 'printPhase8View');
  assert.match(print, /if \(!canExport\)/);
  assert.match(print, /apiGetProgressAndWeeklyReportExportData/);
});
