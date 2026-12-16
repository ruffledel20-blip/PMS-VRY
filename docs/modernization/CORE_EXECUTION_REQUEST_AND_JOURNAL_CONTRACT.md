# Core Execution — Request Idempotency and Transaction Journal Contract

**Status:** TARGET CONTRACT PROPOSAL / SOURCE-VERIFIED MAPPING — NO PHYSICAL SCHEMA APPROVAL  
**Date:** 2026-12-16  
**Binding authority:** DEC-012; DEC-003; DEC-005; DEC-006; DEC-008/009/013/014/015.

## 1. Decision: preserve three distinct responsibilities

The existing mechanisms are not interchangeable and must not be collapsed into one overloaded ledger.

| Mechanism | Existing/source-backed responsibility | Target treatment for the Core Execution slice |
|---|---|---|
| API Request Ledger | One RPC request's idempotency reservation, replay response and uncertain outcome. Scope is actor + endpoint + Project scope + client key. | Retain as the endpoint/request idempotency boundary. Do not create a second request ledger. Preserve scope-key and payload-fingerprint semantics, completed replay, mismatch rejection, and blocking of IN_PROGRESS/INDETERMINATE/RESET_INVALIDATED requests. |
| Change Set Journal | One approved Change Request transaction spanning one or more supported business records, with Prepared before-images, commit/rollback state and Administrator reconciliation. | Retain only for approved Change Set workflows. It is not the generic CRUD journal for Project/Module/Activity/Task/Sub-Task service operations. Keep Project + approved Change Request ownership and existing approval/baseline controls. |
| Core Execution operation evidence | Crash-recoverable before/after evidence for a single canonical hierarchy mutation executed through the new repository boundary. No current exact equivalent exists in the two existing ledgers. | A separate logical operation-journal contract is required if the Sheets adapter is to guarantee recovery after process interruption. This is a proposed schema candidate only; physical table name, fields and lifecycle are OPEN under DEC-003. Do not repurpose Change_Set_Journal or overload API_Request_Ledger fields. |

## 2. API Request Ledger — verified source contract

Current manifest/source columns, in order:

`Request_ID, Scope_Key, Endpoint, Actor_ID, Project_ID, Idempotency_Key, Payload_Fingerprint, Status, Response_JSON, Created_At, Updated_At, Expires_At, Failure_Message`.

Source behavior verified in `Security.gs`:
- Idempotency key is 16–128 characters from the source safe-character allowlist.
- `Scope_Key` is SHA-256 over authenticated actor key, endpoint, Project scope and key. `Idempotency_Key` alone is not globally unique.
- Payload fingerprint is SHA-256 over canonicalized arguments with sorted object keys.
- Reservation is written as `IN_PROGRESS` before endpoint dispatch and verified by read-back.
- Matching, unexpired `COMPLETED` request replays its stored response. Same key/different payload rejects.
- `IN_PROGRESS`, `INDETERMINATE` and `RESET_INVALIDATED` block automatic replay. An uncertain execution outcome is not blindly retried.
- A response exceeding the configured replay limit becomes `INDETERMINATE`.
- The source currently retains completed replay for 90 days, prunes up to 20 expired `COMPLETED`/`RESET_INVALIDATED` rows per request, and may reuse an expired matching row. These retention/overwrite semantics are current-source behavior, not a target immutable-history approval.
- `Actor_ID` may be User_ID or normalized email fallback; it is a polymorphic actor key. `Project_ID` is operation scope, not authorization. The target actor contract should separately capture stable User_ID and immutable identity snapshot when schema decisions are approved.

Source locators: `Security.gs:1994–2005` (exact 13-column header check), `2063–2266` (reservation, replay, dispatch, completion and indeterminate recovery), `2268 onward` (RPC dispatcher); `DatabaseSchemaManifest.gs:749–` (manifest headers); `CHANGE_SET_AND_ACTOR_PROVENANCE_AUDIT.md` sections 4 and 9.

## 3. Change Set Journal — verified source contract

Current manifest/source columns, in order:

`Change_Set_ID, Project_ID, Change_Request_ID, Actor_ID, Status, Operations_JSON, Request_Fingerprint, Failure_Message, Rollback_Errors_JSON, Created_At, Updated_At, Before_Images_Hash, Reconciliation_Outcome, Reconciliation_Evidence_Hash, Reconciliation_Previous_Status, Reconciled_By, Reconciled_At`.

