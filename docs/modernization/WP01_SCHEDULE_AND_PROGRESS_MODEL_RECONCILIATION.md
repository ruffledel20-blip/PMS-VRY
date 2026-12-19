# WP-01 Schedule, Work-Package and Progress Reconciliation

**Date:** 2026-12-19  
**Branch:** `modernization/control-baseline`  
**Status:** SOURCE-VALIDATED WORKING DESIGN — AUDITING; not frozen  
**Related:** WP01_INDUSTRY_PRACTICE_CONFORMANCE.md; WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md; WP01_HIERARCHY_CONSUMER_MATRIX.md

## 1. Purpose

This note reconciles the current source behavior with the standards-informed working model for scope decomposition, work packages, schedule logic, progress, deliverable acceptance and earned value. It is a logical architecture assessment, not a physical schema or implementation approval.

The governing target hierarchy remains **Project → Module → Activity → Task → Sub-Task**. Legacy table/field names in source are migration evidence only.

## 2. Source evidence confirmed

### 2.1 Hierarchy and progress

- `CoreExecutionDomain.gs` provides an isolated typed five-entity model with immediate-parent, same-Project ancestry, uniqueness and active-parent checks.
- `ExecutionHierarchyProgress.gs` derives parent progress from immediate children and supports approved Activity weights, manually approved WBS weights, quantity-based, accepted-quantity-based and duration-based weighting.
- The progress calculator rejects a Sub-Task unless its immediate parent is the logical Task. It still contains direct-Module/direct-Activity collection branches, but the strict parent check makes those branches unreachable for valid inputs. These are legacy/dead-path cleanup candidates, not permission to accept those relationships.
- Project progress is rolled through Module allocations when Modules exist; Activity allocations are used only when no Modules are present. Weighted calculations return no aggregate when required inputs/weights are missing; manual sibling allocations must total 100%. Do not silently normalize missing or inconsistent weights.

### 2.2 Schedule writers and dependency graph

- `apiSaveActivity` requires an immediate Module parent and stores baseline/actual schedule dates, duration, progress inputs and a legacy single predecessor relationship. Activity predecessor validation is Activity-specific.
- `findExecutionScheduleNode_` searches Activity, Task and Sub-Task records by unqualified text ID. It rejects missing or ambiguous IDs across these types and checks Project ownership and archive state. It does not receive an entity type as part of the endpoint.
- `apiSaveExecutionDependency` uses that resolver for execution hierarchy dependencies. Its successor cannot be an Activity because Activity dependencies are managed by the separate Activity editor; lower-node dependencies are managed through a separate path. The current handler does not enforce the working terminal-only eligibility rule.
- The CPM implementation treats Activity/Task/Sub-Task as schedule nodes using explicit dependency records rather than deriving precedence from parent-child membership. The Gantt adapter exposes Project-calendar read, version creation and Project assignment endpoints. It conditionally maps CPM dates against the assigned Project calendar/version through `mapAppsScriptCpmActivityDates_`; it reports calendar unavailable when no assignment or mapping is available. The CPM calculation itself uses working-day duration and integer lag/lead. The baseline snapshot captures the assigned calendar ID/version. The mapping implementation's non-working-day/holiday rules and resource-calendar treatment still require source verification.

### 2.3 EVM and acceptance linkage

- `apiCreateEvmEarnedValueEvidence` requires an approved cost baseline, control period, measurement method, evidence date and currency match. Evidence must identify an execution node, a Module/WBS, or a source acceptance.
- `evmValidateEvidenceReferences_` allows one execution node plus optional Activity ancestry, checks Project ownership, archive state and ancestry consistency, and checks optional Module/WBS consistency. It does not currently enforce that the execution node is terminal.
- `evmValidateQualityAcceptance_` requires the linked acceptance to be Accepted and checks its hierarchy references against the EVM evidence references.
- EVM calculation uses cumulative approved-period EV and AC ledgers, compares totals to independently approved period controls, and computes PV/EV/AC-derived SPI, CPI, EAC, ETC and VAC. This is useful existing control logic to preserve; WP-01 must define the single scope/work-package attribution basis, while WP-06 owns report/calculation presentation and WP-05 owns workflow implementation.
- Existing source acceptance linkage and EVM evidence uniqueness checks are not a complete proof of parent/child anti-double-counting across all possible node references.

## 3. Standards-informed logical rules recommended for design freeze

These rules are recommended for the target architecture and require final reconciliation against all consumer paths and existing history before freeze.

