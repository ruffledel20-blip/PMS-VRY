## CURRENT SESSION CHECKPOINT — WP-02 security/authorization reconciliation — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Current branch head:** `9874940faa52d14597aae4b31f2908460c17d5d9`
**Latest exact-head offline CI:** [GitHub Actions run 50578348589](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50578348589) — SUCCESS; **323 passed / 0 failed / 0 skipped**.
**Latest code/test checkpoint:** `b006c2fefbeaaca317cbcb1634a6746f470b8222` (weighted-progress authorization behavior coverage).

### Work completed in this tranche

- Completed source-level Create/Edit/Approve UI action gating for all five Governance groups: Change Management, Action Register, Meetings, Document Control and Quality Management.
- Deliverables/Approvals generic registry forms now expose only non-final submission statuses and clearly state that final decisions require a separate Approve-authorized transition. No approval transition was invented.
- Composite WBS/Schedule CSV export now fails closed before permission lookup or source reads because the current legacy runtime cannot independently resolve all eight canonical Export grants. The UI export control is disabled; other scoped exports remain independently available.
- PMO snapshot capture/read APIs remain deferred under DEC-019 and are VM-tested to deny before lock, spreadsheet, table, metrics or audit access.
- Legacy Role_Permissions bootstrap remains inert and is VM-tested to deny before Script Properties, SpreadsheetApp, table reads or seed calls.
- Public fresh-database bootstrap names are fail-closed stubs. Actual editor-run functions use underscore-suffixed private helpers; VM tests prove the public stubs deny before Script Properties/SpreadsheetApp. The actual Apps Script owner/editor roster and deployed invocation boundary remain unverified.
- Legacy PMS security migration is unconditionally disabled before lock, master database, Drive backup, Script Properties, spreadsheet or write access. No migration was run.
- Project Archive/Restore is disabled before lock, permission, Project read, audit or write until canonical Projects.archive/restore grants exist. Project Register lifecycle controls are disabled; archived-row Edit is disabled.
- Added offline behavior coverage for Change Set seven-domain authorization and denial-before-write, Task/Sub-Task lifecycle audit reason persistence, explicit weighted-progress recalculation grants, deferred PMO snapshot APIs and the migration/bootstrap/export/project-lifecycle fail-closed boundaries.
- Reconciled finding/test traceability: **28 of 30 WP-02 findings now explicitly name registered acceptance scenarios; 2 policy gaps remain unmapped** (PMS-SEC-007 delegated-authoring conflict; PMS-SEC-008 bearer-token lifecycle deferred under DEC-019). All WP-02 acceptance scenarios remain NOT_STARTED.
- Reconciled PMS-SEC-025 / DEP-127 / XWP-063 explicit weighted-progress preflight evidence. Full engine caller census and derived-write allowlist verification remain outstanding.
- WP-01 retrospective exit audit remains **PASS — DESIGN EXIT ONLY** under DEC-029. WP-01 findings, acceptance and dependencies remain open downstream.

### Current package position

- WP-01: design closed; formal exit audit recorded; implementation/acceptance remain open.
- WP-02: **ACTIVE — AUDITING**. No finding, acceptance scenario, dependency or programme gate was closed by this tranche.
- WP-03 through WP-08: pending their assigned receiving work.
- WP-09: remains the final separately authorized live TEST verification and acceptance package.

### Non-negotiable boundaries

No live endpoint, spreadsheet, record, Apps Script runtime, Script Property, Drive backup, permission row, deployment, TEST/DEVELOP/Production environment, migration or deployment action was accessed or changed. No historical data was changed. No paid service was used.

**Next exact action:** continue the branch-wide WP-02 source/contract/test reconciliation without repeating completed mitigations. Resolve PMS-SEC-007 and PMS-SEC-008 only through binding policy decisions; do not infer delegated-authoring or bearer-token lifecycle rules. Continue safe offline evidence where the current contract permits. Keep WP-02 open until all exit criteria are demonstrably met. Before moving to WP-03, create and complete the formal `WP02_EXIT_AUDIT.md` and record its evidence-backed result.

---

## WP-01 STARTED — architecture and hierarchy baseline — 2026-12-19