Source behavior verified in `ChangeSet.gs`:
- It is Project-owned and bound to one approved same-Project Change Request; at most one Change Set transaction per Change Request.
- `Prepared` journal with operations and before-images is written before business writes under ScriptLock.
- Each business write is read back; compensation is reverse-order and checks transaction ownership/expected after-image before restore/delete.
- Final journal transitions are read back. Incomplete rollback becomes `Rollback_Failed`.
- Trusted Administrator reconciliation independently verifies business after-images/before-images and audit evidence; it does not perform business mutations.
- A retry after `Rolled_Back` reuses and overwrites the same journal row, replacing prior attempt payload/failure evidence. Earlier detailed attempt history is therefore not immutable; PMS-SCH-030 / DEP-070 remain OPEN.
- Reconciliation evidence note is hashed but raw note/durable evidence reference is discarded; PMS-GOV-008 / DEP-069 remain OPEN.
- `Actor_ID` and `Reconciled_By` are normalized email snapshots, not Users.User_ID foreign keys.

Source locators: `ChangeSet.gs:431–449` (17-column assertion), `createAppsScriptChangeSetAdapter_` and its `withLock/getTransaction/writeJournal` methods, `executeApprovedChangeSetAppsScript_` (Prepared/apply/compensation), `apiReconcileChangeSetJournal`; `CHANGE_SET_JOURNAL_AUDIT.md` sections 1–6.

## 4. Core Execution request-to-operation correlation

For the new hierarchy service:
1. The RPC/API boundary creates or receives the request correlation ID and idempotency key. The API Request Ledger is the only request reservation/replay ledger.
2. The server-resolved actor and canonical operation are passed to the repository. The repository must not trust caller-provided actor identity.
3. A separate operation journal records the physical entity mutation's before-image, intended after-image, expected version, write/read-back/compensation state and link to the API `Request_ID`.
4. The audit event links to the request and operation journal IDs, typed entity identity, Project scope, actor identity and outcome.
5. The API Request Ledger becomes `COMPLETED` only after entity after-image, audit evidence and operation-journal committed state have been verified.
6. If execution becomes uncertain, keep the request non-replayable and preserve the operation journal for Administrator reconciliation. Do not manufacture a successful response or automatically rerun the mutation.

The correlation key is not the same as the entity ID, Project Assignment ID or Change_Set_ID. The Change Set Journal remains reserved for approved Change Request transactions; it may itself be invoked through a future idempotent RPC wrapper only after endpoint semantics and nested lock behavior are explicitly designed.

## 5. Proposed operation-journal logical record (not an approved physical schema)

| Logical attribute | Purpose | Status |
|---|---|---|
| Operation_ID | Immutable identity for one physical mutation attempt | Proposed |
| Request_ID | Typed link to API Request Ledger reservation | Required relationship |
| Entity_Key + Entity_ID | Canonical typed entity identity | Required |
| Project_ID | Explicit Project scope | Required for non-Project entities; Project create scope rules OPEN |
| Action_Key | create/edit/archive/restore | Required canonical operation |
| Actor_User_ID + Actor_Identity_Snapshot | Stable actor identity and event-time email/username identity snapshot | Proposed; align with actor audit contract |
| Expected_Record_Version | Optimistic concurrency precondition | Proposed; physical version contract OPEN |
| Before_Image + After_Image | Exact recovery and postcondition evidence | Required evidence; encoding/storage OPEN |
| Before_Image_Hash + After_Image_Hash | Integrity attestation | Proposed |
| Status | PREPARED / APPLIED / COMMITTED / ROLLED_BACK / ROLLBACK_FAILED / RECONCILIATION_REQUIRED | Proposed operation-specific state machine; not business workflow Status |
| Failure_Details + Compensation_Details | Durable failure and recovery outcome | Proposed |
| Created_At + Updated_At | Attempt event timestamps | Proposed |

A stable parent plus immutable attempt records may be preferable if retries/history must be preserved. Exact physical decomposition, retention, evidence-note persistence and relationship to Audit_Logs remain OPEN. Do not add a sheet/header/manifest entry until schema closure and approval.

## 6. Locking, writes and recovery sequence

