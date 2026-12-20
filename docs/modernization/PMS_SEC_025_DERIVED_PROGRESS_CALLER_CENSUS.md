# WP-02 / PMS-SEC-025 — Derived Progress Writer Caller Census

**Date:** 2026-12-20  
**Authoritative branch:** `modernization/control-baseline`  
**Current branch HEAD at documentation update:** `500a114a52b8f11e195457c5de41edd74cb4df2f`  
**Source baseline:** `afa79906e183f01bd3cbc8176b5a852032262982`  
**Offline regression evidence:** GitHub Actions run [50581620311](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50581620311), SUCCESS, **340 passed / 0 failed / 0 skipped**. The source/test commit is `afa79906e183f01bd3cbc8176b5a852032262982`; subsequent changes through the current branch HEAD are documentation-only.

## 1. Scope and method

This is a static, branch-wide caller census of the private `recalculateProjectProgressEngine_()` function. The exact source baseline was searched across `Code.gs`, `Database.gs` and `ExecutionHierarchyProgress.gs`. The function is defined in `Database.gs` (line 1492); all **16 call expressions** are in `Code.gs`. No call expression was found in `ExecutionHierarchyProgress.gs`.

The 16 expressions comprise **10 primary endpoint paths** and **6 rollback/compensation paths**. The engine is not itself an authorization boundary: each public caller must authorize the initiating action and any additional source access before the first relevant read/write. This census does not invoke an endpoint or access Apps Script, Sheets, a TEST environment or live data.

## 2. Engine write-set observed in source

The engine:
- initializes preserved progress-input snapshots on Activity, Task and Sub-Task rows when `Progress_Input_Initialized` is not already true, using `Reported_Planned_Progress`, `Reported_Actual_Progress` and `Progress_Input_Initialized`;
- calculates and writes derived `Planned_Progress` / `Actual_Progress` values on Module rows and, where the execution hierarchy calculation returns updates, Activity and Task/Sub-Task rows;
- writes Project aggregate `Overall_Planned_Progress`, `Overall_Actual_Progress` and `Updated_At`;
- reads Quality Acceptance evidence only for the `Accepted Quantity-Based Accomplishment` method, validating exact execution-node identity, Project scope, ancestry, leaf status and positive finite accepted quantities.

The observed intended write scope is therefore restricted to the progress snapshot/derived progress fields and the Project aggregate timestamp. This is a source-derived description, not yet a tested exhaustive field allowlist. The complete field-level allowlist, including the precise update objects returned by `calculateExecutionHierarchyProgress_()` and `initializeExecutionProgressInputs_()`, must be asserted by offline behavior tests before the policy can be accepted.

## 3. Primary endpoint caller matrix

| Endpoint | Initiating authorization / preflight observed | Engine invocation and boundary | Census disposition |
|---|---|---|---|
| `apiSetWbsRecordArchived` | `assertPrivilegedWbsRole_(projectId, 'edit')`; active Project and record ownership checks. The same legacy Edit gate is used for archive and restore. | Recalculates after Module or Activity archive/restore; attempts rollback and recalculation if the engine fails. | Derived effect is downstream of a guarded lifecycle mutation, but the legacy role gate and missing distinct Archive/Restore grant remain under PMS-SEC-003 / DEC-013. |
| `apiDeleteWbsRecord` | `assertPrivilegedWbsRole_(projectId, 'delete')`; active Project, record ownership and cross-module deletion/reference safety. | Recalculates after Module or Activity deletion; deleted row/audit are restored and progress recalculated on failure. | Derived effect is downstream of guarded deletion; canonical action mapping and exact write-set behavior remain unaccepted. |
| `apiSaveActivity` | Update preflight includes source-era `Schedule_Activities.edit`; `assertScheduleActivityPermission_()` selects create/edit; active Project, Module ancestry, ownership and dependency authorization/validation are also checked. | Recalculates after Activity and managed predecessor-link writes; compensation restores Activity/dependency state and recalculates. | The initiating permission remains source-era/role-based rather than a proven canonical Assignment-scoped `Activities.create/edit` grant. Do not treat the engine call as closing that authorization gap. |
| `apiSaveSubActivity` | `assertPrivilegedWbsRole_()` selects legacy create/edit; active Project and immediate Activity parent ancestry are validated. | Recalculates after Task write; failed roll-up invokes mutation rollback and recalculation. | Legacy role/WBS authorization remains unresolved against canonical Task grants and the target hierarchy contract. |
| `apiSaveTask` | `assertPrivilegedWbsRole_()` selects legacy create/edit; active Project, immediate Task parent, ancestry, reparent safety and assignee validation are checked. | Recalculates after Sub-Task write; failed roll-up invokes mutation rollback and recalculation. | Legacy role/WBS authorization remains unresolved against canonical Sub-Task grants and the target hierarchy contract. |
| `apiArchiveExecutionRecord` | `assertPrivilegedWbsRole_(projectIdValue, 'edit')` for both archive and restore; active Project, record ownership, references and restored ancestry are checked. | Recalculates after Task/Sub-Task archive/restore; failed roll-up invokes mutation rollback and recalculation. | Distinct canonical Archive/Restore actions are not enforced by this legacy Edit gate; keep open under PMS-SEC-003 / DEC-013. |
| `apiRecalculateWeightedProgress` | Requires `Project_Schedule.edit` before Project read; requires `Projects.edit` before changing `Progress_Method`; requires `Quality_Management.view` before accepted-quantity source/evidence reads. | Snapshots Project/Module/Activity/Task/Sub-Task rows, recalculates and writes an audit event; catch path restores snapshots and removes only the failed audit event. | Explicit endpoint preflight is covered by TST-SEC-015 offline denial fixtures. Positive grant combinations, exact write-set, rollback/read-back and isolated TEST remain outstanding. |
| `apiQuickUpdateGanttActivity` | Requires `Activities.edit` before Activity lookup; verifies Project ownership and active state. | Recalculates after the Activity patch; rollback restores Activity, recalculates and removes only the failed audit event. | Canonical initiating Edit gate is present; derived-write positive/negative combinations and exact write-set remain untested. |
| `apiSaveProgressLog` | Requires `Progress.create/edit`; schedule synchronization is conditional on the approved/privileged apply path and separately requires `Project_Schedule.edit` plus leaf-Activity validation before Activity snapshot/write. | Recalculates only after the optional linked Activity synchronization; rollback restores Progress Log/Activity/audit and recalculates where applicable. | The separate schedule gate is present. Stable User_ID-based Progress Log edit ownership remains open under PMS-SEC-007; no delegation policy is inferred. |
| `apiReviewProgressLog` | Requires `Progress.approve`; only Approved + explicit schedule application requires `Project_Schedule.edit` and leaf-Activity validation before schedule mutation. | Recalculates after the linked Activity is written and read-back verified; failure restores the decision/Activity and recalculates. | The separate review/schedule gates are present. Full behavior and rollback acceptance remain outstanding under TST-SEC-023 and TST-SEC-015. |

