# 78 — Prioritized Implementation Program, Dependencies and Release Gates

**Branch:** audit/repository-review  
**Authority:** Delegated technical/project-management decision authority (Document 68)  
**Status:** Planning baseline only; no application implementation or environment mutation authorized.

## 1. Executive direction

The repository has now had static review workstreams documented through Document 77. The correct next move is a controlled implementation program, not ad hoc source edits.

The canonical hierarchy remains:

**Project → Module → Activity → Task → Sub-Task**

The selected schema architecture remains one authoritative version-controlled JSON dictionary plus a deterministic generated Apps Script runtime projection (Document 69). Current physical spreadsheet tabs and IDs remain unchanged until a separately approved, reversible migration.

The program is ordered by dependency and risk: secure the environment and contracts first, correct high-risk authorization/workflow gaps, complete hierarchy behavior, then modernize UI, reports and cleanup.

## 2. Program rules

1. **Zero-cost:** Node built-ins, Apps Script and existing Google Sheets/Drive features only. No paid APIs, subscriptions, trials, external billable AI, paid dependencies or paid CI.
2. **Production remains protected:** no production data/schema/config mutation, deployment or merge without explicit approval.
3. **TEST before mutation:** no runtime write test until a separate TEST Apps Script project and TEST spreadsheet are verified by Script ID and spreadsheet ID, with TEST-only environment guards.
4. **One schema authority:** JSON is authoritative; generated Apps Script is reproducible and not manually edited.
5. **Preserve compatibility:** retain current IDs, legacy tabs/fields/API wrappers and behavior until a table-specific adapter and caller map prove safe cutover.
6. **No destructive cleanup by assumption:** verify direct/indirect callers, triggers, menus, templates, integrations and reports before retiring code/assets.
7. **Test every bounded change:** include positive, negative, cross-Project, authorization, rollback and legacy regression cases.
8. **Separate approvals:** owner approval for source changes is not permission for live TEST data/schema mutation; each gate is explicit.
9. **No automatic production deployment:** release remains manual, separately reviewed and explicitly approved.
10. **Holistic review:** reconcile findings, decisions, dependencies, tests and roadmap at each work-package gate.

## 3. Work-package sequence

### WP-00 — Establish implementation governance and baseline
**Priority:** P0 / prerequisite

- Keep main as production baseline; review branch remains documentation-only.
- Verify default branch, branch protection/rulesets, collaborator permissions and whether develop exists. Do not change settings or create/merge branches without required authorization.
- Establish a work-package tracker mapping each finding to source location, owner, dependency, test, release gate and rollback plan.
- Reconcile historic decision references so current H-DEC-11/H-DEC-12 meanings are unambiguous; preserve old documents as historical evidence.
- Classify findings as confirmed source gap, runtime-unverified risk, policy decision or informational observation.

**Exit criteria:** approved implementation backlog with no duplicate findings, clear severity/priority, dependencies and explicit approval gates.

### WP-01 — Complete the canonical field-level dictionary
**Priority:** P0 / blocks schema generation and migration

Use Documents 30 and 43 as work registers. The current inventory is 47 tables and 771 declared headers; this is not yet a complete field contract.

For every field, finish:
- Entity/table owner and business definition.
- Current physical key and canonical target key, or explicit retain decision.
- Semantic type and API wire type.
- Required, optional, nullable, omitted, blank, zero, false and default behavior.
- Numeric range, integer/decimal precision, unit, weight, quantity, duration, lag, currency and rounding.
- Date-only versus timestamp and timezone.
- Enum/state-machine vocabulary and legacy aliases.
- Primary/foreign/polymorphic relationship, expected entity, Project scope and full ancestry.
- Writers, readers, UI controls, APIs, reports, exports, formulas, triggers and integrations.
- Permission, confidentiality and audit classification.
- Compatibility adapter, migration rule and acceptance-test identifiers.

