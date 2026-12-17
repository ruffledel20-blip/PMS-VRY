## CURRENT SESSION CHECKPOINT — hierarchy Operation Writer prototype — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Verified code/test commit:** `b7f3bde93d92f6ba660a669911b41bbd3d92f884`.  
**Exact-commit offline CI:** [run 50062297065](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50062297065) — SUCCESS, **243 passed / 0 failed / 0 skipped**.

### Completed this tranche
- Added `CoreExecutionOperationWriter.gs`, a hierarchy-only injected-port writer that consumes a coordinator-issued operation context. It verifies the context through the coordinator's issued-context check and requires the caller-held shared transaction lock; it never acquires/releases a lock, resolves another actor, or creates a Request_ID.
- It requires the same Request_ID, stable actor snapshot, validated Project_ID, ordered Operation_Sequence, predeclared Audit_ID and descriptor fingerprint carried by the operation context.
- Before preparing an operation, it checks the exact current entity image (absence for create; exact before-image for edit/archive/restore), persists predeclared OPERATION-owned BEFORE_IMAGE/AFTER_IMAGE evidence chunks, reconstructs and verifies them, builds one hierarchy Operation_Journal row and exact-read-back verifies it.
- It appends an OPERATION_PREPARED event with the matching `auditId` and `descriptorFingerprint`. Deterministic event IDs plus exact read-back make prepared/event append ambiguity recoverable without duplicate IDs.
- After the caller performs the entity write, `markEntityWriteVerified` reads the entity from the injected port and marks the operation APPLIED only when the exact expected after-image is observed. `commit` then uses the shared Canonical Audit Writer with the same Request_ID, Operation_ID and predeclared Audit_ID, updates the operation to COMMITTED and appends the matching UNIQUE_AUDIT_VERIFIED event. An uncertain audit outcome leaves the operation APPLIED for reconciliation; there is no blind retry or destructive audit compensation.
- Tests cover issued-context/lock enforcement, one Request_ID, ordered operation identity, evidence ownership/reconstruction, stale before-image rejection, exact after-image verification, OPERATION_PREPARED Audit_ID/fingerprint, ambiguous row/event append recovery, shared audit commit, and APPLIED hold on uncertain audit append.
- Exact-HEAD GitHub Actions run 50062297065 passed **243/243**. No physical header/table/column or canonical schema change.

### Explicit limitations
This is still an isolated injected-port prototype. It is not wired to CoreExecutionService, the RPC endpoints, the existing physical adapter, or live Sheets. The caller must perform the entity write under the same held lock before invoking exact after-image verification. Request terminal completion, trusted reconciliation/resume, full operation retry/compensation policy and real Apps Script ScriptLock/Sheets acceptance remain outstanding.

### Programme controls
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**; TST-AUD-001 remains **NOT_STARTED**. No finding, dependency, acceptance scenario or gate was closed/promoted. No live Apps Script, Sheets, Drive, TEST, Production, migration or deployment resource was accessed or changed. Preserve Project → Module → Activity → Task → Sub-Task, historical data/IDs, no guessed mappings, zero additional operating cost and TEST-before-Production.

### Next exact action
Define and implement the shared Request Finalizer and trusted reconciliation/resume boundary. It must append exact REQUEST_COMPLETED/FAILED/INDETERMINATE/RECONCILIATION_REQUIRED events and projections only after all operation/audit outcomes are verified; ambiguous outcomes must preserve original Request_ID/attempt history and block replay until a trusted reconciliation decision. Add deterministic offline composition tests before any RPC integration.

---

## CURRENT SESSION CHECKPOINT — isolated shared request coordinator prototype — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Verified code/test HEAD:** `ec958843ab8b3eace25c0837378d1c9b30829f5a`.  
**Exact-commit offline CI:** [run 50056253327](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50056253327) — SUCCESS, **217 passed / 0 failed / 0 skipped**.

### Implemented
- Added `MutationRequestCoordinator.gs` as a pure/injected-port module. It has no Apps Script service, spreadsheet, network, RPC or live-storage dependency.
- Added `tests/mutation_request_coordinator.test.js` covering request reservation, immutable context, keyed completed replay, changed-payload conflict, IN_PROGRESS replay block, blank-key unique Request_ID/Scope_Key, all three lock-owner modes, single-use caller capabilities, exact row/event read-back, append ambiguity recovery, REQUEST-owned event-detail evidence chunking, global blank Project scope, and preflight denial.
- The coordinator establishes one of three lock modes: `COORDINATOR_OWNS_LOCK`, `CALLER_OWNS_LOCK`, `TOP_LEVEL_TRANSFER`. Caller/top-level modes require an in-process capability issued only while the injected port confirms a held lock; the capability is single-use. The coordinator never releases caller-owned locks.
- Actor_User_ID and Actor_Identity_Snapshot are server-resolved; endpoint preflight runs inside the lock and supplies the validated Project_ID. Conflicting caller-supplied Project_ID is rejected.
- Keyed requests use exact actor/endpoint/Project/key scope, compare canonical payload fingerprints, and replay only a COMPLETED response after preflight/reauthorization. In-progress/other states block replay. No pruning or row reuse is implemented.
- Blank-key requests generate a fresh Request_ID and a request-specific Scope_Key on every invocation; they do not perform lookup/replay.
- The request ledger row and REQUEST_RESERVED event must be exact-read-back verified before a frozen context is returned. Large event details are written as REQUEST-owned EVENT_DETAILS evidence and reconstructed/verified.
- Updated `pmsCorePhysicalBuildRequestRow` to permit a truly blank Idempotency_Key while still rejecting whitespace-padded keys. This is required by the approved non-idempotent request contract and does not change physical headers or add columns.
- Initial CI runs identified the physical DTO's old nonblank-key restriction; it was corrected and the final exact-HEAD CI passed all 217 tests.

### Explicit limitations
This is an isolated reservation/context prototype only. It does not yet integrate endpoint RPCs, authorize individual resource mutations beyond the injected preflight contract, create multiple operations under one Request_ID, persist/consume auditIntents, provide the shared Canonical Audit Writer, complete requests after business writes, or implement trusted reconciliation. No application endpoint was rewired. Passing Node tests do not prove Apps Script ScriptLock behavior or Sheets consistency.

### Programme controls
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**; TST-AUD-001 remains **NOT_STARTED**. No findings/dependencies/gates were closed or promoted. No live Apps Script, Sheets, Drive, TEST, Production, migration or deployment resource was accessed or changed. Preserve Project → Module → Activity → Task → Sub-Task, historical data/IDs, no guessed mappings, zero additional operating cost and TEST-before-Production.

### Next exact action
Extend the isolated coordinator boundary to support a single immutable Request_ID across multiple ordered Core Execution operations and persist the bounded ordered REQUEST_RESERVED.auditIntents descriptors (including pre-generated Audit_ID, ordinal and canonical descriptor fingerprint), with REQUEST-owned evidence chunk reconstruction. Add deterministic tests for ordering, 1–101 cardinality, duplicate IDs, descriptor tampering, exact context propagation and no second Request_ID. Then implement the shared Canonical Audit Writer for approved resource/action/entity shapes and exact Audit_ID read-back. Do not integrate RPC endpoints or touch TEST/Production until offline contracts and separate gates/authorization are satisfied.

---

## CURRENT SESSION CHECKPOINT — PPCS offline request/audit contract regression — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Verified code/test commit:** `1a989883ab163a41d6458e69aa22658b96673c64`.  
**Exact-commit offline CI:** [run 50052649678](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50052649678) — SUCCESS, **202 passed / 0 failed / 0 skipped**. The workflow ran `node --test tests/*.test.js` on GitHub's standard Ubuntu runner.

### Completed this tranche
- Added four deterministic offline regression tests across the existing PhysicalPortAdapter and PhysicalContract test files:
  - empty idempotency key is rejected before lock acquisition or request reservation;
  - the current adapter fails closed when its own lock is already held;
  - an existing Operation_ID match is not accepted unless the full canonical row also exact-matches by Audit_ID;
  - a successful audit append is not accepted without exact Audit_ID read-back.
- Corrected `pmsCorePhysicalAppendUniqueAudit`: when an Operation_ID row already exists, it now independently looks up the expected Audit_ID and compares every canonical field before returning a replay result. This closes the discovered audit replay/read-back gap without changing physical headers, tables or columns.
- Initial CI failures were resolved and the exact final commit passed all 202 tests.
- Existing acceptance/finding/dependency IDs and statuses are retained; no gate or TEST acceptance was promoted.

### Confirmed implementation boundary
The PhysicalPortAdapter remains an isolated injected-port prototype. It owns its lock, requires a nonblank idempotency key and creates one operation per request. It does **not** implement caller-owned/top-level lock transfer, blank-key non-idempotent reservations, immutable shared request context, multi-operation sequencing, or persistence/consumption of non-Core `REQUEST_RESERVED.auditIntents`. The shared Mutation Request Coordinator and shared Canonical Audit Writer remain design contracts, not integrated runtime components. These limitations are not hidden by the passing offline suite.

### Programme status and safeguards
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**. TST-AUD-001 and runtime/Sheets acceptance remain **NOT_STARTED**. No live Apps Script, Sheets, Drive, TEST, Production, migration or deployment resource was accessed or changed. Preserve Project → Module → Activity → Task → Sub-Task, historical IDs/data, no guessed mappings, zero additional operating cost and TEST-before-Production.

### Next exact action
Build the isolated injected-port shared Mutation Request Coordinator described in §9.12, without RPC/runtime integration: first implement immutable request context, the three explicit lock-owner modes, keyed versus blank-key reservation/replay rules, and exact REQUEST_RESERVED event/evidence read-back. Add deterministic offline tests for those contracts. Then extend the same Request_ID to multiple ordered operations and predeclared audit intents, and implement the shared Canonical Audit Writer. Do not add physical tables/columns or touch TEST/Production.

---

## CURRENT SESSION CHECKPOINT — PPCS audit-intent schema and prototype verification — 2026-12-17

**Verified authoritative branch:** `modernization/control-baseline`  
**Current HEAD before this documentation refresh:** `b06058f7b6531d016199682aa2d0814bd9dfdd47`  
**Branch comparison:** 22 commits ahead of the prior documentation checkpoint `e20455103a661a30c6cbe4e1d886a52837559a01`, 0 behind. Live branch listing contains `main` and `modernization/control-baseline`; `audit/repository-review` is not present. `main` is at `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9` and is non-authoritative.  
**Latest exact-HEAD offline CI:** [run 50047287612](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50047287612) — SUCCESS; the workflow ran every repository test file. This is offline Node.js regression only, not Apps Script/Sheets integration, isolated TEST acceptance, migration validation or Production readiness.

### Work completed since the previous checkpoint
- Reconciled the prior proposed Audit_ID intent design with the canonical JSON contract and validator.
- Extended `REQUEST_RESERVED` details with an optional bounded `auditIntents` array (1–101 ordered entries), unique opaque Audit_IDs, contiguous sequence, canonical audit-row SHA-256 descriptor fingerprint, canonical resource/action constraints, typed Entity_Key/Entity_ID pairing, Project scope, timestamp, bounded reason and typed evidence-reference fields.
- Extended `OPERATION_PREPARED` with the paired `auditId` + `descriptorFingerprint` intent fields. The validator rejects incomplete pairs and malformed IDs/fingerprints.
- Added deterministic tests for valid resource and global intents, duplicate IDs, typed-entity mismatch, fingerprint format, cardinality overflow, maximum cardinality, absent optional intents, reason bounds and operation-intent pair validation.
- Updated `CoreExecutionPhysicalPortAdapter.gs` to construct the canonical Audit_Logs row and fingerprint before the business entity write, then persist the exact Audit_ID/fingerprint in the immutable `OPERATION_PREPARED` event. The test asserts this intent exists before the entity write and matches the committed audit row.
- Added Change Set request correlation details and acceptance coverage: original apply reservation carries Change_Set_ID/Change_Request_ID; reconciliation reservation identifies the original Request_ID; original request resolution/resume events carry reconciliation linkage and evidence references. No new physical column/table was introduced.
- Existing audit/dependency/acceptance IDs were retained; no new finding, dependency, decision or gate closure is evidenced.

### Current limits and unresolved integration
- The audit-intent JSON/validator contract and injected-port prototype are offline design evidence only. The prototype still owns its lock and actor resolution, requires a nonblank idempotency key and creates one operation per request.
- Non-Core RPC endpoints do not yet precompute and persist their `auditIntents` in `REQUEST_RESERVED`, nor consume them through one shared Canonical Audit Writer.
- The shared Mutation Request Coordinator is not integrated into `apiDispatchV2` or endpoint lock boundaries. The legacy request-ledger/dispatcher conflicts recorded in the prior source census remain unresolved.
- `CoreExecutionSheetsAdapter.gs` remains a legacy prototype and must not become a second target transaction path.
- No live Sheets, Apps Script, Drive, TEST, Production, migration, deployment or runtime resource was accessed or changed.

### Programme status and binding safeguards
- WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**.
- Preserve Project → Module → Activity → Task → Sub-Task; DEC-026 no-feature-expansion scope; historical data/IDs; no guessed mappings or silent corrections; zero additional operating cost; TEST before Production; Production untouched without explicit authorization.
- The reset/design-closure plan remains valid. Offline CI does not promote any TEST, migration, implementation or gate status.

### Next exact action
Finalize the shared Mutation Request Coordinator, hierarchy-only Core Execution Operation Writer and shared Canonical Audit Writer contracts as one coordinated interface. Specify immutable request-context fields, lock ownership/transfer, stable actor and validated Project scope, keyed versus non-idempotent reservation/replay behavior, multi-operation sequencing, REQUEST-owned audit-intent persistence/chunking, and exact Audit_ID append/read-back/reconciliation. Add deterministic offline contract tests before wiring any endpoint. Do not integrate into live RPC, alter physical schema/runtime, initialize storage or access TEST/Production until the relevant design and implementation gates and separate authorizations are satisfied.

