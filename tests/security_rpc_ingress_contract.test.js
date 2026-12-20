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

test('unknown or missing RPC schemas fail closed', () => {
  const body = functionBody('validateApiV2Request_');
  assert.match(body, /if\s*\(!schema\)\s*throw new Error/);
  assert.doesNotMatch(body, /if\s*\(!schema\)\s*return true/);
});

test('direct authenticated endpoint wrappers validate the declared request schema before invoking the endpoint', () => {
  const body = functionBody('installApiAuthenticationGuards_');
  assert.match(body, /validateApiV2Request_\(name,\s*Array\.prototype\.slice\.call\(arguments\)\)/);
  assert.ok(body.indexOf('validateApiV2Request_') < body.indexOf('original.apply'));
});

test('legacy apiDispatch validates arguments before invoking the allowlisted endpoint', () => {
  const body = functionBody('apiDispatch');
  assert.match(body, /validateApiV2Request_\(name,\s*Array\.isArray\(args\)\s*\?\s*args\s*:\s*\[\]\)/);
  assert.ok(body.indexOf('validateApiV2Request_') < body.indexOf('fn.apply'));
});


test('security migration has no public browser-callable wrapper', () => {
  const database = fs.readFileSync(path.join(__dirname, '..', 'Database.gs'), 'utf8');
  assert.equal(database.includes('function runPMSecurityMigration()'), false,
    'the public wrapper would be directly callable by google.script.run');
  assert.ok(database.includes('function runPMSecurityMigration_()'),
    'retain the private implementation for controlled editor-side work');
  assert.equal(security.includes('"runPMSecurityMigration"'), false,
    'the public migration wrapper must not be exposed through the API allowlist');
});
test('apiDispatchV2 retains schema validation before idempotency dispatch', () => {
  const body = functionBody('apiDispatchV2');
  assert.ok(body.indexOf('validateApiV2Request_(endpoint, args)') < body.indexOf('dispatchIdempotentMutationV2_'));
});

test('apiArchiveExecutionRecord third positional Project_ID is bound into durable idempotency ledger and scope', () => {
  const scope = functionBody('idempotencyProjectScope_');
  const dispatch = functionBody('dispatchIdempotentMutationV2_');
  assert.match(scope, /apiArchiveExecutionRecord:\s*2/);
  assert.match(scope, /args\[positionalProjectIndex\]/);
  assert.match(dispatch, /const projectId = idempotencyProjectScope_\(endpoint, args\);/);
  assert.match(dispatch, /const scopeKey = idempotencyDigest_\(\[actor, endpoint, projectId, normalizedKey\]\.join\('\|'\)\);/);
  assert.match(dispatch, /Request_ID: requestId, Scope_Key: scopeKey, Endpoint: endpoint, Actor_ID: actor,\s*Project_ID: projectId/);
  assert.match(dispatch, /'Request_ID', 'Scope_Key', 'Endpoint', 'Actor_ID', 'Project_ID'/);
  assert.match(dispatch, /verifyLedgerAfterImage\(record, 'reservation'\)/);
});


