# RPC Completed-Replay Remaining Endpoint Review

**Review date:** 2026-12-17  
**Authoritative branch:** `modernization/control-baseline`  
**Source/test baseline:** `bbc2764cffe933bd4bdf3676cc813dc02044bc30`  
**Offline regression evidence:** GitHub Actions run [49957608488](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49957608488), 175 passed, 0 failed, 0 cancelled, 0 skipped.  
**Review scope:** all 29 endpoints still marked `FAIL_CLOSED_NOT_IMPLEMENTED` in `RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv`, checked against the live source bodies in `Code.gs`, `Governance.gs`, `EVM.gs` and the replay dispatcher/policy registry in `Security.gs`.

## 1. Result

All 29 unresolved endpoints were reviewed as a single source-contract tranche. No additional replay policy is enabled by this review. The existing fail-closed behavior is retained because each endpoint either has material secondary effects, needs current-state/provenance reconstruction beyond a simple record-ID/status check, performs global/system side effects, or is explicitly blocked by DEC-019.

The 31 existing policies remain `IMPLEMENTED_SOURCE_RULE_REAUTHORIZATION`; the 29 reviewed endpoints remain `FAIL_CLOSED_NOT_IMPLEMENTED`. This is replay-readiness only. It does not approve target resource/action mappings, close authorization findings, establish integration readiness, or authorize TEST/Production mutation.

## 2. Source-to-crosswalk corrections

The source review found five crosswalk descriptions that did not accurately describe the current executable source path. The crosswalk is corrected with this addendum:

| Endpoint | Verified current source behavior | Crosswalk correction |
|---|---|---|
| `apiQuickUpdateGanttActivity` | Calls `assertPermission_('Activities', 'edit', pid)`; resolves the Activity in the supplied Project, rejects archived/cross-Project records, updates allowlisted schedule/progress fields, recalculates project progress, writes audit, and compensates on failure. Response contains the updated Activity and roll-up summary. | Source authorization is `Activities.edit`, matching the target Activity resource. Remove the stale `WBS_Schedule.edit` source claim and stale source-resource-mismatch status. Replay remains fail-closed because the Activity and derived roll-up response must both be reconstructed exactly. |
| `apiRecalculateWeightedProgress` | Calls `Project_Schedule.edit`; additionally requires `Projects.edit` only when changing `Progress_Method`, and `Quality_Management.view` when Accepted Quantity mode is used. It snapshots and recalculates hierarchy progress with rollback/read-back safeguards. | Source authorization is `Project_Schedule.edit` plus the stated conditional checks, matching the target disposition. Remove the stale `WBS_Schedule.edit` source claim and source-resource-mismatch status. Replay remains fail-closed pending complete deterministic current hierarchy and quality-evidence recomputation. |
| `apiSaveDigestTriggerConfig` | Rejects every enable request immediately under DEC-019. Disabling an existing trigger configuration proceeds under `assertAdministrator_()` while holding the configuration lock; it changes Script Properties/triggers and writes audit, with compensating restoration on failure. | Replace the stale Projects.view / `isPhase17Admin_` description. Record trusted-Administrator authorization and disable-only behavior. No Project grant authorizes this global configuration operation. Replay remains fail-closed because current Script Property, trigger inventory and audit/rollback state must be reconciled. |
| `apiCapturePmoSnapshot` | An unconditional DEC-019 error is the first executable statement. The subsequent authorization and storage code is unreachable. | Record no executed source authorization and identify the endpoint as blocked before any read/write path. Do not infer a Projects.edit grant from unreachable code. |
| `apiUpsertEscalationItem` | An unconditional DEC-019 error is the first executable statement. The subsequent authorization and storage code is unreachable. | Record no executed source authorization and identify the endpoint as blocked before any read/write path. Do not infer a Projects.edit grant from unreachable code. |

These corrections describe the current branch source. They do not change DEC-019 or authorize deferred capabilities.

## 3. Reviewed endpoint disposition

