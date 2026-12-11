# PMS-VRY Modernization Roadmap

## Project objective

Modernize PMS-VRY into a secure, understandable, reliable, maintainable, and user-friendly application while preserving existing features and operational data.

The owner is a beginner programmer. Every task that requires user participation must include plain-language, click-by-click guidance, expected results, and recovery instructions.

## Non-negotiable project rules

1. Zero-cost: no paid plans, subscriptions, paid APIs, unexpected billing, or new recurring costs.
2. Beginner-friendly: explain technical terms and commands before asking the owner to use them.
3. Production protection: no destructive production action or deployment without explicit approval.
4. Feature preservation: do not remove useful workflows or business rules as a shortcut.
5. Safe cleanup: prove dependencies before removing files, functions, assets, or libraries.
6. Security preservation: never bypass or weaken authentication, authorization, validation, or audit controls.
7. Small changes: use focused, reviewable changes with regression checks.
8. Data integrity: back up and verify before schema or data changes.
9. Transparency: record findings, severity, evidence, remediation, and verification status.
10. No automatic production deployment.

## Workstreams and order

### Stage 1 — Safe foundation
- Keep `main` as the stable production baseline.
- Create a review branch and later establish a development/integration branch.
- Protect the default branch after checking available repository settings and permissions.
- Record current repository and deployment baseline.
- Establish a separate test Apps Script project and test spreadsheet.
- Verify that test credentials, spreadsheet IDs, and production identifiers are separate.
- Do not copy production secrets or personal data into test.

### Stage 2 — Audit and data safety
- Complete backend call-graph and API permission review.
- Inspect database configuration, schema, migration, backup, and rollback paths.
- Resolve the hierarchy contract: Project → Module → Activity → Task → Sub-Task.
- Correct read-only schema diagnostics so they can report a pending/mismatched schema without authorizing initialization.
- Guard reset and import/replace functions so they cannot target production.
- Resolve duplicate global setup function names.
- Document all findings and tests.

### Stage 3 — Test automation and deployment
- Determine the existing Apps Script deployment model and ownership.
- Evaluate Google's `clasp` tooling and GitHub Actions only after verifying free usage and required account setup.
- Add code validation and a manually triggered TEST-only deployment workflow.
- Keep production deployment separate and manually approved.
- Never put credentials or Script Properties in the repository.
- Confirm deployment does not change live spreadsheet bindings.

### Stage 4 — Backend simplification
- Map dependencies before moving functions.
- Reduce duplication and oversized modules incrementally.
- Standardize API validation, errors, logging, and authorization without changing business behavior.
- Add regression tests for critical project/WBS/schedule/permissions workflows.
- Preserve audit logs and idempotency protections.

### Stage 5 — UI/UX modernization
- Inventory pages, navigation, dashboards, forms, tables, dialogs, and role-specific views.
- Confirm the authoritative frontend and template-loading paths.
- Establish consistent typography, spacing, colors, components, and interaction patterns.
- Improve responsive layout, accessibility, loading feedback, and error states.
- Modernize one workflow at a time and compare with current behavior.
- Obtain owner approval for major visual or workflow changes.

### Stage 6 — Repository cleanup
- Classify each file as active, indirect dependency, legacy, diagnostic, generated, or candidate for removal.
- Trace HTML template references, Apps Script menus, triggers, API calls, libraries, and published links.
- Remove only verified-unused items, in small changes, with a recoverable copy.
- Pin external dependency versions where appropriate and review whether each external dependency is necessary and free.

### Stage 7 — Release readiness
- Run security, data-integrity, functional, UI, and regression tests.
- Verify quotas and all cost implications.
- Produce a release note and rollback instructions.
- Obtain explicit owner approval before production deployment.

## Branching strategy

- `main`: production-ready source only.
- `develop`: integration and test candidate branch.
- Short-lived `audit/*`, `feature/*`, `refactor/*`, `cleanup/*`, and `fix/*` branches.
- Optional `release/*` branch for stabilization.
- `hotfix/*` branch for urgent production corrections.

Use pull requests for review. Do not merge or deploy to production without approval. Avoid excessive permanent branches.

## Definition of done

A change is complete only when:
- The purpose and affected workflows are documented.
- Existing behavior is preserved or an approved change is documented.
- Tests pass in an isolated test environment.
- Security and permissions are unchanged or improved.
- Data safety and rollback are addressed.
- No paid service or recurring cost is introduced.
- The owner receives a plain-language explanation and verification result.


## Canonical hierarchy and data migration workstream (added after detailed review)

The required business hierarchy is **Project → Module → Activity → Task → Sub-Task**. The current storage mapping is not aligned with the target mapping, and the existing `Tasks` tab stores Sub-Tasks. This is a data migration with cross-module impact, not a cosmetic tab rename.

The controlled sequence is:
1. Complete and approve the field-level canonical data dictionary.
2. Establish one versioned schema source of truth and a free local parity checker.
3. Verify separate TEST Apps Script and spreadsheet identities.
4. Back up TEST and rehearse restore.
5. Create canonical staging tabs without altering current tabs.
6. Copy with table-specific field/ID mappings and preserve all IDs.
7. Reconcile row counts, ID sets, hierarchy ancestry, cross-module references, workflow states, numeric totals, audit history, and EVM values.
8. Add canonical adapters/endpoints and migrate both UI templates and every API/report/export/trigger caller.
9. Cut over TEST only, then rehearse rollback.
10. Propose production separately and proceed only after explicit approval.

The detailed draft artifacts are:
- [29 — PMO Digest, Escalation, Snapshot, and Readiness Review](29_PMO_DIGEST_ESCALATION_SNAPSHOT_READINESS_REVIEW.md)
- [30 — Canonical Data Dictionary Draft](30_CANONICAL_DATA_DICTIONARY_DRAFT.md)
- [31 — Controlled Hierarchy Migration Blueprint Draft](31_CONTROLLED_HIERARCHY_MIGRATION_BLUEPRINT_DRAFT.md)

The dictionary currently inventories all 47 manifest tables and ordered headers. It is not yet a fully typed/approved data dictionary: semantic types, allowed values, relationships, null rules, units, precision, and all external callers still need completion. The manifest remains non-authoritative for fresh initialization and storage alignment remains pending.

## Newly recorded operational findings

The Phase 16–21 review added:
- **PMS-SEC-001:** Portfolio-wide PMO snapshots are not restricted to global viewers.
- **PMS-ESC-001:** Escalation status, severity, and source enums are not enforced server-side.
- **PMS-DATA-010:** Digest trigger configuration silently coerces invalid nested fields.
- **PMS-OPS-001:** Scheduled digest dispatch is not visibly recorded in audit history.

These are static findings. TEST verification is pending; no application code or runtime configuration was changed.


### Field semantics and data-type profiling (continued)

- Document 36 profiles high-impact identity, hierarchy, numeric, date/time, money, percentage, enum, JSON, and cross-module reference contracts.
- Keep observed behavior separate from proposed target rules. The profile does not authorize schema changes.
- Business decisions still required include workload allocation limits, procurement units/rounding, project currency policy, hierarchy weights, progress scale, date boundary semantics, and table-specific registry statuses.
- Continue with field-by-field writer/reader/form/report/export tracing for all 47 tables; do not approve the canonical dictionary based on header names alone.


