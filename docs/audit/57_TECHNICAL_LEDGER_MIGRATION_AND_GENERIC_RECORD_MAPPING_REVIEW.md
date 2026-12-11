# 57 — Technical Ledger Schema Migration and Generic Record Mapping Review

**Branch:** `audit/repository-review`  
**Source files:** `Database.gs`, `Code.gs`, `Security.gs`, `ChangeSet.gs`, `DatabaseSchemaManifest.gs`, `FreshDatabaseInitializer.gs`  
**Related documents:** 13, 32–35, 46, 54, 56  
**Review type:** Read-only source trace  
**Status:** Static implementation review; no migration or runtime action executed.

## 1. Executive result

Document 56 identified a difference between the two technical ledger schema validators. This review traces the surrounding migration and generic record functions and narrows the finding:

- The Change Set Journal is part of an additive legacy schema migration. The migration appends missing columns to an existing header row, preserving existing column order. Therefore its presence-based validator is plausibly intentional compatibility behavior; exact ordered validation would risk rejecting valid upgraded legacy sheets.
- The API Request Ledger has a dedicated migration that creates a new exact 13-column sheet or accepts only the exact 13-column ordered schema. Its strict validator is consistent with that dedicated contract.
- The more defensible unresolved risk is duplicate physical header names. The additive migration helper does not reject duplicate existing headers, and the generic reader maps headers into a JavaScript object where a later duplicate overwrites an earlier value. The generic update/insert functions have different first-occurrence/each-occurrence behavior. This can make duplicate-column behavior ambiguous.

No live spreadsheet header row or data was inspected. No source changes were made.

## 2. Source mapping

### 2.1 Generic record reader — Database.gs

`getTableRecords_(tabName)`:
- Reads the entire physical header row and all populated data columns.
- Trims each header string.
- Builds one JavaScript object per nonblank row.
- Assigns `obj[header] = val` in physical column order.
- Does not reject duplicate header strings for ordinary tables.
- If a header appears more than once, a later physical column overwrites the earlier object property.
- Special Users `Is_Active` casing compatibility checks a specific ambiguous case; that exception does not provide a general duplicate-header guard.

### 2.2 Generic writers — Database.gs

`insertRecord_(tabName, recordObj)`:
- Reads the physical header row.
- Builds a new row by looking up `recordObj[header]` for each physical column.
- Does not reject duplicate header names; repeated physical headers receive the same object property value.

`updateRecordById_(tabName, idColumn, recordId, updatesObj)`:
- Finds the ID column using `headers.indexOf(idColumn)`, i.e. the first matching physical header.
- Scans rows using that first ID column and rejects zero or multiple matching rows.
- Iterates all physical headers to build updates. If a header is duplicated and the update object contains that name, each matching physical column can be updated.
- The before/after objects are also keyed by header string, so duplicate physical columns collapse into one object property.

`insertRecordWithProvidedId_(tabName, idColumn, providedId, recordObj)`:
- Finds the ID column using the first matching header.
- Checks uniqueness against that physical ID column.
- Writes a row by iterating all headers, so duplicate ID headers may both be populated from the same object property.
- Does not independently reject duplicate header strings.

**Consequence:** Duplicate headers can create inconsistent physical-versus-object representations. The same record may be read using the last duplicate value but located/uniqueness-checked using the first duplicate column.

## 3. Additive schema migration — Database.gs

The reviewed `runPMSecurityMigration_()` defines an internal `ensureSheetAndHeaders(sheetName, headers, createIfMissing)` helper:
1. Finds or creates the sheet according to `createIfMissing`.
2. Reads the existing header row.
3. If blank, writes the supplied headers.
4. Otherwise, finds required names absent from the current header list.
5. Appends missing headers after the current last column.
6. Does not reorder existing columns.
7. Does not reject duplicate existing header names.

This helper is used for the Change Set Journal with its 17 required fields. It is also used for other additive schema changes. This explains why `changeSetAssertJournalSchema_()` checks for the presence of each required field rather than exact ordered equality.

**Compatibility conclusion:** Do not classify presence-based Change Set validation as a defect solely because the manifest lists an order. A legacy sheet with all required fields in a different order can still be valid under name-based record mapping. An exact-order validator would be a breaking migration unless all existing schemas are normalized under a separately approved migration.

## 4. API Request Ledger — dedicated exact migration

`runPMPhase4IdempotencyMigration_()`:
- Creates the ledger sheet with the exact 13 ordered headers if absent.
- Initializes a completely blank sheet with those headers.
- For an existing populated/headered sheet, requires exact column count and exact ordered header equality.
- Rejects mismatch without changing the sheet.

