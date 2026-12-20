'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const code = read('Code.gs');
const changeSet = read('ChangeSet.gs');
const security = read('Security.gs');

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

test('Change Set adapter maps all seven operation domains to canonical target resources', () => {
  const adapter = body(changeSet, 'createAppsScriptChangeSetAdapter_');
  for (const [domain, resource] of Object.entries({
    scope: 'Modules', schedule: 'Activities', cost: 'Financial_Monitoring',
    resources: 'Team_Workload', risk: 'Risks', documents: 'Document_Control',
    quality: 'Quality_Management'
  })) {
    assert.match(adapter, new RegExp(domain + ':\\s*\\\'' + resource + '\\\''));
  }
});

test('Change Set preflights every operation before preparing the journal or writing business records', () => {
  const execute = body(changeSet, 'executeApprovedChangeSetAppsScript_');
  const preflight = execute.indexOf('changeSet.operations.forEach(function (operation) { adapter.authorizeOperation(operation); })');
  const prepared = execute.indexOf('const prepared = changeSet.operations.map');
  assert.ok(preflight >= 0 && prepared > preflight);
});

test('Change Set conditionally applicable Document Control and Quality deletes fail closed', () => {
  const adapter = body(changeSet, 'createAppsScriptChangeSetAdapter_');
  assert.match(adapter, /resource === 'Document_Control' \|\| resource === 'Quality_Management'/);
  assert.match(adapter, /Generic Change Set delete is not authorized/);
});

test('System Readiness and Digest Trigger Status require trusted Administrator identity', () => {
  assert.match(body(code, 'apiGetSystemReadinessStatus'), /assertAdministrator_\(\)/);
  assert.match(body(code, 'apiGetDigestTriggerStatus'), /assertAdministrator_\(\)/);
});

