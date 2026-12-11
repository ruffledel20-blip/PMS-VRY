# 110 — Canonical Project and Execution Hierarchy Consolidated Field, API and Consumer Matrix

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Source basis:** Documents 30, 31, 36, 43, 55, 67-69, 72, 80, 87, 88, 92, 95, 97, 102-109, 112, 114-119 and source files on `audit/repository-review`  
**Status:** Consolidated working matrix; not yet exhaustive/approved for implementation; WP-01 remains OPEN  
**Review type:** Cross-source field, writer, reader, API, UI, permission, archive, report, export, diagnostic and migration reconciliation  
**Safety:** Documentation only. No source, schema, live data, Script Properties, triggers, deployments, TEST or production settings were changed or executed.

## 1. Purpose and authority

This document consolidates the Project and Execution Hierarchy findings and caller maps into one working reference. It is intended to prevent repeated rediscovery, conflicting field mappings and omissions between backend, UI, reports, exports and migration planning.

Authority order:
1. Owner-approved business decisions: Document 67 (H-DEC-11/H-DEC-12) and Document 95 (P0-D-04).
2. Delegated technical decision authority: Document 68.
3. Canonical schema source decision: Document 69.
4. H-DEC technical recommendations: Document 108.
5. Source reconciliation passes: Documents 103-109.
6. Earlier field/caller matrices remain evidence snapshots; stale decisions are not authoritative where superseded by the later documents above.

This matrix is a working consolidation, not a declaration that all 771 fields or every indirect consumer are fully reconciled.

## 2. Canonical hierarchy and current physical storage

Canonical business hierarchy:

**Project → Module → Activity → Task → Sub Task**

| Canonical entity | Current physical table | Current primary ID | Current parent field(s) | Canonical target table / ID | Required parent rule |
|---|---|---|---|---|---|
| Project | Projects | Project_ID | — | Projects / Project_ID | Root |
| Module | Main_WBS | Main_WBS_ID | Project_ID | Modules / Module_ID | Project |
| Activity | Activities_Schedule | Activity_ID | Main_WBS_ID | Activities / Activity_ID | Module |
| Task | Sub_Activities | Sub_Activity_ID | Activity_ID; Main_WBS_ID ancestry | Tasks / Task_ID | Activity |
| Sub Task | Tasks | Task_ID | Parent_Type + Parent_ID; Sub_Activity_ID, Activity_ID and Main_WBS_ID ancestry | Sub_Tasks / Sub_Task_ID | Task |

**Critical table collision:** the current physical `Tasks` table contains Sub Tasks. The target canonical `Tasks` table must contain current `Sub_Activities` records. This requires staging and controlled migration; never rename the existing `Tasks` tab directly over the target table.

**Table-aware ID rules:**
- `Sub_Activities.Sub_Activity_ID` is a Task ID.
- `Tasks.Task_ID` is a Sub Task ID.
- `Tasks.Sub_Activity_ID` is the parent Task foreign key.
- Quality/EVM `Sub_Activity_ID` references a Task; Quality/EVM `Task_ID` references a Sub Task.
- `WBS_ID` in the reviewed Quality/EVM paths refers to a Module.
- No global find/replace or ID regeneration is permitted.

## 3. Entity writer/reader/API/consumer matrix