### Controlled vocabulary enforcement and compatibility

- Document 37 records exact UI option strings, reporting aliases, and the server-side enum enforcement gap (PMS-DATA-011).
- Before implementation, compare historical TEST values with UI options and report aliases; define per-table enum keys, labels, legacy aliases, and transition rules.
- Do not merge distinct status workflows or use UI dropdowns as the only validation layer.


### Quality metadata and severity contract

- Document 38 records the NCR Severity UI/server mismatch as PMS-DATA-012.
- Confirm the approved severity vocabulary and inspect historical values and all report/filter consumers before adding server-side validation.
- Keep Inspection_Type and Action_Type as free text unless their business owners approve controlled vocabularies.
- Implement and verify only in TEST, preserving existing Quality workflow state machines and evidence controls.


### Schedule calendar and EVM reconciliation contracts

- Document 39 records the detailed static trace and positive controls for immutable calendar versions, assignment history, dependency integrity, schedule baselines, EVM source ledgers, period reconciliation, and snapshot verification.
- Resolve whether calendar assignment effective dates use the script timezone or the project/calendar timezone.
- Add strict parsers for calendar numeric fields and EVM money/count fields; implement a versioned supported-currency list without a paid or runtime network dependency.
- Preserve existing EVM approval, reconciliation, source-link, and snapshot-provenance safeguards during any refactor.
- Complete the isolated TEST acceptance checklist before considering schema or API changes.


### Daily Progress Log data contract

- Document 40 records the Progress Log lifecycle and existing safeguards, including submitter identity, immutable hierarchy scope, reviewer authorization, controlled schedule synchronization, audit, and rollback.
- Validate `Log_Date` as a real date-only value at the server boundary (PMS-DATA-013).
- Confirm whether Quantity_Accomplished inherits the selected Activity unit and define aggregation/report semantics before adding quantity reconciliation.
- Preserve the review-before-schedule-sync rule and all rollback controls during API/schema modernization.


### Repository, PMO snapshots, escalations, and client presentations

- Preserve Repository registry project/Module scoping, permission checks, audit/rollback, and governed deletion. Define strict HTTP(S) URL validation and decide whether Access_Classification is descriptive or enforceable.
- Close PMS-SEC-001 by restricting PORTFOLIO/blank legacy snapshots to global portfolio viewers; TEST role matrix must include project-only users.
- Close PMS-ESC-001 with a dedicated escalation enum/state machine and transition tests.
- Resolve PMS-SEC-002 by deciding who may retrieve client presentation bearer tokens; separate deck metadata view from share-link management if required.
- Keep both Gemini Script Property gates unset/false under the zero-cost rule; deterministic local deck generation remains the default.


### Weekly Reports, Meetings, Project Approvals, and Document Control

- Document 42 records **PMS-WKR-001**: Weekly Report week/period fields are free text, server requires only one, duplicate/overlap rules are not visible, and edits replace submitter/time attribution. Decide period key, uniqueness scope, and revision/attribution semantics before implementation.
- Meetings use strict date-only values and a Scheduled → Held → Closed / Cancelled state machine; minutes are required for Held/Closed and cancellation reason for Cancelled. Decide whether attendee entries remain display text or must resolve to project users, and whether meeting time/timezone is required.
- Keep general `Approvals / Approval_ID` separate from `Change_Approvals / Change_Approval_ID`. Introduce explicit canonical source keys in a future adapter; preserve legacy Unified Action source mapping (PMS-REL-003).
- Reconfirm PMS-DOC-002: rejected latest document revisions have no visible correction/resubmission path and block creation of the next revision. Obtain a document-control policy decision before changing the revision lifecycle.
- Verify Google Drive file access separately; a stored `Drive_File_ID` is not proof of file existence or recipient authorization.
- Preserve the existing governance project scoping, identity checks, lock/audit helpers, immutable approvals, evidence validation, and deletion protections.


### Canonical data dictionary completion and API retry contract

- Use document 43 as the completion register for all 47 manifest tables and 771 declared headers. A header list alone is not a typed dictionary; complete every field's business definition, semantic type, blank/null/default policy, validation, relationship, permissions, readers/writers, legacy alias, and tests.
- Complete P0 identity/security and hierarchy contracts before operational schema migration. Keep unresolved business choices explicit; do not infer units, currency, timezone, uniqueness, or workflow rules from UI placeholders.
- Use document 44 to add free static parity tests for request/response schemas, endpoint allowlist, nested schemas, and mutation retry policy coverage. Resolve the documented PMS-API-002 and PMS-API-003 boundaries before gateway changes.
- Durable idempotency is opt-in for 60 allowlisted mutation endpoints; callers without a key remain on the legacy path. Trace callers and preserve the nine bespoke exception classifications. Do not add generic retries to email dispatch, copy creation, user administration, import, or domain-journal operations.
- Keep all tests local/free and verify a separate TEST Apps Script project and spreadsheet before source changes. No production deployment or destructive operation without explicit approval.


### P0 identity, project assignment, and audit contracts

Document 45 completes a focused static pass over authentication, credentials, sessions, role ceilings, project assignments, user administration, and audit attribution.

- Resolve **PMS-SEC-003** before relying on normalized project assignments as an authorization source: populated `User_ID` must be authoritative; email fallback is only for legacy rows with blank User_ID; conflicting pairs fail closed.
- Resolve **PMS-AUDIT-002** by defining durable actor-attributed before/after evidence for every assignment lifecycle change. Keep original assignment creator separate from later updater/actor.
- Preserve the existing trusted-Administrator allowlist, salted password hashing, hashed session tokens, session expiry/revocation, role-policy ceiling, project assignment checks, user-operation locks, read-back verification, rollback, and last-Administrator safeguards.
- Test duplicate role/module permission pairs and decide whether runtime permission evaluation must reject them rather than relying only on the owner-run initializer.
- Confirm whether ordinary logout must be audited. This remains a policy question, not a confirmed finding.
- Keep `ensureHybridAuthTables_()` lazy schema creation under explicit schema policy; do not use authentication as an implicit production repair mechanism.
- Do not rewrite assignment rows, change permission policy, alter Script Properties, or modify the audit schema until an isolated TEST Apps Script project and spreadsheet are verified and the user approves the implementation plan.


### P0 maintenance entry points and technical ledgers

Document 46 adds **PMS-SEC-004** for the public `runPMSecurityMigration()` wrapper. It is not in the private API allowlist, has no editor-identity check or enforced TEST target guard, and calls a migration that writes to the configured database. Its actual browser reachability depends on deployment access/execution identity, which remains unverified.

