# 67 — Approved Owner Decisions: Execution Progress and Quality Node Scope

**Branch:** `audit/repository-review`  
**Decision authority:** Explicit user approval in the project conversation, 11 December 2026  
**Related decisions:** H-DEC-11, H-DEC-12  
**Related findings:** PMS-REL-004, PMS-REL-005, PMS-DATA-013–016, PMS-NAME-001/002  
**Status:** Business policy approved; implementation and schema migration not yet approved.

## 1. Decision summary

The user approved both recommendations:

- **H-DEC-11 — Approved:** Team Members may report progress against the lowest applicable execution level in Project → Module → Activity → Task → Sub-Task. Parent progress is calculated by controlled roll-up; parent and child progress must not be independently added or double-counted. Existing Activity-level Progress Log records remain supported.
- **H-DEC-12 — Approved:** Quality Inspections and Quality NCRs may directly reference Activity, Task or Sub-Task. Quality Actions remain linked to NCRs and retain their existing workflow. Existing Activity-level quality records remain supported.

This approval establishes business direction only. It does not authorize source-code edits, live database changes, tab/column/ID migration, TEST or production deployment, or destructive operations.

## 2. H-DEC-11 — Team Member execution progress

### Approved policy

1. Team Members may report progress at the lowest applicable execution node:
   - If an Activity has active Tasks and those Tasks have active Sub-Tasks, report at the Sub-Task level.
   - If an Activity has active Tasks but a Task has no active Sub-Tasks, report against that Task.
   - If an Activity has no active Tasks, report against the Activity.
2. Parent progress is derived from the applicable child execution records using the Project's approved progress method and weighting/quantity contract.
3. Parent progress must never be independently added to child progress. Avoid double counting.
4. Preserve Activity-level Progress Logs and historical data. Do not silently convert old records to child nodes.
5. A report submission, approval state and calculated progress are separate concepts. Submission alone does not complete a Task/Sub-Task or force a parent status transition.
6. Continue existing approval/evidence controls; preserve actor, reporting date, quantity/unit, evidence and review attribution.
7. Progress method, weights, target quantities, units, rounding and aggregation behavior must follow explicit field contracts. Where the Project method is not defined or inconsistent, block ambiguous roll-up rather than inventing a formula.

### Important implementation distinction

The current static audit found Daily Progress Log APIs are Activity-scoped and schedule synchronization is Activity-level. H-DEC-11 therefore requires a future versioned data/API/UI design to add Task/Sub-Task references and child-aware roll-up. Existing Activity-only storage and callers remain backward-compatible during migration.

No default arithmetic formula is approved by this decision. In particular, do not assume a simple average of child percentages. Quantity-based progress must use approved target quantities and units; weighted progress must use approved weights. Any missing or invalid denominator must be surfaced rather than silently treated as zero.

## 3. H-DEC-12 — Quality Inspection and NCR execution scope

### Approved policy

1. Quality Inspection may target exactly one execution node: Activity, Task or Sub-Task.
2. Quality NCR may target exactly one execution node: Activity, Task or Sub-Task.
3. A child target must resolve its immediate parent and complete ancestry:
   - Task → Activity → Module → Project.
   - Sub-Task → Task → Activity → Module → Project.
4. Every target and linked record must belong to the same Project. Archived, missing, duplicate or foreign-Project references must fail closed.
5. If an NCR links an Inspection, the NCR and Inspection must have compatible Project and execution-node ancestry. Do not accept contradictory independent Activity/Module fields.
6. Quality Action remains linked to its NCR and keeps its existing status/verification workflow. It does not need a separate execution-node foreign key unless a later approved requirement establishes one.
7. Existing Activity-level Inspection/NCR records remain valid and readable. No bulk reassignment or inferred child node is allowed.

### Required design direction

Prefer a consistent canonical reference contract:
- `Execution_Node_Type`: controlled enum `ACTIVITY`, `TASK`, `SUB_TASK`.
- `Execution_Node_ID`: opaque string ID for the selected node.
- Parent ancestry: resolved and validated server-side; any persisted denormalized parent keys must match the resolved node.
- Legacy adapters: existing Activity_ID/WBS_ID fields and records are mapped explicitly and retained for compatibility until all readers/writers are migrated and tested.

