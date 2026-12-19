# WP-01 Hierarchy Consumer and Call-Path Matrix

**Date:** 2026-12-19  
**Branch:** `modernization/control-baseline`  
**Status:** BASELINE REVIEW — no finding or acceptance item is closed by this matrix.  
**Related:** [WP01_BASELINE_ASSESSMENT.md](WP01_BASELINE_ASSESSMENT.md), [WP01_INDUSTRY_PRACTICE_CONFORMANCE.md](WP01_INDUSTRY_PRACTICE_CONFORMANCE.md)

## 1. Canonical logical entities

| Canonical entity | Current source representation | Canonical immediate parent |
|---|---|---|
| Project | Projects / Project_ID | None |
| Module | MAIN_WBS / Main_WBS_ID | Project |
| Activity | ACTIVITIES / Activity_ID | Module |
| Task | SUB_ACTIVITIES / Sub_Activity_ID | Activity |
| Sub-Task | TASKS / Task_ID | Task |

Source-era names in the middle column are evidence identifiers only. They must not be copied into target APIs, user-facing labels, canonical schema or new target conventions.

## 2. Consumer matrix

| Consumer / source path | Current behavior evidenced | WP-01 target rule / disposition | Package boundary |
|---|---|---|---|
| Logical domain: `CoreExecutionDomain.gs` — `PMS_CORE_EXECUTION_ENTITY_CONTRACT`, `pmsCoreExecutionValidateHierarchy` | Declares typed Project/Module/Activity/Task/Sub_Task identities and immediate-parent FKs; validates missing/duplicate typed IDs, Project scope, exact parent, same-Project ancestry and active-child lifecycle. Isolated from live Apps Script/Sheets. | Retain as the leading logical reference; reconcile its rules with actual source consumers and test fixtures. Runtime integration is not yet proven. | WP-01 logical contract; WP-03 physical mapping; WP-05 implementation. |
| Module writer: `Code.gs` — `apiSaveMainWbs` | Requires an existing active Project, project-scoped authorization and Module name; handles schedule/progress attributes. | Module must have one Project; clarify which Module attributes are scope/deliverable metadata versus schedule/progress summaries. | WP-01 semantics; WP-02 authorization; WP-03 fields; WP-05 writer. |
| Activity writer: `Code.gs` — `apiSaveActivity` | Requires one Module parent and includes baseline/actual dates, duration, predecessor and schedule-related behavior. | Immediate parent is Module. Critical semantic question: Activity is currently both a hierarchy node and a scheduled activity; resolve scope/WBS versus schedule meaning before freeze. | WP-01 domain decision; WP-05 workflow; WP-06 CPM/reporting; WP-03 fields. |
| Task writer: `Code.gs` — `apiSaveSubActivity` | Creates/updates logical Task under an Activity; derives Module ancestry through the Activity. | Enforce exactly one immediate Activity parent; derive/verify Module ancestry. | WP-01 relationship; WP-05 writer; WP-03 field mapping. |
| Sub-Task writer: `Code.gs` — `apiSaveTask` | Rejects parent types other than the immediate Task parent; derives ancestry and protects re-parenting. | Keep strict immediate Task parent. Preserve legacy invalid rows as migration/reconciliation exceptions; no inferred reparenting. | WP-01 contract; WP-05 implementation; WP-04 exception handling. |
| Shared parent resolver: `Code.gs` — `resolveExecutionParent_` | Accepts Module, Activity and Task discriminator values and returns ancestor IDs. It therefore has a broader accepted input domain than the Sub-Task writer. | Split or constrain resolver contracts by child entity. A Sub-Task write path must accept only Task. Any legacy read adapter must be explicit, non-authoritative for new writes and exception-producing. | WP-01 contract; WP-05 implementation; WP-04 migration adapter. |
| Progress calculation: `ExecutionHierarchyProgress.gs` — `calculateExecutionHierarchyProgress_` | Validates typed uniqueness and Project scope; requires Sub-Task immediate parent to be Task and validates ancestor consistency. It contains legacy parent inference from ancestor fields when discriminator is absent; old direct-parent maps remain declared but the strict validation rejects those rows. | One canonical parent resolver; no silent inference for target writes. Legacy data requires a separately identified adapter/exception path. Define scope-based roll-up and measurement basis in line with WP-01 standards. | WP-01 roll-up semantics; WP-05 calculation; WP-06 metrics; WP-04 legacy exceptions. |
| Schedule dependency writer: `Code.gs` — `apiSaveExecutionDependency` | Uses `findExecutionScheduleNode_`, validates Project ownership, dependency type and cycles; Activity dependencies have a separate editor path. | Parent-child hierarchy and predecessor/successor graph remain distinct. All schedule links must be typed, project-scoped and cycle-checked across the supported schedule graph. | WP-01 relationship model; WP-05 workflow; WP-06 CPM; WP-03 physical endpoint fields. |
| Schedule node resolver: `Code.gs` — `findExecutionScheduleNode_` | Searches Activity, Task and Sub-Task tables by unqualified text ID; rejects a match if the same text occurs in more than one entity table. | This differs from the logical domain's typed identity rule, where the same text ID may exist in different entity types. Resolve by typed endpoints or an explicitly approved uniqueness constraint; do not silently assume global uniqueness. | WP-01 typed identity; WP-03 schema; WP-05/06 implementation. |
| CPM engine: `Code.gs` — `buildAppsScriptExecutionCpmSummary_` / `buildAppsScriptCpmSummary_` | Builds one graph from Activity, Task and Sub-Task as independent nodes; parent metadata is not converted into schedule precedence. CPM calculates whole-working-day offsets and whole-day lag/lead; the separate Gantt mapper translates offsets using the assigned Project calendar's weekdays, holidays and date exceptions. Resource calendars/capacity are not applied. | Working model: only terminal Activity/Task/Sub-Task work packages are CPM nodes; parent nodes with children are summary/roll-up items. Require typed endpoints, realistic duration/calendar rules, valid critical path/float and traceability to scope. Validate legacy parent-level schedule links before freezing. | WP-01 conceptual graph; WP-05 integration; WP-06 CPM/reporting. |
| Quality Acceptance: `Governance.gs` — `apiRecordQualityAcceptance` | Accepts one Activity, Task or Sub-Task target and checks ancestry using source-era fields/discriminators. | Use one canonical typed execution-node reference and explicit deliverable/acceptance target semantics. Activity completion and deliverable acceptance must not be conflated. | WP-01 semantics; WP-03 fields; WP-05 workflow; WP-06 evidence/report. |
| EVM evidence: `EVM.gs` — `evmValidateEvidenceReferences_`, `apiCreateEvmEarnedValueEvidence` | Evidence may reference Activity, Task, Sub-Task, WBS or a source acceptance; validates Project ownership, ancestry and archive state. | Establish one traceable link from approved scope/baseline to the measurement object and accepted output. Prevent duplicate earned value or double counting across ancestor/descendant nodes. | WP-01 traceability; WP-03 schema; WP-05 workflow; WP-06 EVM. |
| Re-parenting: `Code.gs` — `assertExecutionReparentSafe_` | Blocks re-parenting where progress, quality, EVM or governance references exist. | Preserve stable identity/history and all controlled references. Re-parent only through a governed operation with explicit impact and approvals; do not rewrite historical references. | WP-01 lifecycle rule; WP-05 workflow; WP-04 migration exceptions. |
| Archive/restore: `Code.gs` — `apiSetWbsRecordArchived`, `apiArchiveExecutionRecord` | Separate Module/Activity and Task/Sub-Task handlers check active children, parent state and some historical references. | Define consistent ancestor/descendant lifecycle semantics; active children cannot remain beneath archived parents; restoration requires a valid active parent and no bypass of reference protections. | WP-01 lifecycle; WP-05 implementation; WP-03 field state. |
| Delete: `Code.gs` — `apiDeleteWbsRecord` and Change Set safety | Module/Activity deletion calls cross-module delete-safety checks and progress recalculation. | Deletion must respect all dependent scope, schedule, cost, resource, quality, approval, audit and historical references. Archive is not a substitute for a complete deletion policy. | WP-01 relationship semantics; WP-05 workflow; WP-03 referential behavior. |
| UI tree: `index.html` — `taskHasParent_`, `renderWbsTree` | UI fallback logic can classify a Sub-Task as directly under Activity or Module when no explicit parent discriminator exists; render tree includes direct-parent branches. | UI must render only canonical parent-child relationships as valid. Invalid legacy records should be clearly segregated as exceptions and never presented as valid target hierarchy. | WP-01 semantics; WP-07 presentation; WP-04 exceptions. |
| UI create/update: `index.html` — `handleSaveExecutionChild_` | Form sends parent discriminator and ID, then calls source endpoints for Task/Sub-Task. | Target UI/API contracts use canonical entity names and typed references; source endpoint names remain adapter evidence only. | WP-01 contract; WP-05 API; WP-07 UI. |
| Hierarchy export: `index.html` — `exportHierarchicalWbsTree_` | Exports Module → Activity → Task → Sub-Task tree and a separate dependency list; includes schedule and progress fields. | Report must distinguish scope/WBS hierarchy, schedule network, baseline/forecast/actual and accepted deliverables; avoid presenting one tree as the complete schedule logic. | WP-01 traceability; WP-06 export/report; WP-07 UI. |
| Project schedule read: `Code.gs` — `apiGetProjectWbsAndSchedule` | Loads active hierarchy records, dependencies, CPM summary and accepted quantities where configured. | Ensure every projection is derived from the same canonical typed source records and reports missing/ambiguous links explicitly. | WP-01 contract; WP-05 read service; WP-06 reporting. |

