## CURRENT SESSION CHECKPOINT — multi-operation request audit intents and shared Canonical Audit Writer — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Verified code/test commit:** `82c4283024746ff99da312ced3ac9f8d025ff49a`.  
**Exact-commit offline CI:** [run 50060716582](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50060716582) — SUCCESS, **233 passed / 0 failed / 0 skipped**.

### Completed this tranche
- Extended `MutationRequestCoordinator.gs` to accept optional ordered `REQUEST_RESERVED.auditIntents` (1–101) under the same durable Request_ID.
- Added strict intent shape validation: unique pre-generated Audit_ID, contiguous sequence, allowlisted resource/action/entity types, paired typed Entity_Key/Entity_ID, exact validated Project_ID, canonical UTC timestamp, bounded reason, valid evidence IDs and lowercase SHA-256 descriptor fingerprint. Unknown fields and tampered descriptors fail before request reservation.
- Bound the ordered audit-intent list into the request payload fingerprint so a keyed retry cannot change its predeclared audit rows while reusing the same idempotency key.
- Persisted intents in REQUEST_RESERVED details. Large details use existing REQUEST-owned EVENT_DETAILS evidence chunks and are reconstructed and verified before returning the immutable context.
- Added `forOperation(requestContext, sequence, operationId)`: each operation context carries the same Request_ID and exact actor/Project snapshot, its contiguous sequence, its predeclared Audit_ID and matching descriptor fingerprint. It also exposes the exact lowercase `auditId` / `descriptorFingerprint` pair for OPERATION_PREPARED details. This derives contexts only; it does not yet append Operation_Journal rows or events.
- Added isolated `CanonicalAuditWriter.gs`: accepts the full injected DEC-019 resource/action/entity allowlists and applicability predicate, builds the exact 14-field Audit_Logs row, supports blank Operation_ID for non-Core events, flushes and exact-read-back verifies the predeclared Audit_ID, detects collisions, and resolves ambiguous append only by exact Audit_ID read-back. It never blind-retries or deletes audit rows.
- Added deterministic tests for ordered multi-operation context propagation, one and 101 intents, cardinality rejection, duplicate IDs, sequence gaps, unknown fields, descriptor tampering, Project scope mismatch, large evidence reconstruction, idempotency fingerprint binding, exact audit row construction, optional Operation_ID, existing-row replay, ambiguous write recovery, collisions and fail-closed validation.
- No physical headers/tables/columns or canonical schema JSON were changed. Existing event-detail JSON/validator contract already defines bounded auditIntents and OPERATION_PREPARED auditId/fingerprint.

### Explicit limitations
Both components remain injected-port/offline prototypes. No RPC endpoint or application writer is wired. `forOperation` does not persist operation rows/events; the shared Canonical Audit Writer is not yet connected to endpoint execution. Request terminal completion, trusted reconciliation/resume and full transaction orchestration remain outstanding. Passing Node tests do not prove Apps Script ScriptLock or Google Sheets consistency.

### Programme controls
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**; TST-AUD-001 remains **NOT_STARTED**. No finding, dependency, acceptance scenario or gate was closed/promoted. No live Apps Script, Sheets, Drive, TEST, Production, migration or deployment resource was accessed or changed. Preserve Project → Module → Activity → Task → Sub-Task, historical IDs/data, no guessed mappings, zero additional operating cost and TEST-before-Production.

### Next exact action
Implement the hierarchy-only Core Execution Operation Writer against the shared immutable request/operation contexts: persist ordered Operation_Journal rows and OPERATION_PREPARED events with the matching predeclared Audit_ID/fingerprint, plus operation evidence and exact read-back/ambiguity safeguards. Then define request terminal completion and trusted reconciliation contracts. Keep RPC wiring and TEST/Production access gated separately.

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

# Core Project Execution — Audit and Evidence Physical Addendum

**Status:** APPROVED PHYSICAL DESIGN EXTENSION (DEC-018) — NO INITIALIZATION AUTHORIZED  
**Date:** 2026-12-16  
**Parent baseline:** `CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md` (user-approved for implementation planning on 2026-12-16)  
**Scope:** Close the missing target audit contract and correct evidence ownership so the approved request/operation design is internally implementable.

