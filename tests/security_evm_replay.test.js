'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const security = fs.readFileSync(path.join(__dirname, '..', 'Security.gs'), 'utf8');
const start = security.indexOf('const PMS_IDEMPOTENCY_REPLAY_POLICIES_ =');
const end = security.indexOf('\n});', start);
const registry = security.slice(start, end);
const baseline = {
  Cost_Baseline_ID: 'CB-1', Project_ID: 'PRJ-1', Baseline_Revision: 1,
  Status: 'Approved', Currency_Code: 'PHP', Time_Phased_Periods_JSON:
    JSON.stringify([{ controlPeriod: '2026-01', startDate: '2026-01-01', endDate: '2026-01-31', plannedValue: 100 }])
};

test('seven EVM mutation endpoints have source-specific replay policies', () => {
  const endpoints = [
    'apiCreateEvmCostBaseline', 'apiApproveEvmCostBaseline',
    'apiCreateEvmEarnedValueEvidence', 'apiReviewEvmEarnedValueEvidence',
    'apiCreateEvmActualCost', 'apiReviewEvmActualCost',
    'apiSubmitEvmPeriodControl'
  ];
  for (const endpoint of endpoints) {
    assert.match(registry, new RegExp(endpoint + ': Object\\.freeze'));
  }
  assert.equal((registry.match(/status: 'APPROVED'/g) || []).length, 28);
});

test('period-control approval and EVM calculation remain fail-closed', () => {
  assert.doesNotMatch(registry, /apiApproveEvmPeriodControl: Object\\.freeze/);
  assert.doesNotMatch(registry, /apiCalculateEvmPeriod: Object\\.freeze/);
});

test('EVM replay helper requires exact response records, current Project permission and same actor', () => {
  const start = security.indexOf('function authorizeEvmReplay_(');
  assert.ok(start >= 0);
  const body = security.slice(start, security.indexOf('\nconst PMS_IDEMPOTENCY_REPLAY_POLICIES_', start));
  for (const required of [
    'evmRequireProject_(projectId',
    'evmRequireActor_(auth.context)',
    'sameRecord(response.item, record)',
    'evmGetLatestApprovedBaseline_(projectId)',
    'evmAssertPeriodOpenForReview_',
    'evmValidateEvidenceReferences_',
    'evmValidateQualityAcceptance_',
    'evmApprovedDocuments_',
    "record[reviewSpec.actorField]"
  ]) assert.ok(body.includes(required), 'missing EVM replay control: ' + required);
});

const vm = require('node:vm');

function loadEvmReplaySandbox(record, latestBaseline, tabRows) {
  const tabs = {
    EVM_COST_BASELINES: 'EVM_Cost_Baselines',
    EVM_EARNED_VALUE_EVIDENCE: 'EVM_Earned_Value_Evidence',
    EVM_ACTUAL_COSTS: 'EVM_Actual_Costs',
    EVM_PERIOD_CONTROLS: 'EVM_Period_Controls'
  };
  const rows = Object.assign({
    EVM_Cost_Baselines: [latestBaseline],
    EVM_Earned_Value_Evidence: [],
    EVM_Actual_Costs: [],
    EVM_Period_Controls: [],
    Financial_Monitoring: []
  }, tabRows || {});
  const sandbox = {
    DB_CONFIG: { TABS: tabs },
    evmRequireProject_(projectId, action) {
      assert.equal(projectId, 'PRJ-1');
      sandbox.lastAction = action;
      return { projectId, context: { email: 'approver@example.test' } };
    },
    evmRequireActor_(ctx) { return String(ctx.email).toLowerCase(); },
    evmFindOwnedRecord_(tab, idField, id) {
      const found = (rows[tab] || []).find(row => String(row[idField]) === String(id));
      if (!found) throw new Error('missing EVM record');
      return found;
    },
    evmGetLatestApprovedBaseline_() { return latestBaseline; },
    evmAssertBaselineIntegrity_() { return true; },
    evmAssertApprovedCostChangeRequest_() { return true; },
    evmAssertPeriodOpenForReview_() { return true; },
    evmValidateEvidenceReferences_() { return true; },
    evmValidateQualityAcceptance_() { return { Status: 'Accepted' }; },
    evmApprovedDocuments_(projectId, ids) { return ids; },
    evmDate_(value) { return String(value); },
    evmCanonicalJson_(value) {
      if (value === null || typeof value !== 'object') return JSON.stringify(value);
      if (Array.isArray(value)) return '[' + value.map(sandbox.evmCanonicalJson_).join(',') + ']';
      return '{' + Object.keys(value).filter(key => typeof value[key] !== 'undefined').sort()
        .map(key => JSON.stringify(key) + ':' + sandbox.evmCanonicalJson_(value[key])).join(',') + '}';
    },
    getTableRecords_(tab) { return rows[tab] || []; },
    resolvePhase11TabName_() { return 'Financial_Monitoring'; },
    lastAction: ''
  };
  const helperStart = security.indexOf('function authorizeEvmReplay_(');
  const helperEnd = security.indexOf('\nconst PMS_IDEMPOTENCY_REPLAY_POLICIES_', helperStart);
  vm.runInNewContext(security.slice(helperStart, helperEnd) +
    '\nthis.authorize = authorizeEvmReplay_;', sandbox);
  return { sandbox, rows };
}