test('completed idempotency replay uses explicit endpoint-specific policies and fails closed for unresolved endpoints', () => {
  const registryStart = security.indexOf('const PMS_IDEMPOTENCY_REPLAY_POLICIES_ = Object.freeze({');
  const registryEnd = security.indexOf('\n});', registryStart);
  assert.ok(registryStart >= 0 && registryEnd > registryStart);
  const registry = security.slice(registryStart, registryEnd);
  const approved = [
    'apiUpdateProject', 'apiArchiveProject',
    'apiSaveFinancialItem', 'apiSaveProcurementItem', 'apiSaveTeamWorkloadAssignment',
    'apiSaveProjectControlRecord',
    'apiSaveWeeklyReport',
    'apiCreateDocumentRevision', 'apiCreateQualityNcr',
    'apiCreateQualityAction', 'apiSaveQualityInspection',
    'apiRecordQualityInspectionResult', 'apiApproveDocumentRevision', 'apiRejectDocumentRevision',
    'apiSubmitDocumentRevisionForReview', 'apiVerifyQualityAction',
    'apiTransitionQualityAction', 'apiTransitionQualityNcr',
    'apiTransitionUnifiedAction', 'apiTransitionMeetingRecord',
    'apiAcknowledgeDocumentTransmittal',
    'apiCreateEvmCostBaseline', 'apiApproveEvmCostBaseline',
    'apiCreateEvmEarnedValueEvidence', 'apiReviewEvmEarnedValueEvidence',
    'apiCreateEvmActualCost', 'apiReviewEvmActualCost', 'apiSubmitEvmPeriodControl', 'apiApproveEvmPeriodControl',
    'apiSaveMeetingRecord', 'apiSaveChangeRequest'
  ];
  for (const endpoint of approved) {
    assert.match(registry, new RegExp(endpoint + ": Object\\.freeze\\(\\{ status: 'APPROVED'"));
  }
  assert.equal((registry.match(/status: 'APPROVED'/g) || []).length, approved.length);

test('payload update replay policies verify current edit grants, Project ownership, linked Modules and exact returned fields', () => {
  const helper = functionBody('authorizeProjectPayloadUpdateReplay_');
  assert.match(helper, /assertPermission_\(config\.module, 'edit', projectId\)/);
  assert.match(helper, /assertProjectAssignment_\(current, projectId\)/);
  assert.match(helper, /assertExecutionProjectActive_\(projectId\)/);
  assert.match(helper, /config\.parentField/);
  const record = {
    Financial_ID: 'FIN-1', Project_ID: 'PRJ-1', Main_WBS_ID: 'MOD-1',
    Cost_Category: 'Materials', Budget_Amount: 100, Committed_Amount: 20,
    Actual_Spend: 10, Financial_Status: 'On Track', Remarks: ''
  };
  const parent = { Main_WBS_ID: 'MOD-1', Project_ID: 'PRJ-1', Is_Archived: 'FALSE' };
  const calls = [];
  const sandbox = {
    DB_CONFIG: { TABS: { MAIN_WBS: 'Modules' } },
    assertPermission_(moduleName, action, projectId) {
      calls.push(['permission', moduleName, action, projectId]);
      return { ok: true };
    },
    assertProjectAssignment_(ctx, projectId) { calls.push(['assignment', projectId]); },
    assertExecutionProjectActive_(projectId) { calls.push(['active', projectId]); },
    findRecordRowById_(tab, idField, id) {
      calls.push(['lookup', tab, idField, id]);
      return id === 'MOD-1' ? parent : record;
    },
    assertRecordProjectOwnership_(row, projectId, label) {
      calls.push(['ownership', projectId, label]);
      if (!row || String(row.Project_ID || '') !== projectId ||
          String(row.Is_Archived || '').toUpperCase() === 'TRUE') throw new Error('ownership denied');
    },
    isTruthySheetFlag_(value) { return value === true || String(value || '').toUpperCase() === 'TRUE'; },
    resolvePhase10TabName_(kind) { return kind === 'financials' ? 'Financial_Monitoring' : 'Procurement_Logistics'; }
  };
  vm.runInNewContext(helper + '\nthis.authorize = authorizeProjectPayloadUpdateReplay_;', sandbox);
  const response = JSON.stringify({ success: true, item: record });
  const config = {
    module: 'Financials', tabResolver: () => sandbox.resolvePhase10TabName_('financials'),
    idField: 'Financial_ID', requestIdField: 'Financial_ID', responseRecordField: 'item',
    projectField: 'Project_ID', parentField: 'Main_WBS_ID', label: 'Financial item'
  };
  assert.equal(sandbox.authorize(['PRJ-1', { Financial_ID: 'FIN-1' }], {}, response, config), true);
  assert.deepEqual(calls.map(call => call[0]), [
    'permission', 'assignment', 'active', 'lookup', 'ownership', 'lookup', 'ownership'
  ]);
  const stale = JSON.stringify({ success: true, item: { ...record, Budget_Amount: 999 } });
  assert.equal(sandbox.authorize(['PRJ-1', { Financial_ID: 'FIN-1' }], {}, stale, config), false);
  assert.equal(sandbox.authorize(['PRJ-1', {}], {}, response, config), false);
});

  const recordPolicy = functionBody('authorizeProjectRecordReplay_');
  for (const required of [
    'assertPermission_(config.module, action, projectId)',
    'assertProjectAssignment_(current, projectId)',
    'findRecordRowById_(DB_CONFIG.TABS[config.tab], config.idField, recordId)',
    'assertRecordProjectOwnership_(record, projectId',
    "String(record.Status || '') !== expectedStatus",
    'config.responseExtraField'
  ]) assert.ok(recordPolicy.includes(required), 'missing endpoint record-disclosure check: ' + required);
  const policyCheck = functionBody('authorizeCompletedIdempotencyReplay_');
  for (const required of [
    "policy.status !== 'APPROVED'",
    "typeof policy.authorize !== 'function'",
    'DB_CONFIG.TABS.AUTH_SESSIONS',
    'DB_CONFIG.TABS.USERS',
    'DB_CONFIG.TABS.ROLE_PERMISSIONS',
    'DB_CONFIG.TABS.PROJECT_ASSIGNMENTS',
    'currentActor !== String(expectedActor',
    "policy.authorize(args, ctx, String(storedResponseJson || '')) !== true",
    'Do not resubmit the mutation'
  ]) assert.ok(policyCheck.includes(required), 'missing replay policy guard: ' + required);
  const dispatcher = functionBody('dispatchIdempotentMutationV2_');
  const completed = dispatcher.slice(dispatcher.indexOf("if (status === 'COMPLETED')"), dispatcher.indexOf("if (status === 'RESET_INVALIDATED')"));
  assert.ok(completed.indexOf('authorizeCompletedIdempotencyReplay_') >= 0);
  assert.ok(completed.indexOf('authorizeCompletedIdempotencyReplay_') < completed.indexOf('JSON.parse'));
  assert.ok(completed.includes('old[ix.Response_JSON]'));
  assert.equal(completed.includes('apiDispatch('), false);
});


