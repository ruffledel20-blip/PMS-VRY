# PMS-VRY Archive, Restore, and Delete Lifecycle Review

**Reviewed ref:** `audit/repository-review`  
**Method:** Static review of hierarchy/project archive and delete functions in `Code.gs`, with schema/API context. No live records were changed.

## 1. Existing lifecycle protections worth preserving

The inspected code includes several useful safeguards:

- Project archive/restore is a soft-archive operation using `Is_Archived`, project status preservation from audit history, a mutation lock, and audit logging.
- Module and Activity archive operations block archiving when active descendants remain.
- Task and Sub-Task archive operations use a separate endpoint, enforce project ownership and active project state, and check child/reference dependencies.
- Restore operations re-resolve parent ancestry and reject restoration under missing, archived, or inconsistent parents.
- Cross-module records such as progress updates, Quality inspections/NCRs, Quality Acceptance, Unified Actions, Earned Value evidence, and schedule dependencies can block archiving.
- Hard-delete operations for Module and Activity call change-set deletion safety checks, use audited deletion with rollback support, and recalculate progress.
- Archive/restore mutations use ScriptLock and audit records; progress recalculation failures attempt compensating rollback.

These are business controls, not obsolete complexity. Any lifecycle redesign must retain them.

## 2. Lifecycle API split and legacy naming

The hierarchy lifecycle is currently divided between two API families:

| Entity | Existing archive/restore endpoint | Existing type value |
|---|---|---|
| Project | `apiArchiveProject()` | Boolean archive flag |
| Module | `apiSetWbsRecordArchived()` | `main` |
| Activity | `apiSetWbsRecordArchived()` | `activity` |
| Task | `apiArchiveExecutionRecord()` | `SUB_ACTIVITY` |
| Sub-Task | `apiArchiveExecutionRecord()` | `TASK` |

Hard deletion is currently exposed through `apiDeleteWbsRecord()` for Module and Activity only. Task and Sub-Task use the separate execution archive endpoint in the reviewed code.

The API names, type tokens, response `recordType`, audit module names, and error messages do not yet consistently use canonical hierarchy entity names. This is a migration and maintainability risk, not proof of an access-control bypass.

## 3. Key migration hazards

- Do not replace `SUB_ACTIVITY` with `TASK` globally. The current endpoint uses the old token to mean Task, while other places may use it as a literal stored parent type.
- Do not replace `TASK` with `SUB_TASK` globally. Current `Task_ID` identifies Sub-Task in the old storage model, but some other tables may use Task semantics.
- Preserve the different reference checks by entity. Module/Activity archive checks and Task/Sub-Task archive checks cover overlapping but not identical tables and relationship columns.
- Preserve project ownership checks, parent ancestry checks, lock scope, audit action names/history, compensation paths, and progress recalculation.
- Before any delete or archive policy change, inspect every UI button, menu, RPC wrapper, API allowlist/schema, and integration caller.

## 4. Recommended canonical lifecycle contract

Introduce a single documented entity vocabulary and endpoint contract using canonical entity keys: `PROJECT`, `MODULE`, `ACTIVITY`, `TASK`, and `SUB_TASK`. The user-facing labels remain Project, Module, Activity, Task, and Sub-Task.

During migration:
1. Keep old endpoints/tokens as compatibility adapters.
2. Normalize old tokens to canonical entity keys at one boundary.
3. Route canonical and legacy calls through the same tested lifecycle service.
4. Preserve all existing safety checks and audit-history compatibility.
5. Add endpoint tests for each entity, archive and restore, parent/child rules, foreign references, authorization, progress recalculation, and rollback.
6. Retire old tokens only after caller inventory, TEST migration, and explicit approval.

Hard delete versus archive should remain a separate policy decision. Do not expand hard-delete availability merely to make the APIs symmetrical.

## 5. Status

Static review found substantial existing protections and inconsistent lifecycle naming. No archive, restore, delete, or data operation was executed. Further caller tracing and TEST verification are required before implementation.


## Archive Boolean validation refinement — Document 65

Document 65 confirms archiveFlag is used via JavaScript truthiness in apiArchiveProject, apiSetWbsRecordArchived and apiArchiveExecutionRecord. The UI sends Boolean values, but the server boundary does not reject nonempty strings such as "false". PMS-DATA-020 is added. Recommended fix is strict Boolean validation, not coercion; no code has been changed.