The preliminary WP-01 baseline review is superseded for design status by DEC-029 and the formal [WP01_EXIT_AUDIT.md](WP01_EXIT_AUDIT.md), which records **PASS — DESIGN EXIT ONLY**. WP-01 logical design is closed; downstream implementation and acceptance remain open. The read-only baseline assessment is [WP01_BASELINE_ASSESSMENT.md](WP01_BASELINE_ASSESSMENT.md). It confirms the binding five-level target hierarchy and identifies source inconsistencies across the Sub-Task parent resolver, save path, progress validation, UI tree, EVM and Quality Acceptance. It also records the WP-01 finding/test/XWP assignment baseline and proposed exit criteria.

No source or test files were changed and no tests were run in this baseline-review tranche. All WP-01 finding records remain OPEN; all 18 acceptance assignments remain NOT_STARTED; all 18 cross-WP dependency records involving WP-01 remain OPEN. WP-03 retains its previous AUDITING evidence but is not the active execution priority. No schema, live data, TEST/Production, migration or deployment action occurred.

**WP-02 is the next active package.** Its exit audit must be documented before progression to WP-03. The WP-01 consumer matrix and remaining source/acceptance work continue under their assigned downstream owners; do not treat this design exit as runtime acceptance.
## PROGRAMME DECISION — nine-work-package sequence and live TEST acceptance boundary — 2026-12-19

**User-approved direction:** Complete WP-01 through WP-08 before beginning live environment testing, verification and formal acceptance under a new WP-09. The programme is one integrated Project Portfolio & Controls System (PPCS), not nine separate applications.

### Approved execution sequence
1. **WP-01 — Architecture and hierarchy**
2. **WP-02 — Security and permissions**
3. **WP-03 — Database schema and data dictionary**
4. **WP-04 — Data migration and reconciliation**
5. **WP-05 — Backend and business workflows**
6. **WP-06 — Reporting, exports and integrations**
7. **WP-07 — Frontend and user experience**
8. **WP-08 — Testing and deployment readiness**
9. **WP-09 — Live testing, verification and acceptance**

WP-01 through WP-08 are the pre-live design, build, internal verification and readiness work packages. They are to be managed in sequence, one package at a time, with evidence-based exit checks. Cross-package dependency checks and necessary corrections are permitted, but package hopping is not the default execution method. Existing completed work must be reused and verified rather than repeated.

### WP-08 / WP-09 boundary
- **WP-08** covers non-live/offline automated regression, code-level and component tests, static/contract checks, test planning, test data and environment readiness, security/readiness reviews, operational procedures and deployment/rollback preparation. Its completion does not prove live application integration or user acceptance.
- **WP-09** owns authorized live-environment verification: Apps Script/Sheets integration in isolated TEST, end-to-end and role/project-scope verification, data-integrity and migration validation where authorized, failure/recovery checks, user acceptance evidence, defect retest, acceptance decision and closure record.
- WP-04 remains responsible for source inventory, mappings, preservation rules, exception handling and migration design/preflight. Actual authorized TEST migration execution and its live reconciliation/acceptance evidence are coordinated under WP-09. No migration is authorized by this sequencing decision.
- “Live testing” means testing the deployed application against an explicitly authorized non-Production TEST environment. It does not authorize Production access, Production data changes, deployment or migration.
- WP-09 starts only after WP-01 to WP-08 have each met their documented exit criteria, required dependencies are resolved or formally accepted, and the relevant TEST access/environment and test actions are separately authorized.
- Production remains outside WP-09's default authority and requires separate explicit user authorization after acceptance and release gates.

### Status and reporting rules
Every programme report must list all nine work packages individually and include Status, Progress summary, Outstanding work, and Next milestone. Use TO BE VERIFIED where current evidence is absent; never infer status from historical notes, assignment counts or offline test results. Report overall programme status and gate status separately. Update tracking records when evidence changes a package status or milestone.

### Existing baseline preserved
This decision does not rename or erase the eight previously approved work packages, alter existing finding/dependency/test IDs, close any register item, promote any gate, or authorize runtime/physical schema/live data/TEST/Production changes. The previous WP-01–WP-08 definitions remain valid, subject to the WP-08/WP-09 boundary above. The new WP-09 is an additional programme work package for live TEST verification and acceptance.

**Immediate execution direction:** Begin WP-01 first. Establish its actual baseline from existing source, decisions, findings, dependencies and acceptance criteria; do not repeat verified work. Do not continue the prior WP-03 technical next action as the default workstream unless WP-01 dependency evidence requires it.

---

# Work Package Reconciliation — PPCS Modernization Programme

