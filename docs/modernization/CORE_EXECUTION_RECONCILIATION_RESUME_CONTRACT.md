# Core Execution Reconciliation and Same-Request Resume Contract

**Status:** bounded logical/runtime contract for offline implementation planning only.  
**Date:** 2026-12-17.  
**Authority:** existing DEC-016/017/018/019 contracts and the approved request/operation lifecycle; this document clarifies their safe reconciliation behavior. It does not authorize RPC integration, physical schema initialization, Apps Script/Sheets access, TEST execution, migration or deployment.

**Offline prototype evidence:** `CoreExecutionOperationReconciler.gs` implements the single-attempt `resolveNoCommit` boundary. Exact-commit GitHub Actions run [50095738505](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50095738505) passed 272/272. The request-level `RECONCILIATION_RESUMED` transition, process-restart context rehydration and next-attempt allocation are not yet implemented.

## 1. Non-negotiable identity and history

A resumed intent retains the original `API_Request_Ledger.Request_ID`, original actor ID/snapshot, canonical endpoint, validated Project_ID, payload fingerprint, idempotency scope and original reservation. The original `REQUEST_RESERVED` event and its ordered audit intents remain authoritative.

Every operation attempt is a separate immutable `Core_Execution_Operation_Journal` row:
- same `Request_ID` and `Operation_Sequence` for a retry of the same logical operation;
- a new unique `Operation_ID`;
- `Attempt_Number = max(existing Attempt_Number for that Request_ID + Operation_Sequence) + 1` (first attempt is 1);
- new attempt-specific before/after evidence IDs, while retaining the same predeclared audit intent/Audit_ID and descriptor fingerprint for that logical operation;
- no update, deletion, reuse or renumbering of a prior attempt, event or evidence row.

The existing unique key `(Request_ID, Operation_Sequence, Attempt_Number)` and Operation_ID primary key are sufficient. No physical table, column or header is added.

## 2. Reconciliation must classify before it resumes

The reconciler runs under the one shared transaction lock and exact-reads the original request row, the complete request event chain, every operation attempt for the request, each operation event chain, all referenced evidence and the relevant Audit_Logs rows. It independently resolves a trusted Administrator who is not the original requester. The trusted actor's immutable snapshot is recorded on reconciliation events; the original actor remains on the original request and business-operation records.

Before a resume decision, re-run the endpoint's exact authorization/preflight and server-side Project/entity ancestry checks. The original request's stable actor and scope must still match. A trusted reconciliation authority does not silently widen resource grants or override a revoked/missing Project Assignment. If current authorization cannot be proved, keep the request blocked.

Reconstruct the immutable ordered audit intents from the exact `REQUEST_RESERVED` event or its REQUEST-owned `EVENT_DETAILS` evidence. Verify each descriptor fingerprint, ordinal, Audit_ID, typed entity, Project scope, reason and evidence reference. Do not regenerate or infer any intent.

## 3. Attempt classification

Classify each prior attempt under the lock. Never decide from the mutable journal projection alone.

| Observed attempt | Required evidence | Reconciliation outcome |
|---|---|---|
| `COMMITTED` | Exact matching Audit_ID row, exact Operation_ID linkage, exact `UNIQUE_AUDIT_VERIFIED` event and consistent operation projection | Already committed. Preserve and skip; never repeat. |
| `PREPARED` / `APPLIED` | Exact owner-typed before/after evidence; current entity exactly equals the before-image (or is absent for create); no Audit_Logs row for the intended Audit_ID or prior Operation_ID; no `UNIQUE_AUDIT_VERIFIED` event; valid event chain | Trusted reviewer may resolve the attempt to `ROLLED_BACK` as `NO_COMMIT_VERIFIED`. |
| `ROLLBACK_FAILED` / `RECONCILIATION_REQUIRED` | Same exact before-image/absence and audit-absence proof, plus exact prior event/evidence lineage | Trusted reviewer may resolve the attempt to `ROLLED_BACK` using the new operation `RECONCILIATION_RESOLVED` event. |
| Any state with exact after-image but no verified audit commit | Exact current after-image, but no matching committed audit | Keep blocked. Do not create a new attempt. A separate finish-existing-attempt or exact compensation path must be designed and authorized. |
| Any state with an audit row, conflicting entity image, ambiguous lookup, missing event/evidence, hash mismatch, stale lock or unverified append/projection/flush | Not all no-commit predicates pass | Keep blocked; do not retry, compensate destructively or mint a new Operation_ID. |

For create, the before-state is exact absence and the observed hash sentinel is `ABSENT`. For edit/archive/restore, reconstruct the before-image and require the current entity's canonical hash and full canonical image to match it exactly. A matching hash alone is not sufficient where the full image can be read.

Audit absence is checked by both the predeclared Audit_ID and prior Operation_ID. Any row, duplicate, read error or ambiguous result blocks no-commit classification. An exact committed audit is a commit point: never compensate or issue another attempt for it.

## 4. Trusted operation resolution event

The operation journal projection may move to `ROLLED_BACK` from `PREPARED`, `APPLIED`, `ROLLBACK_FAILED` or `RECONCILIATION_REQUIRED` only after all no-commit predicates pass. For a previously unresolved rollback, append one deterministic, append-only `RECONCILIATION_RESOLVED` operation event with:

- `resolution = NO_COMMIT_VERIFIED`;
- `evidenceRefs` containing the exact attempt-owned before-image reference when present and after-image reference;
- the exact predeclared `auditId` and `descriptorFingerprint` from `OPERATION_PREPARED`;
- `observedEntityHash` equal to the verified before-image hash, or `ABSENT` for create;
- the independently resolved trusted Administrator actor ID/snapshot.

The event ID is deterministic for the operation ID and event type. If append, projection, or flush throws, recover only by exact read-back of the same event and complete projection. If the outcome cannot be proven, do not append a second event from stale `Prior_Status`; leave the request blocked. The new event type adds no column and does not alter append-only event storage.

## 5. Same-Request resume sequence

1. Acquire/verify the single shared transaction lock; resolve the independent trusted Administrator; exact-read and validate the original request/event chain.
2. Reauthorize the original endpoint and exact server-validated Project/entity scope; reconstruct and verify original audit intents.
3. Classify all prior attempts. All completed earlier operation sequences must be exact committed; the one operation sequence to resume must have every prior attempt resolved to `ROLLED_BACK`. Later sequence intents remain unstarted.
4. Verify no conflicting request-level terminal event/projection exists. Allocate one new Operation_ID and the next attempt number for that operation sequence. Do not reuse the prior Operation_ID or evidence IDs.
5. Append `RECONCILIATION_RESUMED` to the original request with `attemptNumber` and `operationId` (and optional `operationIds` only when the payload contract explicitly maps each item). Attribute this event to the trusted Administrator. Exact-read-back event, update the original request projection from `INDETERMINATE` or `RECONCILIATION_REQUIRED` to `IN_PROGRESS`, then flush and exact-read again.
6. Only after the resume event and projection are verified may the operation writer receive a coordinator-issued operation context carrying the original Request_ID/actor/scope, the new Operation_ID, unchanged Operation_Sequence/Audit_ID/fingerprint and the incremented Attempt_Number.
7. Run the new attempt through the normal PREPARED → APPLIED → COMMITTED path. Earlier committed sequences are skipped; a committed attempt is never repeated. Complete the original request only after every intended operation/audit row and response representation are exact-read-back verified.

The current offline coordinator does not yet rehydrate an issued request context or mint an attempt-aware operation context after restart. The current finalizer does not yet append `RECONCILIATION_RESUMED`. Those runtime pieces remain to be implemented and tested; this contract is not evidence that resume currently works.

## 6. Failure-injection acceptance

Offline tests must cover:
- exact committed prior attempt is skipped and never duplicated;
- verified before-image/absence plus audit absence permits one trusted no-commit resolution;
- after-image without audit remains blocked and never allocates a new attempt;
- any Audit_ID/Operation_ID row, even if conflicting, blocks resume;
- duplicate/missing/corrupt operation events, evidence chunks or request events block resume;
- actor self-review, missing Administrator authority, revoked original authorization, Project mismatch and stale lock block resume;
- Operation_ID collision and non-monotonic Attempt_Number block resume;
- operation resolution event append-before-persist, append-then-throw, projection-before/after failure and flush ambiguity recover only from exact read-back;
- request `RECONCILIATION_RESUMED` event append/projection/flush ambiguity recovers without duplicate events or stale prior status;
- a second resume after a new attempt fails retains all prior attempt rows/events/evidence and increments Attempt_Number exactly once;
- no code path deletes/rewrites an Audit_Logs row, prior operation attempt, event or evidence chunk.

All these are offline tests only until the existing isolated Apps Script/Sheets TEST gate is separately authorized. TST-AUD-001 remains NOT_STARTED.


## 7. Process-restart rehydration precondition (added 2026-12-18)

The physical `API_Request_Ledger` deliberately stores a payload fingerprint, not the original request payload. A fingerprint is not reversible and must never be treated as a substitute for the original payload. A restart-safe context rehydration API must therefore require the original payload to be supplied again by the trusted resume workflow and independently recompute the canonical request fingerprint using the original endpoint, validated Project_ID and reconstructed ordered audit intents. The recomputed fingerprint must exactly equal the immutable `Payload_Fingerprint`; otherwise rehydration is denied. Do not add a payload column or persist a second copy of potentially sensitive request data merely to simplify rehydration.

Reconstruct audit intents only from the exact original `REQUEST_RESERVED` event and, when chunked, its REQUEST-owned `EVENT_DETAILS` evidence. Verify event identity, actor snapshot, request identity, ordering, descriptor fingerprints, evidence ownership and hashes, and the complete request event chain. A mutable request projection or caller-supplied audit intents are not authoritative. Revalidate the original request actor and exact endpoint/Project/entity authorization through a dedicated injected authorization port; the trusted Administrator is a separate reviewer and must never replace the original actor identity snapshot in the rehydrated context or in the new business-operation record. If the original payload, event chain, evidence, actor/scope authorization or exact fingerprint cannot be proved, keep the request blocked. This is an offline design requirement, not live authentication or TEST acceptance.
