# Core Execution Vertical Slice — Physical Field and Relationship Contract

**Status:** HISTORICAL DESIGN PROPOSAL — SUPERSEDED FOR CURRENT PHYSICAL DESIGN BY CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md  
**Date:** 2026-12-16  

**Current-contract note:** DEC-016 subsequently approved the logical target decisions. This earlier proposal is retained as design history; its unresolved/open statements about descendant Project_ID persistence, Lifecycle_State, Record_Version and Assignment_Status are superseded by DEC-016. For current physical review, use `CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md`. Neither document authorizes initialization or live storage changes.  
**Scope:** Projects, Modules, Activities, Tasks, Sub-Tasks, Project Assignments and explicit permission grants.  
**Authority:** DEC-008, DEC-009, DEC-012, DEC-013, DEC-014, DEC-015; `CORE_EXECUTION_VERTICAL_SLICE_CONTRACT.md`.

## 1. Contract rules

This document closes the logical identity and relationship shape needed by the first vertical slice. It deliberately distinguishes a required domain invariant from an unresolved physical-storage decision. A field marked **PROPOSED** must not be treated as an approved spreadsheet header, initialized schema or migration mapping.

- Canonical hierarchy: **Project → Module → Activity → Task → Sub-Task**.
- IDs are opaque strings at the domain boundary. Preserve valid historical IDs; do not infer a new ID format or regenerate IDs during migration.
- Uniqueness is scoped to the entity type, not globally across all entity types.
- Every non-root entity stores its Project scope and exactly one immediate-parent reference. Both must resolve and agree.
- A parent reference is typed and may only point to the immediately preceding hierarchy entity.
- Project scope on a child is a consistency constraint, not an independently editable relationship.
- Business status is not lifecycle. The candidate lifecycle values ACTIVE and ARCHIVED remain subject to physical schema approval.
- Role labels do not participate in authorization. No grant is inferred from Project_Role, Assigned_Role or a role name.
- No physical delete is included in this slice. Historical/audit retention and referential integrity take precedence.

## 2. Hierarchy field contract

Logical types below describe the value expected by the domain. They do not decide Google Sheets cell formatting or a database-specific SQL type. Requiredness and invariants are domain requirements; storage representation and migration disposition remain open where stated.

