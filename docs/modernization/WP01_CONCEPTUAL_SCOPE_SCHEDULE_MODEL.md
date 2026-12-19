# WP-01 Conceptual Scope, WBS and Schedule Model

**Date:** 2026-12-19  
**Status:** BINDING WP-01 LOGICAL DESIGN — adopted under DEC-029; physical schema and implementation remain downstream  
**Governing hierarchy:** Project → Module → Activity → Task → Sub-Task  
**Standards basis:** ISO 21502:2020; ISO 21511:2026; PMI PMBOK® Guide Eighth Edition; PMI Practice Standard for WBS Third Edition; GAO Schedule Assessment Guide GAO-16-89G; ISO 21508:2026; ISO 21512:2024/Amd 1:2026.

## 1. Design problem

The application needs one coherent way to represent:
1. the total scope and deliverables to be produced;
2. the work packages and accountable execution units;
3. the schedule network that sequences work and forecasts dates;
4. resources, cost and risk associated with work;
5. objective progress and acceptance evidence.

These concepts are related but not interchangeable. A parent-child hierarchy does not, by itself, define schedule precedence. A schedule dependency does not change scope ownership. A schedule activity marked complete is not automatically an accepted deliverable.

The current source has a five-level hierarchy, while Activity, Task and Sub-Task records can also participate in schedule calculations. The current CPM builder treats these records as schedule nodes and reads explicit dependency links; its CPM core does not infer schedule precedence from the hierarchy parent relationship. The CPM calculation uses integer whole-working-day durations and lag/lead offsets. The Gantt adapter translates these offsets to dates using the assigned Project calendar/version; `Database.gs` applies configured working weekdays, excludes holidays, and honors date exceptions (which override weekday/holiday rules). Resource calendars/capacity are not applied by the current CPM model. Detailed calendar fields/history are already audited in `PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md`. The Activity-only fallback can also use the legacy predecessor field when no normalized dependency rows exist for a successor.

## 2. Recommended logical model

### 2.1 Keep the five-level hierarchy as the canonical scope/execution breakdown

Retain Project → Module → Activity → Task → Sub-Task and its immediate-parent relationships. Do not add a sixth hierarchy level or a new persisted WBS entity merely to imitate a standard.

- Project is the scope boundary and holds objectives, governance, sponsor/manager, lifecycle and approved total scope.
- Module is a major project scope/deliverable grouping; it is not automatically an organizational department, control account or schedule activity.
- Activity is a project work/scope element with a defined output or bounded result. It may also be schedule-eligible when it represents discrete, measurable work and its schedule attributes are meaningful.
- Task and Sub-Task decompose the parent scope/work into more manageable execution units. They may be schedule-eligible where they represent discrete work that should be sequenced and measured.
- A node's role (summary scope element, work package, or schedulable work item) must be determined by its content and planning purpose, not only by its label.

This hierarchy represents a standards-aligned WBS only where each node is deliverable/scope-oriented and the children collectively represent all and only the parent scope (100% rule). A mere activity list is not a WBS.

### 2.2 Keep schedule logic as a separate typed relationship graph

Use a separate directed schedule-dependency graph over the schedule-eligible hierarchy records. The parent-child relationship remains the WBS/scope hierarchy; predecessor/successor edges remain schedule logic.

- Every dependency endpoint is a typed reference: (entity type, record ID), scoped to one Project.
- Only terminal Activity/Task/Sub-Task work-package nodes are CPM-eligible in the working model; summary nodes are not independently scheduled in the same scope branch.
- Supported relationship semantics remain explicit: FS, SS, FF and SF, with controlled lag/lead and cycle prevention.
- Parent-child membership does not automatically create a predecessor/successor dependency.
- Every schedule activity must trace to exactly one terminal scope/work-package node and its deliverable/acceptance basis.
- Do not permit a summary parent and its detailed children to earn or schedule the same work twice. When a parent is decomposed into children, the parent is a summary/roll-up item; its dates/progress are derived from the child work packages.
- Project and Module are summary/scope containers, not CPM nodes. Activity/Task/Sub-Task are CPM nodes only when they are terminal work packages.
- Milestones remain separate Project Controls records, Project-owned and optionally Module-scoped through `Main_WBS_ID`, with baseline/forecast/actual dates. They are not currently CPM nodes or direct typed schedule-dependency endpoints. Their current field and reporting contract is already audited in `PROJECT_CONTROLS_AND_BASELINE_AUDIT.md` and `PROJECT_CONTROLS_REPORTING_AND_VALIDATION_AUDIT.md`. WP-01 must decide whether Module-level traceability is sufficient; do not add a direct work-package link or CPM milestone feature unless a demonstrated requirement justifies it.