---

# Actor and Audit Field Semantics Audit

**Work package:** WP-03 with WP-01/WP-02/WP-04/WP-05/WP-08 dependencies  
**Review date:** 2026-12-12  
**Evidence status:** Current-source review; no live records inspected  
**Status:** Source semantics classified; historical values remain unverified

## 1. Governing rule

Actor/audit fields are table- and workflow-specific. A field ending in _By or _Email is not automatically a Users foreign key. The canonical schema must distinguish stable User_ID references, immutable email snapshots, display labels, login identity labels, external contact metadata and free-text person labels.

## 2. Verified table-specific classifications

| Table / field | Current source behavior | Canonical interpretation |
|---|---|---|
| Auth_Sessions.User_ID | Set from the authenticated Users row for both password and Google OAuth sessions | Stable Users.User_ID reference |
| Auth_Sessions.Username | Populated for PASSWORD sessions; blank for GOOGLE_OAUTH | Password login-name snapshot, not a User FK |
| Auth_Sessions.Identity_Email | Blank for PASSWORD sessions; populated with verified Google email for GOOGLE_OAUTH | Conditional external identity-email snapshot |
| Auth_Sessions.Auth_Method | PASSWORD or GOOGLE_OAUTH | Required authentication-method enum |
| Auth_Credentials.Username | Normalized lowercase password-login identifier, unique in Auth_Credentials and linked to User_ID | Login identifier, not a Users FK |
| Audit_Logs.User_Name | Authenticated Full_Name, falling back to actor identity label | Historical display actor snapshot, not a User FK |
| Audit_Logs.User_Email | writeAuditLog_ stores ctx.email or fallback; password login uses username:<name>, Google login uses email | Actor identity label, not guaranteed to be an email or Users.Email FK |
| PMO_Snapshots.Captured_By | Authenticated context email, active-user email fallback or literal system | Event attribution snapshot; not a User FK |
| Change_Requests.Requested_By | Stamped from ctx.email at request creation | Historical requester email snapshot |
| Change_Requests.Decision_By | Stamped from authenticated transition actor | Historical decision email snapshot |
| Quality_Acceptance.Accepted_By | Stamped from ctx.email at acceptance | Historical acceptance email snapshot |
| Activities_Schedule.Created_By_Email | Lowercased authenticated email on create; preserved on update; used in Team Member edit-ownership comparison | Creation-time email/ownership snapshot; not a stable User_ID FK |
| Activities_Schedule.Updated_By_Email | Lowercased authenticated email on ordinary Activity create/update | Last-editor email snapshot |
| Activities_Schedule.Updated_By | Stamped by Change Set clean-payload writer; ordinary apiSaveActivity writes Updated_By_Email instead | Change Set actor email snapshot; separate from Updated_By_Email |
| Change_Approvals.Assigned_To | Must resolve to one active User with one active same-Project assignment and required role | Validated current approver email reference; User_ID should be canonical |
| Change_Approvals.Decision_By | Authenticated ctx.email for Approved/Rejected/Skipped | Historical decision email snapshot |
| Change_Approvals.Delegated_From | Previous Assigned_To email on reassignment; for initial delegation non-Admin must identify self, while Admin may supply value | Historical previous/delegating-assignee email snapshot; not the current assignee FK |
| Unified_Actions.Owner_Email | Resolves to exactly one active same-Project User and is checked against Owner_User_ID | Validated email lookup/snapshot; Owner_User_ID is stable FK |
| Quality_Actions.Owner_Email | Resolves to exactly one active same-Project User and is checked against Owner_User_ID | Validated email lookup/snapshot; Owner_User_ID is stable FK |
| Quality_Inspections.Inspector | Trimmed caller-supplied text; no User lookup | Free-text person/organization label |
| Progress_Updates.Submitted_By | Team Member path stamps Full_Name plus email; non-Team-Member path accepts caller text | Display attribution, not a User FK |
| Progress_Updates.Submitted_By_Email | Team Member path stamps authenticated email; non-Team-Member path accepts caller value and it is used for edit ownership | Unvalidated submitter email/ownership candidate; PMS-SEC-007 |
| Progress_Updates.Approved_By | Approved path stamps Full_Name plus email; other paths may preserve or accept a display value | Conditional display actor snapshot, not a User FK |
| Weekly_Reports.Submitted_By | Writer stamps Full_Name plus email | Display actor snapshot |
| Project_Baselines.Approved_By | Baseline writer stamps Full_Name plus email | Display actor snapshot |
| EVM evidence / actual costs Submitted_By and Approved_By | evmRequireActor_ requires normalized authenticated email; submit/review writes it | Historical actor email snapshots |
| Project_Calendar_Assignments.Assigned_By | Authenticated email at assignment event | Historical actor email snapshot |
| Project_Assignments.Assigned_By | Authenticated email at assignment event; legacy migration may use a migration marker | Historical actor email snapshot / migration provenance |
| Escalations.Owner_Email | Caller-supplied email or actor fallback without same-Project User resolution | Unvalidated contact metadata, not a User FK |
| Task / Sub-Task Assigned_To_Email | UI currently submits free text; backend does not distinguish internal User from external contact | Explicit internal/external assignee contract required; PMS-SCH-027 |

## 3. Identity and provenance design rules

1. User_ID is the canonical stable account identity. Email fields are not substitutes for User_ID where a user relationship is intended.
2. Preserve event-time email snapshots even if the underlying User is later renamed, deactivated or deleted. Do not cascade-update historical actor fields.
3. Preserve display attribution strings such as Full_Name plus email as display snapshots; do not parse them into User foreign keys during migration.
4. Keep login identity separate from account identity: Auth_Sessions.User_ID is authoritative; Username and Identity_Email describe the authentication method used for the session.
5. Keep actual recorder/decision actor separate from a reported submitter or on-behalf-of subject. Progress Log delegation must be explicit and validated; preserve the current PMS-SEC-007 finding.
6. Keep current email references that are validated to a same-Project User (for example Change_Approvals.Assigned_To and action Owner_Email) separate from free-text contacts (for example Escalations.Owner_Email and Inspector).
7. Treat Activities_Schedule.Created_By_Email, Updated_By_Email and Updated_By as distinct audit fields because they are written by different workflows.
8. Treat Change_Approvals.Delegated_From as previous-assignee history, not as the current assignee or the authenticated actor by definition.
9. Classify legacy or ambiguous values only through deterministic source evidence; preserve unknown values for controlled review.

## 4. Existing related findings and tests

- PMS-SEC-005: Project_Assignments User_ID/User_Email consistency and authorization OR-match.
- PMS-SEC-007 / DEP-061 / TST-REF-011: Progress Log submitter ownership and delegated authoring.
- PMS-SCH-027 / DEP-060 / TST-REF-010: internal versus external Sub-Task assignee representation.
- PMS-SCH-028 / DEP-058 / TST-REF-007: API idempotency versus Change Set actor identity and transaction provenance.

## 5. Evidence boundary and remaining work

The classifications above are based on source writers, authentication context, schema headers and UI payloads. Historical spreadsheet values were not inspected. The field dictionary is source-classified only; legacy value distribution, malformed email strings, display-label variants and account lifecycle effects still require read-only TEST inventory and migration classification. No source code, runtime schema, database, binding or deployment was changed.

## 6. Audit log writer-to-UI consumer reconciliation — 2026-12-14

Static source review reconciled the manifest, `Security.gs` audit writer, `Code.gs` dashboard reader and both HTML audit-tab renderers.

- The manifest defines the ten canonical `Audit_Logs` fields: `Audit_ID`, `Timestamp`, `User_Email`, `User_Name`, `Action`, `Module_Name`, `Record_ID`, `Previous_Value`, `Updated_Value`, and `Reason_For_Change`.
- `writeAuditLog_()` writes `Module_Name` and `Reason_For_Change` as the canonical module/entity and human-readable reason fields. It also writes the actor snapshots, action, contextual Record_ID and optional JSON before/after images.
- `apiGetExecutiveDashboardData()` returns the latest 100 audit rows only when `ctx.isAdmin === true`; both `index.html` and `Presentation.html` render the returned rows.
- Both renderers currently look for `Entity` / `Table_Name` / `Module` rather than `Module_Name`, and `Summary` / `Details` / `Notes` rather than `Reason_For_Change`. The canonical writer-generated rows therefore display a dash in the Module / Entity and Summary columns even though those values are stored. Timestamp, actor, action and Record_ID are mapped.
- The reader uses `safePhase11Records_()`, which converts missing/read errors to an empty array. This remains within the existing PMS-REP-006 read-state issue; no duplicate finding was added.
- `Audit_Logs` still has no Project_ID field. Record_ID remains contextual and must be interpreted with Module_Name and Action, as already recorded under PMS-SCH-028. No universal FK interpretation is introduced.

**Disposition:** Added PMS-REP-010 / DEP-099 / XWP-050 / TST-REP-009. This is a consumer mapping defect, not an audit-row data defect. The source fields and historical rows are not to be rewritten; both UI renderers should prefer canonical field names and may retain explicit legacy fallbacks only where justified.

No historical Audit_Logs rows were read. No endpoint, live spreadsheet, permission, Script Property, TEST environment or production resource was accessed or changed. No code or data was modified.


## 7. Live assignee identity versus historical actor snapshots — 2026-12-14

The current actor/identity source review distinguishes `Change_Approvals.Assigned_To` from historical actor fields. `Assigned_To` is a live email-based authorization reference; `apiUpdateUser` changes `Users.Email` and Project_Assignment email snapshots but does not update pending approval assignees. `apiRecordChangeApproval` requires the pending assignee email to resolve to an active same-Project User and equal the current caller email. This is PMS-GOV-011 / DEP-113. By contrast, completed `Decision_By`, `Delegated_From`, `Audit_Logs.User_Email`, `API_Request_Ledger.Actor_ID`, `Change_Set_Journal.Actor_ID`, `Progress_Updates.Submitted_By_Email` and other event-time actor values are historical attribution snapshots and must not be silently rewritten on User email change or deletion.

The current active Administrator UI is `index.html`; `Presentation.html` was removed on 2026-12-14. Historical references to that template in earlier audit text describe the pre-cleanup source state. `ClientDeck.html` remains the public deck viewer and is not an Administrator identity/permission surface.

## 8. Actor snapshot and identity-consumer cross-check — 2026-12-14

| Field/domain | Current semantics | Consumer/guard | Target treatment |
|---|---|---|---|
| Project_Assignments.User_ID + User_Email | Live identity pair; email remains an independent OR-match in current auth resolver (PMS-SEC-005). | buildAuthenticatedUserContext_(), assignment synchronization, deactivation and permission scoping. | Stable User_ID is canonical; email must match when present; mismatches deny rather than OR-match. |
| Tasks.Assigned_To_User_ID + Assigned_To_Email | Optional unvalidated internal-user candidate plus free-text email; active UI submits email only and clears omitted User_ID (PMS-GOV-004/PMS-SCH-027). | WBS reader/UI, schedule export, user deletion guard. | Explicit internal/external identity type; stable User_ID and email pair validated; preserve on omitted edit. |
| Change_Approvals.Assigned_To | Live pending assignee email reference; no stable User_ID; email change can orphan pending stage (PMS-GOV-011). | apiRecordChangeApproval(), delegation and pending-approval deletion guard. | Stable Assigned_To_User_ID; rebind pending assignment or block email change; preserve completed snapshots. |
| Change_Approvals.Delegated_From, Decision_By | Previous assignee and decision actor email snapshots. | Approval history and audit. | Immutable event-time snapshots. |
| Audit_Logs.User_Email, User_Name | Event-time actor identity/display labels; User_Email may be username:<name> under password login, not always an email. | Audit log reader/UI; current Module_Name/Reason_For_Change renderer mismatch is PMS-REP-010. | Preserve historical labels; do not join as mandatory Users FK. |
| API_Request_Ledger.Actor_ID | User_ID when available, otherwise normalized email; polymorphic idempotency actor scope key. | Idempotency scope and replay ledger. | Keep explicit actor type in target schema; not a User FK. |
| Change_Set_Journal.Actor_ID | Normalized authenticated email snapshot. | Change Set journal/reconciliation. | Preserve as historical actor snapshot. |
| Tasks.Created_By/Updated_By, Quality/Calendar/Change Set actor fields | Authenticated event-time actor label/email snapshots. | Audit, row provenance and immutable history. | Preserve even after User email change/deactivation/deletion. |

writeAuditLog_ stores User_Email from user.email, ctx.email, active-user email or fallback; password-login context may use username labels. dispatchIdempotentMutationV2_ stores User_ID when present, otherwise normalized email in API_Request_Ledger.Actor_ID. These fields are intentionally different semantics and must not be collapsed into one generic User FK. Historical actor values are not live assignee references.

The active UI is index.html; Presentation.html was removed. ClientDeck.html is a public presentation viewer and does not consume administrative actor fields.

## 9. Audit Log and idempotency-ledger reader/retention cross-check — 2026-12-14

### Audit_Logs

- Database.gs writeAuditLog_ stores Audit_ID, Timestamp, User_Email, User_Name, Action, Module_Name, Record_ID, Previous_Value, Updated_Value and Reason_For_Change. It prefers user.email, then ctx.email, then active-user email, then a fallback; password-login context can therefore store a username:<name> actor label. User_Email/User_Name are historical snapshots, not Users foreign keys. No User_ID or Project_ID is written in the current schema.
- Code.gs apiGetExecutiveDashboardData reads Audit_Logs through safePhase11Records_ and returns auditLogs only when ctx.isAdmin === true; non-Administrator callers receive an empty list. This is the trusted-Administrator read boundary. The active index.html Audit Log tab consumes the returned rows; there is no standard CSV export for Audit_Logs.
- The renderer maps Timestamp, Action, Record_ID and actor label correctly, but looks for Entity/Table_Name/Module and Summary/Details/Notes. The writer stores Module_Name and Reason_For_Change, so those two display fields are lost. This is PMS-REP-010 / TST-REP-009. Presentation.html was removed; only active index.html remains a current consumer. Historical test/audit references to Presentation.html are pre-cleanup.
- Audit_Logs does not carry Project_ID; the current executive reader returns rows only to trusted global Administrators. Do not infer Project ownership from Record_ID or use a User_Email join to filter historical actor rows.

