'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8');
const ui = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function body(source, name) {
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1);
  const open = source.indexOf('{', start);
  let depth = 0, quote = '', escaped = false;
  for (let i = open; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (c === '\\') { escaped = true; continue; }
      if (c === quote) quote = '';
      continue;
    }
    if (c === "'" || c === '"' || c.charCodeAt(0) === 96) { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error('Unterminated function ' + name);
}

function makeHarness(options = {}) {
  const state = {
    log: { Log_ID: 'LOG-1', Project_ID: 'PRJ-1', Main_WBS_ID: 'MOD-1', Activity_ID: 'ACT-1',
      Log_Date: '2026-12-20', Quantity_Accomplished: 4, Reported_Progress_Pct: 75,
      Approval_Status: 'Submitted', Approved_By: '', Notes: 'Progress update' },
    activity: { Activity_ID: 'ACT-1', Project_ID: options.activityProjectId || 'PRJ-1', Main_WBS_ID: 'MOD-1',
      Is_Archived: options.activityArchived ? 'TRUE' : 'FALSE', Planned_Progress: 60, Actual_Progress: 20, Actual_Quantity: 1,
      Status: 'In Progress', Progress_Input_Initialized: false, Actual_Start_Date: '', Actual_Finish_Date: '' },
    module: { Main_WBS_ID: 'MOD-1', Project_ID: 'PRJ-1', Is_Archived: 'FALSE' },
    writes: [], audit: [], rollups: 0
  };
  const context = {
    DB_CONFIG: { TABS: { PROGRESS_UPDATES: 'Progress_Updates', ACTIVITIES: 'Activities',
      MAIN_WBS: 'Modules', AUDIT_LOGS: 'Audit_Logs', TASKS: 'Tasks', SUB_ACTIVITIES: 'Sub_Activities' } },
    LockService: { getScriptLock: () => ({ hasLock: () => true }) },
    assertPermission_(resource, action, pid) {
      if (resource === 'Progress' && action === 'approve' && pid === 'PRJ-1') return {
        role: 'Project Manager', email: 'pm@example.test',
        user: { fullName: 'Project Manager', email: 'pm@example.test' }
      };
      if (resource === 'Project_Schedule' && action === 'edit' && pid === 'PRJ-1' && options.scheduleEdit === true) return {};
      throw new Error('PERMISSION_DENIED:' + resource + '.' + action);
    },
    assertExecutionProjectActive_() {},
    assertRecordProjectOwnership_(record, pid, label) {
      if (!record || String(record.Project_ID || '') !== pid) throw new Error(label + ' ownership denied');
    },
    findRecordRowById_(tab, field, id) {
      if (tab === 'Progress_Updates' && id === 'LOG-1') return state.log;
      if (tab === 'Activities' && id === 'ACT-1') return state.activity;
      if (tab === 'Modules' && id === 'MOD-1') return state.module;
      return null;
    },
    getTableRecords_(tab) {
      if (tab === 'Audit_Logs') return state.audit;
      if (tab === 'Tasks') return options.tasks || [];
      if (tab === 'Sub_Activities') return options.subActivities || [];
      return [];
    },
    isTruthySheetFlag_(v) { return v === true || String(v || '').toUpperCase() === 'TRUE'; },
    assertProgressLogDecisionTransition_(current, next) {
      if (['Approved', 'Rejected'].includes(String(current)) && current !== next) throw new Error('Decision locked');
    },
    updateRecordById_(tab, field, id, patch) {
      state.writes.push(tab);
      if (tab === 'Progress_Updates') Object.assign(state.log, patch);
      if (tab === 'Activities') Object.assign(state.activity, patch);
    },
    invalidateTableCache_() {},
    progressPersistedFieldsMatch_(actual, expected, fields) {
      return Boolean(actual) && fields.every(key => actual[key] === expected[key]);
    },
    writeAuditLog_(ctx, action, module, id) { state.audit.push({ Action: action, Module_Name: module, Record_ID: id }); },
    nullableProgressPercent_(v) { const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null; },
    nullableNonNegativeNumber_(v) { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : null; },
    recalculateProjectProgressEngine_() { state.rollups++; return { success: true }; },
    restoreProgressLogIfUnchanged_() {},
    restoreProgressLogActivityIfUnchanged_() {},
    deleteRecordsByIds_() {},
    Utilities: { formatDate: () => '2026-12-20' },
    Session: { getScriptTimeZone: () => 'Asia/Manila' }
  };
  const leaf = body(code, 'assertProgressLogActivityLeaf_');
  const review = body(code, 'apiReviewProgressLog');
  vm.runInNewContext(leaf + '\n' + review + '\nthis.review = apiReviewProgressLog;', context);
  return { state, context };
}