This model preserves the existing graph approach and does not imply a new physical table. The physical representation of typed predecessor/successor endpoints is WP-03's responsibility after the logical contract is approved.

### 2.3 Work packages and control points

- A work package is the lowest practical scope component that can be assigned, estimated, scheduled, resourced, monitored and accepted.
- The terminal node is an Activity, Task or Sub-Task depending on the project's complexity; do not force empty placeholder levels. The terminal node is the unit of schedule logic and objective progress measurement in this working model.
- A control account is a management/control point where scope, schedule, budget and responsibility are integrated. It may be located at an appropriate Module or lower summary level; do not assume every Module is a control account.
- No new persisted entity is required solely to name a work package or control account. Reuse the existing hierarchy and approved cost/resource/schedule records where their semantics are sufficient.

### 2.4 Deliverables and acceptance

- Every meaningful scope/work package must have a verifiable output, completion definition and acceptance criteria appropriate to its type.
- Deliverable acceptance is an evidence-backed governance event, not merely a status value or reported percentage.
- Acceptance evidence must link to the exact typed scope/execution node and Project.
- EVM/earned progress must be attributed to one defined measurement unit. Do not claim earned value at both a parent and its child for the same scope.

### 2.5 Progress and performance

- Maintain separate baseline, current plan/forecast and actual values.
- Define progress at the terminal measurable work package; parent summary progress is derived from child work packages. An approved control account may aggregate these results but must not earn the same scope again.
- Distinguish self-reported progress, objectively verified progress, accepted quantity and schedule/time progress.
- Select a method appropriate to the work: weighted milestones/steps, physical quantity, deliverable acceptance, or another explicitly approved method. Duration elapsed is not automatically physical accomplishment.
- Roll up only with a documented basis (approved weights, quantities, accepted value or other selected method); no blind averaging.
- Explain the calculation basis, as-of date, source records, rounding and treatment of missing/incomplete inputs.

## 3. Source implications and required corrections

| Current source evidence | Required design disposition |
|---|---|
| `buildAppsScriptExecutionCpmSummary_` includes Activity, Task and Sub-Task records as nodes; the CPM helper reads IDs/durations/dependencies but not hierarchy parent fields as precedence. | Make schedule eligibility explicit; summary parent nodes must not double-count child work. |
| `buildAppsScriptCpmSummary_` calculates whole-working-day offsets; `Database.gs` maps those offsets to dates using the assigned Project calendar's weekdays, holidays and exceptions. Resource calendars/capacity are not applied. | Preserve the existing Project-calendar mapping; verify its boundary cases in WP-08 offline tests. Do not describe it as resource-loaded scheduling. |
| `apiSaveExecutionDependency` resolves node identity by unqualified ID across Activity/Task/Sub-Task and rejects cross-table text collisions. | Change the logical API contract to typed endpoints. WP-03 must determine a compatible physical representation; do not silently impose global ID uniqueness. |
| Activity writer stores a legacy Predecessor_ID and dependency type/lag; normalized dependency records may supersede this field. | Establish one authoritative dependency source and a deterministic legacy adapter. Do not merge or resurrect inactive links. |
| EVM evidence can reference multiple hierarchy-level identifiers and accepted outputs. | Define exact measurement attribution and parent/child anti-double-counting before EVM reports are accepted. |
| Progress supports multiple project progress methods and accepted-quantity inputs. | Map each method to the correct work-package/measurement unit; keep reported, accepted and derived values separate. |

## 4. Why this recommendation fits the standards

