# 46 — P0 Maintenance Entry Points, System Settings, and Technical Ledger Review

## 1. Scope and safety

Read-only static review of public Apps Script maintenance/trigger entry points, system settings exposure, Audit_Logs read scope, API_Request_Ledger, and Change_Set_Journal.

- Branch: `audit/repository-review`
- Files: `Security.gs`, `Code.gs`, `Database.gs`, `DatabaseSchemaManifest.gs`, `ChangeSet.gs`, `Governance.gs`, `FreshDatabaseInitializer.gs`, `FreshDatabaseAdminBootstrap.gs`, `InitialSetup.gs`.
- No maintenance function, migration, API, trigger, or journal operation was invoked.
- No spreadsheet, Script Property, trigger, deployment, or production record was accessed or changed.

## 2. High-priority finding

### PMS-SEC-004 — Public schema-migration wrapper is outside the authenticated API guard

- **Severity:** High (potential unauthenticated maintenance execution; deployment access determines exposure).
- **Area:** Apps Script RPC surface / database migration / authorization.
- **Evidence:**
  - `Database.gs` exposes public `runPMSecurityMigration()`, which directly calls `runPMSecurityMigration_()`.
  - The private implementation creates a Drive backup and performs additive schema changes, legacy assignment backfill, and permission seeding against the spreadsheet returned by `getMasterSpreadsheet_()`.
  - The function comment says the wrapper is an Apps Script editor entry point and must be run only against a disposable TEST copy.
  - `Security.gs` defines `PMS_API_ALLOWLIST_` and `installApiAuthenticationGuards_()`; the wrapper is not in the allowlist, and the guard installer wraps only allowlisted API functions.
  - The wrapper itself does not check the active/effective editor identity, trusted Administrator context, `PMS_ENVIRONMENT`, expected TEST Script ID, configured TEST spreadsheet ID, or a production spreadsheet deny-list.
- **Potential impact:** Apps Script public server functions can be callable from the browser through `google.script.run` unless they are private (trailing underscore) or otherwise protected. If the deployed web app exposes this project to a caller and executes as an identity with database/Drive write access, a caller may be able to invoke the migration outside the intended editor-only workflow. The migration is additive rather than a data reset, but it can create a backup, add sheets/columns, backfill project assignments, and seed permission rows in the currently configured database. Actual deployment access and execution identity were not inspected, so exploitation is not established.
- **Required remediation:** Remove the public browser-callable wrapper or make it an editor-only operation with a fail-closed active/effective identity check and an independently verified TEST Script ID + TEST spreadsheet ID + production deny-list. Keep the implementation private. Also inspect every public Apps Script function that performs maintenance or configuration writes; do not rely on comments or function naming as access control. A global authenticated dispatcher should expose only explicitly approved APIs.
- **Verification:** In a separate TEST project, inventory every public function and attempt direct `google.script.run` calls as unauthenticated, ordinary project user, project manager, and trusted Administrator. Confirm maintenance functions are unreachable from the browser and editor-only functions reject non-owner identities. Verify the migration target identity before allowing any test execution. Do not invoke this function in the current or production project.
- **Status:** Confirmed static absence of an authentication/TEST guard on the public wrapper and confirmed exclusion from the API allowlist; actual browser reachability and impact depend on deployment settings and remain unverified.

## 3. Other maintenance and trigger entry points

### Phase 4 idempotency ledger migration

`runPMPhase4IdempotencyMigration_()` is private by its trailing underscore. It uses a script lock and validates an existing ledger's exact header count/order before returning; it creates the tab only when missing or initializes a completely empty sheet. Its comment says it is for an explicitly selected non-production TEST spreadsheet, but the function itself does not independently verify TEST environment, Script ID, target spreadsheet ID, or production deny-list. It is not browser-callable through the ordinary public Apps Script RPC naming rule, but remains an editor-run write operation. Treat it as TEST-only by enforced guard, not comment alone.

### Fresh database initialization and first-Administrator bootstrap

- `initializeConfiguredBlankTestDatabase()` checks configured owner identity, configured TEST spreadsheet ID, rejects the currently bound WebApp database, verifies spreadsheet ownership, and requires a completely blank default sheet before initialization. The current manifest is non-authoritative and blocks initialization before writes.
- `initializeConfiguredTestAdministrator()` and `initializeFirstAdministrator(databaseSpreadsheetId)` call a private helper that verifies configured owner/effective identity and the target database conditions. Its acceptance still depends on the manifest approval gate and deployment identity behavior.
- `InitialSetup.gs` and `FreshDatabaseAdminBootstrap.gs` both define a public global function named `initializeFirstAdministrator` with different semantics. This remains PMS-SETUP-001; do not invoke either until the duplicate global is resolved and all editor instructions/callers are inventoried.
- Preserve the previously recorded PMS-SETUP-002 and PMS-SETUP-003. The trusted admin allowlist lives in the executing Script Properties namespace, and TEST initializer safeguards must not be assumed to protect other migration entry points.

### Scheduled digest trigger

`runScheduledPmoDigestTrigger(e)` is public because Apps Script needs a trigger handler, but it checks for a nonblank trigger UID and confirms that the UID matches an installed trigger whose handler is the expected function before calling the private worker. This is a positive control. Preserve it and test that direct browser calls without a genuine trigger event fail before email dispatch.