Order of completion:
1. Users, credentials, sessions, Role_Permissions, Project_Assignments, Audit_Logs, System_Settings.
2. Projects, Modules, Activities, Tasks, Sub-Tasks and all hierarchy dependencies.
3. Schedule dependencies, calendars, schedule baselines and Change Requests.
4. Quality Inspection, NCR, Quality Actions, Quality Acceptance and EVM.
5. Governance, approvals, documents, meetings and Unified Actions.
6. Progress Logs, workload, weekly reports, procurement and finance.
7. PMO snapshots, escalations, presentations, repositories, reports and exports.
8. API Request Ledger, Change Set Journal, maintenance and import/export controls.

Unresolved business values remain explicitly unresolved; do not guess enum values, progress formulas, currency scale, date policy or retention rules.

**Exit criteria:** every manifest header has a complete definition or a named unresolved decision with owner, rationale and downstream impact. A header inventory alone is not completion.

### WP-02 — Implement canonical JSON source and deterministic generator
**Priority:** P0 / depends on WP-01

Technical architecture selected in Document 69:
- One versioned JSON file is authoritative.
- A deterministic generator emits the Apps Script runtime projection.
- Node built-in modules only: node:fs, node:path, node:crypto, node:test and node:assert/strict.
- No npm packages, network, paid CI or Google API calls.
- Generated output carries source version/hash and generator version.

Required checks:
- JSON validity and required schema version.
- Unique table keys, physical sheet names and ordered headers.
- Field-to-header coverage.
- Valid relationship targets and explicitly unresolved references.
- Table-scoped legacy aliases and hierarchy mapping.
- Deterministic generation and byte-for-byte parity.
- No generator/test path can call Apps Script, Sheets, Drive, Script Properties or deployment operations.

**Exit criteria:** clean local generation, repeatable parity and negative fixtures; JSON source and generated artifact reviewed before application integration.

### WP-03 — Verify isolated TEST environment and restore capability
**Priority:** P0 / prerequisite for all runtime mutation

User-guided verification tasks:
- Identify the dedicated TEST Apps Script project and its Script ID.
- Identify the dedicated TEST spreadsheet and its spreadsheet ID.
- Confirm TEST script is bound/configured to the TEST spreadsheet only.
- Confirm TEST Script Properties, OAuth scopes, deployment access, test users and trigger state are separate from production.
- Establish an explicit PMS_ENVIRONMENT=TEST marker, expected TEST Script ID and expected TEST spreadsheet ID, plus an independently maintained production deny-list.
- Ensure reset/import/schema/security migration/initializer entry points fail closed unless every TEST identity check passes.
- Create a disposable TEST backup, restore it into a separate copy and reconcile tab/row/formula counts.

Do not copy production secrets, bearer tokens, personal data or live Script Properties into TEST. Do not run reset/import/restore until the target and consequences are reviewed.

**Exit criteria:** evidence of separate IDs and configuration, negative tests proving production/unknown targets are rejected before any write, and a successful restore drill on disposable data.

### WP-04 — Build dependency-free offline tests and read-only diagnostics
**Priority:** P0 / depends on WP-01 and WP-02

Test layers:
- Schema/source parity and duplicate/missing keys.
- Table-scoped legacy ID/FK mapping.
- Project/Module/Activity/Task/Sub-Task ancestry and cross-Project references.
- API request/response contract parity.
- Strict semantic parsers and enum contracts.
- Approval and role separation.
- Progress/CPM calculation fixtures.
- Import/export serialization and formula-injection fixtures.
- Change Set fingerprint, stale revision, rollback and replay fixtures.
- Security negative cases.

Separate pure logic tests from Apps Script adapters. Mock only documented boundaries; do not create a fake Apps Script runtime that can accidentally execute write paths. Read-only diagnostics must not invoke fresh initialization, import, reset, migration or deployment.

**Exit criteria:** deterministic local test command, documented fixtures and no external dependency/network requirement.

### WP-05 — P0 security, identity and governance controls
**Priority:** P0 / before broad workflow rollout