| Entity | Primary writers | Principal readers / consumers | Main cross-module references | Lifecycle / controls |
|---|---|---|---|---|
| Project | `apiCreateProject`, `apiUpdateProject` | Project Register, Portfolio, Project Overview, Executive Dashboard, Client Deck, baseline snapshot, reports/exports | Project_ID is root scope for every child and module record | Project archive/restore is separate from ordinary edit; child records retained; hard delete guarded |
| Module | `apiSaveMainWbs` | `apiGetProjectWbsAndSchedule`, `apiGetGanttAndBaselines`, `apiGetProjectOverviewData`, `apiGetProjectControlsInputs`, `apiGetPortfolioControlsSummary`, schedule CSV, baseline snapshot, Client Deck | Progress_Updates.Main_WBS_ID; Weekly_Reports.Main_WBS_ID; Team_Workload.Main_WBS_ID; Procurement_Logistics.Main_WBS_ID; Financial_Monitoring.Main_WBS_ID; Milestones/Deliverables.Main_WBS_ID; Permits/Risks/Issues/Repository_Links/Approvals.Related_Main_WBS_ID; Quality/EVM.WBS_ID | Module archive/delete checks active descendants and cross-module references; WBS_R-010 permission mismatch; WBS-R-021 legacy Parent_WBS_ID |
| Activity | `apiSaveActivity` | WBS/Gantt, Project Overview, Project Controls, Portfolio, CPM, baseline, schedule CSV, Client Deck, Project reference directory | Progress_Updates.Activity_ID; Quality_Inspections.Activity_ID; Quality_NCR.Activity_ID; Quality_Acceptance.Activity_ID; EVM evidence Activity_ID; schedule dependencies; Unified Actions WBS_Schedule source | Activity parent Module must be active and same Project; Activity-specific predecessor compatibility; archive/delete reference checks |
| Task | `apiSaveSubActivity` | WBS/Gantt, CPM, progress roll-up, baseline, Project Controls, Portfolio, schedule CSV | Tasks.Sub_Activity_ID parent; Progress/Quality/EVM child references; typed dependencies; Quality Acceptance execution node | Parent Activity only; Task archive blocks active Sub Tasks and references |
| Sub Task | `apiSaveTask` | WBS/Gantt, CPM, progress roll-up, baseline, Project Controls, Portfolio, schedule CSV | Progress/Quality/EVM Task_ID; Quality Acceptance typed node; typed dependencies; assignment identity | Parent Task only; User_ID authoritative assignee; WBS-R-011; archive/restore validates parent and ancestry |

### 3.1 Canonical hierarchy writer rules

- Module writer must enforce Project ownership, immutable ID, Module name/code rules and canonical sequence/status/date/weight contracts.
- Activity writer must enforce one active same-Project Module parent, immutable ID, dependency and reparent constraints.
- Task writer must enforce one active same-Project Activity parent and derive Module ancestry.
- Sub Task writer must enforce one active same-Project Task parent and derive Activity/Module ancestry. It must reject direct Module or Activity parents. One shared strict hierarchy resolver must enforce this same rule in progress recalculation, Quality Acceptance, EVM, CPM, archive/restore and exports; legacy invalid rows are quarantined (WBS-R-026).
- All writers must use the approved Project Assignment permission resolver in Document 118 and independent business workflow constraints; fixed-role helpers must not confer authorization. All execution-node readers/writers use the shared strict resolver contract in Document 117.
- All writer updates preserve existing values when a field is omitted and clear only nullable fields when explicitly requested.
- Every mutation retains lock, audit, readback, progress recalculation and guarded compensation.

## 4. Cross-module reference matrix