- Resolve PMS-SEC-004 before any migration or deployment. Remove the public wrapper or enforce editor-only identity plus independently verified TEST Script ID, TEST spreadsheet ID, and production deny-list.
- Inventory every public global Apps Script function. Classify each as approved browser RPC, editor-only operation, trigger-only handler, or private helper. Never rely on comments or function names for access control.
- Add enforced TEST-target checks to `runPMPhase4IdempotencyMigration_()` and all other schema/data migration entry points.
- Preserve the scheduled digest trigger's trigger-UID validation.
- Preserve Admin-only Audit_Logs visibility and the existing API_Request_Ledger / Change_Set_Journal exact-schema, locking, fingerprint, read-back, and indeterminate/reconciliation controls.
- Complete System_Settings and Script Properties reader/writer/sensitivity inventory; only the explicitly allowlisted `enable_financial_module` setting was seen in the reviewed bootstrap response path.
- No maintenance function has been invoked. Do not run or remove any entry point until the public-function inventory and isolated TEST environment are verified.


### Core hierarchy ID and parent-contract review

Document 47 traces Module, Activity, Task, and Sub-Task save/update operations and their immediate-parent relationships. Preserve the existing ScriptLock, duplicate-aware ID lookup, Project ownership, archive/reparent checks, dependency handling, audit/read-back, and progress rollback controls.

- Keep current ID meanings table-specific: `Main_WBS_ID` identifies Module, `Sub_Activity_ID` identifies Task, and `Task_ID` identifies Sub-Task in execution storage.
- Use canonical API adapters and explicit table-aware ID/FK mappings; never globally rename fields or regenerate IDs.
- Extend PMS-DB-003 so the read-only schema audit checks every hierarchy ID for nonblank/uniqueness, verifies every Module Project_ID against Projects, and reports all ancestry defects without mutation.
- Keep the pure progress calculator's uniqueness and ancestry checks; do not treat it as a substitute for whole-database diagnostics.
- Existing data-type and vocabulary findings PMS-DATA-003/PMS-DATA-008 remain separate; do not silently change Status or numeric coercion while changing names.
- Stage any schema migration on TEST, preserve IDs, and reconcile all Quality/EVM/dependency/baseline/report/export references before cutover.

### P0 Project and execution save-path validation parity

Document 50 traces the Project, Module, Activity, Task, and Sub-Task save paths against their field contracts. It confirms existing positive controls (permission checks, Project ownership, immediate-parent validation, archive/reparent safeguards, dependency checks, locks, audit, progress recalculation, and compensation) that must be preserved.

New static findings:
- **PMS-DATA-014:** Task/Sub-Task shared numeric normalizer accepts booleans and whitespace through JavaScript Number coercion; Sequence is not strict integer.
- **PMS-DATA-015:** Module, Activity, Task, and Sub-Task Status values are not consistently enumerated in server save paths.
- **PMS-DATA-016:** Project and hierarchy date-only fields do not consistently pass a strict real-date-only validator.
- **PMS-DATA-017:** Module Sequence uses permissive Number/fallback coercion.
- **PMS-DATA-018:** Project WBS depth, Currency, Progress_Method, Project_Health, Priority, and monetary precision need stronger semantic contracts.

Next actions:
1. Complete owner decisions for weights, quantities, duration, sequence, currencies, project catalogs, date policy, and entity-specific statuses.
2. Define field-specific parsers and per-entity enum registries as contract targets only; do not implement before approval and TEST readiness.
3. Add offline static checks and isolated TEST negative/positive fixtures.
4. Preserve the existing authorization, hierarchy, dependency, archive, audit, progress, and rollback safeguards.
5. Do not change historical values until a compatibility inventory and TEST migration plan are approved.

No source, spreadsheet, Script Properties, trigger, or deployment was modified during this review.



## Latest audit progress — Document 51

**Completed:** Project/Module/Activity UI-to-server validation parity review. The review confirms that visible HTML constraints are not an authoritative server contract, documents the Project and hierarchy form choices, and maps the gaps to existing PMS-DATA-014 through PMS-DATA-018 rather than creating duplicate findings.

**Still pending:** Complete Task/Sub-Task dynamic form and edit-mode inventory in both HTML templates; trace all hierarchy status readers; complete the canonical field/enum dictionary; specify dependency-free offline static checks; verify an isolated TEST Apps Script project and spreadsheet.

**No implementation authorization implied:** Application source, live spreadsheet data, Script Properties, triggers, and deployments remain untouched. Runtime verification and migration remain blocked until an isolated TEST environment is verified and the owner explicitly approves the relevant changes.


## Latest audit progress — Document 52

**Completed:** Initial Project/execution status vocabulary and reader trace. It identifies the Project status allowlist, Module/Activity save behavior, downstream Daily Progress Log eligibility, progress-driven Activity status updates, and display/export consumers. It also flags the compatibility question around the legacy `Closed` Activity status. These observations extend PMS-DATA-015; no new finding was duplicated.

**Next:** Complete Task/Sub-Task dynamic form and edit-mode inventory in both HTML templates; finish the canonical field/status dictionary and owner decision register; specify dependency-free offline static checks; verify the isolated TEST Apps Script project and spreadsheet.

**Safety:** This remains static source review. No application source, spreadsheet, Script Properties, triggers, or deployments were changed or invoked.


## Latest audit progress — Document 53 and holistic checkpoint

**Completed:** Task/Sub-Task dynamic form inventory in both `index.html` and `Presentation.html`; parent mapping and edit-mode population traced; sequence field behavior recorded; a dependency-free, Node built-in-only offline static-test specification drafted.

**New decision required:** The shared Task/Sub-Task form sends an empty Sequence value and offers no Sequence control. Decide whether Sequence is optional, system-generated, derived from row order, or user-managed before defining validation or changing UI behavior.

**Static test suite:** Design only; not implemented or run. Proposed tests cover canonical schema authority, hierarchy mappings, dictionary coverage, API request/response parity, validation policy, UI caller parity, safety guardrails, and finding traceability. Local Node setup should be explained to the user only when the test files are ready.

**Roadmap state:**
- Static source review: substantially inventoried; still static, not runtime verification.
- Canonical schema authority and complete P0 dictionary: in progress; not approved.
- Free offline static test harness: specified, not implemented.
- TEST Apps Script project/spreadsheet: not yet verified.
- TEST backup/restore and runtime regression: not started.
- API/backend refactor, UI modernization, cleanup, migration: not started and not authorized.
- Production deployment: not authorized.

**Next:** Consolidate unresolved business decisions and complete P0 canonical dictionary coverage; then create the local static test runner without dependencies. Verify isolated TEST environment before any runtime validation. No production or live spreadsheet actions.


## Latest roadmap checkpoint — Document 58

The P0 execution save API and ancestry source trace is documented in 58_P0_EXECUTION_HIERARCHY_SAVE_API_AND_PARENT_ANCESTRY_TRACE.md. The current storage/API map is confirmed for Module, Activity, Task and Sub-Task; strict parent-chain and same-Project checks, archive/reparent restrictions, dependency ownership and compensation paths are recorded. This is source-level evidence only. No new independent defect was opened; previously registered naming, numeric, status and date issues are strengthened.

**Next:** Trace both HTML templates to their API callers, then progress-engine readers/writers and Project save path. Continue through reports, exports, archive/restore/delete and import/backup before implementing static tests. Canonical schema authority remains unresolved; no TEST runtime or production changes.