## 1. Approval boundary

**Approval recorded:** User approved this addendum on 2026-12-16 as an extension of DEC-017. The combined Core Project Execution planning design contains 14 physical tables: the original 13-table baseline plus canonical `Audit_Logs`. The evidence-chunk amendment changes the existing evidence table's ownership contract; it does not add another table. DEC-018 is recorded in `DECISION_LOG.md`. This is design approval only; all implementation, environment, migration and deployment exclusions below remain in force.

The parent 13-table physical design is approved as the planning baseline. This addendum does not authorize spreadsheet/header creation, manifest changes, runtime integration, live storage access, migration, TEST/DEVELOP/Production mutation or deployment.

The parent proposal explicitly left target `Audit_Logs` headers and historical key verification open. It also permits oversized request responses to use durable evidence references, while the original evidence-chunk table only attaches evidence to an operation. The amendments below resolve those design gaps for review. The 28-resource × nine-action applicability matrix and the 14-row PMO endpoint disposition were subsequently approved as binding target authorization design under DEC-019. That approval does not seed grants or authorize runtime changes.

## 2. Proposed canonical Audit_Logs contract

Proposed canonical target tab: `Audit_Logs`.

Exact ordered headers:

`Audit_ID, Occurred_At, Actor_User_ID, Actor_Identity_Snapshot, Resource_Key, Entity_Key, Entity_ID, Project_ID, Action_Key, Before_Image_Evidence_ID, After_Image_Evidence_ID, Reason, Request_ID, Operation_ID`

### Identity and immutability
- `Audit_ID` is the immutable primary key. New records use opaque UUIDv4 text generated server-side; check collision against the complete existing key column while holding the shared ScriptLock before append.
- Historical source IDs are preserved unchanged only after a complete duplicate/blank-ID preflight. Do not regenerate a historical ID to hide a duplicate. Duplicate or blank historical keys are migration exceptions and must remain traceable in source evidence.
- The current source AUD-prefixed sequence generator is not carried forward as the target generator. Its collision check protects generated candidates at write time but does not prove historical uniqueness or provide a native unique constraint.
- Audit rows are append-only. No update, overwrite, physical delete or automatic retention pruning is permitted in the first slice.
- Enforce unique `Audit_ID` and, when nonblank, unique `Operation_ID` in the repository/service layer under the shared ScriptLock. The latter prevents duplicate audit append for one committed operation.

### Actor and event attribution
- `Actor_User_ID` is the authenticated stable user identity for user-initiated Core Execution mutations. `Actor_Identity_Snapshot` is the immutable event-time display/identity snapshot. Neither is inferred from email.
- For a genuinely system-generated event with no authenticated user, `Actor_User_ID` may be blank only when the snapshot explicitly identifies the trusted system component and the event type is system-generated. This exception must not be used for user requests.
- `Resource_Key` is a canonical resource key only; `Entity_Key` is one of the canonical entity types in the approved DEC-018 allowlist below; `Entity_ID` is interpreted only with its entity type.
- `Action_Key` is the canonical action token. No source-era resource label is permitted as a target resource key.
- `Project_ID` is populated only when known from validated request/entity scope. It remains blank for genuinely global events or historical events whose Project scope cannot be proven; never infer it from an untyped Record_ID.
- `Reason` is mandatory and nonblank for user-initiated mutations. System events require a bounded machine-readable reason.
- `Request_ID` and `Operation_ID` are references to their respective canonical records. For a Core Execution operation, `Operation_ID` is required and unique in Audit_Logs; the operation journal's `Audit_ID` becomes a typed FK to this table after read-back verification.
- Before/after evidence IDs are nullable only when the operation has no corresponding before/after image (for example, create has no before image). If present, each must resolve to complete, hash-verified evidence chunks.

