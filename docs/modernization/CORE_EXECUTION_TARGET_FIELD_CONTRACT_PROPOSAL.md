# Core Execution — Approved Logical Target Field Contract

**Status:** APPROVED LOGICAL TARGET CONTRACT — PHYSICAL SCHEMA NOT APPROVED  
**Date:** 2026-12-16  
**Scope:** Five hierarchy entities, Project Assignments, Permission Grants, API Request Ledger actor scope and Core Execution operation evidence.

User approval recorded as DEC-016 on 2026-12-16. The logical target decisions below are binding for schema closure and implementation design. This approval does not approve physical storage types, sheet/table headers, column order, manifest initialization, live integration, migration execution or deployment. No source headers, application runtime or live data are changed by this approval.

DEC-024 (2026-12-17) amends the logical Project field set with required `Drive_Folder_ID` for the DEC-023 designated Project folder policy. This later logical amendment does not modify the approved physical schema package or authorize implementation.

## 1. Recommended decisions

| Topic | Recommendation | Why | Required follow-through |
|---|---|---|---|
| Hierarchy parent keys | Project_ID → Module_ID → Activity_ID → Task_ID → Sub_Task_ID; each entity has a typed immutable ID and exactly one immediate-parent FK except Project | Matches the binding hierarchy and existing proposed crosswalk dispositions; prevents polymorphic parent references and duplicate ancestry | Confirm all fields in closure matrix and relationship register; preserve Project_ID as a scope FK on descendants |
| Project_ID persistence | Persist Project_ID on Module, Activity, Task and Sub_Task; validate it equals the Project reached through the immediate-parent chain | Explicit Project scope simplifies server authorization and Project-scoped reads; existing source and target crosswalks already carry Project_ID on these entities | Treat mismatches as validation failures; migration conflicts remain exceptions |
| Lifecycle | Use one `Lifecycle_State` enum with `ACTIVE` and `ARCHIVED` on Project, Module, Activity, Task and Sub_Task | One uniform lifecycle contract; Archive and Restore remain distinct actions; business workflow states remain separate | Transform source Is_Archived only from verified Boolean values; Project_Status, Module_Status and Execution_Status remain independent business states |
| Concurrency | Use one integer `Record_Version` on all five hierarchy entities; initialize at 1; increment once per successful mutation; require exact expected version | Uniform optimistic concurrency across ordinary CRUD, lifecycle and future change-set workflows | Where source Record_Revision is proven to be the same per-record concurrency counter, transform it to Record_Version; otherwise preserve it as migration evidence and record an exception. Do not persist both target fields |
| Project Assignment lifecycle | Use `Assignment_Status` enum `ACTIVE` / `INACTIVE` as the one authoritative target lifecycle field; derive any Boolean active capability from it | Avoid two mutable sources of truth; source currently writes both Assignment_Status and Is_Active and its resolver requires both to be active | Use the verified source active rule during migration: blank/Active status AND blank/truthy flag maps ACTIVE; inactive/unknown status or false/unrecognized flag maps INACTIVE. Preserve both source values; unparseable values remain exceptions. Is_Active is not a target authorization field |
| Assignment identity/scope | Assignment_ID unique identity; User_ID required FK to Users; Project_ID required FK to Projects; User_Email is a non-authorizing snapshot/consistency value when present | Authorization must resolve the exact Assignment_ID for authenticated User_ID + Project_ID | Role snapshots Project_Role/Assigned_Role remain descriptive only; no grant derives from them |
| Permission grants | New logical entity with unique composite key `(Assignment_ID, Resource_Key, Action_Key)` and strict Boolean `Is_Allowed` | Directly implements DEC-008/009 and canonical DEC-014 namespace without role fan-out | Assignment_ID FK; Resource_Key and Action_Key controlled by approved applicability matrix; missing/duplicate/false grant denies; grant changes produce audit evidence |
| API Request Ledger actor | Replace polymorphic target Actor_ID with stable `Actor_User_ID` FK plus `Actor_Identity_Snapshot`; keep Project_ID nullable for global endpoints | Current Actor_ID stores either User_ID or email; target service requires stable authenticated User_ID and audit snapshots | Preserve Request_ID, Scope_Key, Endpoint, Idempotency_Key, Payload_Fingerprint, Status, Response_JSON, timestamps, expiry and failure detail; decide immutable attempt retention and reconciliation before runtime |
| Core Execution operation evidence | New logical `Core_Execution_Operation_Journal` entity linked many-to-one to API Request Ledger Request_ID | Request ledger records RPC replay; Change Set Journal records approved Change Request transactions; neither stores generic hierarchy mutation before/after recovery evidence | Proposed fields below; physical representation and retention require separate schema approval |
| Change Set Journal | Keep distinct; do not use for generic hierarchy CRUD | Existing journal is Change Request/Project/baseline-bound | Continue separate immutable attempt-history and reconciliation-evidence remediation |

## 2. Recommended logical fields

### 2.1 Hierarchy entities