| Entity | Canonical field | Logical type | Required | Key / relationship | Scope and validation | Default / mutability | Migration treatment |
|---|---|---:|---|---|---|---|---|
| Project | Project_ID | string | Yes | PK; unique within Projects | Nonblank; immutable | No generated format approved; preserve valid source ID | Preserve exact ID where valid; collision/blank exceptions require explicit resolution |
| Project | Project_Name | string | Yes | — | Nonblank after trim | No default; editable through validated update | Map only from an evidenced source field; no guessed name |
| Project | Lifecycle_State | enum candidate | Yes in domain model | ACTIVE / ARCHIVED | Archived Project blocks ordinary child writes | Candidate initial value ACTIVE; managed by lifecycle operation only | Source archive/status values require explicit mapping; never equate workflow status automatically |
| Project | Record_Version | positive integer | Yes in adapter contract | Concurrency token; initial value 1 | Must match expected version for update | Adapter-managed; immutable to callers; increment by one per successful mutation | Initialize only in staged migration after conflict-safe version assignment is approved |
| Module | Module_ID | string | Yes | PK; unique within Modules | Nonblank; immutable | No generated format approved | Preserve valid source ID; collisions are exceptions |
| Module | Project_ID | string | Yes | FK → Projects.Project_ID | Project must exist exactly once and be active for create | Immutable through generic update; set from validated parent context | Preserve only when source relationship is unambiguous |
| Module | Project_ID parent relationship | typed reference | Yes | Immediate parent: Project | Must equal referenced Project_ID | Not independently editable | No cross-project reparenting by inference |
| Module | Module_Name | string | Yes | — | Nonblank after trim | No default; editable | Evidence-backed mapping only |
| Module | Lifecycle_State | enum candidate | Yes in domain model | ACTIVE / ARCHIVED | Active child cannot have archived parent | Candidate initial value ACTIVE; lifecycle-operation only | Explicit mapping required |
| Module | Record_Version | positive integer | Yes in adapter contract | Concurrency token | Expected-version compare | Adapter-managed, starts at 1 | Staged initialization only |
| Activity | Activity_ID | string | Yes | PK; unique within Activities | Nonblank; immutable | No generated format approved | Preserve valid source ID; collisions are exceptions |
| Activity | Project_ID | string | Yes | FK → Projects.Project_ID | Must match complete ancestry | Derived from validated Module at creation; immutable | Preserve only if parent chain resolves |
| Activity | Module_ID | string | Yes | FK → Modules.Module_ID | Exactly one immediate Module; same Project | Immutable through generic update | Ambiguous/missing parent → migration exception |
| Activity | Activity_Name | string | Yes | — | Nonblank after trim | No default; editable | Evidence-backed mapping only |
| Activity | Lifecycle_State | enum candidate | Yes in domain model | ACTIVE / ARCHIVED | Active child cannot have archived parent | Candidate initial value ACTIVE; lifecycle-operation only | Explicit mapping required |
| Activity | Record_Version | positive integer | Yes in adapter contract | Concurrency token | Expected-version compare | Adapter-managed, starts at 1 | Staged initialization only |
| Task | Task_ID | string | Yes | PK; unique within Tasks | Nonblank; immutable | No generated format approved | Preserve valid source ID; collisions are exceptions |
| Task | Project_ID | string | Yes | FK → Projects.Project_ID | Must match complete ancestry | Derived from validated Activity; immutable | Preserve only if parent chain resolves |
| Task | Activity_ID | string | Yes | FK → Activities.Activity_ID | Exactly one immediate Activity; same Project | Immutable through generic update | Ambiguous/missing parent → migration exception |
| Task | Task_Name | string | Yes | — | Nonblank after trim | No default; editable | Evidence-backed mapping only |
| Task | Lifecycle_State | enum candidate | Yes in domain model | ACTIVE / ARCHIVED | Active child cannot have archived parent | Candidate initial value ACTIVE; lifecycle-operation only | Explicit mapping required |
| Task | Record_Version | positive integer | Yes in adapter contract | Concurrency token | Expected-version compare | Adapter-managed, starts at 1 | Staged initialization only |
| Sub-Task | Sub_Task_ID | string | Yes | PK; unique within Sub_Tasks | Nonblank; immutable | No generated format approved | Preserve valid source ID; collisions are exceptions |
| Sub-Task | Project_ID | string | Yes | FK → Projects.Project_ID | Must match complete ancestry | Derived from validated Task; immutable | Preserve only if parent chain resolves |
| Sub-Task | Task_ID | string | Yes | FK → Tasks.Task_ID | Exactly one immediate Task; same Project | Immutable through generic update | Ambiguous/missing parent → migration exception |
| Sub-Task | Sub_Task_Name | string | Yes | — | Nonblank after trim | No default; editable | Evidence-backed mapping only |
| Sub-Task | Lifecycle_State | enum candidate | Yes in domain model | ACTIVE / ARCHIVED | Active child cannot have archived parent | Candidate initial value ACTIVE; lifecycle-operation only | Explicit mapping required |
| Sub-Task | Record_Version | positive integer | Yes in adapter contract | Concurrency token | Expected-version compare | Adapter-managed, starts at 1 | Staged initialization only |

**Important:** The current pure-domain kernel validates identity, name, Project scope, immediate parent and lifecycle. `Record_Version` is a proposed adapter concurrency token and is not yet part of that kernel or an approved physical field. Its persistence representation must be tested before schema approval.

## 3. Assignment and permission-grant contract

### 3.1 Project Assignment is the authorization scope anchor

A non-Administrator's grant scope is one exact active Project Assignment. The assignment must resolve to one authenticated User and one Project. The following source-backed assignment attributes are useful for reconciliation only; their target physical contract must be reviewed against DEC-008/009/013/014 before adoption:

| Attribute | Logical meaning | Target decision |
|---|---|---|
| Assignment_ID | Immutable assignment identity | Required string identity; preserve valid IDs; uniqueness and physical type to approve |
| User_ID | Assigned authenticated user | Required typed reference to Users.User_ID; exact authentication match |
| Project_ID | Assigned Project | Required FK to Projects.Project_ID |
| Assignment lifecycle/status | Whether the assignment currently grants scope | Must resolve to one unambiguous active/inactive state; exact target field and allowed values remain open |
| Project_Role / Assigned_Role | Descriptive assignment metadata | Not an authorization input; retain only if a separately justified business workflow needs it |

An assignment is eligible only when its User is active, its Project is active, and its own lifecycle is active. Duplicate or ambiguous active assignments for the same actor and Project fail closed. A grant cannot be transferred between assignments.

### 3.2 Permission grant

The proposed logical grant relation is:

| Field | Logical type | Required | Key / FK | Rule | Status |
|---|---|---|---|---|---|
| Assignment_ID | string | Yes | FK → Project_Assignments.Assignment_ID | Must identify exactly one eligible assignment | Required invariant |
| Resource_Key | canonical enum/string | Yes | Part of composite unique key | Must be an approved canonical resource key | Required invariant; applicability matrix controls permitted pairs |
| Action_Key | canonical enum/string | Yes | Part of composite unique key | Must be an approved action key | Required invariant; applicability matrix controls permitted pairs |
| Is_Allowed | strict boolean | Yes | — | Only explicit true allows; false denies | Required invariant |

