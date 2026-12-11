# 88 — Schedule, Governance and Change-Set Writer/Reader Caller Matrix — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — field-level writer/reader/caller matrix  
**Review type:** Read-only source and API caller census  
**Status:** First-pass static matrix; live schedule/governance records and runtime behavior NOT VERIFIED.

## 1. Scope

Reviewed Code.gs, Database.gs, Governance.gs, ChangeSet.gs, EVM.gs, Security.gs, DatabaseSchemaManifest.gs, index.html and Presentation.html. Focused on Schedule_Dependencies, Project_Baselines, Project_Calendars, Project_Calendar_Assignments, Change_Requests, Change_Approvals, Unified_Actions and general Approvals.

No live records, calendar history, baseline snapshots, approval rows, journal entries, Script Properties, triggers or deployments were inspected or changed.

## 2. Schedule Dependencies caller matrix

| Operation | Principal functions/callers | Field use and controls |
|---|---|---|
| Normalize dependency | Code.gs normalizeScheduleDependencyInput_, isActiveDependencyRecord_, wouldCreateDependencyCycle_ | Dependency_Type, Lag_Or_Lead_Days, Is_Active; FS/SS/FF/SF and whole-number lag/lead; duplicate/cycle prevention. |
| Create/update | Code.gs apiSaveExecutionDependency | Dependency_ID, Project_ID, Predecessor_ID, Successor_ID, Dependency_Type, Lag_Or_Lead_Days, Is_Active, Created_By/At, Updated_By/At, Remarks. Project permission/assignment, lock, typed node resolution, same-Project, self/cycle/duplicate checks, audit and compensation. |
| UI submit | index.html and Presentation.html handleSaveExecutionChild_ | Both call apiSaveExecutionDependency; UI has legacy entity type tokens and selected Project scope. |
| Read/Gantt | Code.gs apiGetGanttAndBaselines, apiGetProjectControlsInputs, buildAppsScriptExecutionCpmSummary_ | Reads normalized dependencies and legacy Activity predecessor fields. Normalized active records are authoritative for a successor when present. |
| Baseline | Code.gs buildProjectBaselineSnapshotUnderLock_ / apiCreateProjectBaseline | Captures active dependency records in immutable Project schedule baseline. |

**Contract gap:** Schedule_Dependencies stores predecessor/successor IDs without explicit entity-type columns. Resolver must find exactly one matching Activity/Task/Sub-Task ID in Project. Canonical contract should encode typed node references to prevent ID collisions; current ambiguity rejection remains until migration.

## 3. Calendar caller matrix

| Operation | Principal functions/callers | Field use and controls |
|---|---|---|
| Normalize/hash | Database.gs normalizeProjectCalendarDefinition_, projectCalendarDefinitionHash_ | Definition_JSON schema: Calendar_ID, version, IANA timezone, weekdays, hours/day, holidays, exceptions. Definition_Hash is SHA-256 over normalized serialization. |
| Create immutable version | Database.gs createProjectCalendarVersion_; Code.gs apiCreateProjectCalendarVersion | Calendar_Version_ID, Calendar_ID, Version, Definition_JSON, Definition_Hash, Created_By, Created_At, Change_Reason. Administrator, lock, prior-version/hash checks, immutable version and exact retry idempotency. |
| Assign to Project | Database.gs assignProjectCalendarToProject_; Code.gs apiAssignProjectCalendar | Calendar_Assignment_ID, Project_ID, Calendar_ID/Version, Assignment_Version, Status, Effective_From/To, Assigned_By/At, Supersedes_Assignment_ID. Project Schedule edit, lock, expected-version compare-and-set and assignment history validation. |
| Read calendar | Database.gs getProjectCalendarForProject_; Code.gs apiGetProjectCalendar | Validates assignment sequence and exact definition hash; no silent default calendar. |
| Map dates | Database.gs parseCalendarDateOnly_, isWorkingCalendarDate_, addWorkingDaysForCalendar_, mapAppsScriptCpmActivityDates_ | UTC date-only arithmetic and calendar working-day/holiday/exception mapping. |
| UI | index.html and Presentation.html schedule/calendar views | Gantt uses Project calendar response; exact timezone display policy remains open. |