### Migration treatment of existing audit history
- The existing ten-column source table is migration evidence, not the target schema.
- Source actor labels are preserved as `Actor_Identity_Snapshot`; resolve `Actor_User_ID` only when an exact stable identity mapping is proven. Otherwise leave it blank for historical rows and record the exception; do not join by email or username.
- Source resource labels and contextual record identifiers are not blindly copied into canonical `Resource_Key`, `Entity_Key` or `Entity_ID`. Map only with a reviewed, unambiguous rule; preserve unresolved raw values in migration evidence and exceptions, not as target naming conventions.
- Preserve historical `Audit_ID` values if unique and valid. A full historical uniqueness scan and target-key collision preflight are mandatory before any migration.
- Historical rows without trustworthy Project, user or entity references remain historical evidence with nullable target references and explicit migration classification. No silent enrichment.

  ### 2.1 DEC-018 addendum — Document Control entity-key scope — approved 2026-12-17

  `Audit_Logs.Entity_Key` may additionally identify these proposed canonical Document Control logical entities, with `Entity_ID` mapped to the exact immutable key shown:

  | Entity_Key | Entity_ID field |
  |---|---|
  | `Document_Revisions` | `Document_Revision_ID` |
  | `Document_Revision_Review_Attempts` | `Review_Attempt_ID` |
  | `Document_Revision_Events` | `Revision_Event_ID` |
  | `Document_Transmittals` | `Transmittal_ID` |
  | `Document_Transmittal_Events` | `Transmittal_Event_ID` |
  | `External_Recipients` | `External_Recipient_ID` |
  | `Transmittal_Recipient_Assignments` | `Recipient_Assignment_ID` |
  | `Transmittal_Recipient_Assignment_Events` | `Assignment_Event_ID` |
  | `Transmittal_Receipts` | `Transmittal_Receipt_ID` |
  | `Transmittal_Recipient_Verification_Attempts` | `Verification_Attempt_ID` |

  These ten values extend only the shared Audit_Logs typed-entity discriminator. `Core_Execution_Operation_Journal.Entity_Key` remains restricted to `Projects`, `Modules`, `Activities`, `Tasks` and `Sub_Tasks`. Document Control records correlate to RPC requests through `Request_ID` → `API_Request_Ledger.Request_ID`; their domain schemas contain no `Operation_ID`. `Audit_Logs.Operation_ID` remains blank for these non-Core Execution events, while its existing Core Execution FK and conditional uniqueness rule remain unchanged. `Audit_Logs.Entity_Key` + `Entity_ID` identifies the exact Document Control aggregate/event row; shared audit and domain-event records remain distinct.

  This is a design-only addendum. The ten Document Control entities remain proposed logical target entities; this approval does not approve their physical sheet headers, runtime manifest, data migration or source implementation. No Document Control audit row may be written until its entity contract and corresponding implementation gates are approved.

### Non-resource event classification under DEC-018

The approved Audit_Logs fields support explicitly classified non-resource/global events without adding a Resource_Key or extending the nine Action_Key values. Resource_Key is populated only for resource events. For a non-resource event, Resource_Key, Entity_Key, Entity_ID and Project_ID are blank unless exact validated scope exists; Action_Key remains one of the approved nine actions and Reason is a bounded machine-readable event code.

| Source event | Resource_Key | Action_Key | Reason |
|---|---|---|---|
| Password login | blank | `create` | `AUTHENTICATION_LOGIN_PASSWORD` |
| Google OAuth login | blank | `create` | `AUTHENTICATION_LOGIN_GOOGLE_OAUTH` |
| Database Start Fresh | blank | `delete` | `DATABASE_START_FRESH` |
| Database import | `Excel_Import_Export` | `import` | `DATABASE_IMPORT` |
| Database backup export | `Excel_Import_Export` | `export` | `DATABASE_EXPORT` |
| Database template export | `Excel_Import_Export` | `export` | `DATABASE_TEMPLATE_EXPORT` |
| Digest trigger disable (trusted Administrator only; enabling remains blocked by DEC-019) | blank | `edit` | `PMO_DIGEST_TRIGGER_DISABLED` |