## 4. Rollback / compensation caller census

The remaining six call expressions are not independent public entry points:
1. `rollbackDeletedWbsRecordAndRecalculate_` — recalculates after restoring a deleted Module/Activity.
2. `apiSaveActivity` dependency-failure compensation — recalculates after restoring Activity and dependency before-images.
3. `apiSaveActivity` audit-failure compensation — recalculates after restoring Activity/dependency state.
4. `rollbackExecutionMutationAndRecalculate_` — recalculates after restoring a Task/Sub-Task or other execution mutation.
5. `apiQuickUpdateGanttActivity` failure compensation — recalculates after restoring the Activity before-image.
6. `apiReviewProgressLog` failure compensation — recalculates after restoring the Progress decision and linked Activity.

These paths inherit the initiating endpoint's transaction/lock context; they do not independently authorize a new business action. Their rollback correctness still requires exact before/after image and no-overwrite evidence in behavioral tests. The engine also contains its own guarded rollback logic for partial derived writes.

## 5. Existing evidence and gaps

- TST-SEC-015 currently proves only denial-before-read/write for the explicit `apiRecalculateWeightedProgress()` permission preflights. It does not prove the complete caller census or exact engine write-set.
- TST-SEC-023 covers Progress approval/schedule synchronization behavior at the offline VM level, but isolated Apps Script/Sheets read-back and rollback remain untested.
- Existing hierarchy/physical tests provide adjacent coverage; they do not replace caller-by-caller authorization and derived-field allowlist tests.
- Several hierarchy callers still rely on source-era `WBS_Schedule`, `Schedule_Activities` or privileged-role checks. The canonical target is Project → Module → Activity → Task → Sub-Task, with canonical Assignment-scoped resource/action grants. Do not retrofit guessed aliases or claim these gates are equivalent to the target grant resolver.
- No source code, physical header, table, column, permission row, live record, environment or deployment was changed in this census.

## 6. Required next evidence

1. Add deterministic offline behavior fixtures for each primary caller, covering missing initiating grants, missing secondary `Project_Schedule.edit` / `Quality_Management.view` where applicable, foreign/archived/non-leaf ancestry, and denial before the first protected write.
2. Assert the engine's exact allowed field set for Project, Module, Activity, Task and Sub-Task, including initialization-only fields; prove unrelated user-entered fields are preserved.
3. Exercise each positive grant combination and prove the engine runs only after the relevant initiating action succeeds.
4. Inject engine partial-write, read-back and rollback failures; prove only exact attempted after-images are restored and foreign changes are not overwritten.
5. Keep isolated TEST verification in WP-09. Offline results do not authorize live Apps Script/Sheets or migration/deployment.
6. Reconcile findings/dependencies/tests without closing PMS-SEC-025, DEP-127, XWP-063 or TST-SEC-015 until all registered acceptance evidence is met.

**Disposition:** static caller census recorded; PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. WP-02 remains ACTIVE — AUDITING. No Work Package Exit Audit is claimed.