test('Progress.approve without Project_Schedule.edit cannot sync and is denied before writes', () => {
  const { state, context } = makeHarness({ scheduleEdit: false });
  assert.throws(() => context.review('PRJ-1', 'LOG-1', 'Approved', true), /PERMISSION_DENIED:Project_Schedule\.edit/);
  assert.deepEqual(state.writes, []);
  assert.equal(state.audit.length, 0);
  assert.equal(state.rollups, 0);
  assert.equal(state.log.Approval_Status, 'Submitted');
});

test('Progress.approve alone records approval without Activity mutation or roll-up', () => {
  const { state, context } = makeHarness(false);
  const result = context.review('PRJ-1', 'LOG-1', 'Approved', false);
  assert.equal(result.success, true);
  assert.equal(state.log.Approval_Status, 'Approved');
  assert.equal(state.activity.Actual_Progress, 20);
  assert.equal(state.rollups, 0);
  assert.deepEqual(state.writes, ['Progress_Updates']);
  assert.equal(state.audit.length, 1);
});

test('Progress.approve plus Project_Schedule.edit syncs the valid same-Project leaf Activity', () => {
  const { state, context } = makeHarness({ scheduleEdit: true });
  const result = context.review('PRJ-1', 'LOG-1', 'Approved', true);
  assert.equal(result.success, true);
  assert.equal(state.log.Approval_Status, 'Approved');
  assert.equal(state.activity.Actual_Progress, 75);
  assert.equal(state.activity.Actual_Quantity, 4);
  assert.equal(state.rollups, 1);
  assert.deepEqual(state.writes, ['Progress_Updates', 'Activities']);
});

test('Progress review refuses foreign or archived Activity synchronization before writes', () => {
  for (const options of [{ activityProjectId: 'PRJ-OTHER' }, { activityArchived: true }]) {
    const { state, context } = makeHarness({ scheduleEdit: true, ...options });
    assert.throws(() => context.review('PRJ-1', 'LOG-1', 'Approved', true));
    assert.deepEqual(state.writes, []);
    assert.equal(state.audit.length, 0);
    assert.equal(state.rollups, 0);
  }
});

test('Progress review refuses synchronization to an Activity with active Tasks or Sub-Activities', () => {
  const cases = [
    { tasks: [{ Project_ID: 'PRJ-1', Parent_Type: 'ACTIVITY', Parent_ID: 'ACT-1', Is_Archived: 'FALSE' }] },
    { subActivities: [{ Project_ID: 'PRJ-1', Activity_ID: 'ACT-1', Is_Archived: 'FALSE' }] }
  ];
  for (const options of cases) {
    const { state, context } = makeHarness({ scheduleEdit: true, ...options });
    assert.throws(() => context.review('PRJ-1', 'LOG-1', 'Approved', true), /leaf Activities/);
    assert.deepEqual(state.writes, []);
    assert.equal(state.audit.length, 0);
    assert.equal(state.rollups, 0);
  }
});

test('Rejected Progress Logs never synchronize Activity progress even if sync is requested', () => {
  const { state, context } = makeHarness({ scheduleEdit: false });
  const result = context.review('PRJ-1', 'LOG-1', 'Rejected', true);
  assert.equal(result.success, true);
  assert.equal(state.log.Approval_Status, 'Rejected');
  assert.equal(state.activity.Actual_Progress, 20);
  assert.equal(state.rollups, 0);
  assert.deepEqual(state.writes, ['Progress_Updates']);
});

test('Completed Progress review replay is idempotent and never repeats schedule writes', () => {
  const { state, context } = makeHarness({ scheduleEdit: false });
  state.log.Approval_Status = 'Approved';
  state.log.Approved_By = 'Project Manager (pm@example.test)';
  const result = context.review('PRJ-1', 'LOG-1', 'Approved', true);
  assert.equal(result.idempotent, true);
  assert.deepEqual(state.writes, []);
  assert.equal(state.audit.length, 0);
  assert.equal(state.rollups, 0);
});