For authentication events, Auth_Sessions remains the session record; Session_ID is not forced into Audit_Logs.Entity_Key/Entity_ID because Auth_Sessions is outside the approved entity allowlist. Database import/export operations are trusted-Administrator operations and align with the existing Administrator-only Excel_Import_Export import/export applicability. Database Start Fresh is a global non-resource delete event. Actor_User_ID is the exact authenticated User_ID when available, with immutable Actor_Identity_Snapshot. No Authentication, Database or SYSTEM Resource_Key is created, and no new Action_Key is introduced. This is a logical application of the approved fields only; historical migration remains evidence-gated.

## 3. Evidence chunk ownership amendment

Replace the original operation-only evidence-chunk header contract with this general evidence-owner contract:

`Evidence_ID, Owner_Type, Owner_ID, Payload_Kind, Chunk_Index, Chunk_Count, Payload_Chunk, Chunk_SHA256, Full_SHA256, Created_At`

Controlled values:
- `Owner_Type`: `OPERATION` or `REQUEST`.
- `Payload_Kind`: `BEFORE_IMAGE`, `AFTER_IMAGE`, `RESPONSE_JSON`, `FAILURE_DETAILS`, `COMPENSATION_DETAILS` or `EVENT_DETAILS`.
- `Owner_ID`: `Operation_ID` when Owner_Type is OPERATION; `Request_ID` when Owner_Type is REQUEST.
- Unique key: (`Evidence_ID`, `Chunk_Index`). All chunks for one Evidence_ID share Owner_Type, Owner_ID, Payload_Kind, Chunk_Count and Full_SHA256. Chunks are contiguous from 1 through Chunk_Count.
- Each chunk hash and reconstructed full-payload hash must verify before the owning operation/request reaches its terminal state.
- The 40,000-character inline ceiling remains a conservative application threshold. Chunk size must be selected and tested below the actual platform limit; do not assume that 40,000 characters is a guaranteed safe write size for every Unicode payload.

Add `Response_Evidence_ID` to the end of the proposed `API_Request_Ledger` ordered headers:

`Request_ID, Scope_Key, Endpoint, Idempotency_Key, Payload_Fingerprint, Status, Response_JSON, Created_At, Updated_At, Expires_At, Failure_Message, Project_ID, Actor_User_ID, Actor_Identity_Snapshot, Response_Evidence_ID`

Rules:
- Keep `Response_JSON` inline only when within the configured bound. Otherwise store the complete response as REQUEST / RESPONSE_JSON chunks and set `Response_Evidence_ID`; never truncate.
- Exactly one of a complete inline Response_JSON or a valid Response_Evidence_ID is required for a completed request, subject to a separately defined empty-response representation.
- The evidence owner must reference an existing request or operation. Orphan evidence blocks terminal commit and is reported by the consistency diagnostic.
- Request and operation evidence is immutable and follows the no-pruning policy.

## 4. Required acceptance coverage before implementation

Extend existing test evidence (do not invent duplicate test IDs) to include:
- Duplicate historical Audit_ID preflight and preservation of valid source IDs.
- Collision check for newly generated UUIDv4 IDs under ScriptLock.
- Duplicate Operation_ID audit prevention and exact Operation Journal Audit_ID FK read-back.
- Actor_User_ID plus immutable identity snapshot; historical unresolved actor exception handling.
- No inference of Project_ID or canonical resource/entity identity from source Record_ID/Module_Name.
- Inline versus chunked request response, Unicode chunk boundaries, chunk ordering, per-chunk/full hash validation, missing/duplicate/orphan chunk rejection and failure recovery.
- Audit append failure after business write, ambiguous append result, compensation and reconciliation without duplicate audit rows.

The linked registered scenarios remain NOT_STARTED until actually executed against an isolated Apps Script/Sheets environment. Synthetic V8 tests alone do not satisfy this evidence.

## 5. Remaining implementation and migration prerequisites

The following design approvals are now closed: DEC-018 approved this Audit_Logs and generalized evidence-owner extension; DEC-019 approved the 28-resource × nine-action applicability matrix and the 14-row PMO endpoint disposition. They are binding design baselines only.

