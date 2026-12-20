# WP-01 Baseline Assessment — Architecture and Hierarchy

**Assessment date:** 2026-12-19  
**Authoritative branch:** modernization/control-baseline  
**Baseline commit reviewed:** f0ced41aefdf409634a27035ec8bcd20d62a1471  
**Package status:** DESIGN CLOSED under DEC-029; see WP01_EXIT_AUDIT.md. Downstream implementation and acceptance remain open.  
**Programme sequence:** WP-01 is the first active package under DEC-028. WP-02 through WP-08 follow in sequence; WP-09 is live TEST verification and acceptance after WP-01–WP-08 closure.

## 1. Purpose and boundary

WP-01 establishes the logical PPCS architecture and the canonical hierarchy:

**Project → Module → Activity → Task → Sub-Task**

It owns entity meaning, canonical naming, immediate-parent rules, typed identity, ancestry, lifecycle/relationship semantics and cross-component hierarchy consistency.

WP-01 does not own the physical table/header/field dictionary (WP-03), legacy source mapping and migration execution (WP-04), implementation of backend workflows (WP-05), reporting presentation (WP-06), UI delivery (WP-07), pre-live test/readiness coordination (WP-08), or live TEST/user acceptance (WP-09).

No new module, table, feature, workflow, role, integration or paid dependency is approved. Existing source capabilities and IDs are to be preserved where possible. Legacy-oriented names remain migration-source references, not target architecture conventions.

## 2. Evidence reviewed

The following authoritative branch artifacts were reviewed:
- MASTER_CONTROL.md §3 and the approved hierarchy/product direction.
- WORK_PACKAGE_RECONCILIATION.md and the WP-01/WP-02 targeted impact review.
- MASTER_AUDIT_REGISTER.csv, CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv and TEST_AND_ACCEPTANCE_REGISTER.csv.
- TARGET_STATE_PRODUCT_BLUEPRINT.md and HIERARCHY_FIELD_REFERENCE_MAP.csv.
- Current source files Code.gs, ExecutionHierarchyProgress.gs, Governance.gs, EVM.gs and index.html.
- CoreExecutionDomain.gs and tests/core_execution_domain.test.js for the existing canonical logical domain prototype and offline synthetic hierarchy tests.

This was a read-only baseline review. No application source, tests, physical schema, spreadsheet, live data, TEST/Production environment, migration or deployment was changed. No test was run as part of this review.

## 3. Existing target architecture evidence

The binding logical model is already stated as Project → Module → Activity → Task → Sub-Task. The isolated CoreExecutionDomain logical model uses typed entities and immediate-parent relationships, checks Project ownership, detects duplicate identities within an entity type, and rejects active children under inactive parents. Its tests include a complete five-level hierarchy, cross-Project parent rejection, missing immediate-parent rejection, typed IDs across different entity types, duplicate same-type identity and archived-parent rejection.

This is useful existing work to retain and verify; it is not evidence that every current application path follows the model.

## 4. Source inconsistencies confirmed during baseline review

### 4.1 Sub-Task parent contract differs by consumer
- Code.gs apiSaveTask rejects a Sub-Task parent type other than SUB_ACTIVITY (the legacy source label for the logical Task parent).
- Code.gs resolveExecutionParent_ still accepts MAIN_WBS, ACTIVITY and SUB_ACTIVITY, returning ancestry for direct Module and Activity parents as well as Task parents.
- ExecutionHierarchyProgress.gs rejects a Sub-Task whose immediate parent is not the Task-level source reference, but retains compatibility/inference branches for older Parent_Type/Parent_ID and ancestry fields.
- index.html taskHasParent_ and renderWbsTree retain legacy direct Module/Activity Sub-Task matching/display paths.
- EVM.gs calls resolveExecutionParent_ for Sub-Task ancestry, so the broader resolver can preserve a path that the strict save/progress contract rejects.
- Restore, quality and other consumers need a full call-path verification before any shared helper is changed.

### 4.2 Quality Acceptance node identity
The current UI uses source-era node discriminator values ACTIVITY, SUB_ACTIVITY and TASK to represent logical Activity, Task and Sub-Task. Governance and physical schema fields also contain source-era field names whose meanings differ from the canonical entity names. The mapping must be explicit and tested; do not rename or reinterpret stored history in place.

### 4.3 Cross-component scope
The existing targeted impact review also records user/assignee identity, progress-log ownership, typed schedule dependency, calendar-version and audit/journal impacts. These are interface dependencies, not authority to expand WP-01 into the full security, schema or migration packages.

