## PROGRAMME DECISION — nine-work-package sequence and live TEST acceptance boundary — 2026-12-19

**User-approved direction:** Complete WP-01 through WP-08 before beginning live environment testing, verification and formal acceptance under a new WP-09. The programme is one integrated Project Portfolio & Controls System (PPCS), not nine separate applications.

### Approved execution sequence
1. **WP-01 — Architecture and hierarchy**
2. **WP-02 — Security and permissions**
3. **WP-03 — Database schema and data dictionary**
4. **WP-04 — Data migration and reconciliation**
5. **WP-05 — Backend and business workflows**
6. **WP-06 — Reporting, exports and integrations**
7. **WP-07 — Frontend and user experience**
8. **WP-08 — Testing and deployment readiness**
9. **WP-09 — Live testing, verification and acceptance**

WP-01 through WP-08 are the pre-live design, build, internal verification and readiness work packages. They are to be managed in sequence, one package at a time, with evidence-based exit checks. Cross-package dependency checks and necessary corrections are permitted, but package hopping is not the default execution method. Existing completed work must be reused and verified rather than repeated.

### WP-08 / WP-09 boundary
- **WP-08** covers non-live/offline automated regression, code-level and component tests, static/contract checks, test planning, test data and environment readiness, security/readiness reviews, operational procedures and deployment/rollback preparation. Its completion does not prove live application integration or user acceptance.
- **WP-09** owns authorized live-environment verification: Apps Script/Sheets integration in isolated TEST, end-to-end and role/project-scope verification, data-integrity and migration validation where authorized, failure/recovery checks, user acceptance evidence, defect retest, acceptance decision and closure record.
- WP-04 remains responsible for source inventory, mappings, preservation rules, exception handling and migration design/preflight. Actual authorized TEST migration execution and its live reconciliation/acceptance evidence are coordinated under WP-09. No migration is authorized by this sequencing decision.
- “Live testing” means testing the deployed application against an explicitly authorized non-Production TEST environment. It does not authorize Production access, Production data changes, deployment or migration.
- WP-09 starts only after WP-01 to WP-08 have each met their documented exit criteria, required dependencies are resolved or formally accepted, and the relevant TEST access/environment and test actions are separately authorized.
- Production remains outside WP-09's default authority and requires separate explicit user authorization after acceptance and release gates.

### Status and reporting rules
Every programme report must list all nine work packages individually and include Status, Progress summary, Outstanding work, and Next milestone. Use TO BE VERIFIED where current evidence is absent; never infer status from historical notes, assignment counts or offline test results. Report overall programme status and gate status separately. Update tracking records when evidence changes a package status or milestone.

### Existing baseline preserved
This decision does not rename or erase the eight previously approved work packages, alter existing finding/dependency/test IDs, close any register item, promote any gate, or authorize runtime/physical schema/live data/TEST/Production changes. The previous WP-01–WP-08 definitions remain valid, subject to the WP-08/WP-09 boundary above. The new WP-09 is an additional programme work package for live TEST verification and acceptance.

**Immediate execution direction:** Begin WP-01 first. Establish its actual baseline from existing source, decisions, findings, dependencies and acceptance criteria; do not repeat verified work. Do not continue the prior WP-03 technical next action as the default workstream unless WP-01 dependency evidence requires it.

---

## WORK-PACKAGE CONTROL RECONCILIATION — 2026-12-19

The approved package definitions and current cross-register mapping are consolidated in [WORK_PACKAGE_RECONCILIATION.md](WORK_PACKAGE_RECONCILIATION.md). Implementation entry must use those eight official package scopes and their explicit boundaries. Component dependencies and multi-package assignments must not be forced into a single package owner without evidence.

This reconciliation does not promote Gate 1 or any later gate. WP-03 remains AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED. Acceptance scenarios remain NOT_STARTED. Resolve the documented malformed/blank register fields through row-specific source evidence before relying on them for implementation sequencing; do not guess.

---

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