The remaining prerequisites are:
1. Complete a read-only historical `Audit_ID` blank/duplicate and target-collision preflight before any audit-history migration. Preserve valid IDs; quarantine unresolved rows without regeneration.
2. Complete source-to-target field/FK and actor/resource/entity mapping. Historical actor labels, source resource labels and untyped record IDs must not be used to infer target identity or scope.
3. Reconcile Assignment_ID-specific permission grants from independently identified source snapshots. DEC-019 defines target applicability, not a source-row-to-assignment grant map; no role fan-out is permitted.
4. Implement the concrete Apps Script/Sheets port only after offline contract exit criteria and separate authorization to provision a disposable environment. Verify shared-lock behavior, exact read-back, partial-failure recovery, concurrency, quota/capacity and backup/restore.
5. Execute linked acceptance scenarios in the authorized isolated test environment. Synthetic Node tests remain supplemental and do not close registered acceptance scenarios or platform suitability.

No schema initialization, runtime manifest change, live storage access, environment mutation, migration or deployment is authorized by this design approval.


### DEC-019-aligned audit attribution clarifications — 2026-12-17

- **Digest trigger configuration:** DEC-019 makes this a trusted-Administrator-only system safeguard, not a Project Assignment resource. The current source rejects enabling and permits only disabling. The target audit event is therefore a global non-resource event: blank `Resource_Key`, `Entity_Key`, `Entity_ID` and `Project_ID`; `Action_Key=edit`; `Reason=PMO_DIGEST_TRIGGER_DISABLED`; exact authenticated Administrator `Actor_User_ID` plus immutable identity snapshot. The legacy `Record_ID` value (Project_ID or `PORTFOLIO`) is contextual only and must not be promoted to entity or Project scope. The target writer must retain a verified before/after configuration image; the current source passes no before-image, so that is an implementation gap to close.
- **Composite Schedule CSV export:** the existing schedule export contains Modules, Activities, Tasks, Sub-Tasks, Schedule_Dependencies, Project_Schedule (baseline/calendar), Milestones and Deliverables. Under DEC-014/019, preflight the exact Export grant for every included canonical resource atomically. Attribute the completed export to each included canonical resource with one `Action_Key=export` audit event per resource, all correlated to the same `Request_ID` and validated `Project_ID`; leave `Entity_Key`/`Entity_ID` blank because this is a Project-scoped aggregate export, not one entity mutation. No `WBS_Schedule` resource alias is retained.
- **Deferred/blocked writers:** Escalations, PMO Snapshot capture, manual PMO digest dispatch and Client Presentation generation/publication remain excluded from target audit writes while their DEC-019 dispositions block/defer those operations. Client Presentation metadata reads use the approved underlying source View grants and do not create a separate resource. Do not map Escalations to `Action_Register`, create PMO/Client Presentation resource keys, or add a `dispatch` action.

These clarifications apply existing DEC-014, DEC-018 and DEC-019 contracts; they add no resource key or action and do not authorize runtime changes, live data access, TEST/Production mutation or deployment.


## 6. Request foreign-key and audit correlation contract — 2026-12-17

For every user-initiated RPC action that writes Audit_Logs—including resource mutations, cross-domain mutations and aggregate exports—`Request_ID` must reference the exact durable `API_Request_Ledger.Request_ID` created and read-back verified before the first business-data write or audit append. Authentication/session and trusted system events outside mutation/export requests remain governed by their approved non-resource event classification. The request identity is created once and propagated unchanged. The `apiDispatchV2` response-correlation ID is not persisted and is never a valid FK.

