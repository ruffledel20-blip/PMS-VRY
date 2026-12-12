# Database Import Target Safety and Preflight Audit

**Work package:** WP-04 dependency review from WP-03  
**Review date:** 2026-12-12  
**Evidence status:** Current-source review; no import or live database access  
**Status:** Import safety gap verified; preflight design specified, not implemented

## 1. Current import endpoint

Code.gs apiImportDatabaseFromGoogleSheet(sourceSpreadsheetId) is restricted to a trusted Administrator through assertDatabaseTransferAdmin_ and reauthorizes under ScriptLock. It parses a source spreadsheet ID, opens that source and sets the destination to getMasterSpreadsheet_(). Database.gs getMasterSpreadsheet_ resolves PM_DATABASE_SPREADSHEET_ID or the editor active spreadsheet. The import endpoint does not read PM_TEST_DATABASE_SPREADSHEET_ID, accept a separate TEST destination, verify that the target differs from the bound WebApp database or require a per-operation confirmation.

If PM_DATABASE_SPREADSHEET_ID currently points to production, the endpoint can replace production tabs after Administrator authorization alone. The binding value was not inspected, so this is a conditional exposure, not a claim that production is currently bound. No import was executed.

## 2. Existing safeguards verified

- Administrator authorization before opening the source, and a second authorization check under ScriptLock.
- Source spreadsheet must differ from the selected target.
- assertDatabaseImportCoverage_ checks for missing populated tabs in either workbook.
- For each tab present in both source and target, the import plan compares header count, order and names.
- Source Drive LastUpdated is compared before and after the plan is captured to reject a source changed during planning.
- Formula-like imported strings beginning with =, +, - or @ are prefixed to remain literal.
- A complete copy of the target spreadsheet is created before tab replacement.
- Target values/formulas are captured in memory for rollback; API_Request_Ledger is separately snapshotted and its completed idempotency responses are invalidated after import.
- A failed write or audit step attempts to restore each target tab and the API ledger; the backup is retained if created.

These controls are valuable and must be preserved. They do not substitute for target isolation or row-level integrity validation.

## 3. Confirmed gaps

1. **No TEST-only target guard (PMS-MIG-003 / DEP-062).** The endpoint writes to getMasterSpreadsheet_ and does not require PM_TEST_DATABASE_SPREADSHEET_ID or reject the currently bound WebApp database.
2. **No explicit operation confirmation.** Administrator authorization is the only action gate; unlike the destructive fresh-reset endpoint, import has no exact confirmation phrase or separate approval record before replacing multiple tabs.
3. **Incomplete manifest coverage.** assertDatabaseImportCoverage_ blocks missing populated tabs, but missing empty tabs may be skipped. Header equality is checked only for tabs present in both workbooks and is not compared to an approved manifest version.
4. **No row-level primary-key or composite-key validation.** Duplicate IDs, missing IDs and duplicate composite identities can enter the destination.
5. **No row-level FK, Project ownership or hierarchy validation.** Module/Activity/Task/Sub-Task ancestry, denormalized ancestry, user assignment pairs, calendar composite versions and cross-ledger references are not preflighted.
6. **No typed Schedule_Dependencies validation.** Raw endpoint IDs, relationship class, allowed edge matrix, duplicate active pairs and cycle integrity are not validated before replacement.
7. **No JSON provenance validation.** EVM source ID arrays, baseline snapshots, document evidence arrays, Change Set Operations_JSON and other JSON payloads are copied without structural or referential reconciliation.
8. **No Change Set Journal validation.** Change_Set_Journal is imported from source, but unique transaction IDs, one-journal-per-request, approved same-Project Change Request, fingerprints, before-image evidence and affected-row provenance pointers are not checked.
9. **No post-write read-back verification.** The endpoint reports the planned row counts and logs success after setValues; it does not reread every table and rerun primary-key/FK/JSON/journal validation.
10. **API Request Ledger special handling is not a full source-ledger migration.** Source ledger rows are intentionally excluded; the target ledger is snapshotted and completed replay responses invalidated. This behavior must be retained and explicitly tested.

## 4. TEST-only destination requirement

The owner-only initializeConfiguredBlankTestDatabase() path uses PM_TEST_DATABASE_SPREADSHEET_ID, verifies owner identity and refuses to initialize the currently bound WebApp database. It only initializes a blank TEST spreadsheet; it does not make apiImportDatabaseFromGoogleSheet safe. The import endpoint must have its own target isolation guard.

Required target contract:

- The rehearsal import target is PM_TEST_DATABASE_SPREADSHEET_ID.
- The TEST target ID must be valid, owner-verified and different from PM_DATABASE_SPREADSHEET_ID.
- The endpoint must not silently fall back to getMasterSpreadsheet_ or the active spreadsheet.
- The source and destination identities, expected schema version, row counts and content fingerprints must be shown in a preflight report.
- The production target remains unreachable from the rehearsal endpoint. A separate production migration/deployment path requires explicit authorization after successful TEST reconciliation.
- No code change or import execution is authorized by this audit.

## 5. Deterministic read-only preflight order

1. **Authorization and destination isolation:** trusted Administrator plus configured owner policy; require PM_TEST_DATABASE_SPREADSHEET_ID; verify target identity and owner; reject target equality with PM_DATABASE_SPREADSHEET_ID; require explicit source/target/row-count confirmation.
2. **Source identity and stability:** verify source identity/access and intended TEST provenance; reject source=target; compute deterministic fingerprints for all included tabs and recheck before any write.
3. **Manifest and table coverage:** require the exact approved manifest version and complete required tab set; compare every header name/order/count against the approved canonical schema. Require the target API_Request_Ledger schema even though source ledger rows are not imported.
4. **Structural and primary-key validation:** validate row width, declared types, requiredness, nonblank table-local primary keys and composite uniqueness, including Project/User assignments, calendar catalog versions, Calendar_Assignment_ID, Change_Set_ID, Change_Request_ID and other journal/ledger keys.
5. **Core hierarchy and Project ownership:** validate Project IDs; Module.Project_ID; Activity.Module_ID; Task.Activity_ID; Sub_Task.Task_ID; denormalized Project/Module/Activity ancestry; immediate-parent constraints; archive state; and every optional Module reference against the same Project. Do not silently repair legacy ancestry.
6. **User and workflow references:** validate User_ID/User_Email pairs, active same-Project assignments, internal/external assignees, approval assignees/delegations, action owners, Quality Acceptance/NCR/Action, document revisions and finance/procurement source links. Preserve actor email/display snapshots as snapshots, not FKs.
7. **Calendar and schedule graph:** validate Calendar_ID+Calendar_Version against exactly one immutable catalog definition and matching hash for every historical assignment; global Calendar_Assignment_ID uniqueness and supersession chain; typed schedule relationship class/endpoints; allowed edge matrix; same-Project membership; active pair uniqueness; unified typed cycle graph; and unclassified legacy rows.
8. **JSON and immutable provenance:** parse every JSON field by declared role (active reference list, immutable snapshot, configuration or audit payload). Validate EVM EV/actual-cost source arrays against globally unique records, Project, cost baseline, revision and cumulative approved periods; validate document/source JSON links; preserve schemaVersion 3 snapshots; validate Change_Set_Journal Operations_JSON, fingerprints, before-image evidence, one-journal-per-request and business-row latest-provenance pointers.
9. **Semantic validation:** apply table/workflow-specific enums, dates, numeric bounds, booleans, currency and requiredness only where confirmed. Preserve workflow-specific statuses, negative schedule leads and historical values. Unconfirmed semantics become explicit review exceptions; no silent normalization.
10. **Preflight report and decision gate:** report blockers, warnings and review exceptions; per-table row counts; key conflicts; FK failures; hierarchy mismatches; JSON exceptions; source/target fingerprints and expected impact. No write is permitted while any blocker remains. Administrator confirms the exact TEST source and target after reviewing the report.
11. **Backup and staged write:** create and verify a complete target backup; preserve API_Request_Ledger and invalidate only completed replay responses under a documented rule; import into an isolated TEST spreadsheet rather than the currently bound WebApp database; write tables in dependency order under lock.
12. **Post-write verification and rollback:** reread every table; compare row counts and deterministic hashes; rerun PK/FK/hierarchy/calendar/schedule/JSON/journal validation; verify audit and API ledger state. If any check fails, restore the complete backup and verify restored hashes before reporting rollback success.

## 6. Related control records

- PMS-MIG-002 / DEP-050 / XWP-008 / TST-REF-003 — row-level import integrity preflight.
- PMS-MIG-003 / DEP-062 / TST-MIG-002 — TEST destination isolation and production protection.
- TST-MIG-003 — import read-back verification and rollback.
- TST-DEP-001 — migration rollback rehearsal.

## 7. Evidence boundary

All findings are based on current repository source. The actual PM_DATABASE_SPREADSHEET_ID and PM_TEST_DATABASE_SPREADSHEET_ID values were not inspected. No spreadsheet was opened or modified, no import was run and no production data or binding was touched.