| Table / workflow | Current hierarchy fields | Current granularity | Target contract |
|---|---|---|---|
| Progress_Updates | Main_WBS_ID, Activity_ID | Module + Activity | H-DEC-11 typed Execution_Node_Type/ID plus complete ancestry; retain legacy Activity logs |
| Weekly_Reports | Main_WBS_ID | Module | Keep Module association where report is Module-scoped |
| Quality_Inspections | WBS_ID, Activity_ID | Module + Activity | H-DEC-12 exactly one Activity/Task/Sub Task + ancestry |
| Quality_NCR | WBS_ID, Activity_ID, Inspection_ID | Module + Activity + Inspection | H-DEC-12 same node/ancestry as linked Inspection |
| Quality_Actions | NCR_ID | NCR-linked | Retain NCR as authoritative source; no duplicate execution-node ID required |
| Quality_Acceptance | WBS_ID, Activity_ID, Sub_Activity_ID, Task_ID, Execution_Node_Type/ID | Module + typed Activity/Task/Sub Task | Preserve exactly-one-node and leaf/accepted-quantity rules; fix/retain Module ancestry match (PMS-REL-005) |
| EVM_Earned_Value_Evidence | WBS_ID, Activity_ID, Sub_Activity_ID, Task_ID, Source_Acceptance_ID | Module + execution node + optional Acceptance | Preserve typed ancestry, Project and source Acceptance checks |
| Team_Workload | Assigned_Project_ID, Main_WBS_ID | Project + optional Module | Employee_ID distinct from User_ID; Module reference only where work assignment is Module-scoped |
| Procurement_Logistics | Main_WBS_ID | Optional Module | Keep Module association; strict Project/active Module validation |
| Financial_Monitoring | Main_WBS_ID | Optional Module | Keep Module association; strict Project/active Module validation |
| Milestones | Main_WBS_ID | Module | Keep Module association |
| Deliverables | Main_WBS_ID | Module | Keep Module association |
| Permits | Related_Main_WBS_ID | Related Module | Keep Module association |
| Risks | Related_Main_WBS_ID | Related Module | Add typed execution link only if the Risk is specifically about one execution node |
| Issues | Related_Main_WBS_ID | Related Module | Add typed execution link only if the Issue is specifically about one execution node |
| Repository_Links | Related_Main_WBS_ID | Related Module | Keep Module association; typed execution link only for a defined record purpose |
| Approvals | Related_Main_WBS_ID | Related Module | Keep Module association; do not conflate with Change_Approvals |
| Unified_Actions | Source_Module + Source_Record_ID | Activity WBS_Schedule source currently | Preserve typed source pair; extend to Task/Sub Task only with exact source type and archive checks |
| Schedule_Dependencies | Predecessor_ID, Successor_ID | Activity/Task/Sub Task IDs inferred by unique match | Canonical Predecessor_Type/ID and Successor_Type/ID; no cross-table ID guessing |
| Project_Baselines | Snapshot_JSON | Project-wide hierarchy snapshot | Versioned immutable snapshot with canonical IDs, parent/ancestry, archived-row policy and calendar provenance |

Do not force every registry record to reference a Task or Sub Task. Module-level links are appropriate where the record concerns an entire Module. Execution-linked records require an explicit typed node contract.

## 5. Schedule, progress and baseline contract

### 5.1 Progress
- H-DEC-11 is owner-approved.
- Lowest applicable reporting node: Sub Task if present; otherwise Task; otherwise Activity.
- Submission, approval and applied/calculated progress are separate.
- Preserve reported leaf inputs; derive parent progress from immediate children only.
- Do not double-count parent and descendant progress.
- Project method and field prerequisites are defined in Document 108; no fallback when data is missing/ambiguous.
- Current Progress Log UI/API remains Module/Activity-only (PMS-REL-006).

### 5.2 Dependencies and CPM
- Current dependency writer resolves one matching Activity/Task/Sub Task ID within Project and rejects ambiguity, self-links, cycles and duplicates.
- Canonical dependencies must persist typed predecessor/successor entity type and ID.
- CPM currently treats Activity, Task and Sub Task as independent CPM nodes without complete summary/leaf semantics (PMS-SCH-001).
- CPM, transactional progress recalculation, the pure calculator, Quality Acceptance and EVM evidence must use the same strict resolver defined in Document 117. All must reject Sub Tasks with direct Module/Activity parents, even if denormalized ancestry fields match (WBS-R-026). Legacy direct-parent Sub Tasks are quarantined, not accepted as valid canonical nodes.
- Activity legacy predecessor columns are compatibility inputs only; normalized Schedule_Dependencies is the single canonical relationship source.

