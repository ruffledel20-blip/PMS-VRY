# 121 — WP-01 Schema Audit Gate and Repository Test-Asset Verification

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Source commit reviewed:** `f257b3329ff2a9df9a001a6e95206413f9c89a7d`  
**Related findings:** WBS-R-024, WBS-R-025  
**Related documents:** 32, 66, 109, 116, 120  
**Status:** Source verification completed; findings remain OPEN  
**Safety:** Read-only GitHub source/tree inspection only. No Apps Script runtime, spreadsheet, Script Properties, triggers, deployment, TEST or production environment was accessed or changed.

## 1. Verification scope

Reviewed:
- `DatabaseSchemaAudit.gs`
- `FreshDatabaseInitializer.gs`
- `FreshDatabaseAdminBootstrap.gs`
- `DatabaseSchemaManifest.gs`
- Existing WBS-R-024/WBS-R-025 descriptions in Document 109
- Recursive repository tree at the source commit

## 2. WBS-R-024 — schema audit is coupled to fresh-initialization approval

**Verified source behavior**

`auditPmsDatabaseSchemaReadOnly_(spreadsheetId)` begins by calling `validateFreshDatabaseManifest_(PMS_DATABASE_SCHEMA_MANIFEST_)`.

The validator rejects the manifest unless `authoritativeForFreshInitialization === true`, and also enforces the strict target storage mapping and exact 47-table inventory. The current runtime manifest declares `authoritativeForFreshInitialization: false` and `storageAlignmentStatus: PENDING`.

Therefore the read-only audit cannot independently use the current draft manifest to reach its tab/header/hierarchy comparison. This confirms the circular gate already recorded as WBS-R-024.

**Required disposition**

Create a separate structural manifest validator for read-only comparison. It may validate shape, unique table keys/names, ordered nonblank headers and hierarchy declarations while clearly marking the manifest as draft/non-authoritative. It must not grant fresh-initialization authority. Keep the initializer's stricter approval gate unchanged.

## 3. WBS-R-025 — explicit spreadsheet ID is not a TEST identity guard

**Verified source behavior**

The audit chooses its target using:

- the explicit `spreadsheetId` argument, if supplied; otherwise
- `PM_TEST_DATABASE_SPREADSHEET_ID`.

It validates the ID format and checks that the target spreadsheet exists and is owned by the configured database owner. It does not independently compare the supplied target ID with the configured TEST ID, nor verify a TEST-specific environment marker before opening the spreadsheet.

The function is read-only, but an owner-owned production spreadsheet ID supplied explicitly could pass these checks and be read. This is inconsistent with the stated rule that this audit must not access production data.

**Required disposition**

For the ordinary TEST audit entry point, require the target ID to equal the configured TEST spreadsheet ID. Do not allow an arbitrary explicit ID to override that binding. If a separate owner-authorized audit of another environment is ever required, make it a distinct, conspicuously named operation with a separate approval and safety contract; do not weaken the ordinary TEST guard.

Keep ownership verification as an additional check, not as a substitute for environment identity.

## 4. Read-only behavior and data exposure

The reviewed audit code does not write to the spreadsheet, change Script Properties, bind a database, initialize tabs or alter deployments. It reads tab names, headers, row counts and hierarchy records for the four execution tables.

The returned hierarchy issues contain record identifiers and validation descriptions rather than dumping full record objects. Nevertheless, reading a spreadsheet is still data access; the TEST-only identity guard is required even when the operation is read-only.

## 5. Repository test-asset inventory

The recursive tree at the reviewed commit contains the 16 root-level application source/template files and the audit documentation. The tree search returned no:
- canonical JSON schema under `docs/modernization/`;
- package/test manifest;
- test directory or checked-in automated test files.

This does not prove that no tests exist outside the repository or in an external Apps Script project. It does establish that an offline, repository-contained automated test harness was not present in the inspected tree.

**Required disposition**

Before implementation, add the agreed offline Node built-in test harness and deterministic schema generator as a separately reviewed deliverable. Tests must include:
- draft-manifest structural validation versus fresh-initialization authorization;
- rejection of arbitrary/non-TEST spreadsheet IDs by the ordinary audit entry point;
- exact 47-table and ordered-header validation;
- hierarchy parent/ancestry positive and negative fixtures;
- deterministic JSON-to-runtime projection parity;
- proof that tests do not invoke Google services or mutate external state.

## 6. Findings and closure state

| Finding | Priority | Verification result | Status |
|---|---|---|---|
| WBS-R-024 | P2 | Confirmed: audit calls fresh-initialization validator before read-only comparison | OPEN |
| WBS-R-025 | P2 | Confirmed: explicit ID is owner-checked but not required to match configured TEST ID | OPEN |
| Test harness readiness | P1 readiness dependency | No repository-contained test harness found in inspected tree | OPEN as implementation gate; no duplicate product finding created |

No new duplicate finding is created. This pass adds exact source confirmation and test-asset evidence to the existing register.

## 7. Work-package impact

WP-01 remains OPEN and is not ready for TEST execution. The next preparation work is:
1. Reconcile WBS-R-024 and WBS-R-025 into the consolidated readiness register.
2. Complete the full 771-header semantic dictionary and canonical JSON source.
3. Define and add the offline schema generator/test harness after dictionary coverage is sufficient.
4. Obtain explicit approval before any read-only TEST environment verification.
5. Verify TEST project, spreadsheet, deployment and Script Properties are independent before accessing TEST data.

No application source edit, test execution, spreadsheet read/write, migration, deployment, merge or production action was performed.
