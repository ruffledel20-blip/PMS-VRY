# WP-01 Industry-Practice and Standards Conformance Baseline

**Date:** 2026-12-19  
**Programme branch:** `modernization/control-baseline`  
**Package:** WP-01 — Architecture and hierarchy  
**Status:** AUDITING — standards baseline and architecture reconciliation in progress  
**Authority:** User instruction that WP-01 must be based on recognized project-management standards and industry practice. This is a design requirement, not a claim of certification or formal conformity assessment.

## 1. Governing references and their use

| Reference | Relevant practice | WP-01 design use |
|---|---|---|
| PMI, PMBOK® Guide — Eighth Edition (published November 2025) | Value delivery; governance; scope; schedule; finance; stakeholders; resources; risk; tailoring | Ensure the architecture supports integrated project governance and controls without forcing every project into an overcomplicated process. |
| ISO 21502:2020 | General project-management guidance across organization types, sizes, life cycles and delivery approaches | Use as the broad project-management practice reference. ISO 21502:2020 remains the published edition as of 2026-12-19; its revision is in progress, so recheck before design freeze. |
| ISO 21511:2026 (Edition 2; published 2026-12-02) | Work breakdown structures for project/programme management; scope decomposition, control, communication and alignment to schedule activities | Establish the scope-breakdown/WBS principles and the relationship between scope elements and schedule activities. |
| ISO 21508:2026 | Current EVM guidance integrating scope, schedule and cost performance measurement. | Align earned-value attribution, baseline integrity and performance reporting with the current EVM standard. |
| ISO 21512:2024, including Amendment 1:2026 | EVM implementation guidance. | Use as supporting implementation reference where applicable; avoid overengineering for small projects. |
| ISO 21508:2026 | Current EVM guidance integrating scope, schedule and cost performance measurement. | Align earned-value attribution, baseline integrity and performance reporting with the current EVM standard. |
| ISO 21512:2024, including Amendment 1:2026 | EVM implementation guidance. | Use as supporting implementation reference where applicable; avoid overengineering for small projects. |
| PMI, Practice Standard for Work Breakdown Structures — Third Edition (2019) | Total-scope decomposition, deliverable orientation, work packages, integration with schedule, budget, risk and performance reporting | Apply the 100% scope principle, deliverable-oriented decomposition and appropriate level of detail. |
| U.S. GAO, Schedule Assessment Guide (GAO-16-89G, 2015) | Ten schedule best practices; comprehensive, well-constructed, credible and controlled schedules | Validate activity coverage, logic, resources, durations, traceability, critical path, float, schedule-risk analysis, status updates and baseline control. |

These references guide product design and tailoring. They do not mean the PPCS is certified, audited or formally compliant with any standard. The system must not copy proprietary code or require paid standards access, subscriptions or services. The public references and existing zero-cost platform are sufficient for this design baseline.

## 2. Critical standards distinction: scope/WBS is not the schedule

Industry practice distinguishes:
- **Scope breakdown / WBS:** what the project must deliver; a hierarchical, deliverable-oriented decomposition of the total approved scope. It should cover all and only the approved scope (the 100% rule). The lowest useful level is decomposed to a manageable work package/control point.
- **Schedule:** when and in what logical sequence the work will be performed. Schedule activities have durations, calendars, constraints, predecessors/successors, resources, status dates, forecasts, critical-path/float calculations and baseline comparisons.
- **Deliverables and acceptance:** verifiable outputs/results with defined acceptance criteria and evidence.
- **Resources and cost:** ownership, resource needs/capacity, estimates, budgets, commitments, actuals and forecasts traceable to the relevant scope and schedule elements.
- **Performance measurement:** planned, earned/accepted and actual values must have explicit measurement rules and a traceable basis; aggregate progress cannot be a blind average of percentages.