| Review area | Endpoints | Why replay remains fail-closed |
|---|---|---|
| Canonical hierarchy and relationships | `apiSaveMainWbs`, `apiSaveActivity`, `apiSaveSubActivity`, `apiSaveTask`, `apiSaveExecutionDependency` | Current parent/ancestry, same-Project ownership, active/archive state, safe reparenting, dependency graph/cycle state, conditional dependency writes, and exact response fields must be reconstructed. Historical IDs and ambiguous legacy parent representations cannot be inferred. |
| Schedule and derived progress | `apiQuickUpdateGanttActivity`, `apiRecalculateWeightedProgress` | Both have derived progress effects. Gantt replay returns both a full Activity and roll-up summary; weighted recalculation writes across the hierarchy and may use Quality Acceptance evidence. A matching Activity ID or status is insufficient. |
| Progress entry and approval | `apiSaveProgressLog`, `apiReviewProgressLog` | Save may update a linked Activity and recalculate hierarchy progress; review may approve/reject and optionally synchronize the Activity. Reauthorization must cover current approval state, reviewer/submitter ownership, secondary schedule permission, complete roll-up state, audit and rollback evidence. |
| Quality acceptance | `apiRecordQualityAcceptance` | Appends accepted-quantity evidence, validates one execution node and its ancestry, validates supporting documents, then recalculates project progress. A replay policy must verify the exact acceptance row, current evidence-document validity, ancestry and derived progress state without rerunning the mutation. |
| EVM calculation | `apiCalculateEvmPeriod` | The stored snapshot depends on the latest approved baseline, cumulative period controls, all EV/AC evidence, source provenance, completeness declarations, currency, formula outputs and segregation-of-duties controls. Full deterministic snapshot reconstruction is still required. |
| Change Governance | `apiRecordChangeApproval`, `apiTransitionChangeRequest`, `apiUpsertUnifiedAction` | Approval stages include named assignees, delegation, role matching, stage order, no-self-approval and immutable decisions. Change Request transitions depend on approval chains and approved baseline revisions. Unified Actions depend on live source-record links, owner identity, evidence documents and lifecycle transitions. Minimal ID/status responses do not by themselves prove the complete current workflow contract. |
| Project, baseline and calendar | `apiCreateProject`, `apiCreateProjectBaseline`, `apiAssignProjectCalendar`, `apiCreateProjectCalendarVersion` | Project creation writes a Project, creator assignment and audit as one compensated workflow. Baseline creation captures an immutable source snapshot and audit. Calendar assignment uses immutable versions, optimistic assignment versions and history; version creation is trusted-Administrator global configuration. Replay must verify all related rows and exact response disclosure. |
| Delete and dynamic registry | `apiDeleteFinancialItem`, `apiDeleteProcurementItem`, `apiDeleteProjectControlRecord`, `apiDeleteTeamWorkloadAssignment`, `apiDeleteWbsRecord`, `apiDeleteWeeklyReport` | Deletion removes the source row and returns a minimal success result. Existing before-image audit evidence is not uniquely linked to the original idempotency request. A record-ID/action match cannot distinguish delete/recreate/delete lifecycles. WBS and registry deletes also have source-specific cross-module, governed-record and reference-integrity preflights. Keep all deletion replay fail-closed until a durable unique request-to-audit-event identity exists and is tested. |
| Archive and restore | `apiArchiveExecutionRecord`, `apiSetWbsRecordArchived` | Lifecycle direction has distinct target actions. Archive checks children and historical/governance/evidence references; restore must re-resolve valid active ancestry. These operations also recalculate derived progress and return a roll-up summary. Do not enable replay from ID/archive-flag matching alone. |
| Global trigger and deferred PMO capabilities | `apiSaveDigestTriggerConfig`, `apiCapturePmoSnapshot`, `apiUpsertEscalationItem` | Trigger configuration is a trusted-Administrator global operation; enabling is blocked and only disabling is currently allowed. Snapshot capture and escalation upsert are blocked by immediate DEC-019 throws; their trailing code is unreachable. Deferred capabilities remain blocked regardless of replay-policy coverage. |

**Count check:** 5 hierarchy/dependency endpoints + 2 schedule/derived-progress endpoints + 2 progress endpoints + 1 quality endpoint + 1 EVM endpoint + 3 governance endpoints + 4 project/baseline/calendar endpoints + 6 delete endpoints + 2 archive/restore endpoints + 3 global/PMO endpoints = 29.

## 4. Security and integrity rules retained

1. A completed replay must reconstruct current authentication from the current token and verify the original actor before consulting the endpoint policy.
2. The policy must recheck the exact current source authorization, Project assignment/scope, record ownership, active/archive state, lifecycle and all relevant secondary references.
3. The policy must validate the exact stored response shape and only disclose fields that remain valid against current state.
4. Replay must never re-run the original mutation, progress engine, audit writer, trigger operation, or deletion.
5. No generated identity, audit event, parent mapping, or historical reference may be guessed.
6. Deletion replay remains blocked without a unique durable link between the idempotency request and the exact original audit event.
7. DEC-019-deferred operations remain blocked; unreachable code is not an authorization contract.
8. Keep all 29 endpoints fail-closed until the complete source-specific contract and behavioral tests pass.

