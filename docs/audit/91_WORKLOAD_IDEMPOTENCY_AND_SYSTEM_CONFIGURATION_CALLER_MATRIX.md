# 91 — Team Workload, Idempotency Ledger and System Configuration Caller Matrix — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — field-level writer/reader/caller matrix  
**Review type:** Read-only source and configuration caller census  
**Status:** First-pass static matrix; live data, Script Properties and runtime behavior NOT VERIFIED.

## 1. Scope

Reviewed Code.gs, Security.gs, Database.gs, FreshDatabaseAdminBootstrap.gs, DatabaseSchemaManifest.gs, index.html and Presentation.html. Focused on Team_Workload, API_Request_Ledger, Change_Set_Journal, System_Settings, Script Properties, setup/bootstrap, digest triggers and billable-service gates.

No live workload records, idempotency rows, journal rows, Script Properties, trigger configuration, credentials, spreadsheet IDs or deployment settings were read. No functions were executed and no source/data changed.

## 2. Team_Workload caller matrix

- Read: Code.gs apiGetTeamWorkloadData.
- Create/update: Code.gs apiSaveTeamWorkloadAssignment.
- Delete: Code.gs apiDeleteTeamWorkloadAssignment.
- UI: index.html and Presentation.html workload table, view/edit/delete and submitWorkloadForm handlers.
- Fields: Assignment_ID, Employee_ID, Employee_Name, Position, Department_Or_Team, Main_Scope_Of_Responsibility, Supporting_Scope, Assigned_Project_ID, Main_WBS_ID, Assignment_Start_Date, Assignment_End_Date, Workload_Allocation_Pct, Assignment_Status, Project_Manager_Remarks, Record_Revision, Change_Set_ID, Change_Request_ID, Updated_By, Updated_At.
- Reads aggregate employee utilization across all accessible Project IDs, using Employee_ID or Employee_Name as the grouping key; project-scoped permission controls the visible data set.
- Assignment_ID is unique within Team_Workload and is distinct from Project_Assignments.Assignment_ID. Do not reuse one ID registry across both tables.
- Assigned_Project_ID is the Project ownership/scope field; Main_WBS_ID is an optional Module reference.
- Workload_Allocation_Pct is currently UI-bounded 0–200 with integer step 1; server accepts nonnegative numeric value. Preserve >100 visibility until owner policy decides whether over-allocation is permitted.
- Unknown/blank allocation rows affect coverage status; do not silently treat missing allocation as zero.
- Workload lifecycle status is distinct from Project_Assignments.Assignment_Status.

## 3. API_Request_Ledger caller matrix

- Schema/access: Security.gs getIdempotencyLedgerSheet_ checks exact ordered header list before keyed mutation.
- Mutation wrapper: Security.gs dispatchIdempotentMutationV2_ called through apiDispatchV2.
- Supporting helpers: canonicalIdempotencyJson_, idempotencyDigest_, idempotencyProjectScope_, pruneExpiredIdempotencyLedgerRows_, invalidateCompletedIdempotencyReplays_.
- Reset/import: Code.gs Start Fresh and import paths preserve/validate the ledger and invalidate completed replay responses after replacement/reset.
- Fields:
  - Request_ID: opaque unique request reservation ID.
  - Scope_Key: SHA-256 digest of actor + endpoint + Project scope + idempotency key; unique.
  - Endpoint: API endpoint key.
  - Actor_ID: authenticated User_ID when available, otherwise email compatibility value.
  - Project_ID: derived Project scope; explicit portfolio/global scope policy.
  - Idempotency_Key: client intent key, 16–128 safe characters.
  - Payload_Fingerprint: digest of canonical request arguments.
  - Status: observed IN_PROGRESS, COMPLETED, INDETERMINATE, RESET_INVALIDATED.
  - Response_JSON: bounded serialized response for safe replay.
  - Created_At, Updated_At, Expires_At: timestamp instants.
  - Failure_Message: bounded failure/reconciliation description.
- The server locks before reservation, verifies unique Request_ID/Scope_Key, writes and reads back IN_PROGRESS before executing business mutation, validates response schema, stores and reads back COMPLETED response, and refuses blind retry for INDETERMINATE or in-progress states.
- Completed replay with same payload returns stored response; same key with different payload fails. Expired completed/reset-invalidated rows can be pruned/reused under policy.
- Oversized response after mutation becomes INDETERMINATE; user must reconcile before retry.
- Exact header order is part of the technical ledger contract; do not make this table additive/reordered without a versioned migration.

## 4. Change_Set_Journal caller matrix

- Schema/domain/application: ChangeSet.gs changeSetAssertJournalSchema_, createAppsScriptChangeSetAdapter_, apiApplyApprovedChangeSet, executeApprovedChangeSetAppsScript_.
- Recovery: ChangeSet.gs apiReconcileChangeSetJournal and exact snapshot/audit/fingerprint helpers.
- Reset/import: Code.gs Start Fresh includes Change_Set_Journal among reset tables; import coverage includes it as a governed technical table.
- Fields: Change_Set_ID, Project_ID, Change_Request_ID, Actor_ID, Status, Operations_JSON, Request_Fingerprint, Failure_Message, Rollback_Errors_JSON, Created_At, Updated_At, Before_Images_Hash, Reconciliation_Outcome, Reconciliation_Evidence_Hash, Reconciliation_Previous_Status, Reconciled_By, Reconciled_At.
- Statuses include Prepared/Committed/Rollback_Failed and reconciliation-controlled outcomes; exact full state catalogue and legal transitions are defined by ChangeSet.gs, not a generic enum shared with other tables.
- Immutable fingerprint and before-image evidence, readback, reverse-order compensation, idempotent Committed replay and Administrator reconciliation are core integrity controls.
- API_Request_Ledger and Change_Set_Journal are separate transaction ledgers: the first protects API intent replay; the second governs multi-record Change Set application and recovery.