## 5. WP-01 register baseline

### Master audit assignments
There are 17 WP-01 finding assignments: seven WP-01-only assignments and ten shared assignments with other work packages. All 17 associated finding records remain OPEN.

WP-01-only findings:
- PMS-HIE-001 — obsolete direct-child progress roll-up branches.
- PMS-HIE-002 — Sub-Task save fallback and immediate-parent consistency.
- PMS-HIE-003 — Quality Acceptance parent-type compatibility.
- PMS-HIE-004 — EVM Sub-Task ancestry consistency.
- PMS-HIE-005 — archive/restore parent consistency.
- PMS-HIE-006 — UI compatibility with prohibited direct-parent Sub-Tasks.
- PMS-AUD-001 — preserve API Request Ledger and Change Set Journal safeguards through refactoring.

Shared WP-01 assignments:
PMS-HIE-007, PMS-WKR-002, PMS-PROC-001, PMS-WKR-001, PMS-MTG-001, PMS-ACT-002, PMS-ESC-001, PMS-DOC-002, PMS-AUD-002 and PMS-SEC-025. Their other package owners remain accountable for their respective schema, backend, reporting, UI, security, migration and readiness work. WP-01 must define only the architecture/identity/relationship decisions that affect its boundary.

### Acceptance scenarios
There are 18 acceptance-scenario assignments involving WP-01. All remain NOT_STARTED:
TST-HIE-001, TST-WKR-001, TST-PROC-001, TST-WKR-002, TST-MTG-001, TST-REF-013, TST-SCH-011, TST-SCH-012, TST-SCH-013, TST-GOV-008, TST-GOV-009, TST-GOV-010, TST-GOV-011, TST-REP-010, TST-DOC-002, TST-AUD-002, TST-SEC-015 and TST-SCH-014.

### Cross-work-package dependencies
There are 18 cross-WP dependency records involving WP-01; all remain OPEN:
XWP-001, XWP-002, XWP-003, XWP-005, XWP-007, XWP-008, XWP-012, XWP-042, XWP-043, XWP-044, XWP-045, XWP-054, XWP-057, XWP-058, XWP-059, XWP-060, XWP-063 and XWP-065.

These counts are traceability assignments, not completed work or acceptance evidence.

## 6. Draft WP-01 architecture rules to reconcile and freeze

1. Every Module belongs to exactly one Project.
2. Every Activity belongs to exactly one immediate Module parent.
3. Every Task belongs to exactly one immediate Activity parent.
4. Every Sub-Task belongs to exactly one immediate Task parent.
5. Each relationship uses a typed entity identity; textual IDs may coincide across different entity types, but must be unique within their own entity type and Project scope as defined by the canonical identity contract.
6. Every parent and child must resolve to the same Project; missing, duplicate, ambiguous, cross-Project or archived parent references fail closed.
7. Higher-level ancestry is derived and verified through the immediate-parent chain. Duplicated ancestor fields, where retained for compatibility/storage, must match the derived chain and cannot become competing sources of truth.
8. Progress roll-up follows immediate children and the approved method; no prohibited direct-level child shortcut or blind percentage average is allowed.
9. Schedule, quality, EVM, governance, archive/restore, UI, reporting, import and export consumers must use consistent typed node identity and ancestry rules.
10. Re-parenting and deletion are governed by existing dependent-record and lifecycle protections; do not silently move children or rewrite historical references.
11. Legacy source labels/fields are permitted only in explicit adapters and migration evidence. They are not canonical target entity names or relationship conventions.
12. Historical records with invalid or ambiguous hierarchy remain preserved and become explicit reconciliation exceptions. No parent is guessed and no record is silently reassigned.

These rules are a working consolidation of existing binding direction and source evidence. Any genuinely new business rule must be separately justified and approved; physical schema decisions remain with WP-03.

## 7. WP-01 exit criteria

WP-01 may be closed only when:
- The canonical entity definitions, immediate-parent relationships, typed identity and ancestry rules are documented consistently.
- The full source/API/UI/report/quality/EVM/progress/lifecycle consumer matrix has an explicit disposition for each hierarchy path.
- Conflicting legacy compatibility behavior is either removed from target paths or isolated behind an explicit migration/read adapter with defined exception behavior.
- No create/update/import/restore/progress/quality/EVM/report/UI path treats a direct Module→Task or Activity→Sub-Task as valid.
- Lifecycle, re-parent, archive/restore and dependency protections are consistent.
- Existing IDs/history are preserved; ambiguous records are exceptions, not guessed mappings.
- Relevant offline tests and static checks pass, with no test/gate status promoted absent its own evidence.
- WP-01 findings and acceptance scenarios have evidence-backed dispositions and dependencies are resolved or formally accepted.
- WP-03/WP-04/WP-05/WP-06/WP-07/WP-08 interfaces are documented without taking over their ownership.

