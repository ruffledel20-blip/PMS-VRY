'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const databaseSource = fs.readFileSync(path.join(__dirname, '..', 'Database.gs'), 'utf8');
const hierarchySource = fs.readFileSync(path.join(__dirname, '..', 'ExecutionHierarchyProgress.gs'), 'utf8');

function functionSource(source, name) {
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'Missing function ' + name);
  const open = source.indexOf('{', start);
  let depth = 0, quote = '', escaped = false;
  for (let i = open; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (c === '\\\\') { escaped = true; continue; }
      if (c === quote) quote = '';
      continue;
    }
    if (c === "'" || c === '"' || c.charCodeAt(0) === 96) { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error('Unterminated function ' + name);
}

function makeHarness(progressMethod, options = {}) {
  const state = {
    project: {
      Project_ID: 'P-1', Progress_Method: progressMethod || 'Approved Activity Weights',
      Overall_Planned_Progress: 7, Overall_Actual_Progress: 8,
      Updated_At: 'before', Project_Name: 'Preserve project metadata'
    },
    modules: [{
      Project_ID: 'P-1', Main_WBS_ID: 'M-1', WBS_Weight: 100,
      Planned_Progress: 0, Actual_Progress: 0, Module_Name: 'Preserve module metadata'
    }],
    activities: [{
      Project_ID: 'P-1', Activity_ID: 'A-1', Main_WBS_ID: 'M-1',
      Activity_Weight: 100, Planned_Progress: 40, Actual_Progress: 20,
      Reported_Planned_Progress: '', Reported_Actual_Progress: '',
      Progress_Input_Initialized: false, Activity_Name: 'Preserve activity metadata'
    }],
    tasks: [{
      Project_ID: 'P-1', Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Main_WBS_ID: 'M-1',
      Activity_Weight: 100, Planned_Progress: 50, Actual_Progress: 30,
      Reported_Planned_Progress: '', Reported_Actual_Progress: '',
      Progress_Input_Initialized: false, Task_Name: 'Preserve Task metadata'
    }],
    subTasks: [],
    acceptances: [],
    writes: []
  };

  const headers = ['Reported_Planned_Progress', 'Reported_Actual_Progress', 'Progress_Input_Initialized'];
  const sheet = { getLastColumn: () => headers.length, getRange: () => ({ getValues: () => [headers] }) };
  const spreadsheet = { getSheetByName: name => {
    if (['Activities', 'Sub_Activities', 'Tasks', 'Quality_Acceptance'].includes(name)) return sheet;
    return null;
  }};

  const context = {
    DB_CONFIG: { TABS: {
      PROJECTS: 'Projects', MAIN_WBS: 'Modules', ACTIVITIES: 'Activities',
      SUB_ACTIVITIES: 'Sub_Activities', TASKS: 'Tasks', QUALITY_ACCEPTANCE: 'Quality_Acceptance'
    }},
    LockService: { getScriptLock: () => ({ hasLock: () => true }) },
    getMasterSpreadsheet_: () => spreadsheet,
    findRecordRowById_(tab, field, id) {
      return tab === 'Projects' && field === 'Project_ID' && id === 'P-1' ? state.project : null;
    },
    invalidateTableCache_: () => {},
    getTableRecords_(tab) {
      return ({
        Modules: state.modules,
        Activities: state.activities,
        Sub_Activities: state.tasks,
        Tasks: state.subTasks,
        Quality_Acceptance: state.acceptances
      })[tab] || [];
    },
    isTruthySheetFlag_(value) { return value === true || String(value || '').toUpperCase() === 'TRUE'; },
    getNowTimestamp_: () => '2026-12-20T10:00:00.000Z',
    batchUpdateRecordsById_(tab, idField, updates) {
      state.writes.push({ kind: 'batch', tab, updates: JSON.parse(JSON.stringify(updates)) });
      const rows = ({
        Modules: state.modules, Activities: state.activities,
        Sub_Activities: state.tasks, Tasks: state.subTasks
      })[tab] || [];
      updates.forEach(item => {
        const row = rows.find(candidate => String(candidate[idField]) === String(item.id));
        if (row) Object.assign(row, item.updates);
      });
      if (options.writeThenThrowTab === tab && !options.writeThenThrowUsed) {
        options.writeThenThrowUsed = true;
        if (options.concurrentActivityActual !== undefined && state.activities[0]) {
          state.activities[0].Actual_Progress = options.concurrentActivityActual;
        }
        throw new Error('Injected write-then-throw for ' + tab);
      }
      return updates.length;
    },
    updateRecordById_(tab, idField, id, updates) {
      state.writes.push({ kind: 'single', tab, id, updates: JSON.parse(JSON.stringify(updates)) });
      if (tab === 'Projects' && id === 'P-1') Object.assign(state.project, updates);
    }
  };

  const names = [
    'recalculateProjectProgressEngine_',
    'initializeExecutionProgressInputs_',
    'assertExecutionChildOwnership_',
    'restoreProgressRowsIfUnchanged_'
  ];
  const assembled = names.map(name => functionSource(databaseSource, name)).join('\n') + '\n' +
    functionSource(hierarchySource, 'calculateExecutionHierarchyProgress_') +
    '\nthis.run = recalculateProjectProgressEngine_;';
  vm.runInNewContext(assembled, context);
  return { state, run: context.run };
}