A Sheets adapter must:
1. Acquire one script-level mutation lock; fail on timeout.
2. Re-resolve actor, Assignment_ID, explicit grant and Project lifecycle after acquiring the lock.
3. Re-read the target row, all relevant hierarchy ancestors/children and version; validate typed IDs and Project ancestry.
4. Verify API request reservation/fingerprint and operation-journal uniqueness.
5. Persist and read back PREPARED before-image/after-image evidence before changing the entity row.
6. Apply one deterministic entity write with compare-before-write semantics; row number is a locator only.
7. Re-read the row and verify exact after-image, including immutable identity/parent/scope and incremented version.
8. Append and verify audit evidence.
9. Mark operation COMMITTED and verify; then complete the API request response and verify.
10. On failure, re-read. Compensate only if current values exactly equal the attempted after-image. Restore the captured before-image (or remove a newly created row) and verify exact restoration. If current differs, refuse destructive compensation and require Administrator reconciliation.
11. Preserve ROLLBACK_FAILED / RECONCILIATION_REQUIRED evidence and keep the API request non-replayable when outcome is uncertain.
12. Release lock in finally. A script lock does not protect against direct spreadsheet edits or other writers that ignore the same lock; compare-and-set and read-back remain mandatory.

No generic operation-journal sheet exists in the approved schema today. The adapter can be prototyped only against an injected fake port. The fake port must not bind a spreadsheet, use SpreadsheetApp, create headers or access live data.

## 7. Existing gaps that remain explicit

- DEP-115: API Request Ledger IN_PROGRESS/INDETERMINATE recovery has no trusted-Administrator reconciliation API/UI; do not blindly clear or replay.
- DEP-070 / PMS-SCH-030: Change Set retry overwrites prior attempt detail; immutable attempt history remains open.
- DEP-069 / PMS-GOV-008: reconciliation evidence content is discarded; only hash persists.
- DEC-003: target physical schema and any new operation journal require schema closure before runtime header changes.
- DEC-006 / DEC-015: synthetic tests do not replace TEST validation before Production.
- Current `apiApplyApprovedChangeSet` is not in `PMS_IDEMPOTENT_MUTATION_ENDPOINTS_`; it has its own Change Set transaction journal. Do not assume it is protected by the API Request Ledger today.

## 8. Acceptance criteria for the fake-port prototype

- no global Apps Script services or live spreadsheet access;
- lock is acquired/released on success and every failure path;
- actor/assignment/grant and Project state are revalidated under lock;
- duplicate/missing request or operation identity fails closed;
- matching completed request replays without a second write/audit;
- same key/different fingerprint rejects;
- IN_PROGRESS/INDETERMINATE/RESET_INVALIDATED never auto-replays;
- PREPARED exists before entity write;
- stale version and changed before-image block write;
- exact after-image is verified before commit;
- compensation only occurs when exact after-image still exists;
- concurrent external change prevents destructive compensation;
- rollback failure is retained and request stays non-replayable;
- all synthetic evidence remains isolated from Production and registered acceptance statuses.


## 9. Injected-port implementation evidence

The current pure prototype now has:
- `CoreExecutionSheetsAdapter.gs`: mutation coordinator implementing request reservation/replay, PREPARED operation evidence, locked reauthorization, full-hierarchy validation, compare-and-set entity write, after-image verification, audit read-back, guarded compensation and INDETERMINATE recovery blocking.
- `CoreExecutionPortRepository.gs`: repository-interface wrapper exposing get/listByProject/create/update/archive/restore over the injected coordinator.
- `CoreExecutionService.gs`: can be composed with the port repository; server-side actor/assignment/grant authorization occurs before the repository call, and the coordinator repeats authorization under the mutation lock.
- `tests/core_execution_service_port_integration.test.js`: synthetic end-to-end proof for canonical resource/action reauthorization, lock-boundary revocation, completed replay, separate Edit/Archive/Restore and non-Administrator Project-create denial.

The five-suite evidence is 56/56 passing in isolated V8 harnesses with test/assert shims: domain 17, in-memory repository 10, service 13, injected-port coordinator 11, service/port integration 5.

The port is still an in-memory fake. No actual Sheets API, Apps Script lock, request ledger, operation journal, audit log or live authorization provider is connected. The logical operation-journal candidate is not an approved physical table.