## Latest roadmap checkpoint — Document 59

The UI caller parity and progress-engine source trace is documented in 59_EXECUTION_HIERARCHY_UI_CALLER_PARITY_AND_PROGRESS_ENGINE_TRACE.md. Both HTML templates call the same hierarchy APIs; one Activity edit-mode behavior difference remains to verify. The child form performs separate record and dependency writes with a partial-success warning, sends blank Sequence, and currently uses email assignment without sending Assigned_To_User_ID. The progress engine preserves reported input, derives parent values, supports five methods, and retains an Activity-only compatibility path.

**Next:** Map Project save/UI, then Gantt quick-update, Progress Log, report/export, Quality/EVM hierarchy readers and import/restore/archive/delete paths. Continue static only; no TEST runtime or production change.


## Latest roadmap checkpoint — Document 60

Project Register UI and create/update APIs are now traced in 60_PROJECT_REGISTER_SAVE_API_AND_CREATION_TIMESTAMP_CONTRACT.md. A new source-level finding PMS-DATA-019 records date-only values written to timestamp-semantic Project.Created_At and creator Project_Assignments.Assigned_At/Assignment_Date. Project_Manager is descriptive text; authorization comes from the separate Project_Assignment User_ID/email relationship. No runtime or production change.

**Next:** Trace Project readers/exports/archive/restore and assignment lifecycle consumers, then Gantt, Progress Log, Quality and EVM hierarchy references. Keep work read-only until canonical schema authority and TEST environment are verified.


## Latest roadmap checkpoint — Document 61

Project reader, archive lifecycle and export scope are documented in 61_PROJECT_READER_ARCHIVE_LIFECYCLE_AND_EXPORT_SCOPE_TRACE.md. Portfolio/Register readers apply assignment/global-viewer scope and privileged archived visibility; client-deck summaries use explicit allowlists; CSV exports use scoped permissions and audit. Project archive uses Is_Archived plus Archived status overlay and restores prior status from audit. Whether archived Project metadata may be edited is an owner policy decision.

**Next:** Trace Gantt quick-update, Progress Log, Quality/EVM references, Project_Assignments lifecycle and import/backup/restore. No code or runtime changes.


## Latest roadmap checkpoint — Document 62

Gantt and Daily Progress Log contracts are documented in 62_GANTT_AND_DAILY_PROGRESS_LOG_HIERARCHY_CONTRACT.md. Gantt quick-update is Activity-only; Progress Logs link to Module/Activity only and sync only to leaf Activities. Active Tasks/Sub-Tasks block Activity sync. Task/Sub-Task updates require privileged WBS roles, leaving Team Member child-progress reporting as an owner decision (H-DEC-11). Do not change permissions or schema until decided.

**Next:** Trace Quality/EVM hierarchy references, assignment lifecycle, then import/backup/restore and remaining reports/exports.


## Latest roadmap checkpoint — Document 63

Quality/EVM execution-node reference behavior is documented in 63_QUALITY_ACCEPTANCE_AND_EVM_EXECUTION_NODE_REFERENCE_CONTRACT.md. Quality Acceptance supports Activity, Task and Sub-Task; EVM Evidence validates the same node hierarchy. PMS-REL-005 records that Quality Acceptance does not compare a supplied WBS_ID with the target node's resolved Module ancestry, although EVM later requires it. Existing PMS-REL-004 remains for Inspection/NCR. H-DEC-12 concerns child-level Inspection/NCR scope.

**Next:** Trace Project_Assignments lifecycle and audit attribution, then import/backup/restore and archive/delete cross-references.


## Latest roadmap checkpoint — Document 64

Project_Assignments lifecycle, identity resolution, legacy backfill and audit attribution are documented in 64_PROJECT_ASSIGNMENT_LIFECYCLE_IDENTITY_AND_AUDIT_TRACE.md. Assignment rows are preserved as history; deactivation revokes active rows and reactivation requires explicit reassignment. PMS-SEC-003 is expanded across auth, scope, sync, profile update and deactivation paths because several use User_ID OR email; Governance uses User_ID-authoritative matching. PMS-AUDIT-002 remains for per-assignment immutable before/after audit attribution.

**Next:** Complete archive/delete and import/backup/restore cross-reference coverage, then canonical schema authority and static tests.


## Latest roadmap checkpoint — Document 65

Hierarchy archive/delete and database transfer controls are documented in 65_HIERARCHY_ARCHIVE_DELETE_AND_DATABASE_TRANSFER_SAFETY_TRACE.md. It maps reference-aware archive, ancestry-checked restore, cross-module delete preflight, backup/reset/import and technical ledger handling. PMS-DATA-020 records strict Boolean validation gaps in three archive endpoints. PMS-DATA-001/002 still require TEST-only guards before reset/import. No runtime actions or code changes.

**Next:** Resolve canonical manifest authority, finish cross-module readers, implement offline tests, then verify the TEST environment before runtime testing.


## Latest roadmap checkpoint — Document 66

Canonical schema authority and diagnostic safety are documented in 66_CANONICAL_SCHEMA_AUTHORITY_AND_DIAGNOSTIC_SAFETY_GATE.md. The runtime manifest references an absent JSON artifact, remains non-authoritative, and storage alignment is pending. Fresh initialization is correctly blocked, but read-only schema audit is also blocked by the same validator. Resolve one canonical source of truth and separate diagnostic structure checks from fresh-init authorization before implementing static tests.


## Owner decisions approved — Document 67

H-DEC-11: APPROVED. Progress reporting supports the lowest applicable Activity/Task/Sub-Task level with controlled parent roll-up and historical Activity-level compatibility. The actual aggregation formula must follow the approved project progress method and quantity/weighting field contracts; do not assume simple average.

H-DEC-12: APPROVED. Quality Inspection and NCR support exactly one Activity/Task/Sub-Task execution target with full parent ancestry, same-Project validation and linked-record parity. Quality Action workflow remains unchanged; legacy Activity records remain supported.

Field/API design, aliases, migration, tests and implementation approval remain outstanding. See Document 67.


## Delegated project-management authority — Document 68

The user has delegated professional project-management judgment and routine technical decisions. The assistant should independently select and document technically sound, secure, maintainable, compatible and zero-cost options using evidence and industry practice; maintain the roadmap and decision register; and ask the user only for genuinely owner-level decisions or mandatory approvals. This does not waive approval for paid services, production changes/deployments, destructive actions, database/schema migrations, protected-branch governance changes, external/billable AI or material business/legal/regulatory/financial/role/retention policy. Existing source-code and TEST-mutation gates remain. See Document 68.


## Latest holistic reconciliation — Documents 71–73

**Checkpoint:** 11 December 2026  
**Review branch:** `audit/repository-review`  
**Scope completed:** Identity/security first pass and Project Register/five-level execution hierarchy first pass.

### Confirmed owner decision
- **P0-D-03 — RESOLVED:** Assigned_Role is the application module/function access role; Project_Role is the person's role within the Project. Keep them independent. Document 72 is authoritative.