## 5. Programme status and boundary

- Existing replay-policy coverage remains **31 implemented / 29 fail-closed** of 60 idempotent mutation endpoints.
- The 175/175 result is the existing Node.js offline regression on the source/test commit above; this documentation review does not claim a new test run.
- Target resource/action mappings remain subject to their existing approval/status controls. Replay-policy implementation does not approve them.
- No new audit finding was created. Existing audit/dependency findings and statuses were not promoted or closed.
- Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; 89 acceptance scenarios remain NOT_STARTED; 64 cross-work-package dependency groups remain OPEN; WP-03 remains AUDITING.
- No Apps Script/Sheets runtime, live spreadsheet, permission grant, Script Property, trigger, TEST/DEVELOP/Production resource, migration or deployment was accessed or changed.
- Zero additional operating cost, historical-data/ID preservation, no silent correction, TEST-before-Production and explicit Production authorization remain binding.

## 6. Next action

Continue the endpoint-policy design only where a complete read-only current-state and response-disclosure contract can be proven. Prioritize the remaining create/update candidates only after verifying exact response shape, generated-ID resolution, actor/assignment ownership, immutable evidence and all secondary effects. Otherwise preserve fail-closed behavior. Keep the audit, dependency, acceptance, work-package and handoff registers synchronized; do not modify live environments.


## 7. Focused follow-up source review — Project creation and baseline creation

### `apiCreateProject` — remain fail-closed

Verified current authorization is `assertPermission_('Projects', 'create', null)`; Project create is project-optional in `assertPermission_`. The endpoint creates a Project row (generated or caller-supplied Project_ID), a creator `Project_Assignments` row, and a `CREATE_PROJECT` audit event. It attempts compensating rollback of the records/audit on failure and returns exactly `{success: true, project: record}`.

A safe replay would need to reauthorize the current Projects.create grant and prove the exact Project row, current creator assignment, and original audit event. The idempotency ledger does not carry a durable unique identity linking the original request to those three writes. Generated-ID/response equality and current row matching alone do not rule out a delete/recreate lifecycle using a reused ID. **No replay policy is enabled.** Keep this endpoint fail-closed until a durable request-to-entity/audit correlation is designed and behaviorally tested without guessing.

### `apiCreateProjectBaseline` — remain fail-closed

Verified current source authorization is `assertPermission_('WBS_Schedule', 'approve', projectId)`, followed by an active-Project check and, when available, rejection of an unapplied approved Change Request. Under the Script Lock it computes the next Project revision, captures a full snapshot in `Snapshot_JSON`, inserts a generated `Baseline_ID`, verifies the inserted row, writes a `CREATE_BASELINE` audit event, and returns a response that deliberately omits `Snapshot_JSON`. The audit Updated_Value records only Baseline_ID, Project_ID and Revision_Number.

The cached response and current audit summary cannot prove that the original immutable snapshot remains intact. Current approval/assignment, revision and Change Request preconditions also require revalidation. There is no durable idempotency-request-to-baseline/audit identity. **No replay policy is enabled.** Keep fail-closed; ID/revision-only matching is insufficient.

These are source-contract clarifications, not new audit findings or target authorization approvals. The existing 31 implemented / 29 fail-closed policy count is unchanged.


## 8. Binding hierarchy terminology and source-to-target endpoint names

The canonical hierarchy is **Project → Module → Activity → Task → Sub-Task**. This is an existing binding architecture decision, not an open naming question. Source identifiers below are retained only to inspect existing code and map historical data; they are not target API names, resource names, labels, schema fields or UI terminology.

| Existing source function (migration/source reference only) | Logical entity written by current source | Canonical target endpoint name | Canonical target resource |
|---|---|---|---|
| `apiSaveMainWbs` | Module | `apiSaveModule` | `Modules` |
| `apiSaveActivity` | Activity | `apiSaveActivity` | `Activities` |
| `apiSaveSubActivity` | Task | `apiSaveTask` | `Tasks` |
| `apiSaveTask` | Sub-Task | `apiSaveSubTask` | `Sub_Tasks` |
| `apiSaveExecutionDependency` | Schedule Dependency | `apiSaveScheduleDependency` | `Schedule_Dependencies` |

**Critical correction:** the existing source function named `apiSaveSubActivity` writes the logical Task record (source `Sub_Activities` table / `Sub_Activity_ID`); the existing source function named `apiSaveTask` writes the logical Sub-Task record (source `Tasks` table / `Task_ID`). Therefore `apiSaveSubActivity` must not be carried into the target API, and the existing `apiSaveTask` source function name must not be mistaken for the target Task endpoint. The target names are `apiSaveTask` for Task and `apiSaveSubTask` for Sub-Task.