**Reconciliation date:** 2026-12-19  
**Authoritative branch:** `modernization/control-baseline`  
**Purpose:** Establish one evidence-based interpretation of the nine-work-package programme. The original eight package definitions are reconciled against the current audit, component-dependency, cross-work-package and acceptance registers; WP-09 is the separately governed live TEST verification and acceptance package.  
**Authority:** `MASTER_CONTROL.md` §3 remains the source of the approved package definitions. This document clarifies and cross-references that scope; it does not create a new work package, change a binding decision, close a finding, promote a gate or authorize implementation.

## 1. Binding programme direction

- Product identity: **Project Portfolio & Controls System (PPCS)**.
- PMS-VRY remains the implementation foundation; no fresh repository or parallel rebuild.
- DEC-026 and DEC-027 remain binding. Reuse existing source capabilities, parameters and structures. No unnecessary module, table, role, workflow, integration or advanced-feature expansion.
- Canonical hierarchy: **Project → Module → Activity → Task → Sub-Task**.
- Preserve historical data and IDs wherever possible. No guessed mappings, silent corrections or unreviewed normalization.
- Zero additional operating cost.
- Validate in TEST before Production. Production remains untouched without explicit authorization.
- Distinguish audit/design, implementation, offline verification, isolated TEST acceptance and Production readiness. They are not interchangeable.

## 2. Approved work-package definitions and reconciled scope

**WP-01 active baseline:** See [WP01_BASELINE_ASSESSMENT.md](WP01_BASELINE_ASSESSMENT.md). WP-01 is AUDITING; its 17 finding assignments remain OPEN, 18 acceptance assignments remain NOT_STARTED and 18 cross-WP dependency records involving it remain OPEN. The assessment is read-only and does not close or promote any register item.

The following titles are the exact programme definitions in `MASTER_CONTROL.md` §3. WP-01–WP-08 retain their original approved scope with the clarified WP-08/WP-09 boundary; WP-09 is the additional live TEST verification and acceptance package. The detailed bullets explain how the current findings and existing capabilities fit those definitions; they are not new feature approvals.

### WP-01 — Architecture and hierarchy

**Approved purpose:** canonical hierarchy, naming, relationships, cross-component rules and closure of known hierarchy inconsistencies.

**Included work**
- Define and enforce Project → Module → Activity → Task → Sub-Task.
- Canonical entity naming, immediate-parent rules, typed references and ancestry.
- Hierarchy roll-up and cross-component relationship semantics.
- Reconcile hierarchy behavior across backend, UI, reporting, EVM/CPM and lifecycle operations.
- Resolve hierarchy-specific compatibility behavior without retaining legacy hierarchy conventions as target architecture.

**Boundary:** WP-01 owns logical architecture and hierarchy semantics. Canonical physical tabs, headers, field types, manifest and schema authority belong to WP-03. Migration of legacy records belongs to WP-04. Backend implementation of business workflows belongs to WP-05.

### WP-02 — Security and permissions

**Approved purpose:** Administrator-managed configurable module/action permissions, independent project scoping, trusted Administrator protections and permission audit trail.

**Included work**
- Stable user identity and active Project Assignment enforcement.
- Configurable resource/action grants and permission administration.
- Independent Project scope, ownership, lifecycle and trusted Administrator safeguards.
- Consistent authorization across direct API calls, page access, UI actions, reports, exports, approvals and lifecycle operations.
- Permission/audit attribution and authorization revalidation on replay.

**Boundary:** WP-02 owns authorization policy and access enforcement. The UI representation of permissions is delivered under WP-07; the backend endpoints that consume the policy are delivered under WP-05; permission and audit storage definitions are coordinated with WP-03.

### WP-03 — Database schema and data dictionary

**Approved purpose:** canonical physical schema, headers, IDs, foreign keys, field definitions, manifest and schema audit.

**Included work**
- Canonical database tables, ordered headers, primary IDs, foreign keys and field semantics.
- Canonical target field dictionary, schema authority, manifest and read-only schema audit.
- Typed relationships, nullability, validation domains and source-to-target field crosswalks.
- Reconciliation of database consumers and schema-dependent request, operation, evidence and audit contracts.
- Evidence-based closure of schema and data dictionary gaps before physical runtime changes.

**Boundary:** WP-03 is the current active package, recorded as **AUDITING / bounded design closure**. The 14-table Core Execution schema is a first vertical slice, not by itself proof that the full application schema or all 47 inventoried source tables are complete. Logical prototype tests do not authorize physical schema changes or live integration.