The canonical PPCS hierarchy remains **Project → Module → Activity → Task → Sub-Task**. It is the approved logical execution hierarchy. It must not automatically be labelled a standards-compliant WBS merely because it is hierarchical. Each level's business meaning must be defined, and its scope/deliverable role must be clear.

### Key architecture issue to resolve before WP-01 design freeze

The existing `Activities` records are not merely labels in a scope tree: current source code gives them schedule dates, durations, predecessor/dependency logic and critical-path treatment. The application also allows schedule dependencies on lower execution nodes. This creates a material design question: whether an Activity is simultaneously a deliverable-oriented scope element and a schedulable activity, or whether scope elements and schedule activities need a distinct logical relationship.

WP-01 must resolve this from actual workflows and existing entities before freezing the model. Do not silently assume the two concepts are interchangeable. Prefer the smallest coherent design using existing concepts and records; do not add a new table/entity unless the current model cannot represent required scope-to-schedule traceability. Any physical field/table decision belongs to WP-03.

## 3. Tailored hierarchy rules

1. **Project** defines the authorized project boundary, objectives, outcomes, sponsor/manager, lifecycle and approved scope.
2. **Module** is a project-scoped major grouping of project scope/deliverable areas. It is not an organizational department or user role unless a separate approved organizational model explicitly says so.
3. **Activity** must have a formally defined meaning in the domain model. If it is a WBS/scope element, it must describe an output or bounded scope component; if it is a schedule activity, it must describe measurable work with schedule logic. If it carries both roles, the dual semantics and controls must be explicit and testable.
4. **Task** and **Sub-Task** provide progressively manageable execution decomposition. Their lowest-level planning unit must have clear scope, owner, measurable completion/acceptance, estimate/duration and progress basis appropriate to the work.
5. The five entity types are the available canonical levels, not a reason to create empty placeholder records. Projects may stop decomposition at an appropriate terminal level where no further breakdown is useful, while every record that exists must obey its required immediate-parent relationship.
6. Apply the 100% rule to the scope/WBS view: children collectively represent all and only the parent scope. Avoid duplicated scope, gaps, hidden work and double counting.
7. Do not force every project-wide or ancillary record beneath a Module. Use explicit typed links and Project scope where the domain calls for project-wide records.
8. A hierarchy is a parent-child structure; schedule dependencies are a separate directed graph. A predecessor/successor link must not be treated as a parent relationship. Validate typed endpoints, allowed relationship types, self-links and cycles.
9. Schedule coverage must include all work needed to achieve the approved scope, including internal/contractor work and relevant supporting activities. Activities must be logically sequenced; durations and resource availability must be realistic; critical path and total float must be mathematically credible; schedule updates must use actual status and preserve baseline variance.
10. Maintain separate approved baseline, current plan/forecast and actual values. Approved baselines are versioned and immutable; changes require controlled approval and variance history.
11. Define work-package/control-account boundaries at a level suitable for accountable ownership, schedule and cost estimation, risk management, progress measurement and reporting. Do not invent universal duration or percentage thresholds; tailor them to project type and complexity.
12. Progress must be measured at a defined work/measurement level using objective evidence or an explicitly selected method. Distinguish reported, verified/accepted, planned and actual progress. Roll up only through approved weights/quantities/durations and documented rules.
13. Deliverables must have identifiable acceptance criteria and evidence; completion of an activity is not automatically acceptance of its output.
14. Maintain horizontal and vertical traceability from project objectives and scope through breakdown elements, schedule, resources, costs, risks, deliverables, acceptance and reports.
15. Preserve historical identity and source data. Invalid, ambiguous or structurally nonconforming legacy records remain explicit exceptions; no guessed reparenting, inferred scope, silent correction or loss of history.

## 4. Current-source conformance observations