### New findings added to the central register
- **PMS-SEC-005:** Authentication entry points can create/append auth-table schema.
- **PMS-SEC-006:** Session context does not re-check User_ID uniqueness.
- **PMS-SEC-007:** Duplicate Role_Name/Module_Name permission rows are not rejected.
- **PMS-AUDIT-003:** Audit snapshots lack centralized redaction/size policy.
- **PMS-SETTINGS-001:** System_Settings is an untyped key/value store.
- **PMS-DATA-021:** Assignment synchronization overwrites Project_Role with application access role.
- **PMS-REL-006:** Approved Task/Sub-Task Team Member progress reporting is not represented in the current Activity-only Progress Log contract.

### Existing issues retained
PMS-SEC-003, PMS-AUDIT-002, PMS-DB-001/002/003, PMS-NAME-001/002/003, PMS-DATA-003/008/014–020, PMS-REL-004/005 remain open. H-DEC-11 and H-DEC-12 remain approved business policies; implementation and migration are still gated. No existing finding is closed merely because it is documented.

### Current evidence limitations
- All conclusions are static repository inspection.
- Live spreadsheet data, duplicate IDs/headers, assignment role values, deployment access, Script Properties, triggers, and TEST Apps Script/spreadsheet separation remain unverified.
- No application source, live database, deployment, Script Properties or production settings were changed.
- No paid services or external AI were enabled.

### Next workstream
Continue with Schedule Dependencies, Project Calendars, Project Baselines and change-controlled schedule relationships. Before any source implementation, complete the field-level dictionary and verify a separate TEST environment, backup/restore and offline regression suite.


## Schedule / CPM checkpoint — Document 74

**Completed:** Second static source reconciliation of schedule dependencies, CPM, Project Calendars, schedule baselines and EVM cost-baseline interfaces.

### New finding
- **PMS-SCH-001 — High:** CPM currently schedules Activity, Task and Sub-Task nodes concurrently as independent nodes. Parent relationships are metadata only; the graph does not enforce the canonical lowest-applicable executable-leaf rule or derive parent summary schedule outputs from descendants. Runtime impact is NOT VERIFIED.

### Existing controls to preserve
- Project-scoped dependency authorization before ID resolution.
- Dependency self-link/cycle/duplicate checks; FS/SS/FF/SF and whole working-day lag/lead.
- Legacy and normalized dependency source precedence.
- Immutable hash-checked calendar versions and compare-and-set assignment history.
- Explicit unassigned calendar behavior.
- Project-scoped schedule snapshots with calendar basis.
- Separate EVM cost baseline revisions, approval and Change Request controls.

### Remaining schedule contract questions
- Project/calendar timezone semantics for calendar assignment Effective_From.
- Whether archived hierarchy rows belong in schedule baseline snapshots.
- Approved Project schedule anchor date for calendar mapping.
- Explicit dependency behavior when a dependency references a summary parent.
- Child overlap and summary date/duration roll-up rules.

### Next workstream
Review Governance, Change Requests, Change Approvals, Unified Actions and application of approved changes to schedule and financial baselines. Before implementation, define the executable-leaf CPM model and TEST it against legacy Activity-only schedules.


## Governance / Change Management checkpoint — Document 75

**Completed:** Static lifecycle review of Change Requests, ordered approval stages, Unified Actions, schedule-baseline provenance, approved Change Set execution, transaction journal, compensation and Administrator reconciliation, plus EVM cost-baseline linkage.

### New finding
- **PMS-GOV-001 — High:** the Change Request requester can be assigned as a required approval-stage approver and approve that stage. The final-transition requester block does not prevent stage-level self-approval. Require stable User_ID separation at assignment and decision time.

### Existing findings retained
- **PMS-REL-003:** legacy Unified Action source key `Approvals` resolves to Change_Approvals.Change_Approval_ID; future canonical source keys must distinguish general approval records from Change Approval stages.
- **PMS-LEDGER-001:** duplicate header ambiguity remains relevant to exact journal-schema validation and record mapping.
- **PMS-SCH-001:** schedule baseline/CPM hierarchy semantics remain open.
- EVM cost baseline and schedule Project_Baselines remain separate revision families linked through Change Requests.

### Positive controls to preserve
- Ordered approval stages, assigned-user and role checks, Project assignment validation, immutable decisions, Administrator skip reason, requester final-decision block.
- Approved Change Request and latest consecutive schedule baseline provenance checks.
- Change Set fingerprint, before-image hash, ScriptLock, expected record revision, exact journal/audit read-back, reverse-order compensation, replay protection and Administrator reconciliation.
- Separate EVM cost-baseline approval/revision controls.

### Holistic status after Documents 71–75
- Static reviews completed: identity/security; Project and five-level hierarchy; schedule/CPM/calendar/baseline; governance/change approval/change-set application.
- No source changes, live spreadsheet inspection, runtime tests, TEST deployment verification, Script Properties inspection or production mutation performed.
- The canonical field-level dictionary, storage alignment, isolated TEST environment, backup/restore, offline regression suite and explicit implementation approvals remain gates.
- Owner decisions H-DEC-11/H-DEC-12 and P0-D-03 remain approved/resolved as recorded; no new owner decision is required for PMS-GOV-001.

### Next workstream
Review Quality Management and EVM end-to-end: H-DEC-12 execution-node references, inspection/NCR ancestry, Quality Actions and acceptance evidence, EVM evidence/actual-cost source ledgers, period controls and baseline linkage. Then complete import/export, reporting and cross-module reference reconciliation before implementation planning.


## Quality Management / EVM checkpoint — Document 76

**Completed:** Static review of Inspection, NCR, Quality Action, Quality Acceptance, EVM cost baseline, EV evidence, Actual Cost, period controls and cumulative EVM calculation.

### New finding
- **PMS-QUAL-001 — High:** Quality Action owner or NCR raiser is not excluded from independent verification/closure. Resolve stable User_ID and enforce separation at verification time.

### Approved policy gap retained
- **PMS-REL-004:** H-DEC-12 requires direct Activity/Task/Sub-Task Inspection and NCR references with full ancestry and linked Inspection/NCR parity. Current save paths remain Activity/WBS scoped; implementation is still pending.
- **PMS-REL-005:** Quality Acceptance's supplied WBS_ID is independently checked but not compared with execution-node Module ancestry.

### EVM controls to preserve
- Separate submit/review for EV evidence, Actual Cost and period controls; submitter self-approval blocks.
- Approved document, Project, execution ancestry, baseline, currency and period checks.
- Source ledger uniqueness and period-control reconciliation before cumulative EVM calculation.
- Immutable EVM baseline fingerprint and separate schedule/cost revision families.

### Existing findings retained
- PMS-EVM-001 strict numeric parsing; PMS-EVM-002 ISO 4217 currency membership; PMS-REL-004/005/006; PMS-GOV-001; PMS-SCH-001; PMS-DATA-021.