### WP-04 — Data migration and reconciliation

**Approved purpose:** full legacy inventory, collision-safe staging, mapping, preservation, exception handling, TEST validation and rollback.

**Included work**
- Source-to-target table, field, key and relationship mapping.
- Collision-safe treatment of legacy `Tasks` and `Sub_Activities` populations.
- Preservation and reconciliation of historical IDs, row counts, keys, hashes and references.
- Explicit exception classification for ambiguous, missing, duplicate or invalid legacy records.
- Read-only preflight, isolated TEST migration, read-back reconciliation and rollback rehearsal.

**Boundary:** WP-04 does not authorize a live migration. Migration cannot precede the required schema, mapping and authorization decisions; Production remains prohibited absent separate explicit authorization.

### WP-05 — Backend and business workflows

**Approved purpose:** CRUD, hierarchy validation, progress, quality, approvals, archive/restore, deletion and governance.

**Included work**
- Existing backend create/read/update/delete and lifecycle operations.
- Project and execution hierarchy validation and progress calculation/roll-up.
- Quality, inspections, NCRs, risks, issues, milestones, deliverables and other existing governance workflows.
- Approval and change-control behavior, archive/restore and deletion safeguards.
- Existing workload, procurement, financial and document workflows where backend business rules apply.
- Transaction, audit, idempotency, evidence and authorization behavior required for reliable writes.

**Boundary:** WP-05 implements existing agreed business capabilities; it is not approval to add new business modules or parallel workflow models. WP-01 defines hierarchy semantics, WP-02 authorization policy, WP-03 storage contracts, and WP-07 user-facing workflows.

### WP-06 — Reporting, exports and integrations

**Approved purpose:** reports, dashboards, CSV exports, EVM, CPM and downstream data contracts.

**Included work**
- Existing project and portfolio reports, dashboards and management views.
- CSV and other existing export paths, with exact source authorization and project scope.
- EVM, CPM, schedule, progress, financial and project-controls reporting.
- Source completeness, metric scope, error-state and snapshot comparability.
- Downstream data contracts and integration boundaries already in the approved source scope.

**Boundary:** WP-06 consumes authoritative business and schema data; it must not invent or silently repair source values. Reporting authorization is governed by WP-02, business data by WP-05, and visible presentation by WP-07.

### WP-07 — Frontend and user experience

**Approved purpose:** navigation, permission-aware UI, tables, filters, forms, validation and button-triggered drawers/popups for applicable entry/update workflows.

**Included work**
- Existing application navigation and permission-aware page/action visibility.
- Project, hierarchy, governance and operational screens.
- Tables, filters, forms, input validation and create/update drawers or popups.
- UI consistency with canonical entity/field names and backend response contracts.
- Report/dashboard presentation and user feedback for denied, incomplete or failed operations.

**Boundary:** WP-07 presents existing authorized capabilities. A hidden button is not backend authorization; UI checks must mirror, not replace, WP-02 and WP-05 controls.

### WP-08 — Testing and deployment readiness

**Approved purpose:** automated/manual regression, security, migration, data integrity, operational readiness and deployment gates.

**Included work**
- Automated and manual regression across all work packages.
- Security, authorization, hierarchy, data-integrity, reporting and workflow acceptance.
- Integration and failure-injection tests for Apps Script/Sheets behavior.
- Migration preflight, isolated TEST execution, reconciliation and rollback evidence.
- Operational readiness, backup/restore, release controls and deployment/rollback procedures.
- Gate evidence and acceptance records.

**Boundary:** offline Node.js success is not isolated TEST acceptance, migration validation or Production readiness. WP-08 coordinates acceptance evidence; it does not bypass the prerequisite design, implementation and environment gates.


### WP-09 — Live testing, verification and acceptance

**Approved purpose:** Prove the integrated PPCS works in the authorized non-Production TEST environment and collect formal end-to-end and user acceptance evidence after WP-01–WP-08 are closed.

**Included work**
- Verify deployed Apps Script/Sheets integration and real environment behavior in isolated, explicitly authorized TEST.
- Execute end-to-end scenarios across hierarchy, authorization, workflows, reports, exports and operational controls.
- Verify role and Project-scope boundaries using authorized test identities and data.
- Execute migration validation only where WP-04 mappings/preflight are closed and migration execution is separately authorized; reconcile counts, IDs, relationships, hashes and exceptions.
- Verify failure handling, recovery, backup/restore and rollback procedures in the authorized TEST scope.
- Record defects, retest fixes, preserve evidence, perform user acceptance and document formal acceptance or rejection with outstanding conditions.