The same source-only rule applies to source field/table names such as `Sub_Activity_ID`, `Sub_Activities`, source `Tasks.Task_ID`, `Parent_Type`, `Parent_ID`, and enum `SUB_ACTIVITY`: resolve them only as explicit migration evidence. The target uses typed canonical identity and parent relationships, including the Sub-Task's immediate `Task_ID` foreign key. Preserve historical IDs where possible; ambiguous, duplicate, missing, conflicting or invalid ancestry is a reconciliation exception, never an inferred reparenting or silent correction.

The crosswalk's existing `Canonical_Target_Resource_Action_Disposition` field records canonical target endpoint names separately from the source `Endpoint`. Its target resource/action mappings remain draft and replay remains fail-closed; this naming correction does not approve permissions, implementation or migration.


## 9. Focused hierarchy and dependency source-contract review

### `apiSaveActivity` — remain fail-closed

The source writer has a redundant but meaningful authorization sequence: updates first call `assertPermission_('Schedule_Activities','edit',Project_ID)` before resolving the Activity ID; then `assertScheduleActivityPermission_` rebuilds authenticated context, checks Project assignment, restricts the role to the privileged Project roles or Project Team Member, limits Project Team Member edits to Activities created by/assigned to that account, and checks source `Schedule_Activities.create|edit`. The writer requires an active Project and an active Module in the same Project as the Activity's immediate parent. Reparenting is blocked when execution children or governed/history records still reference the Activity.

The source Activity form manages only its single predecessor relationship. On create with a predecessor it requires source `Dependencies.create`; on update, a submitted/existing predecessor or active successor dependency requires source `Dependencies.edit`. It rejects foreign/archived/self/cyclic predecessors, duplicate active managed links and attempts to overwrite a separately managed CPM relationship. It preserves other independently managed CPM links. The write path can update/create the Activity, deactivate or update a managed dependency, recalculate the Project progress roll-up and write an audit event; compensation restores affected Activity/dependency rows and recalculates progress on failure. The response is `{success, activity, rollSummary}`.

Target authorization must use `Activities.create|edit` and conditional `Schedule_Dependencies.create|edit`, never source `Schedule_Activities` or `Dependencies`. The target contract must decide the precise dependency Edit condition rather than silently inheriting the source's broad update gate when an unchanged relationship merely exists. **Replay remains fail-closed:** current Activity equality alone cannot prove the exact dependency mutations, audit event and derived roll-up response produced by the original request; the ledger does not provide a unique durable request-to-each-effect identity.

### `apiSaveExecutionDependency` — remain fail-closed

Before resolving schedule nodes, the source attempts both `Dependencies.create` and `Dependencies.edit`; if neither is granted it denies. After inspecting current managed links and active pairs, it requires Edit for a change/clear of an existing managed relationship or Create for a new pair. Node lookup enforces an active Project, globally unique node ID across the source Activity, source Sub-Activity (canonical Task) and source Task (canonical Sub-Task) tables, same-Project ownership and non-archived state. Activity cannot be the successor because Activity predecessor maintenance belongs to the Activity editor. It rejects self-links, cycles and duplicate active predecessor/successor pairs; it retains separately managed relationships while replacing only the primary link managed by this workflow.

The mutation may archive one or more old managed links, update an existing pair, or create a generated dependency row; each path writes audit and uses compensating rollback. The response is path-dependent: a dependency record, or `dependency: null` with a cleared count. The target resource is `Schedule_Dependencies`, and the target endpoint name is `apiSaveScheduleDependency`; source `Dependencies` and `apiSaveExecutionDependency` remain source references only. **Replay remains fail-closed** because the current state and variable response do not uniquely prove the original multi-row/audit mutation.

### Hierarchy replay conclusion

The Task and Sub-Task source writers also recalculate the Project progress engine and return a roll-up summary; both use the source privileged-WBS helper, source table/ID conventions and source audit labels. Reparenting and progress validation depend on the full same-Project Module/Activity/Task ancestry and references from Quality Acceptance, EVM and governance records. These conditions reinforce the fail-closed disposition for all five hierarchy/dependency mutation endpoints. No replay policy is enabled by this review.

No new audit finding or dependency status is created/closed by this source-contract review. The canonical hierarchy and source-to-target endpoint names in section 8 remain binding. Replay coverage remains 31 implemented / 29 fail-closed.


## 10. Focused archive/restore source-contract review

### `apiArchiveExecutionRecord` — source Task/Sub-Task lifecycle

