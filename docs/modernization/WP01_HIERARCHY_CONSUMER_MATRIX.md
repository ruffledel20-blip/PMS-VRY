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
| CPM engine: `Code.gs` — `buildAppsScriptExecutionCpmSummary_` / `buildAppsScriptCpmSummary_` | Builds one graph from Activity, Task and Sub-Task as independent nodes; parent metadata is not converted into schedule precedence. CPM requires whole-number baseline duration and whole-day lag/lead; current calendar note says weekends, holidays and resource calendars are not applied. | Working model: only terminal Activity/Task/Sub-Task work packages are CPM nodes; parent nodes with children are summary/roll-up items. Require typed endpoints, realistic duration/calendar rules, valid critical path/float and traceability to scope. Validate legacy parent-level schedule links before freezing. | WP-01 conceptual graph; WP-05 integration; WP-06 CPM/reporting. |
| Quality Acceptance: `Governance.gs` — `apiRecordQualityAcceptance` | Accepts one Activity, Task or Sub-Task target and checks ancestry using source-era fields/discriminators. | Use one canonical typed execution-node reference and explicit deliverable/acceptance target semantics. Activity completion and deliverable acceptance must not be conflated. | WP-01 semantics; WP-03 fields; WP-05 workflow; WP-06 evidence/report. |
| EVM evidence: `EVM.gs` — `evmValidateEvidenceReferences_`, `apiCreateEvmEarnedValueEvidence` | Evidence may reference Activity, Task, Sub-Task, WBS or a source acceptance; validates Project ownership, ancestry and archive state. | Establish one traceable link from approved scope/baseline to the measurement object and accepted output. Prevent duplicate earned value or double counting across ancestor/descendant nodes. | WP-01 traceability; WP-03 schema; WP-05 workflow; WP-06 EVM. |
| Re-parenting: `Code.gs` — `assertExecutionReparentSafe_` | Blocks re-parenting where progress, quality, EVM or governance references exist. | Preserve stable identity/history and all controlled references. Re-parent only through a governed operation with explicit impact and approvals; do not rewrite historical references. | WP-01 lifecycle rule; WP-05 workflow; WP-04 migration exceptions. |
| Archive/restore: `Code.gs` — `apiSetWbsRecordArchived`, `apiArchiveExecutionRecord` | Separate Module/Activity and Task/Sub-Task handlers check active children, parent state and some historical references. | Define consistent ancestor/descendant lifecycle semantics; active children cannot remain beneath archived parents; restoration requires a valid active parent and no bypass of reference protections. | WP-01 lifecycle; WP-05 implementation; WP-03 field state. |
| Delete: `Code.gs` — `apiDeleteWbsRecord` and Change Set safety | Module/Activity deletion calls cross-module delete-safety checks and progress recalculation. | Deletion must respect all dependent scope, schedule, cost, resource, quality, approval, audit and historical references. Archive is not a substitute for a complete deletion policy. | WP-01 relationship semantics; WP-05 workflow; WP-03 referential behavior. |
| UI tree: `index.html` — `taskHasParent_`, `renderWbsTree` | UI fallback logic can classify a Sub-Task as directly under Activity or Module when no explicit parent discriminator exists; render tree includes direct-parent branches. | UI must render only canonical parent-child relationships as valid. Invalid legacy records should be clearly segregated as exceptions and never presented as valid target hierarchy. | WP-01 semantics; WP-07 presentation; WP-04 exceptions. |
| UI create/update: `index.html` — `handleSaveExecutionChild_` | Form sends parent discriminator and ID, then calls source endpoints for Task/Sub-Task. | Target UI/API contracts use canonical entity names and typed references; source endpoint names remain adapter evidence only. | WP-01 contract; WP-05 API; WP-07 UI. |
| Hierarchy export: `index.html` — `exportHierarchicalWbsTree_` | Exports Module → Activity → Task → Sub-Task tree and a separate dependency list; includes schedule and progress fields. | Report must distinguish scope/WBS hierarchy, schedule network, baseline/forecast/actual and accepted deliverables; avoid presenting one tree as the complete schedule logic. | WP-01 traceability; WP-06 export/report; WP-07 UI. |
| Project schedule read: `Code.gs` — `apiGetProjectWbsAndSchedule` | Loads active hierarchy records, dependencies, CPM summary and accepted quantities where configured. | Ensure every projection is derived from the same canonical typed source records and reports missing/ambiguous links explicitly. | WP-01 contract; WP-05 read service; WP-06 reporting. |

## 3. Cross-cutting findings to resolve

A working scope/WBS-to-schedule model is now documented in [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md). It is a recommendation pending WP-01 design freeze, not an approved physical schema.


1. **Scope/WBS versus schedule semantics:** Activity has schedule fields and dependency/critical-path behavior. Define whether it is also a deliverable-oriented scope element or whether an explicit scope-to-schedule relationship is needed. Reuse existing entities first; physical schema belongs to WP-03.
2. **Typed identity versus unqualified dependency IDs:** CoreExecutionDomain permits same textual ID across entity types, while the current schedule resolver rejects ambiguous same-text IDs because endpoints are untyped. Agree the logical typed endpoint contract before schema decisions.
3. **Legacy inference boundary:** Save and progress validation reject invalid direct Module/Activity Sub-Task parents, but resolver/UI/CPM compatibility code still reads broader legacy relationships. No legacy fallback may authorize a new target write.
4. **Progress/EVM anti-double-counting:** Establish one measurement basis per scope/control unit and prevent a parent and its child from both earning the same scope/progress/value.
5. **Acceptance versus activity completion:** Define deliverable acceptance as a controlled evidence-based outcome, not merely a schedule status or self-reported percentage.
6. **Lifecycle and referential integrity:** Align archive, restore, re-parent and delete behavior across all descendants and dependent domain records, preserving history and audit evidence.

## 4. Evidence and scope controls

- The matrix is based on source inspection at branch HEAD `2655d73a7771e966a75e13837f2e283fc60040de`; source file blob IDs are recorded in the repository history.
- It is a source-contract inventory, not a runtime test result.
- It does not close PMS-HIE-001 through PMS-HIE-007 or any shared finding.
- It does not promote any acceptance scenario or gate.
- It does not authorize schema, application source, live data, TEST/Production, migration or deployment changes.


**Working recommendation update:** see [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md). Schedule and objective progress are assigned to terminal work-package nodes; parent hierarchy nodes with children are summary elements. This avoids double counting only if existing parent-level records and links are reconciled without data loss.