### Additional schedule/control consumers reused from existing branch audits

| Consumer / source path | Current behavior evidenced | WP-01 target rule / disposition | Package boundary |
|---|---|---|---|
| Milestone control record: Code.gs Project Controls registry; see PROJECT_CONTROLS_AND_BASELINE_AUDIT.md and PROJECT_CONTROLS_REPORTING_AND_VALIDATION_AUDIT.md | Project-owned record with optional same-Project Module Main_WBS_ID; baseline/forecast/actual dates and UI status options. Generic backend writer does not enforce UI requiredness, enum or date format. Not included as a CPM node or typed dependency endpoint. | Retain as separate Project/optional Module control milestone, not work package/EV unit. Confirm Module-level traceability is sufficient; no new CPM node/link by default. | WP-01 semantics; WP-03 fields; WP-05 validation; WP-06 reporting; WP-07 UI. |
| Project Calendar: Database.gs calendar catalog/assignment readers and mapAppsScriptCpmActivityDates_; see PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md | Immutable versioned definitions include timezone, weekdays, hours/day, holidays and date exceptions. Mapper applies weekdays/holidays/exceptions to CPM working-day offsets; exceptions override weekday/holiday rules. Resource calendars/capacity are not applied. | Use exact Project-assigned calendar version for schedule date mapping; preserve baseline calendar snapshot; keep resource calendars outside current capability. | WP-01 semantics; WP-03 fields/history; WP-05 integration; WP-06 CPM; WP-08 tests. |
| Project baseline snapshot: Governance.gs buildProjectBaselineSnapshotUnderLock_; see PROJECT_CONTROLS_AND_BASELINE_AUDIT.md and SCHEDULE_DEPENDENCY_GRAPH_CONTRACT_AUDIT.md | Immutable schemaVersion 3 snapshot contains scope/schedule arrays and scheduleCalendar; typed dependency endpoint metadata is absent. Approval/history validation does not validate all child arrays or embedded Project ownership. | Preserve schemaVersion 3 unchanged; any typed dependency snapshot is a future versioned contract. Do not rewrite historical snapshots. | WP-01 logical versioning; WP-03 schema; WP-04 exceptions; WP-05/06 consumers; WP-08 regression. |