The source `recordType='SUB_ACTIVITY'` selects the logical Task row; source `recordType='TASK'` selects the logical Sub-Task row. Both archive and restore currently call the same privileged-WBS Edit helper, then require an active Project and same-Project record ownership. Archive of a Task blocks active Sub-Tasks. Archive of either node validates ownership of cross-module references, blocks non-terminal Quality Acceptance references, Unified Action references, submitted/approved EVM evidence and active schedule dependency edges. Restore re-resolves the Task's Activity/Module ancestry; for a Sub-Task it resolves the stored source `Parent_Type + Parent_ID` (or source fallback fields) and compares stored ancestry with the resolved parent.

The restore path does not independently require the immediate parent to be a Task before resolving the legacy discriminator; the current progress engine subsequently rejects direct Module/Activity Sub-Task parentage and the mutation is compensated. The target contract must make the immediate typed `Task_ID` parent requirement explicit before mutation. Source `SUB_ACTIVITY`, `Parent_Type`, `Parent_ID` and the source record-type discriminator are migration evidence only. The accepted `reason` argument is not passed to the audit writer: audit receives only a generic Archived/Restored description. This is already tracked by DEP-131; do not close it without read-back evidence.

The operation writes the archive flag and audit, recalculates project progress and compensates on failure. The response is minimal `{success, recordType, recordId, isArchived}`. Target authorization must use the entity-specific `Tasks.archive|restore` or `Sub_Tasks.archive|restore` actions, not shared WBS Edit. Replay remains fail-closed because current references, audit provenance and derived progress effects cannot be uniquely reconstructed from the minimal response.

### `apiSetWbsRecordArchived` — source Module/Activity lifecycle

The source `main` type represents Module and `activity` represents Activity. Both directions currently use the same privileged-WBS Edit helper. Archive blocks active child Activities/Tasks/Sub-Tasks, checks cross-module reference safety and blocks Unified Action references. Restore revalidates the active Project for Module or resolves the Activity's Module parent. It writes the archive flag and audit, recalculates project progress and rolls back on failure; unlike the execution-node endpoint, it passes the supplied reason to the audit writer. The response includes the record type/ID, archive state and roll-up summary.

Target authorization must use distinct `Modules.archive|restore` or `Activities.archive|restore` actions. The source `main`/ `activity` type strings and WBS resource/audit labels are not target names. Replay remains fail-closed because the lifecycle preflight, audit and roll-up effects are not uniquely tied to the cached request response. These source findings remain within existing DEP-112/DEP-125/DEP-131 and DEC-013 controls; no new finding is created and no status is promoted.

### Lifecycle conclusion

All four entity lifecycle pairs (Project, Module, Activity, Task, Sub-Task) must use independent Archive and Restore actions in the target. Archive/Restore must never be inferred from Edit. Preserve all existing child, ownership, ancestry, cross-module reference, Quality Acceptance, EVM, dependency, governance, audit and rollback protections; add explicit typed-parent validation on Sub-Task restore. Keep the two source lifecycle endpoints fail-closed for completed replay until durable request-to-audit/effect provenance and exact response reconstruction are proven.


## 11. Quality Acceptance and derived-progress replay contract

### `apiRecordQualityAcceptance` — remain fail-closed

The source requires `Quality_Management.approve` and explicit Project assignment, rechecking both under Script Lock before the write. It appends a new Quality Acceptance record; it is not an update endpoint. Exactly one execution target is required: Activity, logical Task (source `Sub_Activity_ID`) or logical Sub-Task (source `Task_ID`). It resolves same-Project ownership, active state and Activity/Module ancestry. In Accepted Quantity-Based Accomplishment mode, Activity and Task selections must be leaf nodes; accepted quantity must be finite and positive. At least one unique evidence document is required, and each document must resolve exactly once to an Approved revision in the same Project. The optional source `WBS_ID` is checked for same-Project ownership but is not compared with the Module derived from the selected execution node; this is existing PMS-GOV-002 evidence, not a new finding.

The writer stores the source node fields and source enum values (`SUB_ACTIVITY` for logical Task; `TASK` for logical Sub-Task), immutable evidence-document IDs, authenticated actor email/time, and Accepted status. The source node enum/field names are migration evidence only; the target must use canonical typed Activity/Task/Sub-Task identity and must not retain the ambiguous source labels as target values. The operation appends the acceptance and audit, then immediately recalculates project progress. The response contains the generated Acceptance_ID, Accepted status, accepted quantity and the derived roll-up summary. If recalculation fails, the new acceptance and its audit are compensated.