The runtime validator in Security.gs independently requires the same exact 13-field ordered header list. Reset and import preflight also check this exact shape.

This dedicated behavior is consistent with the API ledger's strict fixed schema and its replay-safety requirements.

## 5. Reset and import treatment

### Start Fresh / reset — Code.gs

- Change Set Journal is included in the project-scoped operational reset tabs; its data rows are snapshotted, cleared, and restored if the reset operation fails.
- API Request Ledger is treated separately: its exact ordered schema is checked, all rows/formulas are snapshotted, completed replay responses are invalidated, and the ledger snapshot is restored on reset failure.
- Successful reset preserves the API ledger rows but marks prior COMPLETED responses RESET_INVALIDATED; it does not simply erase the replay history.
- The API ledger is listed among preserved security/technical tables.

### Import — Code.gs

- API Request Ledger is explicitly excluded from ordinary table import, snapshotted separately, and its completed replay responses are invalidated as part of the controlled import boundary.
- Change Set Journal is not excluded by the ordinary `DB_CONFIG.TABS` import loop. It is imported with the other configured tables when source and destination tabs exist and their header arrays match exactly.
- The target ledger is snapshotted for rollback; source/destination change during planning is checked using the source file modification timestamp.

**Open policy question:** Whether Change Set Journal should be imported with the associated Change Requests, approvals, baselines, business records, and audit evidence is not independently stated in the reviewed code comments. Current behavior treats it as an ordinary imported table. Do not change this without tracing full import coverage and recovery semantics.

## 6. Refined finding — PMS-LEDGER-001

**Title:** Generic table access does not reject duplicate physical header names.

**Evidence:**
- Additive `ensureSheetAndHeaders` appends missing names but does not reject duplicate existing names.
- `getTableRecords_` maps each header to an object property; later duplicate headers overwrite earlier values.
- `updateRecordById_` and `insertRecordWithProvidedId_` resolve the ID column using the first occurrence, while object mapping collapses duplicate names.
- The Change Set Journal uses this generic record path.

**Impact:** A table with duplicate headers can be read and mutated inconsistently. For Change Set Journal, duplicated identity or state columns could create ambiguous transaction lookup, stale-state checks, or after-image verification. No actual duplicate sheet was observed; this is a latent integrity risk.

**Classification:** Confirmed source-level validation gap; no runtime defect or live-data corruption reproduced.

**Do not misclassify:** The presence-based Change Set Journal schema check is likely intentional legacy compatibility. It should remain compatible with appended fields unless an approved canonical migration explicitly normalizes physical order.

**Recommended future correction direction (not authorized now):**
- Add a shared, read-only header-integrity validator that rejects blank and duplicate normalized headers before record mapping or mutation.
- Apply it first to technical ledgers and then all canonical tables after compatibility inventory.
- Do not force exact order for legacy additive tables unless a versioned migration explicitly performs and verifies that change.
- TEST duplicate header fixtures, mixed-order valid legacy headers, missing fields, extra nonduplicate fields, and duplicated primary-key columns.
- Preserve exact 13-column API ledger behavior.

## 7. Offline test requirements

1. Generic header normalization rejects blank header names.
2. Generic header validation detects duplicate trimmed names, including casing behavior according to an explicitly approved case policy.
3. Valid reordered Change Set Journal headers remain readable if name-based compatibility is retained.
4. API Request Ledger rejects reordered, extra, missing, or duplicate headers.
5. Reader duplicate-header fixture fails before object construction rather than silently overwriting.
6. ID lookup uses one unambiguous physical ID column.
7. Additive migration appends missing fields without moving existing columns.
8. Reset snapshots and restores Change Set Journal on failure.
9. Reset preserves API ledger and invalidates COMPLETED responses.
10. Import excludes API ledger and invalidates completed responses.
11. Import Change Set Journal behavior is explicitly approved and covered together with related Change Request, approval, baseline, business, and audit records.
12. Tests remain offline and static/pure; do not call Apps Script or Google services.

## 8. Next work

1. Trace all hierarchy save APIs and the common data access helpers, including duplicate/missing ID checks and parent-chain validation.
2. Inventory all table migration/initializer/import/backup/restore paths that can alter headers.
3. Decide whether import should include Change Set Journal or require a dedicated transaction-journal import policy.
4. Reconcile canonical schema authority and the missing JSON source artifact.
5. Add the header-integrity test specification to the static suite; do not implement source changes until review and TEST authorization.

No user action is required now. No source, spreadsheet, Script Properties, trigger, deployment, or production configuration changed. No migration was executed.