**Open policy:** Effective_From is stored using script timezone while the calendar definition stores an IANA timezone. Project/calendar timezone and Effective_To inclusive/exclusive semantics need a defined contract before changing historical interpretation.

## 4. Schedule baseline caller matrix

- Writer: Code.gs apiCreateProjectBaseline, buildProjectBaselineSnapshotUnderLock_.
- Readers: Code.gs apiGetGanttAndBaselines, apiGetProjectControlsInputs, buildAppsScriptBaselineSummary_, schedule risk/report readers, Change Request baseline provenance helpers.
- UI: index.html and Presentation.html baseline creation; Gantt/baseline comparison views.
- Fields: Baseline_ID, Project_ID, Revision_Number, Baseline_Name, Approved_By, Approved_Date, Snapshot_JSON, Remarks.
- Snapshot sources: Project, Main_WBS, Activities_Schedule, Sub_Activities, Tasks, active Schedule_Dependencies and exact Project calendar assignment/version/hash.
- Controls: WBS_Schedule approve, active Project, lock, consecutive revision, approved-change-request unapplied gate, immutable snapshot, generated ID readback, audit and guarded compensation.

Open policy: snapshot includes archived hierarchy rows but only active dependencies. The acceptance rule is not settled. Snapshot JSON schema/version and deterministic hash should be explicit in canonical dictionary.

## 5. Change Request and approval caller matrix

| Operation | Principal functions/callers | Field use and controls |
|---|---|---|
| Create/update draft | Governance.gs apiSaveChangeRequest | Change_Requests fields; Project scope, active Project, request metadata, impact assessment, supporting docs, source baseline provenance, lock/audit. |
| Approval summary | Governance.gs governanceApprovalSummary_ | Change_Approvals Stage_Key/Order, Status, Decision, Decision_By, decision times, stage completeness/order/uniqueness. |
| Record/delegate stage | Governance.gs apiRecordChangeApproval | Assigned_To, Required_Role, Status, Decision, Decision_By/At, Comments, Delegated_From, Due_At, Skip_Reason. Project Approvals permission, active user/assignment, application role, ordered stages, assigned actor, Administrator skip reason, immutable terminal decisions. |
| Change Request transition | Governance.gs governanceChangeTransition_, apiTransitionChangeRequest | Status, Decision, Decision_By/At, Source_Baseline and Approved_Baseline IDs/revisions. Explicit transition map, requester final-decision block, rejected reason and complete approval evidence. |
| Baseline provenance | Governance.gs getApprovedProjectBaselines_, assertNoUnappliedApprovedChangeRequest_, assertChangeApprovalBaselineSnapshot_ | Latest approved schedule baseline and no unapplied approved Change Request; target baseline consecutive revision. |
| UI | index.html governance/change forms and approval queue | Uses private API gateway/idempotency wrappers; server is authority for all role/state checks. |

**PMS-GOV-001:** requester can be assigned as stage approver and approve that stage. Final-transition requester block does not close stage-level self-approval.

## 6. Change Set application and transaction journal matrix