1. **Scope hierarchy:** keep the five approved entity types and exact immediate-parent rules. Children collectively represent all and only the parent scope (100% rule); do not create empty levels just to fill the hierarchy.
2. **Summary versus work package:** a hierarchy node with children is a summary scope element. A terminal Activity, Task or Sub-Task may be a work package when it has a bounded output, accountable owner, measurable completion basis and suitable schedule/cost/resource/acceptance attributes. Module is a scope grouping, not a CPM node.
3. **No duplicate parent work:** a summary node with children must not independently schedule or earn the same scope as those children. Its summary dates and progress are derived from eligible terminal work packages under approved rules. If genuine work exists at a summary level, it must be explicitly decomposed into a distinct child work package rather than counted twice.
4. **Schedule graph is separate:** predecessor/successor links are directed schedule relationships, never implied by parent-child membership. Use typed endpoints (entity type + immutable record ID + Project scope), explicit FS/SS/FF/SF semantics, controlled lag/lead, and reject self-links, cycles, cross-Project, missing, archived, ambiguous and ineligible summary endpoints.
5. **Schedule completeness and credibility:** the schedule must represent all necessary work; logically sequence it; use realistic durations and applicable Project calendar; calculate early/late dates, critical path and total float consistently; preserve baseline, current forecast and actual separately; record status/as-of dates and controlled baseline changes. Do not describe the current CPM output as calendar-accurate until its calendar limitations are resolved and tested.
6. **Milestones:** milestones are zero-duration control events, not additional scope or earned-value work. Their relationship to a Project, scope summary or terminal work package must be explicit and traceable. Exact treatment of current milestone records remains to be confirmed from their source contract.
7. **Progress measurement:** measure objective progress at the terminal work-package/measurement unit. Select a suitable method (physical quantity, weighted steps/milestones, accepted deliverable, or another approved method); distinguish reported, verified and accepted progress. Parent progress is a derived roll-up using documented weights/quantities and must not be a blind percentage average.
8. **EVM attribution:** assign each scope unit's budget and earned value once. Evidence must resolve to exactly one terminal work package or one accepted deliverable with an exact typed link; parent/Module references may be used as classification/reporting context but must not create duplicate earned value. Keep PV, EV and AC tied to the same approved baseline revision and control-period basis.
9. **Acceptance:** completion/status/progress is not itself deliverable acceptance. Acceptance requires defined criteria, authorized review and durable evidence linked to the exact deliverable/work-package identity.
10. **Lifecycle/history:** re-parent, archive, restore and deletion must preserve dependency, schedule, progress, acceptance, EVM, audit and historical references. Invalid or ambiguous historical structures remain explicit exceptions; no guessed reparenting or silent rewrite.

## 4. Important implementation and data boundary

The source code confirms that current schedule and EVM paths are broader than the proposed terminal work-package rule. No TEST/DEVELOP or row-level Production dataset is available in the current programme evidence to establish how many historical parent-level schedule/EVM records exist. The user has authorized target redesign using recognized practice and synthetic offline fixtures rather than blocking on unavailable environment data.

Therefore:
- Design the target contract against the standards and known business behavior.
- Preserve historical IDs and values.
- Treat any existing parent-level schedule/dependency/progress/EVM records that conflict with the target rule as identified migration/reconciliation exceptions until individually classified.
- Do not move their dates, dependencies, budget, EV or acceptance links to children by inference.
- WP-04 owns row-level mapping/exception treatment; WP-03 owns physical fields/constraints; WP-05 owns backend workflows; WP-06 owns CPM/EVM/report calculations; WP-07 owns UI; WP-08 owns non-live regression/readiness; WP-09 owns authorized live TEST verification/acceptance.

## 5. Design decisions still open

| Topic | Working recommendation | Required evidence before freeze |
|---|---|---|
| Terminal work-package eligibility | Only terminal Activity/Task/Sub-Task nodes are independently scheduled and measured. | Confirm every writer, reader, CPM builder, UI path and acceptance scenario applies the same rule. |
| Typed schedule endpoints | Logical endpoint includes entity type, record ID and Project. | Reconcile all existing dependency workflows and determine WP-03-compatible physical representation without relying on globally unique text IDs. |
| Multiple predecessors | Schedule network should support all legitimate predecessor relationships; a form may expose a simplified primary link only if it does not hide or overwrite other links. | Inspect all schedule dependency records/workflows and cycle/duplicate handling. |
| Milestones | Zero-duration control events linked to scope/schedule, not separate scope work. | Verify milestone entity fields, parent rules, schedule logic and acceptance tests. |
| Calendar | Project-assigned calendar/version governs working time; holidays/non-working days and exceptions must be respected. | Reconcile current calendar entities, versioning, CPM math and resource calendar scope. |
| EVM attribution | One EV measurement unit per terminal work package or accepted deliverable. | Reconcile EVM source IDs, quality acceptance, baseline allocation and duplicate-earning controls. |
| Summary dates/progress | Derived from eligible children using documented rules. | Define date roll-up, incomplete/missing inputs and approved weighting method. |

## 6. Work-package exit evidence

Before WP-01 can close:
- The rules in Section 3 are approved as one consistent logical contract.
- All source consumers in the hierarchy matrix have an explicit disposition.
- Existing source paths that violate the contract are identified for bounded implementation in WP-05/WP-06/WP-07 or migration exception handling in WP-04.
- The typed endpoint and logical schedule contract are documented for WP-03 physical mapping.
- Progress/EVM/acceptance attribution is unambiguous and prevents duplicate scope credit.
- Milestone and calendar contracts are resolved.
- WP-01 findings and 18 assigned acceptance scenarios are cross-referenced to evidence; none is closed merely by this document.
- Focused offline tests cover valid/invalid hierarchy, terminal eligibility, typed endpoint collisions, cycles, summary roll-up, progress weights, accepted quantity, EVM attribution and legacy exceptions.
- No live TEST acceptance is claimed; that belongs to WP-09 after WP-01–WP-08 closure and separate authorization.

## 7. Current conclusion

WP-01 remains **AUDITING**. The source supports the broad standards-based direction, but the terminal work-package rule, typed schedule endpoints, milestones, calendar behavior and EVM anti-double-counting are not yet frozen. The next action is to reconcile the milestone/calendar source contracts and map the 18 WP-01 acceptance scenarios to these rules, then prepare the final logical contract for review. No source code, tests, physical schema, live data, TEST/Production, migration or deployment was changed by this assessment.
