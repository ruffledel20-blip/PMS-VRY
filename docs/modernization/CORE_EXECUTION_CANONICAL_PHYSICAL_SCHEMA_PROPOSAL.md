# Core Project Execution — Canonical Physical Schema Proposal

**Status:** APPROVED FOR IMPLEMENTATION PLANNING (DEC-017; EXTENDED BY DEC-018) — NO INITIALIZATION AUTHORIZED  
**Date:** 2026-12-16  
**Scope:** First Core Project Execution vertical slice and its authorization, request, operation and audit support.  
**Logical authority:** DEC-016 (binding); DEC-008/009/012/013/014/015.  
**Related design:** `CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md`, `CORE_EXECUTION_PHYSICAL_CONTRACT.md`, `PERMISSION_GRANT_MIGRATION_CONTRACT.md`, `CANONICAL_RESOURCE_ACTION_APPLICABILITY_MATRIX.csv`.

## 1. Executive recommendation

**Approval record:** DEC-017 approved this 13-table planning baseline; DEC-018 extended it to 14 tables by adding canonical `Audit_Logs` and generalizing the existing evidence-chunk owner contract. The approval boundary remains design planning only. See `CORE_EXECUTION_AUDIT_AND_EVIDENCE_PHYSICAL_ADDENDUM.md` for the exact DEC-018 additions. No headers, manifest, runtime or storage are authorized for initialization.

Retain Google Apps Script + Google Sheets as the initial zero-additional-cost implementation candidate, subject to passing isolated Apps Script/Sheets integration tests for locking, integrity, idempotency, partial-write recovery, backup/restore and performance. This proposal does not approve a platform switch or access any live spreadsheet.

Use canonical target table/tab names and exact ordered headers as listed below. Store identifiers and references as plain text, strict Booleans as native Boolean values, controlled states as exact uppercase tokens and versions as positive integer numbers. Enforce uniqueness and relationships in the server-side repository/service layer under a shared ScriptLock; Google Sheets does not supply relational unique/FK constraints or multi-table transactions.

The proposal intentionally separates:
- mutable current-state rows (hierarchy, assignment, grant, request and operation status);
- append-only event rows (grant changes, request state transitions and operation state transitions); and
- immutable evidence payload chunks referenced by operation rows.

No physical header, initializer, schema manifest, spreadsheet, Script Property, trigger, endpoint, UI, TEST/DEVELOP/Production resource or deployment is changed by this document.

## 2. Physical representation rules

| Value | Proposed physical representation | Validation |
|---|---|---|
| IDs and foreign keys | Plain-text string cells; never numeric | Nonblank, exact byte/string identity, preserve leading zeroes; immutable after creation |
| Enum/status/action/resource keys | Plain-text exact tokens | Case-sensitive allowlist; no silent trim/case-fold migration |
| Boolean | Native Boolean cell `TRUE` / `FALSE` | Reject text, numbers, blanks and truthiness coercion at API boundary |
| Version / sequence / chunk index | Numeric integer cell | Positive integer (sequence/index starts at 1); reject decimals and numeric strings |
| Timestamp | RFC 3339 UTC text, e.g. `2026-12-16T12:00:00.000Z` | Server-generated; UTC only; fixed precision; lexical sort remains chronological |
| JSON request/response/evidence metadata | Canonical compact JSON UTF-8 text | Deterministic key order before hashing; strict parse; bounded payload |
| SHA-256 | Lowercase 64-character hexadecimal text | Recompute on read-back and compare exactly |

**Cell-size rule:** do not rely on a single Sheets cell for unbounded request, failure or before/after evidence. Keep inline diagnostic/JSON cells at or below 40,000 characters. Larger before/after images are stored in `Core_Execution_Evidence_Chunks` as ordered chunks with per-chunk and full-payload hashes. No evidence may be truncated to fit a cell.

**ID generation:** preserve all valid existing IDs. For newly created identities only, recommend Apps Script `Utilities.getUuid()` as an opaque UUIDv4 string, after collision check in the relevant entity table. Do not impose a new business prefix or regenerate a historical ID. Caller-supplied IDs remain allowed only when validated as unique and immutable. This is a proposed new-record generator, not an approved migration transformation.

## 3. Canonical table headers and keys

The header order below is the proposed physical contract. It is not permission to create or initialize tabs.

### 3.1 Hierarchy tables