- ISO 21511 and PMI WBS practice guidance treat WBS as a flexible scope decomposition and a foundation for schedule, budget, risk and performance control—not as the schedule itself.
- PMI's WBS practice standard expects the breakdown to represent the total approved scope and to reach a level where work can be planned and controlled.
- GAO's schedule practices require all necessary work to be represented, logically sequenced, resourced, realistically duration-estimated, vertically/horizontally traceable, risk-aware and controlled against a maintained baseline.
- The recommended model preserves the approved hierarchy while keeping scope membership, schedule precedence and deliverable acceptance as distinct, traceable concepts.

## 5. Decisions still required before WP-01 freeze

1. Confirm the leaf-only work-package/schedule rule and the derived summary behavior for parent Activity/Task nodes.
2. Define the logical typed dependency endpoint shape and validate dependencies against terminal schedule-eligible nodes.
3. Confirm whether current Project-owned/optional Module-scoped milestone traceability is sufficient or whether a minimal typed work-package link is essential; current source has no direct terminal-node link.
4. Define the minimum work-package attributes: output/scope, owner, schedule basis, resource/cost basis where applicable, progress method and acceptance criteria.
5. Confirm the acceptance evidence link and exact EVM measurement attribution at the terminal work-package level.
6. Preserve the existing Project calendar/version date-mapping contract; verify the remaining history-integrity and resource-calendar boundaries using `PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md`.
7. Define how existing parent-level schedule/dependency/progress/EVM records that conflict with leaf-only treatment are preserved as explicit exceptions or safely retained under a documented non-overlap rule.

Detailed source field and consumer evidence already exists in `PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md`, `SCHEDULE_DEPENDENCY_GRAPH_CONTRACT_AUDIT.md`, `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md`, `PROJECT_CONTROLS_AND_BASELINE_AUDIT.md`, `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`, `QUALITY_AND_EXECUTION_RELATIONSHIP_AUDIT.md` and `EVM_AND_PMO_REPORTING_AUDIT.md`. WP-01 owns the integrated logical decisions only. These are logical architecture decisions. Any required physical fields, tables, constraints or migration mapping must be handled in WP-03/WP-04, not invented in WP-01.

## 6. Recommendation

Adopt this model as the working direction for WP-01 design closure: **one canonical five-level scope/execution hierarchy, a separate typed schedule-dependency graph, explicit deliverable acceptance, and one non-duplicated progress/EVM measurement basis.** Keep existing source entities and IDs where possible. Freeze only after the seven items above have evidence-backed dispositions and all consumer paths are reconciled.

No source code, test code, physical schema, live data, TEST/Production, migration or deployment was changed by this conceptual design note.


## 7. Standards currency update — 2026-12-19

Use ISO 21511:2026 (not the withdrawn 2018 edition) for WBS design. Use ISO 21508:2026 as the current EVM guidance reference, with ISO 21512:2024 and Amendment 1:2026 as supporting implementation guidance. ISO 21502:2020 remains the published project-management guidance edition while its revision is underway. The conceptual model remains a working recommendation; this reference update does not freeze the leaf-only schedule model or authorize schema changes.

## 8. Integrated logical architecture contract — WP-01 closure proposal

**Status:** ADOPTED WP-01 LOGICAL DESIGN under DEC-029 — logical contract frozen; no physical schema or implementation authorization. This section consolidates existing source audits and the working model. It does not introduce new physical fields, tables, roles or workflows.

### 8.1 Canonical scope hierarchy

1. Retain exactly **Project → Module → Activity → Task → Sub-Task**.
2. Every non-Project node has exactly one immediate parent of the permitted type, within the same Project. Ancestor identity is derived by traversing the immediate-parent chain; duplicated ancestor fields are not independent authority.
3. The children of a parent collectively represent all and only that parent's approved scope (the 100% rule). Do not create empty placeholder levels.
4. A node with children is a summary scope element. A terminal Activity, Task or Sub-Task may be a work package if it has a bounded output, accountable owner and measurable completion basis. A Module is a scope grouping/summary, not a CPM node.
5. A terminal Activity may be a work package where it has no Task children; a terminal Task where it has no Sub-Task children; a Sub-Task is terminal. Do not independently measure/schedule a parent and its children for the same scope.