### API_Request_Ledger

- Security.gs dispatchIdempotentMutationV2_ reserves IN_PROGRESS, binds Actor_ID/Endpoint/Project_ID/Idempotency_Key into Scope_Key and binds the payload through Payload_Fingerprint. On success it stores COMPLETED plus Response_JSON. Ambiguous post-mutation errors or an oversized response store INDETERMINATE and block same-key replay. Completed replay currently returns Response_JSON before endpoint resource/action and Project-assignment reauthorization (PMS-SEC-013 / DEP-098); stored Scope_Key identity fields are not recomputed/compared on replay (DEP-058); apiArchiveExecutionRecord positional Project_ID mapping is missing (PMS-API-008 / DEP-105).
- Retention is 90 days with cleanup batches of 20. pruneExpiredIdempotencyLedgerRows_ deletes only expired COMPLETED and RESET_INVALIDATED rows. IN_PROGRESS and INDETERMINATE are not pruned. invalidateCompletedIdempotencyReplays_ invalidates only COMPLETED rows after import/Start Fresh; the ledger is preserved rather than imported/replaced. No dedicated apiReconcileIdempotencyLedger/apiResetIdempotencyLedger function or Administrator UI was found.
- The ledger has no UI reader and is not part of the scoped CSV export. It is consumed internally by apiDispatchV2_/dispatchIdempotentMutationV2_; database transfer paths preserve it. Actor_ID is polymorphic: User_ID when present, otherwise normalized email. It is an idempotency actor-scope key, not a single-type Users FK.
- Added DEP-115 for explicit audited recovery of stale IN_PROGRESS/INDETERMINATE reservations. Do not automatically delete these states or retry them: inspect business after-state and Audit_Logs first, then record a trusted-Administrator resolution with evidence. No ledger row was accessed or modified.

### Active-template correction

PMS-REP-010 and TST-REP-009 now refer to active index.html only. TST-SEC-001 likewise tests the active application template; ClientDeck.html remains a separate public bearer-token viewer, not an administrative role/permission UI. No source file was restored.

## 10. Meeting chair and participant actor semantics — 2026-12-14

Meetings.Chair_Email is validated at creation against one active same-Project User, but is stored as an email-only event-time chair snapshot; no User_ID is persisted and meeting lifecycle transitions do not update it. It is not a live authorization or deletion reference. User deletion is blocked through Project_Assignments history, not through the meeting row. Meetings.Attendees_JSON is a bounded list of free-text participant labels and may include external attendees; it is not a Users FK list. Preserve both as meeting-time history.

## 11. Project Control responsible-person labels are not User identities — 2026-12-14

Issues.Responsible_Person, Risks.Risk_Owner, Permits.Responsible_Person, Milestones.Responsible_Person and Deliverables.Responsible_Person are optional free-text string labels. The shared Project Control writer does not resolve them to active Users or Project assignments. Do not join these fields to Users or use them as deletion/authorization references. This is distinct from Unified_Actions.Owner_User_ID/Owner_Email, which is a validated stable user relationship. Five unclassified dictionary fields remain untouched.

## 12. Remaining hierarchy, progress and idempotency field type/source verification — 2026-12-14

- Main_WBS.WBS_Level is integer constant 1 and WBS_Type is string constant Module; neither is caller-controlled. Parent_WBS_ID is always written blank and has no active self-FK consumer under Project→Module→Activity→Task→Sub-Task. Responsible_Team_Lead is optional free text, not a User FK. Created_By/Updated_By are ctx.email event snapshots.
- Activities_Schedule Created_By_Email/Updated_By_Email, Sub_Activities Created_By/Updated_By and Schedule_Dependencies Created_By/Updated_By are string actor labels stamped from ctx.email. They may contain username:<name> for password-login contexts; do not treat as mandatory email or Users FK. Activity/Sub-Activity Responsible_Person are optional free-text labels.
- Change_Requests.Requested_By/Decision_By and Unified_Actions.Created_By/Updated_By/Closed_By are authenticated event-time actor labels, not live User references. Preserve them across email changes and account deletion.
- API_Request_Ledger.Request_ID is a generated UUID string; Scope_Key is a SHA-256 digest; Idempotency_Key is a bounded caller token. They are ledger identifiers, not business/user FKs.
- Progress_Updates.Submitted_By and Submitted_By_Email are server-stamped for Team Members but caller-supplied for other roles (PMS-SEC-007). Approved_By is server-stamped only when status is Approved; on non-Approved statuses the writer accepts payload.Approved_By, which can create misleading approver attribution. PMS-SEC-007 acceptance criteria expanded; no new finding.
- Risks.Updated_By is stamped by saveRecordAndAuditUnderLock_ from ctx.email.
- Updated field dictionary types/requiredness and actor semantics. Five UNCLASSIFIED fields remain unchanged.

## 13. Activities_Schedule Change Set actor field closure — 2026-12-14

Activities_Schedule.Updated_By is confirmed as a string actor identity snapshot. ChangeSet.gs changeSetCleanPayload_ always assigns the authenticated Change Set actor to Updated_By and the apply envelope carries the same value; it is system-generated and not caller-editable. The last non-UNCLASSIFIED UNCONFIRMED field type/requiredness in the 771-field dictionary is now closed. The five intentionally UNCLASSIFIED fields remain unchanged.


## 14. Task/Sub-Task actor snapshots, timestamps and lifecycle references — 2026-12-15

The Task and Sub-Task writers stamp `Created_By` and `Updated_By` from the authenticated request context's `ctx.email`. Under password-login contexts this value may be the username-style identity label rather than an email address. It is an event-time actor label, not a stable Users.User_ID FK. `Created_By` and `Created_At` are set only on creation and are preserved on ordinary updates. `Updated_By` and `Updated_At` are refreshed on ordinary save and Archive/Restore. `getNowTimestamp_` emits a spreadsheet-timezone formatted timestamp string (`yyyy-MM-dd HH:mm:ss`).

This matches the existing Task/Sub-Task dictionary classifications for both logical entities: Created_By/Updated_By are `ACTOR_IDENTITY_LABEL_SNAPSHOT` strings; Created_At/Updated_At are `TIMESTAMP` fields. Do not promote any of these fields to live User foreign keys, rewrite them after a User email/username change, or use them as User-deletion blockers.

The generic Audit_Logs event separately stores User_Email/User_Name actor snapshots, Action, Module_Name, Record_ID, before/after values and Reason_For_Change. It does not store a stable User_ID or Project_ID in the current ten-field contract. Interpret Record_ID together with Module_Name and Action; do not treat it as a universal FK. These semantics remain governed by PMS-SCH-028 and the existing Audit_Logs reader mapping finding PMS-REP-010.

The Sub-Task assignee pair is different: Assigned_To_User_ID/Assigned_To_Email is a live governed assignment candidate, not historical actor attribution. Existing PMS-GOV-004 / PMS-SCH-027 govern validation, stable identity preservation and User deletion safety. The User deletion guard checks this assignee pair and Project_Assignment history; it correctly does not block deletion merely because a historical Created_By/Updated_By snapshot mentions that actor.


## 9. Audit writer Module_Name to canonical Resource_Key reconciliation — 2026-12-17

Static review of active writers in `Code.gs`, `Database.gs`, `Governance.gs`, `ChangeSet.gs`, `EVM.gs` and `Security.gs` confirms `Security.gs writeAuditLog_()` writes its `Module_Name` argument verbatim. The field is a source module/context label, not a foreign key and not a guaranteed canonical target resource.

| Source writer label / context | Recommended canonical treatment | Evidence / qualification |
|---|---|---|
| `Projects`, `Users_Admin`, `Progress`, `Weekly_Reports`, `Team_Workload`, `Change_Management`, `Approvals`, `Action_Register`, `Document_Control`, `Quality_Management`, `Milestones`, `Deliverables`, `Permits`, `Risks`, `Issues`, `Repository` | Preserve the same canonical Resource_Key | Active writer/config keys already match the approved namespace. |
| `Meetings` | `Meeting_Management` | `unifiedActionSourceModuleForRecord_()` returns Meetings for the Meetings table. |
| `Project_Calendars` | `Project_Schedule` | Project calendar version and assignment events are schedule-wide capabilities. |
| `EVM`, `Financials` | `Financial_Monitoring` | EVM wrapper and export path use source aliases; target resource is Financial_Monitoring. |
| `Procurement` | `Procurement_Logistics` | Export path uses Procurement alias; save/delete tab resolves to Procurement_Logistics. |
| `WBS_Structure`, `WBS_Schedule` | Writer/table/action-specific mapping; never a blanket alias | Main_WBS→Modules; Activities_Schedule→Activities; Sub_Activities→Tasks; Tasks→Sub_Tasks; Schedule_Dependencies→Schedule_Dependencies; baselines/calendars/roll-up/schedule export→Project_Schedule. Archive/delete of WBS records must inspect the exact record type. |
| `Activities` | `Activities` | Gantt quick-update writes an Activity row; the canonical namespace audit requires Activities.edit. |
| `Project_Schedule` | `Project_Schedule` | Already canonical for weighted progress roll-up. |
| `Authentication` | Non-resource authentication event; no Resource_Key | LOGIN writes an Auth_Sessions row; Auth_Sessions is not in the approved Audit_Logs Entity_Key allowlist. Action_Key=create, Reason=AUTHENTICATION_LOGIN_PASSWORD or AUTHENTICATION_LOGIN_GOOGLE_OAUTH; no Resource_Key; Auth_Sessions remains the session record. |
| `Database` | By action: import/export/template export are candidates for `Excel_Import_Export`; DATABASE_START_FRESH remains a non-resource global event | These are trusted-Administrator global operations. Database import/export/template export use Excel_Import_Export with import/export; DATABASE_START_FRESH is a non-resource Action_Key=delete event with Reason=DATABASE_START_FRESH. |
| `PMO_Snapshots` | Excluded from active writer map | `apiCapturePmoSnapshot` throws immediately under DEC-019; the later write code is unreachable. |

The approved Audit_Logs design requires a canonical Resource_Key for resource events, typed Entity_Key/Entity_ID only where the exact entity is proven, and Project_ID only from validated scope. Non-resource authentication/global events use blank Resource_Key and Entity fields, one of the nine approved Action_Key values, and bounded machine-readable Reason codes as defined in subsection 9.1; no `SYSTEM` resource key is introduced. The source Action values are not silently treated as the nine permission actions.

The source-to-target mapping must be keyed by exact writer, source table/ID column, action and canonical entity. A simple dictionary from `Module_Name` text to `Resource_Key` is insufficient because WBS_Schedule/WBS_Structure are reused for different entity types. Historical Audit_Logs rows were not inspected; preserve unresolved values as migration exceptions and do not infer Entity_ID or Project_ID from Record_ID alone. No code, physical schema, source row or runtime was changed.


### 9.1. DEC-018 non-resource event disposition

The non-resource event rule is now defined without adding a table, field, resource key or permission action:

| Source event | Resource_Key | Action_Key | Reason code | Entity_Key / Entity_ID / Project_ID |
|---|---|---|---|---|
| Password login | blank | `create` | `AUTHENTICATION_LOGIN_PASSWORD` | blank; the session remains in Auth_Sessions, which is not an Audit_Logs entity type |
| Google OAuth login | blank | `create` | `AUTHENTICATION_LOGIN_GOOGLE_OAUTH` | blank; the session remains in Auth_Sessions |
| Database Start Fresh | blank | `delete` | `DATABASE_START_FRESH` | blank; global operation |
| Database import | `Excel_Import_Export` | `import` | `DATABASE_IMPORT` | blank; global operation |
| Database backup export | `Excel_Import_Export` | `export` | `DATABASE_EXPORT` | blank; global operation |
| Database template export | `Excel_Import_Export` | `export` | `DATABASE_TEMPLATE_EXPORT` | blank; global operation |

All Action_Key values above are already among the nine approved action tokens. Resource_Key remains mandatory for resource events and is blank only for the explicitly classified non-resource events. Actor_User_ID is the exact authenticated User_ID where available, with an immutable identity snapshot. Reason is a bounded machine-readable event code. No source-era `Authentication` or `Database` Resource_Key is created; no `SYSTEM` key is introduced. The PMO_Snapshots capture path remains excluded because DEC-019 blocks it before any write.


### 9.2. DEC-019-aligned writer/action refinements — 2026-12-17

The following refinements use only the existing 28-resource namespace and nine Action_Key values:

