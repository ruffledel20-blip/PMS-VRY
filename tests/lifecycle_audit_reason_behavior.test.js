'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8');

function body(name) {
  const start = code.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'function ' + name + ' must exist');
  const open = code.indexOf('{', start);
  let depth = 0, quote = '', escaped = false, line = false, block = false;
  for (let i = open; i < code.length; i++) {
    const c = code[i], n = code[i + 1];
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
    if (c === '}' && --depth === 0) return code.slice(start, i + 1);
  }
  throw new Error('Unterminated function ' + name);
}

function makeHarness(type, archiveFlag) {
  const id = type === 'SUB_ACTIVITY' ? 'SUB-1' : 'TASK-1';
  const tab = type === 'SUB_ACTIVITY' ? 'Sub_Activities' : 'Tasks';
  const idField = type === 'SUB_ACTIVITY' ? 'Sub_Activity_ID' : 'Task_ID';
  const state = {
    record: {
      [idField]: id, Project_ID: 'PRJ-1', Main_WBS_ID: 'MOD-1',
      Activity_ID: 'ACT-1', Sub_Activity_ID: type === 'TASK' ? 'SUB-1' : '',
      Parent_Type: type === 'TASK' ? 'SUB_ACTIVITY' : '',
      Parent_ID: type === 'TASK' ? 'SUB-1' : '',
      Is_Archived: archiveFlag ? 'TRUE' : 'FALSE',
      Updated_By: 'old@example.test', Updated_At: '2026-12-19T00:00:00Z'
    },
    audit: [],
    lockCalls: 0, lookups: [], updates: []
  };
  const ctx = { email: 'actor@example.test', user: { fullName: 'Actor', email: 'actor@example.test' } };
  const sandbox = {
    DB_CONFIG: { TABS: {
      SUB_ACTIVITIES: 'Sub_Activities', TASKS: 'Tasks',
      PROGRESS_UPDATES: 'Progress_Updates', QUALITY_INSPECTIONS: 'Quality_Inspections',
      QUALITY_NCR: 'Quality_NCR', QUALITY_ACCEPTANCE: 'Quality_Acceptance',
      EVM_EARNED_VALUE_EVIDENCE: 'EVM_Earned_Value_Evidence',
      DEPENDENCIES: 'Schedule_Dependencies', AUDIT_LOGS: 'Audit_Logs'
    } },
    LockService: { getScriptLock: () => {
      state.lockCalls++;
      return { hasLock: () => true, waitLock() {}, releaseLock() {} };
    } },
    assertPrivilegedWbsRole_: () => ctx,
    assertExecutionProjectActive_() {},
    findRecordRowById_(tabName, idCol, recordId) {
      state.lookups.push({ tabName, idCol, recordId: String(recordId), tab, idField, id });
      return tabName === tab && idCol === idField && String(recordId) === id ? state.record : null;
    },
    assertRecordProjectOwnership_(record, projectId, label) {
      if (!record || String(record.Project_ID || '') !== String(projectId)) throw new Error(label + ' ownership denied');
    },
    getTableRecords_(tabName) { return tabName === 'Audit_Logs' ? state.audit : []; },
    getOptionalTableRecords_() { return []; },
    isTruthySheetFlag_(value) { return value === true || String(value || '').trim().toUpperCase() === 'TRUE'; },
    changeSetHasUnifiedActionReference_() { return false; },
    isActiveDependencyRecord_() { return false; },
    resolveExecutionParent_(parentType, parentId, projectId) {
      if (parentType === 'ACTIVITY') return { Main_WBS_ID: 'MOD-1', Activity_ID: 'ACT-1' };
      return {
        Parent_Type: 'SUB_ACTIVITY', Parent_ID: 'SUB-1',
        Main_WBS_ID: 'MOD-1', Activity_ID: 'ACT-1', Sub_Activity_ID: 'SUB-1'
      };
    },
    getNowTimestamp_() { return '2026-12-20T00:00:00Z'; },
    updateRecordById_(tabName, idCol, recordId, patch) { state.updates.push({ tabName, idCol, recordId }); Object.assign(state.record, patch); },
    invalidateTableCache_() {},
    writeAuditLog_(userCtx, action, moduleName, recordId, before, after, reason) {
      state.audit.push({
        Action: action, Module_Name: moduleName, Record_ID: recordId,
        User_Email: userCtx.email, Reason_For_Change: reason,
        Previous_Value: before, Updated_Value: after
      });
    },
    recalculateProjectProgressEngine_() { return { success: true }; },
    rollbackExecutionMutationAndRecalculate_() {}
  };
  vm.runInNewContext(body('saveRecordAndAuditUnderLock_') + '\n' +
    body('apiArchiveExecutionRecord') +
    '\nthis.archiveExecution = apiArchiveExecutionRecord;', sandbox);
  return { state, sandbox, type, id };
}

test('Execution lifecycle reason is validated before lock acquisition or mutation', () => {
  const { sandbox, state, type, id } = makeHarness('SUB_ACTIVITY', false);
  for (const reason of [undefined, null, '', '   ', 123, { text: 'not a string' }]) {
    assert.throws(() => sandbox.archiveExecution(type, id, 'PRJ-1', true, reason), /nonblank reason is required/);
  }
  assert.equal(state.lockCalls, 0);
  assert.equal(state.audit.length, 0);
  assert.equal(state.record.Is_Archived, 'FALSE');
});

test('Task and Sub-Task Archive and Restore persist the exact trimmed reason in Audit_Logs', () => {
  const cases = [
    { type: 'SUB_ACTIVITY', archive: true, initiallyArchived: false },
    { type: 'SUB_ACTIVITY', archive: false, initiallyArchived: true },
    { type: 'TASK', archive: true, initiallyArchived: false },
    { type: 'TASK', archive: false, initiallyArchived: true }
  ];
  const suppliedReason = '  Retained historical identity; lifecycle change approved by project controls.  ';
  for (const item of cases) {
    const { sandbox, state, type, id } = makeHarness(item.type, item.initiallyArchived);
    let result;
    try { result = sandbox.archiveExecution(type, id, 'PRJ-1', item.archive, suppliedReason); }
    catch (error) { throw new Error('Lifecycle case ' + JSON.stringify(item) + ' failed: ' + String(error.message || error) + '; lookups=' + JSON.stringify(state.lookups) + '; updates=' + JSON.stringify(state.updates)); }
    assert.equal(result.success, true);
    assert.equal(state.record.Is_Archived, item.archive ? 'TRUE' : 'FALSE');
    assert.equal(state.audit.length, 1);
    assert.equal(state.audit[0].Reason_For_Change,
      'Retained historical identity; lifecycle change approved by project controls.');
    assert.equal(state.audit[0].Action, (item.archive ? 'ARCHIVE_' : 'RESTORE_') + item.type);
    assert.equal(state.audit[0].Record_ID, id);
    assert.equal(state.audit[0].User_Email, 'actor@example.test');
  }
});