test('Digest trigger configuration does not rely on a Project view grant', () => {
  const config = body(code, 'apiSaveDigestTriggerConfig');
  assert.match(config, /var ctx = assertAdministrator_\(\)/);
  assert.doesNotMatch(config, /assertPermission_\('Projects', 'view'/);
});

test('Client Presentation metadata requires every canonical source View grant and omits bearer values', () => {
  const options = body(code, 'apiGetPresentationScopeOptions');
  for (const resource of ['Projects', 'Modules', 'Permits', 'Milestones', 'Deliverables', 'Risks']) {
    assert.match(options, new RegExp("assertPermission_\\('" + resource + "', 'view'"));
  }
  assert.doesNotMatch(options, /shareToken:|shareUrl:/);
});

test('Public Client Deck bearer links deny archived, missing or ambiguous owning Projects', () => {
  const reader = body(code, 'apiGetPublishedClientDeckByToken');
  const token = 'a'.repeat(32);
  const deck = {
    Deck_ID: 'DECK-1', Project_ID: 'P-1', Status: 'PUBLISHED', Share_Token: token,
    Deck_Title: 'Project Update',
    Deck_JSON: JSON.stringify({ deckTitle: 'Project Update', slides: [{ slideNumber: 1, title: 'Status', rawMetrics: { secret: 1 }, speakerNotes: 'private' }] })
  };
  function run(projects, suppliedToken = token) {
    const reads = [];
    const sandbox = {
      CLIENT_DECKS_SHEET_: 'Client_Presentations',
      readSheetObjectsSafe_(sheet) {
        reads.push(sheet);
        return sheet === 'Client_Presentations' ? [deck] : projects;
      },
      isProjectArchived_(project) {
        return Boolean(project && (String(project.Is_Archived || '').toUpperCase() === 'TRUE' ||
          String(project.Project_Status || '').toLowerCase() === 'archived'));
      }
    };
    vm.runInNewContext(reader + '\nthis.read = apiGetPublishedClientDeckByToken;', sandbox);
    return { result: sandbox.read(suppliedToken), reads };
  }
  const active = run([{ Project_ID: 'P-1', Project_Status: 'Active' }]);
  assert.equal(active.result.success, true);
  assert.deepEqual(active.reads, ['Client_Presentations', 'Projects']);
  assert.equal(active.result.deck.slides[0].rawMetrics, undefined);
  assert.equal(active.result.deck.slides[0].speakerNotes, undefined);

  for (const projects of [
    [{ Project_ID: 'P-1', Is_Archived: 'TRUE' }],
    [],
    [{ Project_ID: 'P-1', Project_Status: 'Active' }, { Project_ID: 'P-1', Project_Status: 'Active' }]
  ]) {
    const denied = run(projects);
    assert.equal(denied.result.success, false);
    assert.match(denied.result.error, /not found or link has been archived/);
  }

  const invalid = run([{ Project_ID: 'P-1', Project_Status: 'Active' }], 'invalid-token');
  assert.equal(invalid.result.success, false);
  assert.deepEqual(invalid.reads, []);
});

test('Client Presentation generation remains deferred before permission, source, AI, Drive or audit access', () => {
  const generate = body(code, 'apiGenerateClientPresentation');
  const counters = { permissions: 0, reads: 0, ai: 0, drive: 0, sheets: 0, audits: 0 };
  const sandbox = {
    assertPrivilegedManagementRole_() { counters.permissions++; },
    assertPermission_() { counters.permissions++; },
    readSheetObjectsSafe_() { counters.reads++; return []; },
    UrlFetchApp: { fetch() { counters.ai++; } },
    DriveApp: { getFileById() { counters.drive++; }, createFile() { counters.drive++; } },
    SpreadsheetApp: { openById() { counters.sheets++; }, create() { counters.sheets++; } },
    writeAuditLog_() { counters.audits++; }
  };
  vm.runInNewContext(generate + '\nthis.generate = apiGenerateClientPresentation;', sandbox);
  assert.throws(() => sandbox.generate({ projectId: 'P-1' }), /Client Presentation generation and publication are deferred under DEC-019/);
  assert.deepEqual(counters, { permissions: 0, reads: 0, ai: 0, drive: 0, sheets: 0, audits: 0 });
});

test('Unified PMO Digest read uses the exact nine-source View union and withholds clipboard text', () => {
  const builder = body(code, 'buildUnifiedPmoDigestContent_');
  for (const resource of ['Projects', 'Team_Workload', 'Financial_Monitoring', 'Procurement_Logistics', 'Progress', 'Weekly_Reports', 'Milestones', 'Deliverables', 'Permits']) {
    assert.match(builder, new RegExp("'" + resource + "'"));
  }
  const readApi = body(code, 'apiBuildUnifiedPmoDigest');
  assert.match(readApi, /return \{ success: true, counts: result\.counts \}/);
  assert.doesNotMatch(readApi, /digestText:/);
});

test('Manual PMO digest dispatch remains disabled before permission, email, data or audit access', () => {
  const dispatch = body(code, 'apiDispatchPmoDigestEmail');
  const counters = { permissions: 0, mail: 0, gmail: 0, locks: 0, properties: 0, tableReads: 0, audits: 0 };
  const sandbox = {
    assertPrivilegedManagementRole_() { counters.permissions++; },
    assertPermission_() { counters.permissions++; },
    MailApp: { sendEmail() { counters.mail++; } },
    GmailApp: { sendEmail() { counters.gmail++; } },
    LockService: { getScriptLock() { counters.locks++; return { waitLock() {}, releaseLock() {} }; } },
    PropertiesService: { getScriptProperties() { counters.properties++; return {}; } },
    getTableRecords_() { counters.tableReads++; return []; },
    writeAuditLog_() { counters.audits++; }
  };
  vm.runInNewContext(dispatch + '\nthis.dispatch = apiDispatchPmoDigestEmail;', sandbox);
  assert.throws(() => sandbox.dispatch('recipient@example.test', 'subject', 'body', 'P-1'),
    /Manual PMO digest dispatch is blocked under DEC-019/);
  assert.deepEqual(counters, { permissions: 0, mail: 0, gmail: 0, locks: 0, properties: 0, tableReads: 0, audits: 0 });
});

test('Database transfer RPC endpoints require identity-derived Administrator before external or live database access', () => {
  const adminGuard = body(code, 'assertDatabaseTransferAdmin_');
  const backup = body(code, 'apiCreateDatabaseBackupCopy');
  const template = body(code, 'apiCreateDatabaseTemplateCopy');
  const importDb = body(code, 'apiImportDatabaseFromGoogleSheet');
  const fresh = body(code, 'apiStartFreshDatabase');
  const counters = { locks: 0, driveReads: 0, driveCopies: 0, spreadsheetOpens: 0, spreadsheetCreates: 0, masterReads: 0, tableReads: 0, writes: 0, audits: 0 };
  const tabs = new Proxy({}, { get: (_target, key) => String(key) });
  const sandbox = {
    DB_CONFIG: { TABS: tabs },
    CLIENT_DECKS_SHEET_: 'Client_Presentations',
    getCurrentUserContext_() {
      return { authenticated: true, role: 'Administrator', isAdmin: false, isGlobalViewer: false };
    },
    LockService: { getScriptLock() {
      counters.locks++;
      return { hasLock: () => true, waitLock() {}, releaseLock() {} };
    } },
    DriveApp: { getFileById() { counters.driveReads++; return { makeCopy() { counters.driveCopies++; } }; } },
    SpreadsheetApp: {
      openById() { counters.spreadsheetOpens++; return {}; },
      create() { counters.spreadsheetCreates++; return {}; }
    },
    getMasterSpreadsheet_() { counters.masterReads++; return {}; },
    getMasterSpreadsheetId_() { counters.masterReads++; return 'live-database-id'; },
    getTableRecords_() { counters.tableReads++; return []; },
    updateRecordById_() { counters.writes++; },
    writeAuditLog_() { counters.audits++; },
    deleteRecordsByIds_() { counters.writes++; },
    resolvePhase18TabName_() { return 'Escalations'; },
    resolvePhase19TabName_() { return 'PMO_Snapshots'; }
  };
  vm.runInNewContext(adminGuard + '\n' + backup + '\n' + template + '\n' + importDb + '\n' + fresh +
    '\nthis.backup = apiCreateDatabaseBackupCopy; this.template = apiCreateDatabaseTemplateCopy;' +
    ' this.importDb = apiImportDatabaseFromGoogleSheet; this.fresh = apiStartFreshDatabase;', sandbox);
  assert.throws(() => sandbox.backup(), /Database import\/export is restricted to Administrators/);
  assert.throws(() => sandbox.template(), /Database import\/export is restricted to Administrators/);
  assert.throws(() => sandbox.importDb('https://docs.google.com/spreadsheets/d/1234567890123456789012345/edit'),
    /Database import\/export is restricted to Administrators/);
  assert.throws(() => sandbox.fresh('START FRESH'), /Database import\/export is restricted to Administrators/);
  assert.deepEqual({
    driveReads: counters.driveReads, driveCopies: counters.driveCopies,
    spreadsheetOpens: counters.spreadsheetOpens, spreadsheetCreates: counters.spreadsheetCreates,
    masterReads: counters.masterReads, tableReads: counters.tableReads, writes: counters.writes, audits: counters.audits
  }, { driveReads: 0, driveCopies: 0, spreadsheetOpens: 0, spreadsheetCreates: 0, masterReads: 0, tableReads: 0, writes: 0, audits: 0 });
});

test('Administrator role labels alone never create global authority or expose Role_Permissions data', () => {
  const adminHelper = body(code, 'isPhase12AdminCtx_');
  const bootstrap = body(code, 'apiGetBootstrapData');
  const roleApi = body(code, 'apiGetRoleAccessAdminData');
  const adminGuard = body(security, 'assertAdministrator_');
  let roleReads = 0;
  const sandbox = {
    DB_CONFIG: { TABS: { SYSTEM_SETTINGS: 'System_Settings' } },
    getCurrentUserContext_() {
      return { authenticated: true, role: 'Administrator', isAdmin: false, isGlobalViewer: false,
        assignedProjectIds: ['PRJ-1'], permissions: {} };
    },
    getCachedTableRecords_() { return []; },
    getTableRecords_() { return []; },
    safePhase12Rows_() { roleReads++; return []; },
    resolvePhase12TabName_() { roleReads++; return 'unused'; }
  };
  vm.runInNewContext(adminGuard + '\n' + adminHelper + '\n' + bootstrap + '\n' + roleApi +
    '\nthis.isPhase12Admin = isPhase12AdminCtx_; this.bootstrap = apiGetBootstrapData; this.roleApi = apiGetRoleAccessAdminData;', sandbox);
  assert.equal(sandbox.isPhase12Admin({ role: 'Administrator', isAdmin: false, isGlobalViewer: false }), false);
  assert.equal(sandbox.isPhase12Admin({ role: 'Project Director', isAdmin: false, isGlobalViewer: false }), false);
  assert.equal(sandbox.isPhase12Admin({ role: 'Administrator', isAdmin: true, isGlobalViewer: true }), true);
  const bootstrapResult = sandbox.bootstrap();
  assert.equal(bootstrapResult.context.isAdmin, false);
  assert.equal(bootstrapResult.context.isGlobalViewer, false);
  assert.equal(bootstrapResult.scope.isGlobalViewer, false);
  assert.throws(() => sandbox.roleApi('PRJ-1'), /Administrator access is required/);
  assert.equal(roleReads, 0, 'untrusted Administrator label must be denied before Role_Permissions or Users reads');
});

test('Administrator Role Permissions Matrix renders every action field and remains explicitly read-only', () => {
  const ui = read('index.html');
  const renderer = body(ui, 'renderGovernanceAdminContent_');
  assert.match(renderer, /Object\.keys\(roleRows\[0\]\)\.filter\(h => h === 'Role_Name' \|\| h === 'Module_Name' \|\| h\.indexOf\('Can_'\) === 0\)/);
  assert.doesNotMatch(renderer, /Object\.keys\(roleRows\[0\]\)\.slice\(0,\s*8\)/);
  assert.match(renderer, /Read-only reference view/);
  const api = body(code, 'apiGetRoleAccessAdminData');
  assert.match(api, /rolePermissions: isAdmin \? roleRows : \[\]/);
  assert.doesNotMatch(api, /updateRecordById_|saveRecordAndAuditUnderLock_|writeAuditLog_/);
  const clientDeck = read('ClientDeck.html');
  assert.doesNotMatch(clientDeck, /Role Permissions Matrix/);
});

test('Project Archive/Restore fails closed before lock or mutation while canonical grants are unavailable', () => {
  const lifecycle = body(code, 'apiArchiveProject');
  const counters = { locks: 0, permissions: 0, projectReads: 0, writes: 0, audits: 0 };
  const sandbox = {
    LockService: { getScriptLock() { counters.locks++; return { hasLock: () => true }; } },
    assertPermission_() { counters.permissions++; return {}; },
    findRecordRowById_() { counters.projectReads++; return {}; },
    saveRecordAndAuditUnderLock_() { counters.writes++; },
    writeAuditLog_() { counters.audits++; }
  };
  vm.runInNewContext(lifecycle + '\nthis.archiveProject = apiArchiveProject;', sandbox);
  assert.throws(() => sandbox.archiveProject('PRJ-1', true, 'approved reason'),
    /Project Archive\/Restore is disabled until separate canonical Projects\.archive and Projects\.restore grants/);
  assert.throws(() => sandbox.archiveProject('PRJ-1', false, 'approved reason'),
    /Project Archive\/Restore is disabled until separate canonical Projects\.archive and Projects\.restore grants/);
  assert.deepEqual(counters, { locks: 0, permissions: 0, projectReads: 0, writes: 0, audits: 0 });
  const register = body(read('index.html'), 'renderRegisterTable');
  assert.doesNotMatch(register, /onclick="archiveProject\(/);
  assert.match(register, /Archive\/Restore is temporarily unavailable/);
  assert.match(register, /Edit \(archived\)/);
});

test('Deferred PMO snapshot capture and read APIs deny before lock, spreadsheet or table access', () => {
  const capture = body(code, 'apiCapturePmoSnapshot');
  const reader = body(code, 'apiGetSnapshotsAndTemplatesData');
  const counters = { locks: 0, spreadsheets: 0, tableReads: 0, snapshotReads: 0, metrics: 0, audits: 0 };
  const sandbox = {
    LockService: { getScriptLock() { counters.locks++; return { hasLock: () => true }; } },
    SpreadsheetApp: { openById() { counters.spreadsheets++; }, getActiveSpreadsheet() { counters.spreadsheets++; } },
    getTableRecords_() { counters.tableReads++; return []; },
    ensurePhase19Sheet_() { counters.spreadsheets++; },
    readPhase19RowsSafe_() { counters.snapshotReads++; return []; },
    computePhase19CurrentMetrics_() { counters.metrics++; return {}; },
    writeAuditLog_() { counters.audits++; }
  };
  vm.runInNewContext(capture + '\n' + reader +
    '\nthis.capture = apiCapturePmoSnapshot; this.readSnapshots = apiGetSnapshotsAndTemplatesData;', sandbox);
  assert.throws(() => sandbox.capture({ Project_ID: 'PRJ-1' }, 'PRJ-1'), /PMO snapshot capture is deferred under DEC-019/);
  assert.throws(() => sandbox.readSnapshots('PRJ-1'), /PMO snapshot reads are deferred under DEC-019/);
  assert.deepEqual(counters, { locks: 0, spreadsheets: 0, tableReads: 0, snapshotReads: 0, metrics: 0, audits: 0 });
});

test('Composite schedule CSV export fails closed before permission, source reads or audit writes', () => {
  const exporter = body(code, 'apiExportScopedDatasetCsv');
  const counters = { permissions: 0, spreadsheets: 0, sourceReads: 0, audits: 0 };
  const sandbox = {
    assertPermission_() { counters.permissions++; },
    getMasterSpreadsheet_() { counters.spreadsheets++; return null; },
    getTableRecords_() { counters.sourceReads++; return []; },
    writeAuditLog_() { counters.audits++; }
  };
  vm.runInNewContext(exporter + '\nthis.exportCsv = apiExportScopedDatasetCsv;', sandbox);
  assert.throws(() => sandbox.exportCsv('schedule', 'PRJ-1'),
    /Composite schedule CSV export is disabled until all eight canonical source Export grants/);
  assert.deepEqual(counters, { permissions: 0, spreadsheets: 0, sourceReads: 0, audits: 0 });
  const ui = body(read('index.html'), 'renderGovernanceAdminContent_');
  assert.match(ui, /WBS &amp; Schedule CSV \(temporarily unavailable\)/);
  assert.doesNotMatch(ui, /exportScopedDataset\('schedule'\)/);
  assert.match(ui, /Composite WBS\/Schedule export is temporarily disabled/);
});

test('Unified PMO Digest export preflights all nine Export grants before returning report text', () => {
  const exportApi = body(code, 'apiExportUnifiedPmoDigest');
  for (const resource of ['Projects', 'Team_Workload', 'Financial_Monitoring', 'Procurement_Logistics', 'Progress', 'Weekly_Reports', 'Milestones', 'Deliverables', 'Permits']) {
    assert.match(exportApi, new RegExp("'" + resource + "'"));
  }
  assert.ok(exportApi.indexOf("assertPermission_(resource, 'export'") < exportApi.indexOf('buildUnifiedPmoDigestContent_'));
  assert.match(exportApi, /digestText: result\.digestText/);
});

test('Unified PMO Digest export endpoint is allowlisted and has an exact request schema', () => {
  assert.match(security, /"apiExportUnifiedPmoDigest"/);
  assert.match(security, /apiExportUnifiedPmoDigest: \{ args: \[\{ type: 'string', allowEmpty: true \}, \{ type: 'object' \}\] \}/);
});

test('Unified PMO Digest UI requests a separate server-authorized export before copying', () => {
  const html = read('index.html');
  assert.match(html, /\.apiExportUnifiedPmoDigest\(/);
  assert.match(html, /Export &amp; Copy Digest/);
  assert.match(html, /Manual PMO digest email dispatch is deferred under DEC-019/);
});

test('Derived progress and Gantt updates use the adopted canonical authorization resources', () => {
  const recalc = body(code, 'apiRecalculateWeightedProgress');
  assert.match(recalc, /assertPermission_\('Project_Schedule', 'edit'/);
  assert.match(recalc, /requestedProgressMethod !== String\(project\.Progress_Method/);
  assert.match(recalc, /assertPermission_\('Projects', 'edit'/);
  assert.match(recalc, /effectiveProgressMethod === 'Accepted Quantity-Based Accomplishment'/);
  assert.doesNotMatch(recalc, /assertPermission_\('WBS_Schedule'/);
  const gantt = body(code, 'apiQuickUpdateGanttActivity');
  assert.match(gantt, /assertPermission_\('Activities', 'edit'/);
  assert.doesNotMatch(gantt, /assertPermission_\('WBS_Schedule'/);
});

test('Explicit weighted-progress recalculation preflights Project, method and Quality grants before writes or evidence reads', () => {
  const recalc = body(code, 'apiRecalculateWeightedProgress');
  function runDenied(denyResource, progressMethod, storedMethod) {
    const counters = { projectReads: 0, sourceReads: 0, optionalReads: 0, writes: 0, audits: 0, recalculations: 0 };
    const permissionCalls = [];
    const sandbox = {
      DB_CONFIG: { TABS: {
        PROJECTS: 'Projects', MAIN_WBS: 'Modules', ACTIVITIES: 'Activities',
        SUB_ACTIVITIES: 'Tasks', TASKS: 'Sub_Tasks', AUDIT_LOGS: 'Audit_Logs'
      } },
      LockService: { getScriptLock() { return { hasLock: () => true }; } },
      assertPermission_(resource, action, projectId) {
        permissionCalls.push([resource, action, projectId]);
        if (resource === denyResource) throw new Error('DENIED:' + resource + '.' + action);
        return { email: 'actor@example.test', user: { fullName: 'Actor', email: 'actor@example.test' } };
      },
      findRecordRowById_() {
        counters.projectReads++;
        return { Project_ID: 'PRJ-1', Progress_Method: storedMethod, Updated_At: 'old' };
      },
      getTableRecords_() { counters.sourceReads++; return []; },
      getOptionalTableRecords_() { counters.optionalReads++; return []; },
      updateRecordById_() { counters.writes++; },
      batchUpdateRecordsById_() { counters.writes++; },
      writeAuditLog_() { counters.audits++; },
      recalculateProjectProgressEngine_() { counters.recalculations++; return {}; },
      invalidateTableCache_() {},
      getNowTimestamp_() { return '2026-12-20T00:00:00Z'; }
    };
    vm.runInNewContext(recalc + '\nthis.recalculate = apiRecalculateWeightedProgress;', sandbox);
    const denyAction = denyResource === 'Quality_Management' ? 'view' : 'edit';
    assert.throws(() => sandbox.recalculate('PRJ-1', progressMethod), error => error.message === 'DENIED:' + denyResource + '.' + denyAction);
    return { counters, permissionCalls };
  }

  const scheduleDenied = runDenied('Project_Schedule', '', 'Weighted');
  assert.equal(scheduleDenied.counters.projectReads, 0);
  assert.equal(scheduleDenied.counters.sourceReads, 0);
  assert.equal(scheduleDenied.counters.writes, 0);
  assert.equal(scheduleDenied.counters.audits, 0);
  assert.equal(scheduleDenied.counters.recalculations, 0);

  const projectEditDenied = runDenied('Projects', 'Quantity-Based', 'Weighted');
  assert.equal(projectEditDenied.counters.projectReads, 1);
  assert.equal(projectEditDenied.counters.sourceReads, 0);
  assert.equal(projectEditDenied.counters.writes, 0);
  assert.equal(projectEditDenied.counters.audits, 0);
  assert.equal(projectEditDenied.counters.recalculations, 0);

  const qualityDenied = runDenied('Quality_Management', '', 'Accepted Quantity-Based Accomplishment');
  assert.equal(qualityDenied.counters.projectReads, 1);
  assert.equal(qualityDenied.counters.sourceReads, 0);
  assert.equal(qualityDenied.counters.optionalReads, 0);
  assert.equal(qualityDenied.counters.writes, 0);
  assert.equal(qualityDenied.counters.audits, 0);
  assert.equal(qualityDenied.counters.recalculations, 0);
});

test('Progress Log linked Activity synchronization requires Project Schedule edit before the Activity write', () => {
  for (const name of ['apiSaveProgressLog', 'apiReviewProgressLog']) {
    const fn = body(code, name);
    const grant = fn.indexOf("assertPermission_('Project_Schedule', 'edit'");
    const write = fn.indexOf("updateRecordById_(DB_CONFIG.TABS.ACTIVITIES");
    assert.ok(grant >= 0 && write > grant, name + ' must authorize before linked Activity synchronization');
  }
});

test('Scheduled PMO digest dispatch is inert and new enabling is denied under DEC-019', () => {
  const handler = body(code, 'runScheduledPmoDigestTrigger_');
  assert.match(handler, /return;/);
  assert.ok(handler.indexOf('return;') < handler.indexOf('readPhase17Config_'));
  const config = body(code, 'apiSaveDigestTriggerConfig');
  assert.match(config, /if \(enabled\) throw new Error\('Scheduled PMO digest dispatch is deferred under DEC-019/);
  const html = read('index.html');
  assert.ok(html.includes("id=\"sched-trig-enabled\" ${cfg.enabled ? 'checked' : 'disabled'}"));
  assert.match(html, /Existing schedules may be disabled; new schedules cannot be enabled/);
});

test('DEC-019 deferred publication, email dispatch, snapshot and escalation endpoints are blocked before side effects', () => {
  const cases = [
    ['apiGenerateClientPresentation', 'Client Presentation generation and publication are deferred'],
    ['apiDispatchPmoDigestEmail', 'Manual PMO digest dispatch is blocked'],
    ['apiCapturePmoSnapshot', 'PMO snapshot capture is deferred'],
    ['apiUpsertEscalationItem', 'PMO escalation write is deferred'],
    ['apiGetSnapshotsAndTemplatesData', 'PMO snapshot reads are deferred'],
    ['apiGetEscalationsData', 'PMO escalation reads are deferred']
  ];
  for (const [name, message] of cases) {
    const fn = body(code, name);
    assert.ok(fn.indexOf("throw new Error('" + message) >= 0 && fn.indexOf("throw new Error('" + message) < 300, name + ' must block before processing inputs or side effects');
  }
});


test('Procurement/Financial and Team Workload WBS reference lists require WBS Schedule View', () => {
  const procurement = body(code, 'apiGetProcurementFinancialData');
  const workload = body(code, 'apiGetTeamWorkloadData');
  for (const source of [procurement, workload]) {
    assert.match(source, /const canViewSchedule = ctx\.isAdmin === true \|\|/);
    assert.match(source, /ctx\.permissions && ctx\.permissions\.WBS_Schedule && ctx\.permissions\.WBS_Schedule\.view === true/);
    assert.match(source, /const mainWbs = canViewSchedule\s*\?/);
    assert.match(source, /: \[\];/);
  }
});

test('Team Workload Project names require Projects View and otherwise fall back to Project_ID', () => {
  const workload = body(code, 'apiGetTeamWorkloadData');
  assert.match(workload, /const canViewProjectNames = ctx\.isAdmin === true \|\|/);
  assert.match(workload, /ctx\.permissions && ctx\.permissions\.Projects && ctx\.permissions\.Projects\.view === true/);
  assert.match(workload, /const allProjects = canViewProjectNames \? getTableRecords_\(DB_CONFIG\.TABS\.PROJECTS\) : \[\];/);
  assert.match(workload, /ctx\.isGlobalViewer === true \|\| visibleProjectIds\.has/);
  assert.match(workload, /Project_Name: projectMap\[wProjId\] \|\| wProjId/);
});


test('First Administrator bootstrap has one distinct global entry point and the legacy allowlist writer is retired', () => {
  const freshBootstrap = read('FreshDatabaseAdminBootstrap.gs');
  const legacySetup = read('InitialSetup.gs');
  const declarations = [freshBootstrap, legacySetup].join('\n').match(/^\s*function\s+initializeFirstAdministrator\s*\(/gm) || [];
  assert.equal(declarations.length, 1, 'the Apps Script project must declare exactly one initializeFirstAdministrator entry point');
  assert.match(freshBootstrap, /function initializeFirstAdministrator\(databaseSpreadsheetId\)/);
  assert.match(freshBootstrap, /function initializeFirstAdministrator_\(databaseSpreadsheetId\)/);
  assert.match(freshBootstrap, /function initializeConfiguredTestAdministrator_\(\)/);
  assert.match(freshBootstrap, /Invocation status: DISABLED pending an approved editor-only owner boundary/);
  assert.doesNotMatch(freshBootstrap, /Run manually from the Apps Script editor|Run initializeFirstAdministrator_ from the Apps Script editor|Run initializeConfiguredTestAdministrator_ from the Apps Script editor/);
  assert.match(freshBootstrap, /initializeFirstAdministratorForSpreadsheet_\(/);
  assert.match(freshBootstrap, /!activeEmail\s*\|\|\s*activeEmail\s*!==\s*expectedOwner/);
  assert.match(freshBootstrap, /!lockedActiveEmail\s*\|\|\s*lockedActiveEmail\s*!==\s*expectedOwner/);
  assert.doesNotMatch(freshBootstrap, /\(activeEmail\s*&&\s*activeEmail\s*!==\s*expectedOwner\)/);
  assert.doesNotMatch(freshBootstrap, /\(lockedActiveEmail\s*&&\s*lockedActiveEmail\s*!==\s*expectedOwner\)/);
  assert.doesNotMatch(legacySetup, /function\s+initializeFirstAdministrator\s*\(/);
  assert.doesNotMatch(legacySetup, /setPMSuperAdminEmails_\s*\(/);
  assert.doesNotMatch(security, /["']initializeFirstAdministrator["']/);
});

test('Public bootstrap wrappers deny before Script Properties or spreadsheet access', () => {
  const freshBootstrap = read('FreshDatabaseAdminBootstrap.gs');
  const publicFresh = body(freshBootstrap, 'initializeFirstAdministrator');
  const publicTest = body(freshBootstrap, 'initializeConfiguredTestAdministrator');
  const privateFresh = body(freshBootstrap, 'initializeFirstAdministrator_');
  const privateTest = body(freshBootstrap, 'initializeConfiguredTestAdministrator_');
  assert.match(publicFresh, /throw new Error\('Direct browser\/RPC bootstrap invocation is disabled/);
  assert.match(publicTest, /throw new Error\('Direct browser\/RPC TEST bootstrap invocation is disabled/);
  for (const publicBody of [publicFresh, publicTest]) {
    assert.doesNotMatch(publicBody, /PropertiesService|SpreadsheetApp|PMS_DATABASE_SCHEMA_MANIFEST_|initializeFirstAdministratorForSpreadsheet_/);
  }
  assert.match(privateFresh, /initializeFirstAdministratorForSpreadsheet_/);
  assert.match(privateTest, /getProperty\('PM_TEST_DATABASE_SPREADSHEET_ID'\)/);
  const counters = { properties: 0, spreadsheets: 0 };
  const sandbox = {
    PropertiesService: { getScriptProperties() { counters.properties++; return { getProperty() { counters.properties++; } }; } },
    SpreadsheetApp: { openById() { counters.spreadsheets++; } }
  };
  vm.runInNewContext(publicFresh + '\n' + publicTest +
    '\nthis.publicFresh = initializeFirstAdministrator; this.publicTest = initializeConfiguredTestAdministrator;', sandbox);
  assert.throws(() => sandbox.publicFresh('PMS_VRY_FRESH_DB_TEST_ID_123456789012345'), /Direct browser\/RPC bootstrap invocation is disabled/);
  assert.throws(() => sandbox.publicTest(), /Direct browser\/RPC TEST bootstrap invocation is disabled/);
  assert.deepEqual(counters, { properties: 0, spreadsheets: 0 });
});

test('Deliverables and Approvals generic writer rejects final approval outcome transitions', () => {
  const writer = body(code, 'apiSaveProjectControlRecord');
  const ownership = writer.indexOf("if (isUpdate) assertRecordProjectOwnership_(existing, pid, registryKey + ' record');");
  const guard = writer.indexOf("if (registryKey === 'Deliverables' || registryKey === 'Approvals')");
  const write = writer.indexOf("saveRecordAndAuditUnderLock_(");
  assert.ok(ownership >= 0 && guard > ownership && write > guard,
    'approval transition guard must run after record ownership and before the generic write');
  assert.match(writer, /finalApprovalOutcomes = registryKey === 'Deliverables'[\s\S]*?\['approved', 'approved with comments', 'rejected'\][\s\S]*?\['approved', 'approved with conditions', 'rejected'\]/);
  assert.match(writer, /previousApprovalStatus !== requestedApprovalStatus/);
  assert.match(writer, /entersOrChangesFinalOutcome \|\| leavesFinalOutcome/);
  assert.match(writer, /generic Create\/Edit cannot set or change a final Approval_Status/);
  assert.match(writer, /isUpdate \|\| approvalStatusChanged/);
});

test('Task and Sub-Task archive/restore require and persist the supplied audit reason', () => {
  const archive = body(code, 'apiArchiveExecutionRecord');
  const reasonValidation = archive.indexOf("if (!auditReason) throw new Error('A nonblank reason is required to archive or restore an execution record.')");
  const lock = archive.indexOf('LockService.getScriptLock()');
  const auditWrite = archive.indexOf("saveRecordAndAuditUnderLock_(config[0], config[1], updates, true, existing");
  assert.ok(reasonValidation >= 0 && reasonValidation < lock,
    'missing or blank reason must be rejected before lock acquisition and any record read/write');
  assert.match(archive, /const auditReason = typeof reason === 'string' \? reason\.trim\(\) : '';/);
  assert.ok(auditWrite > reasonValidation);
  assert.match(archive.slice(auditWrite, auditWrite + 450), /auditReason\);/);
  assert.doesNotMatch(archive.slice(auditWrite, auditWrite + 450), /Archived ' \: 'Restored/);
});

test('Legacy Role_Permissions bootstrap is disabled before any storage or seed side effect', () => {
  const bootstrap = body(security, 'initializeDefaultRolePermissions');
  const denial = bootstrap.indexOf("throw new Error('Role-permission bootstrap is disabled pending the approved canonical permission mapping and separately authorized TEST migration path.')");
  assert.ok(denial >= 0, 'legacy bootstrap must fail closed with an explicit migration-boundary reason');
  for (const forbidden of ['PropertiesService', 'SpreadsheetApp', 'getMasterSpreadsheet_', 'seedDefaultPermissions_', 'getTableRecords_', 'insertRecord_', 'updateRecordById_']) {
    assert.equal(bootstrap.includes(forbidden), false, 'disabled bootstrap must not reach ' + forbidden);
  }
  assert.ok(denial < bootstrap.indexOf('}'), 'denial must occur before function exit');
});

test('Private PMS security migration is disabled before lock, Drive backup or spreadsheet access', () => {
  const database = read('Database.gs');
  const migration = body(database, 'runPMSecurityMigration_');
  const counters = { locks: 0, masterReads: 0, spreadsheetOpens: 0, driveCopies: 0, properties: 0, tableReads: 0 };
  const sandbox = {
    LockService: { getScriptLock() { counters.locks++; return { waitLock() {}, releaseLock() {} }; } },
    getMasterSpreadsheet_() { counters.masterReads++; return {}; },
    getMasterSpreadsheetId_() { counters.masterReads++; return 'bound-id'; },
    SpreadsheetApp: { openById() { counters.spreadsheetOpens++; } },
    DriveApp: { getFileById() { counters.driveCopies++; return { makeCopy() { counters.driveCopies++; } }; } },
    PropertiesService: { getScriptProperties() { counters.properties++; return { getProperty() { counters.properties++; } }; } },
    getTableRecords_() { counters.tableReads++; return []; }
  };
  vm.runInNewContext(migration + '\nthis.migrate = runPMSecurityMigration_;', sandbox);
  assert.throws(() => sandbox.migrate(), /PMS security migration is disabled pending the approved owner-bound isolated TEST migration contract/);
  assert.deepEqual(counters, { locks: 0, masterReads: 0, spreadsheetOpens: 0, driveCopies: 0, properties: 0, tableReads: 0 });
  assert.doesNotMatch(security, /function runPMSecurityMigration\s*\(/);
});

test('Legacy Role_Permissions bootstrap public entry point denies before storage access', () => {
  const bootstrap = body(security, 'initializeDefaultRolePermissions');
  const counters = { properties: 0, spreadsheets: 0, tableReads: 0, seedCalls: 0 };
  const sandbox = {
    PropertiesService: { getScriptProperties() { counters.properties++; return {}; } },
    SpreadsheetApp: { openById() { counters.spreadsheets++; } },
    getMasterSpreadsheet_() { counters.spreadsheets++; },
    getTableRecords_() { counters.tableReads++; },
    seedDefaultPermissions_() { counters.seedCalls++; }
  };
  vm.runInNewContext(bootstrap + '\nthis.bootstrap = initializeDefaultRolePermissions;', sandbox);
  assert.throws(() => sandbox.bootstrap(), /Role-permission bootstrap is disabled/);
  assert.deepEqual(counters, { properties: 0, spreadsheets: 0, tableReads: 0, seedCalls: 0 });
});

test('Change approval decisions enforce requester/approver segregation using the stored requester identity', () => {
  const approval = body(read('Governance.gs'), 'apiRecordChangeApproval');
  const requestLookup = approval.indexOf("const change = findRecordRowById_(DB_CONFIG.TABS.CHANGE_REQUESTS");
  const requesterGuard = approval.indexOf("const requesterEmail = String(change.Requested_By || '').trim().toLowerCase()");
  const decisionGuard = approval.indexOf("if (requesterEmail === decisionActorEmail) throw new Error('A change requester cannot approve or reject their own change request.')");
  const write = approval.indexOf("saveRecordAndAuditUnderLock_(");
  assert.ok(requesterGuard > requestLookup, 'requester identity must come from the stored Change Request');
  assert.ok(decisionGuard > requesterGuard && write > decisionGuard, 'segregation must be enforced before the approval-stage write');
  assert.match(approval, /if \(\['Approved', 'Rejected'\]\.includes\(status\)\)/);
  assert.match(approval, /if \(!requesterEmail\) throw new Error\('Change request requester identity is required before an approval decision\.'/);
  assert.match(approval, /if \(!decisionActorEmail\) throw new Error\('Approval decision actor identity is required\.'/);
  assert.doesNotMatch(approval, /input\.Requested_By|input\.requestedBy/);
});

test('Change approval stage authorization separates create, edit and decision by persisted stage existence', () => {
  const approval = body(read('Governance.gs'), 'apiRecordChangeApproval');
  const lookup = approval.indexOf('const existing = matchingKeyStages[0] || null;');
  const createGate = approval.indexOf("if (status !== 'Pending') throw new Error('New approval stages must begin Pending; decisions require an existing stage.')");
  const createAction = approval.indexOf("requiredAction = 'create';");
  const editApproveBranch = approval.indexOf("requiredAction = decisionAction ? 'approve' : 'edit';");
  const permissionGate = approval.indexOf("ctx = assertPermission_('Approvals', requiredAction, projectId);");
  const write = approval.indexOf('saveRecordAndAuditUnderLock_(');
  assert.ok(lookup >= 0 && createGate > lookup && createAction > createGate,
    'new stages must be identified and restricted to Pending before Create authorization');
  assert.ok(editApproveBranch > createAction && permissionGate > editApproveBranch,
    'existing pending stages must select Edit or Approve according to the requested transition');
  assert.ok(write > permissionGate, 'the exact action gate must precede persistence');
  assert.doesNotMatch(approval.slice(0, lookup), /assertPermission_\(['"]Approvals['"],\s*decisionAction\s*\?/);
});

test('Change approval stage UI exposes only actions granted on the Approvals resource', () => {
  const ui = read('index.html');
  const renderer = body(ui, 'renderGovernanceModule_');
  const approvalUi = renderer.slice(renderer.indexOf("if (tabName === 'Change Management' && !schemaMissing && !restricted)"));
  assert.match(approvalUi, /approvalPermissions\.create === true/);
  assert.match(approvalUi, /approvalPermissions\.edit === true/);
  assert.match(approvalUi, /approvalPermissions\.approve === true/);
  assert.match(approvalUi, /if \(canCreateApproval \|\| canEditApproval\) approvalStatuses\.push\('<option>Pending<\/option>'\)/);
  assert.match(approvalUi, /if \(canApprove\)/);
  assert.doesNotMatch(approvalUi, /const canCreate = Boolean\(APP_STATE\.ctx && APP_STATE\.ctx\.isAdmin\) \|\| modulePermissions\.create === true;[\s\S]*?gov-approval-status/);
  const submitHandler = body(ui, 'submitGovernanceForm_');
  assert.match(submitHandler, /Skip_Reason: value\('gov-approval-skip-reason'\)/);
});

test('Direct lifecycle and progress-review RPCs reject non-Boolean flags before lock acquisition', () => {
  for (const name of ['apiArchiveProject', 'apiSetWbsRecordArchived', 'apiArchiveExecutionRecord']) {
    const fn = body(code, name);
    assert.ok(fn.includes("if (typeof archiveFlag !== 'boolean') throw new Error('archiveFlag must be a Boolean.');"), name + ' must declare the strict Boolean guard');
    assert.ok(fn.indexOf("typeof archiveFlag !== 'boolean'") < fn.indexOf('LockService.getScriptLock()'), name + ' must reject malformed values before lock acquisition');
  }
  const review = body(code, 'apiReviewProgressLog');
  assert.ok(review.includes("if (typeof applyToSchedule !== 'boolean') throw new Error('applyToSchedule must be a Boolean.');"));
  assert.ok(review.indexOf("typeof applyToSchedule !== 'boolean'") < review.indexOf('LockService.getScriptLock()'));
});

test('Role_Permissions identity validator rejects blank, unknown and duplicate composite identities', () => {
  const vm = require('node:vm');
  const helper = body(security, 'assertRolePermissionIdentityIntegrity_');
  const context = {
    REQUIRED_SYSTEM_ROLES: ['administrator', 'project manager'],
    SYSTEM_MODULES: ['Projects', 'Progress'],
    normalizeRoleName_: value => String(value || '').trim().toLowerCase()
  };
  vm.runInNewContext(helper, context);
  const validate = context.assertRolePermissionIdentityIntegrity_;
  assert.equal(validate([
    { Role_Name: 'Administrator', Module_Name: 'Projects' },
    { Role_Name: 'Project Manager', Module_Name: 'Progress' }
  ]), true);
  assert.throws(() => validate([
    { Role_Name: 'Administrator', Module_Name: 'Projects' },
    { Role_Name: 'administrator', Module_Name: 'Projects' }
  ]), /duplicate Role_Name\/Module_Name identity/);
  assert.throws(() => validate([{ Role_Name: '', Module_Name: 'Projects' }]), /unknown or blank Role_Name/);
  assert.throws(() => validate([{ Role_Name: 'Administrator', Module_Name: 'Legacy_Unknown' }]), /unknown or blank Module_Name/);
  assert.throws(() => validate([{ Role_Name: 'Unrecognized Role', Module_Name: 'Projects' }]), /unknown or blank Role_Name/);
});

test('Role_Permissions resolver, additive seed and policy update preflight identity integrity before mapping or writes', () => {
  const resolver = body(security, 'getEffectiveRolePermissions_');
  const seed = body(security, 'seedDefaultPermissions_');
  const policy = body(security, 'applyManagementViewAllPagesPolicy_');
  assert.ok(resolver.indexOf('assertRolePermissionIdentityIntegrity_') < resolver.indexOf('configured['));
  assert.ok(seed.indexOf('assertRolePermissionIdentityIntegrity_') < seed.indexOf('insertRecord_'));
  assert.ok(seed.indexOf('assertRolePermissionIdentityIntegrity_') < seed.indexOf('updateRecordById_'));
  assert.ok(policy.indexOf('assertRolePermissionIdentityIntegrity_') < policy.indexOf('updatePlans.forEach'));
  assert.ok(policy.indexOf('assertRolePermissionIdentityIntegrity_') < policy.indexOf('insertPlans.forEach'));
});

test('Archived Project metadata updates fail closed before the save and audit writer', () => {
  const update = body(code, 'apiUpdateProject');
  const projectLookup = update.indexOf("const existing = findRecordRowById_(DB_CONFIG.TABS.PROJECTS, 'Project_ID', projectId);");
  const archivedGuard = update.indexOf("if (isProjectArchived_(existing))");
  const save = update.indexOf('saveRecordAndAuditUnderLock_(');
  assert.ok(projectLookup >= 0, 'the current Project row must be loaded');
  assert.ok(archivedGuard > projectLookup, 'archived state must be checked against the persisted Project row');
  assert.ok(save > archivedGuard, 'archived Project denial must precede all metadata persistence/audit writes');
  assert.match(update, /Archived projects are read-only\. Restore the project before editing its metadata\./);
});

test('Progress Log ordinary save cannot spoof author snapshots or write review decisions', () => {
  const save = body(code, 'apiSaveProgressLog');
  assert.match(save, /Progress Log approval decisions must use the controlled review endpoint/);
  assert.match(save, /Submitted_By: isUpdate \? String\(existing\.Submitted_By \|\| ''\)\.trim\(\) : \(ctx\.user\.fullName/);
  assert.match(save, /Submitted_By_Email: isUpdate \? String\(existing\.Submitted_By_Email \|\| ''\)\.trim\(\)\.toLowerCase\(\) : String\(ctx\.email/);
  assert.match(save, /Approved_By: ''/);
  assert.doesNotMatch(save, /payload\.Submitted_By|payload\.Submitted_By_Email|payload\.Approved_By/);
});

test('Progress Log controlled review stamps only an Approved decision and clears rejected attribution', () => {
  const review = body(code, 'apiReviewProgressLog');
  assert.match(review, /Approved_By: normalized === 'Approved' \? \(ctx\.user\.fullName \+ ' \(' \+ ctx\.user\.email \+ '\)'\) : ''/);
  assert.match(review, /assertPermission_\('Progress', 'approve', pid\)/);
});

test('Archive and progress-review Boolean arguments are strict across RPC entry paths', () => {
  const endpoints = [
    ['apiArchiveProject', 1, 'archiveFlag'],
    ['apiSetWbsRecordArchived', 3, 'archiveFlag'],
    ['apiArchiveExecutionRecord', 3, 'archiveFlag'],
    ['apiReviewProgressLog', 3, 'applyToSchedule']
  ];
  for (const [name, index, label] of endpoints) {
    const fn = body(code, name);
    const guard = fn.indexOf("typeof " + label + " !== 'boolean'");
    const lock = fn.indexOf('LockService.getScriptLock()');
    assert.ok(guard >= 0 && lock > guard, name + ' must reject non-Boolean values before acquiring a lock or reading/writing records');
  }
  for (const [name, index] of endpoints) {
    const schema = new RegExp(name + ": \\{ args: \\[([^\\]]+)\\] \\}").exec(security);
    assert.ok(schema, name + ' must have a versioned request schema');
    const args = schema[1].split('},');
    assert.match(args[index], /type: 'boolean'/);
    assert.doesNotMatch(args[index], /optional: true|nullable: true/);
  }
  for (const name of ['apiDispatch', 'apiDispatchV2']) {
    const dispatch = body(security, name);
    assert.match(dispatch, /validateApiV2Request_\(endpoint|validateApiV2Request_\(name/);
  }
});

test('Meetings governance form uses the Meeting_Management permission resource', () => {
  const ui = read('index.html');
  const renderer = body(ui, 'renderGovernanceModule_');
  const mapping = renderer.indexOf("tabName === 'Meetings' ? 'Meeting_Management'");
  const createGate = renderer.indexOf("const canCreate = isGovernanceAdmin || modulePermissions.create === true;");
  const meetingForm = renderer.indexOf("submitGovernanceForm_(event, \\'meeting\\')");
  assert.ok(mapping >= 0, 'Meetings must map to Meeting_Management rather than Quality_Management');
  assert.ok(createGate > mapping && meetingForm > createGate,
    'meeting create UI must be gated by Meeting_Management.create');
});


test('Change Management UI gates create, edit and approval transitions by their exact backend grants', () => {
  const ui = read('index.html');
  const renderer = body(ui, 'renderGovernanceModule_');
  assert.match(renderer, /const canEditChange = isGovernanceAdmin \|\| modulePermissions\.edit === true;/);
  assert.match(renderer, /const canApproveChange = isGovernanceAdmin \|\| approvalPermissionsForChange\.approve === true;/);
  assert.match(renderer, /canCreate \|\| \(tabName === 'Change Management' && \(canEditChange \|\| canApproveChange\)\)/);
  assert.match(renderer, /\(canCreate \? '<form onsubmit="submitGovernanceForm_\(event, \\\'change\\\'\)"/);
  assert.match(renderer, /if \(canEditChange\) changeTransitionStatuses\.push\('<option>Submitted<\/option><option>InReview<\/option><option>Withdrawn<\/option>'\)/);
  assert.match(renderer, /if \(canApproveChange\) changeTransitionStatuses\.push\('<option>Approved<\/option><option>Rejected<\/option>'\)/);
  assert.match(renderer, /changeTransitionStatuses\.length \? '<form onsubmit="submitGovernanceForm_\(event, \\\'change-transition\\\'\)"/);
  const backend = body(read('Governance.gs'), 'apiTransitionChangeRequest');
  assert.match(backend, /const moduleName = action === 'approve' \? 'Approvals' : 'Change_Management';/);
});


test('Action Register UI gates creation and status transitions by Create and Edit grants', () => {
  const ui = read('index.html');
  const renderer = body(ui, 'renderGovernanceModule_');
  assert.match(renderer, /const canEditModule = isGovernanceAdmin \|\| modulePermissions\.edit === true;/);
  assert.match(renderer, /tabName === 'Action Register' && canEditModule/);
  const actionBranch = renderer.slice(renderer.indexOf("} else if (tabName === 'Action Register') {"),
    renderer.indexOf("} else if (tabName === 'Meetings') {"));
  assert.match(actionBranch, /\(canCreate \? '<form onsubmit="submitGovernanceForm_\(event, \\\'action\\\'\)"/);
  assert.match(actionBranch, /\(canEditModule \? '<form onsubmit="submitGovernanceForm_\(event, \\\'action-transition\\\'\)"/);
  const backend = body(read('Governance.gs'), 'apiUpsertUnifiedAction');
  assert.match(backend, /assertPermission_\('Action_Register', actionId \? 'edit' : 'create', projectId\)/);
  assert.match(body(read('Governance.gs'), 'apiTransitionUnifiedAction'), /assertPermission_\('Action_Register', 'edit', projectId\)/);
});


test('Meetings UI gates creation and lifecycle transitions by Create, Edit and Approve grants', () => {
  const ui = read('index.html');
  const renderer = body(ui, 'renderGovernanceModule_');
  assert.match(renderer, /const canApproveModule = isGovernanceAdmin \|\| modulePermissions\.approve === true;/);
  assert.match(renderer, /tabName === 'Meetings' && \(canEditModule \|\| canApproveModule\)/);
  const meetingBranch = renderer.slice(renderer.indexOf("} else if (tabName === 'Meetings') {"),
    renderer.indexOf("} else if (tabName === 'Document Control') {"));
  assert.match(meetingBranch, /\(canCreate \? '<form onsubmit="submitGovernanceForm_\(event, \\\'meeting\\\'\)"/);
  assert.match(meetingBranch, /if \(canEditModule\) meetingTransitionStatuses\.push\('<option>Held<\/option><option>Cancelled<\/option>'\)/);
  assert.match(meetingBranch, /if \(canApproveModule\) meetingTransitionStatuses\.push\('<option>Closed<\/option>'\)/);
  assert.match(meetingBranch, /meetingTransitionStatuses\.length \? '<form onsubmit="submitGovernanceForm_\(event, \\\'meeting-transition\\\'\)"/);
  const backend = body(read('Governance.gs'), 'apiTransitionMeetingRecord');
  assert.match(backend, /targetStatus === 'Closed' \? 'approve' : 'edit'/);
});


test('Document Control UI gates revision creation, edit actions, receipt and approval by exact grants', () => {
  const ui = read('index.html');
  const renderer = body(ui, 'renderGovernanceModule_');
  assert.match(renderer, /tabName === 'Document Control' && \(canEditModule \|\| canApproveModule\)/);
  const documentBranch = renderer.slice(renderer.indexOf("} else if (tabName === 'Document Control') {"),
    renderer.indexOf("} else {", renderer.indexOf("} else if (tabName === 'Document Control') {")));
  assert.match(documentBranch, /\(canCreate \? '<form onsubmit="submitGovernanceForm_\(event, \\\'document\\\'\)"/);
  assert.match(documentBranch, /if \(canEditModule\) documentActionOptions\.push\('<option value="submit">Submit for review<\/option>'\)/);
  assert.match(documentBranch, /if \(canApproveModule\) documentActionOptions\.push\('<option value="approve">Approve<\/option><option value="reject">Reject<\/option>'\)/);
  assert.match(documentBranch, /documentActionOptions\.length \? '<form onsubmit="submitGovernanceForm_\(event, \\\'document-transition\\\'\)"/);
  assert.match(documentBranch, /\(canEditModule \? '<form onsubmit="submitGovernanceForm_\(event, \\\'transmittal-receipt\\\'\)"/);
  const backend = read('Governance.gs');
  assert.match(body(backend, 'apiCreateDocumentRevision'), /assertPermission_\('Document_Control', 'create', projectId\)/);
  assert.match(body(backend, 'apiSubmitDocumentRevisionForReview'), /assertPermission_\('Document_Control', 'edit', projectId\)/);
  assert.match(body(backend, 'apiAcknowledgeDocumentTransmittal'), /assertPermission_\('Document_Control', 'edit', projectId\)/);
  assert.match(body(backend, 'apiApproveDocumentRevision'), /assertPermission_\('Document_Control', 'approve', projectId\)/);
  assert.match(body(backend, 'apiRejectDocumentRevision'), /assertPermission_\('Document_Control', 'approve', projectId\)/);
});


test('Quality Management UI gates creation, edit transitions and approval actions independently', () => {
  const ui = read('index.html');
  const renderer = body(ui, 'renderGovernanceModule_');
  assert.match(renderer, /tabName === 'Quality Management' && \(canEditModule \|\| canApproveModule\)/);
  const qualityBranch = renderer.slice(renderer.indexOf("        } else {", renderer.indexOf("} else if (tabName === 'Document Control') {")),
    renderer.indexOf("\n      }\n      if (tabName === 'Change Management'"));
  for (const form of ['inspection','ncr','quality-action']) {
    assert.match(qualityBranch, new RegExp("\\(canCreate \\? '<form onsubmit=\"submitGovernanceForm_\\(event, \\\\\\\'" + form + "\\\\\\\'\\)"));
  }
  for (const form of ['inspection-result','acceptance','quality-action-verify']) {
    assert.match(qualityBranch, new RegExp("\\(canApproveModule \\? '<form onsubmit=\"submitGovernanceForm_\\(event, \\\\\\\'" + form + "\\\\\\\'\\)"));
  }
  assert.match(qualityBranch, /if \(canEditModule\) ncrTransitionStatuses\.push\('<option>Containment<\/option><option>CorrectiveAction<\/option><option>Verification<\/option>'\)/);
  assert.match(qualityBranch, /if \(canApproveModule\) ncrTransitionStatuses\.push\('<option>Closed<\/option>'\)/);
  assert.match(qualityBranch, /\(canEditModule \? '<form onsubmit="submitGovernanceForm_\(event, \\\'quality-action-transition\\\'\)"/);
  const backend = read('Governance.gs');
  for (const name of ['apiSaveQualityInspection','apiCreateQualityNcr','apiCreateQualityAction']) {
    assert.match(body(backend, name), /assertPermission_\('Quality_Management', 'create', projectId\)/);
  }
  for (const name of ['apiRecordQualityInspectionResult','apiRecordQualityAcceptance','apiVerifyQualityAction']) {
    assert.match(body(backend, name), /assertPermission_\('Quality_Management', 'approve', projectId\)/);
  }
  assert.match(body(backend, 'apiTransitionQualityAction'), /assertPermission_\('Quality_Management', 'edit', projectId\)/);
  assert.match(body(backend, 'apiTransitionQualityNcr'), /nextStatus === 'Closed' \? 'approve' : 'edit'/);
});


test('Deliverables and Approvals generic registry forms exclude final decision outcomes', () => {
  const ui = read('index.html');
  const registryStart = ui.indexOf('const REGISTRY_SCHEMAS');
  const deliverablesStart = ui.indexOf("'Deliverables': {", registryStart);
  const approvalsStart = ui.indexOf("'Approvals': {", deliverablesStart);
  const registryEnd = ui.indexOf("\n    };", approvalsStart);
  assert.ok(registryStart >= 0 && deliverablesStart > registryStart && approvalsStart > deliverablesStart && registryEnd > approvalsStart);
  const deliverables = ui.slice(deliverablesStart, approvalsStart);
  const approvals = ui.slice(approvalsStart, registryEnd);
  const deliverableApprovalField = deliverables.match(/\{ name: 'Approval_Status'[^}]+\}/)?.[0] || '';
  const approvalItemField = approvals.match(/\{ name: 'Approval_Status'[^}]+\}/)?.[0] || '';
  assert.match(deliverableApprovalField, /options: \['Not Submitted', 'Under Internal Review', 'Submitted to Client'\]/);
  assert.doesNotMatch(deliverableApprovalField, /Approved|Rejected/);
  assert.match(approvalItemField, /options: \['Pending Submission', 'Submitted', 'Under Review'\]/);
  assert.doesNotMatch(approvalItemField, /Approved|Rejected/);
  const renderer = body(ui, 'renderControlsRegistryShell');
  assert.match(renderer, /f\.help \?/);
  assert.match(renderer, /approvalWorkflowNotice/);
  assert.match(renderer, /Final approval decisions are not available in this generic Create\/Edit form/);
  const backend = body(code, 'apiSaveProjectControlRecord');
  assert.match(backend, /generic Create\/Edit cannot set or change a final Approval_Status/);
});