## CURRENT SESSION CHECKPOINT — PPCS request context, endpoint map and audit adapter integration — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Latest documentation commit at checkpoint:** `e20455103a661a30c6cbe4e1d886a52837559a01`.  
**Source review baseline:** `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; no application source or test files were changed in this session.  
**Latest verified offline regression:** [GitHub Actions run 50042776586](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50042776586) — SUCCESS, **197 passed / 0 failed / 0 skipped**. This verifies the offline canonical schema/prototype test suite only; it is not Apps Script/Sheets, TEST or Production acceptance.

### Completed this session
- Re-read the required continuation and programme control/tracking documents before work; verified the authoritative branch exists and inspected the current branch source baseline.
- Added `ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md` §9.9: endpoint-by-endpoint RPC mutation, authentication, authorization, Project-scope and ScriptLock boundary census across Code.gs, Security.gs, Governance.gs, ChangeSet.gs, EVM.gs and Database.gs helpers.
- Added §9.10: reconciled CoreExecutionService, PortRepository, legacy SheetsAdapter, PhysicalPortAdapter and PhysicalContract boundaries. Documented the required split between shared Mutation Request Coordinator, hierarchy-only Core Execution Operation Writer and shared Canonical Audit Writer.
- Added §9.11: recommended no-new-column Audit_ID intent/recovery design for non-Core events. The exact validator constraints were then confirmed: current `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` and `tests/core_execution_schema_spec_validator.js` allow only `REQUEST_RESERVED.endpoint` and `OPERATION_PREPARED.entityKey`; they reject the proposed audit-intent fields. No schema JSON or validator change was made.
- Updated `CORE_EXECUTION_AUDIT_AND_EVIDENCE_PHYSICAL_ADDENDUM.md` with the shared writer boundary and non-Core Audit_ID recovery recommendation.
- Updated existing `PMS-SCH-028` and `DEP-058`; both remain OPEN. Updated `WP03_ACCEPTANCE_TRACEABILITY.csv` with request-context, endpoint/lock, adapter integration and audit append-recovery acceptance notes. No new finding or dependency IDs were created.
- Verified register integrity after updates: MASTER_AUDIT_REGISTER has 118 data rows / 11 columns; DEPENDENCY_REGISTER has 128 data rows / 7 columns; WP03_ACCEPTANCE_TRACEABILITY has 1,199 data rows / 16 columns. No malformed CSV rows.

### Confirmed current-source gaps
1. `apiDispatchV2` only creates durable request rows for keyed endpoints in a finite allowlist. Blank-key mutations bypass the ledger; its response Request_ID is ephemeral.
2. The keyed wrapper uses email fallback, derives Project scope from raw arguments before endpoint-specific authorization, prunes/reuses expired rows and does not propagate the durable Request_ID to endpoint writers.
3. Most ordinary endpoints use ownership-aware `hasLock()`; Change Set apply/reconcile and database reset/backup/template/import contain unconditional lock waits. A universal dispatcher lock cannot be introduced until those paths share one explicit lock-owner contract.
4. `apiExportScopedDatasetCsv` appends audit without its own lock and is not in the idempotency allowlist; it still needs a durable Request_ID and correlated per-resource events.
5. Blocked DEC-019 PMO/Client Presentation/Escalation writers must remain excluded.
6. CoreExecutionPhysicalPortAdapter owns its lock and Request_ID, independently resolves actor, requires a nonblank key and writes one operation per request. CoreExecutionPhysicalContract's audit builder is limited to five hierarchy entity types/four actions and requires Resource_Key=Entity_Key and nonblank Operation_ID. It is not the shared 28-resource/nine-action audit writer.
7. The proposed non-Core Audit_ID intent design requires an explicit bounded Event_Details schema/validator amendment. The current canonical validator rejects extra REQUEST_RESERVED/OPERATION_PREPARED detail fields. This amendment has not been made or approved.
8. Legacy `writeAuditLog_()` and destructive audit rollback helpers cannot be carried forward unchanged. Preserve historical Audit_Logs rows exactly.

### Binding programme safeguards
- Final product identity: Project Portfolio & Controls System (PPCS); PMS-VRY remains the implementation foundation. No fresh repository or parallel rebuild.
- Preserve Project → Module → Activity → Task → Sub-Task.
- No unnecessary feature expansion; reuse agreed source capabilities.
- Preserve historical data and IDs; no guessed mappings or silent corrections.
- Zero additional operating cost; no paid services or subscriptions.
- TEST before Production; Production untouched without explicit authorization.
- WP-03 remains AUDITING / bounded design closure. Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- No live Sheets, Apps Script, Drive data, historical Audit_Logs rows, TEST or Production resources were accessed or changed. No migration, runtime implementation or deployment occurred.

### Next exact action
Reconcile the proposed `REQUEST_RESERVED.auditIntents` and `OPERATION_PREPARED.auditId` detail extensions with the approved state machine and canonical JSON validator. Define deterministic descriptor fields, bounds/cardinality and REQUEST-owned evidence-chunk behavior without adding physical columns/tables. Update the schema JSON and validator only as an explicit logical-contract amendment, then run the complete offline suite. After that, finalize the coordinator/operation-writer/shared-audit-writer interface and multi-operation request semantics. Do not wire the prototypes into live RPC or change runtime/physical schema until the design gate and implementation authorization are satisfied.


---


---


---


---


---


---

## CURRENT SESSION CHECKPOINT — PPCS product direction and audit-writer crosswalk reconciliation — 2026-12-17

**Authoritative programme branch:** `modernization/control-baseline`  
**Latest code/test checkpoint carried forward from the prior verified continuation record:** `80d5ac1b73177435e18c53f9c359da4554b36993`.  
**Latest recorded exact-code-HEAD offline CI:** [run 50033746759](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50033746759) — SUCCESS, **196 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo**. Current commits in this session are documentation/register-only; no application source or tests changed.

### Product direction recorded — DEC-027
- The finished product identity is **Project Portfolio & Controls System (PPCS)**.
- Continue using the existing PMS-VRY repository and authoritative branch. Do not create a fresh repository or parallel rebuild.
- Preserve and complete the capabilities already present in the source baseline. Keep the system straightforward to operate while retaining the agreed project-management and project-controls methods.
- DEC-026 remains binding: reuse existing source capabilities, parameters and structures; no feature/module/table/role/workflow/integration expansion absent an essential evidenced requirement or safety blocker.
- The five-level hierarchy, historical data/ID preservation, no guessed mappings/silent corrections, zero additional operating cost, TEST-before-Production and explicit Production authorization remain unchanged.

### Work completed this session
- Read the required continuation and programme control documents before continuing.
- Recorded DEC-027 in `DECISION_LOG.md`; updated `MASTER_CONTROL.md`, `WORK_PACKAGE_STATUS.md`, `SESSION_HANDOFF.md`, `NEXT_SESSION_CONTINUATION_PROMPT.md` and `EXECUTION_RESET_AND_IMPLEMENTATION_ENTRY_PLAN.md`.
- Reconciled the next-action note against DEC-018. The non-resource event contract was already explicitly defined; do not reopen or duplicate it. Approved examples remain: password/Google login use blank Resource_Key with Action_Key=create and bounded AUTHENTICATION reason; Database Start Fresh uses blank Resource_Key with delete; database import/export/template export use Excel_Import_Export with the matching import/export action and bounded reason.
- Performed a read-only source-writer census across Code.gs, Security.gs, ChangeSet.gs, EVM.gs, Governance.gs and Database.gs. Found 28 direct Code.gs audit call sites, two ChangeSet.gs calls, one EVM.gs helper call and two authentication flows through the shared session/audit helper.
- Confirmed source table/key mappings: Main_WBS/Main_WBS_ID→Modules/Module_ID; Activities/Activity_ID→Activities/Activity_ID; Sub_Activities/Sub_Activity_ID→Tasks/Task_ID; Tasks/Task_ID→Sub_Tasks/Sub_Task_ID; Dependencies/Dependency_ID→Schedule_Dependencies/Dependency_ID; Baselines/Baseline_ID→Project_Schedule with validated Project_ID scope and no unsupported Entity_Key; WBS_Structure archive/restore maps by exact Main_WBS versus Activities table/key; Gantt activity writes map to Activities/Activity_ID.
- Updated existing `PMS-SCH-028` and `DEP-058` with source evidence and the remaining crosswalk boundaries. Both remain OPEN. No new finding or dependency was created.

### Remaining bounded design work
- Complete the active writer-to-canonical Resource_Key and Action_Key crosswalk against DEC-014/DEC-019's fixed namespace and approved nine actions.
- Resolve or explicitly exclude the composite WBS_Schedule CSV export, Escalations, PMO_Digest_Trigger and Client_Presentations source labels using the existing endpoint/resource disposition evidence. Do not infer a new resource or map by label alone.
- SEND_PMO_DIGEST remains blocked by DEC-019; PMO_Snapshots capture remains deferred/blocked. Do not treat either as an active target writer.
- Historical Audit_Logs rows remain uninspected. Preserve ambiguous values as migration exceptions; do not infer Actor_User_ID, Entity_Key/Entity_ID or Project_ID from email, Record_ID or Module_Name.

### Programme status and safety
- WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- PMS-SCH-028 and DEP-058 remain OPEN. No finding, dependency, acceptance scenario or gate was closed.
- Offline CI is not Apps Script/Sheets integration, isolated TEST acceptance, migration rehearsal or Production readiness.
- No application source, tests, physical schema, live Sheets, Apps Script, Drive, TEST, Production, migration or deployment was changed or accessed. Zero additional operating cost.

### Next exact action
Finish the writer-specific Resource_Key/Action_Key crosswalk for the remaining active and composite audit writers, using exact source table/key/action and DEC-019 endpoint dispositions. Keep blocked/deferred endpoints excluded, preserve the fixed resource/action namespaces, update the existing PMS-SCH-028/DEP-058 records and affected tracking documents, and run existing offline validation for documentation/register integrity. Do not modify application runtime or historical audit data in this step.

---

## CURRENT PROGRAMME DIRECTION — Project Portfolio & Controls System (PPCS) — 2026-12-17

**Product direction (DEC-027):** Continue the existing PMS-VRY repository and its authoritative `modernization/control-baseline` branch as the implementation foundation; the finished product is to be presented as the **Project Portfolio & Controls System (PPCS)**. Do not create a fresh repository or parallel rebuild. Preserve and complete the capabilities already present in the source baseline.

**Scope discipline:** This is a product identity and delivery-direction decision, not approval to add features. DEC-026 remains binding: reuse existing source capabilities, parameters and structures; finalize the necessary design/implementation contracts and repair evidence-backed essential defects only. Do not add modules, tables, roles, workflows, integrations or advanced controls without a demonstrated essential requirement or safety blocker. Keep the system straightforward to operate while retaining sound industry-standard project-management and project-controls methods already required by the agreed scope.

**Delivery approach:** verify the live authoritative branch before each work session; use existing source and tracking evidence; complete essential design closure, repair and test the existing implementation, then conduct controlled acceptance. Do not restart completed audits or redesign sound components. Keep Project → Module → Activity → Task → Sub-Task; preserve historical data/IDs; no guessed mappings or silent corrections; zero additional operating cost; TEST before Production; Production remains untouched absent explicit authorization.

**Programme baseline remains unchanged:** WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED. Latest recorded exact-HEAD offline CI is run [50033746759](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50033746759), SUCCESS, 196 passed / 0 failed / 0 cancelled / 0 skipped / 0 todo. Offline CI is not Apps Script/Sheets integration, isolated TEST acceptance, migration validation or Production readiness. No finding, dependency, acceptance scenario or gate is closed by this direction decision.

**Immediate continuation:** resume the current bounded design-closure action already recorded in the continuation checkpoint: complete the explicit non-resource event/action disposition for Authentication and global Database operations under the approved Audit_Logs contract, then finalize the writer-specific Module_Name → canonical Resource_Key crosswalk. Keep unresolved target mappings open and preserve historical values.

---

## CURRENT EXECUTION CHECKPOINT — assignment identity and Project lifecycle — 2026-12-17

- Latest implementation/test commit: `7961c8015dccae16faab9e7cefc6754ab1e28ffa`.
- Exact offline CI run [50006764365](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50006764365) passed **196/196** (0 failures, 0 skipped).
- Assignment source controls now validate exact active User_ID identity, globally unique Assignment_ID, unique active User/Project pair, exact Users/Projects references, explicit Active/TRUE lifecycle and non-authorizing email snapshots. Inactive Users receive no effective grants. Sub-Task saves preserve omitted stable assignee IDs and validate supplied/changed internal IDs against the same-Project assignment resolver; email-only values remain snapshots pending UI identity parity. Session-token user resolution rejects duplicate IDs; Governance project-user validation reuses the central resolver; user update/status operations no longer mutate email-only assignment rows.
- Archived Project eligibility is consistent for new grants and all ordinary project-scoped writes; only the dedicated archive/restore endpoint may bypass the central guard. Existing archived assignments retain read-only access per DEC-013; separate action parity remains DEP-125 open. Project Completed is not equated with Archived absent an approved lifecycle rule.
- This is source/offline evidence only. No row-level live data preflight, Apps Script/Sheets integration, isolated TEST acceptance, migration rehearsal or Production readiness is established.
- `PMS-SEC-005` remains OPEN; `TST-SEC-001` and all TEST acceptance remain NOT_STARTED; WP-03 AUDITING, Gate 1 OPEN, Gates 2–6 NOT_STARTED.
- No live data, TEST, Production, Drive, migration, deployment or paid service was accessed or changed.

**Next exact action:** define the minimal stable-identity and delegation contract for `DEP-113` Change Approvals and `DEP-061` Progress Logs. Do not add schema fields or alter authoring behavior until the target contract is approved. Finish the existing UI identity crosswalk for `DEP-057`/`DEP-060`, then reconcile Project Completed versus Archived semantics from source evidence. Do not widen feature scope or cross the TEST/Production authorization boundary.

---

## VERIFIED LEGACY ASSIGNMENT IDENTITY HARDENING — 2026-12-17

**Authoritative branch code/test checkpoint:** `8751b9aaea279622b8a019195ba4c02c45cfe496`  
**GitHub Actions:** [run 50003490697](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50003490697) completed successfully on that exact commit.

### Implemented and verified
- `Code.gs:isProjectAssignmentActive_` requires `Assignment_Status=Active` and explicit `Is_Active=TRUE`; blank, missing, unknown, `YES`, `1` and terminal values fail closed.
- `Code.gs:getUserAssignedProjectIds_` and `Security.gs:buildAuthenticatedUserContext_` require exact stable `User_ID`. `User_Email` is only a consistency snapshot when present; it never identifies a user or substitutes for User_ID.
- `Code.gs:syncUserProjectAssignments_` matches by exact `User_ID`, rejects conflicting nonblank email snapshots and no longer rewrites existing assignment identity fields. Email-only legacy rows remain untouched for explicit migration review.
- Added `tests/project_assignment_identity.test.js` with five focused cases covering lifecycle strictness, exact identity reads, synchronization non-mutation, conflicting snapshot rejection and authenticated-context scope.
- Updated the free GitHub Actions workflow concurrency group to isolate commits, preventing an old hung run from blocking the current commit's verification. The workflow remains push-triggered on the authoritative branch and uses the standard public-repository Ubuntu runner.

### Exact verification result
- Complete offline suite: **183 tests, 183 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo** (Node.js `node --test tests/*.test.js`).
- The first run on an earlier intermediate test fixture had two test-harness failures; both were corrected. The successful 183/183 run is on exact code/test commit `8751b9a...`, not the failed intermediate commit.
- This is deterministic offline regression only; it is not Apps Script/Sheets integration, isolated TEST acceptance, migration rehearsal or Production readiness.

### Status remains controlled
- `PMS-SEC-005` remains **OPEN**. Identity fallback and incomplete lifecycle grants are corrected and verified, but full source preflight requirements (unique Assignment_ID, unique active User/Project pair, exact Users/Projects references and active Project eligibility) still require evidence and acceptance reconciliation.
- `TST-SEC-001` and isolated TEST scenarios remain **NOT_STARTED**. No gate, dependency or acceptance scenario is closed by offline tests.
- No live data, Apps Script, Sheets, Drive, TEST or Production was accessed or changed. No migration, deployment, paid service or additional operating cost was incurred.

### Next bounded action
Continue the existing read-only assignment preflight and Project lifecycle/reference validation, then finish the current source-to-target consumer crosswalk. Preserve legacy email-only and ambiguous rows; do not infer mappings or add feature scope.

---

## LATEST LEGACY ASSIGNMENT IDENTITY HARDENING — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Code/test checkpoint:** `63ff612f90a152ab27f84c66324454d20798e6c5` (latest test commit at checkpoint; subsequent documentation commits, if any, are tracked separately).

### Implemented in existing source — no new feature scope
- `Code.gs:isProjectAssignmentActive_` now grants only when `Assignment_Status` is explicitly `Active` and `Is_Active` is explicitly boolean/string `TRUE`. Blank, missing, unknown, `YES`, `1` and terminal lifecycle values fail closed.
- `Code.gs:getUserAssignedProjectIds_` and `Security.gs:buildAuthenticatedUserContext_` now require exact stable `User_ID`. `User_Email` is checked only as a consistency snapshot when present; it never identifies or substitutes for a user. Missing/mismatched email snapshots do not create an authorization grant.
- `Code.gs:syncUserProjectAssignments_` now matches existing assignments only by exact `User_ID`; it rejects an active row whose nonblank `User_Email` conflicts with that identity, and no longer rewrites an existing row's `User_ID` or `User_Email`. Email-only legacy rows remain untouched and unresolved for explicit migration review.
- Added `tests/project_assignment_identity.test.js` covering explicit lifecycle state, exact identity lookup, missing-ID denial, non-mutation of email-only/mismatched rows, conflicting-email rejection and authenticated-context assignment scope.
- Implementation commits: `8236ece77e9a714bbb9d9f9d35af151fe83af8cc`, `3e99185703062fcc09c0e744cec33a66c4c513e8`, `caa69ec4d62c8f2ad5ac97b193df235c3b5ba3e8`, `1a6df292a3da9afa1e6609cb2d985b1c61935f7f`, `0535da67922f424fc71de16c9a39b5c8bc208d27`; test commits `38822be19c2a4d2b668a6d18e8797698f45cc97d`, `63ff612f90a152ab27f84c66324454d20798e6c5`.

### Verification state — pending, not passed
- GitHub Actions run [50002995961](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50002995961) is associated with test commit `63ff612f90a152ab27f84c66324454d20798e6c5` and is currently **PENDING**. No test result is claimed yet.
- A prior run on a superseded intermediate commit is still reported in progress; it is not evidence for the latest test commit.
- `PMS-SEC-005` remains **OPEN** until exact-commit offline regression succeeds and remaining source evidence/assignment preflight conditions are reconciled. `TST-SEC-001` remains **NOT_STARTED**; no TEST acceptance scenario is promoted.
- No live data, Apps Script, Sheets, Drive, TEST or Production was accessed or changed. No migration, deployment, paid service or cost was incurred.

### Next bounded action
Inspect the exact-commit GitHub Actions result and logs. Fix only evidenced test failures. Then continue the existing assignment preflight/Project-lifecycle and source-to-target consumer crosswalk; preserve ambiguous legacy rows as unresolved evidence. Do not authorize TEST or Production implicitly.

---

## LATEST OFFLINE IDENTITY-CONFORMANCE IMPLEMENTATION — 2026-12-17

**Code/test checkpoint:** `5ed1a07b642d46ceebeb8f21e0eb53e38e28d998`; subsequent commits in this branch update the monitoring and handoff documents only.  
**Preceding live HEAD:** `1154a7eac977207aed16a4fb5c0f0b4097bcf1c9`.  
**Non-authoritative main:** `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`.

### Work completed in this session

- Re-read the continuation prompt and required programme controls on the live authoritative branch.
- Implemented the already-binding DEC-016 identity rule in `CoreExecutionDomain.gs`: a non-Administrator must have a nonblank authenticated stable `User_ID`; active Assignment matching now requires exact `Assignment.User_ID === actor.userId`. Email is not used as an authorization fallback.
- Replaced the contradictory email-only authorization test and added a separate test rejecting an Assignment without an exact stable `User_ID`.
- Code commit: `6b04a5f0e6f181bc132df8fbe47fc808d909de1c`.
- Test commit: `5ed1a07b642d46ceebeb8f21e0eb53e38e28d998`.

### Verification and status

- The preceding offline CI run `50001022557` passed on the prior documentation-only HEAD `1154a7e...`; it predates this code/test correction and does not verify this change.
- No workflow run or status check was returned for `5ed1a07...` at the time of this checkpoint. The updated focused test and complete offline regression therefore remain **verification pending**, not passed.
- `PMS-SEC-005` remains **OPEN**; `TST-SEC-001` remains **NOT_STARTED**. No finding, dependency, acceptance scenario or gate is closed by the code change alone.
- No spreadsheet, Apps Script project, Drive data, TEST or Production environment was accessed or changed. No migration, deployment, paid service or additional operating cost was incurred.

### Next bounded action

Run the focused `tests/core_execution_domain.test.js` test and the complete repository offline regression against this exact HEAD; inspect and correct only evidenced failures. Then continue the existing source-to-target field/relationship/consumer crosswalk and runtime schema/consumer parity work. Preserve the approved five-level hierarchy and do not expand feature scope. TEST execution still requires separate explicit authorization; Production remains prohibited without explicit user authorization.

---

## LATEST DESIGN-CLOSURE CONTROL UPDATE — DEC-026 / exact Assignment identity — 2026-12-17

- User direction is now binding as DEC-026: reuse existing PMS-VRY source capabilities and parameters; no feature expansion or parallel modules/tables without an evidenced essential need.
- Source capability census confirms the application already contains project setup, hierarchy, schedule/calendar/dependency/Gantt/baseline, progress/EVM, milestones/deliverables, risk/issue, workload, procurement/financial and reporting/client-presentation paths.
- The approved 14-table Core Execution schema is a first vertical slice only; it does not replace or complete the 47-table source inventory. The runtime manifest still uses source-era hierarchy storage mappings and is not authoritative; full target generator/consumer parity remains OPEN (PMS-SCH-037 / DEP-129).
- The exact email-only fallback defect in `CoreExecutionDomain.gs` was corrected in offline source commit `6b04a5f0e6f181bc132df8fbe47fc808d909de1c`; its contradictory test was replaced and a second missing-Assignment-User_ID case added in `5ed1a07b642d46ceebeb8f21e0eb53e38e28d998`. Focused and full offline regression are pending execution. The wider `PMS-SEC-005` finding remains OPEN because legacy assignment identity/synchronization behavior elsewhere in the source also requires reconciliation. PMS-SEC-005 and TST-SEC-001 remain OPEN/NOT_STARTED.
- Latest complete offline CI: [run 50000771921](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50000771921), **177/177 passed** on documentation commit `ebbdca1c017b0850a703226a4f1b5906ba209756`. The pass includes the contradictory email-fallback test and therefore is not security-conformance closure.
- Scope/status: WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 90 acceptance scenarios NOT_STARTED. No finding/dependency/gate is closed.
- Next: verify the exact User_ID correction with focused and complete offline regression; then finish the evidence-backed source-to-target field/relationship/consumer crosswalk for existing feature domains and align schema generator/diagnostics/consumers. Prepare separately authorized TEST validation only after design and offline prerequisites. No new features; no live/TEST/Production mutation or costs.

---

## LATEST DELIVERY / DESIGN-CLOSURE CHECKPOINT — reuse existing source; no feature expansion — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`
**Verified HEAD before this documentation update:** `62262666f6e2d35708b228d211d3cb02ef99652e`
**Other branch:** `main` at `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9` (non-authoritative).
**User direction recorded:** Record substantive discussions, decisions, scope clarifications, findings, tests and handoffs in the programme tracking documents. The existing source code already contains the basic parameters and structure; finalize its design and proceed to execution. Do not add more complicated or optional features.

### Binding product/delivery decision (DEC-026)

Reuse the current PMS-VRY source-code capabilities and existing parameters/structures as the baseline. Finalize only the design and implementation contracts needed to make those existing capabilities coherent, canonical, secure, testable and usable. Do not introduce new features, tables, modules, roles, workflows, integrations or advanced controls unless source evidence demonstrates an essential requirement or safety blocker. Preserve all existing binding decisions DEC-001 through DEC-025; this direction does not authorize weakening historical-data, identity, security, audit, fail-closed, TEST-before-Production or zero-cost controls. Advanced Document Control expansion remains deferred and proposal-only; it must not block the core project-management/client-presentation baseline.

### Live verification

- Latest GitHub Actions run [49999582730](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49999582730) completed successfully on this exact HEAD.
- The workflow executed the complete repository Node.js offline regression: **177 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo** (about 1.08 seconds).
- This verifies deterministic offline tests only. It is not a concrete Apps Script/Google Sheets integration test, isolated TEST acceptance, migration validation or Production readiness.

### Existing-source capability census — reuse, do not expand

Read-only review of current `Code.gs`, `Database.gs`, `Security.gs`, `DatabaseSchemaManifest.gs`, `FreshDatabaseInitializer.gs` and Core Execution modules confirms existing application structures for Project overview/portfolio, five-level execution records, project calendars, schedule dependencies, Gantt/CPM and baselines, weighted progress and progress logs/reviews, milestones, deliverables, risk/issue/project-control records, resource/workload assignments, procurement/financial monitoring, weekly reports and client-presentation/reporting paths. These are existing source capabilities to retain and reconcile—not a request to add parallel modules or new features.

### Evidence-backed design blockers (remain OPEN; no status promoted)

1. **Runtime schema authority and hierarchy storage mismatch — PMS-SCH-037 / DEP-129.** The approved Core Execution JSON is explicitly a first 14-table vertical slice, not a complete target schema for all 47 source inventory tables. The runtime manifest still declares hierarchy storage alignment pending and its internal mapping is source-era: Project → Projects/Project_ID; Module → Main_WBS/Main_WBS_ID; Activity → Activities_Schedule/Activity_ID; Task → Sub_Activities/Sub_Activity_ID; Sub-Task → Tasks/Task_ID. This conflicts with binding DEC-001/002 and canonical target storage Projects, Modules, Activities, Tasks and Sub_Tasks. `FreshDatabaseInitializer.gs` also remains coupled to the 47-table manifest and `DB_CONFIG.TABS`; a manifest-only edit would not align diagnostics, specialized accessors, writers/readers, UI, reports and exports. The 14-table JSON has no authority to silently replace or omit the existing schedule/progress/cost/risk/reporting source domains.
2. **Canonical Task/Sub-Task writer/UI crosswalk and partial-update semantics — DEP-130 and linked field/lifecycle findings.** Existing source function names `apiSaveSubActivity` and `apiSaveTask` are source identifiers only; target names must be `apiSaveTask` and `apiSaveSubTask`. Omitted fields must remain unchanged; explicit clears must be distinguishable and tested. Existing open audit items covering field ranges/date/status semantics and lifecycle audit reasons remain open.
3. **Physical persistence integration — Core Execution adapter contract.** The offline coordinator/port tests do not themselves constitute a concrete `SpreadsheetApp` + `LockService` implementation. The concrete Sheets port, schema/header parity, native cell types, locking, read-back, ambiguous-write recovery, concurrency, backup/restore and capacity evidence remain required before an isolated TEST implementation can be accepted.
4. **Existing feature-domain schema/consumer parity.** Reconcile the already-present calendar, schedule, baseline, progress/EVM, milestone/deliverable, risk/issue, resource, financial and reporting data/relationships to the canonical hierarchy and current permission contracts. Reuse existing source fields/tables where evidence supports them; do not invent duplicate feature structures. Every unresolved legacy mapping remains explicit and quarantined rather than guessed.

### Scope and status

- Core objective: straightforward project management and clear client-facing presentation, backed by sound existing calculations and controls.
- No additional feature scope is approved. Do not create new feature tables merely to make the model look more complete.
- The five-level hierarchy remains Project → Module → Activity → Task → Sub-Task.
- Programme statuses remain unchanged: WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; acceptance scenarios remain NOT_STARTED; PMS-SCH-037 and DEP-129/130 remain OPEN. No finding, dependency, test scenario or gate is closed by this review or by the offline test pass.
- No runtime source, manifest, initializer, physical headers, spreadsheet, Apps Script project, Script Properties, Drive content, TEST, Production, migration or deployment was changed or accessed.

### Exact next design-closure work

1. Reconcile the existing 47-table/source feature inventory against the approved five-level target hierarchy and existing feature consumers, using existing field/relationship registers; classify each existing field as retained target field, renamed canonical field, derived output, snapshot/evidence or source-only migration evidence. Do not add a new feature model.
2. Finish the source-to-target writer/reader/UI/API/report/export crosswalk and resolve only material missing/contradictory contracts.
3. Close the existing Core Execution storage contract against the runtime generator, diagnostics, validators and persistence port; keep the concrete Apps Script/Sheets integration and TEST evidence as a separately gated execution prerequisite.
4. Reconcile the linked acceptance coverage and offline tests; keep all TEST scenarios NOT_STARTED until actually executed in the authorized isolated environment.
5. Update the registers and this handoff after each work session. Do not report design closure until every essential target field, relationship, calculation, consumer, permission and migration exception has an evidence-backed disposition.

**Safety:** Continue only with free repository/offline work. Do not provision, bind or mutate TEST, live data or Production; do not incur costs. TEST acceptance remains mandatory before Production, and Production requires explicit user authorization.

---

## USER-DIRECTED DELIVERY RESET — reuse existing source and proceed to execution — 2026-12-17

**Authoritative branch at checkpoint:** `modernization/control-baseline`
**Verified HEAD before this tracking update:** `b8b53e353b45e56511e19b15f3bfdeca600a050b`
**User direction:** The existing source code already contains the basic parameters and structure. Finalize the design and proceed with execution; do not add more complicated or optional features.

### Binding delivery interpretation

- Reuse the existing application source, approved logical/physical contracts, parameters, modules and working structures. Do not redesign or replace them merely to create a cleaner architecture.
- Resolve only genuine defects, missing essential contracts, security/data-integrity blockers, and gaps required for the agreed project-management and client-presentation purpose.
- Do not introduce new tables, modules, workflows, roles, integrations or advanced controls unless a demonstrated essential requirement or safety issue requires them. Any such exception must be explained and reviewed before implementation.
- Keep the operator experience straightforward: manage projects, the agreed five-level work hierarchy, progress, schedules, milestones, deliverables, issues/risks and clear client-facing status/reporting.
- Retain professional project-management calculations and relationships already present or essential to reliable operation; reuse and validate them rather than inventing additional feature layers.
- Preserve all binding decisions, historical data/IDs, trusted-Administrator and Project-scope safeguards, audit evidence, fail-closed behavior and the no-silent-mapping rule.
- Maintain zero additional operating cost. Use existing/free repository tooling only.
- Continue offline implementation and tests on the authoritative branch. Do not access or mutate live spreadsheets, Apps Script environments, TEST, Production, Drive content, or perform migration/deployment without the applicable explicit authorization. TEST acceptance remains required before Production; Production requires explicit authorization.

### Scope disposition

**Critical path:** existing Core Project Execution implementation and its approved 14-table physical contract; complete the minimum code/schema/manifest/consumer consistency checks, repair evidenced defects, run deterministic offline regression, and prepare the smallest coherent isolated TEST validation package.

**Core user outcomes:** project setup and hierarchy; ownership/assignment; practical schedule and progress tracking; milestones/deliverables; essential risk/issue visibility; consistent project status and client-ready reporting using the same authoritative source calculations.

**Deferred, not deleted:** advanced Document Control proposal entities and nonessential features such as external recipient challenge verification, cryptographic content-integrity gates, elaborate recipient/event machinery and additional governance/retention workflows. Existing approved decisions and evidence remain recorded; proposed Document Control schemas remain proposal-only and must not block the Core Project Execution baseline.

### Current verification evidence

- Live GitHub Actions run [49999064834](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49999064834) completed successfully on this exact HEAD. The workflow ran the repository's complete Node.js offline regression command. This is offline regression only, not Apps Script/Sheets integration or TEST acceptance.
- User-reported local verification from a fresh authoritative-branch ZIP: full offline suite **122/122 passed** and focused schema suite **11/11 passed**. These are offline tests only.
- No acceptance scenario, finding, dependency or programme gate is promoted or closed by these results alone.

### Next exact action

Review the existing Core Execution source and schema package for the smallest remaining essential design/implementation blockers. Record each as (a) required before offline implementation, (b) required before isolated TEST, or (c) deferred. Then continue implementation of the existing Core Project Execution baseline without adding optional feature scope. Update this checkpoint and the tracking registers after each work session.

---

## PROJECT-MANAGEMENT PROFESSIONAL PRACTICE PRINCIPLE — 2026-12-17

The user further clarified that PMS-VRY must remain simple to operate while its underlying design follows recognized industry project-management and project-controls practice. This is a binding product-design direction: **professional project-management rigor underneath; simple, clear and practical experience on the surface.**

### Required design coverage
The core product design must account for, where applicable to the project type and scale:
- Scope and work breakdown: Project → Module → Activity → Task → Sub-Task; deliverables, acceptance criteria, scope change and traceability.
- Schedule management: calendars, working/non-working days, durations, dependencies, constraints, milestones, schedule baselines, critical-path analysis, forecast dates and schedule variance.
- Cost management: approved budgets/baselines, commitments, actual costs, estimates to complete, estimate at completion, variance and cost forecasts where cost tracking is in scope.
- Progress and performance measurement: clear progress rules, weighted roll-ups, planned versus actual progress, milestone status, earned value management where suitable, and explainable performance indicators.
- Resource and responsibility management: accountable owners, assignments, availability/capacity and workload visibility.
- Risk, issue and change control: identified risks/issues, probability/impact, response/mitigation, owners, due dates, decisions and controlled change history.
- Quality and delivery: requirements, acceptance criteria, reviews, defects/nonconformities and approvals.
- Reporting and client presentation: reliable dashboards, status summaries, milestone and deliverable views, schedule/cost trends, S-curves or equivalent visualizations when data supports them, forecasts, and controlled client-facing reports.

### Calculation and relationship integrity
- Define each metric with its purpose, unit, inputs, formula, timing, rounding/display rule, owner and source of truth. Show planned, actual, baseline and forecast values distinctly; never silently substitute one for another.
- Define typed relationships and cardinality, parent-child roll-up rules, dependency semantics, cycle prevention, date/calendar behavior and status-transition rules before implementation.
- Use recognized methods such as Work Breakdown Structure, network scheduling/critical path and Earned Value Management where appropriate; do not force a heavyweight method onto projects that do not need it.
- Every roll-up, percentage, forecast and variance must be reproducible from traceable source records. Missing, stale or invalid inputs must be visible; do not invent defaults or present misleading precision.
- Keep calculation logic centralized and tested. Reports and dashboards must consume the same authoritative calculations as operational screens.
- Keep the user experience straightforward: progressive disclosure, sensible defaults only where formally defined, plain-language labels and clear explanations of complex indicators.

### Scope and delivery discipline
This principle does not authorize immediate implementation, new physical tables, paid services, live-data changes, migration or Production deployment. Existing hierarchy, approved decisions, historical IDs, access controls and audit safeguards remain binding. The core project-management and client-presentation baseline takes priority; advanced capabilities are phased according to demonstrated value and dependencies. All proposed formulas and relationships must be documented, validated with tests and accepted in TEST before Production.

---

## USER-DIRECTED SCOPE CLARIFICATION — simple project management and client presentation — 2026-12-17

The user clarified the programme's practical purpose: **manage projects and make project information easier to present to clients**. This scope direction supersedes any tendency to expand the programme into a broad corporate-governance or enterprise-document-management platform.

### Product priorities
1. Manage projects using the binding hierarchy **Project → Module → Activity → Task → Sub-Task**.
2. Make project status, progress, schedule, milestones, deliverables, issues/risks and supporting evidence easy to understand.
3. Provide clear, professional, client-ready project dashboards and reports, with controlled sharing of only the information intended for clients.
4. Keep setup, daily workflows, permissions and screens straightforward; retain the existing seven System Roles unless a concrete product requirement proves a change is necessary.
5. Preserve historical records and essential authorization/audit safeguards without adding process or data structures that do not materially support project management or client presentation.
6. Keep the solution at zero additional operating cost and test before Production.

### Scope discipline
- Prioritize a usable end-to-end project-management and client-reporting baseline over further speculative governance or document-control expansion.
- Do not add Executive Sponsor, DPO, Records Custodian or other governance job titles as application System Roles merely to model organizational responsibilities.
- Keep existing approved decisions and safety controls recorded; do not silently revoke or rewrite them. Advanced Document Control features (including external recipient verification, cryptographic content-integrity gates and elaborate event/retention machinery) are not to block the core project-management/client-presentation baseline unless a concrete requirement or safety issue demonstrates they are essential.
- Keep proposed Document Control fields and entities proposal-only; do not initialize them or change runtime/physical schema as part of this scope clarification.
- Do not remove existing source data, historical IDs, access controls or audit evidence to make the system appear simpler. Simplify the user experience and defer nonessential capability rather than weaken safeguards.
- No Production, live-data, migration, deployment or paid-service action is authorized by this clarification.

### Programme status
This is a user-directed product-scope clarification, not a new technical schema decision. The Decision Log is therefore unchanged. Existing WP/gate/finding/dependency/acceptance statuses remain unchanged pending a deliberate scope-to-work-package reconciliation. The next tranche is to map the current design and open work into: (a) essential core project-management/client-presentation baseline, (b) essential safety and data-preservation controls, and (c) optional/deferred advanced features; then propose a short, practical implementation sequence.

---

## APPROVED DESIGN CHECKPOINT — DEC-018 Document Control audit extension — 2026-12-17

User approved the minimal cross-domain audit resolution as a design-only DEC-018 addendum. `Audit_Logs.Entity_Key` now includes the five Core Execution hierarchy entities plus ten proposed Document Control aggregate/event entities and their exact ID fields. `Core_Execution_Operation_Journal.Entity_Key` remains hierarchy-only. Current RPC-originated Document Control records use `Request_ID` → `API_Request_Ledger.Request_ID`; Document Control target contracts omit `Operation_ID`, and `Audit_Logs.Operation_ID` remains blank for these operations. The Document Control entity definitions remain proposed logical schemas, not physical/runtime authorization.

Current totals: target dictionary 248 (108 approved +140 proposed); closure matrix 1,400; WP-03 traceability 1,197 (140 target fields /54 target relationships); relationship register 205; acceptance register 90 (all NOT_STARTED); Master Audit 118; Dependencies 128; Cross-WP 65 (all OPEN). The offline schema-validator/test-definition changes have not been executed; prior 175/175 evidence predates them.

Six provisional Document Control `Operation_ID` fields were removed from the canonical target dictionary, schema closure matrix and WP-03 target traceability. Updated counts: target dictionary 248 (108 approved +140 proposed); closure matrix 1,400; WP-03 traceability 1,197 (140 target fields /54 target relationships); relationship register 205; acceptance register 90 (all NOT_STARTED); Master Audit 118; Dependencies 128; Cross-WP 65 (all OPEN). TST-AUD-001 and TST-DOC-002/003 plus existing schema validator expectations were aligned. No tests were run; the recorded 175/175 result predates these edits.

Programme state remains WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED. No finding, dependency, XWP, acceptance scenario or gate was closed/promoted. No runtime source, live data, Apps Script/Sheets resource, migration, TEST, Production or deployment was changed or accessed.

**Next exact action:** continue closure of the remaining Document Control logical/physical contract questions: exact actor Assignment_ID provenance; Drive file existence/access and Project-folder ownership; external verification feasibility under zero-cost constraints; privacy/retention; migration exceptions; and backup/import/export/read parity. Keep the proposed entities out of runtime/physical initialization until their own design review and authorization.

---

## FINAL VALIDATION ADDENDUM — 2026-12-17

Latest full offline regression: GitHub Actions [run 49982647246](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49982647246), **175 passed / 0 failed**, on commit `911837ed95d873c6e8acebfa2a6802742631a1a9`. This run followed the final canonical verification-entity name correction in the schema closure matrix. Subsequent changes are tracking-document-only. No application runtime source changed; this remains offline Node.js regression, not Apps Script/Sheets integration or TEST acceptance.

Latest retrieved documentation commit before this addendum: `6c4aae0ab21be9f5e576f2d7ff1ad0edcfef71cc`. Current register counts remain: target dictionary 254 (108 approved +146 proposed), closure matrix 1,406, WP-03 traceability 1,203, relationship register 205 (54 Document Control relationships; two pre-existing Project_Assignments duplicate tuples preserved), test register 90 (all NOT_STARTED), Master Audit 118, Dependencies 128, Cross-WP 65 (all OPEN).

The cross-domain audit blocker remains unresolved: DEC-016/017/018's operation journal and Audit_Logs entity-key allowlists are hierarchy-only. No Document Control Operation_ID FK to Core_Execution_Operation_Journal is present. Request_ID may reference API_Request_Ledger.Request_ID. Proposal §21.11's minimal Audit_Logs entity-key extension is pending explicit user approval. Gate 1 OPEN; Gates 2–6 NOT_STARTED; WP-03 AUDITING; no findings/dependencies/tests/gates were closed/promoted.

**Next exact action:** obtain approval for the recommended DEC-018 cross-domain Audit_Logs extension or design an alternative general journal/audit contract. Do not freeze Document Control physical schema or implement the proposed event/attempt/receipt correlation until that is resolved.

---

## LATEST SESSION CHECKPOINT — Document Control target-contract traceability and cross-domain audit decision — 2026-12-17

Authoritative programme branch: `modernization/control-baseline`. Branch inventory returned `main` and `modernization/control-baseline`; `main` remains non-authoritative. The latest commit retrieved in this tranche is `5e356fce3f87c0a7274cb2e35100f61bb76df171` (WP-03 audit update). The GitHub connector confirms branch names and branch-file read-back but does not expose an independent live branch-ref SHA lookup; do not claim the unobservable `main` head was independently verified. Every changed branch file was fetched/read back.

**Offline validation:** GitHub Actions [run 49982114662](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49982114662) passed **175/175, 0 failed** on commit `ebae5d14574e886d43e7cf026cd6eeaacdaac6a7` (Node.js offline regression). Two intermediate CI failures were inspected and corrected: stale relationship-count assertions and a table-key/trace-key normalization mismatch. No assertions were removed or weakened. Changes after the passing commit are documentation-only. This is not Apps Script/Sheets integration, TEST acceptance or Production readiness.

**Completed design tranche:** completed the candidate Document Control field sets for Document_Revisions, review attempts/events, Document_Transmittals/events, External_Recipients, recipient assignments/events, receipts and Transmittal_Recipient_Verification_Attempts. The candidate fields, logical types, requiredness, typed FK targets, unresolved constraints and acceptance links are reconciled across the canonical target field dictionary, schema closure matrix, relationship register and WP-03 traceability. Proposal §21 and WP-03 audit §16 contain the evidence and limits.

**Current verified register counts:** canonical target field dictionary 254 rows (108 previously approved +146 proposed Document Control fields); canonical schema closure matrix 1,406 rows (82 target relationships; 206 total source/target relationship records); WP-03 traceability 1,203 rows (146 target fields and 54 target relationships); relationship register 205 rows (54 Document Control target relationships; two pre-existing duplicate Project_Assignments tuples preserved); test register 90 scenarios, all NOT_STARTED; Master Audit 118 rows; Dependency Register 128 rows; Cross-Work-Package Dependency Register 65 rows, all OPEN. CSV widths and target field/relationship cross-references were validated. The prior handoff counts of 89 acceptance scenarios / 64 XWP items are stale; current live registers show 90 / 65 and the new checkpoint supersedes those older counts.

**Material cross-domain blocker:** DEC-016/017/018's approved Core_Execution_Operation_Journal and Audit_Logs typed Entity_Key allowlists are hierarchy-only (Projects, Modules, Activities, Tasks, Sub_Tasks). Document Control entities are not included. All proposed Document Control Operation_ID → Core_Execution_Operation_Journal FKs were removed; Operation_ID remains a proposed correlation field with unresolved target. Request_ID may reference API_Request_Ledger.Request_ID. No Document Control Audit_Logs entity FK is approved. The recommended minimal path in proposal §21.11 is pending explicit approval: keep the Core Execution journal hierarchy-only; use Request_ID for Document Control request correlation; extend Audit_Logs.Entity_Key through a DEC-018 addendum to Document Control aggregate/event entities; leave Audit_Logs.Operation_ID blank for non-Core Execution operations. No DEC-016/017/018 decision has been silently expanded.

**Control status unchanged:** WP-03 remains AUDITING / design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 90 acceptance scenarios NOT_STARTED; all 65 XWP dependencies OPEN. PMS-DOC-001/002/003 and DEP-063/123/132 remain OPEN; XWP-065 remains OPEN; TST-DOC-002/003 remain NOT_STARTED. No finding, dependency, XWP, test or gate was closed/promoted. DEC-020 rejected-revision recovery and DEC-021/022 multiple recipients with independent receipts remain binding.

**Next exact action:** obtain explicit approval for the recommended minimal cross-domain audit resolution in proposal §21.11 before finalizing Document Control event/attempt/receipt correlation fields or freezing a physical schema. If approved, prepare a DEC-018 audit addendum, remove the provisional Document Control Operation_ID fields, extend the shared Audit_Logs entity-key contract, then update the dictionary/matrix/relationship/traceability/tests together. If not approved, design the alternative general operation/audit journal coherently; do not create one by assumption. Continue to keep Drive file existence/access, Project-folder ownership, migration exceptions and zero-cost external receipt verification feasibility open and fail-closed.

No application runtime source, physical schema, runtime manifest, live data, Apps Script/Sheets resource, backup/import/reset/export, Drive object, migration, email, TEST or Production environment was changed or accessed. Preserve Project → Module → Activity → Task → Sub-Task, historical IDs/data, no guessed mappings, zero additional operating cost, TEST before Production, and no Production change without explicit authorization.

---

## LATEST SESSION CHECKPOINT — Document Control physical-mapping proposal — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Latest verified branch HEAD before this checkpoint update: `27d800abfcd2ac00abc5531fb992e2c99f7e9c30`. Branch inventory is complete: `main` and `modernization/control-baseline`; no additional branches were returned after pagination.

**Validated code baseline:** GitHub Actions run [49978367667](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49978367667) completed successfully with **175 passed, 0 failed** on commit `df9b7aa53e26564f41628fc77a72cbf9bfb76cfd`. A GitHub compare confirms all 25 commits after that test commit through `27d800abfcd2ac00abc5531fb992e2c99f7e9c30` changed documentation/registers only. No test or application source changed after the passing run; therefore the same offline code baseline remains valid at the current branch head. This does not constitute Apps Script/Sheets integration or TEST acceptance.

**Source-consumer review:** current Document Control writers/readers, Security RPC allowlist/request/response schemas and replay policies, UI, Change Set exclusions, database manifest, deletion/reference guards, scoped CSV export, spreadsheet import, backup/template, start-fresh, executive/dashboard/report/digest paths, Drive file validation and audit projections have been reviewed. Findings are detailed in proposal §§19.1–19.2 and WP-03 audit §§13–14. No new Document Control report/dashboard source consumer was found beyond the Project-scoped current-row Governance read model. Drive_File_ID is validated only as nonblank text; no file existence/access or Project-folder membership check exists. Existing audit writes do not replace append-only domain event history.

**New design recommendation:** proposal §20 now defines candidate ordered fields and physical encodings for the four attempt/event entities: UUIDv4 text IDs, typed text FKs, positive parent-local integer sequences, UTC ISO-8601 timestamps, controlled uppercase enums, immutable actor snapshot text, canonical JSON Event_Details, explicit state/reason fields, Request_ID/Operation_ID correlation, lock/read-back/atomicity and no automatic event pruning. The initial SYSTEM actor allowlist is recommended empty because no autonomous Document Control event is currently required.

**Additional open recommendation:** record exact grant-bearing Project Assignment provenance on USER attempts/events using `Submitted_By_Assignment_ID` / `Actor_Assignment_ID`, validated against User_ID, Project_ID and active assignment at event time. This is a proposed new field/relationship, not yet binding and not yet inserted into the canonical field dictionary or relationship register. Do not treat it as approved. The full field sets for Document_Transmittals, Transmittal_Recipient_Assignments, Transmittal_Receipts and external verification attempts also remain to be specified and reconciled.

Updated tracking: `MASTER_AUDIT_REGISTER.csv` PMS-DOC-001/002/003; `DEPENDENCY_REGISTER.csv` DEP-063/123/132; `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` XWP-065; `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` §§19–20; `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md` §§13–15. Register counts/CSV shape verified: Master Audit 118×11; Dependencies 128×7; Cross-WP 65×11; WP-03 traceability 1,021×16; schema closure matrix 1,237×20; relationship register 168×8. All parsed rows are uniform.

Binding status unchanged: DEC-020 rejected-revision recovery and DEC-021/022 multi-recipient transmittal/independent receipts remain binding. No new binding decision was recorded. TST-DOC-002/003 remain NOT_STARTED; PMS-DOC-001/002/003 and DEP-063/123/132 remain OPEN; XWP-065 remains OPEN. No finding, dependency, XWP or gate was closed/promoted.

No application runtime source, physical schema, runtime manifest, live data, Apps Script/Sheets resource, backup/import/reset/export, Drive object, migration, email, TEST or Production environment was changed or accessed. Preserve Project → Module → Activity → Task → Sub-Task; historical IDs/data; no guessed mappings; zero additional operating cost; TEST before Production; and no Production modification without explicit authorization.

**Next exact action:** create the complete canonical target field proposal for the Document Control aggregate: Document_Revisions, review attempts/events, Document_Transmittals/events, External_Recipients, recipient assignments/events, receipts and verification attempts. Reconcile the exact actor-assignment provenance recommendation and Request_ID/Operation_ID relationships with DEC-016/018 and Core Execution. Then update the canonical field dictionary, closure matrix, relationship register, WP-03 traceability and acceptance tests together. Keep all proposed fields clearly marked not physically approved until design review and explicit schema authorization.

---
## LATEST VERIFIED SESSION CHECKPOINT — Document Control source-consumer census and offline regression — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Latest branch HEAD before this tracking-document reconciliation: `52e8c091e9a5e36629f7d3b5f92e48a24a5a65e4`. Repository branch inventory was rechecked with pagination: `main` and `modernization/control-baseline`; the second page was empty and returned no further cursor. `main` remains non-authoritative.

**Offline regression:** GitHub Actions run [49978367667](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49978367667) passed **175/175, 0 failed** on test commit `df9b7aa53e26564f41628fc77a72cbf9bfb76cfd` (Node.js 24). Two earlier attempts on older commits failed 173/175: run 49977462366 due to declaration order, then run 49977856767 due to a target-column name mismatch. Both defects were inspected and corrected without removing/weakening assertions. Commit `df9b7aa` uses the relationship register's exact `target_table_or_entity` column. A GitHub compare confirms the 13 commits from that tested commit to `52e8c091e9a5e36629f7d3b5f92e48a24a5a65e4` changed documentation/registers only; no test or application source changed after the passing run. Thus 175/175 remains valid for the same code at the current HEAD. This is offline regression only, not Apps Script/Sheets integration or TEST acceptance.

**Source-consumer census now completed for the current Document Control source implementation paths:**
- `Governance.gs`: create/submit/acknowledge/reject/approve writers mutate the current document row; `apiGetGovernanceData` returns only Project-filtered current document rows. No event/attempt/assignment history writer or read projection exists.
- `Security.gs`: current allowlist/request/response schemas and replay policies cover only create, submit, receipt, reject and approve. No reopen/resubmit, explicit issue, recipient registration/assignment/reassignment, attempt/event history or per-recipient receipt read API exists. Replay validates current-row status/identity but cannot bind to a persisted assignment.
- `index.html`: seven-column current-row document grid and basic forms only; no history timeline, issue-time recipient assignment or per-assignment receipt projection. Client-entered email is not recipient authority.
- `Code.gs`: no Document Control dataset in scoped CSV export; no Document Control content in executive dashboard/report, PMO digest or project-module report paths. Full backup is a workbook copy; template is header-only from runtime configuration; start-fresh backs up then clears the current document table. Import checks tab coverage and ordered headers, backs up, then replaces configured rows without complete row-level typed-FK/actor/event/append-only migration validation. Shared delete guard checks nine current evidence/supersession reference groups but not proposed event/attempt/transmittal/assignment/receipt entities.
- `ChangeSet.gs`: document metadata-only edits (`Title`, `Document_Type`, `Expiry_Date`); lifecycle/revision/supersession/receipt fields excluded; generic Document Control delete denied. Preserve this separation and exclude append-only event history from Change Set.
- `Database.gs` / `DatabaseSchemaManifest.gs`: only the current document table is declared; proposed attempt/event/assignment entities are not runtime tables.
- **Drive:** creation validates Drive_File_ID only as nonblank text. No file existence/access or Project folder membership check exists in the Document Control path. PMS-DOC-001 / DEP-063 remain OPEN; folder ownership remains an explicit target decision.
- Shared audit writes exist, but they are not the proposed append-only domain event log and do not supply per-parent event sequence, attempt linkage or immutable User_ID/system actor snapshots.

Detailed evidence is in `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` §§19.1–19.2 and `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md` §§13–14. Updated `MASTER_AUDIT_REGISTER.csv` (PMS-DOC-001/003), `DEPENDENCY_REGISTER.csv` (DEP-063/123/132), and `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` (XWP-065). No finding, dependency, XWP or gate was closed/promoted.

Register integrity checks after the changes: `MASTER_AUDIT_REGISTER.csv` 118 data rows / 11 columns; `DEPENDENCY_REGISTER.csv` 128 / 7; `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` 65 / 11; `WP03_ACCEPTANCE_TRACEABILITY.csv` 1,021 / 16; `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` 1,237 / 20; `RELATIONSHIP_REGISTER.csv` 168 / 8. Every parsed row in each file has its expected uniform width.

**Still open:** physical field types/nullability/defaults/keys/indexes/retention; exact snapshot schema and allowlisted system actor catalog; event-specific reason/correlation rules; locking/atomicity and append/read-back/reconciliation design; migration exception evidence and unresolved-actor reporting; backup/restore parity for future canonical event tables; zero-cost external receipt verification feasibility; explicit Project-folder ownership decision. TST-DOC-002/003 remain NOT_STARTED; PMS-DOC-001/002/003 and DEP-063/123/132 remain OPEN.

No application runtime source, physical schema, manifest, live data, Apps Script/Sheets resource, backup/import/reset/export, Drive object, migration, email, TEST or Production environment was changed or accessed. Preserve Project → Module → Activity → Task → Sub-Task; historical IDs/data; no guessed mappings; TEST before Production; and no Production change without explicit authorization.

**Next exact action:** proceed to physical logical-to-physical closure for the four proposed attempt/event entities and the transmittal/recipient/receipt model, using the full source-consumer findings above. Define exact field encoding/nullability, snapshot structure, system actor allowlist, event-specific requiredness, unique keys/indexes, retention, concurrency and import exception rules. Keep these as proposed until reviewed and approved; do not implement or alter runtime/Production.

---
## LATEST VALIDATION UPDATE — WP-03 actor traceability validator repair — 2026-12-17

Follow-up to the shared-consumer census checkpoint: corrected commit `4dea118d2ff6f0b42c04447281d2a8b3b335f75d` removed the temporal-dead-zone error, but GitHub Actions run [49977856767](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49977856767) still failed **173/175**. Both failures were actor-relationship traceability assertions. Log inspection showed the relationship register header is `target_table_or_entity`, while the validator incorrectly read `target_table`, yielding an empty target key.

Corrective change: commit `df9b7aa53e26564f41628fc77a72cbf9bfb76cfd` now compares against `row.target_table_or_entity`. The exact four relationship records remain required and are still compared by source table, source field, target entity and target key. No expected count or assertion was removed or weakened. A new workflow run for this correction has not yet been retrieved; **validation remains pending and no pass is claimed**.

Previous failure history remains: run 49977462366 on `bd403bd21ac5c4f051a8675c5dc8d1f5c595eda7` failed 173/175 due to declaration order. The first correction fixed that issue; run 49977856767 then exposed the target-column mismatch; `df9b7aa` addresses that second defect.

Source-consumer census, register changes and safety boundaries remain as documented in the preceding checkpoint. No application runtime source, physical schema, runtime manifest, live data, Apps Script/Sheets resource, backup/import/reset/export, Drive object, migration, email, TEST or Production environment was changed or accessed. TST-DOC-002/003 remain NOT_STARTED; PMS-DOC-002/003 and DEP-123/132 remain OPEN; no gate or finding was closed/promoted.

**Next exact action:** verify a full Node.js offline regression on `df9b7aa53e26564f41628fc77a72cbf9bfb76cfd` or a later authoritative-branch head. If it fails, inspect exact logs and fix the cause without weakening assertions. Then complete remaining dashboard/search/report and Drive lifecycle source review, reconcile registers, and proceed to physical schema closure only after source consumers and migration exceptions are resolved.

---
## LATEST SESSION CHECKPOINT — WP-03 shared Document Control consumer census and CI defect repair — 2026-12-17

Authoritative branch: `modernization/control-baseline`. This session resumed from recorded checkpoint `bd403bd21ac5c4f051a8675c5dc8d1f5c595eda7`. The failed full offline regression was GitHub Actions run [49977462366](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49977462366) on that commit: **173 passed, 2 failed**. Both failures had the same validator defect: `ReferenceError: Cannot access 'docActorRelationshipRows' before initialization` at `tests/core_execution_schema_spec_validator.js:466`, caused by using the `const` before its declaration.

Corrective change: commit `4dea118d2ff6f0b42c04447281d2a8b3b335f75d` moves the four-row actor-relationship selection before its first use. The assertion and expected count remain intact; no test was removed or weakened. A new CI run for the corrected commit was not yet returned by the available run lookup at the time of this checkpoint. **Do not claim the corrected commit passed until a new full workflow result is retrieved.**

Completed read-only source-consumer census and documentation reconciliation:
- `Code.gs` scoped CSV export (`apiExportScopedDatasetCsv`) has no Document Control dataset or export mapping. Current full backup (`apiCreateDatabaseBackupCopy`) is a full spreadsheet copy; header-only template uses configured runtime tables. `apiStartFreshDatabase` backs up then clears the current document table. No such operation was executed.
- `apiImportDatabaseFromGoogleSheet` / `assertDatabaseImportCoverage_` check populated-tab coverage and exact ordered headers, take a pre-import workbook copy, then replace configured table rows. The inspected import path does not provide complete row-level canonical FK, same-Project ancestry, actor/event envelope, event sequence, append-only or unresolved-actor migration validation.
- `assertDocumentRecordDeleteSafe_` checks nine current evidence/supersession reference groups but not proposed review attempts/events, transmittals, assignments or receipts. Target event history must be append-only and excluded from generic deletion, import overwrite and generic reset.
- `ChangeSet.gs` permits only document metadata fields (`Title`, `Document_Type`, `Expiry_Date`) and excludes lifecycle/revision/supersession/receipt fields; generic Document Control delete is denied. Preserve this separation.
- Active `index.html` exposes current-row document fields and basic lifecycle forms only; it has no attempt/event timeline, issue-time recipient assignment or per-recipient receipt history. Caller-entered email is not assignment proof.
- Exhaustive dashboard/search/report and Drive file permission/folder lifecycle review remains open; this checkpoint does not claim complete whole-application consumer closure.
- Detailed evidence recorded in `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` §19.1 and `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md` §13. Updated `MASTER_AUDIT_REGISTER.csv` (PMS-DOC-003), `DEPENDENCY_REGISTER.csv` (DEP-123/132) and `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` (XWP-065). Statuses remain OPEN; no finding, dependency, XWP or gate was closed/promoted.

Validation and safety boundary:
- The corrected validator source change is test-only; no application runtime source, physical schema, runtime manifest, live data, Apps Script/Sheets resource, backup/import/reset/export, Drive object, migration, email, TEST or Production environment was changed or accessed.
- Proposed actor fields/entities remain logical proposals; TST-DOC-002/003 remain NOT_STARTED; PMS-DOC-002/003 and DEP-123/132 remain OPEN. External verification remains conditional on evidenced zero-cost deployment feasibility.
- Binding hierarchy remains Project → Module → Activity → Task → Sub-Task. Preserve historical data/IDs, do not guess mappings, validate TEST before Production, and do not modify Production without explicit authorization.

**Next exact action:** retrieve the workflow result for corrected validator commit `4dea118d2ff6f0b42c04447281d2a8b3b335f75d` (or latest branch head after tracking updates). If it fails, inspect logs and fix the defect without weakening assertions. Then complete the remaining dashboard/search/report and Drive lifecycle census, reconcile every relevant register and handoff, and only then close physical schema and migration details. No runtime implementation until the required design gates and authorization are satisfied.

---
## LATEST SESSION CHECKPOINT — WP-03 actor traceability and source-consumer inventory — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Latest verified checkpoint before this tracking update: `8e6b0f9ef390f2211571f16af6eb4eafcfc1e54f`. A GitHub Actions run was queued for this commit (run 49977392581); its result must be checked before claiming validation. The previous 175/175 offline regression belongs to commit `8f388a05436578d4c1fd44854d9f71c936e26616`, before the current WP-03 changes, and is not evidence for this checkpoint.

Completed in this session:
- Added 14 `TARGET_FIELD` records and four `TARGET_RELATIONSHIP` records to `WP03_ACCEPTANCE_TRACEABILITY.csv` for the §18 actor contract. These are clearly separated from source FIELD/RELATIONSHIP crosswalks; existing 771 source-field and 124 source-relationship counts remain unchanged. WP-03 currently contains 1,021 data records, including the 14 new target actor fields and four target conditional relationships.
- Extended the closure validator and tests to assert exact actor traceability counts and verify each new field/relationship against the canonical target dictionary and relationship register. Corrected the traceability row count assertion after parsing the CSV (all rows have the expected 16 columns).
- Added a source-consumer inventory to `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` §19 and `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md` §12.

Verified source boundary:
- `Governance.gs` current revision/submit/reject/approve/receipt writers and governance read model use the existing document row.
- `Security.gs` contains the current RPC allowlist/request schemas, Project/permission checks and current-row receipt/replay guards.
- `Database.gs` and `DatabaseSchemaManifest.gs` declare only the current document table headers; no runtime declarations for the four proposed attempt/event entities were found.
- `index.html` renders the current document list/actions and has no attempt/event/assignment history projection.
- `ChangeSet.gs` includes the document domain and current-row workflow/delete protections; `Code.gs` has shared document-reference/delete and broad import/export/backup surfaces that still need detailed consumer closure.
- No current source writer was found for the four proposed entities, append-only event sequence allocation, immutable event actor snapshots, or system actor allowlist.

This confirms an implementation gap; it does not authorize source-code changes. The target event/attempt/assignment entities remain proposed logical design. Physical schema, runtime, manifests, live data, Apps Script/Sheets resources, TEST/DEVELOP/Production environments, migration, email and deployment were not changed. TST-DOC-002/003 remain NOT_STARTED; PMS-DOC-002/003 and DEP-123/132 remain OPEN. No audit finding, XWP or gate was closed/promoted.

**Next exact action:** check run 49977392581 for the latest checkpoint and repair any validation failures without weakening assertions. Then complete the source-consumer census for Code.gs import/export/backup, reports/search, Drive/document-reference lifecycle, audit projections, all API wrappers, and Change Set/event exclusions; record an explicit contract or evidence-backed N/A for every surface. Only after that close physical field/snapshot/sequence/retention/locking details and migration exceptions. Keep TEST before Production, no Production modification without explicit authorization, and preserve the zero-additional-operating-cost constraint.

---

## LATEST SESSION CHECKPOINT — Document Control actor-field reconciliation and offline validation — 2026-12-17

Authoritative branch: `modernization/control-baseline`. The reconciled design/test commit is `8f388a05436578d4c1fd44854d9f71c936e26616`. GitHub Actions [run 49976776581](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49976776581) completed successfully: **175 passed, 0 failed**, Node.js offline regression. Two intermediate runs failed while the existing register validator still expected the pre-change counts; the failures were inspected, the validator was extended to distinguish approved physical/logical fields from proposed logical actor fields, and exact count/relationship assertions were updated. The final run passed; no assertion was removed or weakened.

Completed:
- Added 14 proposed logical actor fields to the closure matrix and canonical target field dictionary: two review-attempt submitter fields plus four actor-envelope fields on each of three event entities.
- Added four conditional User relationships to the relationship register and closure matrix: one new-attempt submitter FK and three conditional USER event-actor FKs. SYSTEM requires an allowlisted System_Actor_Code and null User_ID; LEGACY_UNRESOLVED is migration-only, with typed actor refs null. All actor categories require immutable snapshots.
- Extended TST-DOC-002/003 with positive/negative USER/SYSTEM actor scenarios, runtime rejection of LEGACY_UNRESOLVED, conditional-field validation, historical unresolved identity preservation and snapshot immutability.
- Extended the offline schema validator and tests to verify 14 proposed actor fields, four conditional relationships, the expanded closure matrix and register counts while preserving the existing 108 approved target-field count and existing acceptance-crosswalk coverage.

Current verified counts: closure matrix 1,237 data records; 14 proposed actor-field rows; 45 canonical target relationship rows; relationship register 168 rows; canonical target dictionary 122 rows (108 approved logical/physical fields plus 14 proposed actor fields). The existing 108 approved target-field coverage remains distinct from the 14 unapproved logical proposals.

No runtime/source behavior, physical schema, manifest, live data, Apps Script/Sheets resource, TEST/DEVELOP/Production environment, migration, email or deployment changed. PMS-DOC-002/003 and DEP-123/132 remain OPEN; TST-DOC-002/003 remain NOT_STARTED; no XWP, audit finding or gate was closed/promoted. Offline 175/175 is not Apps Script/Sheets integration or isolated TEST acceptance.

**Next exact action:** reconcile the new actor fields with WP-03 acceptance traceability and complete the whole-application source-consumer review for revision, transmittal and recipient-assignment actor provenance (API writers/readers, UI, reports, exports, imports and audit projections). Then close exact physical encoding/nullability, snapshot schema, system actor allowlist, event-specific requiredness, keys/indexes/retention and migration exception evidence. Do not promote these logical proposals to physical schema or implementation approval. Keep external receipt verification fail-closed until zero-cost deployment feasibility is evidenced; TEST precedes Production and Production remains explicitly unauthorized.

---

## LATEST SESSION CHECKPOINT — Document Control actor-field register reconciliation — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Verified branch HEAD before this checkpoint update: `d9b9d541b81843040bb793bcad8e36c925a18342`. The four preceding sequential documentation commits added the proposed actor-field rows and conditional actor relationships described below. No source/runtime/test code, physical schema, manifest, live data, Apps Script/Sheets resource, TEST/DEVELOP/Production environment, migration, email or deployment was changed.

Completed this bounded documentation reconciliation:
- Added 14 proposed logical actor-field records to `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`: submitter User reference and immutable submitter snapshot for review attempts; and Actor_Type, conditional Actor_User_ID, conditional System_Actor_Code and immutable Actor_Identity_Snapshot for each of the three event entities.
- Added four conditional User relationships to `RELATIONSHIP_REGISTER.csv`: one required-for-new-attempt submitter relationship and one conditional USER-actor relationship for each event entity.
- Added the same 14 proposed logical fields to `CANONICAL_TARGET_FIELD_DICTIONARY.csv`.
- Extended `TST-DOC-002` and `TST-DOC-003` expected results/evidence with positive and negative USER/SYSTEM actor cases, migration-only LEGACY_UNRESOLVED handling, immutable snapshots and fail-closed conditional-field validation.
- Existing DEC-020/021/022 and the Project → Module → Activity → Task → Sub-Task hierarchy remain unchanged. DEP-123/132 and PMS-DOC-002/003 remain OPEN; TST-DOC-002/003 remain NOT_STARTED. No finding, dependency, XWP or gate was closed/promoted.

Important limitation: these are proposed logical records only. Physical field encodings/nullability, exact snapshot schema, system-actor allowlist, event-specific requiredness, keys/indexes/retention, complete source/UI/read/report/export/import consumers and register-integrity/test validation remain open. The actor fields do not constitute physical schema approval or implementation authorization. `LEGACY_UNRESOLVED` is migration-only and must never be emitted by runtime writes; no actor is inferred from email, name or role.

**Next exact action:** reconcile these new logical field rows with WP-03 acceptance traceability and the complete Document Control source-consumer inventory; then close the remaining physical specification questions and validate all register integrity/count checks without weakening assertions. Keep external receipt verification fail-closed pending evidence of zero-cost deployment feasibility. No TEST or Production changes without separate authorization.

---

## LATEST SESSION CHECKPOINT — Document Control actor identity and event contract — 2026-12-17

Live repository recheck at session start: default branch `main`; authoritative branch `modernization/control-baseline`; only those two branches were returned by the complete paged branch search. The branch-ref lookup resolved to pre-session HEAD `926b88d47048efd4098c670bb97590745733e0ce`; the preceding checkpoint's recorded HEAD `e74b9873084ca8aaea3508a7e029521ae0ec914e` was therefore stale. Commit `926b88d` changed only this continuation prompt. GitHub Actions push run [49971971344](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49971971344) completed successfully for that commit. The preceding full offline suite was 175/175 on `e74b987`; no application/test source changed in the prompt-only commit. Offline CI is not Apps Script/Sheets integration or TEST acceptance.

Completed this bounded design tranche:
- Read the required continuation prompt and all seven mandatory control documents on the authoritative branch, plus the Document Control proposal and relevant decision/dependency/relationship evidence.
- Added proposal §18 defining stable actor identity and event-field semantics for `Document_Revision_Review_Attempts`, `Document_Revision_Events`, `Document_Transmittal_Events` and `Transmittal_Recipient_Assignment_Events`.
- New internal submissions and user-originated events require authenticated stable `User_ID` plus immutable identity snapshot. SYSTEM is an explicit allowlisted autonomous-actor exception, never an authentication fallback. `LEGACY_UNRESOLVED` is migration-only; historical email snapshots are never guessed into User FKs. External recipient proof remains bound to its exact assignment and separate identity namespace.
- Defined event envelope, conditional actor references, attempt/event linkage, sequence/locking, state/audit correlation, and fail-closed/reconciliation behavior. Exact physical types, snapshot shape, indexes, retention and system-event allowlist remain open for whole-application schema closure.
- Updated DEP-123/132 actor-identity requirements and programme tracking. No audit finding/dependency/XWP was closed; TST-DOC-002/003 remain NOT_STARTED; no gate was promoted.

No runtime or test source, physical schema, manifest, live data, Apps Script/Sheets resource, TEST/DEVELOP/Production environment, migration, email or deployment was changed. Binding hierarchy, zero-cost, preservation/no-silent-correction, TEST-before-Production and explicit Production authorization remain unchanged.

**Next exact action:** reconcile the §18 actor fields and conditional User relationships into the canonical schema closure matrix, relationship register and field dictionary; then complete the four event entities' exact field types/nullability/keys/indexes/retention and source reader/UI/report/export/import consumers. Keep external receipt verification fail-closed until actual zero-cost deployment feasibility is evidenced.

---

# LATEST VERIFIED SOURCE/TEST CHECKPOINT — 2026-12-17

**Authoritative branch at test time:** `modernization/control-baseline`, commit `e9c7af11322c72700dc8d0d404bb4724375db6cf`.  
**GitHub Actions:** [run 49959110646](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49959110646), workflow run 138 — **175 passed, 0 failed**, Node.js 24. The workflow executed every repository test file; the final lock-release flush recovery case passed.  
**Source/test scope:** the 10 commits after `bbc2764cffe933bd4bdf3676cc813dc02044bc30` are documentation-only; no application or test source changed. The replay review remains **31 implemented / 29 fail-closed**. No new replay policy was enabled.  
**Limit:** offline regression only; not Apps Script/Sheets integration, TEST acceptance, migration readiness or Production readiness. No live environment or deployment was accessed or changed. The documentation-only commit(s) following this test do not change the tested source.

---

# Latest verification addendum — 2026-12-17 — authoritative branch regression

Authoritative branch HEAD: `30d1d63ced9b7e37aa28e078fecc93cb031e4210`. GitHub Actions [run 49958701935](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49958701935) executed every repository test file and passed **175/175**, 0 failures, on Node.js 24. The source/test baseline remains `bbc2764cffe933bd4bdf3676cc813dc02044bc30`; commits since that source baseline are documentation-only. The final lock-release flush recovery case passed. This remains offline regression evidence only, not Apps Script/Sheets integration, TEST acceptance, migration readiness or Production readiness. No implementation/environment gate is promoted.

---

# LATEST VERIFIED CHECKPOINT — 2026-12-17 — 31 SOURCE-RULE REPLAY POLICIES VERIFIED

**Authoritative branch:** `modernization/control-baseline`  
**Source/test commit:** `bbc2764cffe933bd4bdf3676cc813dc02044bc30`  
**GitHub Actions:** [run 49957608488](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49957608488) passed **175/175** Node.js offline tests; 0 failed, 0 cancelled, 0 skipped.  
**Branch HEAD before this documentation update:** `bbc2764cffe933bd4bdf3676cc813dc02044bc30`.  
**Default branch:** `main`, HEAD `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; it is not authoritative. The remote branch inventory contains only `main` and `modernization/control-baseline`.

## Replay-policy progress

The authorization crosswalk now records **31 implemented source-rule replay policies / 29 fail-closed endpoints** among 60 idempotent mutation endpoints. This is current-source replay reauthorization only; it does not approve draft target permission mappings or close underlying audit findings.

Two additional create-replay policies are implemented and behaviorally tested:

- `apiSaveMeetingRecord`: current `Meeting_Management.create`, Project assignment and active Project; unique current Meeting_ID and same-Project ownership; same original creator; current Scheduled state; current chair membership; exact minimal success response.
- `apiSaveChangeRequest`: current `Change_Management.create`, Project assignment and active Project; unique current Change_Request_ID and same-Project ownership; `Requested_By` must match the authenticated actor; current Draft state; current supporting-document validity and captured source-baseline identity/revision; exact minimal success response.

The EVM tranche remains eight of nine implemented. `apiCalculateEvmPeriod` stays fail-closed: its calculation path does not itself revalidate all current execution references, Quality Acceptance links and approved evidence documents needed for safe replay disclosure. Full cumulative formula, control, provenance and exact snapshot recomputation is also still required. Do not weaken this to ID/status-only matching.

## Remaining review and programme status

The remaining 29 unresolved endpoints cover Project creation/baselines, WBS/Activity/Task/Dependency writes, progress, Quality Acceptance, Change Governance transitions/approvals, calendar, trigger, escalation, deletion and archive workflows. Complex multi-record writes, progress rollups, hierarchy/reference checks, deferred capabilities and deletion audit correlation remain distinct replay-policy blockers. Continue the holistic source review; add policies only where current authorization, ownership, actor, response disclosure and side effects can be completely reconstructed and behaviorally tested.

Existing findings remain OPEN: `PMS-SCH-024`, `PMS-NUM-001`, `PMS-SCH-022`, `PMS-SEC-022 / DEC-013`, and `PMS-SEC-023 / DEC-014`. No new finding was created and no audit/dependency status changed. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; 89 acceptance scenarios remain NOT_STARTED; 64 cross-work-package dependency groups remain OPEN; WP-03 remains AUDITING.

## Verification and boundary

The 175/175 result is the complete Node.js offline regression on the exact source/test commit above. It does not establish Apps Script/Sheets integration, TEST acceptance, migration readiness or Production readiness. No live spreadsheet, Apps Script runtime, permission grant, historical record, TEST/DEVELOP/Production resource, migration or deployment was accessed or changed. Zero additional operating cost, historical-data preservation, no-silent-correction, TEST-before-Production and explicit Production authorization remain binding.

**Next exact action:** continue the holistic endpoint review, prioritizing high-impact hierarchy, progress, Quality/Change Governance and lifecycle/deletion paths. Keep every unresolved endpoint fail-closed until its complete source-specific replay contract and behavioral tests pass. Keep tracking documents synchronized and do not modify live environments.

---

# CURRENT CHECKPOINT — FINAL LOCK-RELEASE FLUSH RECOVERY — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Package:** `WP03-PKG-001` — Core Project Execution Schema Contract  
**Phase:** offline implementation and deterministic verification only.

## User-executed regression evidence

The user ran `node.exe --test` from the fresh branch ZIP after adding the final-flush test:
- 123 tests; 122 passed; 1 failed.
- The sole failure was `final lock-release flush failure after commit requires request reconciliation`.
- Observed error: `FINAL_FLUSH_FAILED` escaped from the coordinator's `finally` block.
- The remaining 122 tests passed.

## Narrow correction committed; verification pending

Production coordinator correction commit: `5a9904e31a8f6a05791397b1b98844b1b5a3919d`.

The finalizer now catches a final flush failure after the audit commit point, preserves the committed entity/audit and operation, appends a verified request transition to `RECONCILIATION_REQUIRED` when the request event chain is verified, updates the request projection, reports a reconciliation-required outcome, and releases the lock in a nested `finally`. It does not compensate after audit commit. If request evidence is already unverified, it does not fabricate a transition.

**Not yet verified.** No claim is made that the correction passes tests. User must download a fresh ZIP of the authoritative branch and run from its `tests` directory:
```powershell
node.exe --test core_execution_physical_port_adapter.test.js
node.exe --test
```
Expected counts remain 44 focused / 123 full-suite tests; actual results are pending.

No concrete SpreadsheetApp/LockService port, runtime integration, TEST/DEVELOP/Production access, data migration, or deployment is authorized. The correction changes only the offline coordinator finalization path.

---

# PMS-VRY Execution Reset and Implementation Entry Plan

**Date:** 2026-12-15  
**Repository:** https://github.com/ruffledel20-blip/PMS-VRY  
**Authoritative branch:** `modernization/control-baseline`  
**Verified pre-reset HEAD:** `6095eb822815b2acc6aa2fe09a5e0f1e595f5fe8`  
**Status:** EXECUTION RESET / DESIGN CLOSURE — NOT YET IMPLEMENTATION-READY

 
## Latest verification checkpoint — 2026-12-17

The user ran the complete offline Node.js suite from a fresh ZIP of `modernization/control-baseline`: **122/122 passed; 0 failures, 0 cancelled, 0 skipped, 0 todo**. This includes all 43 physical-port adapter tests. The separate schema-focused suite passed **11/11**. Test-only correction commit: `0f0ac62f348b7bc18964af06ddaaad2705cc95fe`.

This evidence does not establish live Apps Script/Sheets behavior, TEST acceptance, migration readiness or Production readiness. The ZIP's exact commit SHA was not printed, so the result is attributed to the downloaded branch snapshot rather than a pinned commit.

**Next bounded action:** user-run the newly added final lock-release flush failure test and complete offline regression suite; review any evidenced failure before changing implementation. No runtime adapter execution, environment mutation, migration or deployment is authorized.

## New bounded recovery test — user execution pending — 2026-12-17

Review identified an uncovered interruption point: the coordinator calls `flush()` once before returning success and again in `finally` before releasing the lock. Existing testing covers failure of the first flush, not the final lock-release flush. The physical recovery contract requires a flush before lock release and requires post-audit-commit flush failure to preserve the entity/audit, avoid compensation, and require request reconciliation through verified request evidence.

Test-only commit: `6f4e409654b4c1861842b4e8e04dc477163b6f8a`; new case: `final lock-release flush failure after commit requires request reconciliation`. No production implementation code changed.

**Pending verification:** 44 physical adapter tests and 123 total tests are expected, not yet verified. Run both commands from a fresh branch ZIP's `tests` directory:
```powershell
node.exe --test core_execution_physical_port_adapter.test.js
node.exe --test
```
Review the actual result before changing implementation. No runtime integration or environment mutation is authorized.




## 1. Purpose

This plan corrects the programme's delivery-control approach. The repository has substantial source audits and architecture decisions, but no implemented canonical target schema, modernized runtime foundation, migration rehearsal or executed acceptance tests. Continuing to expand audits without converting the evidence into approved implementation contracts would prolong preparation without delivering the application.

The reset does **not** reduce scope, abandon audit evidence, change the approved architecture, reopen binding decisions or authorize production work. It establishes a bounded transition from evidence to design closure, implementation readiness and controlled delivery.

## 2. Binding architecture and constraints

The target hierarchy remains **Project → Module → Activity → Task → Sub-Task**. The target physical hierarchy storage remains Projects/Project_ID, Modules/Module_ID, Activities/Activity_ID, Tasks/Task_ID and Sub_Tasks/Sub_Task_ID.

- The complete application remains in scope: database, IDs/FKs, backend, security, permissions, workflows, reporting, integrations, UI, migration, documentation and tests.
- Target names, tabs, headers, identifiers, tags, UI labels and code structures must align to the approved target architecture. Legacy-oriented names are migration-source identifiers only.
- Zero-cost policy remains binding; do not add paid services, subscriptions, licenses or paid APIs.
- Preserve historical records and IDs wherever possible. No silent correction, inferred reassignment, status normalization or unsupported default.
- TEST validation precedes Production. Production remains untouched until explicit user authorization.
- Trusted Administrator safeguards, Project assignment scoping, permission/action separation and Archive/Restore separation under the binding decisions remain intact.
- No architecture change or reopening of binding decisions without contradictory evidence.

## 3. Verified repository baseline

| Artifact | Current verified state |
|---|---:|
| Master audit findings | 117 |
| Component dependencies | 127 |
| Relationship records | 124 |
| Cross-work-package dependencies | 64 (all OPEN) |
| Acceptance scenarios | 89 (all NOT_STARTED) |
| Schema inventory | 47 table definitions |
| Entity-level hierarchy mapping | 5 rows |
| Field dictionary | 771 rows: 677 verified, 89 partial, 5 unclassified |
| Task/Sub-Task dictionary subset | 64 rows: 17 verified, 47 partial |

The counts are records, not completion percentages. An OPEN finding is not a fix; a mapped scenario is not a passed test; a source-reviewed field is not automatically an approved target field.

The current source/runtime manifest is not an approved target schema. The five-row entity mapping is not a complete field/FK mapping. The existing generic whole-tab import utility is not the canonical modernization migration process.

### Control-record integrity

All current rows parse to their declared widths, but semantic defects remain:
- 15 master-finding statuses are blank and one has leading whitespace before AUDITING.
- Ten dependency types are blank; DEP-072 has a blank status.
- DEP-100 and DEP-124 have prose in the status column despite valid row widths.
- All 64 XWP rows remain OPEN; all 89 acceptance scenarios remain NOT_STARTED.

These defects must be reconciled against source evidence. No guessed values or silent repairs are allowed. See `REGISTER_INTEGRITY_RECONCILIATION_AUDIT.md`.

## 4. Why the programme is not yet executing

The blocking issue is not a lack of audit volume. The evidence has not yet been converted into a complete, approved, machine-readable target contract and a bounded implementation package.

The principal design gaps are:

1. **Canonical schema:** complete target tables, fields, types, nullability, defaults, keys, typed relationships, validation, lifecycle and consumer contracts are not yet approved.
2. **Permission contract:** the binding permission decisions exist, but endpoint/action applicability, effective permission resolution, role/grant mapping, UI parity and PMO candidate treatment still require bounded contract closure.
3. **Migration specification:** entity mapping exists, but complete field/FK mapping, collision-safe transformation, exception policy, read-back reconciliation and rollback evidence are not complete.
4. **Acceptance linkage:** 89 scenarios are recorded but not executed. The exact initial implementation package must have linked offline and TEST acceptance coverage.
5. **Operational entry:** the Develop/TEST/Production environments exist as separately created Apps Script projects and Sheets, but this review did not inspect or modify them. No test or migration operation was performed.

## 5. Gate interpretation and bounded exit criteria

### Gate 1 — Audit completeness: inventory and evidence coverage

Gate 1 is not a requirement to resolve every defect before implementation planning. It may close when:
- all in-scope runtime components, data surfaces, writers, readers, validators, UI/report/export consumers and external integrations are inventoried;
- every known issue is traceable to an existing finding/dependency and a relevant acceptance scenario, or explicitly marked as an evidence gap/N/A with rationale;
- cross-work-package effects and ownership/closure conditions are visible;
- unresolved facts that affect schema, authorization, preservation, migration safety or test expectations are isolated as design blockers;
- no unrecorded critical/high-risk surface remains in the defined scope.

Findings may remain OPEN for scheduled implementation after Gate 1. Gate 1 remains OPEN until the inventory/evidence conditions above are demonstrated. This interpretation does not waive evidence or promote any current status.

### Gate 2 — Architecture and design closure

Required outputs:
- approved canonical schema specification and complete field/relationship contracts;
- target identity and typed-reference contract, including cross-entity collision policy;
- binding permission/resource/action contract aligned to DEC-008/009/013/014;
- canonical API/read/write/derived-output/report/export DTO contracts;
- complete field/FK migration mapping and exception classification;
- explicit data-preservation, staging, reconciliation and rollback design;
- acceptance scenarios linked to each initial implementation requirement.

### Gate 3 — Implementation readiness

Required outputs for the first package:
- bounded scope, dependencies and non-goals;
- exact source files/interfaces and canonical schema version;
- deterministic offline fixtures and expected results;
- TEST deployment/binding procedure and test evidence template;
- rollback/recovery procedure;
- no unresolved design question that could cause destructive or ambiguous data changes;
- explicit authorization for any TEST mutation.

Gates 2 and 3 may be assessed per coherent implementation package only if the governing programme controls allow that scope and cross-package dependencies are satisfied. They do not authorize Production.

## 6. Bounded work sequence

### ER-01 — Control stabilization

**Purpose:** make the control plane reliable without restarting audits.

- Keep one concise current checkpoint at the top of SESSION_HANDOFF.md.
- Maintain one current work-package/gate summary.
- Reconcile DEP-100 and DEP-124 semantic column alignment from source evidence; retain unresolved values where evidence is absent.
- Preserve the 15 blank master statuses and ten blank dependency types until evidenced; normalize formatting only through an auditable change.
- Rerun structural/status/uniqueness/cross-reference validation after corrections.
- Keep historical audit entries as evidence, not as competing next-action instructions.

**Exit:** control records parse correctly, status semantics are trustworthy or explicitly unresolved, and current checkpoint is concise.

### ER-02 — Canonical schema closure

**Purpose:** convert existing schema evidence into one approved target contract.

Use, do not recreate:
- FIELD_DICTIONARY_BASELINE.csv (771 rows);
- SCHEMA_INVENTORY.csv (47 table definitions);
- RELATIONSHIP_REGISTER.csv (124 relationships);
- LEGACY_TO_CANONICAL_MAPPING.csv (five entity mappings);
- WP03_ACCEPTANCE_TRACEABILITY.csv and its audit;
- completed source-consumer audits.

Focus only on the 89 PARTIAL_EVIDENCE and five UNCLASSIFIED dictionary fields, the 385 FIELD crosswalk rows currently marked SCHEMA_HEADER_PARITY_ONLY, and unresolved target type/requiredness/nullability/default/key/FK/validation/consumer decisions. Reference verified rows without repeating their audits. For every source field, explicitly classify whether it becomes a target persisted field, transformed field, derived output, snapshot/evidence field, actor/time snapshot, lifecycle field, or is retired as source-only. Retired/source-only disposition requires evidence and migration traceability; it is not a silent deletion.

**Deliverable:** canonical schema closure matrix and, only after closure, the approved canonical schema JSON/manifest. No runtime manifest or initializer change before approval.

### ER-03 — Permission/action contract closure

Use binding DEC-008/009/013/014 and existing role/resource/action audits. Complete:
- endpoint-to-canonical-resource/action mapping;
- independent Project assignment and object ownership checks;
- trusted-Administrator-only safeguards;
- Archive/Restore as distinct actions;
- UI/page/report/export parity;
- role/grant migration mapping without invented grants;
- PMO candidate disposition under the binding resource namespace.

Do not create new permission keys or role grants merely because an audit proposes them. Record the exact evidence and approval requirement.

### ER-04 — Migration and acceptance closure

- Complete field-level and typed FK migration mappings.
- Specify the legacy Tasks / canonical Tasks name collision staging approach.
- Define duplicate, orphan, cross-Project, ambiguous and invalid-record exceptions.
- Define row counts, key-set checks, checksums, relationship reconciliation, read-back and rollback.
- Link each initial implementation requirement to existing acceptance IDs; add scenarios only where a real coverage gap exists.
- Keep all tests NOT_STARTED until they are actually executed in an authorized environment.

### ER-05 — First implementation package and controlled delivery

After relevant Gate 2 and Gate 3 criteria are satisfied, prepare the first bounded package. Recommended entry order:
1. canonical schema contract and versioned schema representation;
2. schema registry/initializer/diagnostics parity;
3. typed identity and reference validation foundation;
4. permission resolver and trusted Administrator/Project assignment boundaries;
5. entity writers/readers and derived-output contracts;
6. UI workflows and reporting/integration adapters;
7. migration tooling, TEST rehearsal and end-to-end acceptance.

This order is a delivery sequence, not permission to implement before its prerequisites. The first package must be explicitly scoped and testable. Implement in the authorized development workflow, then validate in TEST before any Production activity.

## 7. Work not to repeat

Do not repeat completed source audits absent contradictory changes, including:
- EVM immutable source-array census;
- Activity predecessor mirror/backfill review;
- typed Schedule_Dependencies endpoint/consumer source review;
- WP03 semantic adjudication of the 25 direct field and two direct relationship candidates;
- disposition of the 189 ambiguous field and 40 ambiguous relationship candidates;
- completed Task/Sub-Task identity/parent and scalar source passes already recorded in sections 27–31 of TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md.

Do not reopen WP-01/WP-02 binding architecture or permission decisions without new contradictory evidence. Do not retain source-era hierarchy names or structures in the target.

## 8. Explicit non-actions in this reset

- No application source code changed.
- No canonical schema JSON was fabricated or approved.
- No spreadsheet, Apps Script project, database or Script Properties were accessed or modified.
- No tests were executed.
- No migration, import, export, deployment or Production operation was performed.
- No finding, dependency, dictionary status, XWP item or acceptance scenario was promoted/closed.
- No branch merge or branch switch occurred.

## 9. Historical exact next action at reset (superseded 2026-12-17)

Build the canonical schema closure matrix from existing artifacts, beginning with the 89 partial and five unclassified dictionary rows and the 385 header-parity-only FIELD crosswalk rows. Do not restart source discovery or repeat completed semantic adjudication. For each unresolved field/relationship, identify the exact missing evidence or approval, the target disposition and the affected acceptance/migration contract. Produce a finite unresolved-decision list. Once that matrix is complete, close the permission/action contract and migration acceptance prerequisites, then publish the canonical schema specification and assess Gates 1–3.


## 10. Current exact next action — 2026-12-17

**Verified authoritative branch:** `modernization/control-baseline`. Branch HEAD before this plan reconciliation: `10f6769eea8d78e85dc6b7ec572f08344cbc990e`. `main` remains non-authoritative at `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`.

### 10.1 Current programme state

The Execution Reset plan remains valid. Continue bounded design closure; do not restart completed source audits or treat Gate 1 as a requirement to eliminate every unrelated implementation finding.

- WP-03: **AUDITING / bounded design closure**.
- Gate 1: **OPEN**; Gates 2–6: **NOT_STARTED**.
- Acceptance register: 90 scenarios, all **NOT_STARTED**.
- Cross-work-package dependencies: 65, all **OPEN**.
- Master Audit: 118; Dependencies: 128.
- Target field dictionary: 249 rows (109 approved logical +140 proposed Document Control); schema closure matrix: 1,402; WP-03 traceability: 1,199 (141 target-field rows /55 target-relationship rows); relationship register: 206.
- PMS-DOC-001/002/003 and DEP-063/123/132 remain OPEN; XWP-065 remains OPEN; TST-DOC-002/003 remain NOT_STARTED.

### 10.2 Latest Document Control design closure

DEC-023/024/025 are binding logical decisions only:
- Every Project has one exact designated Drive folder through required, unique, immutable `Projects.Drive_Folder_ID`.
- A real file qualifies only when its exact, accessible, unambiguous and cycle-free parent-ID chain reaches that folder; nested descendants qualify.
- Drive shortcut and third-party shortcut MIME types are rejected as content; shortcut targets are never followed to satisfy membership.
- Missing/ambiguous folder mapping, inaccessible ancestry, cross-Project membership and unresolved historical mapping fail closed.

The candidate content-integrity gate is SHA-256 over a fixed export representation, recomputed at submission, approval and issue. Repeatability, edit detection, supported formats/size and backup/restore parity remain unproven and require separately authorized isolated TEST. Proposal §§21.15–21.16 specify migration-exception and backup/restore manifest controls. Privacy minimums are recorded in §21.14, but the organization has not identified an authorized privacy/records owner or approved a retention schedule. No retention period is inferred; no automatic pruning is allowed.

TST-DOC-002 now explicitly includes direct-child/nested-descendant ancestry and shortcut MIME rejection. TST-DOC-003 retains recipient privacy, challenge-secret redaction and immutable-history preservation. These remain acceptance requirements, not executed TEST evidence.

### 10.3 Offline regression evidence

The stale field-count and relationship-count assertions were corrected to match the authoritative registers (109 approved logical target fields and 207 closure-matrix relationship records). No assertion or coverage was removed or weakened.

GitHub Actions [run 49997780775](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49997780775) passed **177/177, 0 failed** on `10f6769eea8d78e85dc6b7ec572f08344cbc990e`. It used the standard `ubuntu-latest` runner on this public repository, which GitHub documents as free for public repositories. This is offline Node.js regression only; it is not Apps Script/Sheets integration, isolated TEST acceptance, migration validation or Production readiness.

### 10.4 Next exact action and safety boundary

**Next exact action:** obtain the organization's authorized privacy/records owner and approved retention schedule. This remains a Document Control-specific prerequisite; the immediate cross-work-package continuation is the Audit_Logs.Record_ID/Actor identity crosswalk recorded in NEXT_SESSION_CONTINUATION_PROMPT.md. Until then, preserve append-only event, receipt, audit and migration-exception evidence without automatic pruning. Keep the content digest conditional until repeatability and restore behavior are proven in separately authorized isolated TEST.

The reset plan remains design-first and zero-cost. The approved physical 14-table Core Execution package remains unchanged; the 140 proposed Document Control fields remain proposal-only. No runtime source, physical schema/header package, manifest, live spreadsheet/data, Drive object, migration, email dispatch, TEST, Production or deployment was changed or accessed. Preserve Project → Module → Activity → Task → Sub-Task, historical IDs/data, no guessed mappings, TEST before Production and explicit Production authorization.


## 11. PPCS durable request/audit implementation sequence — 2026-12-17

The logical Request_ID/Actor_User_ID/Project_ID contract is now defined in `ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md` §§9.5–9.7 and the approved Core Execution physical proposal. The next implementation package must be coordinated; do not patch the older idempotency wrapper or one adapter in isolation.

### 11.1 Confirmed implementation starting point
- `CoreExecutionPhysicalPortAdapter.gs` already demonstrates stable actor resolution, immutable identity snapshot, authorization-returned Project scope, target-format request/operation/audit rows, append/read-back request and operation events, evidence chunking, unique audit append, guarded compensation and post-commit reconciliation. Keep these controls and extend the adapter rather than rebuilding them.
- The physical-port adapter remains an injected-port offline prototype; it requires a nonblank idempotency key, creates one Request_ID per adapter call, and creates one operation per request. It is not integrated into the legacy RPC dispatcher.
- `CoreExecutionSheetsAdapter.gs` is an older prototype with source-shaped Actor_ID rows and no request-event append. It must not become a second conflicting target transaction path.
- `Security.gs` still validates the legacy 13-column request ledger, has a separate keyed-only wrapper, trusts pre-validation argument/payload Project scope for Scope_Key, lowercases actor scope/falls back to email, and prunes/reuses expired request rows. These behaviors conflict with the target 15-column contract and no-pruning/no-reuse policy.

### 11.2 Ordered implementation package
1. Align `DatabaseSchemaManifest.gs`, the target schema package, `Security.gs getIdempotencyLedgerSheet_()` and `CoreExecutionPhysicalContract.gs` to the exact approved 15-column API_Request_Ledger headers; keep the legacy 13-column header only as identified migration-source evidence.
2. Establish one trusted request-context reservation path for keyed and unkeyed audited mutations. It must preserve endpoint-specific replay policies, exact stable User_ID/snapshot, server-validated Project_ID, unique Request_ID, and read-back verification before business writes. Remove actor email fallback/lowercasing and expired-row pruning/reuse.
3. Integrate the existing PhysicalPortAdapter request-event writer/read-back pattern across the shared mutation context. A failed or ambiguous request event cannot be followed by a fabricated later transition; preserve reconciliation semantics.
4. Pass the same request context through `CoreExecutionService.gs`, `CoreExecutionPortRepository.gs` and `CoreExecutionPhysicalPortAdapter.gs`. Support multiple operations/attempts under one Request_ID with distinct Operation_ID/sequence/attempt values. Ensure non-Core RPC audit events use the same Request_ID and blank Operation_ID.
5. Reconcile or retire `CoreExecutionSheetsAdapter.gs` so only one target transaction contract remains.
6. Propagate request context to the existing shared audit writers in `Code.gs`, `Governance.gs`, `ChangeSet.gs`, `EVM.gs`, `Database.gs` and `Security.gs` without changing the approved resource/action map or blocked/deferred endpoint dispositions.
7. Extend existing tests: `core_execution_physical_contract.test.js`, `core_execution_physical_port_adapter.test.js`, `core_execution_service.test.js`, `core_execution_service_port_integration.test.js`, `core_execution_sheets_adapter.test.js`, `security_rpc_ingress_contract.test.js`, `security_rpc_target_controls.test.js`, `security_evm_replay.test.js`, `security_governance_replay.test.js` and `core_execution_schema_spec.test.js`. Keep all existing replay, authorization, concurrency, read-back, compensation and reconciliation cases.

### 11.3 Acceptance boundary
Offline Node tests must prove keyed replay/conflict, blank-key distinct intents, request-specific Scope_Key, no expired-row pruning/reuse, exact actor casing/no email fallback, server-validated Project scope, request-event append/read-back, shared Request_ID across multiple operations, distinct Operation_ID attempts, 15-column header parity and preservation of all endpoint-specific replay policies. Existing test IDs remain; no duplicate test IDs are created.

Only after the offline contract passes may the separately authorized isolated TEST environment prove real Apps Script/Sheets locking, concurrency, quotas, physical headers, partial-failure recovery, backup/restore and data-capacity suitability. No live Sheets, TEST/Production mutation, schema initialization, migration or deployment is authorized by this plan. Zero additional operating cost remains binding.


### 11.4 Request status/event state-machine closure remains open

The request state machine and complete bounded event details are now registered in `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json`; the offline validator and tests enforce the exact status set, transitions, replay eligibility and event type schemas, including REQUEST_COMPLETED/REQUEST_FAILED for audited non-mutating exports. Latest GitHub Actions run 50044950322 passed 197/197. This closes schema-level lifecycle design only. Runtime reconciliation/resume, Security dispatcher event integration, expired-row no-prune/no-reuse behavior and the legacy adapter disposition remain open. Do not infer runtime acceptance from the schema test.


### 11.5 RPC lock-boundary and audited-export integration

The active endpoint/lock census is recorded in `ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md` §9.9. The dispatcher cannot simply acquire a new ScriptLock around every endpoint: keyed requests currently acquire the lock in `dispatchIdempotentMutationV2_()`, unkeyed endpoints acquire their own locks, several helpers require an already-held lock, and Change Set/database transfer endpoints use unconditional `waitLock()`. Preserve one lock owner per request and integrate reservation inside the existing endpoint/transaction boundary after under-lock authorization and exact Project validation. Do not introduce nested lock acquisition or move authorization outside the critical section.

The census also confirms `Code.gs apiExportScopedDatasetCsv()` is read-only on business records but writes an Export Audit_Logs event. It therefore needs a durable non-idempotent Request_ID, blank Idempotency_Key, request-specific Scope_Key and a `REQUEST_COMPLETED` event; each canonical resource Export audit row shares the Request_ID and Operation_ID remains blank. Portfolio export is global; scoped export uses validated Project_ID. The new `REQUEST_COMPLETED`/`REQUEST_FAILED` event contracts are now registered in the canonical schema and covered by the 197-test offline suite.

Project creation must preallocate its exact Project_ID under its current lock before request reservation and first row write. Blocked/deferred Escalation, PMO Snapshot, digest dispatch and Document Control endpoints remain excluded even though legacy endpoint names appear in the idempotency allowlist. See audit semantics §9.9 for the complete family-by-family lock and authorization map.


Change Set apply/reconciliation correlation is also closed without a new physical column: the original `REQUEST_RESERVED` Event_Details carries `changeSetId`/`changeRequestId`; reconciliation reservation carries `reconciliationOfRequestId`; and the original request receives `RECONCILIATION_RESOLVED`/`RECONCILIATION_RESUMED` with the reconciliation RPC's separate Request_ID and evidence references. The reconciler must find exactly one original apply request by Change_Set_ID + Change_Request_ID + validated Project_ID + endpoint and verify the ledger row; zero/multiple matches fail closed. `Change_Set_Journal` remains its existing 17-column shape.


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



## CURRENT SESSION CHECKPOINT — trusted operation no-commit reconciliation — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Exact implementation/test HEAD:** `3e6f45a1a248731a57cf3af5b5f38c57a54358e2`.  
**Exact-HEAD offline CI:** [run 50095738505](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50095507408) — workflow job SUCCESS, **272 passed / 0 failed / 0 skipped**. The job ran `node --test tests/*.test.js` against this exact commit.

### Completed
- Added `CORE_EXECUTION_RECONCILIATION_RESUME_CONTRACT.md`, defining evidence-based attempt classification and same-Request_ID resume invariants without new physical tables/columns.
- Extended `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` and its strict validator with an operation-level `RECONCILIATION_RESOLVED` event for trusted `NO_COMMIT_VERIFIED) outcomes. The event binds the exact OPERATION_PREPARED Audit_ID/fingerprint, owner-typed before/after evidence references and observed before-image hash/ABSENT sentinel.
- Extended the existing operation status transition contract to allow trusted, evidence-backed resolution to `ROLLED_BACK` from `PREPARED`, `APPLIED`, `ROLLBACK_FAILED` and `RECONCILIATION_REQUIRED`. COMMITTED can never transition to ROLLED_BACK.
- Added isolated `CoreExecutionOperationReconciler.gs`. It requires an issued original request context, held shared lock, exact request identity/event-chain verification, current endpoint/Project authorization revalidation, a separately resolved Administrator, and explicit trusted authorization. It verifies the operation event chain, audit intent, immutable evidence ownership/hashes, exact current before-image (or create absence), and absence of Audit_Logs rows by both Audit_ID and Operation_ID before resolving no-commit.
- Operation reconciliation event append, projection and flush ambiguity recover only by exact read-back; conflicting or unverified outcomes remain blocked.
- Added nine focused reconciliation tests covering exact no-commit, after-image conflict, existing audit row, self-review, authorization revalidation, actor/context mismatch, append-before/after-persist, projection-before/after-persist and flush ambiguity. Full offline suite passed 272/272.

### Explicit limitations
- This tranche resolves one prior operation attempt to a verified `ROLLED_BACK` state; it does **not yet** append request-level `RECONCILIATION_RESUMED`, rehydrate an issued request context after process restart, allocate the next Operation_ID/Attempt_Number, or execute the new attempt.
- Trusted Administrator resolution, current authorization revalidation and request-event-chain verification are injected ports, not live authentication/authorization or Apps Script/Sheets integration.
- A current exact after-image with no verified audit commit remains blocked; it cannot be converted into a new attempt. A separate finish-existing-attempt/compensation path remains open.
- The canonical logical event contract changed; no physical headers/tables/columns were added. No RPC, CoreExecutionService, Sheets adapter, Apps Script ScriptLock, TEST/DEVELOP/Production, live data, migration or deployment was changed.

### Programme controls
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**; TST-AUD-001 remains **NOT_STARTED**. Offline Node CI is not isolated Apps Script/Sheets TEST acceptance. Zero additional operating cost, five-level hierarchy, historical-data/ID preservation, no guessed mappings, TEST-before-Production and explicit Production authorization remain binding.

### Next exact action
Implement the request-level resume boundary: verify the original request is still `INDETERMINATE` or `RECONCILIATION_REQUIRED`; require all earlier operation sequences to be exact committed and the selected sequence's every prior attempt to be `ROLLED_BACK`; append a deterministic, append-only `RECONCILIATION_RESUMED` event attributed to the trusted Administrator; recover event/projection/flush ambiguity by exact read-back; then issue a coordinator-controlled operation context with the same Request_ID/actor/scope/audit intent, new Operation_ID and `max(Attempt_Number)+1`. Add restart/context rehydration and repeated-resume failure-injection tests. Do not integrate RPC/Sheets or access TEST until gates and separate authorization permit it.

---



## CONTINUATION CHECKPOINT — live branch verification and restart-resume design guard — 2026-12-18

- Live authoritative branch HEAD verified: `154368a2ee173c05350a96da7b17bc4d29dd2ddd`; `main` remains `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`. The branch is present and the prior implementation commit `3e6f45a1a248731a57cf3af5b5f38c57a54358e2` remains in its history.
- Exact implementation commit CI run `50095738505` was independently re-read and is `completed / success`. It ran the 272-test offline Node suite. The prior continuation prompt had a mismatched Actions URL (run ID in text did not match the URL); the canonical run URL is https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50095738505.
- Re-read the required continuation prompt and all required tracking/control documents from the authoritative branch. No source/test changes were made in this verification-only tranche.
- Critical restart-resume design constraint discovered: `API_Request_Ledger` stores only the payload fingerprint, not the original request payload. Therefore process-restart context rehydration cannot recreate or trust the payload from the fingerprint. Any rehydration API must receive the caller's original payload and independently recompute the exact stored fingerprint, or fail closed. It must also reconstruct audit intents only from the exact original `REQUEST_RESERVED` event / REQUEST-owned `EVENT_DETAILS` evidence, verify the full request event chain, and independently revalidate the original actor/scope without replacing the original actor snapshot with the trusted Administrator.
- The current coordinator exposes only in-memory issued-context checks and does not expose a persisted-context rehydration API; the operation reconciler requires such an issued context. The current request finalizer has no `RECONCILIATION_RESUMED` transition. No safe request resume or new attempt issuance is therefore claimed yet.
- No physical headers/tables/columns, application endpoints, Apps Script/Sheets, TEST/DEVELOP/Production, live data, migration or deployment were changed. WP-03 remains AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; TST-AUD-001 NOT_STARTED.
- Next implementation action: define and test a restart-safe coordinator rehydration contract (original payload supplied and fingerprint-verified; exact REQUEST_RESERVED event/evidence reconstruction; current actor/scope authorization revalidation) before implementing request-level `RECONCILIATION_RESUMED`, deterministic event/projection/flush recovery, and attempt-aware operation context issuance. Preserve same Request_ID, original actor snapshot, Audit_ID/fingerprint, old attempt history, and increment Attempt_Number exactly once. Keep RPC/Sheets and TEST access gated.
