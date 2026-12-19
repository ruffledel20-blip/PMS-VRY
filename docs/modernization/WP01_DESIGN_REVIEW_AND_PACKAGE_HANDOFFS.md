# WP-01 Design Review and Package Handoffs

**Date:** 2026-12-19  
**Branch:** `modernization/control-baseline`  
**Package:** WP-01 — Architecture and hierarchy  
**Status:** DESIGN REVIEW BASELINE — proposed architecture; not yet formally frozen  
**Governing hierarchy:** Project → Module → Activity → Task → Sub-Task  
**Programme sequence:** WP-01 → WP-02 → WP-03 → WP-04 → WP-05 → WP-06 → WP-07 → WP-08 → WP-09

## 1. Purpose and scope

This document consolidates WP-01's architecture decisions and handoffs after the branch-wide source/audit reuse review. It is the single design-review entry point for WP-01. Detailed source evidence remains in the existing audit documents referenced below; this document does not duplicate their field-level inventories.

WP-01 defines the logical product architecture, hierarchy, scope/work-package semantics, schedule relationships, progress and acceptance boundaries, domain relationships, historical exception principles and downstream interface contracts. It does not implement application changes, define physical schema details owned by WP-03, perform migration owned by WP-04, or authorize TEST/Production activity.

The product remains one practical Project Portfolio & Controls System (PPCS) built on existing PMS-VRY capabilities. DEC-026 remains binding: reuse existing capability and do not expand scope absent an essential, evidenced requirement.

## 2. Proposed architecture decisions for review

| ID | Proposed WP-01 decision | Rationale / boundary |
|---|---|---|
| A-01 | Retain exactly Project → Module → Activity → Task → Sub-Task. Each non-Project node has exactly one valid immediate parent in the same Project. | Binding target hierarchy; no sixth level and no legacy naming as target conventions. |
| A-02 | Apply the WBS 100% rule: children collectively represent all and only the approved scope of their parent. Parent/child scope must not be duplicated. | Deliverable-oriented scope completeness; parent is summary when decomposed. |
| A-03 | A terminal Activity, Task or Sub-Task may be a work package when it has a bounded output, accountable owner and measurable completion basis. | The lowest meaningful scope unit is the work package; no new WBS entity is required. |
| A-04 | Parent-child hierarchy and schedule precedence are separate relationship types. Reuse the existing typed schedule graph/edge proposal. | A parent relationship never implies predecessor/successor logic. WP-03 owns physical typed fields; WP-04 classifies historical edges. |
| A-05 | Schedule dependency endpoint identity is (Project_ID, Node_Type, Node_ID), with exact typed resolution, same-Project scope, cycle prevention, FS/SS/FF/SF and whole-working-day lag/lead. Only terminal work packages are independently CPM-eligible. | Avoid ID collisions and parent/child double scheduling; preserve one Project schedule graph. |
| A-06 | Summary schedule dates are derived from eligible child work; no invented dates or zero values when source inputs are missing/invalid. | Preserve missing-versus-zero semantics and transparent schedule quality. |
| A-07 | Use the immutable Project-assigned Calendar_ID + Version. Existing mapping applies working weekdays, holidays and date exceptions; exceptions override weekday/holiday rules. | Preserve existing calendar behavior and exact baseline calendar version. Resource calendars/capacity/leveling are outside current scope. |
| A-08 | Retain Project-owned Milestones with optional same-Project Module scope, existing baseline/forecast/actual dates and status. No direct work-package FK or CPM-node feature in the current baseline. | Sufficient for current Project/Module milestone planning and reporting; avoids unnecessary schema/workflow expansion. A future CPM milestone requirement needs separate evidence and approval. |
| A-09 | Record objective progress at terminal measurement units; derive parent progress from immediate children using an explicitly selected and valid method. Manual weights total 100%; quantity aggregation requires compatible units and a defined basis. | No blind averaging, automatic weight normalization or summing unlike units. |
| A-10 | Duration-based progress is schedule/time progress, not proof of physical accomplishment or acceptance. Quality Acceptance remains separate evidence-backed governance. | A 100% progress value or Completed status alone is not acceptance. |
| A-11 | Attribute budget and earned value once to the approved terminal measurement unit or accepted deliverable. Parent/Module references are classification/roll-up only, not duplicate EV credit. | Prevent double counting across summary and detail scope. |
| A-12 | All create/update/import/read/report/export/restore/archive/delete/quality/EVM consumers apply the same typed parent and ancestry contract. | One canonical relationship model across lifecycle and consumers. |
| A-13 | Preserve historical IDs, values, audit trails, baseline snapshots, dependencies, progress, acceptance and EVM evidence. Ambiguous legacy rows remain explicit exceptions until evidenced and approved. | No silent correction, re-parenting, guessed mapping or destructive normalization. |

### 2.1 Milestone recommendation