The progress engine independently validates accepted-record ID uniqueness, exact typed node resolution, active same-Project ancestry, matching node type/ID, leaf status and finite positive quantity before aggregating accepted quantities. It writes derived Activity/Task/Module/Project progress and returns a roll-up. These are constrained derived effects of the authorized initiating action, not independent user Edit grants on every hierarchy entity. The engine is not to be rerun during completed replay.

**Replay remains fail-closed:** the ledger does not provide a durable unique request-to-acceptance/audit identity; the cached response also contains a derived roll-up dependent on all current accepted evidence and hierarchy state. Current document status, actor/assignment, exact node ancestry, acceptance uniqueness and progress recomputation would all need a read-only deterministic contract. Do not accept ID/status equality alone or rerun the append/audit/progress writers.

This review confirms existing PMS-GOV-002, PMS-HIE-003/PMS-HIE-007 and DEP-127 relationships. No finding is added or closed; no target grant mapping or acceptance scenario is approved. The endpoint remains among the 29 fail-closed policies.


## 12. Progress submission/review and conditional schedule synchronization

### `apiSaveProgressLog` — remain fail-closed

The source requires `Progress.create` for a new log or `Progress.edit` for an existing log and an active Project. Update scope is immutable; existing log ownership is checked. Project Team Members may edit only their own unreviewed logs; Approved/Rejected logs cannot be edited through the ordinary save path. Setting Approval_Status to Approved or Rejected additionally requires `Progress.approve`. Module and optional Activity references must be same-Project and active; the Activity must remain eligible/incomplete and belong to the selected Module.

The optional schedule-apply path is role/status/request dependent. When selected, it additionally requires `Project_Schedule.edit` and a leaf Activity, then updates Activity actual/reported progress, quantity and status, may stamp actual start/finish dates, and recalculates hierarchy/Project progress. The log, audit and optional Activity/roll-up writes are read back and compensated together on failure. The response contains the log and a conditional rollup summary.

Target permissions are `Progress.create|edit`, `Progress.approve` for approval decisions, and `Project_Schedule.edit` only for the approved schedule-synchronization effect. Replay remains fail-closed because the cached response may include conditional Activity/date/quantity changes and a derived roll-up; current log equality alone does not prove the exact original secondary effects or audit event.

### `apiReviewProgressLog` — remain fail-closed

The source requires `Progress.approve`, an active Project and a same-Project Progress Log with a valid decision transition. Repeating the same decision returns an idempotent no-op response without another audit. The linked Activity and Module are re-resolved, must remain same-Project/active, and the Activity's current Module must still match the log. If an Approved decision requests schedule synchronization, the source additionally requires `Project_Schedule.edit` and a leaf Activity; it updates Activity progress/quantity/status and may stamp actual dates, then recalculates hierarchy/Project progress. The decision log, audit and optional Activity/roll-up effects are read back and compensated on failure. The response contains the updated log and a conditional roll-up result.

Target authorization must preserve the conditional `Project_Schedule.edit` check and must not treat `Progress.approve` as permission to edit the schedule. Replay remains fail-closed: current decision status alone cannot prove whether the original request synchronized the Activity, which exact after-image was applied, or the roll-up/audit response. Do not rerun the decision, Activity update or progress engine during replay.

These source contracts support the existing progress and derived-effect controls, including DEP-127. No audit/dependency finding is added or closed; replay remains 31 implemented / 29 fail-closed.


## 13. EVM period calculation and snapshot provenance

### `apiCalculateEvmPeriod` — remain fail-closed

The source acquires the Script Lock, requires source `Financials.create` through `evmRequireProject_` (plus an active Project), and verifies the authenticated actor. The target resource is `Financial_Monitoring.create`; source `Financials` is an alias/migration reference only. Calculation requires the selected period and dates to match the latest approved time-phased cost baseline and requires `As_Of_Date` to equal the approved period end. It cumulatively builds Planned Value from all periods through the selected period. Every cumulative period must have exactly one matching independently Approved completeness control, with matching period dates, currency, measurement method and declared EV/AC counts/totals. Included EV and AC rows must be approved (or rejected), date-valid, same baseline revision, and currency/method aligned; financial source links are checked. Duplicate ledger identities and duplicate snapshot identity are rejected.

The calculation path does **not** itself call the execution-reference validator or `evmValidateQualityAcceptance_` for every EV evidence row, and does not revalidate the current Approved status of all linked evidence documents/period-control documents. Those checks occur on other writer/review paths but cannot be assumed to remain true at calculation time. The target calculation must revalidate each EV source's exact same-Project Activity/Task/Sub-Task ancestry, optional Module consistency, Quality Acceptance status/identity and evidence-document contract; revalidate control evidence documents; and preserve source-to-snapshot provenance.