## 4. System_Settings contract

The manifest declares `System_Settings` as a two-column key/value table:

- `Setting_Key`
- `Setting_Value`

The inspected bootstrap path reads this table and exposes only the explicitly allowlisted `enable_financial_module` preference to the browser. It does not serialize the entire settings table. No general browser-facing settings writer was found in the reviewed `Code.gs`, `Security.gs`, `Database.gs`, or `Governance.gs` paths.

This is a positive data-minimization observation, not proof that no writer exists anywhere in the repository. Complete the reader/writer inventory across all files and Script Properties before assigning final sensitivity or ownership. Keep billable Gemini flags and API credentials in Script Properties, never in client-visible settings; both billable Gemini gates remain disabled unless explicitly approved.

## 5. Audit_Logs read scope

The inspected executive dashboard reads Audit_Logs but returns audit entries only when `ctx.isAdmin === true`. Other roles receive an empty audit list. The role policy also denies the Audit_Logs module to Project Director, Project Manager, Assistant Project Manager, Management, Client, and Project Team Member. The admin response is not project-filtered because the trusted Administrator is the global audit viewer.

No obvious non-Administrator audit-log disclosure was found in this inspected path. This does not replace a full UI, export, alternate-reader, or direct-RPC caller inventory. Preserve Admin-only audit access and sensitive-value redaction.

## 6. API_Request_Ledger controls

The manifest and runtime code agree on the 13-column ledger:

`Request_ID`, `Scope_Key`, `Endpoint`, `Actor_ID`, `Project_ID`, `Idempotency_Key`, `Payload_Fingerprint`, `Status`, `Response_JSON`, `Created_At`, `Updated_At`, `Expires_At`, `Failure_Message`.

Observed controls:

- The runtime accessor requires exact header count and exact ordered header names; mismatch blocks mutation.
- A keyed mutation requires a safe 16–128 character key and uses a script lock.
- Scope includes actor, endpoint, project, and normalized key; payload uses canonical JSON fingerprinting.
- Missing/duplicate Request_ID or Scope_Key blocks mutation.
- The IN_PROGRESS reservation is written and read back before the business operation executes.
- Completion is written and verified; same key/payload can replay the stored response.
- Changed payload conflicts; IN_PROGRESS/indeterminate states block blind replay.
- Responses exceeding the 40,000-character limit are marked INDETERMINATE rather than replayed unsafely.
- Retention is 90 days; cleanup removes at most 20 expired completed/reset-invalidated rows per request and does not prune in-progress/indeterminate records.
- Reset/import invalidates completed replay responses before replacing operational data.

These controls support the document 44 census. Remaining tests are free local/static and isolated TEST cases for concurrency, write-after-persist exceptions, duplicate ledger identities, expiry, reset invalidation, and response-size boundaries.

The additive migration `runPMPhase4IdempotencyMigration_()` is private but still needs an enforced TEST target guard before any editor execution.

## 7. Change_Set_Journal controls

The manifest and `ChangeSet.gs` agree on the journal's 17 fields, including transaction identity, actor, status, operation JSON, request fingerprint, failure/rollback evidence, before-image hash, and reconciliation provenance.

Observed controls:

- Journal schema is checked before use; missing required columns block application/reconciliation.
- Change-set execution is locked and rechecks actor, project assignment, active project, and approval context inside the lock.
- Duplicate Change_Set_ID, foreign project ownership, or mismatched request identity is rejected.
- Journal writes use expected before-image checks and persisted after-image read-back.
- Reconciliation is restricted to a trusted Administrator, requires independent evidence, checks approved request/approval/baseline provenance, verifies the operation evidence and before-image attestation, writes an audit decision before advancing the journal, and verifies the final journal after-image.
- Reconciliation does not apply, restore, or delete business records; it records a disposition only after independent verification.

Preserve these controls. No journal row or business record was read at runtime or changed.

## 8. P0 acceptance checklist

1. Resolve PMS-SEC-004 before any web-app deployment or migration execution.
2. Inventory all public global functions and classify them as approved RPC, editor-only, trigger-only, or private helper.
3. Add enforced TEST environment, Script ID, spreadsheet ID, and production-target checks to every schema/data migration entry point.
4. Resolve duplicate `initializeFirstAdministrator` global definitions under PMS-SETUP-001.
5. Complete System_Settings and Script Properties reader/writer/sensitivity inventory.
6. Verify Audit_Logs readers and exports remain trusted-Administrator-only.
7. Add free tests for API_Request_Ledger and Change_Set_Journal invariants; preserve indeterminate blocking and domain-level replay.
8. Verify a separate TEST Apps Script project and spreadsheet before any test mutation.

## 9. Next review sequence

Proceed to the canonical core hierarchy contracts: Project, Module, Activity, Task, Sub-Task IDs, parent foreign keys, unique/nonblank IDs, project ownership, ancestry, archive behavior, and all API/UI/report/export aliases. Then reconcile manifest authority and the absent canonical source-manifest path before drafting any implementation plan.

## 10. Safety

No application source, spreadsheet data, Script Properties, triggers, or deployments were changed. This document does not authorize removing or changing public functions, running migrations, modifying settings, rewriting the ledger, changing Change Set behavior, or deploying code. All implementation remains TEST-only after explicit approval. Zero-cost tooling is mandatory.