## 5. System_Settings and Script Properties

### System_Settings
- Manifest: Setting_Key and Setting_Value only.
- Code.gs apiGetBootstrapData explicitly avoids serializing the full System_Settings sheet and exposes only allowlisted enable_financial_module.
- Browser visibility/navigation state is not authorization; every module endpoint must still enforce server-side permission.
- No complete general key/value registry or writer was found in reviewed paths. PMS-SETTINGS-001 remains.

### Script Properties observed in source
- PM_DATABASE_SPREADSHEET_ID: configured master database binding read by Database.gs accessor.
- PM_DATABASE_BINDING_OWNER_EMAIL: expected deploying owner identity used by first-admin bootstrap.
- PM_INITIAL_ADMIN_EMAILS: first-admin bootstrap input allowlist.
- PM_INITIAL_ADMIN_NAMES_JSON: optional bootstrap display-name map.
- PM_TEST_DATABASE_SPREADSHEET_ID: dedicated TEST target identifier read by TEST bootstrap convenience entrypoint.
- PM_ADMIN_EMAILS: trusted Administrator allowlist written by bootstrap/setup helper.
- Digest trigger configuration: one serialized property key managed by apiSaveDigestTriggerConfig and read by readPhase17Config_; exact constant and stored schema need full property inventory.
- Gemini generation flags: PMS_ENABLE_GEMINI_PRESENTATION_GENERATION and PMS_ALLOW_BILLABLE_GEMINI_USAGE; both exact true are required before external generation is allowed. Keep disabled unless separately approved.

**Sensitivity rule:** Script Properties can contain database IDs, administrator allowlists, owner identity, trigger recipients/configuration and potentially service credentials. Do not dump all properties to browser, ordinary logs or audit snapshots. No property values were read in this review.

## 6. Setup, migration and maintenance entrypoint callers

- FreshDatabaseAdminBootstrap.gs initializeFirstAdministrator and initializeConfiguredTestAdministrator.
- Database.gs runPMSecurityMigration and runPMSecurityMigration_.
- Code.gs apiStartFreshDatabase, apiCreateDatabaseBackupCopy, apiImportDatabaseFromGoogleSheet and supporting restore/sanitize/coverage helpers.
- Security.gs initializeDefaultRolePermissions and permission seeding helpers.
- Duplicate global initializeFirstAdministrator remains PMS-SETUP-001; inspect indirect callers before renaming.
- PMS-SEC-004 maintenance function editor-only guard remains open.
- PMS-SETUP-002: bootstrap can write trusted administrator allowlist property of executing script; separate TEST script/environment guard required.
- PMS-SETUP-003: TEST bootstrap target guard still requires independent production deny-list and script/environment identity.
- PMS-DATA-001/002: reset/import must fail closed outside independently verified TEST target.
- No setup, migration, reset, backup, import or bootstrap function was executed.

## 7. Digest and trigger configuration callers

- Digest build: Code.gs apiBuildUnifiedPmoDigest.
- Manual dispatch: apiDispatchPmoDigestEmail; sends email then writes audit event; audit failure after successful send is reported as warning.
- Trigger status: apiGetDigestTriggerStatus.
- Configuration: apiSaveDigestTriggerConfig, readPhase17Config_, getSafeProjectTriggers_.
- Scheduled handler: runScheduledPmoDigestTrigger and runScheduledPmoDigestTrigger_.
- Script Properties hold serialized trigger config; installed trigger UID/handler is checked before scheduled dispatch.
- Existing findings PMS-DATA-010 (permissive config coercion) and PMS-OPS-001 (scheduled dispatch lacks visible durable dispatch audit event) remain.
- No trigger was inspected in the live script and no email was sent.

## 8. API schema and response contract

- Security.gs private API allowlist and request schemas include workload, ledger mutation wrapper, setup, governance, Quality, EVM, import/export and PMO endpoints.
- Endpoint-specific response schema is required for safe client contract; missing response schema remains PMS-API-002.
- Idempotency ledger stores the response JSON only after endpoint response validation and size check.
- Schema validation and ledger integrity are separate: a valid endpoint response does not prove live ledger header/data integrity.

## 9. Existing findings reaffirmed; no new finding

- PMS-LEDGER-001: duplicate-header/record mapping ambiguity; technical ledgers use exact ordered schema checks.
- PMS-SETTINGS-001: System_Settings registry contract incomplete.
- PMS-SETUP-001/002/003 and PMS-SEC-004: setup/maintenance/bootstrap identity and environment guards.
- PMS-DATA-001/002: Start Fresh/import TEST-only restrictions.
- PMS-DATA-010/PMS-OPS-001: digest trigger coercion and scheduled audit trace.
- PMS-API-002: missing endpoint response schemas.
- PMS-DATA-009: workload over-allocation policy.
- No new finding added by this pass.

## 10. Remaining caller-matrix work

1. Complete full repository-wide Script Properties reader/writer inventory and exact key schema.
2. Map all setup/bootstrap/maintenance/diagnostic functions to direct and indirect callers, including editor menus, triggers and runbooks.
3. Complete every Team_Workload field through reports, exports, resource rollups and Project assignment workflows.
4. Finish API Request Ledger and Change Set Journal exact field/state/retention/restore matrix.
5. Test reservation, completion, indeterminate, replay, expiration, reset/import invalidation and rollback with offline fixtures.
6. Verify TEST/production Script IDs and spreadsheet IDs before any runtime operation.

## 11. Safety

Read-only source/configuration caller census. No live workload rows, ledger rows, Script Properties, trigger, email, credential, spreadsheet ID, deployment or production configuration was accessed or changed. No source/data changed.
