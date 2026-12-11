# 77 — Import, Export, Backup, Reporting and PMO Operations Reconciliation

**Branch:** `audit/repository-review`  
**Review type:** Read-only source revalidation and cross-module roadmap reconciliation  
**Status:** Static source review completed; no backup, import, export, email, trigger, snapshot or escalation operation was executed.

## 1. Scope

Revalidated:
- `Code.gs`: scoped CSV export, report data endpoints, database backup/template/import, executive and portfolio controls, digest generation/dispatch/trigger, escalations and PMO snapshots.
- `Security.gs`: prior API permission/request-contract review as documented in Documents 23, 29 and 41.
- Existing transfer and PMO reviews in Documents 23, 29, 41, 42 and 65.
- Findings PMS-DATA-001/002/010, PMS-SEC-001, PMS-OPS-001, PMS-ESC-001, PMS-REPORT-001 and PMS-LEDGER-001.

No Apps Script function was executed. No spreadsheet, Drive file, Script Property, email, trigger or live record was accessed or changed.

## 2. Database backup, template and import

### Positive controls revalidated
- Backup and template creation are Administrator-gated and use ScriptLock.
- Backup creates a full Google Sheets copy and records a database export audit event. If audit recording fails, the new copy is subject to compensating trash.
- Template generation copies headers rather than project records and includes auxiliary Escalations, PMO_Snapshots and Client_Presentations tables.
- Import checks Administrator authorization before opening the source and again inside the mutation lock.
- Source and target spreadsheet IDs must differ.
- Source/target populated-tab coverage is checked; exact header names/count/order are compared per imported table.
- Source file last-updated time is checked before and after import planning.
- Imported formula-like strings are neutralized.
- Destination values/formulas are snapshotted; a full pre-import backup is created before writes; failures attempt restoration.
- API_Request_Ledger is excluded from ordinary source replacement and completed replay responses are invalidated after import. Change_Set_Journal is imported with the configured business tables.

### Existing safety gates retained
- **PMS-DATA-001:** Start Fresh lacks an independently verified TEST environment/Script ID/spreadsheet target guard.
- **PMS-DATA-002:** Import lacks an independently verified TEST destination guard.
- Neither Administrator authorization nor a backup proves the target is safe. Do not run either operation against production or an unknown target.
- Import is replacement, not a preview-only operation. It has no user-visible dry-run report listing source/target identity, per-tab row counts, schema differences and exact replacement scope.
- Exact headers do not validate primary-key uniqueness, foreign keys, Project ownership, hierarchy ancestry, enums, dates, numeric types or currency.
- The intended retention/import policy for Change_Set_Journal must remain explicit because it is transaction evidence linked to imported Change Requests and approvals.

No new transfer finding was added; Documents 23 and 65 remain the detailed evidence records.

## 3. Export and report contracts

### Positive controls revalidated
- Dataset exports are permission-gated and Project-scoped; workload uses Assigned_Project_ID, while the other scoped datasets use Project_ID.
- CSV strings beginning with formula/control characters are neutralized without converting legitimate numeric values to text.
- Successful exports are audited.
- Missing source tabs are returned in `missingTabs`; the UI warns when the result is incomplete.
- Project module report export has a separate module permission map and Project filter; Team Workload uses Assigned_Project_ID and Project Progress applies a submitter scope for Team Members.
- Portfolio dashboard/controls reads begin from the caller's authorized Project set and apply module-level view permissions. Portfolio totals are returned as unavailable/null when any included Project lacks reliable source coverage rather than presenting partial sums as complete.

### Contract gaps retained
- **PMS-REPORT-001:** Schedule Risk/Cross Module Work readers expect generic milestone/deliverable/permit fields that do not consistently match manifest fields.
- CSV export serializes whole row objects, with a first-seen union of fields; it has no stable ordered field allowlist or explicit schema version. Empty data returns `No_Records` rather than a header-only dataset.
- Project module report export is a distinct response path and field contract. The two export APIs must not be assumed interchangeable.
- Future canonical export registry should define dataset key, canonical entity, permission module, Project ownership field, ordered field list, sensitivity classification and schema version. Preserve legacy downloads through adapters and parity tests.

No new report/export finding was added.

## 4. PMO digest and trigger operations

### Positive controls revalidated
- Digest generation and manual dispatch are restricted to privileged management roles and Project view scope.
- Manual email dispatch writes a `SEND_PMO_DIGEST` audit event after the send. If audit fails after a successful send, the response reports an audit warning rather than falsely claiming the email was not sent.
- Trigger configuration is Administrator-only, locked, stored in Script Properties, and attempts rollback of properties/triggers/audit on failure.
- Existing triggers are not deleted if saved schedule configuration is absent/invalid.
- Scheduled handler checks the event trigger UID against the installed project trigger before dispatch.

### Existing findings retained
- **PMS-DATA-010:** nested trigger configuration uses permissive Boolean/frequency/hour coercion; malformed input can silently become another schedule.
- **PMS-OPS-001:** scheduled dispatch path sends email but does not visibly append the same durable dispatch event that manual dispatch writes and history reads.
- Script Properties were not inspected; no current trigger configuration or recipient list was read. No email was sent and no trigger was created/deleted.

## 5. Escalations and PMO snapshots