| Exact source event / source table | Canonical Resource_Key | Action_Key | Typed entity and Project treatment |
|---|---|---|---|
| `CREATE_BASELINE` / Project_Baselines.Baseline_ID | `Project_Schedule` | `approve` | Baseline is not in the approved Entity_Key allowlist; leave Entity_Key/Entity_ID blank and use the exact validated Project_ID from the baseline. The source endpoint already requires the schedule approval capability. |
| `CREATE_EXECUTION_DEPENDENCY` / Schedule_Dependencies.Dependency_ID | `Schedule_Dependencies` | `create` | No unsupported entity type; Project_ID from the validated dependency row. |
| `UPDATE_EXECUTION_DEPENDENCY` / Schedule_Dependencies.Dependency_ID | `Schedule_Dependencies` | `edit` | Same typed-scope rule. |
| `ARCHIVE_EXECUTION_DEPENDENCY` / Schedule_Dependencies.Dependency_ID | `Schedule_Dependencies` | `delete` | DEC-019 defines logical removal from the active graph as conditional delete; Schedule_Dependencies.archive is not applicable. Preserve the historical edge row. |
| `CREATE_PROGRESS_LOG`, `UPDATE_PROGRESS_LOG`, `REVIEW_PROGRESS_LOG` / Progress_Updates.Log_ID | `Progress` | `create`, `edit`, `approve` respectively | Log_ID is not an approved typed Entity_Key; use only validated Project_ID. When review applies progress to an Activity, the target must separately account for the linked Activity/schedule mutation under the exact Activity identity and Project_Schedule edit boundary; the current source emits only the Progress audit event for that combined path. |
| `CREATE_PROJECT_CALENDAR_VERSION` / Project_Calendars.Calendar_Version_ID | `Project_Schedule` | `edit` | Global trusted-Administrator calendar catalog change; Project_ID and Entity fields blank. Project_Schedule.create is not an applicable target action. |
| `ASSIGN_PROJECT_CALENDAR` / Project_Calendar_Assignments.Calendar_Assignment_ID | `Project_Schedule` | `edit` | Entity_Key=`Projects`, Entity_ID=Project_ID and Project_ID are populated only from the exact validated Project assignment. |
| EVM cost-baseline/evidence/actual-cost/period-control submissions and period calculation | `Financial_Monitoring` | `create` | Financial/EVM source IDs are not in the approved Audit_Logs Entity_Key allowlist; use exact validated Project_ID. |
| EVM baseline approval, earned-value evidence review, actual-cost review and period-control approval | `Financial_Monitoring` | `approve` | Same typed-scope rule. |
| Digest trigger disable | blank | `edit` | Global trusted-Administrator-only non-resource event; Reason=`PMO_DIGEST_TRIGGER_DISABLED`; Entity and Project fields blank. The legacy Record_ID is contextual only. Current source provides no before-image; target must preserve verified before/after configuration evidence. |

For composite Schedule CSV export, preflight the complete eight-resource Export union (Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Project_Schedule, Milestones and Deliverables). On success, write one `export` audit event per included canonical resource, sharing the same Request_ID and validated Project_ID; Entity_Key/Entity_ID remain blank because the export is an aggregate, not a single entity mutation.

DEC-019 exclusions remain binding: Escalations, PMO Snapshot capture, manual digest dispatch and Client Presentation generation/publication are blocked/deferred and do not receive target resource/action mappings. Client Presentation metadata reads use the exact underlying source View union and create no independent resource. Digest trigger configuration is trusted-Administrator-only; only disable is permitted.

**Still open:** map the mixed-operation Change Set audit envelope to exact resource/action events without collapsing create/edit/delete operations into one guessed action; finish endpoint-level action mapping for any remaining active writer; prove secondary schedule mutations and before/after evidence. Keep PMS-SCH-028 and DEP-058 OPEN until these contracts and their acceptance coverage are complete. No runtime or historical Audit_Logs rows were changed or accessed.


### 9.3. Governance and quality writer action crosswalk — 2026-12-17

Static review of `Governance.gs` establishes the following action mappings from the actual permission checks and source writer behavior:

| Source writer | Canonical Resource_Key | Action_Key mapping | Scope / limitation |
|---|---|---|---|
| Meeting create | `Meeting_Management` | `create` | Project-scoped; Meeting_ID is not an approved Audit_Logs Entity_Key. |
| Meeting transition | `Meeting_Management` | `edit` for Held/Cancelled; `approve` for Closed | Project-scoped; exact transition status determines the action. |
| Change Request create | `Change_Management` | `create` | Project-scoped; Change_Request_ID is not an approved Entity_Key. |
| Change Request transition | `Change_Management` for non-decision transitions; `Approvals` for Approved/Rejected decisions | `edit` for non-decision transitions; `approve` for Approved/Rejected | Resource_Key follows the exact permission boundary: the source checks Approvals.approve for decisions even though the legacy audit label is Change_Management. Change_Request_ID is not an approved Entity_Key; use validated Project_ID and leave Entity fields blank. |
| Change Approval stage | `Approvals` | `edit` for Pending assignment/delegation; `approve` for Approved/Rejected/Skipped decisions; `create` only for initial stage creation without a decision | Project-scoped; Change_Approval_ID is not an approved Entity_Key. Preserve immutable completed decisions. |
| Unified Action create/update | `Action_Register` | `create` / `edit` | Project-scoped; Action_ID is not an approved Entity_Key. |
| Unified Action transition | `Action_Register` | `edit` | Status transition is an edit under the current source permission contract. |
| Quality Inspection create | `Quality_Management` | `create` | Project-scoped; Inspection_ID is not an approved Entity_Key. |
| Quality Inspection result | `Quality_Management` | `approve` | Source endpoint requires Quality_Management.approve. |
| Quality NCR / Quality Action create | `Quality_Management` | `create` | Project-scoped. |
| Quality Action transition | `Quality_Management` | `edit` | Source endpoint requires Quality_Management.edit. |
| Quality Action verification / Quality Acceptance | `Quality_Management` | `approve` | Source endpoints require Quality_Management.approve. |
| Quality NCR transition | `Quality_Management` | `edit` except Closed, which requires `approve` | Exact target status determines the action. |

The source audit module labels for these writers already match canonical resource names, except where the action boundary above remains explicitly open. The target Entity_Key allowlist does not include Meetings, Change_Requests, Change_Approvals, Unified_Actions or Quality records; do not invent typed entity names. Use only validated Project_ID and the appropriate canonical Resource_Key/Action_Key.

Document Control source writers also exist in Governance.gs, but their advanced target physical schema and runtime remain proposal-only/deferred under DEC-026 and the Document Control gate controls. Their source actions (create, edit/submit/receipt, approve/reject) are not authorization to implement them in the core baseline; do not let this deferred scope block PPCS core completion.

The Change Set per-operation and transaction-envelope mapping is resolved in §9.4, and Change Request decision attribution is resolved in §9.3. Remaining implementation work is to propagate one durable Request_ID through apply/reconciliation without adding an unapproved Change_Set_Journal column, using the bounded request-event details correlation defined below. No runtime, physical schema or historical audit data was changed or accessed.


### 9.4. Change Set mixed-operation audit attribution — 2026-12-17

The Change Set adapter provides an exact domain-to-resource map and accepts only `update` and `delete` in the current baseline; generic `create` is explicitly rejected. The target audit recommendation is:

| Change Set domain | Canonical Resource_Key | Operation action → Action_Key | Entity_Key / Entity_ID |
|---|---|---|---|
| `scope` | `Modules` | update→`edit`; delete→`delete` | `Modules` + exact Module_ID |
| `schedule` | `Activities` | update→`edit`; delete→`delete` | `Activities` + exact Activity_ID |
| `cost` | `Financial_Monitoring` | update→`edit`; delete→`delete` | blank; source financial IDs are not in the approved Entity_Key allowlist |
| `resources` | `Team_Workload` | update→`edit`; delete→`delete` | blank; assignment IDs are not in the approved Entity_Key allowlist |
| `risk` | `Risks` | update→`edit`; delete→`delete` | blank; risk IDs are not in the approved Entity_Key allowlist |
| `quality` | `Quality_Management` | update→`edit`; delete is blocked by the current adapter | blank; quality IDs are not in the approved Entity_Key allowlist |
| `documents` | `Document_Control` | update→`edit`; delete is blocked by the current adapter | blank; deferred/proposal-only under DEC-026 until its separate gate |

For each applied operation, write one target Audit_Logs event with its exact canonical Resource_Key/Action_Key, validated Project_ID and, only for the two approved hierarchy entity types, exact typed Entity_Key/Entity_ID. All operation events share the originating Request_ID. Leave Operation_ID blank: Change Set operations are not Core Execution Operation_Journal records, and Change_Set_ID is not an approved Entity_Key. Preserve before/after evidence through the approved evidence-chunk owner contract; a delete has a before-image and no after-image.

Separately retain one Change Set transaction-envelope event under Resource_Key=`Change_Management`, Action_Key=`edit`, with blank Entity fields, validated Project_ID, the same Request_ID and a bounded reason code for `CHANGE_SET_PREPARED`, `CHANGE_SET_APPLY_ATTEMPT` or `CHANGE_SET_RECONCILIATION`. This envelope describes the Change Set journal state, not a substitute for the per-operation audit events. It must preserve the existing append-only attempt/reconciliation history.

`Change_Set_Journal` currently has 17 required columns and no Request_ID column. Do not add a new column or infer a request link from Actor_ID/email. Instead, the original apply request's `REQUEST_RESERVED` Event_Details must carry exact `changeSetId` and `changeRequestId`; its `REQUEST_COMPLETED`/`REQUEST_FAILED` event also carries `changeSetId`. A later reconciliation RPC has its own durable Request_ID; its reservation event carries `changeSetId` and `reconciliationOfRequestId`. The reconciler locates the original request only by an exact unique match on Change_Set_ID + Change_Request_ID + validated Project_ID + apply endpoint in immutable API_Request_Events, then verifies the matching ledger row. Missing or multiple matches fail closed. The original request receives `RECONCILIATION_RESOLVED` or `RECONCILIATION_RESUMED` with `reconciliationRequestId` and evidence references; the reconciliation RPC's own request completes separately. This creates a durable cross-reference without a new Change_Set_Journal field or child table.

This is the recommended logical mapping derived from the current adapter's exact domain/resource/action checks and DEC-018/019. It does not authorize source/runtime changes, Document Control implementation, or TEST/Production mutation. The Change Request Approved/Rejected transition's `Approvals` versus `Change_Management` Resource_Key remains separately open.


**Change Request approval attribution resolution (2026-12-17):** the target Resource_Key follows the resource/action authorization boundary, not the legacy Module_Name label. Therefore Approved/Rejected Change Request transitions use `Approvals` + `approve`; Submitted/Withdrawn and other non-decision transitions use `Change_Management` + `edit`. The Change_Request_ID remains an untyped source identifier (no Entity_Key/Entity_ID); Project_ID is populated only from the validated project scope. No new resource/action is introduced.

**Progress-review secondary schedule mutation (2026-12-17):** when `apiReviewProgressLog` applies an accepted/rejected progress decision to its linked Activity, the source preflights `Progress.approve` and `Project_Schedule.edit`, then writes the Activity row and recalculates derived progress. The target must emit (1) the Progress approval event under `Progress.approve` and (2) a correlated secondary schedule event under `Project_Schedule.edit`, with `Entity_Key=Activities`, exact `Activity_ID`, validated `Project_ID`, the same `Request_ID`, and separate before/after evidence. Derived roll-up effects must be included in the evidence/operation record; do not misattribute the secondary write as an independent user `Activities.edit` grant.


### 9.5. Stable actor and request provenance — 2026-12-17

Current source evidence establishes these identity/correlation semantics:

- `buildAuthenticatedUserContext_` constructs `ctx.user.userId` from the exact `Users.User_ID` row after unique-ID and active-account validation. This is the authoritative stable actor identity available at the authenticated mutation boundary. The target `Actor_User_ID` must use this exact ID; the immutable `Actor_Identity_Snapshot` may retain the event-time email/name. Never derive a historical User_ID by joining a legacy email or username.
- `Security.gs writeAuditLog_()` currently writes only `User_Email` and `User_Name` snapshots, plus legacy Action/Module_Name/Record_ID/before/after/Reason. It does not write stable User_ID, canonical Resource/Entity/Action fields, Project_ID, Request_ID or Operation_ID. This is a source-to-target contract gap, not evidence that the target fields are optional for Core Execution.
- `dispatchIdempotentMutationV2_()` writes `API_Request_Ledger.Actor_ID` as `ctx.user.userId` when present, falling back to email. Because authenticated context construction already requires a unique User_ID, the target must require stable User_ID and remove the email fallback. `Scope_Key` is a SHA-256 digest of actor + endpoint + Project_ID + idempotency key; it is a uniqueness/scope digest, not a User, Project, Entity or Request foreign key.
- The idempotent mutation wrapper generates its durable `API_Request_Ledger.Request_ID` internally, but does not currently propagate that value to endpoint writers or `writeAuditLog_()`. `apiDispatchV2` separately generates/accepts a response-correlation Request_ID that is not persisted in the ledger and is not the canonical Audit_Logs.Request_ID FK. Never substitute that ephemeral wrapper value for a durable request reference.
- ChangeSet.gs currently passes the actor email into the Change Set adapter. Preserve Change_Set_Journal.Actor_ID as the existing event-time email snapshot; it is not a Users FK and must never be converted by email lookup. Each target Change Set Audit_Logs event instead carries the exact authenticated Actor_User_ID and immutable Actor_Identity_Snapshot from its request context. Do not add the unapproved Change_Set_Attempts child table or a new actor field to the journal.
- For target Core Execution mutations, propagate the exact durable `API_Request_Ledger.Request_ID` into the audit/operation transaction context. `Operation_ID` is populated only from the exact committed Core Execution Operation_Journal record; it is never synthesized from Request_ID, Change_Set_ID or Record_ID. Change Set operations use Request_ID correlation and leave Operation_ID blank.
- Every user-initiated audited RPC action—including resource mutations, cross-domain mutations and aggregate exports—must reserve one durable API_Request_Ledger row before its first business write or Audit_Logs append. Request_ID is the generated ledger primary key and is the only permitted Audit_Logs.Request_ID source. For idempotent endpoints, Idempotency_Key is caller-supplied and nonblank. For non-idempotent endpoints, Idempotency_Key remains blank while the ledger row still receives a unique durable Request_ID; the schema's conditional (Scope_Key, Idempotency_Key) uniqueness applies only when the key is nonblank, so each non-idempotent invocation is distinct and has no replay/deduplication promise. Do not manufacture a fake idempotency key and never use the ephemeral apiDispatchV2 response Request_ID.

