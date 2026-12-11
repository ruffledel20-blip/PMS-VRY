# 87 — Project and Five-Level Hierarchy Writer/Reader/UI Caller Matrix — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — field-level writer/reader/caller matrix  
**Review type:** Read-only source and UI caller census  
**Status:** First-pass static matrix; live rows and runtime behavior NOT VERIFIED.

## 1. Scope

Reviewed current source/callers:
- Code.gs
- Database.gs
- DatabaseSchemaManifest.gs
- ExecutionHierarchyProgress.gs
- Governance.gs
- EVM.gs
- ChangeSet.gs
- Security.gs
- index.html
- Presentation.html

Focus: Project, Module, Activity, Task, Sub-Task IDs and ancestry; progress; quality; EVM; schedule; archive/restore; reports/exports.

No live spreadsheet, Project or execution row was inspected. No Apps Script function or browser workflow was executed. No source or data changed.

## 2. Canonical entity and storage mapping

| Canonical entity | Current physical table | Current primary ID | Principal writer |
|---|---|---|---|
| Project | Projects | Project_ID | apiCreateProject / apiUpdateProject |
| Module | Main_WBS | Main_WBS_ID | apiSaveMainWbs |
| Activity | Activities_Schedule | Activity_ID | apiSaveActivity |
| Task | Sub_Activities | Sub_Activity_ID | apiSaveSubActivity |
| Sub-Task | Tasks | Task_ID | apiSaveTask |

The physical Tasks sheet is the Sub-Task table. The field Sub_Activity_ID is Task identity in Sub_Activities and a Task foreign key in Tasks; Task_ID is Sub-Task identity in Tasks. Preserve table-aware mappings and never global-replace.

## 3. Writer and lifecycle matrix

| Entity | Create/update | Archive/restore | Delete/reference protection | Key controls |
|---|---|---|---|---|
| Project | Code.gs apiCreateProject, apiUpdateProject | apiArchiveProject | Project archive preserves child data; hard delete path is separate/guarded | Lock, Projects permission, duplicate ID, field allowlist, validation, creator assignment, audit, compensation |
| Module | apiSaveMainWbs | apiSetWbsRecordArchived(recordType=main) | apiDeleteWbsRecord | WBS permission, Project ownership, active Project, WBS_Code uniqueness, child/reference checks, audit/progress rollback |
| Activity | apiSaveActivity | apiSetWbsRecordArchived(recordType=activity) | apiDeleteWbsRecord | Schedule permission, same-Project active Module, predecessor/cycle checks, reparent safety, dependency/progress compensation |
| Task | apiSaveSubActivity | apiArchiveExecutionRecord(recordType=SUB_ACTIVITY) | governed reference guards in archive/delete helpers | Privileged WBS role, same-Project Activity parent, resolved Module ancestry, reparent safety, progress rollback |
| Sub-Task | apiSaveTask | apiArchiveExecutionRecord(recordType=TASK) | governed reference guards in archive/delete helpers | Privileged WBS role, Parent_Type/Parent_ID resolves Task, full ancestry check, parent/child constraints, progress rollback |

Preserve lock boundaries, role checks, parent resolution, archive guards, immutable IDs, audit, readback, progress recalculation and compensation.

## 4. Read/API/UI caller matrix

### 4.1 Project Register and Project scope
- Code.gs apiGetBootstrapData returns Project/user context and assigned Project IDs.
- Security.gs buildAuthenticatedUserContext_ derives the authenticated user and assigned Project set; assertProjectAssignment_ enforces Project membership.
- Code.gs apiGetPortfolioData, apiGetExecutiveDashboardData, apiGetPortfolioControlsSummary and apiGetProjectControlsInputs read Project and related module records under role/module scope.
- Both index.html and Presentation.html contain Project Register create/edit/archive callers through the Project APIs (detailed UI parity is in Document 60).
- Project_ID is the parent ownership key across all execution tables; never rely on UI-selected Project alone.

