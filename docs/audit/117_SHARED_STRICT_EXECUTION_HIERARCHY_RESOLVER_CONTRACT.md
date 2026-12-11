# 117 — Shared Strict Execution-Hierarchy Resolver Contract

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Findings addressed:** WBS-R-026, WBS-R-011 (identity scope), WBS-R-012 (transaction boundary), PMS-REL-004/005/006, PMS-SCH-001  
**Related documents:** 67-69, 95, 108, 110-116  
**Status:** Target technical contract; not implemented or runtime-tested  
**Safety:** Design only. No application source, database, live row, TEST or production setting was changed or accessed.

## 1. Purpose

Define one server-side hierarchy resolver so every writer and consumer agrees on the same valid Project → Module → Activity → Task → Sub Task ancestry.

This resolver is the primary technical control for WBS-R-026. It must replace the current situation where the API writer and pure progress calculator enforce strict parents, but the transactional progress recalculator, Quality Acceptance, EVM and CPM can still accept legacy direct-parent Sub Tasks.

## 2. Canonical node types and physical table adapters

| Canonical node type | Current physical table | Current primary ID | Required immediate parent |
|---|---|---|---|
| `ACTIVITY` | Activities_Schedule | Activity_ID | Module (Main_WBS_ID) |
| `TASK` | Sub_Activities | Sub_Activity_ID | Activity (Activity_ID) |
| `SUB_TASK` | Tasks | Task_ID | Task (Sub_Activity_ID) |

Compatibility mappings:
- `SUB_ACTIVITY` in current physical `Parent_Type` means canonical `TASK`.
- Current physical `Tasks.Sub_Activity_ID` is the parent Task ID.
- Current physical `Tasks.Task_ID` is the Sub Task ID.
- Current physical `Sub_Activities.Sub_Activity_ID` is the Task ID.
- Never infer entity type from ID prefixes or a global ID sequence.

## 3. Resolver interface

Proposed internal API:

`resolveExecutionNode_(projectId, nodeType, nodeId, options)`

Required input:
- `projectId`: strict nonblank string Project_ID.
- `nodeType`: exact canonical enum ACTIVITY/TASK/SUB_TASK.
- `nodeId`: strict nonblank string ID.
- `options.mode`: one of WRITE, READ, BASELINE_SNAPSHOT, DIAGNOSTIC.
- `options.allowArchived`: true only for explicitly historical/snapshot/diagnostic reads; never for a new write.
- `options.requireProjectActive`: true for all new writes and active workflow actions.

The helper must not accept arbitrary caller-provided ancestor IDs as authoritative. If optional ancestor values are supplied, compare them to the resolved ancestry and reject mismatch.

## 4. Required resolution algorithm

### 4.1 Common checks
1. Validate Project_ID, node type and node ID as strings without coercing arrays, objects, Booleans or numbers.
2. Resolve exactly one Project row by Project_ID. Duplicate or missing Project rows fail closed.
3. If `requireProjectActive` is true, reject archived or inactive Project.
4. Resolve exactly one node row in the table selected by nodeType. Duplicate IDs in that table fail closed, including archived duplicates.
5. Require node.Project_ID to equal the requested Project_ID.
6. Determine archive state using strict Boolean/legacy flag normalization. For WRITE, reject archived node; for historical modes, return archive state without treating it as active.
7. Resolve and validate the complete immediate-parent chain. Every parent must exist exactly once, belong to the same Project and be active unless historical mode explicitly permits archived records.
8. Compare every denormalized ancestry field with the resolved chain. Any mismatch fails closed.
9. Return only an allowlisted canonical object; do not return raw sheet rows or unrelated personal data.

### 4.2 Activity resolution
- Resolve Activity by Activity_ID in Activities_Schedule.
- Require nonblank Main_WBS_ID.
- Resolve Module by Main_WBS_ID in Main_WBS.
- Require Activity.Project_ID = Module.Project_ID = requested Project_ID.
- Return canonical node type ACTIVITY, Activity_ID, Module_ID and Project_ID.

### 4.3 Task resolution
- Resolve Task by Sub_Activity_ID in Sub_Activities.
- Require nonblank Activity_ID.
- Resolve Activity using the Activity resolver.
- Require Task.Project_ID = Activity.Project_ID = requested Project_ID.
- If stored Main_WBS_ID is populated, it must equal Activity's resolved Module_ID.
- Return canonical node type TASK, Task_ID, Activity_ID, Module_ID and Project_ID.

### 4.4 Sub Task resolution
- Resolve Sub Task by Task_ID in physical Tasks.
- Require `Parent_Type=SUB_ACTIVITY` (canonical TASK) and `Parent_ID=Sub_Activity_ID`.
- Require nonblank Sub_Activity_ID.
- Resolve the parent Task using the Task resolver.
- Require Sub Task.Project_ID = parent Task.Project_ID = requested Project_ID.
- Require stored Activity_ID and Main_WBS_ID to equal the resolved parent Task's Activity_ID and Module_ID.
- Reject direct Module or Activity parent values even if denormalized ancestry appears internally consistent.
- Return canonical node type SUB_TASK, Sub_Task_ID, Task_ID, Activity_ID, Module_ID and Project_ID.

## 5. Return contract

Successful result (conceptual shape):

- `valid: true`
- `projectId`
- `nodeType`
- `nodeId`
- `moduleId`
- `activityId`
- `taskId` (nullable for Activity)
- `subTaskId` (nullable unless Sub Task)
- `parentType`
- `parentId`
- `isArchived`
- `ancestryVersion` or equivalent schema version
- optional immutable ancestry snapshot for audit/evidence