Sequence:
1. PMS-SEC-003: one authoritative User_ID matching policy; populated User_ID authoritative, email fallback only when blank and uniquely resolved; conflict fails closed.
2. PMS-GOV-001: prevent Change Request requester from being assigned as a required approval-stage approver and recheck at decision time.
3. PMS-QUAL-001: prevent Quality Action owner and NCR raiser from self-verifying; default policy is independent verifier, with no silent Administrator bypass.
4. PMS-SEC-001: restrict portfolio snapshots to global viewers; blank Project_ID rows fail closed unless explicitly reconciled.
5. PMS-SEC-002: define and enforce client presentation share-token disclosure and bearer-link permissions.
6. PMS-SEC-004 / PMS-SETUP-002 / PMS-SETUP-003: guard editor-only maintenance/bootstrap functions with independent TEST script/database identity checks.
7. PMS-SEC-005/006/007 and PMS-AUDIT-002/003: auth-table creation policy, unique session identity, duplicate permission rows, stable actor/assignment audit and redaction/size rules.

Preserve role ceilings, hashed credentials/session tokens, session revocation, project assignment checks, locks, audit/read-back, rollback and last-Administrator safeguards.

**Exit criteria:** permission matrix, self-approval negative tests, cross-Project tests, identity conflict tests and maintenance-entrypoint tests pass in offline and isolated TEST environments.

### WP-06 — Five-level execution workflow and canonical compatibility
**Priority:** P0 / depends on WP-01 through WP-05

Implement design before data migration:
- Canonical API/entity names for Project, Module, Activity, Task, Sub-Task.
- Explicit legacy wrappers and table-aware mapping for Main_WBS_ID, Sub_Activity_ID, Task_ID, WBS references and old record-type tokens.
- H-DEC-11 versioned Team Member progress contract at lowest applicable execution node; preserve legacy Activity logs, approval separation and no-double-counting roll-up.
- H-DEC-12 direct Inspection/NCR node references with full ancestry and linked-record parity.
- PMS-REL-005 Quality Acceptance WBS/Module ancestry parity.
- PMS-DATA-021 independent Assigned_Role and Project_Role semantics; inventory before any data repair.
- Preserve assignment identity, Quality/EVM references, dependencies, baselines, exports and historical records.

**Exit criteria:** API/UI caller inventory, table-by-table migration mapping, fixtures for every hierarchy depth, legacy Activity compatibility and TEST read/write/rollback tests.

### WP-07 — Schedule/CPM and baseline integrity
**Priority:** P1 / depends on WP-06

- Resolve PMS-SCH-001 with a two-layer model: executable-leaf CPM graph and summary hierarchy roll-up.
- Activity with active Tasks is a summary; Task with active Sub-Tasks is a summary; the lowest applicable node is executable.
- Define child overlap, summary start/finish/duration, dependency-to-summary behavior and legacy Activity dependency adapters.
- Resolve Project/calendar timezone, schedule anchor date and archived hierarchy baseline snapshot policy.
- Keep schedule baseline and EVM cost baseline revision families independent and linked through Change Requests.

**Exit criteria:** CPM fixtures across mixed-depth hierarchies, dependency types, calendar rules, Gantt, baseline comparison, report/export and EVM references all reconcile.

### WP-08 — Data-contract validation and operational parity
**Priority:** P1

- Strict parsers for numeric, Boolean, date, timestamp, currency, quantity, percentage, duration and sequence fields.
- Entity-specific status enums and separate workflow state machines.
- Complete API response schema coverage (PMS-API-002).
- Duplicate header/ID detection and read-only diagnostic separation (PMS-LEDGER-001, PMS-DB-001/003).
- TEST-only reset/import guards (PMS-DATA-001/002).
- Semantic import preview/validation, stable export fields/schema versions and cross-module report field mapping (PMS-REPORT-001).
- PMO trigger strict config, scheduled dispatch audit, escalation enums and snapshot authorization (PMS-DATA-010, PMS-OPS-001, PMS-ESC-001, PMS-SEC-001).

**Exit criteria:** field-contract test matrix and full import/export/report/trigger/PMO regression suite pass in TEST.

### WP-09 — UI/UX modernization, performance and cleanup
**Priority:** P2 / after backend contracts stabilize