WP-01 recommends A-08 as the minimal current product contract. The Milestone registry remains a Project Controls register, not an execution hierarchy level or schedule network node. Project/Module association provides sufficient scope context for the current reporting use. Do not add another relationship merely to connect a milestone to a terminal work package. If later acceptance criteria demonstrate that contractual milestone critical-path participation is essential, assess that as a separate scope decision rather than silently extending the existing record.

### 2.2 Summary and terminal rules

- Module is a scope grouping/summary and is not a CPM node.
- Activity is terminal only when it has no Task children.
- Task is terminal only when it has no Sub-Task children.
- Sub-Task is terminal under the five-level hierarchy.
- A parent with children is summary scope; schedule/progress/EV must not be independently measured for the same scope.
- Existing historical parent-level records are not automatically invalidated or rewritten. WP-04 classifies each conflict using source evidence.

## 3. Standards and conformance basis

WP-01 uses the standards and practice baseline recorded in `WP01_INDUSTRY_PRACTICE_CONFORMANCE.md`, including ISO 21502:2020, ISO 21511:2026, ISO 21508:2026, ISO 21512:2024/Amd 1:2026, PMI PMBOK Guide Eighth Edition, PMI Practice Standard for WBS and GAO-16-89G.

The target model applies these practical principles without importing unnecessary enterprise complexity:

- scope is deliverable-oriented, complete and non-duplicative;
- decomposition continues to a measurable work package, not an arbitrary fixed depth;
- schedule logic is explicit, credible and separate from WBS hierarchy;
- calendars, durations, constraints, critical path and float use one consistent schedule basis;
- baselines are controlled and historical versions remain immutable;
- progress and earned value have defined measurement bases and avoid double counting;
- acceptance is evidence-based and distinct from schedule completion;
- changes, assumptions, exceptions and responsibility are traceable.

This is an application architecture conformance baseline, not a claim of formal certification to any standard.

## 4. Existing branch evidence reused

Do not repeat the following audits unless a specific gap is identified:

- `PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md`
- `SCHEDULE_DEPENDENCY_GRAPH_CONTRACT_AUDIT.md`
- `SCHEDULE_DEPENDENCY_IDENTITY_FIELD_AUDIT.md`
- `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md`
- `PROJECT_CONTROLS_AND_BASELINE_AUDIT.md`
- `PROJECT_CONTROLS_REPORTING_AND_VALIDATION_AUDIT.md`
- `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`
- `QUALITY_AND_EXECUTION_RELATIONSHIP_AUDIT.md`
- `EVM_AND_PMO_REPORTING_AUDIT.md`
- `USER_AND_CALENDAR_REFERENCE_AUDIT.md`
- `WP01_WP02_TARGETED_IMPACT_REVIEW.md`
- `TARGET_STATE_PRODUCT_BLUEPRINT.md`
- `WHOLE_REPOSITORY_OFFLINE_REVIEW_BASELINE.md`

Integrated source conclusions and correction notes are in `WP01_SCHEDULE_AND_PROGRESS_MODEL_RECONCILIATION.md`. Consumer coverage is in `WP01_HIERARCHY_CONSUMER_MATRIX.md`. Finding/test/dependency traceability is in `WP01_ACCEPTANCE_AND_DEPENDENCY_CROSSWALK.md`.

## 5. Downstream package handoffs

| Receiving package | WP-01 handoff contract | Required downstream evidence / exit interface |
|---|---|---|
| WP-02 — Security and permissions | Project ownership and ancestry are invariant; grants cannot bypass Project assignment, exact resource identity or record ownership. Derived progress is a constrained side effect of the authorized initiating action. | Action/resource matrix maps to canonical Project/Module/Activity/Task/Sub-Task resources; exact action authorization for create/update/archive/restore/recalculate/approve/export; no caller-supplied ancestor or actor identity trusted. |
| WP-03 — Database schema and data dictionary | Implement the logical hierarchy and typed identity without changing target naming; represent typed dependency endpoints and same-Project relationships; preserve current baseline versioning and calendar references. | Physical field/table mapping for every logical relationship; uniqueness/referential rules; schema/version strategy; schema-to-consumer parity; explicit source-legacy mapping fields only where required. No physical schema change is authorized by WP-01 alone. |
| WP-04 — Data migration and reconciliation | Preserve historical IDs and source values. Classify direct-parent Sub-Tasks, parent-level schedule/progress/EVM, ambiguous dependency endpoints, malformed ancestry and milestone inconsistencies as exceptions. | Evidence-backed source-to-target crosswalk; collision and duplicate checks; no guessed mapping; exception register and disposition approval; read-only preflight design. Actual authorized TEST migration remains WP-09. |
| WP-05 — Backend and business workflows | Enforce one immediate-parent validator and ancestry resolver across create/update/import/restore/progress/quality/EVM/archive/delete. Reuse current transactional/audit/request-ledger safeguards. | Writer/reader/restore/roll-up parity; strict typed endpoint validation; lifecycle and authorization integration; deterministic error and exception behavior; no silent mutation. |
| WP-06 — Reporting, exports and integrations | Use the canonical hierarchy and one terminal measurement basis for CPM/EVM/progress/reporting. Preserve missing-versus-zero and calendar/baseline versions. | Consistent summary roll-ups; no duplicate scope/cost/EV; correct schedule logic and calendar date mapping; report/export traceability and Project-scope enforcement. |
| WP-07 — Frontend and user experience | Present only the canonical five-level hierarchy; show summary versus terminal work package correctly; distinguish schedule progress from accepted deliverables; expose milestone scope without implying CPM participation. | UI forms and tree agree with backend contracts; legacy exceptions visibly classified; no unsupported direct-parent/legacy aliases; action controls reflect WP-02 permissions. |
| WP-08 — Testing and deployment readiness | Convert architecture rules and downstream contracts into deterministic offline/component/contract tests; keep live Apps Script/Sheets acceptance out of WP-08. | Regression coverage for hierarchy, typed graph, roll-ups, calendar, baseline, acceptance, EVM, lifecycle and preservation; environment/test-data readiness; deployment and rollback plan. |
| WP-09 — Live testing, verification and acceptance | WP-09 receives the approved WP-01 architecture and completed WP-01–WP-08 evidence as its acceptance baseline. | Only after WP-01–WP-08 exit and separate TEST authorization: live Apps Script/Sheets, role/project scope, end-to-end, authorized migration validation, recovery and user acceptance. No Production authority. |

