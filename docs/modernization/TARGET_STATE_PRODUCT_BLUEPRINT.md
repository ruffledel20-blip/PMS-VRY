# PMS-VRY Target-State Product Blueprint

**Status:** PROPOSED TARGET-STATE DESIGN BASELINE — not yet an approved physical schema or authorization to alter a live environment.  
**Date:** 2026-12-16  
**Authority:** User-approved direction to design the modernized application independently of unavailable TEST and DEVELOP datasets.  
**Governing hierarchy:** Project → Module → Activity → Task → Sub-Task.

## 1. Purpose

Define the target product around sound project-management and project-controls practices rather than reproducing the structure, gaps or terminology of the existing spreadsheet database.

This is a product and domain blueprint. It does not prescribe unverified column types, nullability, defaults, ID generators, database vendor, deployment platform or detailed physical constraints. Those are separate design decisions supported by workflow requirements, source-code contracts and acceptance tests.

The target application is a coherent project delivery and controls system: one integrated source of truth for project scope, execution, schedule, resources, cost, risk, change, quality, governance, reporting and auditability.

## 2. Design references

Use the following as design references and adapt them to PMS-VRY's actual operating context:

- ISO 21502:2020 — general project-management guidance applicable across organizations, project types and predictive, iterative, adaptive or hybrid delivery approaches. The second edition is a committee draft under development as of 2026; recheck publication status before design freeze.
- ISO 21511:2018 — work breakdown structures for project/programme management; scope decomposition, control, communication and alignment with schedule activities.
- PMI, Practice Standard for Work Breakdown Structures — Third Edition (2019) — total-scope, deliverable-oriented decomposition and integration with schedule, budget, risk and performance reporting.
- PMI, PMBOK Guide, Eighth Edition — value delivery, governance, scope, schedule, finance, stakeholders, resources, risk, quality and tailoring.
- U.S. GAO Schedule Assessment Guide — complete activity coverage, logical sequencing, resource and duration realism, vertical/horizontal traceability and schedule-risk awareness.
- U.S. GAO Cost Estimating and Assessment Guide — comprehensive, documented, traceable estimates and explicit assumptions, uncertainty and risk.
- OpenProject — practical product-pattern reference for work packages, Gantt scheduling, dependencies, boards, workload, budgets, time/cost reporting, collaboration and project closure.

These references inform the design; they do not imply certification or formal compliance. Do not reproduce proprietary product code or paid features. Zero additional operating cost remains binding. WP-01's source-by-source application of these references is recorded in [WP01_INDUSTRY_PRACTICE_CONFORMANCE.md](WP01_INDUSTRY_PRACTICE_CONFORMANCE.md); the current runtime/UI consumer inventory is [WP01_HIERARCHY_CONSUMER_MATRIX.md](WP01_HIERARCHY_CONSUMER_MATRIX.md). In particular, do not conflate deliverable-oriented scope/WBS decomposition with the schedule activity/dependency network.

## 3. Product principles

1. **Outcome and value focus.** Projects are governed by approved objectives, deliverables, measurable outcomes and decision rights.
2. **One canonical hierarchy.** Project → Module → Activity → Task → Sub-Task. These are distinct entities with entity-specific identities. Legacy-oriented names are source-migration references only.
3. **Integrated controls.** Scope, schedule, resources, cost, risk, quality, change and reporting must share consistent project identity and traceable relationships.
4. **Explicit ownership and scope.** Every record has a clear owner and Project scope. Module linkage is required only where the domain contract says it is required; do not force project-wide records under a Module.
5. **Plan versus actual separation.** Approved baselines and snapshots are immutable versions. Current forecasts, actual progress and reported values must not overwrite approved baseline values.
6. **Traceable progress.** Define progress measurement at the lowest measurable work level, distinguish physical progress from elapsed time and cost, and aggregate upward by an approved method. Never average percentages blindly.
7. **Fail-closed authorization.** Authentication, trusted-Administrator authority, Project Assignment scope, resource/action grants, workflow state and record ownership are independent checks. Missing or malformed grants deny access.
8. **Auditable change.** Material create/update/approve/archive/restore/import/export actions record actor, time, reason where required, affected identity and outcome. Preserve immutable attempt/history evidence.
9. **No silent data repair.** Ambiguous identities, parentage, references, status or history become explicit exceptions.
10. **Zero-cost and portability.** Prefer existing or open-source capabilities and local/offline validation. Do not introduce paid APIs, subscriptions, licenses or operating costs.
11. **Accessible, efficient interaction.** Provide role- and project-aware dashboards, searchable/filterable work lists, clear forms, validation feedback and the approved button-triggered drawer/dialog pattern for entry and update workflows.
12. **Configurable, not arbitrary.** Support project-specific methods and controlled configuration without allowing invalid hierarchy, schedule logic, security or audit behavior.