## 8. Next work

1. Establish the standards baseline in [WP01_INDUSTRY_PRACTICE_CONFORMANCE.md](WP01_INDUSTRY_PRACTICE_CONFORMANCE.md), using ISO 21502:2020, ISO 21511:2018, PMI PMBOK Guide Eighth Edition and WBS Practice Standard Third Edition, and the GAO Schedule Assessment Guide.
2. Build and maintain the source consumer/call-path matrix in [WP01_HIERARCHY_CONSUMER_MATRIX.md](WP01_HIERARCHY_CONSUMER_MATRIX.md).
3. Resolve the standards-critical distinction between deliverable-oriented scope/WBS and the schedule activity/dependency network, especially the dual use of Activity in current source.
4. Define typed schedule endpoint identity, progress measurement/roll-up, deliverable acceptance and anti-double-counting rules.
5. Reconcile the canonical logical contract with CoreExecutionDomain and all runtime/UI/report consumers; define the legacy read/migration exception boundary.
6. Map WP-01 findings and acceptance scenarios to source paths and evidence. Only then implement the smallest necessary source changes and focused offline tests.

**Current result:** The preliminary baseline observations above were superseded by the integrated logical design adopted under DEC-029. WP-01 design is closed; downstream implementation and acceptance remain open. The formal design-exit audit is recorded in WP01_EXIT_AUDIT.md.


## 9. Industry-practice requirement and standards baseline — 2026-12-19

The user explicitly requires WP-01 to follow recognized project-management standards and industry practice. The standards basis and tailoring rules are documented in [WP01_INDUSTRY_PRACTICE_CONFORMANCE.md](WP01_INDUSTRY_PRACTICE_CONFORMANCE.md). The first complete source consumer/call-path matrix is [WP01_HIERARCHY_CONSUMER_MATRIX.md](WP01_HIERARCHY_CONSUMER_MATRIX.md).

The key issue is not the five-level naming itself: the existing Activity entity is also a schedulable node with dates, durations, dependency and CPM behavior. Industry practice distinguishes deliverable-oriented scope/WBS from the schedule network. WP-01 must define their relationship and prevent the hierarchy tree from being mistaken for the schedule logic. This is a design blocker for freeze, not authority to add a new table or alter the binding five-level hierarchy.

The current source also has a typed-identity mismatch: the isolated logical domain uses typed IDs, while the schedule node resolver searches by unqualified text ID and rejects collisions across Activity/Task/Sub-Task. Resolve the logical endpoint contract before WP-03 decides physical fields.

No source, test, physical schema or environment was changed in this standards/call-path review.

## 10. CPM and schedule-model evidence — 2026-12-19

Further source inspection confirms Activity, Task and Sub-Task records are placed in one CPM node set, while the CPM calculation uses explicit predecessor/successor records and does not derive schedule logic from parent-child hierarchy. The helper requires integer baseline duration and integer lag/lead values. The Gantt adapter maps CPM working-day offsets to calendar dates through `mapAppsScriptCpmActivityDates_` in `Database.gs`. The mapper applies configured weekdays, excludes holidays and honors date exceptions (which override weekday/holiday rules). The CPM core remains an offset calculator and does not model resource calendars/capacity. The immutable baseline snapshot preserves calendar ID/version/assignment version/definition hash. Existing `PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md` already documents the remaining historical assignment reference and global-ID uniqueness gaps; do not repeat that source audit.

The working architecture recommendation is in [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md). It is not yet frozen. WP-01 must decide schedule-eligible nodes, summary versus work-package scheduling, typed dependency endpoints, milestone links and anti-double-counting rules before handoff to WP-03/WP-05/WP-06.


## 11. Refined working model — terminal work packages — 2026-12-19

The working recommendation now assigns schedule and objective progress to terminal Activity/Task/Sub-Task nodes. Activity or Task nodes with children are summary scope elements; their dates/progress are derived from child work packages. Module remains a scope grouping/summary container. Schedule dependencies are typed edges between eligible terminal work packages, never inferred from parent-child membership. Existing parent-level schedule/dependency/progress/EVM records must be preserved and explicitly dispositioned; do not automatically move or discard them.