## 6. WP-01 finding, test and dependency disposition

The current register crosswalk contains:

- **17 Master Audit assignments** involving WP-01;
- **18 Test and Acceptance assignments** involving WP-01;
- **18 Cross-Work-Package dependency records** involving WP-01.

All source register statuses remain unchanged. The WP-01 closure condition is not that all shared implementation findings/tests/XWPs are globally closed. Instead:

1. each finding receives an explicit WP-01 architecture disposition and a named downstream implementation/verification owner;
2. each acceptance scenario is mapped to its architecture assertion and test owner; execution remains with the appropriate later package;
3. each XWP has a clear WP-01 contribution, counterpart owner and handoff condition; shared XWP closure remains with the complete affected-package closure condition;
4. component dependencies are assigned to the owning package and any unresolved WP-01 logical decision is closed or explicitly recorded;
5. the consumer matrix is complete and each row maps to a contract and owner.

No register status is to be changed merely to make WP-01 appear complete.

## 7. WP-01 exit checklist

WP-01 may move to COMPLETE only when all are evidenced:

- [ ] User/technical design review accepts the logical contract and the recommended milestone boundary.
- [ ] Five-level hierarchy, 100% scope rule and terminal work-package eligibility are unambiguous.
- [ ] Typed schedule graph and allowed relationship semantics reuse the existing graph audit without a competing contract.
- [ ] Project Calendar and baseline version boundaries are explicit, including resource-calendar limitations.
- [ ] Progress, quantity, acceptance and EVM attribution rules prevent double counting and preserve unavailable/error states.
- [ ] Lifecycle and legacy exception/preservation rules are explicit.
- [ ] All 17 findings have WP-01 dispositions and downstream owners.
- [ ] All 18 acceptance scenarios have architecture assertions and test owners.
- [ ] All 18 XWP dependencies have WP-01 contribution and counterpart handoff.
- [ ] Every hierarchy consumer is mapped to a contract and implementation owner.
- [ ] WP-02 through WP-08 receive the bounded handoffs above and any required offline test criteria.
- [ ] Tracking documents and package status are reconciled to the same evidence.

WP-01 completion is architecture/design closure. It is not source implementation completion, test pass, live integration, migration authorization, deployment readiness or WP-09 acceptance.

## 8. Current WP-01 status and next action

**Status: DESIGN — proposed contract under review.**

Completed in this tranche: branch-wide audit reuse, source-backed calendar/milestone clarification, integrated logical contract, consumer coverage crosswalk and package handoff draft.

Outstanding: review and accept the proposed architecture decisions; verify the finding-by-finding WP-01 disposition and component dependency handoff list against the current registers; then update the official WP-01 exit evidence and status. No application source, tests, physical schema, live data, TEST/Production, migration or deployment changed in this tranche.



## 9. Register crosswalk verification — 2026-12-19

The WP-01 crosswalk was rechecked against the current authoritative registers: 17 finding assignments, 18 acceptance assignments, 18 XWP records; the component Dependency Register has 128 rows and no WP assignment column. The expanded component crosswalk records additional hierarchy, parent, schedule, progress, quality, import, baseline, calendar and milestone dependencies without inventing package ownership or changing source statuses. Global statuses remain OPEN / NOT_STARTED as recorded. This document remains a proposed design review, not a frozen contract.