## 3. Cross-cutting findings to resolve

A working scope/WBS-to-schedule model is now documented in [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md). It is a recommendation pending WP-01 design freeze, not an approved physical schema.


1. **Scope/WBS versus schedule semantics:** Activity has schedule fields and dependency/critical-path behavior. Define whether it is also a deliverable-oriented scope element or whether an explicit scope-to-schedule relationship is needed. Reuse existing entities first; physical schema belongs to WP-03.
2. **Typed identity versus unqualified dependency IDs:** CoreExecutionDomain permits same textual ID across entity types, while the current schedule resolver rejects ambiguous same-text IDs because endpoints are untyped. Agree the logical typed endpoint contract before schema decisions.
3. **Legacy inference boundary:** Save and progress validation reject invalid direct Module/Activity Sub-Task parents, but resolver/UI/CPM compatibility code still reads broader legacy relationships. No legacy fallback may authorize a new target write.
4. **Progress/EVM anti-double-counting:** Establish one measurement basis per scope/control unit and prevent a parent and its child from both earning the same scope/progress/value.
5. **Acceptance versus activity completion:** Define deliverable acceptance as a controlled evidence-based outcome, not merely a schedule status or self-reported percentage.
6. **Lifecycle and referential integrity:** Align archive, restore, re-parent and delete behavior across all descendants and dependent domain records, preserving history and audit evidence.

## 4. Evidence and scope controls

- The original hierarchy source inventory was created at branch HEAD `2655d73a7771e966a75e13837f2e283fc60040de`. It was revalidated during the branch-wide WP-01 review at HEAD `f0b580131ecf7895c00d998bfe4fddbb53bcf823`; the additional milestone/calendar/baseline consumers reuse their existing detailed source audits rather than repeat field-level work.
- It is a source-contract inventory, not a runtime test result.
- It does not close PMS-HIE-001 through PMS-HIE-007 or any shared finding.
- It does not promote any acceptance scenario or gate.
- It does not authorize schema, application source, live data, TEST/Production, migration or deployment changes.


**Working recommendation update:** see [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md) §8 for the integrated logical contract proposal. Schedule and objective progress are assigned to terminal work-package nodes; parent hierarchy nodes with children are summary elements. This avoids double counting only if existing parent-level records and links are reconciled without data loss.