| Operation | Principal functions/callers | Field use and controls |
|---|---|---|
| Validate schema | ChangeSet.gs validateAppsScriptChangeSet_, changeSetDomainConfig_, changeSetValidatePayloadFields_ | Versioned request, bounded operations, domain/action/field allowlists, unique operation IDs/targets, fingerprint. |
| Validate references | ChangeSet.gs changeSetValidateProjectReferences_, changeSetValidateDeleteSafety_ | Project ownership, foreign keys, Unified Action references, governed delete safety. |
| Prepare transaction | ChangeSet.gs createAppsScriptChangeSetAdapter_, changeSetAssertJournalSchema_ | Change_Set_Journal unique identity and exact required fields; before-images and hash. |
| Apply | ChangeSet.gs apiApplyApprovedChangeSet, executeApprovedChangeSetAppsScript_ | Rechecks Project permission/assignment, approved Change Request, approval stages, source/target schedule baseline IDs/revisions, latest consecutive history and expected Record_Revision. |
| Commit/rollback | ChangeSet.gs adapter transaction methods | Prepared journal, audit/readback, reverse-order compensation, Committed journal; uncertain final commit requires Administrator reconciliation. |
| Replay/reconcile | ChangeSet.gs apiReconcileChangeSetJournal and reconciliation helpers | Committed replay idempotent; unknown/Prepared/Rollback_Failed states block blind retry; exact fingerprint/before/after/audit evidence required. |

**Preserve:** journal fingerprint, before-images, record revisions, exact readback, reverse-order compensation, immutable committed state and Administrator reconciliation. Never simplify by retrying uncertain transactions.

## 7. Unified Actions and general Approvals

- Unified Action writers: Governance.gs apiUpsertUnifiedAction and apiTransitionUnifiedAction.
- Source validation: Governance.gs assertUnifiedActionSource_; source entity and same-Project ownership.
- Owner validation: active Project user; Owner_User_ID and Owner_Email must agree.
- Evidence: approved same-Project Document_Register records.
- Lifecycle: Open/InProgress/Blocked/Completed/Cancelled; terminal behavior separate from other modules.
- Readers: shared Project Controls registry, action dashboards, reports, deletion/reference guards and UI.
- General Approvals table is a separate Project Controls entity and must not be conflated with Change_Approvals.
- PMS-REL-003 remains: legacy source token Approvals resolves to Change_Approvals.Change_Approval_ID; future canonical source keys must distinguish PROJECT_APPROVAL_RECORD from CHANGE_APPROVAL_STAGE.

## 8. API schema and UI parity requirements

- All endpoints must remain in Security.gs private API allowlist with endpoint-specific request/response schemas.
- index.html and Presentation.html baseline and dependency callers must be parity-tested.
- Approval/Change Set APIs must enforce role and Project scope server-side, not rely on UI visibility.
- Idempotency keys and Change_Set_Journal transaction fingerprints are distinct protections; preserve both.
- No generic UI action may directly update immutable baseline/calendar/approval/journal evidence.
- Exports/reports must identify canonical entity and baseline revision; do not rely on ambiguous legacy token names.

## 9. Existing findings and decisions reaffirmed

- PMS-GOV-001: requester can self-approve an approval stage.
- PMS-REL-003: Unified Action source key Approvals ambiguity.
- PMS-SEC-008: Assigned_Role authorization resolver mismatch.
- PMS-SCH-001: executable leaf versus summary CPM.
- PMS-LEDGER-001: duplicate-header ambiguity affects exact journal/table schema assumptions.
- H-DEC-11/H-DEC-12 and P0-D-03 remain approved/resolved as recorded.
- No new finding is added by this matrix pass.

## 10. Remaining caller-matrix work

1. Complete exact field writer/reader map for each calendar, baseline, Change Request, approval, action and journal field.
2. Map every report/export/API/HTML reader and any hidden triggers/menus.
3. Confirm all API request/response schema declarations and idempotency scope.
4. Complete import/export/backup/restore dependency map for transaction and approval evidence.
5. Add offline tests for baseline provenance, approval order, requester independence, calendar history, dependency typed references, Change Set rollback/replay/reconciliation and legacy source-key adapters.
6. Resolve only material business policies at the point they block a safe contract.

## 11. Safety

Read-only source/caller census. No live rows, calendars, baselines, Change Requests, approvals, journal entries, Script Properties, triggers or deployments were accessed or changed. No source/data changed.