The exact table columns, API request/response shape, migration aliases and deprecation timeline must be designed in the canonical dictionary and versioned schema before implementation. Do not perform a global rename of legacy `Sub_Activity_ID` or `Task_ID`.

## 4. Relationship to existing findings

- **PMS-REL-004:** Existing Inspection/NCR Activity and WBS references are independently validated and linked NCR/Inspection ancestry is not consistently cross-checked. H-DEC-12 now makes ancestry parity a required contract, so this finding becomes a required remediation item.
- **PMS-REL-005:** Quality Acceptance WBS_ID must match the resolved Module ancestry of its Activity/Task/Sub-Task target. This remains a separate parity defect.
- **PMS-DATA-013:** Daily Progress Log quantity, date and unit semantics must be completed before child-level progress writes are designed.
- **PMS-DATA-014/015/016:** Numeric, status and date strictness applies to new child-level progress fields and APIs.
- **PMS-NAME-001/002:** Legacy IDs and API tokens remain table-specific. Canonical adapters are required; no global string replacement.

## 5. Required implementation gates

Before any source change:
1. Complete the canonical schema authority decision and field-level data dictionary.
2. Define versioned table/API contracts for child progress and quality execution references.
3. Inventory all readers/writers, UI forms, reports, exports, formulas, triggers and integrations affected.
4. Design compatibility readers/writers and non-destructive migration with stable ID preservation.
5. Add offline tests for ancestry, same-Project checks, duplicate IDs, progress aggregation, approval separation, legacy records and cross-reference integrity.
6. Verify separate TEST Apps Script project and spreadsheet IDs, environment guard and backup/restore.
7. Obtain explicit approval for the specific source changes and any TEST data migration. Production remains separately gated by explicit approval.

## 6. What is and is not approved

| Item | Status |
|---|---|
| Business policy for Task/Sub-Task progress reporting | Approved |
| Controlled roll-up to parent progress | Approved |
| Activity-level historical Progress Log compatibility | Approved |
| Quality Inspection direct Activity/Task/Sub-Task scope | Approved |
| Quality NCR direct Activity/Task/Sub-Task scope | Approved |
| NCR/Inspection ancestry parity | Approved requirement |
| Exact table columns/API contract | Pending design |
| Progress aggregation formula and field semantics | Pending canonical field contract |
| Data migration and legacy adapters | Pending design and explicit approval |
| Source-code modification | Not approved |
| TEST/production data or deployment changes | Not approved |

## 7. Next actions

1. Update the canonical dictionary and hierarchy contract to reflect both approved policies.
2. Design child-level Progress Log and Quality Inspection/NCR versioned API contracts.
3. Trace all affected readers/writers and produce migration compatibility matrix.
4. Add tests to the offline static-test specification.
5. Present implementation scope and risks for separate approval before modifying application source.

No application source, spreadsheet, Script Properties, triggers, deployment or production configuration changed as part of recording these decisions.


## 8. P0-D-04 — Administrator-managed Project permission matrix

**Decision authority:** Explicit owner approval in the project conversation, 11 December 2026  
**Related finding:** PMS-SEC-008  
**Authoritative design:** Document 95

The owner approved:
1. Only Administrator has a Global Role.
2. Ordinary users do not receive fixed role-permission packages as their authorization source.
3. A trusted Administrator manually configures each ordinary user's module access and supported actions for each Project assignment.
4. The initial action vocabulary is View, Create, Edit, Delete, Approve, Import and Export, applied only where relevant to a module.
5. Missing or ambiguous grants deny access. Project assignment alone grants no module access.
6. Project_Role remains descriptive and never grants access.
7. Legacy Assigned_Role, Users.Role_Name and Role_Permissions are retained for read-only inventory/compatibility during transition, but are not the target runtime authorization source for ordinary users.
8. Global administration, global audit and platform configuration remain Administrator-only; Portfolio, composite, Project-less and public/share-token routes must be explicitly classified.

This decision supersedes the earlier Document 94 role-intersection proposal. The target table, UI, backend enforcement, audit and migration design are in Document 95.

**Approval boundary:** Business/authorization target is approved. Exact field contract, source changes, TEST data migration, TEST deployment and production release remain separate gates. No code, live data, Script Properties or deployment was changed by this decision.