| Area | Existing evidence | Assessment |
|---|---|---|
| Canonical five-level identity | `CoreExecutionDomain.gs` declares Project, Module, Activity, Task and Sub_Task with typed immediate-parent fields. | Strong isolated logical prototype; not yet integrated across all runtime paths. |
| Immediate-parent validation | Core domain checks typed IDs, exact immediate parents, Project scope and lifecycle ancestry. | Good reference contract to reuse; verify duplicate Project and parent resolution behavior in all adapters. |
| Runtime Sub-Task save | `apiSaveTask` rejects direct Module/Activity parent and requires the immediate Task parent. | Strict save rule exists, but source field names are legacy migration evidence, not target naming. |
| Shared parent resolver | `resolveExecutionParent_` accepts Module, Activity and Task parent discriminator values. | Broader than the canonical Sub-Task rule; callers must be separated by entity intent and legacy reads must not authorize invalid target writes. |
| Progress roll-up | `ExecutionHierarchyProgress.gs` validates Sub-Task's immediate Task parent and ancestry; old inference/ancestor fields remain in the input adapter. | Core rule is strict; legacy inference boundary and dead/obsolete direct-parent branches require reconciliation. |
| Schedule graph | `apiSaveExecutionDependency` resolves schedule nodes and guards cycles; Activity dependencies are handled separately from lower execution nodes. | Confirm one typed, project-scoped graph and consistent CPM behavior across every allowed schedulable node. |
| Quality Acceptance | `apiRecordQualityAcceptance` resolves Activity, Task and Sub-Task identities and ancestry using source-era identifiers. | Requires a canonical typed node contract and explicit acceptance/deliverable semantics. |
| EVM | EVM evidence can reference Activity, Task, Sub-Task, WBS and source acceptance. | Verify one-to-one/one-to-many traceability, valid baseline scope and no duplicate earned value across overlapping hierarchy levels. |
| UI hierarchy | `index.html` still contains legacy direct-parent display branches while its entry form labels Task/Sub-Task parent choices. | UI projection must show only canonical relationships and must not present invalid legacy rows as valid target structure. |
| Lifecycle/re-parenting | Existing archive/restore and re-parent guards exist in source; isolated domain prototype also checks child lifecycle. | Complete impact review for descendants, dependencies, progress, approvals, deliverables and historical records before refactoring. |

## 5. WP-01 deliverables and exit evidence

WP-01 must produce:
- A standards-informed domain glossary for Project, Module, Activity, Task, Sub-Task, scope element, WBS element, work package, schedule activity, deliverable, milestone, control account, baseline, forecast, actual, progress and acceptance.
- A scope/WBS-to-schedule conceptual relationship model and explicit Activity semantic decision.
- Canonical hierarchy and typed identity/ancestry contract, including lifecycle and project-scope behavior.
- A parent/child and schedule-dependency rules matrix, including allowed node types and cycle handling.
- A progress measurement/roll-up contract at the logical level, with the selected methods and their applicability; detailed formulas and reporting implementation remain with relevant packages.
- A deliverable/acceptance traceability rule, including EVM source links and anti-double-counting rules.
- A source/API/UI/report/quality/EVM/progress/lifecycle consumer matrix and a migration-exception boundary.
- A source-backed finding and acceptance-scenario crosswalk.
- A bounded implementation/test plan that reuses existing capabilities and does not change physical schema owned by WP-03.

WP-01 is not complete merely because the five names exist or the offline domain prototype passes. It closes only when the conceptual model is standards-informed, internally consistent, traceable to actual source consumers, approved as the logical architecture, and its implementation boundary and acceptance evidence are explicit.

## 6. Source references

- ISO 21502:2020 — https://www.iso.org/standard/74947.html
- ISO 21502:2020 revision status — https://www.iso.org/standard/95368.html
- ISO 21511:2026 — https://www.iso.org/standard/87898.html
- ISO 21508:2026 — https://www.iso.org/standard/87899.html
- ISO 21512:2024 and Amendment 1:2026 — https://www.iso.org/standard/63584.html and https://www.iso.org/standard/92794.html
- PMI, PMBOK® Guide, Eighth Edition — https://www.pmi.org/standards/pmbok
- PMI, Practice Standard for Work Breakdown Structures, Third Edition — https://www.pmi.org/standards/work-breakdown-structures-third-edition
- U.S. GAO, Schedule Assessment Guide GAO-16-89G — https://www.gao.gov/products/gao-16-89g