### 5.3 Calendar and baseline
- Calendar versions and definitions are immutable and hash-verified.
- Baseline snapshots retain calendar ID, version, assignment version and definition hash.
- WBS reader currently reports calendarApplied=false while Gantt reader separately applies calendar mapping (WBS-R-019).
- Baseline snapshot currently includes all Project hierarchy rows (including archived rows) but only active dependencies. **Recommended baseline contract:** retain all hierarchy rows with their archive state and include all dependency rows with their active/inactive state in the immutable snapshot; CPM uses active rows only. This preserves a complete point-in-time audit while keeping the active schedule graph clean. Verify snapshot size and reader behavior in TEST before adopting.
- Duration target contract: integer working days, inclusive date range, assigned Project Calendar; zero reserved for zero-duration markers; lag/lead signed whole working days.
- No silent default calendar.

## 6. API and UI contract matrix

### 6.1 Main hierarchy API endpoints

The target request/response contracts and compatibility rules are specified in Document 119.

| API | Current role | Contract status |
|---|---|---|
| `apiSaveMainWbs` | Module create/update | Request schema omits optional Main_WBS_ID update field |
| `apiSaveActivity` | Activity create/update | Request schema omits optional Activity_ID update field |
| `apiSaveSubActivity` | Task create/update | Request schema omits optional Sub_Activity_ID update field |
| `apiSaveTask` | Sub Task create/update | Request schema omits optional Task_ID update field; parent is Task only |
| `apiSaveExecutionDependency` | Create/update normalized dependency | Node types inferred from IDs; target must persist typed refs |
| `apiGetProjectWbsAndSchedule` | WBS/schedule reader | No explicit response schema |
| `apiGetGanttAndBaselines` | Gantt/calendar/baseline reader | No explicit response schema |
| `apiGetProjectOverviewData` | Composite Project overview | No explicit hierarchy response schema; sections independently authorized |
| `apiGetProjectControlsInputs` | Project Controls reader | No explicit response schema; legacy response keys |
| `apiGetProgressAndWeeklyReports` | Progress/Weekly Report reader | No explicit response schema; Activity-only progress selection |
| `apiSaveProjectWbsDepth` | Legacy fixed-depth no-op | Allowlisted but no browser caller; deprecate versionally (WBS-R-018) |
| `apiArchiveExecutionRecord` | Task/Sub Task archive/restore | Keep separate archive/restore action authorization |
| `apiSetWbsRecordArchived` | Module/Activity archive/restore | Keep separate archive/restore action authorization |
| `apiDeleteWbsRecord` | Module/Activity hard delete | Separate, strongly guarded capability |

WBS-R-022 records incomplete request ID validation/unknown-key handling. WBS-R-023 records missing response schema coverage. Backend Project ownership, parent ancestry and action permission checks remain authoritative.

### 6.2 UI templates
- `index.html` and `Presentation.html` share Module/Activity/Task/Sub Task save payloads and dependency save calls.
- Both Sub Task forms currently submit Assigned_To_Email but not Assigned_To_User_ID (WBS-R-011).
- Both templates save a Task/Sub Task row and then save its dependency separately; the user may receive “record saved, dependency failed” (WBS-R-012).
- Both templates use a button-triggered legacy inline entry panel today; the approved future UI direction is reusable button-triggered drawer/modal entry forms where applicable.
- Presentation.html does not expose the same Governance/Quality tabs as index.html; retain the documented difference pending template-use verification.
- All capability flags must be derived from the selected Project's permission grants, not fixed roles (WBS-R-017).

## 7. Archive, restore, delete and reference protection matrix