test('EVM baseline create replay dynamically rejects stale responses and creator mismatch', () => {
  const prior = {
    Cost_Baseline_ID: 'CB-1', Project_ID: 'PRJ-1', Baseline_Revision: 1,
    Status: 'Approved', Currency_Code: 'PHP'
  };
  const draft = {
    Cost_Baseline_ID: 'CB-2', Project_ID: 'PRJ-1', Baseline_Revision: 2,
    Supersedes_Cost_Baseline_ID: 'CB-1', Source_Change_Request_ID: '',
    Status: 'Draft', Created_By: 'approver@example.test', Definition_Hash: 'hash'
  };
  const { sandbox } = loadEvmReplaySandbox(draft, prior, { EVM_Cost_Baselines: [draft, prior] });
  assert.equal(sandbox.authorize('apiCreateEvmCostBaseline', ['PRJ-1'], {}, JSON.stringify({
    success: true, item: draft
  })), true);
  assert.equal(sandbox.lastAction, 'create');
  assert.equal(sandbox.authorize('apiCreateEvmCostBaseline', ['PRJ-1'], {}, JSON.stringify({
    success: true, item: { ...draft, Budget_At_Completion: 999 }
  })), false);
  assert.equal(sandbox.authorize('apiCreateEvmCostBaseline', ['PRJ-1'], {}, JSON.stringify({
    success: true, item: { ...draft, Created_By: 'another@example.test' }
  })), false);
});

test('EVM evidence replay dynamically requires current baseline, exact source row and independent reviewer', () => {
  const evidence = {
    EV_Evidence_ID: 'EV-1', Project_ID: 'PRJ-1', Cost_Baseline_ID: 'CB-1',
    Baseline_Revision: 1, Control_Period: '2026-01', Evidence_Date: '2026-01-15',
    Measurement_Method: 'Physical', Evidence_Document_IDs_JSON: '["DOC-1"]',
    Approval_Status: 'Submitted', Submitted_By: 'approver@example.test',
    Activity_ID: 'ACT-1', Source_Acceptance_ID: ''
  };
  const { sandbox, rows } = loadEvmReplaySandbox(evidence, baseline,
    { EVM_Earned_Value_Evidence: [evidence] });
  assert.equal(sandbox.authorize('apiCreateEvmEarnedValueEvidence', ['PRJ-1'], {}, JSON.stringify({
    success: true, item: evidence
  })), true);
  assert.equal(sandbox.lastAction, 'create');
  const reviewed = { ...evidence, Approval_Status: 'Approved',
    Submitted_By: 'submitter@example.test', Approved_By: 'approver@example.test' };
  rows.EVM_Earned_Value_Evidence = [reviewed];
  assert.equal(sandbox.authorize('apiReviewEvmEarnedValueEvidence',
    ['PRJ-1', 'EV-1', 'Approved'], {}, JSON.stringify({
      success: true, id: 'EV-1', status: 'Approved'
    })), true);
  rows.EVM_Earned_Value_Evidence = [{ ...reviewed, Submitted_By: 'approver@example.test' }];
  assert.equal(sandbox.authorize('apiReviewEvmEarnedValueEvidence',
    ['PRJ-1', 'EV-1', 'Approved'], {}, JSON.stringify({
      success: true, id: 'EV-1', status: 'Approved'
    })), false);
});

test('baseline approval replay dynamically enforces current approved revision and independent approver', () => {
  const approved = { ...baseline, Approved_By: 'approver@example.test',
    Created_By: 'creator@example.test', Definition_Hash: 'hash' };
  const { sandbox } = loadEvmReplaySandbox(approved, approved,
    { EVM_Cost_Baselines: [approved] });
  assert.equal(sandbox.authorize('apiApproveEvmCostBaseline',
    ['PRJ-1', 'CB-1'], {}, JSON.stringify({
      success: true, id: 'CB-1', status: 'Approved'
    })), true);
  assert.equal(sandbox.lastAction, 'approve');
  const selfApproved = { ...approved, Created_By: 'approver@example.test' };
  const selfSandbox = loadEvmReplaySandbox(selfApproved, selfApproved,
    { EVM_Cost_Baselines: [selfApproved] }).sandbox;
  assert.equal(selfSandbox.authorize('apiApproveEvmCostBaseline',
    ['PRJ-1', 'CB-1'], {}, JSON.stringify({
      success: true, id: 'CB-1', status: 'Approved'
    })), false);
});