### 8.2 Schedule network

1. Keep parent-child scope relationships separate from predecessor/successor relationships.
2. Reuse the existing source-backed edge proposal in SCHEDULE_DEPENDENCY_GRAPH_CONTRACT_AUDIT.md: ACTIVITY_CPM Activity→Activity edges and EXECUTION_SCHEDULE Activity/Task/Sub-Task→Task/Sub-Task edges. WP-01 adds the logical eligibility condition that both endpoints must be terminal work packages; WP-03 owns physical typed endpoint fields and WP-04 owns historical edge classification.
3. Endpoint identity is (Project_ID, Node_Type, Node_ID), resolved exactly once in the declared entity type. Use the established node types ACTIVITY, TASK and SUB_TASK. Preserve one unified Project graph and cycle checking.
4. Retain FS/SS/FF/SF relationship types and whole working-day lag/lead. Never infer precedence from hierarchy membership or free-text Remarks.
5. A node with children is not independently CPM-eligible in the target model. Its summary dates are derived from eligible child schedule items under one documented roll-up rule. Missing/invalid child schedule data remains unavailable/exception state, not an invented zero date.
6. Each terminal work package has one coherent duration, calendar, status and logic basis. The network must be logically connected where the work requires predecessors/successors; open ends are allowed only when they represent genuine project start/finish conditions or are explicitly justified. Constraints must not be used to conceal missing logic. Critical path and total float are calculated from the same approved network, duration and calendar basis; no resource leveling is implied.

### 8.3 Project calendar and baseline

1. Use the immutable Project_Calendars Calendar_ID + Version definition assigned to the Project as the schedule date-mapping basis.
2. The existing mapper applies configured weekdays, excludes configured holidays and honors date exceptions; an exception overrides the weekday/holiday rule.
3. CPM calculations remain whole-working-day offsets; resource calendars, resource capacity and resource leveling are not current capabilities and must not be implied by the UI/report.
4. Approved Project_Baselines remain immutable. Preserve schemaVersion 3 snapshots byte/value-for-value; any future typed dependency snapshot representation requires a separately versioned contract. Preserve exact calendar ID/version/assignment version/definition hash captured by each baseline.

### 8.4 Milestone boundary

1. Keep the existing Milestones registry as a Project-owned Project Controls record with optional Module scope, existing baseline/forecast/actual dates and status. It is a control/reporting milestone, not an execution work package or earned-value unit.
2. **WP-01 recommended decision:** Project ownership plus optional same-Project Module scope is sufficient for the current PPCS baseline. Do not add a direct terminal-work-package foreign key or make Milestones CPM nodes. This retains the existing simple Project Controls model and avoids a new schema/workflow while still supporting Project/Module milestone reporting.
3. In the current product, Milestones are not CPM nodes and have no direct typed terminal-work-package dependency endpoint. This is an explicit boundary of the reused feature set, not a claim that the record participates in critical-path calculation.
4. Do not add a new milestone node type, dependency workflow or physical link. If a future, separately approved requirement needs contractual milestones to participate in critical-path logic, assess the smallest compatible extension as a new scope decision; do not silently reinterpret Main_WBS_ID.

### 8.5 Progress, deliverable acceptance and earned value

1. Record objective progress at terminal work-package/measurement units using the existing approved methods: Approved Activity Weights, Manually Approved WBS Weights, Quantity-Based Accomplishment, Accepted Quantity-Based Accomplishment and Duration-Based Weighting.
2. Parent progress is derived from immediate children using the selected method and approved weights/quantities. Manual sibling weights must total 100%; missing/inconsistent inputs yield unavailable/error rather than automatic normalization or blind averaging. Quantity roll-up is permitted only when child quantities use a compatible unit and defined aggregation basis; unlike or missing units must not be summed or converted by assumption. If no valid basis exists, parent quantity progress is unavailable pending an approved method.
3. Duration-based progress is a time/schedule measure, not proof of physical accomplishment or deliverable acceptance. Keep reported, verified, accepted-quantity and schedule values distinct.
4. Quality Acceptance remains a separate evidence-backed governance outcome tied to exactly one typed execution node and Project. Acceptance must not be inferred solely from a 100% progress value or Completed schedule status.
5. Attribute budget and EV once to the approved terminal measurement unit or accepted deliverable. A parent/Module reference may classify/report scope but must not create a second EV credit for the same work. Where one evidence row contains both a typed node and Source_Acceptance_ID, treat it as one attribution and validate their exact ancestry/identity agreement.
6. WP-05 implements workflows and progress writes; WP-06 owns EVM/CPM calculations and reporting; WP-02 owns authorization; WP-03 owns physical contracts; WP-04 owns historical mapping and exceptions; WP-07 owns presentation; WP-08 owns offline regression/readiness.