| Entity | Archive/restore API | Hard-delete API | Principal safeguards | Remaining target requirement |
|---|---|---|---|---|
| Project | apiArchiveProject | separate guarded path | Child records retained, archive state and status overlay, audit | Reversible archive/restore requires Projects.Can_Delete; hard delete is Administrator-only |
| Module | apiSetWbsRecordArchived(main) | apiDeleteWbsRecord(main) | Active descendants, Module-linked cross-module refs, lock, audit, rollback | Reversible archive/restore requires WBS_Schedule.Can_Delete; hard delete is Administrator-only; include every future typed reference |
| Activity | apiSetWbsRecordArchived(activity) | apiDeleteWbsRecord(activity) | Active Task/Sub Task descendants, Progress, Quality, EVM, dependency and action refs | Reversible archive/restore requires WBS_Schedule.Can_Delete; hard delete is Administrator-only; include H-DEC-11/12 typed references |
| Task | apiArchiveExecutionRecord(SUB_ACTIVITY) | guarded references / no shared hard-delete route | Active Sub Tasks, Progress, Quality, Acceptance, NCR, EVM, dependency/action refs | Reversible archive/restore requires WBS_Schedule.Can_Delete; hard delete is Administrator-only |
| Sub Task | apiArchiveExecutionRecord(TASK) | guarded references / no shared hard-delete route | Progress, Quality, Acceptance, NCR, EVM, dependency/action refs; restore validates ancestry | Reversible archive/restore requires WBS_Schedule.Can_Delete; hard delete is Administrator-only |

- Archive and restore are separate server actions but use the owner-approved `Can_Delete` grant for the relevant Project module as specified in Document 118; ordinary Edit is insufficient. In ordinary-user permission UI, label this grant `Archive/Restore` so users do not mistake it for permanent deletion. This preserves Document 95's seven-Boolean permission record without silently adding new permission columns.
- Hard delete is not granted by `Can_Delete`; it is reserved to the trusted global Administrator and remains strongly guarded. API action names may remain `archive` and `restore`, but both resolve to the same reversible lifecycle grant.
- Unknown, duplicate, conflicting or foreign Project references must block destructive actions.
- archiveFlag must be a strict Boolean at the API boundary (PMS-DATA-020); string coercion is not a substitute.
- Preserve historical references and audit lineage.

## 8. Reports, exports, imports, backup and client-facing consumers

| Consumer | Current hierarchy scope | Canonical requirement |
|---|---|---|
| Project Overview | Project + all four physical execution tables | Canonical node type/ID, ancestry and per-section permissions |
| Project Controls / Portfolio | Modules, Activities, Tasks, Sub Tasks, dependencies and baselines | Same progress, schedule and calendar contract as WBS/Gantt |
| Executive Dashboard / PMO digest | Project-level latest Progress and schedule-risk summaries | Consume approved roll-up; no independent parent/descendant aggregation |
| Project Module Report | Project/module-scoped record sets | Bind each module key to exact Project/module permission |
| Schedule CSV | Module, Activity, Task, Sub Task, dependencies, baselines, calendars, milestones, deliverables | Versioned canonical record type, typed IDs, parent mapping and calendar/baseline provenance |
| Quality/EVM CSV | Inspection/NCR/Acceptance/EVM evidence and financial rows | Preserve typed execution node and ancestry |
| Client Deck | Module/Activity and Project Controls summary | Keep as executive summary; explicit Module/Activity compatibility adapter |
| Database backup | Full spreadsheet copy | Recovery artifact only; not a hierarchy migration |
| Database import | Whole database exact tab/header replacement | Not a hierarchy migration; no parent/FK validation or canonical mapping |
| Canonical migration | Not yet implemented | Separate staging, dry-run, quarantine, validation, apply, readback and rollback process |

## 9. Schema, bootstrap and diagnostic matrix