function createReplayRecordPolicyHarness(record, options) {
  const calls = [];
  const settings = options || {};
  const sandbox = {
    DB_CONFIG: { TABS: { QUALITY_ACTIONS: 'Quality_Actions' } },
    assertPermission_(moduleName, action, projectId) {
      calls.push({ type: 'permission', moduleName, action, projectId });
      if (settings.permissionDenied) throw new Error('permission denied');
      return { authenticated: true, moduleName, action, projectId };
    },
    assertProjectAssignment_(ctx, projectId) {
      calls.push({ type: 'assignment', projectId });
      if (settings.assignmentDenied) throw new Error('assignment revoked');
      return ctx;
    },
    findRecordRowById_(tabName, idField, recordId) {
      calls.push({ type: 'lookup', tabName, idField, recordId });
      return record;
    },
    assertRecordProjectOwnership_(row, projectId, label) {
      calls.push({ type: 'ownership', projectId, label });
      if (!row) throw new Error('record missing');
      if (String(row.Project_ID || '') !== String(projectId || '')) throw new Error('record ownership mismatch');
      if (row.Is_Archived === true || String(row.Is_Archived || '').toUpperCase() === 'TRUE') throw new Error('record archived');
    }
  };
  vm.runInNewContext(
    functionBody('authorizeProjectRecordReplay_') +
      '\nthis.authorizeProjectRecordReplay_ = authorizeProjectRecordReplay_;',
    sandbox
  );
  return { authorize: sandbox.authorizeProjectRecordReplay_, calls };
}

test('replay record policy permits only a current assigned Project record with matching stored status', () => {
  const record = { Project_ID: 'PRJ-1', Quality_Action_ID: 'QA-1', Status: 'ReadyForVerification' };
  const harness = createReplayRecordPolicyHarness(record);
  const config = {
    module: 'Quality_Management', action: 'edit', tab: 'QUALITY_ACTIONS',
    idField: 'Quality_Action_ID', projectArg: 0, recordArg: 1,
    responseIdField: 'qualityActionId', statusArg: 2, label: 'Quality Action'
  };
  const result = harness.authorize(
    ['PRJ-1', 'QA-1', 'ReadyForVerification'], {}, 
    JSON.stringify({ success: true, qualityActionId: 'QA-1', status: 'ReadyForVerification' }),
    config
  );
  assert.equal(result, true);
  assert.deepEqual(harness.calls.map(call => call.type), ['permission', 'assignment', 'lookup', 'ownership']);
});