### Positive controls revalidated
- Escalation reads are privileged and filter project-specific rows to the caller's authorized Project set; portfolio-scoped blank rows are returned only to global viewers.
- Escalation upsert locks, detects duplicate IDs, prevents changing an existing record's Project owner, audits, and attempts rollback if save/readback fails.
- PMO snapshot captures a point-in-time set of portfolio/project metrics, records actor/time and audit, and attempts compensating deletion if response/audit construction fails.

### Existing findings retained
- **PMS-ESC-001:** Source_Type, Severity and Status are normalized but not constrained to server-side enums; unknown statuses can be counted as open without consistent severity handling.
- **PMS-SEC-001:** `apiGetSnapshotsAndTemplatesData()` includes rows with blank Project_ID or Project_ID = PORTFOLIO without requiring global-viewer authority. A privileged manager with access to only assigned Projects may therefore receive portfolio-wide snapshot metrics. No live snapshot data was accessed and no runtime exposure was reproduced.
- **PMS-SEC-001** must be corrected with a global-viewer check for portfolio snapshots and a fail-closed rule for blank Project_ID unless a documented legacy migration exception is approved.

## 6. Required TEST acceptance

1. TEST-only guards reject missing/incorrect environment, wrong Script ID, production spreadsheet ID, source=target and unknown destination before any write.
2. Import preview accurately reports source/target identity, tabs, row counts, header differences and replacement scope without changing target rows/formulas.
3. Semantic pre-import validator rejects duplicate/blank IDs, missing/foreign references, broken five-level ancestry, invalid enums, dates, numeric fields and currency.
4. Import source stability, formula sanitization, backup creation, per-tab writes, audit failure and full rollback are fault-injected and verified.
5. Change_Set_Journal and API_Request_Ledger import/retention behavior is tested as separate governed transaction evidence.
6. Backup copy is opened and restore-tested only on a disposable TEST spreadsheet.
7. CSV export permission denial, assigned Project scope, global-viewer scope, missing tabs, formula-like text, negative numbers, empty data and stable headers are tested.
8. Project module report export and CSV export field parity is documented without removing fields used by existing clients.
9. Portfolio dashboard and controls tests cover each module permission, restricted module, missing data and no partial totals.
10. Portfolio snapshots are visible only to global viewers; project snapshots only to assigned Projects; blank Project_ID rows are hidden/reconciled.
11. Scheduled digest trigger invalid booleans, frequency, hours, recipient addresses and Project scope are rejected without property/trigger changes.
12. Scheduled email success/failure and audit append outcome produce exactly one traceable dispatch event per attempt; retries cannot send duplicates.
13. Escalation Source_Type/Severity/Status enums, owner identity, project scope and terminal/reopen behavior are enforced.
14. Reports are tested against canonical hierarchy and source table contracts, including PMS-REPORT-001 mismatched field expectations.

## 7. Holistic roadmap reconciliation — Documents 71–77

### Static workstreams completed
- Identity, authorization, assignment and audit: 71.
- Assigned_Role / Project_Role owner clarification: 72.
- Project Register and five-level execution hierarchy: 73.
- Schedule dependency, calendar, CPM and baseline: 74.
- Governance, Change Request, approvals and Change Set: 75.
- Quality Management and EVM: 76.
- Import/export, backup/restore, reports, dashboard, digest, escalation and snapshots: 77.

### Consolidated high-priority remediation clusters
1. **Identity and authorization:** PMS-SEC-003/005/006/007; PMS-AUDIT-002/003; PMS-GOV-001; PMS-QUAL-001.
2. **Canonical schema and migration safety:** PMS-DB-001/002/003; PMS-DOC-001; PMS-NAME-001/002/003; PMS-LEDGER-001; TEST-only guards PMS-DATA-001/002 and PMS-SEC-004.
3. **Five-level execution workflow:** approved H-DEC-11/H-DEC-12; PMS-REL-004/005/006; PMS-DATA-021; PMS-SCH-001; strict field contracts PMS-DATA-003/004/008/013–020.
4. **Financial and EVM integrity:** PMS-EVM-001/002; separate schedule/cost baseline revisions; source ledger, period-control and approval verification.
5. **Reporting and operations:** PMS-SEC-001/002; PMS-REPORT-001; PMS-OPS-001; PMS-DATA-010; PMS-ESC-001; export field and schema contract.

### Implementation gates remain unchanged
- Finish the complete canonical field-level dictionary and deterministic generated runtime projection.
- Reconcile every physical sheet, field, ID/FK and caller against the canonical Project → Module → Activity → Task → Sub-Task hierarchy.
- Verify separate TEST Apps Script project and spreadsheet identities, Script IDs, Script Properties and deployments.
- Establish backup/restore proof and dependency-free offline regression tests.
- Design remediations and obtain explicit source-change approval; any test schema/data mutation requires separate explicit authorization.
- No production deployment, destructive migration/reset/import, paid service, external billable AI or branch merge is authorized.

## 8. Next step

The remaining static operational workstreams have now been reconciled against the existing findings. The next phase should not be more ad hoc source edits. Prepare a prioritized implementation program: dependency order, P0/high-risk fixes, canonical schema completion, offline tests, isolated TEST environment setup, backup/restore, phased refactoring, acceptance gates and rollback plan. Keep source changes on feature branches and retain `main` as protected production baseline.