## 4. Target functional domains

### 4.1 Project governance and setup
- Project register, objectives, business case/charter, sponsor, project manager, lifecycle, key dates and approval state.
- Project setup checklist, governance roles, stage gates, decision records and closure.
- Cross-project portfolio-style overview and prioritization may be provided as a reporting capability; do not introduce a new persisted hierarchy above Project without a confirmed business requirement.

### 4.2 Scope and execution hierarchy
- Projects, Modules, Activities, Tasks and Sub-Tasks.
- Parent-child integrity, sequence/order, ownership, assignment, deliverables, acceptance criteria and controlled lifecycle.
- Support project-wide records where appropriate; Module is not a mandatory parent for every ancillary domain.
- Preserve entity-specific identity. A typed reference is an entity type plus record ID, not an unqualified ID assumed globally unique.

### 4.3 Integrated schedule and time
- Activity/work-package scheduling, milestones, calendars, constraints, dependencies and critical-path analysis.
- A typed schedule-dependency graph with explicit relationship semantics and cycle/endpoint validation.
- Planned, forecast and actual dates/durations remain distinguishable.
- Baseline versions are immutable; approved changes create new versions with approval and variance history.
- Gantt and calendar views are projections of the same schedule data, not separate competing sources of truth.

### 4.4 Resources and workload
- Users, Project Assignments, roles, skills/capacity where required, resource allocation and workload visibility.
- Time entry or effort reporting linked to approved work identities.
- Distinguish internal users from external assignees and preserve historical actor snapshots where a live user relationship cannot be established.
- Capacity and availability should be calendar-aware; avoid assuming that assignment equals availability.

### 4.5 Progress and performance
- Baseline scope, planned value, earned value, actual cost and forecast data where the selected control method supports them.
- Separate user-reported progress, accepted/verified progress and derived aggregate progress.
- Configurable progress measurement rules with a visible calculation basis.
- Schedule and cost variance, forecast completion, trend and exception reporting.
- Do not present EVM metrics where source data or method assumptions are insufficient.

### 4.6 Cost, finance and procurement
- Approved budgets, cost breakdown, commitments, actuals, forecasts, cash flow and change impacts.
- Procurement packages, requisitions/tenders, purchase/contract records, supplier and delivery tracking where applicable.
- Financial figures require currency, period, source and approval semantics; no inferred currency or exchange-rate conversion.
- Keep cost estimates traceable to assumptions and scope.

### 4.7 Risk, issue and change control
- Risk register with cause/event/effect, assessment method, response, owner, due date and residual exposure.
- Issue register with severity, owner, action, escalation and resolution evidence.
- Change requests with impact assessment across scope, schedule, cost, resources, risk and quality; approval workflow and implementation verification.
- Decisions, actions and meeting records linked to the affected Project and relevant work items.

### 4.8 Quality, deliverables and compliance
- Deliverable register, acceptance criteria, review/approval evidence and revision history.
- Quality plans, inspections, non-conformance records, corrective/preventive actions and closure evidence.
- Permits, compliance obligations and inspection/expiry tracking where applicable.
- Quality acceptance must reference a valid, in-scope execution item and enforce its lifecycle/ancestry rules.

### 4.9 Documents and collaboration
- Document register, revision control, transmittals, issue/receipt history, controlled links and access checks.
- Meeting agendas/minutes, project announcements, comments and notifications.
- Preserve revision and actor snapshots; do not overwrite historical issue/approval events.

### 4.10 Reporting and analytics
- Project dashboard, schedule health, milestones, progress, workload, budget/cost, risk/issues, change, quality and procurement views.
- Executive and operational reports with drill-through to source records.
- Report values must identify whether they are source facts, approved baseline values, calculated measures or presentation snapshots.
- Exports must respect the same project scope and resource/action permissions as on-screen access.

### 4.11 Security, administration and audit
- Trusted Administrator global authority; configurable, Assignment-scoped grants for non-Administrators under the existing binding decisions.
- Resource/action applicability is explicit. Archive and Restore remain separate lifecycle actions.
- Project scope, parent/ancestry, ownership, workflow state and system-administration safeguards are enforced server-side.
- Append-only audit/change evidence, idempotent API operations, safe import/export and recoverable backup/restore procedures.

## 5. Conceptual domain model

The following is a domain grouping, not a physical table specification:

| Domain | Core concepts |
|---|---|
| Identity and access | Users, Project Assignments, Assignment-scoped resource/action grants, trusted Administrator authority |
| Project and scope | Projects, Modules, Activities, Tasks, Sub-Tasks |
| Schedule | Schedule graph, typed dependencies, calendars, schedule settings, milestones, baseline versions |
| Delivery execution | Progress records, deliverables, acceptance, time/effort |
| Resources | Resource assignments, capacity, workload, availability |
| Commercial controls | Budgets, cost plans, commitments, actuals, forecasts, procurement |
| Governance | Risks, issues, changes, approvals, decisions, actions, meetings |
| Quality and compliance | Quality plans, inspections, non-conformances, permits, compliance evidence |
| Information management | Documents, revisions, transmittals, comments, notifications |
| Assurance and analytics | Audit events, change history, API idempotency, dashboards, reports, export jobs |

Do not assume every concept needs a separate physical table. Normalize where identity, lifecycle, relationships, security or history require it; use derived projections for reports and UI. Avoid duplicate sources of truth.

## 6. Key end-to-end workflows

1. **Initiate:** create Project, record objectives/charter, establish sponsor/manager, set governance and authorize the Project.
2. **Set up:** configure Modules, assign authorized users, establish calendars, scope and initial controls.
3. **Plan:** create Activities, Tasks and Sub-Tasks; define dependencies, durations, resources, milestones, estimates and an approved baseline.
4. **Execute:** update work, record actuals, submit deliverables, inspections, progress and time/effort evidence.
5. **Monitor and control:** calculate schedule/cost/progress measures, review workload, risks, issues, quality and forecast; produce traceable reports.
6. **Change:** raise a change request, assess impacts, route approvals, create a new approved baseline where required and retain prior versions.
7. **Close:** verify deliverables, outstanding risks/issues, financial/contract closure, lessons learned, final reports and controlled archive.

Every workflow must define permitted actors, preconditions, state transitions, required evidence, side effects, audit events and failure/rollback behavior.

## 7. Data and migration strategy

### Target-first design
- Define target entities and fields from business capabilities, workflow contracts, controls, reporting and integration needs.
- Do not carry forward a legacy field merely because it exists in a source sheet.
- Do not silently discard source information. For fields not represented in the target, classify them as transformed, derived, historical snapshot/evidence, source-only migration evidence or an explicit exception.
- Preserve historical IDs where identity and collision rules permit. Use typed identity when different entity types can share the same textual ID.

### Migration as a separate workstream
- Retain immutable, read-only source snapshots with source identity, header order, timestamp, row counts and cryptographic hash.
- Use isolated staging, explicit field/entity mapping, deterministic transformations, row-level exceptions and repeatable reconciliation.
- Handle the legacy Tasks/Sub-Tasks physical-name collision through staging; never perform an in-place rename or overwrite.
- Compare source/target key sets, row counts, relationships, scope, ancestry, statuses, history and selected content hashes.
- Never infer a parent, user, assignment, permission, status or default to make a row fit.
- An unavailable TEST or DEVELOP dataset does not block target-state design or offline application development. It does prevent claiming environment-specific migration validation or completing row-level permission migration from that environment.

## 8. Development and test strategy without TEST/DEVELOP exports

Use deterministic synthetic fixtures to develop and test the target application. These fixtures are deliberately invented test records, not representations of actual PMS-VRY users, projects or permissions.

Minimum fixture coverage:
- Two isolated Projects with multiple Modules and complete Activity → Task → Sub-Task chains.
- Valid and invalid parent/Project combinations, duplicate IDs across entity types, missing references and lifecycle edge cases.
- Multiple Project Assignments with different resource/action grants, denied-by-default cases, trusted Administrator cases and cross-Project access attempts.
- Schedule dependencies covering valid sequencing, invalid endpoints, cycles, lag/lead boundaries and baseline version changes.
- Progress inputs, verified/accepted progress, roll-up calculations, cost/time values, risk/issue/change workflows and reporting projections.
- Duplicate/retried API operations, audit evidence, archive/restore, import preflight and rollback behavior.

Tests must be deterministic, repeatable and runnable offline wherever possible. Label fixtures clearly and keep them physically isolated from any real environment. Do not seed synthetic users, grants or projects into Production. A synthetic test harness validates target behavior; it does not substitute for actual source-to-target migration acceptance.

## 9. Architecture and implementation approach

- Prefer a modular architecture with explicit domain services, validation, authorization and persistence boundaries.
- Keep UI projections separate from persisted domain records.
- Put authorization and business validation on the server; UI visibility is not a security boundary.
- Use transactions or compensating/idempotent operations for multi-record changes. Preserve attempt history and make retries safe.
- Expose stable service/API contracts and typed references; avoid direct cross-module writes that bypass domain rules.
- Keep schema/initializer definitions versioned and generated from one authoritative registry.
- Use an offline test harness for deterministic domain, permission, migration-transform and schema tests.
- Reuse the current zero-cost platform only if it can satisfy the agreed concurrency, integrity, authorization, backup, audit and performance requirements. Do not select a new database, hosting service or paid dependency until platform capability and total operating cost are assessed. No platform switch is implied by this blueprint.


