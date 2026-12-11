# 126 — PMS-VRY Environment Target Selection — Source-Level Isolation Review

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Branch:** `audit/repository-review`  
**Status:** Source review completed against the audit branch; live Apps Script configuration and spreadsheet binding remain unverified  
**Safety:** Repository source inspection only. No Apps Script project was opened or executed. No spreadsheet was accessed. No Script Properties, deployments, triggers, credentials or production data were read or changed.

## 1. Scope and inspected source

Reviewed source files from `audit/repository-review`:
- `Database.gs` — `getMasterSpreadsheet_()` and `getMasterSpreadsheetId_()`
- `DatabaseSchemaAudit.gs` — `auditPmsDatabaseSchemaReadOnly_(spreadsheetId)`
- `FreshDatabaseAdminBootstrap.gs` — first-Administrator bootstrap target selection
- `FreshDatabaseInitializer.gs` — TEST blank-database initializer
- `Code.gs` — `apiImportDatabaseFromGoogleSheet(sourceSpreadsheetId)`
- `Security.gs`, `InitialSetup.gs` and additional Script Properties usages in `Code.gs`

The reviewed source blob SHAs:
- `Database.gs`: `c28b30830499fd75019b2d094eefc797baa9411d`
- `DatabaseSchemaAudit.gs`: `f87ce9e1a536449c9ce784e1159cd2482b807cd3`
- `FreshDatabaseAdminBootstrap.gs`: `91f6f9a7b1aa99460ccfb5f916f36f4035780610`
- `FreshDatabaseInitializer.gs`: `95ee1ee04c961520d8da82ccd0a7fc253c8610ce`
- `Code.gs`: `0531ce3706fa77fa894a5bec81caea1532874b84`
- `Security.gs`: `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`
- `InitialSetup.gs`: `ec0ccbc9104d18ff51d15ef144037f2c89c9d81c`

## 2. Confirmed source behavior

### 2.1 Main database resolver

`getMasterSpreadsheet_()` reads `PM_DATABASE_SPREADSHEET_ID`. If populated, it validates ID syntax, opens that exact ID, verifies the returned ID and fails if it cannot open it. This is useful fail-closed behavior for malformed or inaccessible configured IDs.

However, it does **not** compare the configured ID with an immutable environment-specific allowlist or environment marker. Any syntactically valid configured spreadsheet ID accessible to the executing identity can be selected. The resolver also falls back to `SpreadsheetApp.getActiveSpreadsheet()` when the property is empty, without checking that the active container is the expected spreadsheet for the current environment.

Consequently, container-bound project creation and separate empty Script Properties do not yet enforce Development/TEST/Production separation at the application level. This is a distinct main-database target guard gap; it does not duplicate the narrower schema-audit override finding WBS-R-025.

### 2.2 Read-only schema audit

`auditPmsDatabaseSchemaReadOnly_(spreadsheetId)` accepts a caller-supplied ID, or falls back to `PM_TEST_DATABASE_SPREADSHEET_ID`. It verifies configured owner identity and spreadsheet file ownership, but the ordinary audit entry point does not require the target ID to equal the configured TEST spreadsheet ID.

This confirms the already-recorded WBS-R-025. Retain that finding; do not create a duplicate. A read-only audit is still data access.

### 2.3 First-Administrator bootstrap

The generic `initializeFirstAdministrator(databaseSpreadsheetId)` accepts an explicit target and checks owner identity, target syntax, target ownership, exact manifest tabs/headers, and whether the target is either a guarded fresh database name or the explicitly configured TEST spreadsheet. It refuses a target equal to the currently configured `PM_DATABASE_SPREADSHEET_ID`.

This is not yet a complete environment boundary: the TEST allowance depends on the value of `PM_TEST_DATABASE_SPREADSHEET_ID`, and the generic explicit-target path is not intrinsically tied to a verified TEST project identity. Do not execute this function until the project identity, target guard and fresh-database authorization contract are reconciled.

### 2.4 Blank TEST database initializer

`initializeConfiguredBlankTestDatabase()` uses `PM_TEST_DATABASE_SPREADSHEET_ID`, checks owner identity, rejects a target equal to the configured main database ID, rechecks configuration under lock, verifies file ownership, and requires exactly one completely blank default `Sheet1` before initializing.