test('replay record policy denies after Project assignment revocation', () => {
  const harness = createReplayRecordPolicyHarness(
    { Project_ID: 'PRJ-1', Quality_Action_ID: 'QA-1', Status: 'ReadyForVerification' },
    { assignmentDenied: true }
  );
  assert.throws(() => harness.authorize(
    ['PRJ-1', 'QA-1', 'ReadyForVerification'], {},
    JSON.stringify({ success: true, qualityActionId: 'QA-1', status: 'ReadyForVerification' }),
    { module: 'Quality_Management', action: 'edit', tab: 'QUALITY_ACTIONS',
      idField: 'Quality_Action_ID', projectArg: 0, recordArg: 1,
      responseIdField: 'qualityActionId', statusArg: 2 }
  ), /assignment revoked/);
  assert.equal(harness.calls.some(call => call.type === 'lookup'), false);
});

test('replay record policy denies changed Project ownership and archived records', () => {
  const config = {
    module: 'Quality_Management', action: 'edit', tab: 'QUALITY_ACTIONS',
    idField: 'Quality_Action_ID', projectArg: 0, recordArg: 1,
    responseIdField: 'qualityActionId', statusArg: 2
  };
  const response = JSON.stringify({ success: true, qualityActionId: 'QA-1', status: 'ReadyForVerification' });
  const foreign = createReplayRecordPolicyHarness({
    Project_ID: 'PRJ-2', Quality_Action_ID: 'QA-1', Status: 'ReadyForVerification'
  });
  assert.throws(() => foreign.authorize(['PRJ-1', 'QA-1', 'ReadyForVerification'], {}, response, config), /ownership mismatch/);
  const archived = createReplayRecordPolicyHarness({
    Project_ID: 'PRJ-1', Quality_Action_ID: 'QA-1', Status: 'ReadyForVerification', Is_Archived: true
  });
  assert.throws(() => archived.authorize(['PRJ-1', 'QA-1', 'ReadyForVerification'], {}, response, config), /record archived/);
});

test('replay record policy withholds a stale response after the record status changes', () => {
  const harness = createReplayRecordPolicyHarness({
    Project_ID: 'PRJ-1', Quality_Action_ID: 'QA-1', Status: 'Verified'
  });
  const result = harness.authorize(
    ['PRJ-1', 'QA-1', 'ReadyForVerification'], {},
    JSON.stringify({ success: true, qualityActionId: 'QA-1', status: 'ReadyForVerification' }),
    { module: 'Quality_Management', action: 'edit', tab: 'QUALITY_ACTIONS',
      idField: 'Quality_Action_ID', projectArg: 0, recordArg: 1,
      responseIdField: 'qualityActionId', statusArg: 2 }
  );
  assert.equal(result, false);
});

test('create replay policy resolves the new record ID from the stored response and verifies its Project and state', () => {
  const record = { Project_ID: 'PRJ-1', NCR_ID: 'NCR-9', Status: 'Open' };
  const harness = createReplayRecordPolicyHarness(record);
  const result = harness.authorize(
    ['PRJ-1', { Description: 'test' }], {},
    JSON.stringify({ success: true, ncrId: 'NCR-9', status: 'Open' }),
    { module: 'Quality_Management', action: 'create', tab: 'QUALITY_NCR',
      idField: 'NCR_ID', projectArg: 0, responseIdField: 'ncrId',
      status: 'Open', label: 'Quality NCR' }
  );
  assert.equal(result, true);
  assert.deepEqual(harness.calls.map(call => call.type), ['permission', 'assignment', 'lookup', 'ownership']);
});

