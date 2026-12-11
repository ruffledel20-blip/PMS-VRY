# 74 — Schedule Dependency, Calendar, CPM and Baseline Reconciliation — Pass 2

**Branch:** `audit/repository-review`  
**Review type:** Read-only schedule algorithm and lifecycle reconciliation  
**Status:** Static source review completed; no runtime calculation or live schedule data inspected.

## 1. Scope

Reviewed:
- `Code.gs`: schedule readers, dependency mutation, Gantt response, schedule baseline capture, CPM adapters.
- `Database.gs`: calendar normalization, immutable versions, assignment history and date mapping.
- `DatabaseSchemaManifest.gs`: dependency, schedule baseline and calendar table contracts.
- `EVM.gs`: time-phased cost baseline and approval/revision gates.
- Prior Documents 26 and 39 and the central findings register.

No Apps Script function was executed. No spreadsheet, Script Property, trigger, deployment, branch setting or production configuration was accessed or changed.

## 2. Positive controls confirmed

### 2.1 Dependency writes

`apiSaveExecutionDependency()`:
- Acquires ScriptLock and checks project-scoped Dependencies create/edit permission before resolving node IDs.
- Resolves predecessor/successor within the selected Project.
- Blocks self-links and dependency cycles.
- Restricts dependency types to FS, SS, FF and SF.
- Requires whole-number lag/lead values.
- Rejects ambiguous duplicate active predecessor/successor records.
- Preserves links managed by other schedule workflows.
- Uses audit events and attempts compensating rollback after partial failure.

The primary execution hierarchy editor manages one primary predecessor per successor. The Activity editor retains its separate legacy dependency workflow. These boundaries must be preserved through canonical API migration.

### 2.2 CPM core

The CPM core:
- Requires unique nonblank node IDs and non-negative whole-number Baseline_Duration.
- Resolves dependency endpoints against nodes in the selected Project.
- Validates dependency types and whole working-day lag/lead.
- Rejects self/duplicate edges and cycles.
- Calculates early/late offsets, total float and critical nodes.
- Uses normalized dependency rows as authoritative for a successor once normalized records exist, preventing inactive normalized links from being resurrected from legacy Activity predecessor fields.

### 2.3 Project calendars

The calendar service:
- Requires Calendar_ID, positive version, valid IANA timezone, unique weekdays 0–6, and hours/day greater than zero and no more than 24.
- Validates real unique YYYY-MM-DD holiday and exception dates.
- Requires actual Boolean isWorkingDay for exceptions.
- Sorts and serializes normalized definitions deterministically and hashes the definition.
- Makes calendar versions immutable; verifies previous version identity/hash and requires a change reason.
- Supports exact idempotent retry of an existing identical version.
- Appends project assignment history with sequential versions, supersession links and expected-version compare-and-set.
- Validates assignment history and the assigned calendar's stored hash/identity on read.
- Does not silently assign a default Monday–Friday calendar.

### 2.4 Schedule baseline

`apiCreateProjectBaseline()`:
- Requires WBS_Schedule approve permission and active Project.
- Blocks creation while an approved Change Request remains unapplied.
- Acquires ScriptLock and allocates a per-Project revision while inserting.
- Captures Project-scoped Module, Activity, Task, Sub-Task and active dependency rows.
- Captures exact calendar ID/version/assignment version/definition hash or explicit unassigned status.
- Reads source tables directly under lock to reduce cache staleness.
- Verifies the generated baseline ID by readback and audits creation.
- Uses guarded compensation if creation/audit fails, refusing deletion if the persisted after-image has changed.

The snapshot includes all Project-owned hierarchy rows, including rows whose Is_Archived flag is set; dependency rows are filtered to active. This is a confirmed snapshot-scope behavior that requires an explicit acceptance rule and regression test. It is not classified as a defect until the intended treatment of archived historical hierarchy rows in a schedule baseline is settled.

### 2.5 EVM cost baseline and reconciliation

EVM remains separate from the schedule baseline:
- Draft cost baseline requires positive BAC, currency and validated non-overlapping time-phased periods summing to BAC.
- Approval is separate, self-approval is blocked, and a revision must supersede the latest approved baseline with an approved Change Request.
- Earned Value evidence and Actual Cost records are project/baseline/period scoped, reviewed separately and checked against supporting documents and currency.
- Period-control approval independently reconciles declared counts/totals with approved source ledgers.
- Calculation rechecks approved source ledgers and cumulative period controls.