### Holistic status after Documents 71–76
Static review coverage now includes identity/security, Project and execution hierarchy, schedule/CPM/calendar/baseline, Change Management/governance, Quality Management and EVM. The remaining static work is import/export/backup/restore, reports/dashboards, digest/snapshot/escalation, and the complete cross-module dependency map. The canonical dictionary, TEST environment, backup/restore proof, offline regression suite and explicit implementation approvals remain hard gates. No source, live data or production settings changed.

### Next workstream
Review import/export, backup/restore, reports, dashboards, digest/snapshot/escalation and remaining cross-module references. Then consolidate a prioritized implementation plan with dependencies, TEST gates, regression coverage and rollback strategy.


## Import / Export / Reporting / PMO operations checkpoint — Document 77

**Completed:** Revalidated backup, template, import, CSV export, module report export, executive/portfolio controls, PMO digest, trigger, escalation and snapshot paths against Documents 23, 29, 41, 65 and current source on the audit branch.

### Existing findings reaffirmed; no duplicate finding added
- **PMS-DATA-001/002:** Start Fresh and import still lack independently verified TEST-only destination/script/environment guards.
- **PMS-SEC-001:** Portfolio PMO snapshots are included for privileged non-global viewers; require explicit global-viewer authority.
- **PMS-DATA-010 / PMS-OPS-001:** Digest trigger config uses permissive coercion; scheduled dispatch lacks a visible durable dispatch audit event.
- **PMS-ESC-001:** Escalation enums are not enforced server-side.
- **PMS-REPORT-001:** Schedule Risk/Cross Module Work readers expect generic fields that do not fully match manifest fields.
- Export contracts still lack stable per-dataset field allowlists, ordered headers and schema versions; import still lacks semantic validation and a user-visible dry-run preview.

### Holistic review status — Documents 71–77
Static reviews now cover identity/security, project and execution hierarchy, schedule/CPM/calendar/baseline, governance/change approval/change sets, Quality/EVM, import/export/backup, reports/dashboards, digest, escalation and snapshots. The audit remains static: no runtime execution, live spreadsheet data, Script Properties, triggers, TEST deployment or production configuration has been inspected or changed.

### Next phase recommendation
Move from ad hoc source review to a prioritized implementation program. Sequence: (1) canonical dictionary and table/ID mapping; (2) verify TEST project/spreadsheet isolation and backup/restore; (3) dependency-free offline tests; (4) remediate identity, authorization and self-verification; (5) implement H-DEC-11/H-DEC-12 execution-node workflows and CPM summary/leaf model; (6) strict field contracts and ledger/report/export parity; (7) TEST regression and staged release plan. No source edits, migration, production deployment or merge are authorized by this roadmap update.


## Prioritized implementation program — Document 78

Document 78 defines the dependency-ordered implementation program WP-00 through WP-10. The next work package is WP-01: complete the canonical field-level dictionary using Documents 30 and 43, beginning with identity/security and Project/five-level hierarchy. The 47-table/771-header inventory is not yet a complete semantic contract. WP-02 JSON source/generator follows only when field coverage is sufficient. WP-03 TEST project/spreadsheet verification and restore proof remain prerequisites to runtime mutation. P0 identity/security, approved H-DEC-11/H-DEC-12 hierarchy workflows, CPM leaf/summary model, strict data contracts, reporting parity, UI modernization and release gates follow in dependency order.

**No implementation authorization:** Document 78 is a planning baseline only. No source edits, live data/schema changes, TEST writes, production deployment, merge, paid services or external billable AI are authorized by this update. Explicit approval gates remain in force.


## WP-01 field dictionary progress — Document 79

Completed the first consolidated field-semantic profile for seven identity/security tables: Users, Auth_Credentials, Auth_Sessions, Role_Permissions, Project_Assignments, Audit_Logs and System_Settings. Document 79 reconciles Documents 54, 71 and 72, and supersedes the earlier provisional P0-D-03 wording: Assigned_Role is application authorization; Project_Role is project-scoped function. P0-D-01/User_ID precedence remains the target contract but is not yet implemented across all source paths. Role vocabularies, Assignment_Date semantics, audit retention/redaction, settings/Script Properties and several field-level readers/writers remain unresolved. These tables are profiled, not Approved or Ready for TEST contract. No code or data changed.


## WP-01 Project and execution hierarchy dictionary progress — Document 80

Completed a first field-semantic profile for Projects, Modules (current Main_WBS), Activities, Tasks (current Sub_Activities) and Sub-Tasks (current Tasks), covering 157 declared fields across five tables. Document 80 consolidates Documents 55, 58, 60 and 73, preserves the table-specific legacy ID mapping, and records H-DEC-11/H-DEC-12 as approved. Sequence, weights, quantity/unit, duration, Progress_Method, entity-specific statuses, date policy, responsible-person identity and Module nesting remain unresolved business/contract items. Field coverage and reader/writer mapping are still partial; no field is Approved or Ready for TEST contract. No source or data changed.


## WP-01 schedule and governance dictionary progress — Document 81

Completed a first semantic profile for eight tables: Schedule_Dependencies, Project_Baselines, Project_Calendars, Project_Calendar_Assignments, Change_Requests, Change_Approvals, Unified_Actions and general Approvals. Document 81 defines typed reference requirements, revision/status/date semantics, immutable calendar/baseline contracts and the distinction between general Approvals and Change Approval stages. PMS-GOV-001 and PMS-REL-003 remain open. Calendar effective-date timezone, archived schedule snapshot scope, summary dependency behavior, general approval authority/date semantics and Change Request impact-to-baseline rules remain unresolved. No field is Approved or Ready for TEST contract; no source or data changed.


## WP-01 Quality Management and EVM dictionary progress — Document 82

Completed a first field-semantic profile for nine Quality/EVM tables: Quality_Inspections, Quality_NCR, Quality_Actions, Quality_Acceptance, EVM_Cost_Baselines, EVM_Earned_Value_Evidence, EVM_Actual_Costs, EVM_Period_Controls and EVM_Period_Snapshots. Document 82 records H-DEC-12 child-node requirements, current legacy execution-node mappings, quality verification independence, accepted quantity evidence, EVM baseline/period/source-ledger controls and currency/ratio contracts. PMS-REL-004/005, PMS-QUAL-001, PMS-DATA-012 and PMS-EVM-001/002 remain open. No field is Approved or Ready for TEST contract; no source or data changed.


## WP-01 Progress, Workload, Reporting, Meetings and Documents dictionary progress — Document 83

Completed first semantic profiles for Progress_Updates, Team_Workload, Weekly_Reports, Meetings and Document_Register. Document 83 records the H-DEC-11/PMS-REL-006 child-progress gap, Progress Log date validation, workload percentage/identity distinction, weekly reporting period and attribution contract, Meeting state/JSON contract, and Document Register revision/Drive ID semantics. PMS-DATA-009/013, PMS-WKR-001 and PMS-DOC-002 remain open. No field is Approved or Ready for TEST contract; no source or data changed.


## WP-01 Project Controls, Finance, Procurement and PMO dictionary progress — Document 84