## 12. Standards currency correction — 2026-12-19

The standards reference baseline has been rechecked against official ISO/PMI/GAO sources. ISO 21511:2026 (published 2026-12-02) replaces ISO 21511:2018; ISO 21508:2026 (published 2026-02-06) replaces ISO 21508:2018; ISO 21512:2024 has Amendment 1:2026; ISO 21502:2020 remains the published project-management guidance edition while its revision proceeds; PMI PMBOK Guide Eighth Edition was published November 2025; GAO-16-89G remains the public Schedule Assessment Guide. The WP-01 standards baseline is updated accordingly. This is a documentation correction only; no finding, test or gate is closed.


## 12. Standards currency correction — 2026-12-19

The standards reference baseline has been rechecked against official ISO/PMI/GAO sources. ISO 21511:2026 (published 2026-12-02) replaces ISO 21511:2018; ISO 21508:2026 (published 2026-02-06) replaces ISO 21508:2018; ISO 21512:2024 has Amendment 1:2026; ISO 21502:2020 remains the published project-management guidance edition while its revision proceeds; PMI PMBOK Guide Eighth Edition was published November 2025; GAO-16-89G remains the public Schedule Assessment Guide. The WP-01 standards baseline is updated accordingly. This is a documentation correction only; no finding, test or gate is closed.


## 13. Schedule/work-package/progress source reconciliation — 2026-12-19

A source-backed assessment is now recorded in [WP01_SCHEDULE_AND_PROGRESS_MODEL_RECONCILIATION.md](WP01_SCHEDULE_AND_PROGRESS_MODEL_RECONCILIATION.md). It verifies that the progress calculator derives parent values from immediate children and rejects invalid direct-parent Sub-Tasks, while the schedule dependency resolver still uses unqualified IDs across Activity/Task/Sub-Task and does not enforce terminal-only eligibility. Activity dependencies and lower-node dependencies follow separate write paths. EVM evidence supports one execution node plus optional Activity ancestry and Module context, but does not currently enforce terminal-only measurement. The terminal work-package model therefore remains a logical recommendation requiring a consistent consumer contract and bounded implementation. No source/test/physical schema/live data change occurred.


## 14. WP-01 finding/test/dependency crosswalk — 2026-12-19

The traceability artifact [WP01_ACCEPTANCE_AND_DEPENDENCY_CROSSWALK.md](WP01_ACCEPTANCE_AND_DEPENDENCY_CROSSWALK.md) now maps all 17 WP-01 audit finding assignments, 18 WP-01 acceptance scenarios and 18 cross-WP dependencies to the architecture questions and package ownership boundaries. All linked findings remain OPEN, tests NOT_STARTED and dependencies OPEN. This is not closure evidence.
\n\n## 15. Branch-wide audit reuse and milestone/calendar reconciliation — 2026-12-19\n\nA complete recursive branch inventory (143 entries, not truncated) and source/documentation reuse review was completed before further WP-01 work. It identified existing authoritative audits for calendar fields/consumers, typed schedule graph/identity, Activity fields/dependencies, Project Controls and baselines, Task/Sub-Task persistence, Quality/Execution relationships, EVM/PMO reporting, and user/calendar references. Their source findings are now consolidated in `WP01_SCHEDULE_AND_PROGRESS_MODEL_RECONCILIATION.md` §8. These existing audits are reused; no duplicate source audit or new finding/dependency/test IDs are needed.\n\nThe milestone contract is already partly established in `PROJECT_CONTROLS_AND_BASELINE_AUDIT.md`: Project-owned, optional Module association via `Main_WBS_ID`; UI-required `Milestone_Name`; status choices Pending/In Progress/Completed/Delayed/Missed; optional Baseline_Date, Forecast_Date and Actual_Date. The shared backend writer does not enforce the UI requiredness, enum or date format. Milestones are not current CPM nodes or direct typed schedule dependency endpoints. WP-01's remaining decision is whether Module-level traceability is sufficient or a minimal typed work-package reference is demonstrably essential.\n\nThe Project calendar mapper has now been inspected directly. It honors configured working weekdays, holidays and date exceptions; exceptions override the holiday/weekday test. Resource calendars/capacity are not applied. The existing calendar audit already records the outstanding history-integrity gaps (global assignment-ID uniqueness in writer precheck and historical catalog-reference validation).\n