| Table / tab | Ordered headers | Primary / unique key |
|---|---|---|
| `Projects` | `Project_ID, Project_Name, Lifecycle_State, Record_Version` | `Project_ID` |
| `Modules` | `Module_ID, Project_ID, Module_Name, Lifecycle_State, Record_Version` | `Module_ID` |
| `Activities` | `Activity_ID, Project_ID, Module_ID, Activity_Name, Lifecycle_State, Record_Version` | `Activity_ID` |
| `Tasks` | `Task_ID, Project_ID, Activity_ID, Task_Name, Lifecycle_State, Record_Version` | `Task_ID` |
| `Sub_Tasks` | `Sub_Task_ID, Project_ID, Task_ID, Sub_Task_Name, Lifecycle_State, Record_Version` | `Sub_Task_ID` |

Rules:
- Every ID is unique within its own table; identical text across different entity types is permitted because references are typed.
- Every non-root entity has exactly one immediate-parent FK and a persisted Project_ID scope anchor.
- Validate the full ancestry chain and require descendant Project_ID to equal the Project reached through that chain.
- No generic update may change an entity ID, parent FK or Project_ID. Reparenting is not part of the first slice.
- `Lifecycle_State` is exactly `ACTIVE` or `ARCHIVED`; business workflow status is separate and is not stored in this first-slice core table contract unless a separately justified field is approved.
- `Record_Version` starts at 1 for a newly created record and increments exactly once per successful mutation. Updates/lifecycle changes require an exact expected version. No-op writes do not increment.
- No physical delete. Archive/Restore are controlled lifecycle operations with separate resource/action authorization and hierarchy safeguards.

### 3.2 Project Assignments

Proposed tab: `Project_Assignments`.

Ordered headers:

`Assignment_ID, User_ID, User_Email, Project_ID, Assignment_Status, Assigned_By_User_ID, Assigned_By_Identity_Snapshot, Assigned_At, Updated_At`

Key and validation:
- `Assignment_ID` unique, immutable text key.
- `User_ID` FK to exactly one `Users.User_ID`; authenticated identity must match this exact ID. Email is not an authorization key.
- `User_Email` is an optional event/current identity snapshot only; if retained it must never widen identity matching.
- `Project_ID` FK to exactly one `Projects.Project_ID`.
- `Assignment_Status` is exactly `ACTIVE` or `INACTIVE` and is the sole target assignment lifecycle authority under DEC-016.
- `Assigned_By_User_ID` references the authenticated assigning actor; `Assigned_By_Identity_Snapshot` records the event-time identity.
- `Assigned_At` is immutable; `Updated_At` changes only on an authorized lifecycle transition.
- A duplicate active assignment for the same User_ID + Project_ID is an integrity failure; do not choose one arbitrarily.
- Deactivation immediately makes its grants ineffective but preserves assignment and grant history. Reactivation is not an implicit restoration of old authority; require an explicit re-assignment decision under the approved lifecycle process.
- Role snapshot fields are excluded from this minimal authorization contract. Add a non-authorizing role snapshot only if a documented workflow requires it.

### 3.3 Permission Grants

Proposed tab: `Permission_Grants`.

Ordered headers:

`Assignment_ID, Resource_Key, Action_Key, Is_Allowed, Grant_Version, Created_At, Updated_At`

Natural primary/unique key: `(Assignment_ID, Resource_Key, Action_Key)`. No separate Grant_ID is recommended for the first slice.

- `Assignment_ID` FK to `Project_Assignments.Assignment_ID`.
- `Resource_Key` must be one of the 28 canonical resource keys in DEC-014.
- `Action_Key` must be one of the nine canonical actions.
- The corresponding cell in `CANONICAL_RESOURCE_ACTION_APPLICABILITY_MATRIX.csv` must be S or C. A/C/SYS/N values do not create an entitlement; A and SYS are outside assignment grants, and N is denied.
- `Is_Allowed` must be a native Boolean. Only literal TRUE allows; FALSE denies. Missing row denies. Duplicate composite keys deny and raise an integrity exception.
- New Project Assignments receive no grant rows by default. Do not create a full set of false rows merely to make the matrix look complete.
- `Grant_Version` starts at 1 and increments on each successful grant/revocation change; Administrator writes require exact expected version.
- `Created_At` is immutable; `Updated_At` is server-managed.
- Revocation sets `Is_Allowed=FALSE`; it does not physically delete the current row. The append-only event table preserves each prior value.

### 3.4 Permission Grant Events

Proposed append-only tab: `Permission_Grant_Events`.

Ordered headers:

`Grant_Event_ID, Assignment_ID, Resource_Key, Action_Key, Prior_Is_Allowed, New_Is_Allowed, Grant_Version, Actor_User_ID, Actor_Identity_Snapshot, Reason, Request_ID, Created_At`

