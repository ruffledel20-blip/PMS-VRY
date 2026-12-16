# Core Execution — Physical Adapter and Failure-Recovery Contract

**Status:** IMPLEMENTATION CONTRACT DERIVED FROM APPROVED DEC-016/017/018/019 DESIGN — OFFLINE CODE ONLY; NO STORAGE INITIALIZATION AUTHORIZED  
**Date:** 2026-12-16  
**Scope:** Resolve the prototype DTO, event/evidence, audit uniqueness and compensation mismatches before a concrete Sheets adapter is attempted.

## 1. Authority and boundaries

This contract implements no new table, resource key, action, permission grant or business workflow. It translates the approved 14-table physical planning baseline and binding authorization design into a deterministic port contract for the Core Project Execution vertical slice.

It is limited to offline source changes and synthetic tests. It does not authorize SpreadsheetApp access, LockService use, sheet creation, header initialization, Script Properties, triggers, live bindings, TEST/DEVELOP/Production mutation, migration or deployment. A real Sheets port and disposable Apps Script/Sheets environment remain separate work and require explicit authorization.

The canonical hierarchy remains Project → Module → Activity → Task → Sub-Task. Physical entity keys are exactly Projects, Modules, Activities, Tasks and Sub_Tasks. Authorization uses the DEC-019 28-resource × nine-action matrix and Assignment_ID-scoped grants. No role-derived grants, PMO resource keys or dispatch action are introduced.

## 2. Physical DTO mapping

### 2.1 Request ledger

The current prototype fields `Actor_ID` and inline-only `Response_JSON` are removed from the target DTO. The physical row is:

`Request_ID, Scope_Key, Endpoint, Idempotency_Key, Payload_Fingerprint, Status, Response_JSON, Created_At, Updated_At, Expires_At, Failure_Message, Project_ID, Actor_User_ID, Actor_Identity_Snapshot, Response_Evidence_ID`

Rules:
- `Actor_User_ID` is the authenticated stable User_ID; `Actor_Identity_Snapshot` is a separately serialized immutable snapshot. Never derive the User_ID from email.
- Project_ID is set only from validated server-side scope; it is blank only for a genuinely global request.
- Response_JSON is complete inline JSON only when within the configured inline limit. Otherwise the complete response is REQUEST-owned evidence with Payload_Kind RESPONSE_JSON and its Evidence_ID is stored in Response_Evidence_ID. Never truncate.
- A COMPLETED request must have exactly one complete response representation (inline or evidence reference), subject to one explicit canonical empty-response representation.
- A repeated Scope_Key + Idempotency_Key is never inserted again. Matching fingerprint plus verified terminal response replays; differing fingerprint conflicts; nonterminal/ambiguous states require reconciliation.

### 2.2 Operation journal

The current prototype `Actor_ID`, `Before_Image_JSON` and `After_Image_JSON` fields are not physical fields. The physical row is:

`Operation_ID, Request_ID, Operation_Sequence, Attempt_Number, Entity_Key, Entity_ID, Project_ID, Action_Key, Actor_User_ID, Actor_Identity_Snapshot, Expected_Record_Version, Before_Image_Evidence, After_Image_Evidence, Before_Image_Hash, After_Image_Hash, Status, Audit_ID, Failure_Details, Compensation_Details, Created_At, Updated_At`

Rules:
- Each attempt has a new unique Operation_ID. The tuple (Request_ID, Operation_Sequence, Attempt_Number) is unique. Never overwrite an earlier attempt with a retry.
- Entity_Key is one of the five canonical physical entity keys. Action_Key is create/edit/archive/restore.
- Before_Image_Evidence and After_Image_Evidence contain Evidence_ID references, not JSON images. Create has no before image; all other mutation actions require before and after evidence.
- Before_Image_Hash and After_Image_Hash are full-payload SHA-256 values for the corresponding canonical JSON image; absent before image has the single documented null representation.
- Actor_User_ID and Actor_Identity_Snapshot are captured from the trusted server actor context and remain immutable for the attempt.
- Audit_ID is populated only after the one committed audit row has been read back and verified. Rolled-back attempts do not manufacture a committed Audit_Logs row.

### 2.3 Append-only state events

Every state transition appends one row; existing events are never updated or deleted.

Request events:

`Request_Event_ID, Request_ID, Prior_Status, New_Status, Event_Type, Actor_User_ID, Actor_Identity_Snapshot, Event_Details, Created_At`

Operation events:

`Operation_Event_ID, Operation_ID, Prior_Status, New_Status, Event_Type, Actor_User_ID, Actor_Identity_Snapshot, Event_Details, Created_At`

