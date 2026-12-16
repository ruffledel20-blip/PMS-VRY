# Core Project Execution Vertical Slice — Domain and Service Contract

**Status:** PROPOSED DOMAIN CONTRACT WITH ISOLATED PURE-DOMAIN KERNEL — NOT YET INTEGRATED WITH PERSISTENCE, AUTHENTICATION OR UI.  
**Date:** 2026-12-16  
**Authority:** DEC-001 through DEC-015 and TARGET_STATE_PRODUCT_BLUEPRINT.md.  
**Scope:** First bounded target-state implementation increment.  
**Hierarchy:** Project → Module → Activity → Task → Sub-Task.

## 1. Purpose and implementation boundary

This contract turns the target-state product blueprint into concrete, testable rules for the first execution slice. It is intentionally independent of the current spreadsheet headers and legacy endpoint names.

The repository now contains:
- `CoreExecutionDomain.gs` — a pure, persistence-independent domain kernel for typed hierarchy validation, Assignment-scoped authorization, and archive/restore preconditions.
- `tests/core_execution_domain.test.js` — deterministic synthetic contract tests.

The kernel performs no spreadsheet, property, lock, network, UI or live-data operation. It is not yet called by the current Apps Script endpoints. It is a safe, isolated first implementation seam, not a completed application vertical slice.

## 2. Canonical identity and hierarchy contract

| Entity | Immutable identity | Project scope | Required immediate parent | Required display name |
|---|---|---|---|---|
| Project | Project_ID | Project_ID | None | Project_Name |
| Module | Module_ID | Project_ID | Project_ID → Project | Module_Name |
| Activity | Activity_ID | Project_ID | Module_ID → Module | Activity_Name |
| Task | Task_ID | Project_ID | Activity_ID → Activity | Task_Name |
| Sub-Task | Sub_Task_ID | Project_ID | Task_ID → Task | Sub_Task_Name |

Rules:
1. Each identity is immutable after creation and unique within its own entity type.
2. Textual IDs may coincide across different entity types. A reference is always typed: (entity type, ID). Never resolve an ID by searching several entity collections and taking the first match.
3. Every non-Project record carries Project scope. Its Project_ID must match the Project_ID of its entire immediate-parent chain.
4. Every child has exactly one immediate parent of the preceding hierarchy level. No skipping levels, multiple parents, polymorphic Parent_ID or independently editable higher-level ancestry.
5. The Project is the scope root. Project-wide ancillary records may exist outside this hierarchy where their domain contract requires it; do not force every feature record under a Module.
6. Parent changes are not ordinary edits. Reparenting requires a separate operation that validates the target parent, descendants, references, scope, authorization and audit effects as one controlled change. Reparenting is excluded from the first slice.
7. Historical identifiers should be preserved where valid and non-colliding within the target entity. The ID format/generator is not approved by this contract.

The kernel checks uniqueness within entity type, required identity/name, exact immediate-parent resolution, same-Project ancestry and active-parent requirements.

## 3. Lifecycle and business status

Lifecycle is separate from each workflow's business Status.

The domain kernel currently uses the proposed lifecycle vocabulary:
- ACTIVE
- ARCHIVED

This is a domain-level candidate, not yet an approved physical field or sheet header. A later schema decision must determine its physical representation. Do not assume `Is_Archived` from the current runtime is the target field.

Rules:
- Archive and Restore are separate authorized actions, not side effects of Edit.
- A parent cannot be archived while it has active immediate children. Archive descendants bottom-up.
- A record can be restored only when its immediate parent is active. Restore ancestors top-down.
- An active record beneath an archived or invalid parent is invalid.
- Ordinary edits to archived records are denied. Restoring is a distinct workflow.
- Physical Delete is not part of this first slice. Do not implement it as an alias for Archive or Restore.
- Business Status remains workflow-specific. Do not globally normalize Project, execution, approval, risk, issue or procurement statuses.

The first kernel checks the hierarchy/lifecycle rules and archive/restore preconditions. A later persistence service must also check historical references, dependencies, audit and other domain-specific blockers before changing lifecycle.

## 4. Authorization contract

### 4.1 Trusted Administrator

Trusted Administrator authority is derived from the server-controlled trusted identity configuration, not from a user-editable role label, browser payload or grant row.

Trusted Administrator retains global authority under DEC-008. The following remain trusted-Administrator-only under the binding system-administration safeguard:
- user administration;
- Project Assignment administration;
- permission-grant administration;
- audit-log administration/access;
- system settings and readiness;
- triggers and Script Properties;
- database backup, import, reset and other system-wide recovery operations.