test('quality inspection result replay requires the current approved permission and matching result record', () => {
  const harness = createReplayRecordPolicyHarness({
    Project_ID: 'PRJ-1', Inspection_ID: 'INSP-2', Status: 'Completed', Result: 'Pass'
  });
  const result = harness.authorize(
    ['PRJ-1', 'INSP-2', 'Pass'], {},
    JSON.stringify({ success: true, inspectionId: 'INSP-2', status: 'Completed', result: 'Pass' }),
    { module: 'Quality_Management', action: 'approve', tab: 'QUALITY_INSPECTIONS',
      idField: 'Inspection_ID', projectArg: 0, recordArg: 1,
      responseIdField: 'inspectionId', status: 'Completed',
      responseExtraField: 'result', recordExtraField: 'Result' }
  );
  assert.equal(result, true);
});
function createCompletedReplayHarness(currentContext, policyResult) {
  const calls = [];
  const sandbox = {
    AUTH_CALL_TOKEN_: 'previous-token',
    AUTH_CONTEXT_CACHE_: { key: 'previous', value: {} },
    DB_CONFIG: { TABS: {
      AUTH_SESSIONS: 'Auth_Sessions', USERS: 'Users',
      ROLE_PERMISSIONS: 'Role_Permissions', PROJECT_ASSIGNMENTS: 'Project_Assignments'
    }},
    PMS_IDEMPOTENCY_REPLAY_POLICIES_: {
      testEndpoint: {
        status: 'APPROVED',
        authorize(args, ctx, responseJson) {
          calls.push({ type: 'policy', args, ctx, responseJson });
          return policyResult;
        }
      }
    },
    invalidateTableCache_(tabName) { calls.push({ type: 'invalidate', tabName }); },
    getCurrentUserContext_() {
      calls.push({ type: 'context', token: sandbox.AUTH_CALL_TOKEN_ });
      return currentContext;
    }
  };
  vm.runInNewContext(
    functionBody('authorizeCompletedIdempotencyReplay_') +
      '\nthis.authorizeCompletedIdempotencyReplay_ = authorizeCompletedIdempotencyReplay_;',
    sandbox
  );
  return { authorize: sandbox.authorizeCompletedIdempotencyReplay_, sandbox, calls };
}

test('completed replay refreshes authorization state and passes stored response after actor verification', () => {
  const harness = createCompletedReplayHarness({
    authenticated: true, email: 'person@example.test', user: { userId: 'USER-1' }
  }, true);
  const result = harness.authorize('testEndpoint', ['arg'], 'current-token', 'user-1', '{"success":true}');
  assert.equal(result, true);
  assert.deepEqual(harness.calls.filter(x => x.type === 'invalidate').map(x => x.tabName), [
    'Auth_Sessions', 'Users', 'Role_Permissions', 'Project_Assignments'
  ]);
  assert.equal(harness.calls.find(x => x.type === 'context').token, 'current-token');
  assert.equal(harness.calls.find(x => x.type === 'policy').responseJson, '{"success":true}');
  assert.equal(harness.sandbox.AUTH_CALL_TOKEN_, '');
  assert.equal(harness.sandbox.AUTH_CONTEXT_CACHE_, null);
});

test('completed replay rejects an actor change before invoking the endpoint policy', () => {
  const harness = createCompletedReplayHarness({
    authenticated: true, email: 'person@example.test', user: { userId: 'USER-2' }
  }, true);
  assert.throws(
    () => harness.authorize('testEndpoint', [], 'current-token', 'user-1', '{"success":true}'),
    /actor does not match/
  );
  assert.equal(harness.calls.some(x => x.type === 'policy'), false);
  assert.equal(harness.sandbox.AUTH_CALL_TOKEN_, '');
  assert.equal(harness.sandbox.AUTH_CONTEXT_CACHE_, null);
});

test('completed replay rejects a policy denial after rebuilding current identity', () => {
  const harness = createCompletedReplayHarness({
    authenticated: true, email: 'person@example.test', user: { userId: 'USER-1' }
  }, false);
  assert.throws(
    () => harness.authorize('testEndpoint', [], 'current-token', 'user-1', '{"success":true}'),
    /current endpoint authorization or response-disclosure checks did not pass/
  );
  assert.equal(harness.calls.some(x => x.type === 'policy'), true);
});
function createProjectReplayHarness(project, assignmentDenied) {
  const calls = [];
  const sandbox = {
    DB_CONFIG: { TABS: { PROJECTS: 'Projects' } },
    assertPermission_(moduleName, action, projectId) {
      calls.push({ type: 'permission', moduleName, action, projectId });
      return { authenticated: true };
    },
    assertProjectAssignment_(ctx, projectId) {
      calls.push({ type: 'assignment', projectId });
      if (assignmentDenied) throw new Error('assignment revoked');
      return ctx;
    },
    findRecordRowById_(tabName, idField, id) {
      calls.push({ type: 'lookup', tabName, idField, id });
      return project;
    },
    canonicalIdempotencyJson_(value) {
      if (value === null || typeof value !== 'object') return JSON.stringify(value);
      if (Array.isArray(value)) return '[' + value.map(sandbox.canonicalIdempotencyJson_).join(',') + ']';
      return '{' + Object.keys(value).sort().map(key =>
        JSON.stringify(key) + ':' + sandbox.canonicalIdempotencyJson_(value[key])
      ).join(',') + '}';
    },
    isTruthySheetFlag_(value) {
      return value === true || String(value || '').trim().toUpperCase() === 'TRUE';
    }
  };
  vm.runInNewContext(
    functionBody('authorizeProjectObjectReplay_') +
      '\nthis.authorizeProjectObjectReplay_ = authorizeProjectObjectReplay_;',
    sandbox
  );
  return { authorize: sandbox.authorizeProjectObjectReplay_, calls };
}