test('Actual Cost create and review replay dynamically recheck linked source and independent approval', () => {
  const actual = {
    Actual_Cost_ID: 'AC-1', Project_ID: 'PRJ-1', Cost_Baseline_ID: 'CB-1',
    Baseline_Revision: 1, Control_Period: '2026-01', Cost_Date: '2026-01-15',
    Cost_Category: 'Materials', Source_Financial_ID: 'FIN-1',
    Evidence_Document_IDs_JSON: '["DOC-1"]', Approval_Status: 'Submitted',
    Submitted_By: 'approver@example.test'
  };
  const finance = [{ Financial_ID: 'FIN-1', Project_ID: 'PRJ-1', Cost_Category: 'Materials' }];
  const create = loadEvmReplaySandbox(actual, baseline, {
    EVM_Actual_Costs: [actual], Financial_Monitoring: finance
  });
  assert.equal(create.sandbox.authorize('apiCreateEvmActualCost',
    ['PRJ-1'], {}, JSON.stringify({ success: true, item: actual })), true);
  const reviewed = { ...actual, Approval_Status: 'Approved',
    Submitted_By: 'submitter@example.test', Approved_By: 'approver@example.test' };
  const review = loadEvmReplaySandbox(reviewed, baseline, {
    EVM_Actual_Costs: [reviewed], Financial_Monitoring: finance
  });
  assert.equal(review.sandbox.authorize('apiReviewEvmActualCost',
    ['PRJ-1', 'AC-1', 'Approved'], {}, JSON.stringify({
      success: true, id: 'AC-1', status: 'Approved'
    })), true);
  review.rows.Financial_Monitoring = [
    { Financial_ID: 'FIN-1', Project_ID: 'PRJ-1', Cost_Category: 'Services' }
  ];
  assert.equal(review.sandbox.authorize('apiReviewEvmActualCost',
    ['PRJ-1', 'AC-1', 'Approved'], {}, JSON.stringify({
      success: true, id: 'AC-1', status: 'Approved'
    })), false);
});

test('period-control submission replay dynamically rechecks current baseline dates and exact record', () => {
  const control = {
    EVM_Control_ID: 'PC-1', Project_ID: 'PRJ-1', Cost_Baseline_ID: 'CB-1',
    Baseline_Revision: 1, Control_Period: '2026-01',
    Period_Start: '2026-01-01', Period_End: '2026-01-31',
    As_Of_Date: '2026-01-31', Currency_Code: 'PHP',
    Evidence_Document_IDs_JSON: '[]', Status: 'Submitted',
    Submitted_By: 'approver@example.test'
  };
  const { sandbox } = loadEvmReplaySandbox(control, baseline,
    { EVM_Period_Controls: [control] });
  assert.equal(sandbox.authorize('apiSubmitEvmPeriodControl',
    ['PRJ-1'], {}, JSON.stringify({ success: true, item: control })), true);
  assert.equal(sandbox.authorize('apiSubmitEvmPeriodControl',
    ['PRJ-1'], {}, JSON.stringify({
      success: true, item: { ...control, Period_End: '2026-02-28' }
    })), false);
});

test('authorization crosswalk CSV retains its declared 14-column structure', () => {
  const crosswalk = fs.readFileSync(path.join(__dirname, '..', 'docs', 'modernization',
    'RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv'), 'utf8');
  const parseLine = line => {
    const fields = [];
    let value = '', quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quoted) {
        if (ch === '"' && line[i + 1] === '"') { value += '"'; i++; }
        else if (ch === '"') quoted = false;
        else value += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ',') { fields.push(value); value = ''; }
      else value += ch;
    }
    fields.push(value);
    assert.equal(quoted, false, 'CSV quoted field must be closed');
    return fields;
  };
  const rows = crosswalk.trimEnd().split('\n').map(parseLine);
  const width = rows[0].length;
  assert.equal(width, 14);
  for (let i = 1; i < rows.length; i++) {
    assert.equal(rows[i].length, width, 'crosswalk row ' + (i + 1) + ' must have 14 columns');
  }
});

test('revised baseline approval replay rechecks the exact prior approved revision and change request', () => {
  const previous = { ...baseline };
  const revised = { ...baseline, Cost_Baseline_ID: 'CB-2', Baseline_Revision: 2,
    Supersedes_Cost_Baseline_ID: 'CB-1', Source_Change_Request_ID: 'CR-1',
    Approved_By: 'approver@example.test', Created_By: 'creator@example.test' };
  const valid = loadEvmReplaySandbox(revised, revised, {
    EVM_Cost_Baselines: [revised, previous]
  }).sandbox;
  assert.equal(valid.authorize('apiApproveEvmCostBaseline',
    ['PRJ-1', 'CB-2'], {}, JSON.stringify({
      success: true, id: 'CB-2', status: 'Approved'
    })), true);
  const invalid = { ...revised, Supersedes_Cost_Baseline_ID: 'CB-OLD' };
  const invalidSandbox = loadEvmReplaySandbox(invalid, invalid, {
    EVM_Cost_Baselines: [invalid, previous]
  }).sandbox;
  assert.equal(invalidSandbox.authorize('apiApproveEvmCostBaseline',
    ['PRJ-1', 'CB-2'], {}, JSON.stringify({
      success: true, id: 'CB-2', status: 'Approved'
    })), false);
});