- Core Execution audit rows require both the durable Request_ID and the exact committed `Operation_ID`; the operation journal must reference the same Request_ID and its Audit_ID must be read-back verified against the append-only Audit_Logs row.
- Other approved RPC-originated domain events (including Change Set and any separately gated Document Control implementation) carry the durable Request_ID and leave Operation_ID blank unless their own approved contract explicitly creates a Core Execution operation reference.
- Composite exports, progress-review secondary mutations and other multi-event requests share one Request_ID. An audited export completes through a request-level completion event (no Operation_ID) and each included canonical resource receives its own correlated export Audit_Logs event. Each Core Execution operation retains its own Operation_ID; aggregate non-Core Execution events do not synthesize one.
- Idempotent calls use a nonblank Idempotency_Key and deterministic Scope_Key. Non-idempotent calls use a blank Idempotency_Key, a new Request_ID for every intent and a unique request-specific Scope_Key; they are not eligible for automatic replay. The existing physical columns are sufficient.
- Request rows and their event/evidence history are not automatically pruned or reused. Expiration affects replay eligibility only. This is necessary because Audit_Logs, operation journal, request events and evidence may retain Request_ID references indefinitely under the approved no-pruning policy.
- Authentication/session and trusted system events that are not mutation requests may leave Request_ID blank under their separately approved non-resource event classification.

The exact stable Actor_User_ID, immutable Actor_Identity_Snapshot and validated Project_ID are copied from the same server-established request context to the ledger, operation, evidence and audit records. For Project creation, allocate/validate the new Project_ID before request reservation. No identity, scope or request reference is inferred from email, Scope_Key, Record_ID or an ephemeral dispatcher token.

This closes the logical FK/correlation semantics within DEC-018's approved headers. It does not authorize runtime changes, physical initialization, live data access, migration, TEST/Production mutation or deployment.

## Durable request context and non-idempotent Request_ID policy — 2026-12-17

The existing API_Request_Ledger is the single durable request-context owner. No new table or field is required.

1. **Actor identity.** At the authenticated boundary, persist Actor_User_ID=ctx.user.userId as the exact Users.User_ID. Persist a separate immutable Actor_Identity_Snapshot containing event-time email and display name. A trusted system event uses an explicit system actor code/component snapshot and has no User FK. Never fall back from a missing User_ID to email.
2. **Project scope.** Resolve and validate Project_ID once after authorization. Propagate the same exact value to the request ledger, Core Execution operation journal, evidence ownership context and all linked Audit_Logs rows. Leave it blank only for an explicitly allowlisted global operation; never infer it from Record_ID. For Project creation, allocate and validate the immutable Project_ID before reserving the request and persist it in the ledger row.
3. **Durable Request_ID.** Reserve and read-back verify API_Request_Ledger.Request_ID before the first business-data write. Every user-initiated target mutation and every audited multi-event request uses this durable ID. Audit_Logs.Request_ID is populated only from that exact ledger row; the ephemeral apiDispatchV2 response token is never a FK.
4. **Idempotent requests.** For an endpoint configured for idempotency, require a nonblank caller-supplied Idempotency_Key. Compute deterministic Scope_Key from exact Actor_User_ID, canonical endpoint, validated Project_ID and normalized key. A replay recomputes the digest from persisted fields, compares it with the stored Scope_Key and revalidates current authorization. Same payload may replay only a verified COMPLETED response; changed payload conflicts; IN_PROGRESS/INDETERMINATE is blocked. Expired keys are not reused.
5. **Non-idempotent requests.** Keep Idempotency_Key blank. Generate a new Request_ID for each invocation and compute a unique request-specific Scope_Key that includes that newly generated Request_ID. Do not automatically replay or deduplicate a non-idempotent request. Payload_Fingerprint is retained for both request classes. The same payload submitted twice as two non-idempotent intents therefore produces two distinct Request_IDs and Scope_Keys.
6. **Scope_Key integrity and retention.** Scope_Key is a SHA-256 digest, never a foreign key or identity. Recompute it from the appropriate request-class inputs and fail closed on mismatch. Request rows and referenced event/evidence history are never automatically pruned or reused; Expires_At controls replay eligibility only.
7. **Operation_ID.** Populate only from the exact committed Core_Execution_Operation_Journal.Operation_ID; never synthesize it from Request_ID, Change_Set_ID or Record_ID. Change Set and other non-Core events leave Operation_ID blank.
8. **Change Set actor provenance.** Change Set Audit_Logs events carry the request context's stable Actor_User_ID, immutable snapshot, Request_ID and validated Project_ID. Preserve Change_Set_Journal.Actor_ID as an event-time email snapshot only; do not join email to Users, add a new actor field, or create the unapproved Change_Set_Attempts child. Preserve Change_Set_ID in the bounded reason/evidence payload, not as an unsupported Entity_Key.
9. **Historical exceptions.** Historical rows with email-only actors or no durable Request_ID/Operation_ID/validated Project_ID remain unchanged and unlinked. Do not synthesize identifiers or backfill guessed relationships.