### 8.6 Lifecycle, history and migration

1. Create/update/restore/import/read/report/export/quality/EVM/archive/delete paths must enforce the same typed immediate-parent and Project ancestry rules.
2. Preserve IDs, source values, audit history, baseline snapshots, dependency history, progress, acceptance and EVM references. No silent re-parenting, normalization, date correction or inferred mapping.
3. Existing parent-level schedule/dependency/progress/EVM records that conflict with terminal-only target semantics are migration/reconciliation exceptions until individually evidenced and classified. Keep original records unchanged until a controlled, approved disposition exists.
4. Invalid, ambiguous, duplicate or cross-Project references fail closed and are reported as exceptions. WP-04 decides row-level mapping; WP-01 does not guess.

### 8.7 WP-01 exit and handoff conditions

WP-01 may be proposed for closure only after:
- the integrated rules above are reviewed and approved as one coherent logical contract;
- each of the 17 finding assignments has a documented WP-01 architecture disposition and an implementation/verification owner; global findings remain OPEN until their owning implementation and acceptance evidence is complete;
- each of the 18 acceptance assignments is mapped to the required architecture assertion and downstream test owner; scenarios remain NOT_STARTED until WP-08 evidence is produced (live TEST evidence belongs to WP-09);
- each of the 18 cross-WP dependencies has a documented WP-01 contribution, counterpart owner and handoff condition; shared XWP records remain OPEN until the complete cross-package closure condition is met;
- relevant component dependencies are assigned to their owning packages, with no unresolved WP-01 logical contract left unowned;
- every consumer in WP01_HIERARCHY_CONSUMER_MATRIX.md is mapped to the contract and its implementation owner;
- WP-02 through WP-08 receive explicit logical handoffs and offline test criteria;
- legacy exception rules and preservation constraints are explicit.

WP-01 closure does not mean live TEST acceptance. That remains WP-09 after WP-01–WP-08 closure and separate TEST authorization.


## 9. WP-01 standards and scope decision clarification — 2026-12-19

The terminal work-package recommendation is a logical application of deliverable-oriented WBS decomposition and the 100% scope rule: parent nodes summarize child scope; the lowest meaningful, measurable scope element is the work package. It is not a requirement to create another WBS entity or to rename existing records. Activity/Task/Sub-Task may each be terminal depending on decomposition depth. The schedule network remains distinct from the WBS and must use explicit precedence, credible durations and the assigned Project calendar. Summary progress/schedule values are derived and never independently credited alongside their detailed children.

**Milestone recommendation for design review:** retain the current Project-owned, optional Module-scoped milestone record. This is sufficient for the present PPCS baseline because the product needs milestone planning/reporting, not a second milestone CPM workflow. A milestone may be tracked against its Project or Module, but it is not represented as an execution work package and does not directly drive critical-path calculation. Any future need for a milestone-to-terminal-work-package link or CPM milestone nodes requires a separate, evidenced scope decision.

**WP-01 closure versus downstream execution:** WP-01 is responsible for defining architecture semantics and handoffs, not for closing every shared implementation finding or running every acceptance test. Global findings remain OPEN until implementation/verification; acceptance scenarios remain NOT_STARTED until their owning non-live/live test package executes them; and shared XWP dependencies remain OPEN until all affected packages meet their closure conditions. WP-01 exit evidence is its approved architecture disposition, complete traceability, ownership/handoff and legacy exception contract. This avoids blocking WP-01 on WP-05/WP-06/WP-08 work while preserving global register integrity.