### 4.2 Non-Administrator authorization

A non-Administrator request is permitted only when all of the following are true:
1. The request is authenticated.
2. A single active Project Assignment belongs to the authenticated user and the requested Project.
3. Exactly one grant exists for that Assignment_ID, canonical resource and requested action.
4. The grant is explicitly allowed.
5. The target record exists, resolves to the requested Project and passes hierarchy/lifecycle validation.
6. The operation is valid for the current workflow state.

Project_Role and Assigned_Role are descriptive only. They do not grant permissions. A role change does not change grants. A grant never transfers to another Project Assignment. Missing, duplicate, ambiguous or malformed assignment/grant evidence fails closed.

The conceptual grant identity is:

`(Assignment_ID, Resource_Key, Action_Key)`

The domain kernel accepts normalized server-resolved objects; it does not prescribe a physical permission table. The physical grant schema remains subject to canonical schema approval.

### 4.3 Resource/action vocabulary

Canonical hierarchy resources:
- Projects
- Modules
- Activities
- Tasks
- Sub_Tasks

Related schedule resources:
- Project_Schedule
- Schedule_Dependencies

Supported action vocabulary:
- view, create, edit, delete, approve, import, export, archive, restore

The applicability of each action to each resource must be defined by the approved resource/action matrix. The kernel validates the action/resource namespace and the exact Assignment grant; it does not imply every action is applicable to every resource.

Project creation is a special case: there is no existing Project Assignment against which to scope a non-Administrator grant. Under the current binding model, Project creation is therefore trusted-Administrator-only in this first contract. Do not invent a global non-Administrator grant to bypass Assignment scope.

## 5. Service boundary

The target service layer must expose domain operations rather than direct sheet/table mutation:

| Operation | Required behavior |
|---|---|
| Get Project execution tree | Return a Project-scoped hierarchy with typed IDs; deny access outside the actor's assignment scope. |
| Create Project | Trusted Administrator only; validate unique identity/name; record audit and idempotency evidence. |
| Create Module | Require Modules.create grant; Project must exist and be active. |
| Create Activity | Require Activities.create grant; immediate Module must exist, be active and belong to the same Project. |
| Create Task | Require Tasks.create grant; immediate Activity must exist, be active and belong to the same Project. |
| Create Sub-Task | Require Sub_Tasks.create grant; immediate Task must exist, be active and belong to the same Project. |
| Update entity metadata | Require resource.edit grant; immutable ID and parent FK cannot be changed through generic update. |
| Archive entity | Require resource.archive grant; parent/child and historical-reference preconditions must pass. |
| Restore entity | Require resource.restore grant; immediate parent must be active and all integrity checks must pass. |

Every service operation must:
- derive actor identity on the server;
- re-resolve the Project Assignment and grant at request time;
- re-read the target and parent records inside the mutation boundary;
- validate typed identity, Project scope, ancestry and lifecycle;
- validate a whitelist of editable fields;
- record actor, operation, entity type, entity ID, timestamp, reason where required and request correlation;
- return a stable success/error contract without exposing internal row numbers or storage implementation details.

## 6. Persistence adapter contract

The domain kernel must not know Google Sheets headers, sheet names, row indices or Apps Script services.

The persistence adapter for the initial platform candidate must provide equivalent operations:
- get one record by (entity type, ID), detecting zero/duplicate matches;
- list records by Project and entity type;
- insert a record with immutable identity;
- update permitted fields with expected-version/concurrency check;
- write audit/change evidence;
- reserve and complete an idempotency request;
- capture before-images and perform guarded compensation if a multi-record operation fails.

All writes in one service operation must run within one mutation boundary. The current Apps Script candidate uses LockService, but a lock is not a database transaction. Revalidate after acquiring the lock. Multi-sheet writes must use an explicit operation journal, verify postconditions and compensate only when current values still match the attempted write. If compensation is incomplete or state is ambiguous, stop and surface a recoverable failure; do not continue with partial writes.

The persistence interface and physical field contracts are not yet approved. Do not add target headers or initialize/alter a live spreadsheet from this document.

## 7. Idempotency, audit and concurrency

DEC-012 remains binding: retain API Request Ledger and Change Set Journal safeguards.

For each mutating request:
- accept a caller-generated request/correlation key;
- scope uniqueness to authenticated actor and operation intent;
- store request state and the final outcome;
- return the prior outcome for an identical completed retry;
- reject reuse of the same key with a different payload;
- prevent a retry from creating a second entity, Assignment, audit event or other side effect;
- record failure/compensation state so incomplete operations are not silently retried as new work.