test('progress engine writes only allowlisted initialization, derived and Project aggregate fields', () => {
  const { state, run } = makeHarness();
  const result = run('P-1');

  const writes = state.writes.map(write => ({
    kind: write.kind,
    tab: write.tab,
    fields: write.kind === 'batch'
      ? write.updates.map(item => Object.keys(item.updates).sort())
      : Object.keys(write.updates).sort()
  }));

  assert.deepEqual(JSON.parse(JSON.stringify(writes)), [
    { kind: 'batch', tab: 'Activities', fields: [['Progress_Input_Initialized', 'Reported_Actual_Progress', 'Reported_Planned_Progress']] },
    { kind: 'batch', tab: 'Sub_Activities', fields: [['Progress_Input_Initialized', 'Reported_Actual_Progress', 'Reported_Planned_Progress']] },
    { kind: 'batch', tab: 'Activities', fields: [['Actual_Progress', 'Planned_Progress']] },
    { kind: 'batch', tab: 'Sub_Activities', fields: [['Actual_Progress', 'Planned_Progress']] },
    { kind: 'batch', tab: 'Modules', fields: [['Actual_Progress', 'Planned_Progress']] },
    { kind: 'single', tab: 'Projects', fields: ['Overall_Actual_Progress', 'Overall_Planned_Progress', 'Updated_At'] }
  ]);

  assert.equal(result.overallPlanned, 50);
  assert.equal(result.overallActual, 30);
  assert.equal(state.project.Project_Name, 'Preserve project metadata');
  assert.equal(state.modules[0].Module_Name, 'Preserve module metadata');
  assert.equal(state.activities[0].Activity_Name, 'Preserve activity metadata');
  assert.equal(state.tasks[0].Task_Name, 'Preserve Task metadata');
});

test('progress engine preserves pre-initialized user inputs and does not rewrite their snapshots', () => {
  const { state, run } = makeHarness();
  state.activities[0].Progress_Input_Initialized = true;
  state.activities[0].Reported_Planned_Progress = 35;
  state.activities[0].Reported_Actual_Progress = 15;

  run('P-1');

  const activityInitialization = state.writes.filter(write =>
    write.kind === 'batch' && write.tab === 'Activities' &&
    write.updates.some(item => item.id === 'A-1' && Object.prototype.hasOwnProperty.call(item.updates, 'Progress_Input_Initialized'))
  );
  assert.equal(activityInitialization.length, 0);
  assert.equal(state.activities[0].Reported_Planned_Progress, 35);
  assert.equal(state.activities[0].Reported_Actual_Progress, 15);
  assert.equal(state.activities[0].Activity_Name, 'Preserve activity metadata');
});


