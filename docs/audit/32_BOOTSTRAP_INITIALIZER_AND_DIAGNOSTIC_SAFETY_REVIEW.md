# Fresh Database Bootstrap, Initialization, and Diagnostic Safety Review

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Reviewed ref:** `audit/repository-review`  
**Review type:** Read-only static source inspection  
**Status:** Preliminary; no bootstrap, initializer, diagnostic, or spreadsheet operation was executed.

## Scope

Reviewed `FreshDatabaseInitializer.gs`, `FreshDatabaseAdminBootstrap.gs`, `InitialSetup.gs`, `Security.gs` trusted-administrator storage, `DatabaseSchemaAudit.gs`, and `WbsDiagnostic.gs`. Cross-checked function references across the inspected repository files.

## 1. Fresh database Administrator bootstrap

### Existing controls observed

- Fresh-database initialization requires a manifest explicitly marked authoritative and a matching strict hierarchy/storage mapping.
- The new-spreadsheet initializer creates a separate spreadsheet and reports `bindingState: not_bound`; it does not change the database binding.
- The configured TEST initializer requires a configured owner, an explicit TEST spreadsheet ID, owner verification, a lock, and a completely blank default sheet.
- The first-Administrator bootstrap verifies owner identity, target spreadsheet ownership, exact tab/header inventory, blank identity/auth/audit tables, and the seeded role-permission matrix.
- User rows and the initial audit row are read back after writing.
- On failure, it attempts to remove only the exact inserted rows and restore the trusted-admin allowlist and one-time bootstrap properties.
- It does not create user passwords or sessions.

### PMS-SETUP-002 — Fresh-database bootstrap changes the trusted-admin allowlist of the executing Apps Script project

- **Severity:** High (administrative access boundary / environment isolation).
- **Locations:**
  - `FreshDatabaseAdminBootstrap.gs`, `initializeFirstAdministratorForSpreadsheet_()`, successful bootstrap path around `setTrustedAdminEmails_(nextTrustedEmails)`.
  - `Security.gs`, `setTrustedAdminEmails_()`, which writes `PM_ADMIN_EMAILS` using `PropertiesService.getScriptProperties()`.
- **Observation:** The first-Administrator bootstrap validates and writes the target spreadsheet, but it also reads the trusted-admin allowlist from the executing Apps Script project's Script Properties and appends the configured first-admin email addresses to that project's `PM_ADMIN_EMAILS`. Script Properties belong to the executing Apps Script project, not to the target spreadsheet.
- **Potential impact:** If an owner runs the fresh-database bootstrap from an existing production Apps Script project while targeting a separate fresh spreadsheet, the successful operation can also grant the new database's initial administrator addresses trusted-administrator status in the production script project. Conversely, running it from an unintended project can modify that project's allowlist. No bootstrap was executed and no allowlist was read or changed during this audit.
- **Recommendation:** Separate bootstrap identity storage from the live application allowlist. Prefer a dedicated new Apps Script project for the new database, or an explicit environment/project identity guard that proves the executing Script ID is the intended TEST/new-database project and rejects the production Script ID. Do not append to an existing project's `PM_ADMIN_EMAILS` as an incidental side effect. Require an explicit confirmation of the target Script ID and spreadsheet ID before any bootstrap run.
- **Verification:** In isolated TEST projects, record the executing Script ID and pre-run `PM_ADMIN_EMAILS` value, bootstrap a disposable fresh TEST database, and confirm only the intended TEST project's allowlist changes. Confirm a production Script ID is rejected before any spreadsheet or property write. Test rollback on injected failure.
- **Status:** Confirmed static cross-resource side effect; runtime behavior follows Apps Script Script Properties scope. No live state inspected.

### PMS-SETUP-003 — TEST initializer lacks an independent production-ID deny-list

- **Severity:** Medium to High (destructive initialization target selection; currently blocked by manifest authority).
- **Location:** `FreshDatabaseInitializer.gs`, `initializeConfiguredBlankTestDatabase()`.
- **Observation:** The function checks that `PM_TEST_DATABASE_SPREADSHEET_ID` looks like a spreadsheet ID, verifies owner identity, and refuses the target only when it exactly matches the current `PM_DATABASE_SPREADSHEET_ID`. It does not independently compare the target against a separately configured production spreadsheet ID or require a dedicated environment marker such as `PMS_ENVIRONMENT=TEST`. A missing or incorrect current binding therefore weakens the protection against a TEST property accidentally pointing to a production spreadsheet.
- **Current mitigating control:** `validateFreshDatabaseManifest_()` currently rejects the checked-in manifest because it is not authoritative and hierarchy storage alignment is pending. The initializer therefore cannot currently proceed with the repository's present manifest. This finding describes the guard that would remain relevant if manifest authority is later approved.
- **Potential impact:** If the manifest is later approved and the TEST spreadsheet property is misconfigured, the function could initialize the configured spreadsheet if it is blank and passes the owner checks, even if that spreadsheet is a production asset not currently referenced by the current binding property.
- **Recommendation:** Require an exact TEST environment marker, exact configured TEST Script ID, exact TEST spreadsheet ID, and an independently configured production spreadsheet ID deny-list. Fail closed if any property is missing, inconsistent, or points to production. Apply the same environment guard to fresh admin bootstrap, import, reset, and any initializer. Do not infer TEST status from a property name alone.
- **Verification:** In TEST, prove missing environment marker, wrong Script ID, missing production ID, TEST ID equal to production ID, and bound-ID mismatch all fail before any write. Verify the valid TEST target succeeds only on a disposable blank spreadsheet.
- **Status:** Confirmed static guard gap; currently masked by manifest validation; no initialization executed.