test('Project update replay discloses only the exact current Project response to an assigned editor', () => {
  const project = { Project_ID: 'PRJ-1', Project_Name: 'Current name', Updated_At: '2026-12-17 01:00:00', Is_Archived: 'FALSE' };
  const harness = createProjectReplayHarness(project, false);
  assert.equal(harness.authorize(
    ['PRJ-1'], {},
    JSON.stringify({ success: true, project }),
    {}
  ), true);
  assert.deepEqual(harness.calls.map(x => x.type), ['permission', 'assignment', 'lookup']);
  const stale = createProjectReplayHarness(project, false);
  assert.equal(stale.authorize(
    ['PRJ-1'], {},
    JSON.stringify({ success: true, project: { ...project, Project_Name: 'Old name' } }),
    {}
  ), false);
});

test('Project archive and restore replay verify the current archived state without rejecting an archived Project', () => {
  const archived = { Project_ID: 'PRJ-1', Project_Status: 'Archived', Is_Archived: 'TRUE' };
  const harness = createProjectReplayHarness(archived, false);
  assert.equal(harness.authorize(['PRJ-1', true], {}, JSON.stringify({ success: true, project: archived }), { archiveArg: 1 }), true);
  const wrongState = createProjectReplayHarness(archived, false);
  assert.equal(wrongState.authorize(['PRJ-1', false], {}, JSON.stringify({ success: true, project: archived }), { archiveArg: 1 }), false);
});