Retain existing findings PMS-EVM-001 (strict numeric parser) and PMS-EVM-002 (currency membership). No duplicate finding created.

## 3. New CPM hierarchy defect

### 3.1 Evidence

The manifest explicitly defines:
- Canonical hierarchy: Project → Module → Activity → Task → Sub-Task.
- Activity, Task and Sub-Task as possible executable leaf levels.
- Task is a child of Activity; Sub-Task is a child of Task.
- Optional lower levels are permitted.

The current `buildAppsScriptExecutionCpmSummary_()`:
1. Adds every active Activity as a CPM node.
2. Adds every active Task (stored in legacy `Sub_Activities`) as a separate CPM node.
3. Adds every active Sub-Task (stored in legacy `Tasks`) as a separate CPM node.
4. Resolves each child's parent and stores `Node_Parent_Type` and `Node_Parent_ID` as metadata.
5. Passes all nodes to `buildAppsScriptCpmSummary_()`.

The CPM core builds its graph only from the supplied explicit dependency records and legacy Activity predecessor fields. The parent metadata is not converted into parent/child schedule constraints, and parent durations are not calculated as child-derived summary durations in this path.

Therefore, an Activity that has Tasks, or a Task that has Sub-Tasks, is included as an independently scheduled CPM node at the same time as its descendants. The engine does not enforce the manifest's lowest-applicable executable-leaf model or derive summary-node dates/duration from descendants.

### 3.2 Impact

Where parent and child rows both carry schedule durations, the CPM calculation can treat summary work and its detailed work as parallel independent work. This can:
- Double-represent work in the project network.
- Produce an incorrect overall duration and critical path.
- Show parent/child dates that are not consistent with their hierarchy.
- Misstate float and critical-node status.
- Propagate misleading calendar-mapped dates into Gantt output.

This is a confirmed source-level algorithm/contract gap. Actual project impact is not established because no live schedule or runtime calculation was inspected.

**New finding: PMS-SCH-001 — execution CPM schedules parent and descendant nodes independently instead of applying lowest-applicable executable hierarchy.**

### 3.3 Required remediation design

Do not patch by simply deleting parent nodes or summing child durations. First define the schedule contract:
1. A node with active lower-level children is a summary node, not an independent executable leaf, unless an explicitly documented mixed-work allocation model is approved.
2. Activity is executable only when it has no active Tasks; Task is executable only when it has no active Sub-Tasks; Sub-Task is executable at the lowest level.
3. Summary dates, duration and progress are derived from governed child schedule rules; never double-count parent and descendants.
4. Dependencies must resolve to valid executable nodes or to a defined summary relationship adapter. Define behavior when a legacy dependency references a summary node.
5. Preserve legacy Activity dependency records and map them through explicit compatibility rules.
6. Typed node references must include entity type + opaque ID + Project_ID to avoid ambiguous cross-level IDs.
7. Define whether child schedules may overlap, whether parent start/finish are min/max child dates, and how gaps/float are represented. Do not assume sequential child work.
8. Preserve the four supported relationship types and whole working-day lag/lead.
9. Keep calendar date mapping downstream of a valid CPM graph; do not let date mapping hide an invalid graph.
10. Reconcile baseline comparison, Gantt, project controls, EVM references, reports and exports against the same canonical node model.

The appropriate model is a two-layer schedule graph:
- **Execution graph:** only executable leaves participate in critical-path duration/float calculations.
- **Summary hierarchy:** parent nodes aggregate/derive child schedule outputs using explicit roll-up semantics.

Any mixed-level dependencies require a documented adapter and tests; they must not silently add summary nodes to the executable network.

## 4. Calendar and date contract observations

### 4.1 Numeric coercion

Calendar version, weekday and hours/day parsing uses JavaScript Number coercion. Booleans and numeric strings can be converted. This is already covered by PMS-DATA-008 and Document 26; no duplicate finding is created. A future shared semantic parser should reject booleans, whitespace-only values and invalid numeric lexical forms, while preserving numeric-string compatibility only where the UI contract requires it.

### 4.2 Assignment effective date timezone