Completed first semantic profiles for Milestones, Deliverables, Permits, Risks, Issues, Repository_Links, Procurement_Logistics, Financial_Monitoring, PMO_Snapshots, Client_Presentations and Escalations. Document 84 records Module reference aliases, separate workflow vocabularies, money/currency inheritance risks, PMO snapshot currency limitations, bearer Share_Token sensitivity and existing PMS-SEC-001/002, PMS-ESC-001 and PMS-REPORT-001. No new finding was added. All profiles remain drafts; no field is Approved or Ready for TEST contract. No source or data changed.


## WP-01 first-pass field-profile coverage — Document 85

The manifest count has been recomputed from the current runtime projection: 47 table definitions and 771 declared headers. Draft semantic profiles now account for all 47 tables/771 headers across Documents 54 and 79–84. This is inventory/profile coverage, not semantic completion: per-field writer/reader/caller mapping, UI/API/report/export/import usage, security classification, null/default/precision/timezone rules, compatibility adapters and tests remain incomplete. No field is Approved or Ready for TEST contract. The next WP-01 task is a complete table-by-table writer/reader/caller matrix before canonical JSON source drafting.


## WP-01 identity/security caller matrix — Document 86

First-pass source/caller matrix completed for Users, Auth_Credentials, Auth_Sessions, Role_Permissions, Project_Assignments, Audit_Logs and System_Settings across Security.gs, Code.gs, Database.gs, Governance.gs, bootstrap/setup files and both HTML templates.

### New finding
- **PMS-SEC-008 — High:** owner-approved Assigned_Role semantics are not used by the current authorization resolver. Security.gs derives permissions from Users.Role_Name/Role_ID and checks Project_Assignments only for membership. Code.gs/Database.gs write Assigned_Role and Project_Role together from the global user role. A Project-scoped authorization resolver using Assigned_Role and existing role ceilings is required; no implementation is authorized yet.

### Existing findings reaffirmed
- PMS-SEC-003 User_ID/email OR matching; PMS-DATA-021 Project_Role overwrite; PMS-SEC-005/006/007 auth schema/session/permission uniqueness; PMS-AUDIT-002/003; PMS-SETTINGS-001. P0-D-03 remains owner-resolved by Document 72; PMS-SEC-008 records the implementation mismatch separately.

Next caller-matrix work: Project and five-level execution hierarchy, including both HTML templates, progress, Quality, EVM, schedule, archive/restore, reports and exports. No source or data changed.


## WP-01 Project and execution hierarchy caller matrix — Document 87

First-pass writer/reader/UI caller matrix completed for Project, Module, Activity, Task and Sub-Task across Code.gs, Database.gs, ExecutionHierarchyProgress.gs, Governance.gs, EVM.gs, ChangeSet.gs, Security.gs, index.html and Presentation.html. It maps save/archive/restore/delete, progress, Quality, EVM, schedule/CPM, baseline, Project Controls, reports and CSV exports. Existing H-DEC-11/H-DEC-12 gaps and PMS-REL-006, PMS-REL-004/005, PMS-SCH-001, PMS-NAME-001/002, PMS-DB-002/003, PMS-DATA-017/020/021 and PMS-SEC-008 are reaffirmed; no duplicate finding added. Exact per-field caller census, bulk/import/migration/restore and report dependencies remain incomplete. No source/data changed.


## WP-01 Schedule/Governance/Change Set caller matrix — Document 88

First-pass caller matrix completed for Schedule_Dependencies, Project_Baselines, Project_Calendars, Project_Calendar_Assignments, Change_Requests, Change_Approvals, Unified_Actions, general Approvals and Change_Set_Journal. It maps calendar normalization/versioning/assignment, dependency/Gantt/baseline paths, Change Request approval stages, Change Set prepare/apply/commit/rollback/reconciliation, and UI/API entry points. PMS-GOV-001, PMS-REL-003, PMS-SEC-008, PMS-SCH-001 and PMS-LEDGER-001 remain open; no new finding added. Per-field report/export/import/backup/restore and trigger caller census remains incomplete. No source/data changed.


## WP-01 Quality / Progress / EVM caller matrix — Document 89

First-pass caller matrix completed for Progress_Updates, Quality_Inspections, Quality_NCR, Quality_Actions, Quality_Acceptance and all five EVM tables. It maps save/review/verify/approve/calculate/read functions, index.html and Presentation.html callers, API allowlist/request/response schemas and source-ledger/report consumers. H-DEC-11/H-DEC-12 gaps, PMS-REL-004/005/006, PMS-QUAL-001, PMS-DATA-012/013, PMS-EVM-001/002 and PMS-API-002 remain open; no new finding added. Document evidence, report/export and import/backup/restore caller maps remain incomplete. No source/data changed.


## WP-01 Project Controls / Reporting / PMO caller matrix — Document 90

First-pass caller matrix completed for the shared Project Controls registry (Milestones, Deliverables, Permits, Risks, Issues, Repository_Links), Weekly Reports, Meetings, Document Register, Procurement, Financial Monitoring, PMO Snapshots, Escalations, Client Presentations, CSV/report export, backup and import. Existing findings PMS-SEC-001/002, PMS-ESC-001, PMS-REPORT-001, PMS-DATA-001/002/010, PMS-OPS-001, PMS-WKR-001 and PMS-DOC-002 are reaffirmed; no new finding added. Exact per-field generic registry config, all report/export/import/backup/restore callers, triggers and Script Properties inventory remain incomplete. No source/data changed.


## WP-01 Workload / technical ledgers / configuration caller matrix — Document 91

First-pass matrix completed for Team_Workload, API_Request_Ledger, Change_Set_Journal, System_Settings, Script Properties, setup/bootstrap/migration/reset/import/backup, and PMO digest triggers. It maps workload read/write/delete, idempotency reservation/replay/indeterminate/expiry, Change Set journal/reconciliation, configuration exposure and maintenance entrypoints. Existing PMS-LEDGER-001, PMS-SETTINGS-001, PMS-SETUP-001/002/003, PMS-SEC-004, PMS-DATA-001/002/009/010, PMS-OPS-001 and PMS-API-002 remain open; no new finding added. Live Script Properties/triggers and TEST/production identities remain NOT VERIFIED. No source/data changed.


## WP-01 first-pass caller matrix reconciliation — Document 92

Documents 86–91 now map principal writer/reader/API/UI callers across all 47 manifest tables, complementing field profiles in Documents 54 and 79–84. Document 92 reconciles exact table/field counts and clarifies that exhaustive per-field source-line mapping, indirect callers, API response schemas, permissions, sensitivity/retention, compatibility and offline test contracts remain incomplete. The canonical JSON source is not ready to be drafted. Continue WP-01 with exhaustive dependency mapping and semantic completion. No source/data changed.


## WP-01 identity/security exact source-location mapping — Document 93

Document 93 adds first-pass source line ranges for Users, Auth_Credentials, Auth_Sessions, Role_Permissions, Project_Assignments, Audit_Logs and System_Settings across Security.gs, Code.gs, Database.gs, Governance.gs, bootstrap and both HTML templates. It explicitly maps the owner-approved Assigned_Role versus current global-role authorization divergence (PMS-SEC-008), User_ID/email matching (PMS-SEC-003), role-field synchronization (PMS-DATA-021) and Script Properties. Line ranges must be refreshed before implementation. Indirect callers, all endpoint permission consumers, audit payload sensitivity and complete property inventory remain open. No source/data changed.