**Target propagation requirement:** the request context must be established once after authentication and before the domain write, then passed unchanged to the service, operation journal, evidence writer and audit writer. The same Request_ID, Actor_User_ID, identity snapshot and validated Project_ID must be read-back verified across linked records. A failed or ambiguous audit append must prevent commit or force the existing reconciliation state; never fall back to email-based identity or unpersisted request tokens.


### 9.6. Durable request context and non-idempotent request semantics — 2026-12-17

**One immutable request context per audited RPC action.** After authentication and request validation, establish one server-side context containing the exact `Actor_User_ID`, immutable `Actor_Identity_Snapshot`, canonical endpoint, validated `Project_ID`, durable `Request_ID` and idempotency metadata. Verify its `API_Request_Ledger` row before the first business-data write or audit append. Pass the same context unchanged through authorization-under-lock, service, repository/adapter, operation journal, evidence writer and Audit_Logs. No downstream layer may mint or substitute a Request_ID.

**Request key behavior is determined by endpoint policy:**

| Request class | Idempotency_Key | Scope_Key | Replay behavior |
|---|---|---|---|
| Idempotency-eligible endpoint invoked with a client key | Required nonblank client key | Deterministic digest of exact Actor_User_ID + canonical endpoint + validated Project_ID + normalized key | Same payload may replay only a verified COMPLETED response after current authorization is rechecked; changed payload at the same scope conflicts; IN_PROGRESS/INDETERMINATE is blocked |
| Non-idempotent endpoint, or an eligible endpoint invoked without a key where its existing contract permits this | Blank | Unique request-specific digest including the newly generated Request_ID | New Request_ID per intent; never automatically replayed |

The existing physical schema already defines uniqueness for `Scope_Key` + nonblank `Idempotency_Key`; it does not require non-idempotent requests to invent a client key. Keep Scope_Key nonblank/unique for ledger integrity, but never treat it as an FK. `Payload_Fingerprint` is retained for both request classes. An expired idempotency key is not reused; `Expires_At` controls replay eligibility only. Request rows are never automatically deleted, pruned or reused, because downstream audit/operation/event/evidence records may retain Request_ID FKs.

**Correlation and ownership:**
- `API_Request_Ledger` is the sole durable owner of Request_ID. Create/read-back it before business mutation. The request row and its initial identity/scope fields are immutable; permitted status/response fields are updated only under the request state machine, with one append-only `API_Request_Events` row per transition.
- A Core Execution request can contain multiple operation attempts. Each attempt has a new Operation_ID and exact sequence/attempt number, but all attempts and resulting Audit_Logs rows retain the same Request_ID. A committed Core Execution audit event carries both Request_ID and Operation_ID.
- Change Set and other approved non-Core Execution mutation/export events carry Request_ID and leave Operation_ID blank. A multi-event aggregate (such as composite export or Progress approval plus linked Activity synchronization) shares one Request_ID; each actual Core Execution operation still receives its own Operation_ID where applicable.
- Project_ID is derived from the validated entity/parent chain, never trusted from the client. For Project creation, allocate and validate the new immutable Project_ID before reserving the request and persist it in the request row. Blank Project_ID is reserved for genuinely global requests.
- Authentication/session and trusted system events that are not mutation/export requests may leave Request_ID blank. The ephemeral Request_ID generated by `apiDispatchV2` is response correlation only and is never persisted as a foreign key.

**Implementation gap:** the repository contains two distinct injected-port coordinators. `CoreExecutionPhysicalPortAdapter.gs` is the stronger target-aligned prototype: it resolves a stable actor plus snapshot, requires the authorization port to return a validated Project_ID, creates/read-back verifies the target-format request row, appends/read-back verifies API_Request_Events, stores operation/evidence/audit records and handles ambiguous writes/reconciliation. It is not yet integrated into the RPC dispatcher/service path, still requires a nonblank `requestKey`, generates a new Request_ID inside each `executeMutation`, and creates only one operation per request rather than consuming a shared multi-operation request context. `CoreExecutionSheetsAdapter.gs` is an older prototype that still writes source-shaped Actor_ID fields and has no request-event writer; do not treat it as the physical target adapter.

`pmsCorePhysicalBuildRequestRow` also requires a nonblank idempotency key. `Security.gs getIdempotencyLedgerSheet_` still validates the legacy 13-column API_Request_Ledger header, while the approved target contract has 15 columns including Actor_User_ID, Actor_Identity_Snapshot and Response_Evidence_ID. `dispatchIdempotentMutationV2_` remains a separate wrapper: it does not propagate its durable Request_ID into endpoint writers; `idempotencyProjectScope_` extracts Project_ID from endpoint arguments/payload before full entity/parent-chain validation; actor scope is lowercased and falls back to email; and `pruneExpiredIdempotencyLedgerRows_` physically deletes expired completed/reset-invalidated rows and may overwrite/reuse an expired matching row. These dispatcher behaviors conflict with the target stable identity, validated scope and no-pruning/no-reuse contracts. Security.gs and the legacy SheetsAdapter do not append the approved API_Request_Events history; the PhysicalPortAdapter does, but only inside its isolated Core Execution flow. The target must integrate one request-context owner across all audited mutation endpoints and reuse the PhysicalPortAdapter's verified event/evidence/compensation patterns.

Implementation alignment must coordinate `DatabaseSchemaManifest.gs`, `Security.gs`, `CoreExecutionPhysicalContract.gs`, `CoreExecutionPhysicalPortAdapter.gs`, `CoreExecutionService.gs`, `CoreExecutionPortRepository.gs`, the legacy `CoreExecutionSheetsAdapter.gs` disposition, the shared audit writer and all linked synthetic tests. Endpoint-specific replay policies must remain intact. Permit blank Idempotency_Key only for non-idempotent invocations; enforce endpoint eligibility/requiredness server-side; generate request-specific Scope_Key for blank-key calls; and do not mint a second request ID downstream.

This closes the target interpretation using the already approved fields and no new table. It does not authorize runtime/test changes, physical initialization, live storage access, TEST/Production mutation, migration or deployment.

### Request-context contract and acceptance scenarios — 2026-12-17

The approved target contract reuses the existing API_Request_Ledger; it adds no table or field:

- Resolve Actor_User_ID from authenticated ctx.user.userId, the exact Users.User_ID. It is required for user-initiated target mutations. Actor_Identity_Snapshot is a separate immutable event-time snapshot containing email and display name. For a trusted system actor it identifies the approved system actor code/component. The snapshot is descriptive and is never an authorization source.
- Establish validated Project_ID once after authentication and authorization, then pass the same value to the request ledger, operation journal, evidence owner and every linked audit event. It is blank only for an explicitly allowlisted global operation. Never infer it from Record_ID.
- Every target mutation reserves a durable API_Request_Ledger row before its domain write. Idempotent endpoints require a caller Idempotency_Key; non-idempotent endpoints leave Idempotency_Key blank but still receive a unique durable Request_ID. A blank key means a new request each invocation, not replay protection. The existing conditional unique constraint on (Scope_Key, Idempotency_Key) does not prohibit multiple blank-key requests.
- For idempotent requests, compute Scope_Key as the SHA-256 digest over exact stable Actor_User_ID, canonical endpoint, validated Project_ID and normalized nonblank Idempotency_Key. For non-idempotent requests, include the newly generated Request_ID in the digest so each invocation receives a distinct Scope_Key even when actor, endpoint, Project_ID and payload are identical. Scope_Key is not a foreign key. Recompute it from the persisted fields and fail closed on mismatch; revalidate current authorization independently of the digest.
- Audit_Logs.Request_ID references the exact durable ledger row. Operation_ID is populated only from the exact committed Core_Execution_Operation_Journal record; it remains blank for Change Set and all other non-Core-Execution events. The ephemeral apiDispatchV2 response token is never persisted as a foreign key.
- Change Set audit events use the same durable Request_ID, Actor_User_ID, immutable actor snapshot and validated Project_ID. Change_Set_Journal.Actor_ID remains a preserved email snapshot; stable identity is carried by the request/audit context. No Change_Set_Attempts child or new journal actor field is approved.

Acceptance scenarios to add to existing WP-03 test traceability (tests remain NOT_STARTED until implementation):

1. Idempotent replay with the same Actor_User_ID, endpoint, Project_ID and Idempotency_Key returns the same Request_ID and does not duplicate the mutation or audit rows.
2. The same key used by a different actor, endpoint or Project_ID produces a different idempotency scope and cannot replay another request; the same exact scope with a different payload is rejected as a conflict. Current permission/assignment checks still run on replay.
3. A non-idempotent request persists a blank Idempotency_Key, a unique Request_ID and a Scope_Key digest that includes that Request_ID; a second invocation with the same actor, endpoint, Project_ID and payload receives a different Request_ID and different Scope_Key and is not treated as a replay.
4. A tampered or stale idempotent Scope_Key (actor/endpoint/Project/key) or non-idempotent Scope_Key (actor/endpoint/Project/Request_ID) is recomputed from stored fields and rejected before replay or mutation.
5. Actor_User_ID equals the exact authenticated Users.User_ID; an email-only fallback is rejected. The immutable snapshot is stored once and is unchanged across all correlated rows.
6. The same validated Project_ID is propagated across request, operation, evidence and audit records; approved global operations remain blank.
6a. A caller-supplied Project_ID that conflicts with the exact stored entity/parent chain is rejected before request reservation or mutation; the request Scope_Key and ledger Project_ID use only the server-validated value.
7. Audit_Logs.Request_ID resolves only to the exact API_Request_Ledger row; no ephemeral dispatcher token is accepted.
8. Operation_ID resolves only to a committed Core Execution operation. Change Set and other non-Core events keep Operation_ID blank.
9. Change Set apply reservation event carries exact changeSetId/changeRequestId; per-operation and envelope audits share the original Request_ID. Change_Set_Journal.Actor_ID remains an email snapshot. Reconciliation resolves exactly one original request by Change_Set_ID + Change_Request_ID + validated Project_ID + endpoint, then links its RECONCILIATION_RESOLVED/RESUMED event to the reconciliation RPC's separate Request_ID. No Request_ID journal column, email-to-User_ID inference or unapproved child table is added.
10. Historical email-only actors and rows without Request_ID/Operation_ID/validated Project_ID remain unchanged; no synthetic IDs or guessed links are created.
11. Every permitted request status transition appends exactly one API_Request_Events row with the same Request_ID, stable Actor_User_ID and immutable snapshot; ambiguous/missing event append blocks terminal transition or enters reconciliation.
12. The target 15-column API_Request_Ledger headers validate exactly; the legacy 13-column source validator cannot silently accept the target schema or vice versa.
13. Expired request rows remain intact and are never reused or deleted; a new idempotent intent after expiry requires a new Idempotency_Key and new Request_ID. The current prune/reuse behavior is rejected by target tests.
14. CoreExecutionPhysicalPortAdapter consumes the shared request context without generating a second Request_ID and supports multiple operation attempts under one request; a second operation retains the same Request_ID and receives a distinct Operation_ID/sequence/attempt.
15. The legacy CoreExecutionSheetsAdapter cannot be wired as the target physical adapter unless its source-shaped Actor_ID/request handling is removed or it is explicitly retired from the execution path; both coordinators must not implement conflicting request contracts.

### 9.7. Coordinated implementation sequence and existing test coverage — 2026-12-17

This is a file-level implementation plan, not authorization to change runtime or physical storage. Build on the existing `CoreExecutionPhysicalPortAdapter.gs` and its verified failure/reconciliation patterns; do not fork a third request coordinator or add a request table.

| Sequence | Existing file(s) | Required coordinated change |
|---|---|---|
| 1 — physical schema authority | `DatabaseSchemaManifest.gs`; `Database.gs`; `Security.gs getIdempotencyLedgerSheet_()`; `CoreExecutionPhysicalContract.gs` | Align target `API_Request_Ledger` to its exact 15 ordered headers. Keep the legacy 13-column source schema explicitly identified as migration source only. Make the physical row builder permit blank `Idempotency_Key` for non-idempotent requests while preserving all other required fields; enforce endpoint key policy in the trusted request coordinator, not in browser data. Preserve `API_Request_Events` headers and typed Request_ID/Actor_User_ID relationships. |
| 2 — one request coordinator at each RPC transaction boundary | `Security.gs` (`apiDispatchV2`, `dispatchIdempotentMutationV2_`, `idempotencyProjectScope_`, `getIdempotencyLedgerSheet_`, `pruneExpiredIdempotencyLedgerRows_`, `writeAuditLog_`) | Unify keyed and unkeyed request reservation so every user-initiated audited RPC action, including exports, has one durable request row before its first business write or audit append. Use exact case-preserved authenticated User_ID and immutable snapshot. Resolve Project_ID from server-side endpoint/entity/parent validation, not argument/payload extraction. Keyed requests use deterministic actor/endpoint/Project/key scope; unkeyed requests include newly generated Request_ID in Scope_Key and are never replayed. Remove email fallback/lowercasing, expired-row deletion/reuse, and ephemeral response-ID FK use. Append/read-back one API_Request_Events event for each permitted state transition. Preserve every endpoint-specific completed-replay policy and current authorization recheck. |
| 3 — Core Execution service/context pass-through | `CoreExecutionService.gs`; `CoreExecutionPortRepository.gs`; `CoreExecutionPhysicalPortAdapter.gs` | Pass one server-established immutable request context (Request_ID, Actor_User_ID, snapshot, validated Project_ID, endpoint, key mode, reason) through service and repository. Extend the PhysicalPortAdapter to consume that context without minting a second Request_ID; keep its under-lock authorization recheck and exact validated Project_ID. Support multiple operation attempts under one Request_ID with distinct Operation_ID/sequence/attempt. Preserve request-event, operation-event, evidence, audit read-back and guarded compensation/reconciliation behavior already present. |
| 4 — legacy prototype disposition | `CoreExecutionSheetsAdapter.gs`; `CoreExecutionPortRepository.gs`; related integration tests | Do not allow the older source-shaped SheetsAdapter to remain a second production transaction path. Either align it to the same canonical request context/physical DTO contract or retire it from the target execution path after confirming no caller depends on it. Keep only one authoritative request/audit transaction behavior. |
| 5 — cross-domain writer propagation | `Code.gs`; `Governance.gs`; `ChangeSet.gs`; `EVM.gs`; `Database.gs`; `Security.gs` shared audit writer | Propagate the same durable request context to all active audited mutation and export writers, including REQUEST_COMPLETED/REQUEST_FAILED paths. Each non-Core Execution event references Request_ID and leaves Operation_ID blank; each Core Execution event references its exact committed Operation_ID. Preserve the approved per-resource/action mappings, endpoint-specific authorization, existing Change Set Journal email snapshot, and blocked/deferred DEC-019 endpoints. Multi-event operations share one Request_ID. |
| 6 — synthetic regression coverage | `tests/core_execution_physical_contract.test.js`; `tests/core_execution_physical_port_adapter.test.js`; `tests/core_execution_service.test.js`; `tests/core_execution_service_port_integration.test.js`; `tests/core_execution_sheets_adapter.test.js`; `tests/security_rpc_ingress_contract.test.js`; `tests/security_rpc_target_controls.test.js`; `tests/security_evm_replay.test.js`; `tests/security_governance_replay.test.js`; `tests/core_execution_schema_spec.test.js` | Extend existing tests rather than creating duplicate IDs/files: blank-key non-idempotent calls and exports, distinct Request_ID/Scope_Key for identical successive intents, exact keyed replay/conflict, expired-key no-prune/no-reuse, validated Project scope, exact actor casing/no email fallback, request-event append/read-back and ambiguous-write behavior, REQUEST_COMPLETED/REQUEST_FAILED details, Change Set correlation without a new journal column, one Request_ID across multiple operations/events, distinct Operation_ID/attempts, lock-boundary/deadlock behavior, exact API_Request_Ledger 15-header parity, and preservation of endpoint-specific replay/authorization policies. Decide whether the legacy SheetsAdapter tests remain compatibility tests or are removed only after the adapter is explicitly retired. |
| 7 — validation boundary | Existing Node test suite and GitHub Actions offline regression; separately authorized isolated Apps Script/Sheets test | Run the complete offline suite after each coordinated code change. Then, only when the environment gate and explicit authorization permit, verify physical header parity, lock/concurrency, exact read-back, request-event append failure, partial writes, compensation, reconciliation, quota/capacity and backup/restore in disposable TEST. Node tests alone never close platform acceptance. |

