# 65 — Hierarchy Archive/Delete and Database Transfer Safety Trace

**Branch:** `audit/repository-review`  
**Source files:** `Code.gs`, `Database.gs`, `ChangeSet.gs`, `Security.gs`  
**Related documents:** 11, 23, 31–35, 46–48, 54–64  
**Review type:** Read-only source trace  
**Status:** Static implementation review; no backup, import, reset, archive, restore or delete action was executed.

## 1. Executive result

The reviewed hierarchy lifecycle paths are designed to preserve references:
- Module and Activity archive blocks active children and checks cross-module references.
- Task archive blocks active Sub-Tasks; Task/Sub-Task archive checks Progress, Quality, Acceptance, EVM, Unified Action and active dependency references.
- Restore re-resolves parent ancestry and refuses missing/archived/inconsistent parents.
- Hard deletion for Module/Activity reuses Change Set cross-module delete-safety checks and recalculates progress with rollback.
- Start Fresh clears Project_Assignments and project operational data but preserves Users, credentials, sessions, permissions, settings, audit history and API Request Ledger; Change_Set_Journal is cleared with operational tables.
- Import excludes API Request Ledger, imports Change_Set_Journal with configured tables, creates a pre-import backup, verifies source stability, and restores captured sheet snapshots on failure.

New finding PMS-DATA-020: three archive APIs use JavaScript truthiness for archiveFlag rather than requiring a Boolean. A string value such as `"false"` is truthy and therefore archives instead of restores. Current UI callers pass Boolean values, but the server contract is not strict.

## 2. Module and Activity archive/delete

`apiSetWbsRecordArchived` supports Module (`main`) and Activity:
- Requires privileged WBS edit permission and active Project.
- Module archive rejects active Activity, Task or Sub-Task descendants.
- Activity archive rejects active Task or Sub-Task descendants.
- Archive checks cross-module WBS references and Unified Action references.
- Restore re-resolves parent Module/Project ancestry; archived Project blocks Module restore.
- Writes Is_Archived, audit event, and recalculates project progress with compensation.

`apiDeleteWbsRecord`:
- Requires privileged WBS delete permission and active Project.
- Module deletion invokes Change Set scope deletion safety; Activity deletion invokes schedule deletion safety.
- Cross-module reference checks include financial, workload, risk, quality and EVM paths through ChangeSet validation.
- Deletion is audited; progress denominator is recalculated and deleted record/audit state is restored if recalculation fails.

## 3. Task and Sub-Task archive/restore

`apiArchiveExecutionRecord` accepts legacy record types:
- `SUB_ACTIVITY` → Task in Sub_Activities / Sub_Activity_ID.
- `TASK` → Sub-Task in Tasks / Task_ID.

Archive rules:
- Task cannot be archived while active Sub-Tasks remain.
- Matching references in Progress Updates, Quality Inspection, Quality NCR and Quality Acceptance block archive unless the acceptance is in a terminal excluded status.
- Earned Value references block archive unless rejected.
- Unified Action references block archive.
- Active schedule dependencies block archive; foreign/missing Project ownership of a matching dependency/reference blocks rather than being ignored.
- Project ownership and archive state are checked under ScriptLock.

Restore rules:
- Task parent Activity and Module are re-resolved and stored Module ancestry must agree.
- Sub-Task legacy Parent_Type/Parent_ID is resolved; stored Module/Activity/Task ancestry must agree with the resolved parent.
- Restore writes refreshed ancestry, Is_Archived=false, Updated_By/Updated_At, audit and progress rollup; failure invokes guarded rollback.

## 4. Archive Boolean boundary — PMS-DATA-020

The following server endpoints use archiveFlag in truthiness conditions without a strict Boolean type check:
- `apiArchiveProject(projectId, archiveFlag, reason)`
- `apiSetWbsRecordArchived(recordType, recordId, projectId, archiveFlag, reason)`
- `apiArchiveExecutionRecord(recordType, recordId, projectId, archiveFlag, reason)`

Examples:
- Boolean `false` correctly requests restore.
- String `"false"` is truthy in JavaScript and therefore follows the archive branch.
- String `"0"`, `"no"`, and arbitrary nonempty text are also truthy.

UI callers currently pass Boolean values, so ordinary click paths are correct. However, the server API boundary accepts unambiguous typed values only by convention, not enforcement.

**Impact:** A malformed/legacy caller payload can archive a record when it intended to restore. The inverse ambiguity may cause unexpected lifecycle changes. This is especially important because archive blocks active child/reference relationships and can make records disappear from normal readers.

**Classification:** Confirmed source-level input validation gap; no runtime request was sent and no record was changed.

**Recommended correction direction (not authorized now):** Require `typeof archiveFlag === 'boolean'` at the start of each endpoint; reject strings/numbers/null. Preserve Boolean UI payloads. Add offline tests for true/false and rejection of `"false"`, `"true"`, 0, 1, null and undefined. Do not silently coerce.

## 5. Start Fresh database reset