test('progress engine limits Sub-Task writes to preserved input initialization under nested Task parents', () => {
  const { state, run } = makeHarness();
  state.subTasks.push({
    Project_ID: 'P-1', Task_ID: 'ST-1', Parent_Type: 'SUB_ACTIVITY', Parent_ID: 'T-1',
    Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Main_WBS_ID: 'M-1',
    Task_Weight: 100, Planned_Progress: 60, Actual_Progress: 35,
    Progress_Input_Initialized: false, SubTask_Name: 'Preserve Sub-Task metadata'
  });

  const result = run('P-1');
  const writes = state.writes.map(write => ({
    kind: write.kind,
    tab: write.tab,
    fields: write.kind === 'batch'
      ? write.updates.map(item => Object.keys(item.updates).sort())
      : Object.keys(write.updates).sort()
  }));

  assert.deepEqual(JSON.parse(JSON.stringify(writes)), [
    { kind: 'batch', tab: 'Activities', fields: [['Progress_Input_Initialized', 'Reported_Actual_Progress', 'Reported_Planned_Progress']] },
    { kind: 'batch', tab: 'Sub_Activities', fields: [['Progress_Input_Initialized', 'Reported_Actual_Progress', 'Reported_Planned_Progress']] },
    { kind: 'batch', tab: 'Tasks', fields: [['Progress_Input_Initialized', 'Reported_Actual_Progress', 'Reported_Planned_Progress']] },
    { kind: 'batch', tab: 'Activities', fields: [['Actual_Progress', 'Planned_Progress']] },
    { kind: 'batch', tab: 'Sub_Activities', fields: [['Actual_Progress', 'Planned_Progress']] },
    { kind: 'batch', tab: 'Modules', fields: [['Actual_Progress', 'Planned_Progress']] },
    { kind: 'single', tab: 'Projects', fields: ['Overall_Actual_Progress', 'Overall_Planned_Progress', 'Updated_At'] }
  ]);

  assert.equal(result.overallPlanned, 60);
  assert.equal(result.overallActual, 35);
  assert.equal(state.subTasks[0].Reported_Planned_Progress, 60);
  assert.equal(state.subTasks[0].Reported_Actual_Progress, 35);
  assert.equal(state.subTasks[0].SubTask_Name, 'Preserve Sub-Task metadata');
});



test('progress engine restores exact derived and initialized fields after a write-then-throw', () => {
  const { state, run } = makeHarness('Approved Activity Weights', { writeThenThrowTab: 'Modules' });
  const before = {
    project: JSON.parse(JSON.stringify(state.project)),
    modules: JSON.parse(JSON.stringify(state.modules)),
    activities: JSON.parse(JSON.stringify(state.activities)),
    tasks: JSON.parse(JSON.stringify(state.tasks))
  };

  assert.throws(() => run('P-1'), /Injected write-then-throw for Modules/);

  assert.deepEqual(JSON.parse(JSON.stringify(state.project)), before.project);
  assert.deepEqual(JSON.parse(JSON.stringify(state.modules)), before.modules);
  const persistedRows = rows => JSON.parse(JSON.stringify(rows)).map(row => {
    delete row.__Effective_Main_WBS_ID;
    return row;
  });
  assert.deepEqual(persistedRows(state.activities), before.activities);
  assert.deepEqual(persistedRows(state.tasks), before.tasks);
  assert.equal(state.writes.some(write => write.tab === 'Modules'), true, 'the injected Module write was attempted');
});


test('progress engine refuses to overwrite a concurrent derived-field change during rollback', () => {
  const { state, run } = makeHarness('Approved Activity Weights', {
    writeThenThrowTab: 'Modules', concurrentActivityActual: 99
  });
  const beforeModule = JSON.parse(JSON.stringify(state.modules));
  const beforeTask = JSON.parse(JSON.stringify(state.tasks));

  assert.throws(() => run('P-1'), /rollback was incomplete.*changed outside the recalculation/s);
  assert.equal(state.activities[0].Actual_Progress, 99, 'concurrent Activity change is preserved rather than overwritten');
  assert.deepEqual(JSON.parse(JSON.stringify(state.modules)), beforeModule, 'uncontested Module write is restored');
  assert.deepEqual(JSON.parse(JSON.stringify(state.tasks)), beforeTask, 'uncontested Task writes are restored');
});