**Existing positive implementation evidence:** `CoreExecutionPhysicalPortAdapter.gs` already has server actor resolution, validated Project scope from its authorization port, canonical physical request/operation/audit DTOs, request/operation event append/read-back, request/operation-owned evidence chunks, ambiguous-write handling and post-audit reconciliation. Its existing tests in `core_execution_physical_port_adapter.test.js` cover these controls. Preserve and extend this work; the key remaining Core Execution changes are optional idempotency key semantics, shared request-context ownership/multi-operation support and RPC integration.

**No implementation order may bypass these invariants:** authorize under the shared lock before reserving the request; read-back verify the request row and initial event before the first business write; never compensate after the verified audit commit; never replay IN_PROGRESS/INDETERMINATE; never delete/reuse request rows; never infer actor or Project scope; and never weaken endpoint-specific replay policy. This sequence adds no module, table, feature, paid service or Production action.


### 9.8. Request state-machine and event-contract reconciliation — 2026-12-17

The current prototypes expose an unresolved status/event mismatch. The recommended request states are `IN_PROGRESS`, `COMPLETED`, `FAILED`, `INDETERMINATE`, `RECONCILIATION_REQUIRED` and `RESET_INVALIDATED`. `FAILED` distinguishes a proven no-write/verified rollback from an uncertain outcome; it is terminal and never automatically replayed. `INDETERMINATE` means the final outcome cannot be established. `RECONCILIATION_REQUIRED` means commit/compensation/journal inconsistency or post-commit finalization needs trusted-Administrator action. Both block replay. `RESET_INVALIDATED` means a completed response is no longer replayable after an authorized reset/import; it does not delete business or request history.

The detailed allowed-transition matrix and event payload contracts are in CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md §3.5.2. `REQUEST_COMPLETED` and `REQUEST_FAILED` cover audited non-mutating RPC actions such as CSV export; they retain Request_ID and no Operation_ID. The important invariants are:
- Initial `IN_PROGRESS` projection and `REQUEST_RESERVED` event are both read-back verified before the business write.
- `COMPLETED` requires all operations, audit references, response representation and terminal event verified.
- `FAILED` requires exact proof of no write or verified compensation and no audit commit.
- `INDETERMINATE`/ `RECONCILIATION_REQUIRED` never replay automatically; trusted Admin resolution must prove COMPLETED or FAILED, or explicitly resume under the same Request_ID with a new Operation_ID/Attempt_Number and a `RECONCILIATION_RESUMED` event.
- `RESET_INVALIDATED` is appended by the trusted Administrator performing reset/import; request identity and original actor remain unchanged.
- If an event append/read-back is ambiguous, never append a later event from a stale Prior_Status.

**Schema/package status:** `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` now registers the complete request state set, allowed transition matrix and bounded request event types/details, including `REQUEST_COMPLETED`/`REQUEST_FAILED` for audited non-mutating RPC actions such as exports, `POST_COMMIT_FINAL_FLUSH_FAILURE`, `RESET_INVALIDATED`, `RECONCILIATION_RESOLVED` and `RECONCILIATION_RESUMED`. `tests/core_execution_schema_spec.test.js` and its validator enforce this contract; latest GitHub Actions run 50045618002 passed 197/197 offline tests, including the Change Set request-event correlation payload contract. This closes the schema-level request lifecycle design. Runtime remains unimplemented: the physical adapter does not yet expose trusted-Administrator reconciliation/resume, the legacy Security dispatcher still resets replay state without appending a request event, and the legacy SheetsAdapter remains a non-target prototype. Do not infer runtime acceptance from schema validation.


### 9.9. Active RPC mutation endpoint, request-context and lock-boundary census — 2026-12-17

**Review baseline:** live `modernization/control-baseline` HEAD `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`. Read-only review of the current endpoint bodies in `Code.gs`, `Security.gs`, `Governance.gs`, `ChangeSet.gs`, `EVM.gs` and the helper writers in `Database.gs`. No runtime or physical schema was changed.

#### A. RPC entry and current request-context break

| Boundary | Current source behavior | Target consequence |
|---|---|---|
| `apiDispatchV2` | Validates the request, creates a response `requestId`, and only enters `dispatchIdempotentMutationV2_` when a client key is supplied for an endpoint in the finite allowlist. Otherwise it calls `apiDispatch` directly. | The response `requestId` is not persisted and is never a Request FK. A blank-key mutation currently bypasses the durable request ledger entirely. |
| `apiDispatch` | Sets the authenticated token context, authenticates non-login endpoints, validates arguments and invokes the allowlisted endpoint. | Keep the allowlist and authentication boundary. Endpoint-specific authorization and Project ancestry checks must remain authoritative; dispatcher authentication is not permission to mutate. |
| `dispatchIdempotentMutationV2_` | Acquires ScriptLock, rebuilds authenticated context, derives actor with a User_ID-to-email fallback, obtains Project scope from the raw argument helper, computes a scope digest, prunes expired rows, writes an IN_PROGRESS row, calls the endpoint under the same lock, then writes COMPLETED or INDETERMINATE. | Conflicts with the approved target: require stable User_ID with no email fallback; resolve Project_ID from the endpoint's server-validated entity/parent ancestry, not raw payload; never prune, overwrite or reuse request rows; support blank-key non-idempotent requests with a new Request_ID and request-specific Scope_Key. |
| Endpoint-specific replay | Completed-response replay calls endpoint-specific authorization/replay policies before returning stored JSON; unsupported replay policies fail closed. | Preserve these policies. Never return a cached response solely because Scope_Key and payload match. |
| Request propagation | The durable ledger Request_ID is local to the wrapper and is not passed to endpoint writers, `writeAuditLog_()`, Change Set or EVM helpers. The wrapper's Request_ID is distinct from the response metadata ID. | Establish one immutable request context and pass the exact durable Request_ID, Actor_User_ID, identity snapshot and validated Project_ID through all linked writes and read-backs. |

The source ledger validator currently requires the legacy 13-column layout; the approved target proposal is the existing 15-field ledger contract. The wrapper also calls `pruneExpiredIdempotencyLedgerRows_()` and can reuse an expired completed/reset-invalidated row. Both behaviors are prohibited by the target retention and FK-preservation rules. `idempotencyProjectScope_()` is a preflight hint based on endpoint/argument shapes, not proof of Project ownership or ancestry.

#### B. Endpoint and lock-boundary map

The following map distinguishes the endpoint's own lock from a helper-owned lock. Most ordinary endpoints use `hasLock()` and acquire/release only when the current execution does not already hold ScriptLock; this is the existing mechanism that allows the keyed dispatcher wrapper to call them without a second wait. It is not yet a unified request transaction contract.