**Acceptance evidence required before closing WP-03:** same-key idempotent replay; mismatched-scope/payload rejection; blank-key non-idempotent invocation with a unique Request_ID and request-specific Scope_Key including Request_ID; Scope_Key recomputation/tamper rejection; exact Actor_User_ID and immutable snapshot; Project_ID propagation and Project preallocation; Audit_Logs Request_ID FK read-back; Operation_ID Core Execution-only enforcement; Change Set actor/request correlation; no pruning/reuse; and unchanged historical exceptions. These are design acceptance scenarios, not claims of completed runtime tests.

### Shared audit-writer integration boundary — 2026-12-17

The current `CoreExecutionPhysicalContract.gs` audit builder is a hierarchy-operation builder, not the global PPCS Audit_Logs writer. It requires Resource_Key=Entity_Key, a nonblank typed hierarchy Entity_ID, nonblank Reason/Request_ID/Operation_ID, and only the five Core Execution Entity_Key values/four lifecycle Action_Key values. The approved global audit contract must additionally represent all 28 resources/nine actions, blank Resource/Entity scope for approved global events, aggregate exports with blank Entity fields, optional Operation_ID for non-Core-Execution events, and the approved Resource_Key/Entity_Key distinctions (including Project_Schedule events against Activities).

Keep the responsibilities separate:
1. The shared Mutation Request Coordinator owns the one lock, stable actor/request context, endpoint preflight, durable API_Request_Ledger reservation and request events.
2. The Core Execution Operation Writer consumes that context for hierarchy-only operations, evidence, operation events, before/after verification and guarded compensation; it does not create another request or acquire another lock.
3. The Canonical Audit Writer serves every approved event family and accepts optional Operation_ID. Core Execution rows must link the exact committed Operation_ID; Change Set, Governance, EVM, exports and global safeguard events carry the same durable Request_ID but leave Operation_ID blank unless a separately approved operation record exists.

For non-Core-Execution events, define exact ambiguous-append recovery using the existing request/operation event details and pre-generated Audit_ID; do not blind-retry, add unapproved columns/tables, or delete audit rows. Legacy `writeAuditLog_()` and destructive audit rollback helpers cannot be carried forward unchanged. Historical source Audit_Logs rows remain byte-for-byte preserved. See `ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md` §9.10 for the component-by-component source review and acceptance requirements.


### Non-Core-Execution audit append recovery — 2026-12-17

For event families with blank Operation_ID, the shared writer must not use Operation_ID as its sole idempotency key. Recommended design: precompute the request's ordered non-Core-Execution audit intents, generate collision-checked Audit_IDs under the shared lock, and persist the Audit_ID/ordinal/canonical descriptor fingerprint in the initial API_Request_Events REQUEST_RESERVED Event_Details. Extend only the bounded JSON detail allowlist/validator and use existing REQUEST-owned EVENT_DETAILS evidence chunking for large lists; do not add a physical column or table. Append each row using its predeclared Audit_ID and exact-read-back all fields. On write-then-throw, exact lookup by that Audit_ID decides; conflict or uncertain lookup enters reconciliation, never a blind second append. Core Execution continues to enforce Operation_ID uniqueness and must persist its intended Audit_ID in the existing operation record/event before append, subject to schema-validator acceptance. This is a recommended contract pending schema/test validation, not runtime authorization. Full design and acceptance requirements: `ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md` §9.11.


**Schema-validator boundary:** current `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` and `tests/core_execution_schema_spec_validator.js` allow only `REQUEST_RESERVED.endpoint` and `OPERATION_PREPARED.entityKey`; neither accepts the proposed audit-intent IDs. This no-new-column approach therefore needs an explicit bounded Event_Details contract amendment and validator/tests before implementation. No schema JSON or validator was changed here.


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