`apiStartFreshDatabase`:
- Requires exact confirmation text `START FRESH`.
- Reauthorizes Administrator inside ScriptLock.
- Captures row values and formulas for every reset tab.
- Creates a full spreadsheet backup copy before clearing.
- Clears Project_Assignments, Projects, Module/Activity, dependencies, baseline, Progress Logs, weekly reports, project operations, Tasks/Sub-Tasks, calendar assignments, change/approval, governance, Quality, EVM, Change_Set_Journal and client-deck/PMO snapshot tables when present.
- Preserves Users, Auth_Credentials, Auth_Sessions, Role_Permissions, System_Settings, Audit_Logs and API_Request_Ledger.
- API ledger exact 13-column schema is checked; COMPLETED replay responses are invalidated, not deleted.
- On failure, restores captured values/formulas and ledger snapshot, removes failed audit evidence, retains backup if created.
- No independent TEST-only Script ID/environment/production deny-list guard is visible in the reviewed endpoint. PMS-DATA-001 remains open; never invoke in production.

## 6. Backup and import

### Backup copy
`apiCreateDatabaseBackupCopy`:
- Administrator-only; ScriptLock.
- Creates full Google Sheets copy in Drive.
- Writes audit event with backup ID/name.
- If audit fails, attempts to trash created copy and remove failed audit evidence.

### Import coverage
`assertDatabaseImportCoverage_`:
- Requires all configured populated tabs to exist on both source and target.
- Excludes API Request Ledger from ordinary import coverage.
- Checks additional PMO snapshot/escalation/client-deck tabs.

### Import plan and mutation
`apiImportDatabaseFromGoogleSheet`:
- Administrator authorization before opening source and again inside lock.
- Rejects source=target.
- Checks source file last-updated timestamp before and after plan capture.
- Requires exact physical header arrays between source and target for every imported tab.
- Sanitizes imported strings beginning with formula/control characters by prefixing apostrophe.
- Snapshots destination values/formulas for rollback.
- Excludes API Request Ledger from ordinary table import; validates/snapshots target ledger separately and invalidates completed replay responses after successful import.
- Imports Change_Set_Journal as an ordinary configured table.
- Creates full pre-import backup before writing.
- Restores each destination sheet and ledger snapshot if any write/audit step fails.

**Open policy:** Change_Set_Journal is imported together with related business, Change Request, approval and audit tables. This may be correct for a complete database restore, but the intended cross-table transaction-journal policy should be explicitly approved and tested.

**Safety gap:** Import has no visible TEST-only destination/script/environment guard in the reviewed endpoint. PMS-DATA-002 remains open; do not run against production or unknown target.

## 7. Cross-table lifecycle and identity preservation

- Project archive does not cascade-delete or regenerate hierarchy IDs; active child records remain stored but are hidden by archived Project readers/mutation guards until Project is restored.
- Module/Activity/Task/Sub-Task archive is explicit and reference-aware.
- Hard deletion is more restrictive and uses Change Set cross-module checks.
- User project assignment history is preserved; user deletion is blocked when assignment history exists (Document 64).
- Database reset clears Project_Assignments intentionally but preserves Users/auth and audit history; backup and rollback are required.
- Import replaces configured data as a set and separately invalidates idempotency replay responses.

## 8. Offline acceptance tests

1. Module archive rejects active Activity/Task/Sub-Task descendants.
2. Activity archive rejects active Task/Sub-Task descendants.
3. Task archive rejects active Sub-Tasks.
4. Every archive reference is Project-scoped; missing/foreign owner blocks.
5. Accepted Quality references block archive except explicitly terminal states.
6. EVM submitted/approved evidence blocks archive; rejected evidence behavior is explicit.
7. Active dependency blocks archive; inactive dependency may remain.
8. Restore revalidates parent chain and stored ancestry for every hierarchy entity.
9. Delete reuses Change Set safety validation and restores record/audit if rollup fails.
10. All three archive endpoints accept Boolean true/false only; reject string/number/null inputs.
11. Start Fresh tab inventory includes operational hierarchy/Quality/EVM/Change Set and excludes identity/auth/settings/audit/API ledger.
12. Reset invalidates completed idempotency responses and restores snapshots on failure.
13. Import excludes API ledger, imports Change Set Journal, validates exact headers and source stability, backs up and rolls back.
14. Import/reset require verified TEST-only guard before any runtime test.
15. Tests are offline/static only; no Apps Script or live spreadsheet call.

## 9. Next work

1. Review canonical manifest source authority and exact header compatibility across initializer/migration.
2. Finish cross-module report/export/reader census and identify any remaining table fields with no owner.
3. Finalize PMS-DATA-020, PMS-DATA-001/002, PMS-LEDGER-001 and outstanding owner decisions.
4. Implement dependency-free offline tests and run only locally after Node availability is confirmed.
5. Verify separate TEST Apps Script project and spreadsheet before any runtime mutation; obtain explicit approval.

No user action is required now. No backup, import, reset, archive, restore, delete, or deployment was executed. No source, spreadsheet, Script Properties, triggers, or production configuration changed.