The source accumulates per-period AC and EV totals, derives SV/CV, SPI/CPI and EAC/ETC/VAC, stores the exact cumulative EV and AC source ID arrays, and persists an immutable Calculated snapshot plus audit. The response returns the full snapshot record including generated identity and provenance arrays. The current cumulative additions and derived formulas do not consistently guard finiteness after aggregation; individually finite period totals can produce non-finite cumulative AC or derived metrics (existing PMS-NUM-001 / DEP-095). The snapshot reader currently parses only the EV ID array and does not reconcile both arrays to source ledgers (PMS-SCH-022 / DEP-052). These are separate calculation-boundary and reader/import controls; do not repair historical snapshots by recomputation.

**Replay remains fail-closed:** a matching Project/baseline/period/method snapshot is not sufficient to prove the original request-to-snapshot/audit identity or the exact original cumulative evidence/control set. A safe policy would require deterministic reconstruction of the approved baseline revision, every cumulative period control, all approved EV/AC rows and financial links, exact source ID arrays, full formula outputs, actor and current authorization, document/acceptance ancestry, numeric finiteness, and the exact stored response. It must never create a second snapshot or rerun the calculation/audit writer during replay. No replay policy is enabled.

This review confirms existing PMS-SCH-022, PMS-SCH-024, PMS-NUM-001, DEP-052, DEP-055 and DEP-095. No new finding is created or closed; replay coverage remains 31 implemented / 29 fail-closed.


## 14. Change Governance approvals and Unified Action source contracts

### `apiRecordChangeApproval` / `apiTransitionChangeRequest` — remain fail-closed

The approval-stage writer currently chooses `Approvals.edit` for Pending and `Approvals.approve` for Approved/Rejected/Skipped solely from the requested status, regardless of whether the stage already exists. A missing stage can therefore be created as Pending by Edit-only authority or created directly in a decision state by Approve-only authority. Target policy must split this into: create a new Pending stage with `Approvals.create`; edit/delegate an existing Pending stage with `Approvals.edit`; decide an existing Pending stage with `Approvals.approve`; direct decision-stage creation is denied. This confirms existing PMS-SEC-026 / DEP-128.

The source validates an active same-Project approver, role-to-stage match, unique stage key/order, ordered decisions, immutable recorded decisions, current assignee for Approved/Rejected, and Administrator-only Skip with a reason. It stores assignee/delegation as email snapshots, not stable User_ID; DEP-113 remains OPEN. One segregation gap is now explicit: the stage decision path verifies `Assigned_To === ctx.email` but does not compare the stage approver with the Change Request's `Requested_By`. The final request transition blocks its own current actor from approving/rejecting, but that does not prevent the requester from deciding an assigned approval stage and a different user performing the final transition. Target approval stages must enforce requester/approver independence at the stage decision itself; preserve Administrator skip and reason controls. This is an expansion of the existing PMS-SEC-026 control, not a new duplicate finding.

The transition endpoint uses `Approvals.approve` for Approved/Rejected and `Change_Management` actions for other transitions. Submission requires the latest approved source baseline and completed impact assessment; approval requires all stages complete and the next consecutive approved baseline revision; rejection requires a rejected assigned stage and reason. It prevents the requester from performing the final approve/reject transition, records actor/time and approved baseline identity, and writes audit. Both endpoints have generated/mutable stage or request state plus audit effects and no durable request-to-each-effect identity; completed replay remains fail-closed.

### `apiUpsertUnifiedAction` / `apiTransitionUnifiedAction`

The source upsert requires `Action_Register.create|edit` and Project assignment. It resolves a supported source module/record uniquely, requires same-Project ownership and active source, resolves an active same-Project owner User, checks optional Owner_User_ID against email, validates evidence-document IDs as unique same-Project Approved records, and enforces the Action status transition graph. The source endpoint does not separately check the source feature's View permission. On ordinary update it accepts `Source_Module` and `Source_Record_ID` from the payload without comparing them to the existing source pair; this is existing DEP-121. Target must require source-feature View where the approved confidentiality model calls for it and must prohibit changing Action origin through ordinary Edit; source reassignment needs a dedicated audited workflow with typed old/new identities.

The separate transition endpoint requires `Action_Register.edit`, Project assignment and exact Action ownership, validates the transition graph, stamps closure actor/time and writes audit. It skips the active-Project check for Completed/Cancelled closure. Its source-rule replay policy is already implemented: reauthorize current `Action_Register.edit`, Project assignment and exact Action_ID ownership, and verify the current status matches the cached response. Do not count this endpoint as newly enabled by this review.