- Unique `Grant_Event_ID); event sequence is append-only.
- Composite reference points to the current Permission_Grants natural key.
- `Prior_Is_Allowed` is nullable only for the first grant event; `New_Is_Allowed` is required native Boolean.
- `Actor_User_ID` must be the trusted authenticated Administrator; snapshot is immutable.
- `Reason` is mandatory, nonblank and bounded.
- Every successful create/change/revoke appends exactly one event in the same lock-protected mutation sequence; verify the current grant row and event row by read-back. On partial failure, compensate the current row and retain explicit failure evidence.
- This event table is a proposed physical realization of the open grant-event-history requirement; it does not replace general `Audit_Logs`.

### 3.5 API Request Ledger

Proposed tab: `API_Request_Ledger`.

Ordered headers:

`Request_ID, Scope_Key, Endpoint, Idempotency_Key, Payload_Fingerprint, Status, Response_JSON, Created_At, Updated_At, Expires_At, Failure_Message, Project_ID, Actor_User_ID, Actor_Identity_Snapshot, Response_Evidence_ID`

- `Request_ID` unique immutable request identity.
- `Scope_Key` + nonblank `Idempotency_Key` unique for the lifetime of the ledger; expired rows are not reused or deleted.
- Same key + same fingerprint returns the recorded terminal response; same key + different fingerprint rejects as conflict.
- IN_PROGRESS/INDETERMINATE is never blindly retried; require trusted-Administrator reconciliation with verified business after-state and audit evidence.
- `Status` uses the exact request state machine registered in `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json`; the offline schema validator checks the status set and allowed transitions. Runtime transition behavior, event append/read-back and trusted reconciliation still require integration acceptance before implementation.
- `Project_ID` is nullable only for genuinely global endpoints; never infer Project scope from the client.
- `Actor_User_ID` FK and `Actor_Identity_Snapshot` are separate; snapshot is immutable.
- `Expires_At` controls replay eligibility only; it is not a deletion instruction. No automatic pruning in the first implementation.

### 3.5.1 Request identity and idempotency semantics — design closure, 2026-12-17

The existing 15-column `API_Request_Ledger` remains the single durable request registry. No additional request/transaction table or field is introduced.

**One request row per audited RPC action**
- Every user-initiated RPC action that emits an Audit_Logs event—including resource mutations, cross-domain mutations and aggregate exports—must establish exactly one durable `Request_ID` and verify its ledger row before its first business write or audit append. Authentication/session events and trusted system events that are not mutation/export requests remain under their separately approved non-resource event classification.
- The request context is established once after authentication and request validation. It contains the exact authenticated `Actor_User_ID`, immutable `Actor_Identity_Snapshot`, canonical endpoint, validated `Project_ID` (blank only for a genuinely global endpoint), `Request_ID`, and idempotency metadata. Pass this immutable context unchanged to the service, repository/adapter, operation journal, evidence writer and audit writer.
- The request row is the authoritative owner of `Request_ID`; downstream components must not generate a replacement ID. `Audit_Logs.Request_ID`, `Core_Execution_Operation_Journal.Request_ID`, request evidence and request events must reference that exact row.
- For Project creation, allocate and validate the new immutable Project_ID before reserving the request, then persist it in the request row; do not leave Project_ID blank at commit. Genuinely global requests retain blank Project_ID.

**Idempotent versus non-idempotent intents**
- Idempotent endpoint + client-supplied key: `Idempotency_Key` is nonblank; `Scope_Key` is a deterministic SHA-256 digest of the exact stable Actor_User_ID, canonical endpoint, validated Project_ID and normalized key; `Payload_Fingerprint` covers the canonical request payload. Same scope + same fingerprint may replay only a verified COMPLETED response after current authorization is rechecked. Same scope + different fingerprint is a conflict. IN_PROGRESS/INDETERMINATE is never automatically re-executed.
- Non-idempotent endpoint, or an endpoint called without an idempotency key: `Idempotency_Key` is blank; a new opaque Request_ID is generated for every intent; `Scope_Key` remains nonblank and unique by hashing a request-specific tuple including that Request_ID; `Payload_Fingerprint` still records the canonical request payload. These rows are never eligible for automatic replay. Repeating the same business payload is a new intent, not a duplicate request.
- The blank-key rule uses the existing schema's explicit uniqueness condition (`Scope_Key` + nonblank `Idempotency_Key`); it does not add a column or weaken Request_ID uniqueness. The physical row builder and adapter tests must be aligned to permit a blank key only for non-idempotent requests and to reject it for endpoints configured as idempotent.
- An expired key is not reused and its row is not overwritten. `Expires_At` controls replay eligibility only. A caller must use a new key for a new idempotent intent after expiry.

**Retention, events and correlation**
- Request_ID is immutable and unique. Request rows are never automatically deleted, pruned, or reused; a referenced request must remain available for every Audit_Logs, operation-journal, request-event and evidence FK. This also applies to non-idempotent requests. Capacity/quota limits are a stop-and-assess condition under the zero-cost policy, not permission to prune history.
- Request state changes update only the permitted current-state/response fields and append one immutable `API_Request_Events` row per transition. Actor_User_ID, identity snapshot, endpoint, initial Project_ID, Scope_Key, idempotency key, payload fingerprint and creation time are immutable.
- A Core Execution request may contain multiple operations. Each operation attempt receives a distinct Operation_ID and sequence/attempt number under the same Request_ID. Each committed Core Execution audit event carries both IDs. A non-Core Execution mutation or audited export carries the durable Request_ID and leaves Operation_ID blank. For a composite export, the request completion event records the included canonical resource set/row count and the per-resource Audit_Logs rows share the same Request_ID.
- A request that becomes INDETERMINATE remains blocked from replay until trusted-Administrator reconciliation proves the business, operation, evidence and audit after-state. Reconciliation does not rewrite the original request identity or prior operation attempt; a new attempt, if authorized by the state machine, gets a new Operation_ID and incremented Attempt_Number under the same Request_ID.
- Authentication/session events and trusted system events that do not represent a mutation request may leave Request_ID blank under their approved non-resource event classification. Never populate it with the ephemeral `apiDispatchV2` response-correlation token.

This closes the request identity and non-idempotent correlation interpretation within the already approved physical fields. It does not authorize schema initialization, runtime changes, live storage access, TEST/Production mutation, migration or deployment.

- Oversize `Response_JSON` is stored as REQUEST-owned `RESPONSE_JSON` chunks and referenced by `Response_Evidence_ID`; never truncate. A completed request has exactly one complete response representation (inline or verified evidence), subject to the canonical empty-response representation.

Proposed append-only tab: `API_Request_Events`.

Ordered headers:

`Request_Event_ID, Request_ID, Prior_Status, New_Status, Event_Type, Actor_User_ID, Actor_Identity_Snapshot, Event_Details, Created_At`

Every request-state transition appends one event. Event rows are never updated or pruned automatically.

### 3.6 Core Execution Operation Journal

Proposed tab: `Core_Execution_Operation_Journal`.

Ordered headers:

`Operation_ID, Request_ID, Operation_Sequence, Attempt_Number, Entity_Key, Entity_ID, Project_ID, Action_Key, Actor_User_ID, Actor_Identity_Snapshot, Expected_Record_Version, Before_Image_Evidence, After_Image_Evidence, Before_Image_Hash, After_Image_Hash, Status, Audit_ID, Failure_Details, Compensation_Details, Created_At, Updated_At`

- `Operation_ID` unique immutable ID.
- `(Request_ID, Operation_Sequence, Attempt_Number)` unique. A request may have multiple operations; each retry creates a new Attempt_Number and a new Operation_ID. Never overwrite a prior attempt row or its evidence.
- `Entity_Key` is exactly Projects/Modules/Activities/Tasks/Sub_Tasks; `Entity_ID` is interpreted only with that type.
- `Project_ID` is required for descendants; for Project creation it may be null only until the new Project identity is created and then is set before commit.
- `Action_Key` is create/edit/archive/restore.
- `Expected_Record_Version` is null on create and required for edit/archive/restore.
- Before/after evidence fields contain opaque Evidence_ID references, not arbitrary large JSON blobs.
- `Audit_ID` is required after the canonical `Audit_Logs` append is read back and verified. DEC-018 defines it as the target immutable primary key; historical source IDs still require a complete blank/duplicate preflight before migration.
- Status is one of PREPARED, APPLIED, COMMITTED, ROLLED_BACK, ROLLBACK_FAILED, RECONCILIATION_REQUIRED. Allowed transitions are specified in Section 5.
- Failure/compensation fields are bounded diagnostics; detailed evidence belongs in evidence chunks and event rows.

Proposed append-only tab: `Core_Execution_Operation_Events`.

Ordered headers:

`Operation_Event_ID, Operation_ID, Prior_Status, New_Status, Event_Type, Actor_User_ID, Actor_Identity_Snapshot, Event_Details, Created_At`

Every operation state transition appends one event; no prior event is overwritten. Event rows retain failure, compensation and reconciliation evidence references.

### 3.7 Core Execution Evidence Chunks

Proposed tab: `Core_Execution_Evidence_Chunks`.

Ordered headers:

`Evidence_ID, Owner_Type, Owner_ID, Payload_Kind, Chunk_Index, Chunk_Count, Payload_Chunk, Chunk_SHA256, Full_SHA256, Created_At`

- `Owner_Type` is exactly `OPERATION` or `REQUEST`; `Owner_ID` is respectively an `Operation_ID` or `Request_ID`.
- `Payload_Kind` is exactly `BEFORE_IMAGE`, `AFTER_IMAGE`, `RESPONSE_JSON`, `FAILURE_DETAILS`, `COMPENSATION_DETAILS` or `EVENT_DETAILS`.
- Unique key: `(Evidence_ID, Chunk_Index)`.
- All chunks for one Evidence_ID share Owner_Type, Owner_ID, Payload_Kind, Chunk_Count and Full_SHA256.
- Chunks are ordered from 1 through Chunk_Count with no gaps/duplicates.
- Verify each Chunk_SHA256 and reconstructed Full_SHA256 before the owning request/operation can reach its terminal state.
- No truncation, silent omission or automatic evidence deletion.


### 3.8 Canonical Audit_Logs

DEC-018 adds the canonical append-only `Audit_Logs` table as the fourteenth physical table in this Core Project Execution planning baseline. Its exact ordered headers are:

`Audit_ID, Occurred_At, Actor_User_ID, Actor_Identity_Snapshot, Resource_Key, Entity_Key, Entity_ID, Project_ID, Action_Key, Before_Image_Evidence_ID, After_Image_Evidence_ID, Reason, Request_ID, Operation_ID`

- `Audit_ID` is the immutable primary key. New IDs are opaque server-generated UUIDv4 text with collision checking under the shared lock. Preserve valid historical IDs unchanged only after a full blank/duplicate preflight; unresolved keys are migration exceptions.
- `Operation_ID` is unique when populated for Core Execution operations. One operation can produce at most one committed audit row.
- `Actor_User_ID` is the authenticated stable user identity; `Actor_Identity_Snapshot` is the immutable event-time identity snapshot. Historical actors are not resolved by email/username unless an exact stable identity mapping is proven.
- `Resource_Key`, `Entity_Key`, `Entity_ID` and `Action_Key` use canonical target keys. Do not infer them from source-era resource labels or untyped record IDs.
- `Reason` is required and nonblank for user-initiated mutations. Before/after evidence references, when present, must resolve to complete, hash-verified evidence.
- Append and read back by both `Audit_ID` and `Operation_ID` before assigning the audit reference to the operation journal. No update, overwrite, physical delete or automatic pruning.

This section incorporates the approved DEC-018 addendum; that addendum remains the detailed authority for historical audit migration treatment and evidence ownership.

## 4. Indexes and referential integrity

Google Sheets does not provide native indexes, unique constraints or foreign keys. The initial adapter must build deterministic in-memory maps from one consistent snapshot and validate all relevant records before mutation. Recommended logical indexes:

| Table | Lookup / uniqueness index |
|---|---|
| Projects | Project_ID unique |
| Modules | Module_ID unique; Project_ID → Modules |
| Activities | Activity_ID unique; Module_ID → Activities; Project_ID → Activities |
| Tasks | Task_ID unique; Activity_ID → Tasks; Project_ID → Tasks |
| Sub_Tasks | Sub_Task_ID unique; Task_ID → Sub_Tasks; Project_ID → Sub_Tasks |
| Project_Assignments | Assignment_ID unique; User_ID + Project_ID active-scope uniqueness |
| Permission_Grants | Assignment_ID + Resource_Key + Action_Key unique |
| Permission_Grant_Events | Grant_Event_ID unique; assignment/resource/action + Grant_Version |
| API_Request_Ledger | Request_ID unique; Scope_Key + Idempotency_Key unique |
| API_Request_Events | Request_Event_ID unique; Request_ID + event sequence |
| Core_Execution_Operation_Journal | Operation_ID unique; Request_ID + Operation_Sequence + Attempt_Number unique |
| Core_Execution_Operation_Events | Operation_Event_ID unique; Operation_ID + event sequence |
| Core_Execution_Evidence_Chunks | Evidence_ID + Chunk_Index unique |
| Audit_Logs | Audit_ID unique; nonblank Operation_ID unique for committed Core Execution operations |

Foreign-key checks are application-enforced before and after writes. No cascade delete. A missing/duplicate parent or grant denies and raises an integrity exception.

## 5. Mutation transaction and recovery contract

Use one shared Apps Script ScriptLock for the first Sheets adapter. The lock covers: fresh snapshot/read, duplicate and FK checks, authorization revalidation, expected-version comparison, PREPARED journal/event append, business write, read-back verification, audit append, COMMITTED state/event append and response persistence. If the lock cannot be acquired within the bounded wait, fail before any write.

Proposed operation state transitions:

- PREPARED → APPLIED → COMMITTED
- PREPARED → ROLLED_BACK
- APPLIED → ROLLED_BACK
- PREPARED/APPLIED → ROLLBACK_FAILED → RECONCILIATION_REQUIRED
- Any ambiguous outcome → RECONCILIATION_REQUIRED; never blind retry.

The state/event sequence must make partial outcomes detectable. A business write is not reported successful until the row and all required evidence/audit records are read back and verified. If compensation fails, preserve all attempt rows/events and block the affected entity until trusted reconciliation. No automatic cleanup of IN_PROGRESS, INDETERMINATE, ROLLBACK_FAILED or RECONCILIATION_REQUIRED rows.

This is a single-script concurrency design proposal, not proof that Sheets provides atomic multi-table transactions. It must pass injected-failure and concurrent-request tests against an isolated spreadsheet before physical approval.

## 6. Retention, backup and operational controls

- No automatic deletion/pruning of hierarchy, assignment, grant, grant-event, request, request-event, operation, operation-event or evidence records in the first slice.
- API `Expires_At` is replay-policy metadata only.
- Backup must preserve exact header order, raw cell types, formulas/values where relevant, row counts, IDs, event order and hashes. Restore must verify checksums and all unique/FK invariants before the restored dataset is made available.
- Provide a read-only schema/consistency diagnostic that reports duplicate keys, missing parents, mismatched Project ancestry, invalid enum/Boolean/version values, dangling journal/evidence references and broken hashes.
- Enforce Apps Script execution time, Sheets cell-size, total spreadsheet size and quota budgets in tests. If the required evidence/audit retention cannot be supported within the zero-cost platform limits, stop and prepare a separate zero-cost platform-capability assessment; do not silently prune or introduce paid services.

## 7. Migration and rollout

- The physical proposal does not define a production migration batch or source-to-target grant map.
- Preserve valid historical IDs and source values. Do not generate new IDs for migrated records.
- Initialize Record_Version only in an isolated staging process after source revision equivalence is classified; no defaulting over malformed/conflicting history.
- Convert source lifecycle values only through strict parsing and preserve raw source evidence.
- Assignment_Status is the only target assignment lifecycle field; preserve source Is_Active as migration evidence and classify conflicting/unparseable pairs as exceptions.
- Role_Permissions never fans out by role. Assignment-specific grant migration requires exact Assignment_ID/User_ID/Project_ID evidence and reviewed endpoint/resource/action mapping. Current sample workbook has only one active Administrator assignment and cannot establish non-Administrator grants.
- Stage the target schema under canonical names without colliding with source tabs; verify generated ordered headers and all cross-table integrity in isolated TEST. Cutover/rollback must be separately planned and approved. No Production modification is authorized.

## 8. Proposed first-slice acceptance evidence

Reuse existing registered scenarios; do not create duplicate test IDs. At minimum, link and execute:
- TST-HIE-001 and TST-REF-003 for hierarchy identity, typed parent and Project ancestry.
- TST-SEC-013 and TST-SEC-008 for exact resource/action grants, fail-closed authorization and lifecycle.
- TST-REF-015 for Assignment_Status and User/Project identity.
- TST-REF-007 and TST-AUD-001 for stable actor attribution and audit.
- TST-SCH-005 and TST-GOV-005 for schema and operation evidence/recovery where applicable.

All currently remain NOT_STARTED. Synthetic V8 tests do not satisfy Apps Script/Sheets integration or registered acceptance execution.

## 9. Decisions closed and implementation-readiness conditions remaining

DEC-017 approved the 13-table physical planning baseline; DEC-018 extended it to the 14-table baseline by approving canonical `Audit_Logs`, generalized REQUEST/OPERATION evidence ownership and `API_Request_Ledger.Response_Evidence_ID`; DEC-019 approved the complete 28-resource × nine-action applicability matrix and the 14-row PMO endpoint disposition. These decisions close the design choices listed in the former Section 9. This proposal must be read together with the DEC-018 addendum and the exact DTO/transition rules in `CORE_EXECUTION_PHYSICAL_ADAPTER_AND_RECOVERY_CONTRACT.md`; later binding decisions supersede earlier proposal wording.

Remaining readiness conditions are evidence and implementation conditions, not permission to reopen approved design:
1. Complete the source-to-target field/FK mapping and preserve unresolved rows as migration exceptions; the five-row entity map is not a row-level migration map.
2. Run historical `Audit_ID` blank/duplicate and target collision preflight before any audit-history migration; preserve valid IDs and quarantine exceptions.
3. Implement and verify the concrete Apps Script/Sheets port only in an explicitly authorized disposable environment; prove shared-lock behavior, read-back, partial-failure recovery, concurrency, quota, capacity and backup/restore.
4. Reconcile Assignment_ID-specific grant migration from independently identified source snapshots. Never fan out Role_Permissions by role or infer an assignment from email.
5. Link and execute the existing acceptance scenarios in the authorized test environment. Synthetic Node tests do not close registered acceptance scenarios or platform suitability.

No schema initializer, runtime manifest, live spreadsheet, environment, migration or deployment is authorized by this planning baseline.


## 10. Read-only audit identity and platform constraint verification

### 10.1 Source audit identity and target key migration preflight

The current source manifest declares the ten source headers:

`Audit_ID, Timestamp, User_Email, User_Name, Action, Module_Name, Record_ID, Previous_Value, Updated_Value, Reason_For_Change`.

The source field dictionary classifies `Audit_ID` as `POTENTIAL_PRIMARY_KEY`, not a verified historical relational key. It records that `insertRecordWithGeneratedId_` generates AUD-prefixed, five-digit identifiers under ScriptLock and checks generated candidates against existing IDs at generation time. `Security.gs writeAuditLog_` appends through that helper. DEC-018 separately approves canonical target `Audit_Logs.Audit_ID` as the immutable target primary key with append-only semantics and unique-key enforcement in the repository/service layer. The source generator behavior still does not prove that all historical source Audit_ID values are unique.

The current source `Module_Name` is a source-era audit resource label and must not be retained as a canonical target header. The current `User_Email`/ `User_Name` values are event-time identity/display snapshots, not stable User FKs. Under DEC-016, target mutation audit attribution must use `Actor_User_ID` plus `Actor_Identity_Snapshot`; canonical resource/entity/action attribution must use target keys.

**Physical consequence:** `Audit_ID` is the approved target primary key, and the operation journal's `Audit_ID` is populated only after the canonical audit append is read back and verified by both `Audit_ID` and `Operation_ID`. Before migrating historical audit rows, perform a complete blank/duplicate-ID preflight and target-collision check. Preserve valid source IDs unchanged; unresolved rows remain migration exceptions. No source audit row or ID was changed.

### 10.2 Current platform limits relevant to the proposal

Official Google documentation checked on 2026-12-16 records:
- Apps Script execution runtime is currently six minutes per execution for both consumer and Workspace account categories; quotas vary by account and can change without notice.
- Google Sheets supports up to 20 million cells / 100 MB per spreadsheet. Google also warns that cells exceeding 50,000 characters can be removed when converting an Excel document to Sheets.
- LockService provides script-scoped mutual exclusion across users; the Lock documentation says to call `SpreadsheetApp.flush()` before releasing a lock when working with a spreadsheet.

The proposed 40,000-character inline evidence limit is a conservative application threshold below the documented 50,000-character conversion warning, not a claim that every operation can safely consume that amount. Chunking, full-payload hashing and reconstruction tests remain mandatory. The 20-million-cell and six-minute limits are hard planning constraints, not target capacity commitments. The application must batch spreadsheet reads/writes and measure real row counts, lock contention, execution time, quota consumption and restore time before approving this platform for sustained production use.

Official references:
- https://developers.google.com/apps-script/guides/services/quotas
- https://developers.google.com/apps-script/reference/lock
- https://developers.google.com/apps-script/reference/lock/lock
- https://support.google.com/drive/answer/37603?hl=en

These platform references do not authorize additional cost, paid services or a platform change.


### 3.5.2 Recommended API_Request_Ledger state machine — design proposal, 2026-12-17

The request `Status` field is a current-state projection; `API_Request_Events` is the immutable transition history. The following finite state model is recommended to reconcile the existing Security dispatcher and the stronger PhysicalPortAdapter prototype without adding a table or field.

**Controlled states**
- `IN_PROGRESS`: request row and initial `REQUEST_RESERVED` event were verified; mutation may be underway.
- `COMPLETED`: every required business operation, audit reference, response representation and terminal event is verified.
- `FAILED`: no business write occurred, or every attempted write was proven rolled back to the exact before-image and no audit commit exists. Terminal; never automatically replay.
- `INDETERMINATE`: the business or event outcome cannot be established by exact read-back. Replay is blocked pending trusted-Administrator reconciliation.
- `RECONCILIATION_REQUIRED`: a commit/compensation/journal inconsistency or post-commit finalization failure requires trusted-Administrator action. Replay is blocked.
- `RESET_INVALIDATED`: a previously completed replay response was invalidated by an authorized database reset/import. The business history is not deleted or rolled back; this key cannot be reused.

**Allowed transitions**

| Prior state | Next state | Authority / required evidence |
|---|---|---|
| blank | IN_PROGRESS | Server request coordinator; exact ledger-row and `REQUEST_RESERVED` event read-back before business write |
| IN_PROGRESS | COMPLETED | Transaction coordinator; all operations and Audit_Logs references verified; complete inline/chunked response verified; completion event read-back |
| IN_PROGRESS | COMPLETED | Transaction coordinator; audited non-mutating request such as CSV export; all per-resource Audit_Logs rows and response/evidence verified; `REQUEST_COMPLETED` event read-back |
| IN_PROGRESS | FAILED | Coordinator proves no business write or verifies exact compensation to before-image; no audit commit; failure event read-back |
| IN_PROGRESS | FAILED | Coordinator proves an audited non-mutating request failed before any audit commit; `REQUEST_FAILED` event read-back |
| IN_PROGRESS | INDETERMINATE | Coordinator cannot prove final business/event outcome; append/read-back uncertainty blocks all replay |
| IN_PROGRESS | RECONCILIATION_REQUIRED | Compensation failed, journal/audit evidence conflicts, or a verified commit cannot be finalized safely |
| COMPLETED | RECONCILIATION_REQUIRED | Post-commit response/projection/final flush failure; never compensate a verified audit commit |
| COMPLETED | RESET_INVALIDATED | Trusted Administrator reset/import invalidates replay response; append event; retain request and all referenced history |
| INDETERMINATE | COMPLETED / FAILED | Trusted Administrator proves committed or non-committed outcome from exact entity, operation, evidence and audit after-images |
| RECONCILIATION_REQUIRED | COMPLETED / FAILED | Trusted Administrator resolves the inconsistency with verified evidence |
| INDETERMINATE / RECONCILIATION_REQUIRED | IN_PROGRESS | Only an explicitly authorized reconciliation resume; same Request_ID, new Operation_ID and incremented Attempt_Number; append `RECONCILIATION_RESUMED` first |

`FAILED` and `RESET_INVALIDATED` are terminal. `COMPLETED` is terminal except for reset invalidation or a post-commit reconciliation state. No state transition is inferred from a thrown storage response alone; exact read-back and append-only event verification govern. If an event append is ambiguous, do not append a later event from a stale Prior_Status; leave the last verified projection and require reconciliation.

**Controlled request event types and details**
- `REQUEST_RESERVED`: required `endpoint`; optional `changeSetId`, `changeRequestId` and `reconciliationOfRequestId` correlate Change Set apply/reconciliation without adding a Change_Set_Journal column.
- `REQUEST_COMPLETED`: required `endpoint`; optional `rowCount`, canonical `resourceKeys`, `responseEvidenceId`, `changeSetId`, `appliedOperationCount` and `changeSetStatus`. Used for audited non-Core Execution requests such as export and Change Set apply; Operation_ID remains blank.
- `REQUEST_FAILED`: required `endpoint` and `failure`; optional `changeSetId` and `changeRequestId`. Used for failed audited non-Core Execution requests.
- `MUTATION_COMPLETED`: required `operationId` (the first/only operation for backward compatibility); optional `operationIds` array lists every operation in a multi-operation request.
- `MUTATION_FAILED`: required `failure`; optional `operationId`/`operationIds` correlate the failed attempt. Compensation outcome is recorded in the corresponding Operation_Events; the request event does not duplicate it.
- `POST_COMMIT_RESPONSE_FAILURE`: required `failure`.
- `POST_COMMIT_FINAL_FLUSH_FAILURE`: required `failure`.
- `RESET_INVALIDATED`: required bounded `reason`.
- `RECONCILIATION_RESOLVED`: required `resolution` (`COMPLETED` or `FAILED`) and evidence references proving the outcome; optional `reconciliationRequestId` and `changeSetId` link the trusted reconciliation RPC to the original request.
- `RECONCILIATION_RESUMED`: required `attemptNumber` and the new `operationId`; optional `operationIds`, `reconciliationRequestId` and `changeSetId` link the new attempt to the original request.

Each request-state transition appends exactly one API_Request_Events row with the actor who performed that transition (stable Actor_User_ID plus immutable event-time snapshot). For reset/import, this is the authenticated trusted Administrator, not the original request actor. The request row's original Actor_User_ID/snapshot remains immutable. A multi-operation completion event records every committed Operation_ID in Event_Details; individual Operation_Events remain separately append-only.

**Schema-level closure completed:** `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` and the offline schema validator now register and enforce this state machine and all bounded request event details, including `POST_COMMIT_FINAL_FLUSH_FAILURE`, reset invalidation and trusted reconciliation/resume events. The existing PhysicalPortAdapter's event emission is now represented by the canonical package. Runtime gaps remain: trusted-Administrator reconciliation/resume is not implemented in the adapter, and the legacy dispatcher still invalidates replay without appending a request event. The 197/197 offline regression confirms the schema contract only; it is not runtime or Apps Script/Sheets acceptance.

This closes the DEC-016/017 request lifecycle schema design, not implementation or environment acceptance. It does not change physical headers, authorize runtime/schema initialization, live storage access, migration, TEST/Production mutation or deployment.
