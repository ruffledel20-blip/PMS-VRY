# 17 — Quality Acceptance and EVM hierarchy relationship review

**Review type:** Static source and schema inspection  
**Branch:** `audit/repository-review`  
**Scope:** Quality Acceptance and EVM Earned Value Evidence hierarchy references  
**Runtime status:** Not tested against a live Apps Script deployment or spreadsheet

## Executive observation

Quality Acceptance and EVM Evidence both persist hierarchy references using the legacy field set `Activity_ID`, `Sub_Activity_ID`, `Task_ID`, and `WBS_ID`. In the execution storage model these fields do not all correspond to the entity suggested by their ordinary-language names:

| Stored field | Current entity meaning | Canonical entity meaning |
|---|---|---|
| `Activity_ID` | Activity | Activity |
| `Sub_Activity_ID` | Task | Task |
| `Task_ID` | Sub-Task | Sub-Task |
| `WBS_ID` | Module identifier (`Main_WBS_ID`) | Module_ID |

The mismatch is material: `Task_ID` is currently the Sub-Task reference, while the Task reference is stored as `Sub_Activity_ID`. `WBS_ID` is used as a Module reference, while the execution table's Module key is `Main_WBS_ID`.

## Schema evidence

The manifest's `QUALITY_ACCEPTANCE` table declares `Activity_ID`, `Sub_Activity_ID`, `Task_ID`, `Execution_Node_Type`, `Execution_Node_ID`, and `WBS_ID`.

The manifest's `EVM_EARNED_VALUE_EVIDENCE` table declares the same four hierarchy reference fields, alongside `Source_Acceptance_ID`.

This is a cross-module contract, not merely a display-label issue. Renaming any one of these fields without coordinated mapping would affect saved evidence, accepted quantities, EVM calculations, source acceptance matching, and reports.

## EVM validation behavior observed

Static inspection of `EVM.gs` found that:

- `evmValidateEvidenceReferences_()` resolves `Activity_ID` against the Activities table.
- It resolves `Sub_Activity_ID` against the Sub_Activities table and treats it as a Task.
- It resolves `Task_ID` against the Tasks table and treats it as a Sub-Task.
- It resolves `WBS_ID` against the Main_WBS table using `Main_WBS_ID`.
- It checks project ownership, archived state, and hierarchy ancestry, including consistency between Module, Activity, Task, and Sub-Task references.
- Where available, it also invokes the execution-parent resolver and compares denormalized ancestry fields.
- Quality Acceptance references are revalidated when EV Evidence is submitted and again during approval.

These checks are important protections. They must be preserved during any canonical naming migration.

## Risk and recommendation

**Risk:** Medium — cross-module migration and data-contract risk.

The legacy names are semantically misleading and cannot be globally replaced safely. A global replacement of `Task_ID` with a Task key, for example, would incorrectly change fields that currently mean Sub-Task. Similarly, replacing `WBS_ID` without a table-specific mapping could break Module matching.

Recommended canonical contract for future interfaces:

- `Module_ID` maps to the existing Module record key `Main_WBS_ID`.
- `Activity_ID` remains the Activity key.
- `Task_ID` maps to the existing Task record key `Sub_Activity_ID`.
- `Sub_Task_ID` maps to the existing Sub-Task record key `Task_ID`.

Use explicit per-table legacy adapters and versioned API contracts. Keep existing stored columns and historical values unchanged until a TEST migration proves read/write parity and rollback. The canonical dictionary must identify each field by table and business meaning rather than by name alone.

## Required TEST verification

1. Create one TEST Project with a Module, Activity, Task, and Sub-Task.
2. Create Quality Acceptance records at each supported execution-node level.
3. Verify the stored legacy keys point to the intended records and preserve Project ownership.
4. Submit and approve EV Evidence linked to each supported node and to a Quality Acceptance.
5. Verify mismatch, archived-parent, wrong-project, missing-parent, and duplicate-source cases are rejected.
6. Confirm EVM period calculations and reports remain unchanged for equivalent source data.
7. Run migration dry-run, backup, restore, and before/after record-count and relationship comparisons before any schema write.

## Limitations

This is static inspection only. No live spreadsheet rows, deployment, Script Properties, trigger state, or runtime behavior were inspected. No source code, database, or deployment was changed.