test('Quantity-Based Accomplishment derives actual progress from quantities and weights parent roll-ups by target quantity', () => {
  const { state, run } = makeHarness('Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.activities.push({
    Project_ID: 'P-1', Activity_ID: 'A-2', Main_WBS_ID: 'M-1',
    Target_Quantity: 300, Actual_Quantity: 150,
    Planned_Progress: 80, Actual_Progress: 0,
    Progress_Input_Initialized: false, Activity_Name: 'Preserve second Activity metadata'
  });
  state.tasks[0].Target_Quantity = 100;
  state.tasks[0].Actual_Quantity = 40;

  const result = run('P-1');

  assert.equal(result.overallPlanned, 72.5);
  assert.equal(result.overallActual, 47.5);
  assert.equal(state.activities.find(row => row.Activity_ID === 'A-1').Actual_Progress, 40);
  assert.equal(state.activities.find(row => row.Activity_ID === 'A-2').Actual_Progress, 50);
  assert.equal(state.modules[0].Actual_Progress, 47.5);
  assert.equal(state.project.Overall_Actual_Progress, 47.5);
  assert.equal(state.activities.find(row => row.Activity_ID === 'A-2').Activity_Name, 'Preserve second Activity metadata');
});

test('Manually Approved WBS Weights enforces 100 percent sibling allocations through the hierarchy', () => {
  const { state, run } = makeHarness('Manually Approved WBS Weights');
  state.activities[0].Activity_Weight = 60;
  state.activities.push({
    Project_ID: 'P-1', Activity_ID: 'A-2', Main_WBS_ID: 'M-1',
    Activity_Weight: 40, Planned_Progress: 80, Actual_Progress: 60,
    Progress_Input_Initialized: false, Activity_Name: 'Preserve weighted Activity metadata'
  });

  const result = run('P-1');

  assert.equal(result.overallPlanned, 62);
  assert.equal(result.overallActual, 42);
  assert.equal(state.modules[0].Planned_Progress, 62);
  assert.equal(state.modules[0].Actual_Progress, 42);
  assert.equal(state.project.Overall_Planned_Progress, 62);
  assert.equal(state.project.Overall_Actual_Progress, 42);
  assert.equal(state.activities.find(row => row.Activity_ID === 'A-2').Activity_Name, 'Preserve weighted Activity metadata');
});


test('Accepted Quantity-Based Accomplishment uses only accepted leaf quality quantities for actual progress', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.acceptances.push(
    {
      Project_ID: 'P-1', Acceptance_ID: 'QA-1', Status: 'Accepted',
      Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Accepted_Quantity: 25
    },
    {
      Project_ID: 'P-1', Acceptance_ID: 'QA-2', Status: 'Pending',
      Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Accepted_Quantity: 50
    }
  );

  const result = run('P-1');

  assert.equal(result.overallActual, 25);
  assert.equal(state.tasks[0].Actual_Progress, 25);
  assert.equal(state.activities[0].Actual_Progress, 25);
  assert.equal(state.modules[0].Actual_Progress, 25);
  assert.equal(state.project.Overall_Actual_Progress, 25);
  assert.equal(state.acceptances.length, 2, 'acceptance source records remain unchanged');
});



test('Accepted Quantity-Based Accomplishment scopes accepted evidence to the requested Project', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.acceptances.push(
    {
      Project_ID: 'P-1', Acceptance_ID: 'QA-LOCAL', Status: 'Accepted',
      Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Accepted_Quantity: 25
    },
    {
      Project_ID: 'P-OTHER', Acceptance_ID: 'QA-OTHER', Status: 'Accepted',
      Sub_Activity_ID: 'MISSING-FOREIGN-NODE', Activity_ID: 'MISSING-FOREIGN-ACTIVITY',
      Accepted_Quantity: 900
    }
  );

  const result = run('P-1');

  assert.equal(result.overallActual, 25, 'only accepted quantity owned by the requested Project contributes');
  assert.equal(state.tasks[0].Actual_Progress, 25);
  assert.equal(state.project.Overall_Actual_Progress, 25);
  assert.equal(state.acceptances.length, 2, 'records belonging to other Projects remain untouched');
  assert.equal(state.acceptances[1].Accepted_Quantity, 900);
});