The create/upsert and Change Request/approval endpoints remain fail-closed because current state cannot uniquely reconstruct the original request, stage assignment/delegation, source-pair/evidence mutation, actor attribution and audit result. No replay policy is enabled by this section. Existing PMS-SEC-026, PMS-GOV-005, DEP-113, DEP-121 and DEP-128 remain OPEN; no duplicate finding is created.


## 15. Change Set execution authorization and transaction review — 2026-12-17

Read-only source review of `ChangeSet.gs` confirms that the per-operation authorization preflight is already present:

- `changeSetRequireProject_` requires `Approvals.approve` and an active Project.
- `createAppsScriptChangeSetAdapter_.withLock` clears the authorization context cache, rechecks `Approvals.approve`, Project assignment, active Project and authenticated actor identity under the script lock.
- `adapter.authorizeOperation` maps all seven supported domains to canonical resources and checks the exact Edit or Delete action plus Project assignment.
- `executeApprovedChangeSetAppsScript_` runs `authorizeOperation` for every operation before the Prepared journal and before business writes. Document Control and Quality Management deletes remain blocked in the generic Change Set path because their deletion applicability is conditional.
- The endpoint validates approved Change Request/stages, exact source/target baseline identities and consecutive approved baseline history before preflight.

This corrects the stale source description in PMS-SEC-024 / DEP-126. Their statuses remain OPEN because TST-SEC-014 is NOT_STARTED and source inspection alone does not prove all domain/action combinations, mixed-operation denial-before-write, isolated TEST behavior or programme acceptance. The crosswalk source description has been corrected; no target authorization mapping is approved by this evidence.

Other existing Change Set blockers remain:
- PMS-API-009 / DEP-114: Document_Register and Quality_Inspections lack Change_Set_ID and Change_Request_ID in the authoritative schema. `changeSetCleanPayload_` still stamps both fields; `updateRecordById_` ignores keys absent from sheet headers, so exact after-image verification and compensation can fail. These domains must remain blocked until schema support or pre-write schema rejection is implemented.
- DEP-070: retry after Rolled_Back reuses one journal row and overwrites prior attempt before-image/operation/failure detail; preserve append-only attempt history in the target contract.
- DEP-069 / PMS-GOV-008: Administrator reconciliation hashes the evidence note but does not retain its text or a durable restricted evidence reference; later reviewers cannot inspect the rationale.
- Generic Change Set create operations remain disabled. `apiApplyApprovedChangeSet` and `apiReconcileChangeSetJournal` are non-idempotent in the crosswalk; no replay policy is implied.

No application/test source or live environment was changed. No finding/dependency was closed; no gate, acceptance status or implementation authorization changed.

## 16. Document revision and transmittal recipient review — 2026-12-17

Read-only review of `Governance.gs`, `DatabaseSchemaManifest.gs` and the active Document Control UI confirms:

1. `apiCreateDocumentRevision` requires a nonblank Drive_File_ID but does not verify file existence/access (PMS-DOC-001 / DEP-063).
2. `apiSubmitDocumentRevisionForReview` records Submitted_By; approval and rejection check Document_Control.approve, Project assignment and UnderReview state but do not require the reviewer to differ from Submitted_By (PMS-GOV-005 / DEP-064).
3. A Rejected revision is terminal, while the next revision writer requires the latest revision to be Approved. No governed recovery endpoint exists; the same document-number sequence can be blocked (PMS-DOC-002 / DEP-123).
4. Revision creation chooses the latest Approved revision and max+1 but does not validate the complete pre-existing supersession chain before extending it (PMS-SCH-024 / DEP-055).
5. New source finding PMS-DOC-003 / DEP-132: no intended recipient is stored for a transmittal. The receipt endpoint accepts a client-supplied email, confirms only that it equals the authenticated active Project user's email, and records it without comparing it to a persisted assignment. The canonical Document_Register schema contains no recipient identity field/relation. The UI's "Your registered recipient email" prompt is not server-side assignment evidence. Any active Project user can therefore claim receipt of another recipient's transmittal.

The target contract must bind each transmittal to an explicit recipient identity (stable User_ID and any required email snapshot), the exact document revision/transmittal and Project; receipt is permitted only for the assigned active recipient. Do not guess recipients for historical records. TST-DOC-003 has been added and remains NOT_STARTED.

The five Document Control replay policies remain present in the crosswalk, but replay reauthorization does not close the underlying workflow defects. No replay count changes. No application/test source, live environment or production data changed. All related findings/dependencies remain OPEN; programme gates and acceptance status remain unchanged.