| Component | Current behavior | Required target |
|---|---|---|
| DatabaseSchemaManifest.gs | Runtime projection; authoritativeForFreshInitialization=false; storageAlignmentStatus=PENDING; canonical JSON source absent | Complete field-level JSON authority + deterministic generated runtime projection |
| FreshDatabaseInitializer.gs | Strictly blocks until authoritative manifest, aligned mapping, 47 tabs and 44 configured keys + 3 auxiliary tabs | Regenerate counts and tables from canonical JSON; include Project_Assignment_Permissions and P0-D-04 semantics |
| FreshDatabaseAdminBootstrap.gs | Owner-only fresh/TEST bootstrap; seeds Role_Permissions; creates trusted Administrator accounts | Retain trusted global Admin bootstrap; Role_Permissions must not grant ordinary Project permissions |
| DatabaseSchemaAudit.gs | Currently blocked by fresh-init authority gate (WBS-R-024); duplicate-ID weakness already tracked by PMS-DB-003; explicit target not TEST-bound (WBS-R-025) | Separate structural audit validator, TEST-only target, full ID/FK/ancestry/archive validation |
| WbsDiagnostic.gs | Hard-coded Project and complete sample row logging (WBS-R-020) | Parameterized TEST-only, redacted, read-only aggregate diagnostic |
| InitialSetup.gs | Legacy one-time trusted Admin allowlist setup | Reconcile with single approved first-Administrator bootstrap; no duplicate/ambiguous setup paths |

## 10. H-DEC contract disposition

| Decision | Current disposition | Target contract reference |
|---|---|---|
| H-DEC-01 Sequence | Recommended — delegated PM | Positive integer sibling order, server-managed increments of 10, atomic reorder |
| H-DEC-02 Weights | Recommended — delegated PM | 0-100 decimal; method-specific sibling rules; no auto-normalization |
| H-DEC-03 Quantity/unit | Recommended — delegated PM | UOM-specific decimal precision; versioned unit catalogue; compatible-unit roll-up only |
| H-DEC-04 Duration | Recommended — delegated PM | Integer working days, inclusive, assigned immutable Project Calendar |
| H-DEC-05 Progress method | Recommended — delegated PM | Five stable method keys; preserve leaf reports; block incomplete roll-up |
| H-DEC-06 Status | Recommended — delegated PM | Four execution statuses; Activity Closed legacy-only; controlled transitions |
| H-DEC-07 Dates | Recommended — delegated PM | Strict date-only YYYY-MM-DD; blank unknown; chronology checks |
| H-DEC-08 Identity | Recommended — delegated PM | User_ID authoritative for assignments; descriptive responsibility remains text |
| H-DEC-09 Hierarchy depth | Recommended — delegated PM | Fixed five levels; no nested Modules; legacy depth endpoint no-op |
| H-DEC-10 Blank/null | Recommended — delegated PM | Omitted/null/empty/zero/false/empty JSON semantics explicitly declared |
| H-DEC-11 Progress scope | Owner-approved (Document 67) | Lowest applicable Activity/Task/Sub Task + controlled parent roll-up |
| H-DEC-12 Quality node scope | Owner-approved (Document 67) | Exactly one Activity/Task/Sub Task; linked Inspection/NCR ancestry parity |

## 11. Consolidated finding register for WP-01