**Proposed natural primary/unique key:** `(Assignment_ID, Resource_Key, Action_Key)`. There is no demonstrated need for a separate generated grant ID in the first slice. Do not create one unless a later evidence-backed requirement needs independent grant identity.

- Exactly one row per composite key; duplicates are integrity errors, never “last row wins”.
- Missing grant means deny. `Is_Allowed=false` means deny.
- No global non-Administrator grant and no grant with a null Assignment_ID.
- System-administration resources remain trusted-Administrator-only, independent of assignment grants.
- Grant administration is itself a trusted-Administrator operation.
- Role labels are descriptive only and must not fan out into grant rows.
- Resource/action applicability must use the existing approved applicability matrix. This document does not approve new resource/action pairs or seed any grants.
- Revoke by setting the explicit grant to false or by a separately governed revocation operation; preserve the audit history. Do not physically erase historical grant evidence without an approved retention rule.

## 4. Relationship and integrity matrix

| Child | Parent | FK | Project-scope rule | Delete behavior |
|---|---|---|---|---|
| Module | Project | Project_ID → Project_ID | Same Project by definition | Restrict physical deletion while referenced; delete policy not in first slice |
| Activity | Module | Module_ID → Module_ID | Activity.Project_ID = Module.Project_ID | Restrict physical deletion while referenced |
| Task | Activity | Activity_ID → Activity_ID | Task.Project_ID = Activity.Project_ID | Restrict physical deletion while referenced |
| Sub-Task | Task | Task_ID → Task_ID | Sub_Task.Project_ID = Task.Project_ID | Restrict physical deletion while referenced |
| Permission grant | Project Assignment | Assignment_ID → Assignment_ID | Scope inherited from the referenced assignment's Project | Preserve grant/audit history; no cascade delete |

For Sheets, these are application-enforced constraints, not native foreign keys. A relational engine would need equivalent unique and foreign-key constraints. No database engine/platform change is approved.

## 5. Open physical decisions — explicitly not guessed

The following remain open and must be resolved with evidence/approval before a canonical schema manifest or initializer is changed:

1. Physical storage types and formatting for strings, booleans, timestamps and versions.
2. Exact lifecycle field representation and conversion from existing archive/workflow status fields.
3. Exact Project Assignment target lifecycle field and status vocabulary.
4. Whether Project_ID is physically stored on every descendant or derived at read time. The current kernel and proposed adapter contract require it persisted for scope validation; this requires approval against the schema closure matrix.
5. Record_Version physical representation and migration initialization.
6. ID generation algorithm/prefix/sequence. No new format is approved; the first adapter requires caller-supplied IDs.
7. Required audit actor/time fields on entity rows versus the existing append-only audit/change evidence services.
8. Exact resource/action applicability and whether grant changes are versioned in a separate history record.
9. Google Sheets concurrency and partial-write recovery limits under actual Apps Script quotas.
10. Physical sheet/table names, column order, indexes, validation rules and rollout/rollback mechanics.

No physical schema JSON, spreadsheet header, sheet, grant, assignment or live record is created or changed by this proposal.


## 6. Existing schema closure reconciliation

See `CORE_EXECUTION_SCHEMA_CLOSURE_RECONCILIATION.md` for the read-only comparison against the current 755-row schema closure matrix, 771-row field dictionary, 124-row relationship register, 895-row WP-03 crosswalk and 89 registered acceptance scenarios.

Key unresolved mismatches:
- The prototype uses `Record_Version`; source closure evidence includes `Record_Revision` as a Change Set revision token. They are not assumed equivalent.
- The prototype uses `Lifecycle_State` consistently; source target dispositions are not yet harmonized across Project, Module, Activity, Task and Sub-Task. Project_Status remains business workflow status.
- Project_ID persistence/derivation must be closed for every descendant.
- Project Assignment lifecycle currently has both Assignment_Status and Is_Active; the target authoritative lifecycle field is open.
- Permission_Grants and the generic Core Execution operation journal are new target entity candidates, not existing approved tables.
- API Request Ledger Actor_ID is polymorphic in source; target stable User_ID plus event-time identity snapshot representation remains open.

The logical hierarchy relationships are aligned with the closure matrix's proposed immediate-parent chain. No existing register rows were modified or promoted by this reconciliation. No physical schema is approved.


## Recommended target decisions

`CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md` now records recommended decisions for the five-entity hierarchy, Project_ID scope, unified Lifecycle_State, Record_Version, Assignment_Status authority, Assignment_ID-scoped Permission_Grants, API Request Ledger actor identity and the separate operation journal. It is explicitly **RECOMMENDATION FOR APPROVAL**, not a binding decision or physical schema approval. No existing closure/dictionary/relationship/acceptance register row was changed to approved.