**Current conclusion:** WP-01 remains AUDITING. The next design milestone is to settle the distinction and linkage between deliverable-oriented scope/WBS and the schedule network, then complete the consumer matrix against that decision. No source code, physical schema, live data, TEST/Production environment, migration or deployment is changed or authorized by this document.


## 7. Working conceptual model

The current working recommendation is documented in [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md): retain one canonical five-level scope/execution hierarchy; keep schedule precedence as a separate typed graph; treat work packages as the lowest practical accountable scope unit; link deliverable acceptance to exact typed nodes; and prevent parent/child progress or EVM double counting. This is a recommendation for WP-01 design closure, not yet a frozen binding contract.

Source review also confirmed that the current CPM core treats Activity/Task/Sub-Task as independent schedule nodes and does not infer precedence from their parent-child hierarchy. It requires whole-number baseline durations and lag/lead; the current calendar note says weekends, holidays and resource calendars are not applied. The schedule-eligible node rule, summary-vs-detail treatment and project calendar behavior therefore remain open.


## 8. Refined working recommendation — terminal work packages

The current working model is refined in [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md): terminal Activity/Task/Sub-Task nodes are the work-package/schedule-eligible units; parent Activity/Task nodes with children are summary scope elements whose schedule/progress is derived from descendants; Module remains a scope grouping/summary container. Schedule dependencies are typed edges between eligible terminal work packages, not parent-child links. This is not yet frozen; existing parent-level schedule/dependency/measurement records must be reviewed and preserved as explicit exceptions or supported by a non-overlapping rule.


## 9. Standards currency check — 2026-12-19

The official ISO catalogue was rechecked on 2026-12-19. ISO 21511:2026 (Edition 2) was published on 2026-12-02 and replaces/withdraws ISO 21511:2026 (Edition 2; published 2026-12-02); use the 2026 edition as the current WBS reference. ISO 21508:2026 (Edition 2) was published on 2026-02-06 and replaces ISO 21508:2018; use it as the current EVM reference. ISO 21512:2024 remains published with Amendment 1:2026 published in September 2026. ISO 21502:2020 remains the published project-management guidance edition while its revision proceeds. PMI lists PMBOK Guide Eighth Edition publication in November 2025. GAO-16-89G remains the public 2015 Schedule Assessment Guide.

This currency check corrects earlier references to ISO 21511:2018 and any statement that its 2026 edition was still only a draft. Standards are guidance inputs; this PPCS is not represented as certified or formally conformant. Do not purchase standards or subscriptions under the zero-additional-cost constraint; use publicly available official descriptions/previews and established practice principles only.


## 9. Standards currency check — 2026-12-19

The official ISO catalogue was rechecked on 2026-12-19. ISO 21511:2026 (Edition 2) was published on 2026-12-02 and replaces/withdraws ISO 21511:2018; use the 2026 edition as the current WBS reference. ISO 21508:2026 (Edition 2) was published on 2026-02-06 and replaces ISO 21508:2018; use it as the current EVM reference. ISO 21512:2024 remains published with Amendment 1:2026 published in September 2026. ISO 21502:2020 remains the published project-management guidance edition while its revision proceeds. PMI lists PMBOK Guide Eighth Edition publication in November 2025. GAO-16-89G remains the public 2015 Schedule Assessment Guide.

This currency check corrects earlier references to ISO 21511:2018 and any statement that its 2026 edition was still only a draft. Standards are guidance inputs; this PPCS is not represented as certified or formally conformant. Do not purchase standards or subscriptions under the zero-additional-cost constraint; use publicly available official descriptions/previews and established practice principles only.