## 2. Duplicate first-Administrator entry point

### Existing observation

Both `FreshDatabaseAdminBootstrap.gs` and `InitialSetup.gs` define a top-level global function named `initializeFirstAdministrator`, but their implementations differ:

- The fresh-database version requires an explicit spreadsheet ID, validates the fresh manifest and spreadsheet, creates user records, writes a bootstrap audit event, and updates the executing script's trusted-admin allowlist.
- The legacy setup version only initializes the executing script's trusted-admin allowlist from `PM_INITIAL_ADMIN_EMAILS` and deletes that one-time property.

Apps Script files share a global namespace. The source tree also contains editor instructions that refer to this function name. There is no evidence in the inspected files of a unique, explicit dispatch mechanism selecting one implementation.

**Status:** Existing duplicate-global finding `PMS-SETUP-001` remains open. Do not run `initializeFirstAdministrator` until the duplicate is resolved in a controlled TEST copy and every editor instruction/caller is updated. Do not rename either implementation without a full reference and execution review.

## 3. Read-only schema audit still depends on fresh-initialization approval

### PMS-DB-001 — Existing finding reaffirmed

- **Location:** `DatabaseSchemaAudit.gs`, first statement of `auditPmsDatabaseSchemaReadOnly_()`.
- **Observation:** The read-only audit calls `validateFreshDatabaseManifest_(PMS_DATABASE_SCHEMA_MANIFEST_)`. That validator rejects a non-authoritative manifest and pending storage alignment. As a result, the read-only diagnostic can fail before it reports the actual spreadsheet's missing tabs, extra tabs, header mismatches, and hierarchy issues.
- **Recommendation:** Split structural manifest parsing from fresh-initialization authorization. A read-only audit should be able to report a pending or non-authoritative schema as a finding; it must never gain authority to initialize or overwrite data.
- **Status:** Previously recorded as PMS-DB-001; reaffirmed by direct source inspection. No spreadsheet was opened.

## 4. Hierarchy audit limitations

The read-only hierarchy audit constructs `Map` indexes from Module, Activity, and Task IDs. Duplicate IDs overwrite earlier map entries. It checks parent references and ancestry but does not independently reject blank or duplicate IDs in every hierarchy table. The progress calculator has stronger uniqueness checks, but that does not make the separate schema audit complete.

This remains covered by `PMS-DB-003`. Extend the schema audit with explicit nonblank/unique checks for Module `Main_WBS_ID`, Activity `Activity_ID`, Task `Sub_Activity_ID`, and Sub-Task `Task_ID`, plus Project ownership.

## 5. Legacy WBS diagnostic utility

### PMS-DIAG-001 — Diagnostic utility hard-codes a project ID and logs a full sample record

- **Severity:** Low to Medium (diagnostic hygiene / potential data exposure through editor logs).
- **Location:** `WbsDiagnostic.gs`, `diagnoseWbsData()`.
- **Observation:** The editor utility hard-codes `PRJ-BSCS`, reads the configured database tables, and logs a full JSON sample record for that project. It also logs the set of Project IDs when there is no matching record. The function names are not referenced by the other inspected source files; this is a source-tree search result, not proof that nobody runs it manually.
- **Potential impact:** An operator may accidentally run the diagnostic against whichever database is configured in the executing script and place full row content or project identifiers into Apps Script execution logs. The fixed Project ID may also be stale or unrelated to the current TEST data.
- **Recommendation:** Before any future use, convert it into a parameterized TEST-only diagnostic, log only approved non-sensitive fields and aggregate counts, and require explicit project selection. Classify the file as a diagnostic candidate, not as safe-to-delete. Check Apps Script editor runbooks and historical operator practices before removing it.
- **Verification:** In a disposable TEST copy, verify that missing/invalid project IDs fail closed and that logs contain only the approved diagnostic summary.

## 6. Client deck output review

The public `ClientDeck.html` template declares language and viewport metadata. It parses the supplied deck JSON from a textarea and builds the DOM with `createElement` and `textContent`; the inspected rendering path does not insert untrusted deck fields through `innerHTML`. The template comments describe contextual escaping of the JSON at the HtmlService template boundary. This is a positive static observation, not a full penetration test of the public token endpoint, token entropy, caching, or all server-side deck fields.

## 7. Required future actions

1. Resolve duplicate global setup function names before asking the owner to run any bootstrap instruction.
2. Separate new-database admin bootstrap from the existing project's trusted-admin Script Property.
3. Add independent TEST/production identity guards to every destructive initializer/import/reset path.
4. Decouple read-only diagnostics from fresh-initialization authority.
5. Strengthen hierarchy uniqueness checks.
6. Restrict diagnostic logs and decide the future of `WbsDiagnostic.gs) only after editor/runbook reference checks.

**No source code, spreadsheet data, Script Properties, trusted-admin allowlists, triggers, or deployments were changed or inspected for live values during this review.**


## Follow-up — public migration wrapper guard

The later P0 maintenance-entry review found that `Database.gs` exposes `runPMSecurityMigration()` as a public Apps Script function. It calls the private migration implementation but is not in `PMS_API_ALLOWLIST_`, is not wrapped by `installApiAuthenticationGuards_()`, and does not itself enforce editor identity or a TEST target. This extends the maintenance-entry risk beyond the fresh-database initializer. See **PMS-SEC-004** and [46 — P0 Maintenance Entry Points, System Settings, and Technical Ledger Review](46_P0_MAINTENANCE_ENTRYPOINTS_AND_TECHNICAL_LEDGER_REVIEW.md). No function was invoked; deployment reachability remains unverified.