- Modernize navigation, tabs, forms, tables, filters, responsive layout, accessibility and error/loading states around canonical names.
- Keep display labels separate from stored keys.
- Preserve all current business functionality and role-dependent behavior.
- Review HTML injection sinks and safe rendering; do not assume all innerHTML is unsafe or safe without source/sink analysis.
- Pin free frontend library versions or replace with locally controlled free assets after compatibility/size review.
- Reduce duplicated frontend/server helpers through incremental extraction.
- Delete/retire assets only after complete direct/indirect caller, template, menu, trigger, published-link and integration checks.

**Exit criteria:** role-based UI regression, responsive/accessibility checks, security review, performance baseline and confirmed unused dependency inventory.

### WP-10 — Release and production authorization
**Priority:** final gate

- Review feature branch diff and all automated/offline/TEST results.
- Confirm migration backup and tested restore point.
- Review compatibility adapters, data reconciliation report and unresolved exceptions.
- Prepare manual deployment instructions and production rollback plan.
- Require explicit user approval for merge, production schema/data/config change and deployment.
- Verify production deployment/version and smoke checks only after approval.
- No automatic production deployment or implicit release.

**Exit criteria:** separately approved release checklist; no unresolved P0 defect; documented rollback and production verification.

## 4. Owner decisions and approval gates

### Already approved
- H-DEC-11: lowest applicable execution node for Team Member progress with controlled roll-up and Activity history compatibility.
- H-DEC-12: direct Activity/Task/Sub-Task Quality Inspection and NCR references with full ancestry and linked-record parity.
- P0-D-03: Assigned_Role is application access; Project_Role is Project function.
- Canonical schema authority architecture: JSON source plus generated runtime projection, selected under delegated technical authority.

### Still requires owner/business policy decision
Escalate only when the relevant work package is ready and the consequence is explained:
- Quality self-verification exceptions: recommended default is prohibited; decide whether any formal Administrator exception is allowed.
- Progress aggregation method/weights/quantity unit and rounding where the approved Project Progress_Method does not fully define behavior.
- Project/calendar timezone and effective-date policy.
- Archived hierarchy inclusion in schedule baseline and summary-node dependency behavior.
- Currency support and rounding only if multiple currency/precision policy cannot be inferred from current approved contract.
- Retention, import/start-fresh behavior, rejected document correction/resubmission and weekly reporting period semantics.
- Any material change to business workflow, role policy, financial approval, legal retention or client-sharing policy.

### Explicit approval always required
- Paid service, paid API, trial, subscription, external billable AI or unexpected charge.
- Production deployment, merge/release, live spreadsheet/data/schema/config mutation.
- Destructive/irreversible operation, reset, import, migration, Script Properties change or security/bootstrap operation that writes.
- Branch protection/ruleset or repository permission changes.

## 5. Immediate next actions

1. Complete WP-01 field-level dictionary, starting with identity/security and Project/five-level hierarchy; use Documents 30 and 43 as source work registers.
2. For each table, capture every writer/reader/API/UI/report/export/trigger dependency and mark unresolved fields explicitly.
3. Do not start source implementation or runtime migration during dictionary completion.
4. Once dictionary coverage is sufficient, prepare the JSON source structure and generator as a separate reviewable feature proposal.
5. When WP-03 is ready, guide the user through TEST Script ID and spreadsheet ID verification step by step; do not ask them to share secrets.

## 6. Current project state and safety

- Branch: audit/repository-review; documentation-only review branch.
- main unchanged; no source application files changed.
- Documents 00–78 are the audit/documentation sequence; findings register and roadmap are maintained separately.
- The static review is not a runtime or live-data audit.
- Separate TEST Apps Script project/spreadsheet, Script Properties and deployment isolation remain NOT VERIFIED.
- No app code, live spreadsheet, production data, triggers, Script Properties, deployments or paid services were changed or invoked.

**Program decision:** proceed with WP-01 (field-level canonical dictionary completion) as the next work package. No user action is required until a specific TEST-environment verification step is prepared.