test('Accepted Quantity-Based Accomplishment rejects multiple child execution references before progress writes', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.subTasks.push({
    Project_ID: 'P-1', Task_ID: 'ST-1', Parent_Type: 'SUB_ACTIVITY', Parent_ID: 'T-1',
    Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Main_WBS_ID: 'M-1',
    Target_Quantity: 20, Planned_Progress: 0, Actual_Progress: 0
  });
  state.acceptances.push({
    Project_ID: 'P-1', Acceptance_ID: 'QA-AMBIGUOUS', Status: 'Accepted',
    Sub_Activity_ID: 'T-1', Task_ID: 'ST-1', Activity_ID: 'A-1',
    Execution_Node_Type: 'SUB_ACTIVITY', Execution_Node_ID: 'T-1', Accepted_Quantity: 10
  });

  assert.throws(() => run('P-1'), /has ambiguous execution-node references/);
  assert.equal(state.writes.length, 0, 'ambiguous execution-node references are rejected before progress writes');
  assert.equal(state.acceptances.length, 1, 'source acceptance row remains unchanged');
});

test('Duration-Based Weighting uses baseline duration for hierarchy roll-ups', () => {
  const { state, run } = makeHarness('Duration-Based Weighting');
  state.modules[0].Baseline_Duration = 10;
  state.activities[0].Baseline_Duration = 1;
  state.tasks[0].Baseline_Duration = 1;
  state.tasks[0].Planned_Progress = 50;
  state.tasks[0].Actual_Progress = 30;
  state.activities.push({
    Project_ID: 'P-1', Activity_ID: 'A-2', Main_WBS_ID: 'M-1',
    Baseline_Duration: 3, Planned_Progress: 80, Actual_Progress: 80,
    Progress_Input_Initialized: false, Activity_Name: 'Preserve duration-weighted metadata'
  });

  const result = run('P-1');

  assert.equal(result.overallPlanned, 72.5);
  assert.equal(result.overallActual, 67.5);
  assert.equal(state.modules[0].Planned_Progress, 72.5);
  assert.equal(state.modules[0].Actual_Progress, 67.5);
  assert.equal(state.project.Overall_Actual_Progress, 67.5);
  assert.equal(state.activities.find(row => row.Activity_ID === 'A-2').Activity_Name, 'Preserve duration-weighted metadata');
});


test('Accepted Quantity-Based Accomplishment rejects non-positive accepted quantities before progress writes', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.acceptances.push({
    Project_ID: 'P-1', Acceptance_ID: 'QA-BAD', Status: 'Accepted',
    Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Accepted_Quantity: 0
  });

  assert.throws(() => run('P-1'), /must be finite and positive/);
  assert.equal(state.writes.length, 0, 'invalid accepted quantity is rejected before any progress write');
});

test('Accepted Quantity-Based Accomplishment rejects duplicate accepted Acceptance_ID values before progress writes', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.acceptances.push(
    {
      Project_ID: 'P-1', Acceptance_ID: 'QA-DUP', Status: 'Accepted',
      Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Accepted_Quantity: 10
    },
    {
      Project_ID: 'P-1', Acceptance_ID: 'QA-DUP', Status: 'Accepted',
      Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Accepted_Quantity: 15
    }
  );

  assert.throws(() => run('P-1'), /missing or duplicate Acceptance_ID values/);
  assert.equal(state.writes.length, 0, 'duplicate acceptance identity is rejected before any progress write');
  assert.equal(state.acceptances.length, 2, 'source acceptance records remain unchanged');
});

test('Accepted Quantity-Based Accomplishment rejects inconsistent Activity ancestry before progress writes', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.acceptances.push({
    Project_ID: 'P-1', Acceptance_ID: 'QA-ANCESTRY', Status: 'Accepted',
    Sub_Activity_ID: 'T-1', Activity_ID: 'A-OTHER', Accepted_Quantity: 10
  });

  assert.throws(() => run('P-1'), /has inconsistent Activity ancestry/);
  assert.equal(state.writes.length, 0, 'inconsistent ancestry is rejected before any progress write');
  assert.equal(state.acceptances.length, 1, 'source acceptance record remains unchanged');
});

