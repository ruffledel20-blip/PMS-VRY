# WP-01 Conceptual Scope, WBS and Schedule Model

**Date:** 2026-12-19  
**Status:** WORKING ARCHITECTURE RECOMMENDATION — AUDITING; not a frozen binding design  
**Governing hierarchy:** Project → Module → Activity → Task → Sub-Task  
**Standards basis:** ISO 21502:2020; ISO 21511:2018; PMI PMBOK® Guide Eighth Edition; PMI Practice Standard for WBS Third Edition; GAO Schedule Assessment Guide GAO-16-89G.

## 1. Design problem

The application needs one coherent way to represent:
1. the total scope and deliverables to be produced;
2. the work packages and accountable execution units;
3. the schedule network that sequences work and forecasts dates;
4. resources, cost and risk associated with work;
5. objective progress and acceptance evidence.

These concepts are related but not interchangeable. A parent-child hierarchy does not, by itself, define schedule precedence. A schedule dependency does not change scope ownership. A schedule activity marked complete is not automatically an accepted deliverable.

The current source has a five-level hierarchy, while Activity, Task and Sub-Task records can also participate in schedule calculations. The current CPM builder treats these records as schedule nodes and reads explicit dependency links; its CPM core does not infer schedule precedence from the hierarchy parent relationship. The current CPM calculation uses integer baseline durations and whole-day lag/lead and explicitly notes that weekends, holidays and resource calendars are not applied. The Activity-only fallback can also use the legacy predecessor field when no normalized dependency rows exist for a successor.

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
- Supported relationship semantics remain explicit: FS, SS, FF and SF, with controlled lag/lead and cycle prevention.
- Parent-child membership does not automatically create a predecessor/successor dependency.
- Every schedule activity must trace to the scope/work package it contributes to.
- Do not permit a summary parent and its detailed children to earn or schedule the same work twice. Where a parent is decomposed into scheduled child work packages, the parent should be a summary/roll-up item unless an explicit non-overlapping planning rule says otherwise.
- Project and Module are summary/scope containers by default, not CPM nodes. Activity/Task/Sub-Task may be CPM nodes only when they represent discrete schedulable work.
- Milestones remain zero-duration control events and must be traceable to the schedule/scope they govern; WP-01 defines the relationship while WP-06 owns reporting and CPM implementation detail.

This model preserves the existing graph approach and does not imply a new physical table. The physical representation of typed predecessor/successor endpoints is WP-03's responsibility after the logical contract is approved.

### 2.3 Work packages and control points

- A work package is the lowest practical scope component that can be assigned, estimated, scheduled, resourced, monitored and accepted.
- The terminal node can be an Activity, Task or Sub-Task depending on the project's complexity; do not force empty placeholder levels.
- A control account is a management/control point where scope, schedule, budget and responsibility are integrated. It may be located at an appropriate Module or lower scope level; do not assume every Module is a control account.
- No new persisted entity is required solely to name a work package or control account. Reuse the existing hierarchy and approved cost/resource/schedule records where their semantics are sufficient.

### 2.4 Deliverables and acceptance

- Every meaningful scope/work package must have a verifiable output, completion definition and acceptance criteria appropriate to its type.
- Deliverable acceptance is an evidence-backed governance event, not merely a status value or reported percentage.
- Acceptance evidence must link to the exact typed scope/execution node and Project.
- EVM/earned progress must be attributed to one defined measurement unit. Do not claim earned value at both a parent and its child for the same scope.

### 2.5 Progress and performance

- Maintain separate baseline, current plan/forecast and actual values.
- Define progress at the lowest practical measurable work package or approved control point.
- Distinguish self-reported progress, objectively verified progress, accepted quantity and schedule/time progress.
- Select a method appropriate to the work: weighted milestones/steps, physical quantity, deliverable acceptance, or another explicitly approved method. Duration elapsed is not automatically physical accomplishment.
- Roll up only with a documented basis (approved weights, quantities, accepted value or other selected method); no blind averaging.
- Explain the calculation basis, as-of date, source records, rounding and treatment of missing/incomplete inputs.

## 3. Source implications and required corrections

| Current source evidence | Required design disposition |
|---|---|
| `buildAppsScriptExecutionCpmSummary_` includes Activity, Task and Sub-Task records as nodes; the CPM helper reads IDs/durations/dependencies but not hierarchy parent fields as precedence. | Make schedule eligibility explicit; summary parent nodes must not double-count child work. |
| `buildAppsScriptCpmSummary_` requires whole-number baseline durations and whole-day lag/lead. Its calendar note says weekends, holidays and resource calendars are not applied. | Align the schedule calendar model with project-assigned calendar/version; WP-06 owns detailed calculation implementation. No schedule should be called calendar-accurate until this is implemented and tested. |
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

1. Confirm the exact definition of Activity and when it is schedule-eligible versus summary scope.
2. Define the rule that prevents simultaneous parent/child schedule and earned-value double counting.
3. Define the logical typed dependency endpoint shape and the set of schedule-eligible entity types.
4. Confirm how milestone records link to scope and schedule nodes.
5. Define the work-package terminal-node rule and required minimum management attributes.
6. Confirm the acceptance evidence link and exact EVM measurement attribution.
7. Confirm project calendar/version use in CPM and how current source fields map to the calendar model.

These are logical architecture decisions. Any required physical fields, tables, constraints or migration mapping must be handled in WP-03/WP-04, not invented in WP-01.

## 6. Recommendation

Adopt this model as the working direction for WP-01 design closure: **one canonical five-level scope/execution hierarchy, a separate typed schedule-dependency graph, explicit deliverable acceptance, and one non-duplicated progress/EVM measurement basis.** Keep existing source entities and IDs where possible. Freeze only after the seven items above have evidence-backed dispositions and all consumer paths are reconciled.

No source code, test code, physical schema, live data, TEST/Production, migration or deployment was changed by this conceptual design note.