### 4.2 Module and Activity
- index.html and Presentation.html call apiSaveMainWbs and apiSaveActivity.
- Schedule/Gantt readers load Module/Activity rows and dependencies; apiGetProjectControlsInputs returns mainWbs and activities when WBS_Schedule view is allowed.
- Code.gs apiCreateProjectBaseline snapshots Module/Activity/Task/Sub-Task and active dependencies.
- CSV schedule export includes current physical entity types MAIN_WBS, ACTIVITIES, SUB_ACTIVITIES and TASKS with legacy storage labels.
- apiGetProjectModuleReportData has a separate module-key map and Project filter; it is not interchangeable with CSV export.

### 4.3 Task and Sub-Task
- Both HTML templates call apiSaveSubActivity for UI kind SUB_ACTIVITY (actual entity Task).
- Both HTML templates call apiSaveTask for UI kind TASK (actual entity Sub-Task).
- Both templates call apiArchiveExecutionRecord with legacy type tokens SUB_ACTIVITY and TASK.
- Code.gs resolveExecutionParent_ resolves MAIN_WBS, ACTIVITY and SUB_ACTIVITY (Task) parent types. Sub-Task save imposes the stricter immediate-parent rule: only a Task parent is valid.
- Task/Sub-Task are included in baseline snapshots, Project Controls inputs, CPM summary, archive/reference checks and schedule CSV export.
- Legacy function and type names must remain behind adapters until all direct and indirect callers are migrated.

## 5. Progress workflow matrix

| Path | Current behavior | Contract consequence |
|---|---|---|
| Daily Progress Log UI | index.html and Presentation.html provide Activity/Module references and call apiSaveProgressLog | Activity-only current caller contract |
| apiSaveProgressLog | Saves Project/Module/Activity scope; supports submit/review states; Project Team Member self-record restrictions; reviewer controls schedule synchronization | No direct Task/Sub-Task node type/ID contract |
| Execution progress calculator | ExecutionHierarchyProgress.gs calculates parent roll-up for Activity/Task/Sub-Task according to Project method and validates ancestry | Pure calculation capability does not create a Team Member submission path |
| Task/Sub-Task save APIs | apiSaveSubActivity/apiSaveTask require privileged WBS role | Does not satisfy H-DEC-11 Team Member child reporting |

**PMS-REL-006 remains:** implement versioned execution-node type + ID, complete ancestry, assignment scope, evidence and approval separation; preserve Activity logs and no-double-counting roll-up.

## 6. Quality workflow matrix

| Path | Current references | Gap/contract |
|---|---|---|
| apiSaveQualityInspection | Activity_ID + WBS_ID | H-DEC-12 direct Task/Sub-Task references missing |
| apiCreateQualityNcr | Inspection_ID + Activity_ID + WBS_ID | H-DEC-12 direct Task/Sub-Task references missing; linked Inspection ancestry not compared |
| apiCreateQualityAction | NCR_ID | Keep NCR-linked workflow; owner identity validated |
| apiRecordQualityAcceptance | Exactly one Activity, legacy Task or legacy Sub-Task; stores Execution_Node_Type/ID and WBS_ID | Child ancestry checked; WBS_ID must equal node Module ancestry (PMS-REL-005) |
| EVM EV evidence | Activity_ID, Sub_Activity_ID=Task, Task_ID=Sub-Task, WBS_ID and optional Source_Acceptance_ID | Validates Project, ancestry, accepted status and matching source references |

H-DEC-12 is approved; schema/API remediation remains pending under PMS-REL-004. Quality Acceptance's WBS mismatch is separate PMS-REL-005. Quality Action owner/NCR raiser self-verification is PMS-QUAL-001.

## 7. Schedule, CPM and baseline matrix