## PMS-SEC-008 recommended resolution — Document 94

Recommended two-level authorization: the global Users role is the maximum permission ceiling; each Project's Project_Assignments.Assigned_Role supplies the Project-specific role grant; effective Project permissions are the intersection of both role policies. Project_Role remains descriptive only. Preserve trusted global Administrator authority as a separate audited override. Require unique active assignment resolution by immutable User_ID, fail closed for missing/unknown/ambiguous roles, remove global-role synchronization into both assignment fields, and migrate legacy assignments only through read-only inventory and approved TEST mapping. Document 94 records design and acceptance tests. No source/data change; recommendation is pending owner review. Endpoint/page census and PMS-SEC-003/PMS-SEC-007 remediation remain prerequisites.


## P0-D-04 — Administrator-managed Project permission matrix (owner-approved)

The owner approved the revised authorization architecture in Document 95:
- Only trusted Administrator has a Global Role.
- Ordinary users receive explicit, individually configurable module/action permissions for each Project assignment.
- The Administrator can toggle View/Create/Edit/Delete/Approve/Import/Export independently where applicable.
- Project_Role is descriptive only. Legacy Assigned_Role, Users.Role_Name and Role_Permissions do not grant ordinary-user access in the target state.
- Missing/ambiguous grants deny access. Global administration/audit/platform settings remain Administrator-only; portfolio, composite, Project-less and public/share-token endpoints require separate scope classification.

The earlier role-intersection recommendation in Document 94 is superseded. Static source review shows the current runtime remains role-driven; no application code or data has changed. Document 95 records the target table design, caller-remediation requirements, audit model, acceptance tests and gates.

**Next:** Complete the exhaustive permission endpoint/page/caller census, resolve PMS-SEC-003 and PMS-SEC-007, finish module/action and page mappings, specify the new table in the canonical dictionary, and verify TEST isolation/backup/restore. Source changes require separate implementation approval. No TEST writes or production changes are authorized.


## Authorization caller census — Document 96

Document 96 completes a first static pass across Security.gs, Code.gs, Governance.gs, EVM.gs, ChangeSet.gs, index.html, Presentation.html and ClientDeck.html. It confirms the current runtime remains role-derived and identifies direct permission-map readers, page-map readers, custom role gates, Project-less/portfolio/composite endpoints and public share-token boundaries. The new owner-approved target in Document 95 requires a Project-specific permission context and centralized backend enforcement; both HTML templates must be considered.

This is not an exhaustive endpoint call graph. Dynamic module/action dispatch, API allowlist/schema exposure, all trigger/menu/editor functions, report/export/import/backup/restore paths, page-to-module mappings and exact per-endpoint table filters remain to be mapped. Continue the endpoint-level census before any source change. PMS-SEC-003, PMS-SEC-007, PMS-DATA-021 and PMS-AUDIT-002 remain prerequisites. No source or data changed.


## Holistic roadmap reconciliation — Document 97

Document 97 rechecks the overall modernization objective, all workstreams, owner decisions, open findings, dependencies and safety gates after P0-D-04. The project remains in static audit/design: the authorization target is approved but not implemented; the exhaustive caller census, canonical field contracts, identity/duplicate diagnostics and TEST isolation remain prerequisites. The hierarchy, schedule/CPM, progress/Quality, EVM/Governance, frontend, data-safety, deployment and cleanup workstreams remain active and must not be lost while authorization is addressed.

The latest branch comparison is recorded in Document 97. All review-branch changes remain confined to docs/audit; main and application source remain unchanged. The immediate next task is the exhaustive endpoint-level authorization census. No source/data mutation or deployment is authorized.


## API dispatcher and contract census — Document 98

Document 98 verifies the central `PMS_API_ALLOWLIST_`, request/response schema maps, dispatch authentication checks and frontend RPC proxies. The private allowlist contains 107 endpoint names; all 107 have request schema entries (with password login and logout as two additional explicit dispatcher request-schema exceptions). The response schema map contains 100 entries, including the separate public client-deck token endpoint; eight private allowlisted endpoints remain without response schemas, confirming PMS-API-002. Both dashboard templates route their scanned API calls through `apiDispatchV2` and the scanned names are covered by the allowlist or explicit dispatcher exceptions.

This does not mean centralized Project authorization is complete: endpoints still contain role-derived permission maps, custom role gates and direct data access. Continue the endpoint-by-endpoint scope/data-flow register. Preserve the distinct PMS-API-003 failure-envelope/idempotency issue. No source changes or runtime tests occurred.


## Private API endpoint classification — Document 99

Document 99 matches all 107 private API allowlist names to function definitions and traces major authorization helpers across Code.gs, Governance.gs, EVM.gs, ChangeSet.gs, Database.gs and Security.gs. It records the key target rules: Project creation is trusted Administrator-only because no Project assignment exists yet; portfolio/summary access is derived from each Project's assignment and module grants; composite endpoint sections are authorized independently; browser session/bootstrap context is minimized; global administration and database transfer remain Administrator-only. It also maps helper-delegated EVM, WBS, calendar, Change Set and database-transfer authorization.

The census is still first-pass: exact endpoint table readers/writers and Project filters, dynamic permission registry paths, and trigger/menu/editor/public route callers remain open. Document 95 now includes these additional target rules. No application source or data changed.


## Legacy role/module/page vocabulary — Document 100

Document 100 inventories the exact 27 runtime module keys, seven generic action keys, seven legacy role values and 25 page-access keys. It confirms that page keys and module keys are not one-to-one, so the new Administrator permission UI requires a canonical page-to-module/action map. It also specifies the migration treatment for role-derived permission/page maps and warns not to run the legacy Role_Permissions seed/bootstrap functions as part of the new permission migration.

The next technical task is to complete the endpoint-specific module/action applicability and page mapping from source callers, then reconcile the canonical dictionary. No source/data changed.


## Dashboard page and tab authorization map — Document 101

Document 101 compares both dashboard templates. index.html contains 21 page-tab label/key entries; Presentation.html contains 16 and omits five Change Management/Action Register/Meetings/Document Control/Quality Management mappings. Both use a global role-derived `APP_STATE.ctx.pageAccess` map for navigation and selected Project tabs. The target requires a Project-specific permission summary, clearing stale context on Project switch, and independently authorizing composite page sections. Confirm template purpose and deployment use before aligning or removing anything.


## Workspace tab-to-API and UI action map — Document 102

Document 102 maps principal Project workspace tabs to their API loaders, mutation endpoints and current UI permission sources. It identifies legacy global role/page permission usage, endpoint-returned permission objects and fixed-role UI helpers. It also defines independent section authorization for Project Overview, Governance/Quality and Procurement/Financial composite responses, plus exact export action visibility. Continue full form/button/endpoint mapping before implementation.