test('Accepted Quantity-Based Accomplishment rejects acceptance against a non-leaf Task before progress writes', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.subTasks.push({
    Project_ID: 'P-1', Task_ID: 'ST-1', Parent_Type: 'SUB_ACTIVITY', Parent_ID: 'T-1',
    Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Main_WBS_ID: 'M-1',
    Target_Quantity: 20, Planned_Progress: 0, Actual_Progress: 0
  });
  state.acceptances.push({
    Project_ID: 'P-1', Acceptance_ID: 'QA-NONLEAF', Status: 'Accepted',
    Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Accepted_Quantity: 10
  });

  assert.throws(() => run('P-1'), /targets a non-leaf Task with active Sub-Tasks/);
  assert.equal(state.writes.length, 0, 'non-leaf acceptance target is rejected before any progress write');
  assert.equal(state.acceptances.length, 1, 'source acceptance record remains unchanged');
});

test('Accepted Quantity-Based Accomplishment rejects missing accepted Acceptance_ID before progress writes', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.acceptances.push({
    Project_ID: 'P-1', Acceptance_ID: '', Status: 'Accepted',
    Sub_Activity_ID: 'T-1', Activity_ID: 'A-1', Accepted_Quantity: 10
  });

  assert.throws(() => run('P-1'), /missing or duplicate Acceptance_ID values/);
  assert.equal(state.writes.length, 0, 'missing acceptance identity is rejected before any progress write');
  assert.equal(state.acceptances.length, 1, 'source acceptance record remains unchanged');
});

test('Accepted Quantity-Based Accomplishment rejects mismatched Execution_Node_Type before progress writes', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.acceptances.push({
    Project_ID: 'P-1', Acceptance_ID: 'QA-NODE-TYPE', Status: 'Accepted',
    Sub_Activity_ID: 'T-1', Activity_ID: 'A-1',
    Execution_Node_Type: 'TASK', Execution_Node_ID: 'T-1', Accepted_Quantity: 10
  });

  assert.throws(() => run('P-1'), /has inconsistent Execution_Node_Type/);
  assert.equal(state.writes.length, 0, 'node type mismatch is rejected before any progress write');
  assert.equal(state.acceptances.length, 1, 'source acceptance record remains unchanged');
});

test('Accepted Quantity-Based Accomplishment rejects mismatched Execution_Node_ID before progress writes', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.acceptances.push({
    Project_ID: 'P-1', Acceptance_ID: 'QA-NODE-ID', Status: 'Accepted',
    Sub_Activity_ID: 'T-1', Activity_ID: 'A-1',
    Execution_Node_Type: 'SUB_ACTIVITY', Execution_Node_ID: 'OTHER-TASK', Accepted_Quantity: 10
  });

  assert.throws(() => run('P-1'), /has inconsistent Execution_Node_ID/);
  assert.equal(state.writes.length, 0, 'node ID mismatch is rejected before any progress write');
  assert.equal(state.acceptances.length, 1, 'source acceptance record remains unchanged');
});

test('Accepted Quantity-Based Accomplishment rejects acceptance against a non-leaf Activity before progress writes', () => {
  const { state, run } = makeHarness('Accepted Quantity-Based Accomplishment');
  state.modules[0].Target_Quantity = 400;
  state.activities[0].Target_Quantity = 100;
  state.tasks[0].Target_Quantity = 100;
  state.acceptances.push({
    Project_ID: 'P-1', Acceptance_ID: 'QA-NONLEAF-ACTIVITY', Status: 'Accepted',
    Activity_ID: 'A-1', Accepted_Quantity: 10
  });

  assert.throws(() => run('P-1'), /targets a non-leaf Activity with active child work/);
  assert.equal(state.writes.length, 0, 'non-leaf Activity acceptance is rejected before any progress write');
  assert.equal(state.acceptances.length, 1, 'source acceptance record remains unchanged');
});