test('Progress UI separates approval from schedule synchronization', () => {
  const permissions = body(code, 'apiGetProgressAndWeeklyReports');
  const daily = body(ui, 'renderDailyLogsSection');
  const review = body(ui, 'reviewDailyLog');
  const submit = body(ui, 'submitDailyLogForm');
  assert.match(permissions, /projectScheduleEdit:\s*Boolean\(schedulePerms\.edit\)/);
  assert.doesNotMatch(daily, /id="p8-log-status"|p8-log-apply/);
  assert.match(review, /st\.permissions\.projectScheduleEdit === true/);
  assert.match(submit, /const applyToSchedule = false/);
});


test('Weighted progress endpoint enforces each permission gate before project writes', () => {
  const endpointStart = code.indexOf('function apiRecalculateWeightedProgress(');
  const endpointEnd = code.indexOf('function apiQuickUpdateGanttActivity(', endpointStart);
  const endpoint = code.slice(endpointStart, endpointEnd);
  const scheduleGate = endpoint.indexOf("assertPermission_('Project_Schedule', 'edit', projectId)");
  const projectGate = endpoint.indexOf("assertPermission_('Projects', 'edit', pid)");
  const qualityGate = endpoint.indexOf("assertPermission_('Quality_Management', 'view', pid)");
  const firstWrite = endpoint.indexOf("updateRecordById_(DB_CONFIG.TABS.PROJECTS");
  assert.ok(scheduleGate >= 0 && scheduleGate < firstWrite);
  assert.ok(projectGate >= 0 && projectGate < firstWrite);
  assert.ok(qualityGate >= 0 && qualityGate < firstWrite);
  assert.match(endpoint, /requestedProgressMethod && requestedProgressMethod !== originalProgressMethod/);
  assert.match(endpoint, /effectiveProgressMethod === 'Accepted Quantity-Based Accomplishment'/);
});

test('Weighted progress endpoint never takes a post-rollup after-image for unsafe outer rollback', () => {
  const endpointStart = code.indexOf('function apiRecalculateWeightedProgress(');
  const endpointEnd = code.indexOf('function apiQuickUpdateGanttActivity(', endpointStart);
  const endpoint = code.slice(endpointStart, endpointEnd);
  assert.match(endpoint, /engineCompleted = true/);
  assert.match(endpoint, /automatic progress rollback was refused to protect intervening edits/);
  assert.doesNotMatch(endpoint, /captureExpected/);
  assert.doesNotMatch(endpoint, /restoreProgressRowsIfUnchanged_/);
  assert.doesNotMatch(endpoint, /batchUpdateRecordsById_/);
  assert.match(endpoint, /Progress_Method changed outside recalculation; automatic restoration was refused/);
});


function makeWeightedProgressHarness(options = {}) {
  const state = {
    project: { Project_ID: 'PRJ-1', Progress_Method: options.originalMethod || 'Quantity-Based Accomplishment',
      Project_Name: 'Project One', Description: 'Original description', Updated_At: 'before' },
    writes: [], permissionChecks: [], audit: [], rollups: 0, deletedAuditIds: []
  };
  const context = {
    DB_CONFIG: { TABS: { PROJECTS: 'Projects', AUDIT_LOGS: 'Audit_Logs' } },
    LockService: { getScriptLock: () => ({ hasLock: () => true }) },
    assertPermission_(resource, action, pid) {
      state.permissionChecks.push(resource + '.' + action + ':' + pid);
      const key = resource + '.' + action;
      if ((options.grants || []).includes(key)) return { role: 'Project Manager' };
      throw new Error('PERMISSION_DENIED:' + key);
    },
    findRecordRowById_(tab, field, id) {
      if (tab === 'Projects' && id === 'PRJ-1') return state.project;
      return null;
    },
    getTableRecords_(tab) { return tab === 'Audit_Logs' ? state.audit : []; },
    updateRecordById_(tab, field, id, patch) {
      state.writes.push({ tab, patch: { ...patch } });
      if (tab === 'Projects') Object.assign(state.project, patch);
    },
    invalidateTableCache_() {},
    getNowTimestamp_() { return 'now'; },
    recalculateProjectProgressEngine_() {
      state.rollups++;
      if (options.manualEditDuringEngine) state.project.Description = 'manual concurrent edit';
      if (options.engineFailure) {
        if (options.externalMethodDuringEngine) state.project.Progress_Method = options.externalMethodDuringEngine;
        throw new Error('engine injected failure');
      }
      return { success: true, projectId: 'PRJ-1' };
    },
    writeAuditLog_() {
      if (options.auditFailure) throw new Error('audit injected failure');
      state.audit.push({ Audit_ID: 'AUD-NEW', Action: 'RECALCULATE_PROGRESS',
        Module_Name: 'WBS_Schedule', Record_ID: 'PRJ-1' });
    },
    deleteRecordsByIds_(tab, field, ids) { state.deletedAuditIds.push(...ids); }
  };
  const endpointStart = code.indexOf('function apiRecalculateWeightedProgress(');
  const endpointEnd = code.indexOf('function apiQuickUpdateGanttActivity(', endpointStart);
  const endpoint = code.slice(endpointStart, endpointEnd);
  vm.runInNewContext(endpoint + '\\nthis.recalculate = apiRecalculateWeightedProgress;', context);
  return { state, context };
}