Calendar assignment `Effective_From` is written as date-only using `Session.getScriptTimeZone()`. The calendar itself stores an IANA timezone. The system does not yet encode an explicit Project timezone distinct from the assigned calendar timezone.

**Owner policy clarification remains open:** Should Effective_From be interpreted in the Project's assigned calendar timezone, or in the Apps Script timezone? Recommended default: use the Project's explicitly configured schedule/calendar timezone for schedule-effective dates; never infer it silently from the server script timezone. Confirm existing history and project reporting expectations before implementation.

### 4.3 Calendar mapping

CPM durations and lag/lead are whole working-day offsets. Calendar mapping converts those offsets using the explicit assigned calendar, holidays and exceptions. An unassigned calendar remains explicitly unassigned.

The Gantt endpoint chooses the earliest syntactically valid Baseline_Start_Date among Activity, Task and Sub-Task rows as the calendar anchor, then maps the CPM node offsets. The anchor-selection rule should be documented and tested against the approved Project baseline start; do not assume the earliest child date always equals the intended Project schedule anchor.

## 5. Baseline scope and revision alignment

The schedule baseline and EVM cost baseline are different governed artifacts:
- Project_Baselines stores a schedule snapshot and per-Project Revision_Number.
- EVM_Cost_Baselines stores BAC, currency, time-phased periods, fingerprint, approval and supersession revision.
- EVM revision requires an approved Change Request; schedule baseline creation blocks while an approved Change Request remains unapplied.

Future canonical dictionary must explicitly map both revision families and their relationship to Change_Requests. Do not conflate schedule baseline revision with EVM cost baseline revision.

Acceptance tests must decide and verify:
- Whether archived hierarchy rows are included in schedule snapshots and baseline comparisons.
- Whether the schedule baseline captures current planned dates/durations or a separate immutable approved schedule plan.
- How a Change Request records source schedule baseline and approved schedule baseline revisions.
- Whether a cost-baseline revision and schedule-baseline revision advance together or independently.
- How a rejected, withdrawn or partially applied Change Request affects each baseline.

## 6. Required TEST acceptance cases

1. CPM with Activity only; Task children; Sub-Task children; mixed Projects; empty and archived parents.
2. Verify a parent with children is excluded from executable-leaf CPM while its summary dates derive from children.
3. Verify an Activity without Tasks remains executable; Task without Sub-Tasks remains executable; Sub-Task remains executable.
4. Verify sibling children may overlap when permitted; do not impose sequential order without dependency.
5. Verify explicit dependencies between leaf nodes across branches and all FS/SS/FF/SF types.
6. Verify legacy Activity predecessor mapping, inactive normalized link authority, duplicate/cycle/self-link and rollback.
7. Verify dependency to summary parent is either rejected with a clear message or handled by documented summary adapter.
8. Verify unique typed node identity where IDs from different entity tables may collide.
9. Verify calendar version immutability, assignment compare-and-set, timezone and date boundary behavior.
10. Verify calendar anchor selection matches approved Project schedule anchor.
11. Verify schedule baseline Project scoping, archived-row policy, dependency snapshot, calendar hash and revision history.
12. Verify schedule baseline and EVM cost baseline revisions remain independent and correctly linked through approved Change Requests.
13. Verify Gantt, baseline comparison, project controls, reports and exports all consume the same CPM output.
14. Verify old snapshots and legacy Activity-only integrations remain readable.

## 7. Findings and status

- Existing findings PMS-DATA-008, PMS-EVM-001, PMS-EVM-002, PMS-NAME-001/002/003, PMS-DB-002 and related baseline/calendar items remain open as previously classified.
- **New PMS-SCH-001:** parent and descendant execution nodes are independently scheduled in CPM despite the canonical lowest-applicable executable-leaf hierarchy.
- Calendar assignment effective-date timezone remains an owner policy clarification.
- Archived hierarchy row inclusion in schedule baseline is a confirmed source behavior with intended policy not yet defined.
- No runtime CPM result, live schedule row, calendar assignment, baseline snapshot or EVM record was inspected.
- No application source, live spreadsheet, deployment, Script Property, trigger or production setting was changed.

## 8. Next phase

Continue with Governance, Change Requests, Change Approvals, Unified Actions and the application of approved changes to schedule/financial baselines. At the next milestone, reconcile Documents 71–74, owner decisions, central findings and roadmap before proceeding to Quality/EVM and remaining operational modules.