**Boundary:** WP-09 is not started until WP-01–WP-08 meet their documented exit criteria and required dependencies are resolved or formally accepted. Every live TEST access or mutation requires separate authorization. WP-09 does not authorize Production access, Production data changes, migration or deployment; Production requires explicit separate user authorization.


## 3. Audit register crosswalk

The current `MASTER_AUDIT_REGISTER.csv` contains **118 data rows / 118 unique finding IDs**. Work-package counts below are **assignments**, not unique finding totals, because one finding can legitimately affect multiple packages.

| Work package | Finding assignments |
|---|---:|
| WP-01 | 17 |
| WP-02 | 30 |
| WP-03 | 73 |
| WP-04 | 6 |
| WP-05 | 57 |
| WP-06 | 29 |
| WP-07 | 22 |
| WP-08 | 48 |
| **Total assignments** | **282** |

The 282 assignments must not be added and described as 282 unique findings. The same finding may be assigned to multiple work packages to preserve cross-component accountability.

**Master finding statuses:** 93 OPEN, 7 DESIGN_REQUIRED, 3 AUDITING and 15 blank. No finding is recorded as VERIFIED or CLOSED in this register snapshot. The 15 blank statuses are: PMS-SCH-009, PMS-SCH-010, PMS-SCH-011, PMS-SCH-031, PMS-SEC-008, PMS-SEC-010, PMS-REP-004, PMS-REP-005, PMS-REP-006, PMS-REP-007, PMS-REP-008, PMS-REP-009, PMS-API-004, PMS-GOV-010 and PMS-SEC-013. Do not infer or bulk-fill these statuses.

## 4. Component dependencies and cross-work-package dependencies

### 4.1 Component dependency register

The current `DEPENDENCY_REGISTER.csv` contains **128 data rows**. It is component-oriented and does not provide a clean, single work-package owner field; package ownership must not be fabricated from component names alone.

Current status-field read-back:
- 111 OPEN
- 13 AUDIT_REQUIRED
- 1 NOT_STARTED
- DEP-072 has blank dependency type and blank status.
- DEP-100 has recommendation prose in its status column.
- DEP-124 has closure-instruction prose in its status column.

DEP-100 and DEP-124 require row-specific semantic reconstruction against their supporting evidence. DEP-072 must remain unresolved until supported. Do not treat these text values as valid statuses or rewrite them by guess.

### 4.2 Cross-work-package dependency register

The current `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` contains **65 records**, all marked OPEN. It is the explicit package-to-package dependency register.

Six originating-work-package values require reconciliation:
- XWP-007: `WP-01|WP-03`
- XWP-015: `UNRESOLVED` — source origin absent; do not infer it.
- XWP-018: `WP-03/WP-06`
- XWP-043, XWP-044 and XWP-045: `WP-01/WP-03`

The combined labels represent multi-package origins and should be normalized only after an agreed register convention is established. XWP-015 must remain unresolved absent source evidence. No XWP is closed.

## 5. Acceptance register crosswalk

The current `TEST_AND_ACCEPTANCE_REGISTER.csv` contains **90 unique acceptance scenarios**, all **NOT_STARTED**. Their work-package assignments total **324**, because acceptance scenarios may cover multiple packages.

| Work package | Acceptance-scenario assignments |
|---|---:|
| WP-01 | 18 |
| WP-02 | 25 |
| WP-03 | 68 |
| WP-04 | 17 |
| WP-05 | 66 |
| WP-06 | 29 |
| WP-07 | 32 |
| WP-08 | 69 |
| **Total assignments** | **324** |

These counts describe traceability coverage, not completed tests. TST-AUD-001 remains NOT_STARTED. Offline injected-port Node tests do not satisfy isolated Apps Script/Sheets TEST acceptance.

## 6. Current package and gate status — evidence-based

The latest continuation checkpoint records:
- WP-03: **AUDITING / bounded design closure**.
- Gate 1: **OPEN**.
- Gates 2–6: **NOT_STARTED**.
- TST-AUD-001: **NOT_STARTED**.