- apiSaveExecutionDependency resolves predecessor/successor nodes within Project, validates FS/SS/FF/SF and lag/lead, blocks self/cycles/duplicates and preserves independently managed relationships.
- buildAppsScriptExecutionCpmSummary_ adds active Activity, Task and Sub-Task records as separate CPM nodes; parent metadata is not converted to summary roll-up constraints.
- apiGetProjectControlsInputs and Gantt/report readers consume the CPM result.
- apiCreateProjectBaseline captures Project hierarchy, dependencies and calendar basis.
- Project_Baselines snapshots include Project-owned hierarchy rows including archived rows; active dependency capture differs. Policy acceptance remains open.
- Calendar assignment Effective_From timezone and summary dependency behavior remain open.

**PMS-SCH-001 remains:** the CPM graph can schedule parent and descendant nodes independently. Design a two-layer executable-leaf/summary model before implementation; do not simply remove parent nodes or sum child durations.

## 8. Archive, restore, delete and cross-module references

- Module archive blocks active Activity/Task/Sub-Task descendants and cross-module references.
- Activity archive blocks active Task/Sub-Task descendants and governed references.
- Task archive blocks active Sub-Tasks and dependent Progress/Quality/Acceptance/NCR/EVM/Unified Action/dependency references.
- Sub-Task restore resolves Parent_Type/Parent_ID and verifies stored ancestry.
- Hard delete paths invoke cross-module reference safety and guarded rollback/progress recalculation.
- PMS-DATA-020 remains: archiveFlag is not strictly Boolean-validated at three endpoints; current UI passes Boolean.
- PMS-DB-003 remains: read-only hierarchy diagnostics can miss blank/duplicate IDs because Map indexing may overwrite duplicates.

Do not delete, rename or reparent records until every reference and historical export is mapped.

## 9. Report, export and API contract consumers

- Project Controls inputs include Module, Activity, Task, Sub-Task, dependencies, baselines, financial items and Quality Acceptance according to module permissions.
- CSV schedule export uses legacy table keys and record labels; preserve canonical entity mapping in export metadata.
- Project module report endpoint uses separate field mapping and scope rules.
- Portfolio controls summary reads Activity, Task and Sub-Task baseline comparisons; CPM and summary roll-up must be consistent across Gantt, reports, exports and EVM.
- Security.gs request/response schemas and API allowlist must be migrated alongside every canonical endpoint alias.
- Both HTML templates must be parity-tested; Presentation.html has a distinct compatibility path for some Project record shapes.

## 10. Existing findings and decisions reaffirmed

- H-DEC-11 approved; PMS-REL-006 remains open.
- H-DEC-12 approved; PMS-REL-004 remains open.
- PMS-REL-005 Quality Acceptance WBS/node ancestry.
- PMS-NAME-001/002 legacy IDs/API/type names.
- PMS-DB-002 storage mapping; PMS-DB-003 read-only duplicate-ID diagnostic gap.
- PMS-DATA-017 Module Sequence coercion; PMS-DATA-020 archive Boolean; PMS-DATA-021 Project_Role overwrite.
- PMS-SCH-001 parent/descendant CPM scheduling.
- PMS-SEC-008 Assigned_Role authorization mismatch; role semantics must remain aligned with Document 72.

No new finding is added by this matrix pass.

## 11. Remaining caller-matrix work

1. Complete exact per-field writer/reader references for Project and all four hierarchy tables, including import/migration/bootstrap, backup/restore, formulas and every report.
2. Trace all status/date/numeric fields through all writers and readers, including Gantt quick edits and bulk/admin paths.
3. Complete canonical endpoint/API schema mapping and legacy wrapper deprecation criteria.
4. Complete cross-module references for every hierarchy ID in Quality, EVM, workload, procurement, financial, risks, issues, permits, documents, unified actions, dependencies and presentations.
5. Add offline fixtures for all hierarchy depths, duplicate IDs, cross-Project ancestry, archived parents, unsafe reparent, no-double-counting and role boundaries.
6. Only after full mapping, mark fields Ready for TEST contract where evidence is complete.

## 12. Safety

Read-only static source/caller matrix. No live rows, formulas, spreadsheet, runtime, Script Properties, triggers, deployment or production configuration were accessed or changed. No source code or data changed.
