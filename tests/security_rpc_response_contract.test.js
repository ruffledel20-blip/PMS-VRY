'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const security = fs.readFileSync(path.join(__dirname, '..', 'Security.gs'), 'utf8');

function functionBody(name) {
  const start = security.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'function ' + name + ' must exist');
  const open = security.indexOf('{', start);
  let depth = 0;
  let quote = '';
  let escaped = false;
  let lineComment = false;
  let blockComment = false;
  for (let i = open; i < security.length; i++) {
    const c = security[i];
    const next = security[i + 1];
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
      if (depth === 0) return security.slice(start, i + 1);
    }
  }
  throw new Error('Unterminated function ' + name);
}

const schemaStart = security.indexOf('const API_V2_RESPONSE_SCHEMAS_ = Object.freeze({');
const schemaEnd = security.indexOf('\n});', schemaStart);
assert.ok(schemaStart >= 0 && schemaEnd > schemaStart, 'response schema registry must exist');
const schemaSource = security.slice(schemaStart, schemaEnd + 4)
  .replace('const API_V2_RESPONSE_SCHEMAS_', 'var API_V2_RESPONSE_SCHEMAS_');
const sandbox = {};
vm.runInNewContext(
  schemaSource + '\n' + functionBody('validateApiV2Response_') +
  '\nthis.schemas = API_V2_RESPONSE_SCHEMAS_; this.validate = validateApiV2Response_;',
  sandbox
);

const endpoints = [
  'apiAdminResetPassword',
  'apiReconcileChangeSetJournal',
  'apiExportUnifiedPmoDigest',
  'apiDeleteFinancialItem',
  'apiDeleteProcurementItem',
  'apiDeleteProjectControlRecord',
  'apiDeleteTeamWorkloadAssignment',
  'apiDeleteWeeklyReport',
  'apiLoginWithGoogleCredential'
];

test('every private allowlisted RPC endpoint has an explicit response schema', () => {
  const match = security.match(/var PMS_API_ALLOWLIST_ = (\[[\s\S]*?\]);/);
  assert.ok(match, 'private API allowlist must exist');
  const allowlist = JSON.parse(match[1]);
  assert.equal(allowlist.length, 108);
  assert.equal(new Set(allowlist).size, 108);
  const missing = allowlist.filter(endpoint => !Object.prototype.hasOwnProperty.call(sandbox.schemas, endpoint));
  assert.deepEqual(missing, []);
  assert.equal(Object.keys(sandbox.schemas).length, 109); // 108 private endpoints + public deck reader.
});

test('the nine previously missing endpoints have endpoint-specific response contracts', () => {
  for (const endpoint of endpoints) {
    assert.ok(Object.prototype.hasOwnProperty.call(sandbox.schemas, endpoint), endpoint + ' schema missing');
  }
});

test('valid success payloads pass all nine newly covered response contracts', () => {
  const success = {
    apiAdminResetPassword: { success: true },
    apiReconcileChangeSetJournal: {
      success: true, reconciled: true, idempotent: false, changeSetId: 'CS-1', status: 'Committed'
    },
    apiExportUnifiedPmoDigest: { success: true, digestText: 'Digest', counts: { total: 1 } },
    apiDeleteFinancialItem: { success: true },
    apiDeleteProcurementItem: { success: true },
    apiDeleteProjectControlRecord: { success: true },
    apiDeleteTeamWorkloadAssignment: { success: true },
    apiDeleteWeeklyReport: { success: true },
    apiLoginWithGoogleCredential: {
      success: true, token: 'session-token', expiresAt: '2026-12-19T10:00:00.000Z',
      user: { fullName: 'Test User', role: 'Project Manager', isAdmin: false }
    }
  };
  for (const endpoint of endpoints) assert.equal(sandbox.validate(endpoint, success[endpoint]), true, endpoint);
});

test('Change Set reconciliation response types are enforced', () => {
  assert.throws(() => sandbox.validate('apiReconcileChangeSetJournal', {
    success: true, reconciled: true, idempotent: 'false', changeSetId: 'CS-1', status: 'Committed'
  }), /Invalid response field idempotent/);
  assert.throws(() => sandbox.validate('apiReconcileChangeSetJournal', {
    success: true, reconciled: true, idempotent: false, changeSetId: '', status: 'Committed'
  }), /Missing response field changeSetId/);
});

test('Unified PMO Digest export requires text and an object count summary', () => {
  assert.throws(() => sandbox.validate('apiExportUnifiedPmoDigest', {
    success: true, digestText: 'Digest', counts: []
  }), /Invalid response field counts/);
  assert.throws(() => sandbox.validate('apiExportUnifiedPmoDigest', {
    success: true, counts: {}
  }), /Missing response field digestText/);
});

test('Google login validates success payload and preserves controlled legacy failure envelopes', () => {
  assert.equal(sandbox.validate('apiLoginWithGoogleCredential', {
    success: false, error: 'Google sign-in is not configured.'
  }), true);
  assert.throws(() => sandbox.validate('apiLoginWithGoogleCredential', {
    success: false, error: { message: 'failure' }
  }), /Malformed legacy failure payload/);
  assert.throws(() => sandbox.validate('apiLoginWithGoogleCredential', {
    success: true, token: 'session-token', expiresAt: '2026-12-19T10:00:00.000Z',
    user: { fullName: 'Test User', role: 'Project Manager', isAdmin: 'false' }
  }), /Invalid response field user.isAdmin/);
  assert.throws(() => sandbox.validate('apiLoginWithGoogleCredential', {
    success: true, expiresAt: '2026-12-19T10:00:00.000Z',
    user: { fullName: 'Test User', role: 'Project Manager', isAdmin: false }
  }), /Missing response field token/);
});

test('simple delete and password-reset endpoints reject non-success response objects', () => {
  for (const endpoint of [
    'apiAdminResetPassword', 'apiDeleteFinancialItem', 'apiDeleteProcurementItem',
    'apiDeleteProjectControlRecord', 'apiDeleteTeamWorkloadAssignment', 'apiDeleteWeeklyReport'
  ]) {
    assert.throws(() => sandbox.validate(endpoint, { success: false }), /Malformed success payload/);
  }
});
