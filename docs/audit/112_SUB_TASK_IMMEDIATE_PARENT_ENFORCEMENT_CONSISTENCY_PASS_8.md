# 112 — Sub Task Immediate-Parent Enforcement Consistency Reconciliation — Pass 8

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Related documents:** 80, 87, 103, 109, 110, 111  
**Review type:** Read-only cross-check of Sub Task parent enforcement across writers, progress recalculation, Quality Acceptance, EVM, CPM, diagnostics and both HTML templates  
**Status:** New P1 consistency finding recorded; WP-01 remains OPEN  
**Safety:** No API, calculator, Apps Script function, UI action or live database operation was executed. No source/data was changed.

## 1. Canonical rule

The approved five-level hierarchy requires:

**Project → Module → Activity → Task → Sub Task**

Therefore:
- Task must have exactly one Activity parent.
- Sub Task must have exactly one Task parent.
- A Sub Task directly under Module or Activity is invalid, even if its denormalized Module/Activity fields are internally consistent.

## 2. Source-confirmed behavior

| Source path | Verified behavior | Assessment |
|---|---|---|
| `Code.gs:4430 onward` — `apiSaveTask` | Explicitly rejects a Sub Task whose `Parent_Type` is not `SUB_ACTIVITY` (Task) | Correct strict writer behavior |
| `index.html` / `Presentation.html` Sub Task form | Exposes Task as the only valid parent type for a new Sub Task | Correct new UI behavior |
| `ExecutionHierarchyProgress.gs:62-95` | Requires `Parent_Type=SUB_ACTIVITY`, parent ID equal to `Sub_Activity_ID`, and consistent ancestry | Correct strict calculator behavior |
| `DatabaseSchemaAudit.gs:132-143` | Flags Sub Tasks without exactly one Task parent | Correct diagnostic rule, but the diagnostic is currently blocked by WBS-R-024 and has the existing PMS-DB-003 completeness gap |
| `Database.gs:1590-1619` — `recalculateProjectProgressEngine_` | Resolves a Sub Task parent using `Parent_Type` and permits Module or Activity parent types when ancestry fields match; it does not require the parent to be a Task | Inconsistent permissive consumer |
| `Governance.gs:1251-1263` — Quality Acceptance | Resolves a Sub Task's stored parent type and validates denormalized ancestry, but does not require its parent type to be Task | Can accept a legacy invalid direct-parent Sub Task as an acceptance target |
| `EVM.gs:232-245` — EVM evidence reference validation | Resolves Sub Task parent using stored/fallback parent type and validates ancestry, but does not require its parent type to be Task | Can accept a legacy invalid direct-parent Sub Task as an evidence target |
| `Code.gs:10342-10411` — execution CPM summary | Builds Sub Task nodes when parent type is Module, Activity or Task | Can include invalid direct-parent Sub Tasks in CPM output |
| `index.html` / `Presentation.html` hierarchy tree | Retains display branches for Sub Tasks directly under Module or Activity | Legacy rows can be displayed as if valid |

The same invalid legacy record may therefore be rejected by the pure hierarchy calculator and schema diagnostic, but accepted by the transactional progress recalculator, Quality Acceptance, EVM evidence validation and CPM summary. This is a source-level contract inconsistency. No live row is known to exhibit it.

## 3. Finding WBS-R-026 — P1

**Title:** Sub Task immediate-parent rule is not enforced consistently across all consumers.

**Impact**
- Progress roll-up can differ depending on which calculation path is used.
- Quality Acceptance can accept a node that violates the canonical hierarchy.
- EVM evidence can validate a node that the canonical progress calculator rejects.
- CPM may display a direct-parent Sub Task as a valid schedule node.
- UI may display legacy invalid relationships without an explicit reconciliation warning.

**Recommendation**
Create one shared strict canonical hierarchy resolver and use it in every write and read path:
1. A Sub Task is valid only when its immediate parent is exactly one active same-Project Task.
2. Its `Parent_Type` must be `SUB_ACTIVITY` and `Parent_ID` must equal `Sub_Activity_ID`.
3. Its stored Activity and Module ancestry must match the resolved Task → Activity → Module chain.
4. The Project_ID at every level must match the selected Project.
5. Archived or missing parent nodes invalidate the relationship.
6. Quality Acceptance and EVM evidence must reject an invalid parent chain even when all denormalized ancestor fields happen to match.
7. CPM and every progress calculation path must use the same strict resolver and produce the same valid-node set.
8. Legacy invalid rows must be reported/quarantined for explicit reparenting or correction. Do not silently manufacture a Task parent or reinterpret the record as a valid Sub Task.

The legacy resolver may remain only in a read-only compatibility/reporting adapter while migration is pending. It must not be used to authorize new writes, acceptance, evidence or canonical schedule calculation.

## 4. Required regression additions

Extend Document 111 with the following cases:

| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-PARENT-001 | New Sub Task with Task parent and matching ancestry | Accept |
| HIER-PARENT-002 | New Sub Task with Activity parent | Reject |
| HIER-PARENT-003 | New Sub Task with Module parent | Reject |
| HIER-PARENT-004 | Legacy Sub Task with direct Activity parent is loaded by WBS reader | Flag as invalid; do not present as a valid canonical node |
| HIER-PARENT-005 | Same invalid legacy row is processed by pure progress calculator and transactional recalculator | Both reject/quarantine consistently |
| HIER-PARENT-006 | Quality Acceptance targets invalid direct-parent Sub Task | Reject |
| HIER-PARENT-007 | EVM evidence targets invalid direct-parent Sub Task | Reject |
| HIER-PARENT-008 | CPM summary processes invalid direct-parent Sub Task | Exclude from valid CPM graph and return reconciliation issue |
| HIER-PARENT-009 | Archive/restore targets invalid direct-parent Sub Task | Block until ancestry is reconciled |
| HIER-PARENT-010 | Export includes invalid legacy row | Preserve source values but mark as invalid/quarantined; never relabel as a valid canonical Sub Task |

## 5. Finding and duplicate control

This is a distinct enforcement-consistency issue. It extends the existing PMS-SCH-001 summary/leaf concern but is not a duplicate of it:
- PMS-SCH-001 remains focused on CPM summary nodes versus executable leaf nodes.
- WBS-R-026 is focused on the strict immediate-parent invariant being applied inconsistently across progress, Quality Acceptance, EVM and CPM.

The invalid direct-parent data condition must also be included in PMS-DB-003's hierarchy diagnostic completeness tests. Do not create another duplicate-ID finding.

## 6. Work-package status

WP-01 remains **OPEN**. This finding must be incorporated into the consolidated matrix, shared hierarchy resolver design, migration quarantine report and regression acceptance matrix before the hierarchy work package can close.

**No application source edit, test execution, migration, live-data inspection, TEST write, deployment, merge or production change was performed or authorized by this document.**
