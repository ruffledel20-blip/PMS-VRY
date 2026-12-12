# PMS-VRY Canonical Schema Migration Plan

**Status:** DESIGN NOT STARTED — no migration authorized or executed.

## 1. Preconditions

Do not write migration code or alter runtime schema until:
- canonical JSON schema and data dictionary are complete and approved;
- every legacy table, header, ID, foreign key, status, enum, configuration and consumer is inventoried;
- collision handling and row-level reconciliation rules are defined;
- backup, verification, rollback and TEST acceptance procedures are documented.

## 2. Known legacy-to-canonical entity mapping

| Legacy physical tab | Legacy ID | Canonical entity | Canonical physical tab | Canonical ID |
|---|---|---|---|---|
| Projects | Project_ID | Project | Projects | Project_ID |
| Main_WBS | Main_WBS_ID | Module | Modules | Module_ID |
| Activities_Schedule | Activity_ID | Activity | Activities | Activity_ID |
| Sub_Activities | Sub_Activity_ID | Task | Tasks | Task_ID |
| Tasks | Task_ID | Sub-Task | Sub_Tasks | Sub_Task_ID |

This is an entity-level mapping only. Full field-by-field and reference mapping remains outstanding.

## 3. Critical physical collision

The existing legacy `Tasks` tab stores logical Sub-Task rows. The target canonical `Tasks` tab must store legacy `Sub_Activities` rows (logical Task). Therefore, direct rename of `Sub_Activities` to `Tasks` or reuse of the existing `Tasks` name without staging is unsafe.

A collision-safe design must preserve the original sources, copy/transform into isolated staging targets, verify row counts/IDs/foreign keys and reconciliation outcomes, and only then perform an approved controlled switch. The precise technical sequence must be finalized after full database inventory.

## 4. Required migration phases

1. Read-only inventory and baseline snapshot.
2. Canonical schema and field mapping approval.
3. Isolated staging schema creation.
4. Deterministic transformation with source-to-target traceability.
5. Referential integrity and duplicate/ambiguous ID checks.
6. Row counts, key-set comparisons, hashes and business-rule reconciliation.
7. Exception register for invalid or ambiguous legacy records; no silent correction.
8. TEST application binding and end-to-end workflow validation.
9. Rollback rehearsal and sign-off.
10. Separate production authorization and controlled execution plan.

## 5. Prohibited actions

- No production mutation during audit/design.
- No direct in-place table rename where names collide.
- No ID regeneration unless explicitly approved and all references are mapped.
- No global find/replace.
- No automatic status normalization.
- No silent orphan repair or inferred parent reassignment.
- No paid migration service or external paid dependency.

## 6. Required evidence before production

- Approved canonical manifest and field dictionary.
- Source and target row counts by entity.
- ID/key preservation report.
- Foreign-key reconciliation report.
- Exception and manual-review register.
- Workflow and regression test results.
- Backup and rollback evidence.
- Explicit user authorization for production.