Audit evidence must be append-only for material events and include typed entity identity, Project scope, actor snapshot, timestamp, operation, reason where required, and before/after evidence or a stable change reference. Do not convert historical actor snapshots into guessed User foreign keys.

Concurrency behavior must be tested for simultaneous ID allocation, duplicate create attempts, stale updates and overlapping parent/child archive operations. The implementation must not rely on UI-level duplicate prevention.

## 8. UI contract for the first slice

The initial UI scope is deliberately small:
- Project list and Project detail/workspace;
- hierarchy tree/list for Modules, Activities, Tasks and Sub-Tasks;
- create and update forms opened by explicit buttons in drawers/dialogs;
- visible parent context and Project scope;
- validation feedback tied to the affected field/record;
- read-only presentation for records the actor cannot edit;
- explicit Archive and Restore actions shown only when authorized;
- no physical Delete control in this slice.

The browser may request actions and display server-calculated authorization hints, but the server remains authoritative. Never trust hidden buttons, local storage or browser-provided role/grant data as authorization.

## 9. Synthetic fixture and test contract

The repository test fixture uses synthetic identifiers such as PRJ-001, MOD-001, ACT-001, TSK-001, SUB-001 and synthetic user/assignment identifiers. These are invented test-only records, not real PMS-VRY records.

The current test file covers:
- valid complete five-level hierarchy;
- cross-Project parent rejection;
- missing immediate parent rejection;
- typed identity across entity types;
- duplicate identity within one entity type;
- active child beneath archived parent rejection;
- explicit Assignment grant requirement;
- exact Assignment/Project/resource/action scoping;
- missing, inactive, duplicate and ambiguous grant/assignment denial;
- role labels not granting access;
- trusted Administrator identity and administration-only safeguards;
- Project creation restriction for non-Administrators;
- archive child preconditions;
- restore parent preconditions;
- unknown resources/actions and authenticated identity mismatch.

**Current test evidence:** 17 deterministic test cases were executed against the committed pure-domain source in an isolated JavaScript harness and passed. This validates the domain kernel's pure functions only. It is not an Apps Script runtime test, persistence integration test, UI test, migration rehearsal or one of the 89 registered programme acceptance scenarios.

Run the repository test file in a Node.js environment with:

`node --test tests/core_execution_domain.test.js`

Do not point this harness at a live spreadsheet. Future integration tests must use an isolated synthetic repository adapter.

## 10. Source integration gaps identified

Read-only inspection of the current source confirms that the existing application is not yet compliant with this target contract:

1. Current server endpoints still use source-era storage/resource names and map the old hierarchy through compatibility-specific functions. The target hierarchy must be implemented as canonical domain services, not by exposing those names as target conventions.
2. Current `Security.gs` computes effective permissions from role ceilings and role/resource rows. This conflicts with the binding Assignment_ID-scoped grant model clarified under DEC-008/009. Replace the resolver boundary; do not layer role-derived grants on top or dual-write.
3. Current Project creation creates a Project Assignment as a side effect. The target service must make Project Assignment creation an explicit Administrator-governed operation and must not infer permission grants from a role.
4. Current persistence helpers use Sheets row mutation and LockService. They do not provide relational foreign keys or general multi-table transactions; the adapter must enforce integrity and compensating behavior explicitly.
5. Current source has separate hierarchy, schedule and progress logic. The first slice should establish canonical identity and service boundaries before schedule/progress modules are migrated to consume them.

These are source-integration requirements, not reasons to repeat broad audits. No current endpoint, permission resolver, sheet, schema or UI was changed by the isolated domain-kernel addition.

## 11. Entry and exit criteria for the first integrated vertical slice

Entry prerequisites:
- approve this domain contract and its still-open policy decisions;
- define the physical schema/field contract and canonical ID strategy;
- define the Assignment/grant persistence representation consistent with DEC-008/009/014;
- define audit/idempotency adapter behavior using existing ledgers;
- identify the exact Apps Script entry points and UI components to replace without dual-write;
- prepare an isolated synthetic repository adapter and backup/rollback procedure.

Exit evidence:
- create/read/update/archive/restore for all five hierarchy entities through canonical services;
- all operations enforce typed identity, Project scope, ancestry and lifecycle;
- Assignment-scoped grants and trusted Administrator authority pass positive and negative tests;
- idempotency, duplicate/concurrent writes, stale updates, audit and compensation pass tests;
- UI workflows use canonical IDs and do not expose source-era names;
- schema diagnostics confirm exact target contract in an isolated test database;
- no real environment or Production data is used in the offline test suite.

No physical schema, live binding, TEST mutation, migration or Production action is authorized by this contract.