test('Project Controls registry update replay resolves only fixed registry keys and verifies the exact current record', () => {
  const helper = functionBody('authorizeProjectControlRegistryUpdateReplay_');
  assert.match(helper, /hasOwnProperty\.call\(CONTROLS_REGISTRY_CONFIG, registryKey\)/);
  assert.match(helper, /assertPermission_\(config\.module, 'edit', projectId\)/);
  assert.match(helper, /assertProjectAssignment_\(current, projectId\)/);
  assert.match(helper, /assertExecutionProjectActive_\(projectId\)/);
  assert.match(helper, /changeSetValidateProjectReferences_\(\'risk\', projectId, returned\)/);
  const record = {
    _rowIndex: 8, Risk_ID: 'RSK-1', Project_ID: 'PRJ-1',
    Title: 'Supply delay', Probability: '3', Impact_Level: '4',
    Risk_Rating: 'High', Main_WBS_ID: 'MOD-1', Related_Main_WBS_ID: ''
  };
  const calls = [];
  const sandbox = {
    CONTROLS_REGISTRY_CONFIG: {
      Risks: { idCol: 'Risk_ID', module: 'Risks', tab: 'Risks' },
      Issues: { idCol: 'Issue_ID', module: 'Issues', tab: 'Issues' }
    },
    assertPermission_(moduleName, action, projectId) {
      calls.push(['permission', moduleName, action, projectId]);
      return { ok: true };
    },
    assertProjectAssignment_(ctx, projectId) { calls.push(['assignment', projectId]); },
    assertExecutionProjectActive_(projectId) { calls.push(['active', projectId]); },
    findRecordRowById_(tab, idField, id) {
      calls.push(['lookup', tab, idField, id]);
      return record;
    },
    assertRecordProjectOwnership_(row, projectId, label) {
      calls.push(['ownership', projectId, label]);
      if (!row || String(row.Project_ID || '') !== projectId) throw new Error('ownership denied');
    },
    changeSetValidateProjectReferences_(domain, projectId, row) {
      calls.push(['references', domain, projectId, row.Main_WBS_ID]);
    }
  };
  vm.runInNewContext(helper + '\nthis.authorize = authorizeProjectControlRegistryUpdateReplay_;', sandbox);
  const response = JSON.stringify({ success: true, record });
  assert.equal(sandbox.authorize(['PRJ-1', 'Risks', { Risk_ID: 'RSK-1' }], {}, response), true);
  assert.deepEqual(calls.map(call => call[0]), [
    'permission', 'assignment', 'active', 'lookup', 'ownership', 'references'
  ]);
  assert.equal(calls[0][1], 'Risks');
  assert.equal(calls[5][1], 'risk');
  assert.equal(sandbox.authorize(['PRJ-1', '__proto__', { Risk_ID: 'RSK-1' }], {}, response), false);
  assert.equal(sandbox.authorize(['PRJ-1', 'Risks', {}], {}, response), false);
  const stale = JSON.stringify({ success: true, record: { ...record, Title: 'Changed title' } });
  assert.equal(sandbox.authorize(['PRJ-1', 'Risks', { Risk_ID: 'RSK-1' }], {}, stale), false);
  const extra = JSON.stringify({ success: true, record, leaked: 'unexpected' });
  assert.equal(sandbox.authorize(['PRJ-1', 'Risks', { Risk_ID: 'RSK-1' }], {}, extra), false);
});



test('Weekly Report update replay rechecks current edit authorization, active Project and exact current report data', () => {
  const helper = functionBody('authorizeProjectPayloadUpdateReplay_');
  const record = {
    Report_ID: 'WKR-1', Project_ID: 'PRJ-1', Main_WBS_ID: '',
    Reporting_Week: '2026-W50', Reporting_Period: 'December 2026',
    Submitted_By: 'Project Lead (lead@example.test)', Submission_Date: '2026-12-17T01:00:00Z',
    Accomplishments: 'Completed foundation works', Remarks: ''
  };
  const calls = [];
  const sandbox = {
    DB_CONFIG: { TABS: { WEEKLY_REPORTS: 'Weekly_Reports', MAIN_WBS: 'Modules' } },
    assertPermission_(moduleName, action, projectId) {
      calls.push(['permission', moduleName, action, projectId]);
      return { ok: true };
    },
    assertProjectAssignment_(ctx, projectId) { calls.push(['assignment', projectId]); },
    assertExecutionProjectActive_(projectId) { calls.push(['active', projectId]); },
    findRecordRowById_(tab, idField, id) {
      calls.push(['lookup', tab, idField, id]);
      return record;
    },
    assertRecordProjectOwnership_(row, projectId, label) {
      calls.push(['ownership', projectId, label]);
      if (!row || String(row.Project_ID || '') !== projectId) throw new Error('ownership denied');
    },
    isTruthySheetFlag_(value) { return value === true || String(value || '').toUpperCase() === 'TRUE'; }
  };
  vm.runInNewContext(helper + '\nthis.authorize = authorizeProjectPayloadUpdateReplay_;', sandbox);
  const config = {
    module: 'Weekly_Reports', tab: 'WEEKLY_REPORTS',
    idField: 'Report_ID', requestIdField: 'Report_ID', responseRecordField: 'report',
    projectField: 'Project_ID', parentField: 'Main_WBS_ID', label: 'Weekly report'
  };
  assert.equal(sandbox.authorize(
    ['PRJ-1', { Report_ID: 'WKR-1' }], {}, JSON.stringify({ success: true, report: record }), config
  ), true);
  assert.deepEqual(calls.map(call => call[0]), ['permission', 'assignment', 'active', 'lookup', 'ownership']);
  assert.equal(calls[0][1], 'Weekly_Reports');
  const stale = JSON.stringify({ success: true, report: { ...record, Accomplishments: 'Stale content' } });
  assert.equal(sandbox.authorize(
    ['PRJ-1', { Report_ID: 'WKR-1' }], {}, stale, config
  ), false);
  assert.equal(sandbox.authorize(
    ['PRJ-1', {}], {}, JSON.stringify({ success: true, report: record }), config
  ), false);
});