| Source family | RPC endpoints / writers | Current authorization and scope boundary | Current lock and request treatment |
|---|---|---|---|
| User administration (`Code.gs`) | `apiCreateUser`, `apiUpdateUser`, `apiAdminResetPassword`, `apiAdminDeleteUser`, `apiToggleUserStatus` | Trusted Administrator or exact `Users_Admin` permission; user creation/update may validate multiple Project Assignments. No single Project_ID represents the whole user-administration request. | Each endpoint acquires ScriptLock before authorization, performs multi-row user/credential/session/assignment writes and emits audit. These endpoints are not in the idempotency allowlist. Target request scope is global/blank Project_ID; stable actor and one durable Request_ID must cover the entire multi-row operation. |
| Project master (`Code.gs`) | `apiCreateProject`, `apiUpdateProject`, `apiArchiveProject` | `Projects.create/edit`; update/archive validate the exact Project record. Create allocates or accepts the new Project_ID inside the endpoint. | Each uses ownership-aware ScriptLock; all are idempotency-eligible. For create, allocate and validate the exact new Project_ID before request reservation; never trust the raw payload Project_ID as already validated. |
| Hierarchy and schedule (`Code.gs`) | `apiSetWbsRecordArchived`, `apiDeleteWbsRecord`, `apiSaveMainWbs`, `apiSaveActivity`, `apiSaveExecutionDependency`, `apiSaveSubActivity`, `apiSaveTask`, `apiArchiveExecutionRecord`, `apiCreateProjectBaseline`, `apiRecalculateWeightedProgress`, `apiQuickUpdateGanttActivity` | Endpoint-specific WBS/schedule/dependency permission checks plus exact same-Project parent/record validation. Some endpoints perform multiple dependent writes, progress recalculation and compensation. | Each uses ownership-aware ScriptLock and is in the idempotency allowlist. Project_ID must be resolved from the exact record/parent chain and compared with any submitted value before reservation. One Request_ID must correlate all dependency, roll-up and secondary schedule writes. |
| Project controls and progress (`Code.gs`) | `apiSaveProjectControlRecord`, `apiDeleteProjectControlRecord`, `apiSaveProgressLog`, `apiReviewProgressLog` | Exact registry or Progress permission; validates Project ownership and linked hierarchy. Progress review may also update a linked Activity and recalculate derived roll-ups. | Each uses ownership-aware ScriptLock and is idempotency-eligible. Progress review must use one Request_ID for both Progress.approve and the correlated Project_Schedule.edit secondary event, with separate evidence. |
| Weekly reporting, workload, procurement and financials (`Code.gs`) | `apiSaveWeeklyReport`, `apiDeleteWeeklyReport`, `apiSaveTeamWorkloadAssignment`, `apiDeleteTeamWorkloadAssignment`, `apiSaveProcurementItem`, `apiDeleteProcurementItem`, `apiSaveFinancialItem`, `apiDeleteFinancialItem` | Exact resource/action permission and Project/record ownership checks; optional Module or source references are checked against the same Project. | Each uses ownership-aware ScriptLock and is idempotency-eligible. Project scope must come from validated record/parent ancestry, not the argument-only digest helper. |
| Project calendar (`Code.gs` + `Database.gs`) | `apiCreateProjectCalendarVersion` → `createProjectCalendarVersion_()`; `apiAssignProjectCalendar` → `assignProjectCalendarToProject_()` | Calendar catalog creation requires trusted Administrator. Assignment requires `WBS_Schedule.edit`, active Project and exact calendar/version/hash/assignment history. | RPC wrappers do not acquire a lock themselves. The Database.gs helpers acquire ScriptLock with `hasLock()` ownership checks and revalidate authorization after lock acquisition. Both endpoints are idempotency-eligible. Preserve helper-owned locking; do not add an unconditional dispatcher lock without refactoring. |
| Aggregate export (`Code.gs`) | `apiExportScopedDatasetCsv` | Performs exact Export permission checks for the selected dataset; composite Schedule export reads nine source tables that map to the eight approved canonical resource keys. | No ScriptLock; appends an Audit_Logs event after reading/export assembly; not in the idempotency allowlist. It is an audited RPC request and needs a durable non-idempotent Request_ID, atomic permission preflight, `REQUEST_COMPLETED` (endpoint/rowCount/canonical resource set/optional response evidence), and one correlated Export event per included canonical resource. It has no Core Execution Operation_ID; oversized CSV response is stored as evidence. |
| PMO digest export (`Code.gs`) | `apiExportUnifiedPmoDigest` | Read-only digest construction after preflighting the complete Export permission union. | No business mutation and no audit append in this endpoint; do not classify it as a mutation merely because it returns an export-like payload. |
| Digest safeguard (`Code.gs`) | `apiSaveDigestTriggerConfig` | Trusted Administrator only; enabling is rejected under DEC-019; only disabling is currently allowed. | Ownership-aware ScriptLock; currently listed as idempotency-eligible. Target is a global non-resource edit event with blank Project/entity scope, bounded reason and verified before/after trigger/property evidence. |
| Deferred PMO/Client Presentation endpoints (`Code.gs`) | `apiUpsertEscalationItem`, `apiCapturePmoSnapshot`, `apiDispatchPmoDigestEmail`, `apiGenerateClientPresentation`; escalation read is also deferred | Each blocked endpoint throws immediately under DEC-019 before its legacy writer body. | Do not include their unreachable legacy writes in the active request-writer map, do not assign resource keys, and do not create request/audit rows for rejected calls. |
| Database transfer/reset (`Code.gs`) | `apiStartFreshDatabase`, `apiCreateDatabaseBackupCopy`, `apiCreateDatabaseTemplateCopy`, `apiImportDatabaseFromGoogleSheet` | Trusted Administrator checks occur inside the transfer/reset critical section. Operations affect global database state; there is no single Project_ID. | Each takes ScriptLock with an unconditional `waitLock()` in the current endpoint. These endpoints are not in the idempotency allowlist. Start Fresh/import also snapshot or invalidate completed ledger responses. Target scope is global/blank Project_ID; request context must be integrated without deleting/reusing ledger history. |
| Meetings and governance (`Governance.gs`) | `apiSaveMeetingRecord`, `apiTransitionMeetingRecord`, `apiSaveChangeRequest`, `apiRecordChangeApproval`, `apiTransitionChangeRequest`, `apiUpsertUnifiedAction`, `apiTransitionUnifiedAction` | Most perform permission and Project Assignment preflight before lock, then repeat authorization/assignment checks under lock before reading/writing the target. Governance-specific participant/decision checks remain additional requirements. | Ownership-aware ScriptLock; all are in the idempotency allowlist. Preserve the second authorization check under lock and use the same validated Project_ID in the request context. |
| Document Control source writers (`Governance.gs`) | `apiCreateDocumentRevision`, `apiSubmitDocumentRevisionForReview`, `apiAcknowledgeDocumentTransmittal`, `apiRejectDocumentRevision`, `apiApproveDocumentRevision` | Permission and Project Assignment preflight is repeated under lock; revision/receipt/approval rules are endpoint-specific. | Ownership-aware ScriptLock and idempotency-eligible in legacy source, but Document Control remains proposal-only/deferred under DEC-026 and its separate gate. Do not include it in the PPCS core runtime tranche until that gate authorizes it. |
| Quality (`Governance.gs`) | `apiSaveQualityInspection`, `apiRecordQualityInspectionResult`, `apiCreateQualityNcr`, `apiCreateQualityAction`, `apiTransitionQualityAction`, `apiVerifyQualityAction`, `apiRecordQualityAcceptance`, `apiTransitionQualityNcr` | Permission and Project Assignment preflight is repeated under lock; immutable accepted records and inspection/NCR/action workflow constraints are endpoint-specific. | Ownership-aware ScriptLock and idempotency-eligible. Keep all workflow checks and linked evidence validations inside the same critical section. |
| Change Set apply (`ChangeSet.gs`) | `apiApplyApprovedChangeSet` → `executeApprovedChangeSetAppsScript_()` / adapter | Initial `Approvals.approve` and active Project check occur before adapter lock; adapter `withLock` repeats auth, Project Assignment, Project state and actor-email checks, then preflights every operation's exact resource/action before writes. | Not in the idempotency allowlist. Adapter `withLock` unconditionally waits/releases ScriptLock. Journal fingerprint/Change_Set_ID is a transaction identity, not API Request_ID. Current actor is email; target requires stable User_ID/snapshot and durable Request_ID. Preserve per-operation compensation and journal reconciliation. |
| Change Set reconciliation (`ChangeSet.gs`) | `apiReconcileChangeSetJournal` | Acquires lock first, then requires trusted Administrator/Approvals.approve and independently verifies journal, Change Request, approvals, baselines, before-images and business after-images. | Unconditional ScriptLock; not in idempotency allowlist. It is a separate trusted reconciliation request, correlated to its own durable Request_ID while preserving the original Change Set request identity and attempt history. |
| EVM (`EVM.gs`) | `apiCreateEvmCostBaseline`, `apiApproveEvmCostBaseline`, `apiCreateEvmEarnedValueEvidence`, `apiReviewEvmEarnedValueEvidence`, `apiCreateEvmActualCost`, `apiReviewEvmActualCost`, `apiSubmitEvmPeriodControl`, `apiApproveEvmPeriodControl`, `apiCalculateEvmPeriod` | Each endpoint acquires ScriptLock, then `evmRequireProject_()` revalidates Financials permission and active Project; EVM-specific baseline, evidence, period and separation-of-duties rules follow. | Ownership-aware ScriptLock; all are idempotency-eligible. `evmRequireActor_()` currently requires email; target must use the authenticated stable User_ID plus snapshot. EVM helper compensation can delete a newly appended failed audit row; reconcile this with the target append-only event contract before implementation. |
| Authentication/session (`Security.gs`) | `apiLoginWithPassword`, `apiLoginWithGoogleCredential`, `apiLogout` | Login validates credentials/Google claims and exact active User identity; Google token verification is outside the lock, session creation is inside. Logout revokes the token's exact session. | Login/session helpers use ownership-aware ScriptLock. Authentication LOGIN is an approved non-resource event and may leave Request_ID blank under its separate event contract; it is not a Core Execution mutation request. Logout currently writes no Audit_Logs event. |

`Database.gs` contains no public `api*` endpoint in this census; its calendar writers are called by Code.gs, while the progress engine is a helper whose callers own the mutation critical section. `apiSaveProjectWbsDepth` is a compatibility no-op returning fixed depth 2; it does not write or audit and is not a mutation request.

#### C. Lock composition and required target coordinator

1. **One lock owner per request.** The target request coordinator owns the single ScriptLock from request-scope validation/reservation through business writes, operation/evidence/audit appends, exact read-back, terminal request event/state and final Spreadsheet flush. Endpoint/service methods receive the already-established context and do not independently wait on a second lock.
2. **Refactor unconditional lock users before enabling a universal coordinator.** At minimum, `createAppsScriptChangeSetAdapter_().withLock`, `apiReconcileChangeSetJournal`, `apiStartFreshDatabase`, `apiCreateDatabaseBackupCopy`, `apiCreateDatabaseTemplateCopy` and `apiImportDatabaseFromGoogleSheet` currently call `waitLock()` unconditionally. Convert them to an explicit lock-owner contract or keep them as top-level coordinators that create their own request context. Never call them beneath a held dispatcher lock in their current form.
3. **Preserve authorization order.** Endpoint-specific permission, trusted Administrator, Project Assignment, record ownership, active Project, workflow and replay checks must execute before the first business write and inside the lock. A generic authenticated dispatcher context cannot replace these checks. For completed idempotent replay, retain current endpoint-specific replay authorization before returning the stored response.
4. **Reserve only after exact scope is known.** The endpoint preflight must return the canonical endpoint, exact stable Actor_User_ID/snapshot and validated Project_ID from server-side entity/parent ancestry. Project creation must allocate/validate its Project_ID first. Global user administration, database transfer/reset and digest-trigger configuration use blank Project_ID. Do not reserve from `idempotencyProjectScope_()` raw argument extraction alone.
5. **Avoid duplicate preflight and TOCTOU.** Split each endpoint into a read/authorize/validate preflight and a writer callback, or use one endpoint-owned transaction wrapper that performs authorization/scope resolution then request reservation before writes. Do not release the lock between preflight, request reservation and mutation.
6. **Immutable context propagation.** Pass one frozen context object (Request_ID, stable Actor_User_ID, identity snapshot, canonical endpoint, validated Project_ID, idempotency policy/key and request fingerprint) through service, adapter, operation journal, evidence and audit writers. Do not re-read actor/scope independently downstream or substitute `Scope_Key`, Change_Set_ID, Record_ID or the ephemeral RPC response ID.
7. **Terminal outcome and failures.** Business success is not returned until all business rows, operation records, evidence chunks, audit rows, request events/state and response evidence are exact-read-back verified. A write-then-throw is resolved by read-back; uncertain outcomes become INDETERMINATE/RECONCILIATION_REQUIRED and are never automatically replayed. Preserve attempt/event history; no request-row cleanup or reuse.
8. **Non-idempotent requests.** The coordinator creates a fresh Request_ID for every invocation, leaves Idempotency_Key blank, and includes that Request_ID in the request-specific Scope_Key. No automatic replay or deduplication is permitted. The current dispatcher does not implement this path.
9. **Separate event classes.** Authentication/session events keep their approved non-resource handling. Audited exports and global database/digest-trigger mutations are durable user requests but have no Core Execution Operation_ID. Change Set remains a separately journaled multi-operation transaction with one request context and per-operation audit attribution.

#### D. Closure status

This census closes the source discovery portion of the request-context/lock map, not implementation readiness. The target coordinator must still be designed against the endpoint preflight boundaries above, and the current legacy writer integration remains unresolved. No runtime code, physical header, live data, TEST/Production environment or deployment was changed. Keep `PMS-SCH-028` and `DEP-058` OPEN until the shared coordinator, lock composition, request propagation and failure/replay acceptance are implemented and verified.


### 9.10. Core Execution prototype and shared audit-writer integration — 2026-12-17

The offline Core Execution files are prototypes, not an integrated PPCS request coordinator or global Audit_Logs writer.

| Component | Current source boundary | Required target alignment |
|---|---|---|
| CoreExecutionService | Resolves actor and authorizes independently before repository invocation; actor shape lacks immutable identity snapshot and Request_ID. | Consume one coordinator-established immutable request context; no second actor resolver. |
| CoreExecutionPortRepository | Requires actorId and nonblank requestKey; emits synthetic CoreExecution.* endpoint names. | Pass the exact context and actual canonical endpoint policy; allow blank keys only for non-idempotent intents. |
| CoreExecutionSheetsAdapter | Uses legacy 13-field request row/Actor_ID; no request/operation events or evidence chunks. | Retain as earlier offline prototype only; never wire as target adapter. |
| CoreExecutionPhysicalPortAdapter | Owns lock, resolves actor, authorizes, creates Request_ID, requires nonblank key, and writes exactly one operation (sequence 1/attempt 1) with evidence/events/audit/read-back/flush. | Consume the shared request context and existing lock; support multiple ordered operations and non-idempotent requests; do not create a second request or resolve actor again. |
| CoreExecutionPhysicalContract | Physical builders are restricted to five hierarchy Entity_Key values and four lifecycle Action_Key values. Audit builder requires Resource_Key=Entity_Key, typed Entity_ID, Reason, Request_ID and Operation_ID; append uniqueness is by Operation_ID. | Keep these limits for the hierarchy operation journal only; do not reuse this builder as the shared audit writer. |

**Shared target composition (no additional table or field approved):**

1. **Mutation Request Coordinator:** owns one ScriptLock; resolves stable User_ID and immutable snapshot once; performs endpoint-specific permission/assignment/ownership/workflow/ancestry preflight; derives validated Project_ID; reserves and verifies API_Request_Ledger plus REQUEST_RESERVED event; then passes one immutable context to every writer and finalizer.
2. **Core Execution Operation Writer:** hierarchy-only; consumes that context and lock; writes one operation row per actual hierarchy mutation with ordered Operation_Sequence/Attempt_Number, before/after evidence, operation events and exact read-back. It never creates a second Request_ID.
3. **Canonical Audit Writer:** shared across all 28 resources/nine actions; accepts optional typed Entity fields and optional Operation_ID; supports approved global/aggregate events and Resource_Key/Entity_Key differences. Every audited user RPC event references the exact durable Request_ID. Core Execution uses the exact committed Operation_ID; other event families leave it blank.

The current physical audit builder cannot represent blank global/aggregate scopes, non-hierarchy typed entities, optional Operation_ID or Project_Schedule attribution against Activities. The current unique-append helper relies on Operation_ID, so non-Core events need a tested append-recovery intent using existing request/operation event details and a pre-generated Audit_ID. Do not add unapproved columns/tables, blind-retry an ambiguous append, or delete audit history.

Legacy `writeAuditLog_()` writes source fields only and lacks stable actor, canonical resource/entity/action, Project_ID, Request_ID, Operation_ID and evidence references. Existing save/delete/EVM rollback helpers that remove audit rows cannot be carried forward unchanged. Preserve historical Audit_Logs rows exactly; use the canonical writer only after controlled schema cutover. Project creation must store its preallocated Project_ID in request context while separately enforcing global Projects.create authorization.

**Acceptance remains NOT_STARTED:** one actor/context/lock owner; keyed and blank-key request behavior; Project creation scope; multi-operation request sequencing; all resource/action/entity shapes; optional Operation_ID; exact Audit_ID recovery; append-only history; no nested lock; concrete Apps Script/Sheets port and isolated TEST acceptance. The 197/197 offline suite proves the current schema/prototype contracts only, not live storage integration.


### 9.11. Non-Core-Execution Audit_ID intent and ambiguous-append recovery — recommended no-new-column design — 2026-12-17

The shared audit writer must resolve a write-then-throw without relying on Operation_ID for event families that correctly leave Operation_ID blank. The current canonical request state machine already has append-only `API_Request_Events.Event_Details`, request-owned evidence chunks and a 15-field request row; do not add a table or physical column for this purpose.

**Recommended contract for design validation:**