| Entity | Required identity | Required scope/parent | Additional system fields |
|---|---|---|---|
| Project | Project_ID | Root | Lifecycle_State, Record_Version, Drive_Folder_ID (DEC-024 logical amendment) |
| Module | Module_ID | Project_ID → Project | Lifecycle_State, Record_Version |
| Activity | Activity_ID | Project_ID → Project; Module_ID → Module | Lifecycle_State, Record_Version |
| Task | Task_ID | Project_ID → Project; Activity_ID → Activity | Lifecycle_State, Record_Version |
| Sub_Task | Sub_Task_ID | Project_ID → Project; Task_ID → Task | Lifecycle_State, Record_Version |

The higher ancestry is derived:
- Activity.Module_ID is the Module parent.
- Task.Module_ID is derived through Task.Activity_ID → Activity.Module_ID; do not persist a second Module FK.
- Sub_Task.Activity_ID and Sub_Task.Module_ID are derived through Sub_Task.Task_ID → Task.Activity_ID → Activity.Module_ID; do not persist duplicate ancestor FKs.

The Project_ID stored on a descendant must equal the Project reached through the immediate-parent chain. The server must not accept a caller-supplied Project_ID that conflicts with the parent.

`Projects.Drive_Folder_ID` is required, unique across Projects and immutable after assignment under DEC-023/024. It stores the exact designated Google Drive folder ID; it is not a name/path and is not inferred from Project metadata. Verify the folder resource and actor/application access at controlled boundaries. Physical type, header placement, Drive lookup implementation and membership behavior remain subject to separate physical-schema review and TEST evidence.

### 2.2 Project Assignments

| Field | Logical type | Requirement |
|---|---|---|
| Assignment_ID | Opaque string ID | Required, unique, immutable |
| User_ID | User FK | Required for new target rows |
| User_Email | Email snapshot | Optional when User has no email; if present must match User_ID's current identity at assignment time |
| Project_ID | Project FK | Required |
| Assignment_Status | Enum ACTIVE/INACTIVE | Required; authoritative lifecycle |
| Assigned_By_User_ID | User FK/snapshot | Required for new target assignment event |
| Assigned_By_Identity_Snapshot | Identity snapshot | Retained for event-time audit |
| Assigned_At | Timestamp instant | Required |
| Updated_At | Timestamp instant | Required on lifecycle change |

Do not include Project_Role or Assigned_Role as authorization inputs. If a descriptive role snapshot remains useful to the business, it must be clearly non-authorizing and must not affect grants.

### 2.3 Permission Grants

| Field | Logical type | Requirement |
|---|---|---|
| Assignment_ID | FK | Required |
| Resource_Key | Controlled key | Required; canonical resource only |
| Action_Key | Controlled key | Required; action must be applicable to Resource_Key |
| Is_Allowed | Strict Boolean | Required; only literal true grants access |

Unique key: `(Assignment_ID, Resource_Key, Action_Key)`.

Do not add User_ID or Project_ID redundantly; both are resolved through Assignment_ID. No role name, role ceiling or automatic fan-out is permitted. Grant creation/revocation must be audited with actor and timestamp evidence. Whether an immutable grant-event child is needed remains an open audit/retention subdecision.

### 2.4 API Request Ledger target actor fields

Retain the existing source-backed request semantics and field set where possible:
- Request_ID
- Scope_Key
- Endpoint
- Idempotency_Key
- Payload_Fingerprint
- Status
- Response_JSON
- Created_At
- Updated_At
- Expires_At
- Failure_Message
- Project_ID (nullable when endpoint scope is global)

Replace the ambiguous actor field in the target contract with:
- Actor_User_ID (required authenticated User FK)
- Actor_Identity_Snapshot (event-time email/username identity snapshot)

The exact unique constraint, immutable attempt history, retention and reconciliation state transitions must be closed before implementation. Do not reuse an expired request row if target audit requirements require immutable attempts.

### 2.5 Core Execution operation journal candidate

| Field | Logical type | Requirement |
|---|---|---|
| Operation_ID | Opaque string ID | Required unique identity |
| Request_ID | FK | Required; API request that initiated this operation |
| Entity_Key | Controlled entity key | Required: Projects/Modules/Activities/Tasks/Sub_Tasks |
| Entity_ID | Opaque typed ID | Required; interpreted with Entity_Key |
| Project_ID | Project FK/scope | Required for descendants; Project create scope semantics defined separately |
| Action_Key | Enum | Required: create/edit/archive/restore |
| Actor_User_ID | User FK | Required |
| Actor_Identity_Snapshot | Identity snapshot | Required for event-time audit |
| Expected_Record_Version | Integer | Required for update/archive/restore; null on create |
| Before_Image_JSON / Before_Image_Reference | JSON or durable evidence reference | Before-image for update/lifecycle; absent on create |
| After_Image_JSON / After_Image_Reference | JSON or durable evidence reference | Intended postcondition |
| Before_Image_Hash / After_Image_Hash | SHA-256 | Required integrity evidence |
| Status | Enum | PREPARED/APPLIED/COMMITTED/ROLLED_BACK/ROLLBACK_FAILED/RECONCILIATION_REQUIRED |
| Audit_ID | Audit FK/reference | Required after verified audit append |
| Failure_Details | Bounded diagnostic text | Conditional |
| Compensation_Details | Bounded recovery evidence | Conditional |
| Created_At / Updated_At | Timestamp instant | Required |