Event_Details is bounded canonical JSON. If it exceeds the approved inline bound, store the full payload in immutable evidence chunks with the correct owner type and Payload_Kind; the event carries the Evidence_ID reference. Every event append is read back and verified before the next state transition.

### 2.3.1 Closed event-field contract

Offline implementation evidence closes the four event-field questions recorded in the canonical schema JSON:

- `Prior_Status` is non-null text. The initial `REQUEST_RESERVED` and `OPERATION_PREPARED` events store the explicit empty-string sentinel (`""`), not SQL/Sheets null. Every later event stores the exact last verified prior status.
- `Event_Details` is non-null text. Inline content is canonical compact JSON; an event with no detail fields stores `{}`. Oversized details store the complete payload as immutable evidence with `Payload_Kind=EVENT_DETAILS`; the event cell contains that `Evidence_ID`.
- Oversize event evidence must have `Owner_Type=REQUEST` and `Owner_ID=Request_ID` for `API_Request_Events`, or `Owner_Type=OPERATION` and `Owner_ID=Operation_ID` for `Core_Execution_Operation_Events`. The evidence must reconstruct exactly before the event is treated as verified.

Adapter-produced event detail payloads are fixed as follows:

| Event table | Event_Type | Exact detail keys |
|---|---|---|
| API_Request_Events | `REQUEST_RESERVED` | `endpoint` |
| API_Request_Events | `MUTATION_COMPLETED` | `operationId` |
| API_Request_Events | `POST_COMMIT_RESPONSE_FAILURE` | `failure` |
| API_Request_Events | `MUTATION_FAILED` | `failure` |
| Core_Execution_Operation_Events | `OPERATION_PREPARED` | `entityKey` |
| Core_Execution_Operation_Events | `ENTITY_WRITE_VERIFIED` | none (`{}`) |
| Core_Execution_Operation_Events | `UNIQUE_AUDIT_VERIFIED` | `auditId` |
| Core_Execution_Operation_Events | `MUTATION_FAILED` | `failure`, `compensation` |

The canonical schema JSON records these event-specific required/allowed keys and the four resolved field contracts. Evidence is the physical row builder, the adapter's event transition call sites and the deterministic offline tests. These contracts do not imply that the tests have been executed in Apps Script/Sheets or that a runtime schema is initialized.

### 2.4 Evidence chunks

The only approved evidence table is `Core_Execution_Evidence_Chunks`, with exact ordered headers:

`Evidence_ID, Owner_Type, Owner_ID, Payload_Kind, Chunk_Index, Chunk_Count, Payload_Chunk, Chunk_SHA256, Full_SHA256, Created_At`

Owner_Type is OPERATION or REQUEST. Owner_ID is respectively Operation_ID or Request_ID. Payload_Kind is one of BEFORE_IMAGE, AFTER_IMAGE, RESPONSE_JSON, FAILURE_DETAILS, COMPENSATION_DETAILS or EVENT_DETAILS. Evidence is immutable, ordered, contiguous and hash-verified. Chunk boundaries must not split UTF-8 characters. No pruning, truncation or overwrite is allowed.

### 2.5 Canonical Audit_Logs

The exact DEC-018 ordered headers are:

`Audit_ID, Occurred_At, Actor_User_ID, Actor_Identity_Snapshot, Resource_Key, Entity_Key, Entity_ID, Project_ID, Action_Key, Before_Image_Evidence_ID, After_Image_Evidence_ID, Reason, Request_ID, Operation_ID`

For a committed Core Execution mutation:
- Append exactly one Audit_Logs row for its Operation_ID, with a unique nonblank Audit_ID and unique nonblank Operation_ID.
- Resource_Key is the canonical resource for the entity (for example, Modules for a Module entity); Entity_Key is the canonical physical entity key. Action_Key is the exact canonical action.
- Reason is mandatory and nonblank. Actor_User_ID, identity snapshot, Request_ID and Operation_ID come from trusted server-side request/operation context.
- Before/after evidence references must resolve to complete, hash-verified chunks before audit append.
- Read back by both Audit_ID and Operation_ID and verify the entire row before assigning Audit_ID to the operation journal.
- Before append, query for an existing Audit_Logs row by Operation_ID. If one exists, accept it only if every field exactly matches the expected canonical row; otherwise stop with an integrity exception. Never append a second row after an ambiguous write result.
- A failed/rolled-back attempt is represented in the append-only operation event history and retained evidence. It does not append a second Audit_Logs row for the same Operation_ID.

## 3. State transition and write ordering

### 3.1 Operation state machine

Allowed transitions are:

- new attempt → PREPARED
- PREPARED → APPLIED
- PREPARED → ROLLED_BACK
- APPLIED → COMMITTED
- APPLIED → ROLLED_BACK
- PREPARED/APPLIED → ROLLBACK_FAILED
- PREPARED/APPLIED/ROLLBACK_FAILED → RECONCILIATION_REQUIRED

A transition is valid only when the corresponding immutable event has been appended and read back. COMMITTED is permitted only after entity after-image, before/after evidence, the unique Audit_Logs row and its read-back, and the operation Audit_ID reference have all been verified. A transition to ROLLED_BACK requires verified restoration of the exact before-image (or verified removal of the exact uncommitted create under the narrow rule below).

### 3.2 Request state machine

The request row is a current-state projection; every transition is accompanied by an append-only API_Request_Events row. At minimum, the coordinator must distinguish IN_PROGRESS, COMPLETED, INDETERMINATE and RECONCILIATION_REQUIRED. It must not replay a nonterminal request or silently mark it complete. A terminal COMPLETED response is written only after the operation outcome is verified and the full response representation is durable.

### 3.3 Ordered mutation sequence

Under one shared script lock in a future concrete Sheets port:

1. Read one consistent snapshot; validate exact headers, native cell types, uniqueness, FKs, ancestry, actor identity, active Project Assignment, current DEC-019 grant and Project state.
2. Check the request idempotency key and fingerprint. If a prior request exists, verify its state and response before replay/conflict/reconciliation.
3. Append and read back the request row and its initial request event.
4. Append and read back one new operation attempt row and its PREPARED event.
5. Serialize canonical before/after images; append immutable OPERATION-owned evidence chunks; reconstruct and verify every chunk and full hash.
6. Revalidate expected version and hierarchy against the locked snapshot; apply a compare-and-set entity write; read back the exact after-image and validate the full hierarchy again.
7. Append/read back the APPLIED operation event.
8. Build the exact canonical Audit_Logs row. Check for an existing Operation_ID first; append only if none exists. Resolve ambiguous append outcomes by read-back lookup, never by blind retry.
9. Read back the complete audit row by Audit_ID and Operation_ID; append/read back the COMMITTED operation event; then update the operation projection's Audit_ID and COMMITTED status and verify the exact row. If the projection update fails, recover only when read-back proves it is still exactly the previously verified APPLIED projection: perform one guarded compare-and-set to the expected COMMITTED row and verify it. If the projection is already exactly COMMITTED, accept the read-back. If it is unreadable or differs from both exact rows, do not retry or overwrite it; preserve the verified audit/entity outcome and require trusted reconciliation. Never compensate after the audit commit point.
10. Persist the complete request response inline or as REQUEST-owned RESPONSE_JSON evidence; update request projection and append/read back its terminal event.
11. Flush pending spreadsheet writes before releasing the lock.

Any uncertain write outcome is resolved by exact read-back. If the row cannot be conclusively classified as before, after or exact intended append, mark the operation/request indeterminate and require trusted reconciliation. Do not retry blindly.

## 4. Audit uniqueness and rollback rules

The prior prototype emitted a commit audit and could later emit a rollback audit for the same Operation_ID. That behavior is prohibited.

- Audit_Logs is the committed business-operation audit projection: at most one row per Operation_ID.
- Operation_Events are the immutable attempt/transition history, including failures, compensation attempts, rollback results and reconciliation requirements.
- If an entity write fails before APPLIED, record the failure transition/event and retain request/operation evidence; no business audit row is appended.
- If a verified after-image must be compensated before audit append, compare the current row to the exact attempted after-image while still holding the lock. For an update, restore only by compare-and-set from that exact after-image to the exact before-image. For create, removal is permitted only when the exact row was created by this uncommitted attempt, still equals the exact attempted after-image, and read-back confirms absence. This is internal compensation, not a user Delete action.
- If the current row differs from the attempted after-image, do not overwrite it. Mark ROLLBACK_FAILED or RECONCILIATION_REQUIRED, preserve all evidence and block automatic retry.
- If audit append is ambiguous, search by Operation_ID and verify the complete row. If found and exact, reuse its Audit_ID and continue; if absent, compensate only under the exact guarded rule; if mismatched or unreadable, stop for reconciliation. Never append a second row.
- Once the unique audit row is verified, the operation is committed for audit purposes. A later request-response write failure must not roll back the business mutation or append a rollback audit. Preserve the committed operation and resolve the request response through reconciliation.


### 4.1 Ambiguous compensation response

A guarded compensation call can persist the exact restoration/removal and still return an error because its response was lost. The coordinator must classify that outcome by exact entity read-back while retaining the lock:

- For an update, the only verified compensation image is the exact canonical before-image.
- For a create, the only verified compensation result is exact absence of the created entity.
- If the exact expected restored state is observed after a compensation call was attempted, classify compensation as VERIFIED even if the call threw; retain the reported write error as diagnostic evidence.
- If read-back is unavailable, differs from the expected restored state, or the guarded compensation was not attempted, classify as FAILED and require reconciliation.
- Never infer successful compensation solely from a successful return, nor failed compensation solely from a thrown response.

This read-back rule does not relax the exact-after-image compare-and-set precondition and does not permit overwriting a foreign change.


### 4.1A COMMITTED event verified but operation projection update fails

The COMMITTED event and operation projection are separate writes. A verified COMMITTED event does not by itself make the current operation projection trustworthy. If the subsequent projection update fails, the coordinator must read the operation row first. It may perform one guarded update only when the row is canonically equal to the last verified APPLIED projection; after the write it must read back and verify the exact COMMITTED row. An exact already-COMMITTED row is accepted. A missing, unreadable, or changed row is not overwritten and requires trusted reconciliation. In all cases after the unique audit commit point, the entity and audit row are preserved; no compensation or rollback audit is permitted. The request is moved to RECONCILIATION_REQUIRED only through its own verified event/projection transition.

### 4.2 Flush failure after the audit commit point

A flush failure after the unique Audit_Logs row and COMMITTED operation state have been verified is a post-commit durability/response failure. It must never trigger entity compensation or a rollback audit. If the request's COMPLETED event and projection were verified, the coordinator may append the matching COMPLETED → RECONCILIATION_REQUIRED transition and update the request projection. If that request transition cannot be verified, preserve the last verified request state and require trusted reconciliation. Release the lock on every path.


## 5. Required injected-port methods

The coordinator must require explicit methods for:
- lock acquire/release and flush;
- trusted actor resolution and locked authorization revalidation;
- consistent snapshot and exact entity read/write compare-and-set;
- request lookup/append/projection update and request-event append/read-back;
- operation lookup/append/projection update and operation-event append/read-back;
- evidence chunk append/read/list/reconstruction and SHA-256 verification;
- Audit_Logs lookup by Operation_ID and Audit_ID, append and exact read-back;
- server ID/time generation and canonical JSON/fingerprint support.

The coordinator must not expose a generic physical-delete method. The only permitted removal is a narrowly named compensation primitive that requires the expected exact after-image and is callable only for an uncommitted create while the same lock is held. A concrete implementation must detect out-of-band writes that bypass ScriptLock and must never compensate over a foreign row.



## 5.1 Unverified transition read-back is a hard stop

An event append whose read-back cannot verify the exact event is not a verified state transition, even when the append may have persisted. The coordinator must retain the last verified status and must not append another event using that stale status. This applies to every request and operation transition, not only the initial IN_PROGRESS and PREPARED events. The affected request/operation remains unresolved for trusted reconciliation; a verified exact compensation may still be performed before the audit commit point, but no later operation event may be fabricated from the stale status. After the audit commit point, never compensate the business entity; if the request event is unverified, preserve the last verified request projection and require reconciliation without appending a transition from the stale status.

A completed request's RESPONSE_EVIDENCE_ID lookup must also reconstruct the exact same Evidence_ID referenced by the request projection, in addition to matching REQUEST ownership, Request_ID, payload kind and hashes. Matching payload and owner metadata under a different Evidence_ID is not acceptable evidence for replay.

## 6. Offline implementation exit criteria

Before any disposable spreadsheet is provisioned:
1. Request and operation DTOs exactly match the approved ordered headers and contain no Actor_ID or inline before/after JSON columns.
2. Request and operation state transitions append immutable event rows and verify read-back.
3. Evidence chunks support both OPERATION and REQUEST ownership, all approved Payload_Kind values, Unicode-safe boundaries, per-chunk and full hashes, exact reconstruction and orphan detection.
4. Audit append is unique by Operation_ID and Audit_ID, ambiguity is resolved by lookup, and rollback never appends a second audit row.
5. Guarded create compensation is exact-after-image compare-and-set only; ordinary delete remains unavailable.
6. Deterministic synthetic tests cover every write/read-back failure point, ambiguous persisted writes, foreign concurrent changes, duplicate audit IDs/Operation_IDs, missing/duplicate/orphan/corrupt chunks and request replay.
7. No registered acceptance or gate status is promoted based solely on offline tests.

Only after these criteria pass should a concrete SpreadsheetApp/LockService adapter be proposed for a separately authorized disposable environment.