1. Before the first business write, the request coordinator precomputes the complete ordered set of non-Core-Execution audit events required by the endpoint preflight (for example, the per-resource export set, Change Set envelope/per-operation events, Progress review and its secondary Activity event, or a global digest-trigger disable event).
2. Generate one collision-checked opaque Audit_ID per planned event while holding the shared lock. Persist the ordered audit intent list, including Audit_ID, event ordinal and a canonical event-descriptor fingerprint, in the initial `REQUEST_RESERVED` event's `Event_Details`. The bounded event-detail schema and validator must explicitly permit this optional `auditIntents` collection; large lists use existing REQUEST-owned EVENT_DETAILS evidence chunks. This is an extension to the existing JSON detail contract, not a new physical column/table, and remains subject to schema-validator acceptance.
3. The domain writer and shared audit writer consume only the persisted intent list. For each event, reconstruct the exact canonical row from the immutable request context, event descriptor and verified evidence references. Append using its predeclared Audit_ID.
4. On normal return, flush and exact-read-back by Audit_ID; compare every canonical field. On write-then-throw, perform the same exact lookup. If the exact expected row exists, treat the append as committed. If a conflicting row exists, or the outcome cannot be established, move the request to INDETERMINATE/RECONCILIATION_REQUIRED. Never generate a second Audit_ID or blind-retry an ambiguous append.
5. For Core Execution operations, retain the exact Operation_ID uniqueness rule and persist the intended Audit_ID in the operation's existing Audit_ID field before the audit append (or prove an equivalent immutable intent through operation event details). The committed operation must reference the exact verified Audit_ID. This conditional pre-commit Audit_ID projection must be checked against the canonical schema validator before implementation.
6. Once all planned audit intents are verified, the request can proceed to its approved COMPLETED/FAILED/reconciliation transition. A non-Core request with multiple events still has one Request_ID and no synthetic Operation_ID. Authentication/session events remain outside this mutation-request flow where DEC-018 permits blank Request_ID.

**Why this is preferred:** exact Audit_ID is a universal append-recovery key; Operation_ID remains an additional uniqueness constraint only for hierarchy operations. The design reuses existing event-detail/evidence ownership rather than expanding the physical table set. It also makes the full audit intent set knowable before business writes, so a later partial failure can be reconciled without guessing which event rows should exist.

**Not yet closed:** verify that `REQUEST_RESERVED` detail extension and predeclared Operation_Journal.Audit_ID satisfy the canonical schema/validator and state-machine constraints; add deterministic tests for multi-event write-then-throw, missing/conflicting Audit_ID, event-detail chunking, retry and reconciliation. Until then, this is a recommended design, not an approved physical schema change or runtime implementation.


**Validator constraint confirmed (2026-12-17):** the current canonical JSON and `tests/core_execution_schema_spec_validator.js` explicitly allow only `REQUEST_RESERVED.endpoint`; they do not allow `auditIntents`. Likewise `OPERATION_PREPARED` currently allows only `entityKey`, not a planned Audit_ID. Therefore §9.11's intent-carrying approach requires a deliberate amendment to both the JSON event-detail contract and validator expectations/tests. No such schema/validator change has been made in this session. Do not implement the writer against an event detail shape the canonical validator rejects. First add the bounded, deterministic event detail contract (including cardinality/size rules and evidence-chunk behavior), then run the complete offline suite and record the updated schema version/decision disposition before runtime integration.


### 9.12. Shared Mutation Request Coordinator / Operation Writer / Canonical Audit Writer interface — 2026-12-17

This section converts §§9.9–9.11 and the validated schema extension into one implementable interface contract. It does not authorize endpoint integration, runtime/schema initialization, live data access or TEST/Production changes.

#### 9.12.1. Single ownership boundary

The target request coordinator is the sole owner of the durable request lifecycle and the immutable request context. It must not impose a second ScriptLock on an endpoint that already owns one. Each endpoint declares exactly one lock mode:

- **COORDINATOR_OWNS_LOCK:** coordinator acquires, flushes and releases the lock for endpoints with no existing lock owner.
- **CALLER_OWNS_LOCK:** an endpoint/helper that already acquired the lock invokes the coordinator only after lock acquisition and passes an unforgeable in-process lock-held capability; the coordinator verifies ownership and never reacquires/releases it.
- **TOP_LEVEL_TRANSFER:** endpoints with unconditional waitLock semantics (notably Change Set and database transfer/reset families) remain top-level lock owners. Their request reservation and writers execute inside that same critical section; no outer dispatcher lock is added.

A missing/invalid ownership capability fails closed. Authorization, assignment/ownership checks, entity and parent-chain validation, and Project_ID derivation stay inside the existing critical section and precede request reservation. No callback may release a lock owned by another layer.

#### 9.12.2. Immutable request context

After endpoint preflight, the coordinator creates one immutable server-only context with these exact semantic fields:

- `Request_ID`: unique durable API_Request_Ledger primary key.
- `Actor_User_ID`: exact authenticated Users.User_ID; never email or a normalized/lowercased substitute.
- `Actor_Identity_Snapshot`: immutable event-time identity snapshot.
- `Endpoint`: canonical target endpoint name, never a legacy alias.
- `Project_ID`: exact server-validated scope; blank only for an explicitly global endpoint. Project creation preallocates its exact ID before reservation.
- `Idempotency_Key`: exact client key for idempotent endpoints; blank for non-idempotent intents.
- `Scope_Key`: deterministic digest for keyed requests; for non-idempotent requests, a unique digest including the newly generated Request_ID.
- `Payload_Fingerprint`: deterministic canonical payload digest for both request classes.
- `Lock_Owner_Mode` and an internal lock-held capability: process-local coordination data, not persisted or accepted from client input.
- `Audit_Intents`: ordered immutable non-Core audit descriptors and pre-generated Audit_IDs, if applicable.

The context is frozen after reservation. Writers cannot replace actor, endpoint, Project_ID, Request_ID, Scope_Key or idempotency metadata. No writer may mint a second Request_ID.

#### 9.12.3. Reservation and replay order

1. Establish/verify the one lock owner.
2. Resolve the exact stable actor and immutable snapshot.
3. Run endpoint-specific authentication, permission, active Project_Assignment, object ownership, workflow, lifecycle and typed-parent/ancestry checks.
4. Derive Project_ID from validated server-side entities/ancestry; reject conflicting client scope. Preallocate Project_ID for Project creation.
5. Apply the endpoint's existing replay policy. Idempotent endpoints require a nonblank key. Non-idempotent endpoints require a blank key and always create a new Request_ID.
6. For keyed requests, recompute and verify Scope_Key from exact actor/endpoint/Project/key, compare the canonical payload fingerprint, reauthorize before replay, replay only a read-back-verified COMPLETED response, reject changed payload, and block every non-completed state. Expiry never permits pruning or reuse.
7. For blank-key requests, generate a fresh Request_ID and request-specific Scope_Key containing it; do not look up or replay a prior intent.
8. Append API_Request_Ledger and the initial REQUEST_RESERVED event (including Change Set linkage and non-Core auditIntents where required); exact-read-back both, reconstructing REQUEST-owned EVENT_DETAILS evidence when chunked.
9. Only after all reservation evidence is verified may a business writer execute.

The request row is never deleted or reused. Expires_At controls replay eligibility only. Endpoint-specific replay policy remains authoritative; no global allowlist shortcut may bypass endpoint authorization.

#### 9.12.4. Writer contracts and operation sequencing

- **Core Execution Operation Writer:** accepts only the immutable context and the exact validated hierarchy mutation. It does not acquire a lock, resolve actor, reserve a request or create a Request_ID. For each actual hierarchy mutation it creates a unique Operation_ID, contiguous Operation_Sequence and Attempt_Number under the same Request_ID; persists before/after evidence and append-only operation events; records the intended Audit_ID and canonical descriptor fingerprint in OPERATION_PREPARED before the entity write; then exact-read-backs the entity and audit row. Operation_ID remains limited to Core Execution journal events.
- **Canonical Audit Writer:** accepts the immutable context plus one typed event descriptor. It supports only the approved 28 Resource_Key values/nine Action_Key values and the approved optional/blank Entity and Project shapes. It does not infer Resource_Key from Module_Name or Entity_ID from Record_ID. It appends the predeclared Audit_ID, flushes and exact-reads by Audit_ID, comparing every canonical field including Request_ID, Actor_User_ID/snapshot, validated Project_ID, Resource/Action, typed entity, reason, evidence IDs and optional Operation_ID.
- **Non-Core multi-event request:** all required event descriptors are precomputed before the first business write; ordered Audit_ID/sequence/fingerprint descriptors are stored in REQUEST_RESERVED.auditIntents. Large details use existing REQUEST-owned EVENT_DETAILS evidence chunks and must be reconstructed and verified before any write. Non-Core rows share Request_ID and leave Operation_ID blank unless an independently approved Core Execution operation exists.
- **Read-only audited export:** reserves a durable non-idempotent Request_ID, writes no Operation_ID, appends per-resource export audit intents and completes through REQUEST_COMPLETED only after the response/evidence and audit rows are verified.

#### 9.12.5. Failure, compensation and reconciliation

- Before any business write, an unverified request reservation/event/evidence result stops execution; no later transition may be appended from a stale or unverified status.
- Before audit commit, compensation is allowed only when read-back proves the exact attempted after-image is still present; compensation must restore and verify the exact before-image. Unknown/foreign state fails closed and remains reconciliation-required.
- After any canonical Audit_Logs row is verified committed, never compensate/delete the business row or audit row. Any later response, projection, flush or lock-release ambiguity is a committed outcome requiring request reconciliation.
- On write-then-throw for Audit_Logs, lookup by the predeclared Audit_ID and compare the complete expected row. Exact match means committed; absent/conflicting/unreadable means reconciliation. Never generate a replacement Audit_ID or blind-retry.
- A request with multiple operations completes only after all operations, all intended audit rows, response representation/evidence, terminal request event, projections and flush have been verified. Trusted reconciliation/resume retains Request_ID and allocates new Operation_ID/Attempt_Number; it never invents missing event history.

#### 9.12.6. Offline acceptance before integration

Add deterministic tests for each lock-owner mode/no nested lock; actor casing and no email fallback; validated Project scope and Project preallocation; keyed replay/conflict/reauthorization; blank-key distinct Request_ID/Scope_Key; no pruning/reuse; reservation/event/evidence append-readback; 1–101 ordered audit intents and chunk reconstruction; duplicate/conflicting/missing Audit_ID outcomes; multi-operation sequence/attempt under one Request_ID; mixed resource/action/entity shapes and optional Operation_ID; Change Set correlation; audited export completion; pre-commit exact compensation; post-commit no-compensation; and reconciliation after every ambiguous append/flush/release boundary. Existing acceptance IDs remain NOT_STARTED until their defined execution environment and evidence requirements are met.



## 9.13 Shared multi-operation audit-intent coordinator and canonical writer — 2026-12-17

The isolated request coordinator now persists an optional bounded `REQUEST_RESERVED.auditIntents` list (1–101) under the single durable Request_ID. Each intent has a pre-generated unique Audit_ID, contiguous sequence, exact resource/action and typed entity fields, validated Project_ID, canonical timestamp, bounded reason, before/after evidence references and a SHA-256 fingerprint over the canonical Audit_Logs descriptor fields. The list is included in the request payload fingerprint; changing any intent under an existing idempotency scope is a conflict. Unknown fields, duplicate IDs, sequence gaps, typed-reference mismatches, Project scope mismatches and fingerprint tampering fail before reservation. Oversized details reuse REQUEST-owned EVENT_DETAILS evidence chunking and exact reconstruction.

The coordinator's `forOperation` method derives immutable per-operation contexts from the issued request context. Every operation retains the same Request_ID, Actor_User_ID, Actor_Identity_Snapshot and Project_ID; its sequence selects exactly one intent and exposes the matching Audit_ID and descriptor fingerprint for OPERATION_PREPARED details. This is context derivation only; it does not yet persist Operation_Journal rows or events.

A separate injected-port `CanonicalAuditWriter.gs` builds the exact 14-field Audit_Logs row for the approved resource/action/entity allowlists supplied by the DEC-019 contract. It supports blank Operation_ID for non-Core events, checks action applicability through an injected canonical predicate, verifies the descriptor fingerprint, flushes and exact-read-back verifies the predeclared Audit_ID, detects collisions, and resolves an ambiguous append only by exact Audit_ID read-back. It never blindly retries or deletes audit rows.

Exact-HEAD GitHub Actions run 50060716582 passed all 233 repository tests. This is offline injected-port proof only. Neither component is connected to RPC endpoints or live Sheets. Operation persistence, terminal request completion, trusted reconciliation/resume, ScriptLock semantics and Sheets consistency remain unaccepted; TST-AUD-001 remains NOT_STARTED. No physical schema change or live environment access occurred.


## 9.14 Hierarchy Operation Writer offline contract — 2026-12-17

`CoreExecutionOperationWriter.gs` now consumes a coordinator-issued immutable operation context and requires the same caller-held shared transaction lock. It does not acquire/release locks, resolve actor identity again, or generate Request_ID. The context binds the exact Request_ID, Actor_User_ID/snapshot, validated Project_ID, ordered Operation_Sequence, predeclared Audit_ID and canonical descriptor fingerprint.

Preparation verifies create absence or the exact current before-image, stores the predeclared OPERATION-owned before/after evidence chunks and reconstructs them, appends one hierarchy Operation_Journal row, and appends OPERATION_PREPARED with the matching `auditId`/`descriptorFingerprint`. Exact read-back and deterministic event IDs resolve ambiguous append only when the expected row/event exists. After the caller's entity write, the writer reads the entity and advances to APPLIED only when the exact after-image is observed. Commit uses the shared Canonical Audit Writer with the same Request_ID and Operation_ID, updates the operation projection to COMMITTED with the predeclared Audit_ID, and appends UNIQUE_AUDIT_VERIFIED. An uncertain audit outcome leaves the operation APPLIED and blocks automatic completion; no blind retry or destructive audit deletion is performed.

Exact-HEAD Actions run 50062297065 passed 243/243. This is injected-port/offline evidence only. The writer is not wired to CoreExecutionService, RPC endpoints or live Sheets; request terminal finalization, trusted reconciliation/resume, real ScriptLock/Sheets acceptance and TST-AUD-001 remain NOT_STARTED. No physical schema change or live environment access occurred.