One request may have multiple operations; each operation must be independently identifiable. If retries need immutable attempt history, use an append-only operation-attempt/event child or immutable rows per attempt. Do not overwrite prior failure/compensation evidence.

Before-images/after-images may exceed practical spreadsheet cell limits; final physical storage must choose bounded JSON, chunked evidence, or a content-addressed file reference without adding paid services or losing evidence.

## 3. Explicit migration rules

- Preserve valid historical typed IDs. Do not regenerate IDs solely to fit a new prefix.
- Preserve source Is_Archived values as migration evidence. Convert only strict recognized booleans; blanks, strings outside the approved parser and conflicting states become exceptions.
- Preserve Project_Status and all entity workflow Status values independently of Lifecycle_State.
- Map Record_Revision to Record_Version only where source evidence proves it is the same per-record optimistic concurrency token. For existing records with no source revision, initialize the target version only through an explicit migration rule and logged migration evidence; if the value is malformed or conflicts with baseline/Change Set history, create an exception; do not default or renumber silently.
- Map Project_Assignments Assignment_Status and Is_Active only when their combined source semantics are unambiguous. If one source value is inactive/false or unknown, the verified source resolver treats the assignment as inactive; preserve both raw values and record the transformation. Values that cannot be parsed by the source resolver remain exceptions.
- Do not convert Role_Permissions rows to Permission_Grants without a separately reviewed assignment-specific mapping. The one-row sample Administrator assignment does not justify broad grant fan-out.
- Preserve API Request Ledger and Change Set Journal historical evidence; do not overwrite or repurpose their source rows as the new operation journal.

## 4. Required approval and register work

Following DEC-016 approval, update the existing:
- `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` with target field records, logical types, nullability, keys, FK targets, defaults/derivations, immutability and source evidence;
- `FIELD_DICTIONARY_BASELINE.csv` with new target fields and source-to-target disposition;
- `RELATIONSHIP_REGISTER.csv` with Assignment_ID grants, typed hierarchy relationships, request/operation journal links and cardinality;
- `WP03_ACCEPTANCE_TRACEABILITY.csv` with explicit target field/relationship traceability and semantic review links;
- `TEST_AND_ACCEPTANCE_REGISTER.csv` only for genuinely new scenarios or corrected coverage; existing scenario statuses remain NOT_STARTED until tested;
- `MASTER_AUDIT_REGISTER.csv` / `DEPENDENCY_REGISTER.csv` only where a new finding/dependency is evidenced, with existing DEP-069/070/114/115 retained until closed;
- `WORK_PACKAGE_STATUS.md`, `SESSION_HANDOFF.md`, `NEXT_SESSION_CONTINUATION_PROMPT.md` with evidence and next checkpoint.

Then run register-integrity reconciliation and present a physical schema proposal for review. This approval is not permission to initialize live headers, mutate any spreadsheet or deploy.

## 5. Approval boundary

**The logical target decisions in this document are approved and binding under DEC-016.** The physical schema remains unapproved. The 56 synthetic tests are supplemental implementation evidence only. Existing acceptance scenarios remain NOT_STARTED and programme gates retain their existing statuses until independently assessed.


## 6. Prototype-to-proposal alignment note

The current fake-port coordinator still emits the source-shaped 13-field request row with `Actor_ID` populated from the server-resolved User_ID. It does not yet persist `Actor_Identity_Snapshot` or the proposed split actor fields. This is deliberate because the physical target request schema is not approved and no real port is connected. After approval, update the port contract, request field crosswalk and tests together; do not silently write target fields into the current source header.

The service's current `email` property is an identity snapshot supplied by the server context; password-authenticated users may have a `username:` identity when no email exists. The target audit field is therefore named `Actor_Identity_Snapshot`, not an email-only field.


**Request context closure (2026-12-17):** retain the same API_Request_Ledger field set; no second request table is needed. Create and read-back verify one durable Request_ID per mutation intent before any business-data write. Pass its immutable request context (stable Actor_User_ID, event-time Actor_Identity_Snapshot, canonical Endpoint, validated Project_ID, Request_ID and idempotency metadata) unchanged through all writers. For idempotent calls, Idempotency_Key is required and Scope_Key is the stable actor/endpoint/Project/key digest. For non-idempotent calls, Idempotency_Key is blank, Scope_Key is a request-specific unique digest including the new Request_ID, and each call receives a new Request_ID with no automatic replay. Request_ID rows are never pruned or reused; Expires_At controls replay eligibility only. Project creation allocates its exact Project_ID before request reservation. See the detailed request identity semantics in CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md §3.5.1.

**Implementation alignment required:** the current physical row builder and synthetic Sheets adapter require a nonblank idempotency key and create the request row inside the Core Execution coordinator. Update their contracts/tests together at implementation time so optional keys are permitted only for non-idempotent endpoints, one request context is owned by the RPC transaction boundary, and no downstream component regenerates Request_ID. This is a target-contract clarification, not authorization to modify runtime or tests now.
