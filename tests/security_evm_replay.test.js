'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const security = fs.readFileSync(path.join(__dirname, '..', 'Security.gs'), 'utf8');
const start = security.indexOf('const PMS_IDEMPOTENCY_REPLAY_POLICIES_ =');
const end = security.indexOf('\n});', start);
const registry = security.slice(start, end);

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