test('Weighted progress endpoint runtime permission matrix allows only the required grant combinations', () => {
  const schedule = 'Project_Schedule.edit', project = 'Projects.edit', quality = 'Quality_Management.view';
  const base = makeWeightedProgressHarness({ grants: [schedule] });
  assert.equal(base.context.recalculate('PRJ-1', '' ).success, true);
  assert.deepEqual(base.state.permissionChecks, [schedule + ':PRJ-1']);
  assert.equal(base.state.rollups, 1);

  const methodChangeDenied = makeWeightedProgressHarness({ grants: [schedule] });
  assert.throws(() => methodChangeDenied.context.recalculate('PRJ-1', 'Duration-Based Weighting'), /PERMISSION_DENIED:Projects\.edit/);
  assert.equal(methodChangeDenied.state.writes.length, 0);
  assert.equal(methodChangeDenied.state.rollups, 0);

  const methodChangeAllowed = makeWeightedProgressHarness({ grants: [schedule, project] });
  assert.equal(methodChangeAllowed.context.recalculate('PRJ-1', 'Duration-Based Weighting').success, true);
  assert.equal(methodChangeAllowed.state.project.Progress_Method, 'Duration-Based Weighting');
  assert.equal(methodChangeAllowed.state.rollups, 1);

  const qualityDenied = makeWeightedProgressHarness({ grants: [schedule, project] });
  assert.throws(() => qualityDenied.context.recalculate('PRJ-1', 'Accepted Quantity-Based Accomplishment'),
    /PERMISSION_DENIED:Quality_Management\.view/);
  assert.equal(qualityDenied.state.writes.length, 0);
  assert.equal(qualityDenied.state.rollups, 0);

  const qualityAllowed = makeWeightedProgressHarness({ grants: [schedule, project, quality] });
  assert.equal(qualityAllowed.context.recalculate('PRJ-1', 'Accepted Quantity-Based Accomplishment').success, true);
  assert.equal(qualityAllowed.state.rollups, 1);
});

test('Weighted progress endpoint reports applied-but-unaudited state without overwriting an intervening edit', () => {
  const { state, context } = makeWeightedProgressHarness({
    grants: ['Project_Schedule.edit'], auditFailure: true, manualEditDuringEngine: true
  });
  assert.throws(() => context.recalculate('PRJ-1', ''), /audit transaction.*audit injected failure.*automatic progress rollback was refused/i);
  assert.equal(state.rollups, 1);
  assert.equal(state.project.Description, 'manual concurrent edit');
  assert.equal(state.project.Progress_Method, 'Quantity-Based Accomplishment');
});

test('Weighted progress endpoint restores only its method change when engine fails and method is unchanged', () => {
  const { state, context } = makeWeightedProgressHarness({
    grants: ['Project_Schedule.edit', 'Projects.edit'], engineFailure: true
  });
  assert.throws(() => context.recalculate('PRJ-1', 'Duration-Based Weighting'), /engine injected failure/);
  assert.equal(state.project.Progress_Method, 'Quantity-Based Accomplishment');
  assert.deepEqual(state.writes.map(write => write.patch.Progress_Method).filter(Boolean),
    ['Duration-Based Weighting', 'Quantity-Based Accomplishment']);
});

test('Weighted progress endpoint refuses method restoration after an external method change', () => {
  const { state, context } = makeWeightedProgressHarness({
    grants: ['Project_Schedule.edit', 'Projects.edit'], engineFailure: true,
    externalMethodDuringEngine: 'Manually Approved WBS Weights'
  });
  assert.throws(() => context.recalculate('PRJ-1', 'Duration-Based Weighting'),
    /Progress_Method changed outside recalculation; automatic restoration was refused/);
  assert.equal(state.project.Progress_Method, 'Manually Approved WBS Weights');
  assert.deepEqual(state.writes.map(write => write.patch.Progress_Method).filter(Boolean), ['Duration-Based Weighting']);
});