### 9.1 Current repository platform reconnaissance — read-only

The current authoritative source confirms that the application is already a Google Apps Script web application with a Google Sheets persistence layer:

- The server entry point uses Apps Script web-app services such as doGet, HtmlService and ContentService.
- Database.gs uses SpreadsheetApp and contains table read/write helpers, ID generation, caching and LockService-based mutation protection.
- Code.gs contains the API/business orchestration layer and numerous project, hierarchy, schedule, baseline and controls endpoints.
- Security.gs contains authentication, role/resource permission resolution, Project Assignment checks and server-side authorization helpers.
- index.html is the browser application, calls server functions through google.script.run and uses browser storage for selected client state.
- The principal source files are large, consolidated files rather than a clearly separated domain-service package. No root appsscript.json or package.json was found at the checked repository paths.

**Technical recommendation:** retain Google Apps Script + Google Sheets as the initial zero-additional-cost implementation candidate, not as an unconditional final architecture decision. The existing platform avoids an immediate paid hosting/database dependency and already contains authentication, assignment scope, locks, idempotency and audit-related foundations. However, Sheets does not provide relational database constraints or general multi-table transactions. The vertical slice must therefore prove server-side referential integrity, lock scope, retry/idempotency behavior, rollback/compensation, concurrent mutation handling, backup/restore and Apps Script quota/performance limits using isolated synthetic fixtures.

Keep domain services and persistence access behind explicit interfaces so the business model is not coupled to sheet names or row positions. If the current platform cannot meet the approved integrity, concurrency, security, backup or performance requirements, prepare a separately costed/zero-cost alternative assessment before proposing any platform change. Do not switch platforms, add a paid dependency or alter a live spreadsheet as part of this reconnaissance.

## 10. Delivery sequence

| Phase | Deliverable | Exit evidence |
|---|---|---|
| A — Product/domain baseline | Approved domain map, workflows, roles, state transitions and non-functional requirements | User-approved business rules; no dependence on TEST/DEVELOP data |
| B — Technical foundation | Versioned schema registry, identity/access model, persistence boundary, audit/idempotency and offline test harness | Deterministic schema/security tests |
| C — Core hierarchy vertical slice | Project, Module, Activity, Task, Sub-Task create/read/update/lifecycle and scope enforcement | End-to-end synthetic fixture tests |
| D — Schedule and baseline | Typed dependencies, calendars, Gantt projections, milestones and baseline versions | Schedule integrity and baseline regression tests |
| E — Project controls | Progress, resources, cost, risk, issue, change, quality, procurement and documents | Domain workflow acceptance tests |
| F — Reporting and integration | Dashboards, reports, exports and integration contracts | Reconciliation of every projection to source domain records |
| G — Historical migration | Staging, transformation, exceptions, reconciliation, rollback and environment validation | Actual source snapshot evidence; TEST acceptance before Production |
| H — Release readiness | Security, performance, backup/restore, operational runbook and release approval | Gate 4–6 evidence and explicit Production authorization |

## 11. Immediate implementation focus

The first development increment should be a **Core Project Execution Vertical Slice**, not a spreadsheet initializer alone:

- canonical Project/Module/Activity/Task/Sub-Task domain model;
- server-side identity, Project scope and Assignment-scoped authorization consistent with DEC-008/009/013/014;
- parent/ancestry and lifecycle validation;
- deterministic audit and idempotency behavior;
- minimal list/detail/create/update flows using the approved drawer/dialog interaction pattern;
- synthetic fixtures and offline automated tests.

Schedule, progress, reporting and migration must consume these same canonical identities and services. Keep the first increment bounded; do not refactor unrelated UI or migrate live data in the same change.

## 12. Open decisions and boundaries

The following remain open and must be resolved with evidence or explicit approval before the affected implementation:
- detailed field contracts, types, nullability, defaults, uniqueness and foreign-key actions;
- exact schedule calculation and calendar rules;
- progress measurement and aggregation methods by work type;
- cost/EVM method, currency and period semantics;
- workflow status/state transitions and approval authority by domain;
- exact target physical storage and runtime platform suitability;
- complete source-to-target field mapping and row-level migration exceptions;
- Assignment-specific legacy permission migration.

No gate, test, migration, deployment or environment validation is marked complete by this blueprint. No runtime schema or data has been changed.