The resolver returns no raw row, email, personal profile, or permission grant. Permission resolution is separate and must be performed by the P0-D-04 Project Assignment permission resolver.

## 6. Error contract

Use stable machine-readable internal error codes and safe user-facing messages:

| Error code | Condition | Result |
|---|---|---|
| `INVALID_PROJECT_ID` | Blank/non-string Project_ID | Reject |
| `INVALID_NODE_TYPE` | Unknown node type | Reject |
| `INVALID_NODE_ID` | Blank/non-string node ID | Reject |
| `PROJECT_NOT_FOUND` | No Project row | Reject |
| `PROJECT_AMBIGUOUS` | Duplicate Project ID | Fail closed |
| `NODE_NOT_FOUND` | No matching node row | Reject |
| `NODE_AMBIGUOUS` | Duplicate node ID in selected table | Fail closed |
| `WRONG_PROJECT` | Node or ancestor belongs to another Project | Reject |
| `PROJECT_ARCHIVED` | Active workflow requires active Project | Reject |
| `NODE_ARCHIVED` | Active workflow targets archived node | Reject |
| `PARENT_NOT_FOUND` | Immediate parent missing | Reject/quarantine |
| `PARENT_AMBIGUOUS` | Duplicate parent ID | Fail closed |
| `PARENT_ARCHIVED` | Parent archived for active operation | Reject |
| `INVALID_PARENT_TYPE` | Sub Task parent type is not Task | Reject |
| `PARENT_ID_MISMATCH` | Parent_ID and typed parent ID differ | Reject |
| `ANCESTRY_MISMATCH` | Denormalized Module/Activity/Task values conflict | Reject |
| `LEGACY_INVALID_PARENT` | Legacy direct-parent Sub Task detected in diagnostic mode | Return invalid/quarantine status; never return valid node |
| `CROSS_TABLE_ID_AMBIGUITY` | Legacy untyped reference matches more than one entity table | Reject; require explicit type |

Do not return sensitive row content or disclose another Project's data in error messages.

## 7. Consumer adoption matrix

| Consumer | Required resolver use |
|---|---|
| `apiSaveActivity` | Resolve Module parent and Project before save |
| `apiSaveSubActivity` | Resolve Activity parent and Module ancestry before save |
| `apiSaveTask` | Resolve Task parent; reject any non-Task parent |
| `apiGetProjectWbsAndSchedule` | Resolve/validate all nodes; return invalid legacy rows in a separate diagnostic list, not as valid nodes |
| `apiGetGanttAndBaselines` / CPM builder | Use the same valid node set; invalid legacy rows excluded from CPM |
| `recalculateProjectProgressEngine_` | Replace permissive parent fallback with strict resolver |
| `calculateExecutionHierarchyProgress_` | Reuse same normalized node contract; remove duplicate parent-rule implementation |
| Quality Inspection/NCR writers/readers | H-DEC-12 typed node and ancestry resolved through this helper |
| Quality Acceptance | Reject invalid direct-parent Sub Tasks even if denormalized ancestry matches |
| EVM evidence | Reject invalid direct-parent Sub Tasks; validate source Acceptance against same node |
| Dependency writer/readers | Resolve typed predecessor/successor endpoints; no global ID guessing |
| Archive/restore/delete | Validate active descendants, exact ancestry and all typed references |
| Reports/exports | Use canonical typed node and parent/ancestry fields |
| WBS diagnostic / schema audit | Diagnostic mode reports invalid records with redacted IDs/reasons; never treats them as valid |

## 8. Transaction and concurrency requirements

- Writers acquire the appropriate lock before the final resolve-and-write sequence.
- Re-run resolution under the lock immediately before mutation to prevent stale parent/archive state.
- For Task/Sub Task + dependency combined forms, either:
  1. one coordinated server transaction resolves node, writes child, writes dependency, audit and roll-up with before-images/readback/compensation; or
  2. the UI presents dependency as a separate explicit action and clearly states that the child record was saved independently.
- Never return success if one part of a promised combined transaction failed.
- Read-only consumers may cache normalized nodes within one request only; no stale cross-request cache for authorization or parent state.

## 9. Legacy data handling

- Legacy direct Module/Activity Sub Task parents are invalid, even if the old UI/CPM reader displayed them.
- The resolver's DIAGNOSTIC mode returns an invalid/quarantine result; it does not repair or reparent.
- Reparenting requires an explicit migration mapping to one real Task in the same Project, with before/after evidence and reference reconciliation.
- If no unambiguous Task parent exists, quarantine the row and block dependent Quality/EVM/progress/CPM operations until corrected.
- Preserve the original row, ID, audit and all evidence; no silent ID regeneration or parent invention.

## 10. Required unit and contract tests

Use Document 111 HIER-001 to HIER-015, HIER-PARENT-001 to 010, HIER-PROG-016, HIER-QUAL-012, HIER-EVM-006 and HIER-CPM-015 as the acceptance suite. Add a direct equivalence test asserting that the pure progress calculator, transactional recalculator, Quality Acceptance, EVM evidence and CPM builder return the same valid-node classification for the same fixture.

## 11. Readiness

This is a target technical contract, not implemented or tested. WBS-R-026 remains open until all listed consumers use the same strict resolver and the full regression suite passes in verified TEST.

No source implementation, schema change, data repair, TEST write, migration, deployment, merge or production action was performed or authorized by this document.