These are useful safeguards. However, the function does not independently prove that it is running in the TEST Apps Script project, nor does it compare a trusted immutable environment marker and expected TEST ID. It therefore needs the common environment identity/target guard before use.

### 2.5 Database import

`apiImportDatabaseFromGoogleSheet(sourceSpreadsheetId)` accepts a caller-supplied source spreadsheet ID, authorizes a database-transfer administrator, opens the source, resolves the target through `getMasterSpreadsheet_()`, and rejects source=target. This is an intentional transfer workflow, not ordinary database resolution. Its source authorization and environment restrictions must be separately included in the import/transfer threat model; do not silently treat any accessible source ID as TEST-safe.

### 2.6 Script Properties inventory observations

The inspected files read or write the following property keys (not an exhaustive repository-wide guarantee):
- `PM_DATABASE_SPREADSHEET_ID`
- `PM_TEST_DATABASE_SPREADSHEET_ID`
- `PM_DATABASE_BINDING_OWNER_EMAIL`
- `PM_ADMIN_EMAILS`
- `PM_INITIAL_ADMIN_EMAILS`
- `PM_INITIAL_ADMIN_NAMES_JSON`
- `PRESENTATION_SITE_URL`
- `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION`
- `PMS_ALLOW_BILLABLE_GEMINI_USAGE`
- `GEMINI_API_KEY`
- `GOOGLE_OAUTH_CLIENT_ID`
- `PHASE17_PROP_KEY_` (constant-backed key; resolve its literal value during the complete configuration inventory)

This is an initial source-derived inventory, not a final canonical property contract. Do not copy secret values into repository documentation.

## 3. New finding

| Finding | Priority | Description | Status |
|---|---|---|---|
| WBS-R-027 | P0 | Main database resolver does not enforce environment-specific target identity. A configured `PM_DATABASE_SPREADSHEET_ID` is accepted after syntax/open/identity checks without matching a trusted expected ID for the current project; when absent, active-container fallback is accepted without an environment identity check. This leaves cross-environment database selection dependent on manual property correctness and container setup rather than a fail-closed application guard. | OPEN |

WBS-R-027 is separate from WBS-R-025:
- WBS-R-025 is the explicit-ID bypass in the read-only schema audit.
- WBS-R-027 is the general application database resolver's missing environment-specific target enforcement.

## 4. Recommended architecture

Implement one shared, fail-closed environment/database target resolver before any runtime setup:
1. Establish an explicit immutable environment identity for each Apps Script project (Development, TEST or Production) using a documented configuration contract.
2. Resolve the one allowed spreadsheet ID for that environment; reject missing, malformed, unexpected or conflicting values.
3. For a container-bound project, compare `getActiveSpreadsheet().getId()` with the expected environment spreadsheet ID whenever active-container context is used.
4. Require every explicit spreadsheet ID argument to be validated against the operation's permitted target class. Ordinary TEST operations must accept only the exact TEST ID.
5. Keep separately authorized transfer/import and fresh-database creation workflows explicit, narrow, owner-controlled and independently audited.
6. Ensure the same guard is used by APIs, scheduled jobs, menus, triggers, schema audit, bootstrap, initialization, migration, backup/restore and maintenance operations.
7. Fail closed if any environment marker, expected ID, active-container ID or property conflicts.
8. Add offline unit tests for cross-environment ID substitution, missing properties, malformed IDs, active-container mismatch, explicit override, and every privileged target-selection path.

Do not use the database owner email, spreadsheet name, a prefix, or a project display name as the sole environment identity. Names and owner identity are useful additional checks, not immutable environment authorization.

## 5. Readiness and next work

The source review identifies a real blocker to environment setup. The owner-provided IDs, separate Script IDs, owner-reported empty Script Properties and owner-confirmed bound-project creation are recorded, but the application does not yet contain a shared environment-specific database target guard.

**No Script Properties should be populated and no Apps Script functions should be executed yet.** First complete the repository-wide configuration/target-consumer inventory, reconcile WBS-R-025 and WBS-R-027 into the master remediation plan, define the shared guard contract and tests, and only then prepare an owner-reviewed TEST-only configuration procedure.

No application source was changed. No spreadsheet or live Apps Script configuration was accessed.