## 5. Integrated contract coverage check — 2026-12-19

The consumer rows above were checked against section 8 of WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md. This is a design-coverage crosswalk, not evidence that runtime consumers have been corrected or tested.

| Consumer | Contract coverage | Implementation/evidence owner |
|---|---|---|
| Logical domain | §8.1, §8.6 | WP-01 semantics; WP-03 mapping; WP-05 integration |
| Module writer | §8.1, §8.5 | WP-02 authorization; WP-05 writer; WP-03 fields |
| Activity writer | §8.1, §8.2, §8.5 | WP-05 writer; WP-06 schedule/progress calculation; WP-03 fields |
| Task writer | §8.1, §8.6 | WP-05 writer; WP-04 legacy exceptions |
| Sub-Task writer | §8.1, §8.6 | WP-05 writer; WP-04 legacy exceptions |
| Shared parent resolver | §8.1, §8.6 | WP-05 resolver; WP-04 read/migration adapter |
| Progress calculation | §8.1, §8.5 | WP-05 calculation; WP-06 metrics; WP-04 legacy exceptions |
| Schedule dependency writer | §8.2 | WP-05 workflow; WP-03 typed fields; WP-06 CPM |
| Schedule node resolver | §8.2 | WP-03 typed identity; WP-05/06 implementation |
| CPM engine and date mapping | §8.2, §8.3 | WP-05 integration; WP-06 CPM; WP-08 regression |
| Quality Acceptance | §8.1, §8.5 | WP-03 typed references; WP-05 governance; WP-06 reporting |
| EVM evidence and calculations | §8.5 | WP-05 evidence workflow; WP-06 EVM; WP-03 schema |
| Re-parenting | §8.1, §8.6 | WP-05 workflow; WP-04 historical exceptions |
| Archive/restore | §8.1, §8.6 | WP-05 lifecycle; WP-03 referential behavior |
| Delete and Change Set safety | §8.6 | WP-05 lifecycle; WP-03 referential behavior; WP-08 regression |
| UI hierarchy tree | §8.1, §8.6 | WP-07 UI; WP-04 exception presentation |
| UI create/update | §8.1, §8.2, §8.6 | WP-05 API; WP-07 UI |
| Hierarchy export | §8.1–§8.5 | WP-06 export/report; WP-07 presentation |
| Project schedule read | §8.1–§8.5 | WP-05 read service; WP-06 reporting |
| Milestone control record | §8.4 | WP-03 field contract; WP-05 validation; WP-06 reporting; WP-07 UI |
| Project calendar | §8.3 | WP-03 fields/history; WP-05 integration; WP-06 CPM; WP-08 regression |
| Project baseline snapshot | §8.3, §8.6 | WP-03 versioned contract; WP-04 legacy preservation; WP-05/06 readers; WP-08 regression |

**Coverage result:** every current hierarchy/schedule/progress/quality/EVM/lifecycle/UI/report consumer in this matrix has a corresponding proposed logical rule and an implementation owner. Remaining gaps are not missing audit coverage; they are unresolved design choices or source defects to be handled in the owning package. The principal WP-01 decision still open is the sufficiency of Module-level milestone traceability versus a justified direct work-package link. This matrix does not close any finding, dependency or acceptance scenario.


## 6. Activity scope-versus-schedule semantic disposition — 2026-12-19

The former cross-cutting question in §3.1 (whether Activity is a WBS scope element or a scheduled activity) is resolved in the WP-01 proposed logical contract, sections 8.1–8.2 of `WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md`:

- Activity is always a canonical WBS/scope element under one Module.
- If an Activity has Task children, it is a summary scope element; its schedule/progress/earned value are derived from eligible children and it is not independently CPM-eligible.
- If an Activity has no Task children, it may itself be a terminal work package and a CPM schedule node, provided it has bounded scope, accountable ownership and a measurable completion basis.
- The existing Activity_CPM and EXECUTION_SCHEDULE edge families remain distinct typed precedence relationships. Both dependency endpoints must resolve to terminal eligible work packages in the target model; hierarchy membership never implies precedence.
- No additional scope entity or Activity-to-schedule mapping table is proposed. WP-03 owns physical representation; WP-05/06 own writer, CPM and reporting conformance; WP-04 classifies conflicting historical parent-level schedule records.

**Disposition:** WP-01 logical semantic question closed at design-proposal level; runtime/source conformance remains OPEN for downstream packages. This is not a finding closure or physical schema authorization.

The remaining formal WP-01 design-review item is acceptance of the integrated logical contract and the minimal Project-owned/optional Module-scoped Milestone boundary. The recommendation is recorded in A-08 and conceptual model §8.4; no direct terminal work-package link or CPM Milestone node is included in the current baseline.
