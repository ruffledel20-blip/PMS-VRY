'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'ExecutionHierarchyProgress.gs'), 'utf8');

function runCalculator(input) {
  const sandbox = {};
  vm.runInNewContext(source + '\nthis.calculate = calculateExecutionHierarchyProgress_;', sandbox);
  return sandbox.calculate(
    input.projectId,
    input.method,
    input.modules,
    input.activities,
    input.tasks,
    input.subTasks,
    {}
  );
}

function fixture() {
  return {
    projectId: 'P-1',
    method: 'Approved Activity Weights',
    modules: [{
      Project_ID: 'P-1', Main_WBS_ID: 'M-1', WBS_Weight: 100,
      Planned_Progress: 0, Actual_Progress: 0, Description: 'preserve module metadata'
    }],
    activities: [{
      Project_ID: 'P-1', Activity_ID: 'A-1', Main_WBS_ID: 'M-1',
      Activity_Weight: 100, Planned_Progress: 25, Actual_Progress: 40,
      Description: 'preserve activity metadata'
    }],
    tasks: [],
    subTasks: []
  };
}

test('hierarchy progress calculator does not mutate caller-owned input rows', () => {
  const input = fixture();
  const before = JSON.parse(JSON.stringify(input));

  runCalculator(input);

  assert.deepEqual(JSON.parse(JSON.stringify(input)), before);
  assert.equal(Object.hasOwn(input.modules[0], '__CalculatedProgress'), false);
  assert.equal(Object.hasOwn(input.activities[0], '__CalculatedProgress'), false);
});

test('hierarchy progress updates contain only the two derived progress fields', () => {
  const result = runCalculator(fixture());
  const updateKeys = updates => JSON.parse(JSON.stringify(updates.map(item => Object.keys(item.updates).sort())));

  assert.deepEqual(updateKeys(result.mainUpdates), [['Actual_Progress', 'Planned_Progress']]);
  assert.deepEqual(updateKeys(result.activityUpdates), [['Actual_Progress', 'Planned_Progress']]);
  assert.deepEqual(updateKeys(result.subActivityUpdates), []);
});

test('hierarchy progress calculation preserves expected Module and Project roll-up values', () => {
  const result = runCalculator(fixture());

  assert.equal(result.projectId, 'P-1');
  assert.equal(result.overallPlanned, 25);
  assert.equal(result.overallActual, 40);
  assert.deepEqual(JSON.parse(JSON.stringify(result.mainUpdates)), [{
    id: 'M-1',
    updates: { Planned_Progress: 25, Actual_Progress: 40 }
  }]);
  assert.deepEqual(JSON.parse(JSON.stringify(result.activityUpdates)), [{
    id: 'A-1',
    updates: { Planned_Progress: 25, Actual_Progress: 40 }
  }]);
});