The latest consolidated checkpoint does not provide a current, separately confirmed overall status for WP-01, WP-02, WP-04, WP-05, WP-06, WP-07 or WP-08. Historical package status statements elsewhere in the long tracking files are older checkpoints and must not be presented as current. Their finding assignments and test assignments do not establish package-level completion status.

The exact implementation/test checkpoint cited by the continuation prompt is commit `3e6f45a1a248731a57cf3af5b5f38c57a54358e2`; its GitHub Actions run `50095738505` completed successfully. The continuation prompt records **272 passed / 0 failed / 0 skipped**. This is offline Node.js regression only. It does not close any finding, dependency, acceptance scenario or gate, and it does not establish Apps Script/Sheets integration, isolated TEST acceptance, migration validation or Production readiness.

## 7. Sequencing and ownership reconciliation

The packages are coordinated workstreams for one PPCS, not eight applications. Their dependency logic is:

1. WP-01 and WP-03 establish the logical hierarchy and canonical storage/data contracts.
2. WP-02 establishes access policy and independently enforced Project scope, coordinated with the data and backend contracts.
3. WP-05 implements the existing backend and business workflows against those contracts.
4. WP-06 consumes reliable operational data for reports, exports, EVM/CPM and downstream contracts.
5. WP-07 presents the approved backend capabilities and permissions consistently.
6. WP-04 performs controlled migration only after target contracts and mappings are sufficiently closed, and only in authorized TEST.
7. WP-08 verifies cross-package behavior, migration, security and operational readiness, and controls the release gates.

This is a dependency interpretation, not a claim that all work must be strictly serial. Evidence-backed parallel work may continue where package interfaces are stable and dependencies permit it.

## 8. Reconciliation rules

- Use the eight approved titles in `MASTER_CONTROL.md` §3; do not substitute informal titles as official package names.
- Keep finding/dependency/XWP/test IDs stable.
- Preserve multi-package assignments; do not count them as duplicate findings or collapse them to one owner without evidence.
- Do not infer missing statuses, dependency types, originating packages or mappings.
- A finding is VERIFIED only with implementation and test evidence. A package closes only when its acceptance criteria and dependencies are satisfied.
- Do not promote any gate from offline test success.
- No runtime, physical schema, live data, TEST, Production, migration or deployment change is authorized by this reconciliation.

## 9. Immediate continuation after this reconciliation

DEC-028 supersedes the historical WP-03 technical next-action checkpoint as the active workstream. Continue WP-01 in the approved sequence. The current standards basis is [WP01_INDUSTRY_PRACTICE_CONFORMANCE.md](WP01_INDUSTRY_PRACTICE_CONFORMANCE.md); the first source consumer inventory is [WP01_HIERARCHY_CONSUMER_MATRIX.md](WP01_HIERARCHY_CONSUMER_MATRIX.md). Next, define the scope/WBS-to-schedule relationship, canonical typed endpoint model, deliverable/acceptance traceability and progress/EVM anti-double-counting rules. Preserve previous WP-03 work but do not resume it until WP-01/WP-02 sequence permits or a dependency requires it. No source/physical schema/live TEST/Production/migration/deployment changes without their package controls and separate authorization.



## 10. WP-01 standards/conceptual design checkpoint — 2026-12-19

WP-01 now has three supporting artifacts: [WP01_INDUSTRY_PRACTICE_CONFORMANCE.md](WP01_INDUSTRY_PRACTICE_CONFORMANCE.md), [WP01_HIERARCHY_CONSUMER_MATRIX.md](WP01_HIERARCHY_CONSUMER_MATRIX.md) and [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md). The working recommendation retains the binding five-level hierarchy but keeps scope/WBS, schedule precedence, deliverable acceptance and progress/EVM measurement semantically distinct. Current CPM source evidence confirms parent-child links do not imply schedule dependencies and calendar limitations remain. WP-01 is AUDITING; no finding, dependency, acceptance scenario or gate is closed/promoted.

**Next:** resolve schedule eligibility, summary/work-package behavior, typed schedule endpoints, milestone links, calendar rules and anti-double-counting; then freeze the logical contract before WP-03 physical mapping.


## 11. WP-01 leaf-work-package model — 2026-12-19

The working conceptual model is refined to terminal Activity/Task/Sub-Task work packages, summary parent scope elements and a separate typed schedule graph between eligible work packages. See [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md). This is not frozen: validate existing parent-level schedule/dependency/progress/EVM records and acceptance scenarios before approving it. No silent data changes or physical schema decisions.