| Finding | Priority | Current disposition |
|---|---|---|
| WBS-R-010 | P0 | Fixed-role/legacy permission gates remain; Project archive uses Projects.edit and WBS archive/restore use legacy Edit/role gates; map reversible lifecycle to P0-D-04 Can_Delete and hard delete to trusted Administrator only |
| WBS-R-011 | P0 | Sub Task assignment identity must resolve User_ID + active Project Assignment; both templates submit email only |
| WBS-R-012 | P1 | Child save and dependency save are separate transactions |
| WBS-R-013 | P1 | Sequence coercion/fractions and undefined ordering contract |
| WBS-R-014 | P1 | Execution status not enforced against server catalogue |
| WBS-R-015 | P1 | Date/duration validation and calendar basis inconsistent |
| WBS-R-016 | P1 | Weight/quantity contracts incomplete |
| WBS-R-017 | P1 | UI capability flags role-derived |
| WBS-R-018 | P1 | Legacy WBS-depth endpoint remains allowlisted without current browser caller |
| WBS-R-019 | P1 | WBS and Gantt calendar-applied metadata differs |
| WBS-R-020 | P2 | WBS diagnostic hard-coded Project and raw row logging |
| WBS-R-021 | P2 | Module Parent_WBS_ID field unused by active reader/writer; classify/deprecate |
| WBS-R-022 | P2 | Request schemas omit optional hierarchy update IDs and do not reject unknown keys |
| WBS-R-023 | P2 | Core hierarchy readers lack explicit response schema validation |
| WBS-R-024 | P2 | Read-only schema audit blocked by fresh-initialization authority gate |
| WBS-R-025 | P2 | Explicit audit spreadsheet ID can target non-TEST database |
| WBS-R-026 | P1 | Sub Task immediate-parent rule differs across progress, Quality Acceptance, EVM and CPM consumers |
| PMS-DB-003 | Existing | Diagnostic duplicate/blank ID gap; extend with Project FK and archived-parent checks |
| PMS-REL-004 | Existing | Quality Inspection/NCR typed node and linked ancestry parity |
| PMS-REL-005 | Existing | Quality Acceptance WBS must match execution-node Module ancestry |
| PMS-REL-006 | Existing | Progress Logs remain Activity-only despite approved lowest-node policy |
| PMS-DATA-013 | Existing | Progress Log date-only and quantity/unit semantics; prerequisite for H-DEC-11 child reporting |
| PMS-DATA-020 | Existing | archiveFlag must be strict Boolean at lifecycle endpoints |
| PMS-QUAL-001 | Existing | Quality Action owner/NCR raiser must not self-verify |
| PMS-SCH-001 | Existing | CPM parent/descendant summary versus executable leaf semantics |
| PMS-NAME-001/002 | Existing | Legacy table/field/API/type tokens require explicit adapters |

Do not assign a new ID to an existing issue merely because a later source pass adds detail. Update the original finding's evidence and acceptance criteria.

## 12. Closure criteria

WP-01 can close only when all of the following are true:

1. Every hierarchy field has a current physical source, canonical target name/type, required/null/default rule, writer, reader, API request/response, UI caller, permission, export/import mapping and lifecycle rule.
2. Every hierarchy reference in every module is mapped, including historical, inactive, archived, dependency, baseline, Quality, EVM and Unified Action records.
3. H-DEC-01 through H-DEC-10 are incorporated into the canonical dictionary and H-DEC-11/H-DEC-12 into exact API/schema/UI acceptance criteria.
4. All P0 hierarchy permission and identity findings have an approved remediation design with fail-closed behavior.
5. API request/response schemas and both HTML templates have complete contract parity.
6. Archive/restore/delete protections cover every typed current and historical reference.
7. A complete positive/negative regression matrix exists, including duplicate IDs, invalid ancestry, mixed units, missing weights, date/calendar boundaries, status transitions, dependencies, roll-up and rollback.
8. Canonical migration staging, dry-run, quarantine, readback and rollback procedures are fully specified.
9. TEST isolation is independently verified before any TEST mutation.
10. No unresolved source caller is treated as safe merely because it was not found in a static search; external integrations and live triggers remain explicit readiness checks.

## 13. Next work sequence

1. Reconcile the consolidated matrix against every source caller in Documents 87-91 and both HTML templates, with particular focus on API request/response schemas, archive/delete, import/export and the dynamic registry endpoints.
2. Complete remaining historical and inactive reference semantics and baseline snapshot archived-row policy.
3. Produce the complete positive/negative regression matrix and migration dry-run/rollback rehearsal checklist.
4. Reconcile all findings with the global MR-001 to MR-025 roadmap and P0-D-04 security workstream.
5. Keep WP-01 open until all closure criteria above are met. Do not begin canonical JSON generation, application-source implementation or database migration before the relevant gates and explicit approvals.

**No application source edit, schema generation, migration, live-data repair, TEST write, deployment, merge, production access or paid service was performed or authorized by this document.**
