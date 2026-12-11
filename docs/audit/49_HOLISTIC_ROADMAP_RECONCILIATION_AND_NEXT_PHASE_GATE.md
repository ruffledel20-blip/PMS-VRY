# 49 — Holistic Roadmap Reconciliation and Next-Phase Gate

**Review branch:** `audit/repository-review`  
**Review type:** Roadmap reconciliation after P0 identity, maintenance, hierarchy, and schema-contract reviews  
**Application/database changes:** None  
**Status:** Planning checkpoint; no implementation or deployment approval.

## 1. Original objective retained

Modernize PMS-VRY into a secure, maintainable, reliable, and user-friendly project management application while preserving existing workflows, business rules, records, permissions, auditability, and rollback behavior. The project must remain zero-cost. The owner is a programming beginner and must receive exact, explained, step-by-step instructions whenever personal action is required.

Canonical business vocabulary remains:

**Project → Module → Activity → Task → Sub-Task**

The canonical vocabulary applies across database tables/headers/IDs, Apps Script code, API contracts, UI, reports, statuses, types, tests, exports, and documentation. Legacy aliases remain table-aware until migration is approved and verified.

## 2. Current evidence-based state

### Completed as repository review artifacts

- Static inventory of the repository, API surface, database manifest, UI/API caller relationships, permissions, hierarchy, EVM, quality, governance, export/import, and maintenance entry points.
- 47 existing audit documents through document 47; document 48 adds manifest reconciliation and a P0 hierarchy field-contract profile; this document is checkpoint 49.
- Canonical manifest coverage: 47 tables and 771 declared headers.
- Central `DB_CONFIG.TABS` registry: 44 entries. Three phase-specific tables (`PMO_Snapshots`, `Client_Presentations`, `Escalations`) have dedicated handling and must remain explicitly accounted for.
- The runtime manifest references a JSON source file absent from its declared path in the reviewed branch.
- Runtime manifest currently marks fresh-initialization authority false and hierarchy storage alignment pending.
- Current storage-to-canonical hierarchy map documented; legacy identity collisions and cross-module references identified.
- P0 hierarchy field families and proposed validation contracts profiled in document 48; business decisions remain open for weights, progress scale, duration units, quantities, currencies, blanks, and some statuses.
- Read-only repository diagnostics and static tests are specified; they have not been implemented or run as a passing suite.

### Findings still open

The findings register remains authoritative for individual findings and evidence. Key P0/P1 examples include:

- Read-only schema audit coupled to fresh-initialization authorization (PMS-DB-001).
- Current hierarchy storage not aligned to canonical target (PMS-DB-002).
- Incomplete duplicate/blank hierarchy ID and Project-FK diagnostics (PMS-DB-003).
- Fresh database reset/import not independently restricted to TEST (PMS-DATA-001/002).
- Setup/migration entry-point and Script Properties safety concerns (PMS-SETUP-001/002/003; PMS-SEC-004 is deployment-reachability-dependent and unverified).
- Project assignment identity matching and audit detail concerns (PMS-SEC-003; PMS-AUDIT-002, static findings requiring live/TEST validation).
- Canonical manifest source gap (PMS-DOC-001).
- Legacy entity naming/API tokens (PMS-NAME-001/002).
- Field semantic, numeric coercion, date, status, and cross-module contract gaps documented in the register.

Do not interpret a static finding as a reproduced production incident. No Apps Script runtime, live spreadsheet, Script Properties, Google account triggers, deployed web app, or production data has been tested in this review.

## 3. Roadmap reconciliation

| Workstream | Status | Exit criteria / next action |
|---|---|---|
| Repository and architecture audit | Substantially inventoried; static only | Resolve remaining indirect callers and runtime-only unknowns in isolated TEST. |
| Canonical schema authority | Open / P0 | Choose one checked-in versioned source; generate or verify runtime projection; include all 47 tables and three phase-specific tables. |
| P0 identity/security/assignment contracts | Partially profiled | Complete per-field semantics, owner decisions, negative tests, and TEST verification. |
| P0 Project/execution hierarchy contracts | Profiled in draft | Confirm field decisions; build static schema/ID/parent checks; later validate with TEST fixtures. |
| Read-only diagnostics | Design required | Separate diagnostics from fresh-init authorization; report every defect without mutation. |
| TEST environment | Not verified | Identify separate Apps Script project and spreadsheet; verify IDs, access, Script Properties, deployment model, and production deny-list. |
| Free static automation | Specified, not implemented | Build dependency-free repository checks; run locally/CI only after reviewing cost and permissions. |
| TEST migration and regression | Not started | Dry run, verified backup/restore, staging, row/reference reconciliation, workflow regression, explicit approval. |
| Backend refactor/API canonicalization | Not started | Preserve legacy wrappers; small changes after contract and tests. |
| UI/UX modernization | Not started | Confirm authoritative templates; modernize workflow by workflow after backend contracts. |
| Cleanup/dependency modernization | Not started | Prove direct and indirect dependencies; remove only verified-unused items. |
| Production release | Not authorized | Separate release review, rollback, cost/quota check, and explicit user approval. |

## 4. Dependency-correct next sequence

1. **Finish schema authority design.** Decide the single canonical artifact format and its relationship to `DatabaseSchemaManifest.gs`. Account for the 44 central registry tables plus the three phase-specific tables without silently omitting either set.
2. **Complete P0 field dictionary.** Finish Project, Module, Activity, Task, and Sub-Task semantics, then identity/security/assignment and audit fields. Record owner decisions rather than guessing.
3. **Define offline static test suite.** Use only built-in tooling initially; no paid services, third-party dependencies, credentials, or live spreadsheet access. Tests compare schema sources, detect duplicate/missing IDs in fixtures, validate parent relationships, and check API contract references.
4. **Implement read-only diagnostics only after test design.** Diagnostics must never call initialization, reset, import, migration, or deployment paths.
5. **Verify isolated TEST environment.** User action will be guided step by step. No production IDs, secrets, data, or Script Properties should be copied into TEST.
6. **Run TEST backup/restore and data diagnostics.** No migration until backup restoration is proven and dry-run output is reviewed.
7. **Obtain explicit approval for a bounded TEST migration.** Preserve original tables, IDs, legacy fields, and compatibility adapters until reconciliation and regression pass.
8. **Modernize backend/API and UI incrementally.** Use the canonical contracts and test suite; do not combine large unrelated refactors.
9. **Cleanup and release.** Remove only proven-unused code/assets; separately review free quotas/dependencies and require explicit production deployment approval.

## 5. Free automated-check design

Initial repository checks should use a locally available Node.js runtime with Node built-in modules only (or an equivalent built-in Python standard-library checker if the owner environment requires it). Do not add a package manager dependency just to validate JSON and source inventories.

The first test suite should be deterministic and offline:
- canonical JSON parses and required version/fields exist;
- runtime manifest parity with canonical JSON;
- no duplicate table keys, sheet names, or per-table headers;
- all DB_CONFIG tables accounted for and all phase-specific exceptions documented;
- hierarchy identity mapping and aliases are table-scoped;
- required primary IDs and foreign keys are declared;
- API endpoint schemas and canonical/legacy adapters are accounted for;
- negative fixtures cover blank/duplicate IDs, missing Project, wrong parent type, cross-project ancestry, archived parent, dependency cycle, and unsafe reparent;
- test code does not import or invoke Apps Script write/migration/deployment functions.

Do not enable GitHub Actions or any external CI service until its free-tier limits, account requirements, and repository permissions are checked. A local test run is sufficient for the first proof of concept.

## 6. Holistic risk and scope controls

- Keep `main` unchanged; do not merge or push application code as part of the audit.
- Do not rename tabs or columns, regenerate IDs, repair records, alter Script Properties, run migrations, reset/import databases, or deploy.
- Preserve current role ceilings, project assignment checks, locks, audit records, idempotency, archive/restore guards, parent/ancestry validation, and compensating rollback.
- Preserve both HTML templates and all indirect Apps Script entry points until reachability is proven.
- Do not treat the canonical tab mapping as an already-approved migration.
- Keep billable Gemini generation disabled.
- If new evidence changes a prior finding, update the findings register and linked review documents rather than creating contradictory duplicate findings.

## 7. User action

No action is required for this static review checkpoint. Before any TEST verification, the user will be guided through confirming the separate TEST Apps Script project and spreadsheet, with expected screen results and recovery steps. Production remains untouched and production deployment remains a separate approval.


## 8. Latest holistic reconciliation — Document 53

The latest review has completed the Task/Sub-Task dynamic form inventory in both HTML templates and specified (but not implemented) a dependency-free offline static-test suite. The shared form uses Activity as the Task parent and Task as the Sub-Task parent, preserves legacy field aliases, and repopulates existing values in edit mode. The form submits an empty Sequence value and has no Sequence control; this remains an owner decision rather than an assumed defect.

The immediate roadmap is unchanged in safety order: complete canonical schema authority and P0 field dictionary; record business decisions; implement and locally run the offline static suite; verify isolated TEST Apps Script and spreadsheet; then seek explicit approval for any TEST migration or source changes. No app source, spreadsheet, Script Properties, triggers, deployment, or production configuration has been changed. Static tests have not yet been implemented or run.


## 9. Latest holistic reconciliation — Document 54

The P0 identity/security and technical ledger field profile is now recorded in 54_P0_IDENTITY_SECURITY_AND_TECHNICAL_LEDGER_FIELD_CONTRACT.md. It covers Users, Auth_Credentials, Auth_Sessions, Role_Permissions, Project_Assignments, Audit_Logs, System_Settings, API_Request_Ledger, and Change_Set_Journal. The profile is deliberately partial: it separates observed source behavior from required safety invariants and unresolved business/policy decisions. In particular, it preserves User_ID-authoritative assignment matching, secret-field redaction, role/module uniqueness, and the API/Change Set replay and recovery safeguards.

### Current status after Document 54
- Canonical schema inventory: 47 tables / 771 declared headers; manifest still non-authoritative and source JSON absent.
- P0 identity/security/technical ledger: first field-family contract drafted; exact field-level journal mapping, settings inventory, complete state-transition census, and all caller traces remain open.
- P0 hierarchy: canonical entity/ID/parent mapping documented; deeper per-field reader/writer and validation parity work remains.
- Business decisions: unresolved items remain explicit; no assumptions promoted to approved rules.
- Static tests: specification exists but no runner has been implemented or executed.
- TEST environment: separate Apps Script project and spreadsheet remain unverified.
- Safety: documentation-only commit; no application source, spreadsheet, Script Properties, triggers, deployments, or production settings changed.

### Next sequence
1. Complete exact API_Request_Ledger and Change_Set_Journal field/state contracts from source.
2. Continue P0 Project → Module → Activity → Task → Sub-Task field-by-field profiling, including ID uniqueness, ancestry, statuses, dates, numeric fields, aliases, and UI/API/report readers.
3. Resolve canonical schema authority and missing source JSON before any parity test can assert a source of truth.
4. Complete owner decision register without asking for decisions that can still be answered by source evidence.
5. Implement the dependency-free offline static test suite only after the contracts are sufficiently stable.
6. Verify TEST project/spreadsheet identity before any runtime mutation; obtain explicit approval before any TEST migration or source change.

No user action is required now. Continue read-only review on audit/repository-review; keep main and production untouched.


## 10. Latest holistic reconciliation — Document 55

Document 55 adds the P0 core hierarchy field contract and owner-decision register. It consolidates the current identity/parent map and profiles descriptive fields, assignment references, schedules/dependencies, numeric fields, progress, and entity-specific statuses across Project → Module → Activity → Task → Sub-Task. It records unresolved decisions without inventing policy, especially Sequence semantics, weight normalization, quantity/unit precision, duration basis, progress methods, historical Activity Closed, date-only rules, responsible-person identity, Module nesting, and blank/null semantics.

### Updated state
- P0 identity/security/technical ledger profile: Document 54, partial and draft.
- P0 hierarchy field profile: Document 55, partial and draft.
- Canonical schema authority: unresolved; runtime manifest has 47 tables / 771 headers, is non-authoritative, and references an absent JSON source path.
- Business decisions: explicitly registered; no unresolved item has been treated as approved.
- Static tests: specification only; no runner implemented or run.
- TEST environment: separate Apps Script project and spreadsheet not yet verified.
- Repository scope: documentation-only; no app source, live spreadsheet, Script Properties, triggers, deployments, or production settings changed.

### Next sequence
1. Complete exact API_Request_Ledger and Change_Set_Journal field/state mapping from source.
2. Continue table-by-table source-line mapping for P0 hierarchy writers/readers, reports, exports, import/restore, and both HTML templates.
3. Resolve canonical schema authority and absent JSON source path before building parity tests.
4. Complete remaining owner decisions only when source evidence cannot settle them.
5. Implement and locally run dependency-free static tests after contracts are stable; then verify TEST environment before any runtime mutation.

No user action is required at this stage. Keep all work on audit/repository-review; main and production remain untouched.


## 11. Latest holistic reconciliation — Document 56

Document 56 completes the exact source mapping for the API Request Ledger and Change Set Journal. The API ledger has four observed states (IN_PROGRESS, COMPLETED, RESET_INVALIDATED, INDETERMINATE), 90-day retention, a 40,000-character response cap, and cleanup of at most 20 expired COMPLETED/RESET_INVALIDATED rows per invocation. The Change Set journal has four execution states (Prepared, Committed, Rolled_Back, Rollback_Failed) and two separate Administrator dispositions (CONFIRM_COMMITTED, CONFIRM_ROLLED_BACK). Their lock, fingerprint, retry, and recovery semantics are distinct and must remain distinct.

A new static contract inconsistency candidate PMS-LEDGER-001 is documented: the Change Set schema assertion is presence-based, unlike the API ledger's exact ordered header validation. It is not yet confirmed as a runtime defect. Generic record mapping, schema initialization/migration, backup/import/restore and legacy extension expectations remain to be traced.

### Updated phase status
- P0 identity/security/technical ledger: Documents 54 and 56; detailed mapping drafted, broader settings and identity caller inventory still open.
- P0 core hierarchy: Document 55; detailed source-level writer/reader mapping still open.
- Canonical schema authority: unresolved; runtime manifest remains non-authoritative and references absent JSON source.
- Static tests: specifications exist; runner not implemented and tests not run.
- TEST Apps Script project and spreadsheet: not verified.
- Scope: documentation-only. No app source, spreadsheet, Script Properties, triggers, deployment, or production settings changed.

### Next sequence
1. Trace generic table record mapping and initializer/migration/import/backup/restore behavior for Change_Set_Journal to adjudicate PMS-LEDGER-001.
2. Complete source-line mapping for Project → Module → Activity → Task → Sub-Task save APIs, readers, reports, exports, archive/restore/delete, and both HTML templates.
3. Resolve the canonical schema authority and absent JSON artifact before implementing schema parity tests.
4. Finish remaining owner decisions from source evidence, then implement the dependency-free offline Node test suite.
5. Verify TEST script and spreadsheet identity before any runtime mutation; obtain explicit approval first.

No user action is required now. Keep main and production untouched.


## Latest continuation checkpoint — Document 57

Document 57 traced the additive schema migration and shared record mapper. The Change Set Journal's presence-based schema validation is consistent with preserving legacy column order; exact-order enforcement would risk breaking additive upgrades. The refined PMS-LEDGER-001 concerns duplicate physical headers: the shared reader overwrites duplicate object keys while ID lookup uses the first physical occurrence. This is a source-level validation gap, not evidence of existing live data corruption.

Reset separately preserves the API Request Ledger and invalidates completed replay responses while treating Change Set Journal as an operational table. Import excludes the API ledger but currently includes Change Set Journal with configured tables; the desired transaction-journal import policy remains open. The review remains documentation-only; no source, spreadsheet, Script Properties, triggers, deployment, or production settings changed.


## 12. Latest holistic reconciliation — Document 58

Document 58 completes a first source trace of Project execution save APIs and parent ancestry for Module, Activity, Task, and Sub-Task. It confirms current physical mapping and legacy identifiers, strict immediate-parent rules, same-Project ancestry, archive/reparent protections, dependency ownership, and compensation behavior. It strengthens the existing canonical naming/data-contract findings but does not open a new independent defect. Project save and full UI/report/progress caller census remain open.

### Updated phase status
- Technical ledgers: Documents 54, 56, 57; exact state/field and migration behavior mapped.
- Core hierarchy: Documents 55 and 58; save API and ancestry path mapped for Module through Sub-Task; UI callers, progress engine, reports/exports/import/restore/archive/delete still open.
- PMS-LEDGER-001: duplicate physical header validation gap, source-level only; Change Set presence validation retained as additive legacy compatibility.
- Canonical schema authority: unresolved; manifest remains non-authoritative and references absent JSON source.
- Static tests: specification only; runner not implemented and tests not run.
- TEST Apps Script project and spreadsheet: not verified.
- Scope: documentation-only; no application source, live spreadsheet, Script Properties, triggers, deployments, or production settings changed.

### Next sequence
1. Trace UI callers in index.html and Presentation.html for each save API and dependency API, including edit-mode field population and save ordering.
2. Trace progress engine readers/writers and Project save path.
3. Trace reports, exports, archive/restore/delete, backup/import, and Quality/EVM cross-module references.
4. Resolve canonical schema authority and missing JSON source artifact.
5. Implement the dependency-free offline static test suite after source contracts stabilize; verify TEST identity before runtime actions.

No user action is required now. Keep main and production untouched.


## 13. Latest holistic reconciliation — Document 59

Document 59 completes a first UI caller and progress-engine trace. Both HTML templates use the same load and save APIs and their compared helper functions are identical except for one additional Presentation.html call to onActivityMainWbsChange during Activity edit mode. Task/Sub-Task UI performs a two-call save (record, then dependency), sends Sequence blank, and currently sends Assigned_To_Email but not Assigned_To_User_ID. Partial-success warning is present and must be preserved. The progress engine preserves Reported_* inputs, derives parent progress, supports five methods, and retains the Activity-only fallback when no active Task/Sub-Task rows exist.

### Updated phase status
- Technical ledgers: Documents 54, 56, 57; field/state and migration contracts mapped.
- Hierarchy save APIs/ancestry: Document 58; Module through Sub-Task save/parent trace.
- UI/progress: Document 59; main caller parity and progress-engine trace completed at static level. Full report/export/Gantt quick-update/Progress Log/Quality/EVM reader census remains open.
- Open decisions: Sequence, child assignment identity UI, planned-progress input, accepted-quantity leaf presentation, Activity edit-mode template difference, plus existing field semantics decisions.
- Canonical schema authority: unresolved; manifest remains non-authoritative and references absent JSON source.
- Static tests: specification only; no runner implemented or executed.
- TEST Apps Script project and spreadsheet: not verified.
- Safety: documentation-only; no app source, spreadsheet, Script Properties, triggers, deployment or production settings changed.

### Next sequence
1. Trace Project save API and Project UI fields.
2. Trace hierarchy readers in Gantt quick-update, Progress Log, reports/exports, Quality and EVM.
3. Trace import/backup/restore/archive/delete coverage and canonical manifest authority.
4. Complete owner decision register and then implement the free offline static suite.

No user action is required. Keep main and production untouched.


## 14. Latest holistic reconciliation — Document 60

Document 60 completes the first Project Register UI/server save trace. Both HTML templates create/update through apiCreateProject/apiUpdateProject; Project_Status is server-allowlisted, while Progress_Method, Currency, Project_Health and Priority require additional semantic contracts. Project_Manager is descriptive text and is not the authorization identity; apiCreateProject separately creates a creator Project_Assignment with User_ID/email.

New finding PMS-DATA-019: apiCreateProject writes date-only nowDate into Project.Created_At and Project_Assignments.Assigned_At/Assignment_Date, while other assignment writers/migration use getNowTimestamp_(); Database.gs explicitly treats Assignment_Date as a timestamp. This is a source-level type inconsistency; no live rows were inspected. Do not invent historical times.

### Updated phase status
- Technical ledgers: Documents 54, 56, 57; field/state and migration contracts mapped.
- Execution hierarchy: Documents 55, 58, 59; field contract, save APIs, UI callers and progress engine mapped at static level.
- Project Register: Document 60; UI/server create/update and creator assignment traced.
- PMS-LEDGER-001: duplicate physical header validation gap; source-level, no live corruption observed.
- PMS-DATA-019: Project creation timestamp precision inconsistency; source-level, no live rows inspected.
- Canonical schema authority: unresolved; manifest remains non-authoritative and references absent JSON source.
- Static tests: specification only; no runner implemented or run.
- TEST environment: separate Apps Script project and spreadsheet remain unverified.
- Scope: documentation-only; no application source, spreadsheet, Script Properties, triggers, deployments or production settings changed.

### Next sequence
1. Trace Project-level readers, archive/restore, exports and reports; trace all Project_Assignments writers/readers and audit identity fields.
2. Trace Gantt quick-update, Progress Log, Quality and EVM hierarchy readers.
3. Trace import/backup/restore coverage and canonical schema authority.
4. Complete field contracts and owner decisions, then implement dependency-free offline tests.
5. Verify separate TEST environment and obtain explicit approval before runtime mutation.

No user action is required. Keep main and production untouched.


## 15. Latest holistic reconciliation — Document 61

Document 61 traces Project Register, Portfolio, Overview, WBS/schedule, client deck, reports and CSV export readers. It confirms assignment/global-viewer scoping, privileged archived visibility, Project_ID uniqueness checks, and explicit client-deck Project allowlisting. Project archive sets Is_Archived plus Project_Status Archived; restore recovers the prior status from audit, with a legacy Active fallback. Project_Manager is descriptive, not authorization identity.

**Open owner policy:** Project Register exposes Edit for archived rows to privileged users, while apiUpdateProject does not visibly reject archived records. Decide whether archived Project metadata is editable; no defect is claimed until policy is set.

### Updated phase status
- Project creation and timestamps: Document 60; PMS-DATA-019 recorded for date-only values written to timestamp-semantic fields.
- Project readers/archive/export: Document 61; initial reader and exposure map completed.
- Execution hierarchy: Documents 55, 58, 59; save, UI and progress source trace completed; Gantt/Progress Log/Quality/EVM readers still open.
- Technical ledgers: Documents 54, 56, 57; exact state/migration mapping and PMS-LEDGER-001 duplicate-header gap recorded.
- Canonical schema authority: unresolved; runtime manifest remains non-authoritative and references absent JSON source.
- Static tests: specifications only; no runner implemented or executed.
- TEST environment: separate Apps Script project and spreadsheet not verified.
- Safety: documentation-only; no source, spreadsheet, Script Properties, triggers, deployment or production settings changed.

### Next sequence
1. Trace Gantt quick-update and Progress Log writers/readers for Activity, Task and Sub-Task.
2. Trace Quality/EVM execution-node references and accepted quantity behavior.
3. Complete Project_Assignments lifecycle and audit attribution trace.
4. Trace import/backup/restore behavior for Project and hierarchy tables.
5. Resolve canonical schema authority, then implement free offline static tests.

No user action is required. Keep main and production untouched.


## 16. Latest holistic reconciliation — Document 62

Document 62 traces Gantt quick-update and Daily Progress Log. Gantt quick-update updates Activity only. Progress Logs accept Module/Activity scope only; Team Members may submit/edit their own logs but cannot apply directly. Applying an approved log requires a leaf Activity; active Tasks or direct Sub-Tasks block synchronization. Task/Sub-Task save APIs require privileged WBS roles. Therefore the intended Team Member reporting workflow for child execution records is not represented by the current Progress Log contract.

**Owner decision H-DEC-11:** Should Team Members report directly against Task/Sub-Task execution nodes, or should only privileged managers update child progress? If child reporting is required, define node type/ID, ancestry, assignment identity, evidence and approval behavior before designing an endpoint or schema change.

### Updated phase status
- Technical ledgers: Documents 54, 56, 57; field/state and migration contracts mapped.
- Project lifecycle: Documents 60–61; create/update timestamps, readers, archive and exports traced.
- Execution hierarchy: Documents 55, 58–59; field contracts, save APIs, UI callers and progress engine traced.
- Gantt/Progress Log: Document 62; Activity-only and leaf-only behavior traced; H-DEC-11 open.
- PMS-LEDGER-001: duplicate physical header validation gap; source-level only.
- PMS-DATA-019: Project creation timestamp precision inconsistency; source-level only.
- Canonical schema authority: unresolved; manifest remains non-authoritative and references absent JSON source.
- Static tests: specification only; no runner implemented or executed.
- TEST environment: separate Apps Script project and spreadsheet remain unverified.
- Safety: documentation-only; no source, spreadsheet, Script Properties, triggers, deployment or production settings changed.

### Next sequence
1. Trace Quality and EVM execution-node references and accepted quantity application.
2. Complete Project_Assignments lifecycle and actor attribution review.
3. Trace remaining cross-module readers and import/backup/restore/archive/delete paths.
4. Resolve canonical schema authority and outstanding owner decisions.
5. Implement free offline static tests after contracts stabilize; verify TEST identity before runtime mutation.

No user action is required. Keep main and production untouched.


## 17. Latest holistic reconciliation — Document 63

Document 63 maps Quality and EVM references across Project → Module → Activity → Task → Sub-Task. Quality Acceptance supports Activity/Task/Sub-Task and enforces leaf targets in Accepted Quantity mode; EVM Evidence supports the same execution nodes and revalidates ancestry and accepted-source parity at submission/review. Inspection/NCR remain Activity/Module-scoped, with existing PMS-REL-004 ancestry concerns.

**New PMS-REL-005:** Quality Acceptance independently validates WBS_ID and execution-node ancestry but does not compare the supplied WBS_ID to the node's resolved Module. EVM later requires equality when using the acceptance, creating a source-level inconsistency. No live mismatched record was observed.

**Owner decision H-DEC-12:** Should Inspection/NCR support Task/Sub-Task directly, or remain Activity/Module-level? Keep this separate from existing ancestry validation defects.

### Updated phase status
- Technical ledgers: Documents 54, 56, 57.
- Project lifecycle/readers: Documents 60–61; PMS-DATA-019 recorded.
- Execution hierarchy and UI/progress: Documents 55, 58–62; H-DEC-11 remains open.
- Quality/EVM: Document 63; PMS-REL-004 and new PMS-REL-005 recorded; H-DEC-12 remains open.
- Canonical schema authority: unresolved; manifest remains non-authoritative and references absent JSON source.
- Static tests: specifications only; no runner implemented or run.
- TEST environment: separate Apps Script project and spreadsheet unverified.
- Safety: documentation-only; no source, spreadsheet, Script Properties, triggers, deployment or production settings changed.

### Next sequence
1. Trace Project_Assignments lifecycle, identity resolver and audit attribution.
2. Trace import/backup/restore and archive/delete across hierarchy and Quality/EVM references.
3. Complete canonical schema authority and remaining field decisions.
4. Implement the free offline static tests; verify TEST identity before runtime validation.

No user action is required. Keep main and production untouched.


## 18. Latest holistic reconciliation — Document 64

Document 64 traces Project_Assignments lifecycle, identity resolution, migration/backfill and audit attribution. It confirms lifecycle-history behavior (deactivate rather than delete, explicit reassignment after reactivation, permanent deletion blocked when assignment history exists) and expands PMS-SEC-003: OR-based User_ID/email matching exists in authentication context, project scope, synchronization, profile update and deactivation paths, while Governance uses User_ID-authoritative matching with email fallback only for blank legacy IDs. Conflicting populated identity fields can cause cross-principal attribution or mutation. No live mismatched row was inspected.

PMS-AUDIT-002 remains open because assignment changes are not fully recorded as immutable per-row Assignment_ID before/after events with stable actor User_ID. Project_Role and Assigned_Role meanings remain unresolved. PMS-DATA-019 timestamp inconsistency remains separate.

### Updated phase status
- P0 technical ledgers: Documents 54, 56, 57.
- Project lifecycle/read/export: Documents 60–61; PMS-DATA-019.
- Execution hierarchy/UI/progress: Documents 55, 58–62; H-DEC-11.
- Quality/EVM: Document 63; PMS-REL-004, PMS-REL-005, H-DEC-12.
- Project assignment: Document 64; PMS-SEC-003 expanded, PMS-AUDIT-002 retained.
- Canonical schema authority: unresolved; runtime manifest remains non-authoritative and references absent JSON source.
- Static tests: specification only; no runner implemented or executed.
- TEST environment: separate Apps Script project and spreadsheet unverified.
- Safety: documentation-only; no app source, spreadsheet, Script Properties, triggers, deployment or production settings changed.

### Next sequence
1. Complete cross-module archive/delete, import/backup/restore coverage for hierarchy and assignment records.
2. Finish canonical manifest authority and missing JSON source review.
3. Reconcile all P0 owner decisions and identity policies before migration design.
4. Implement dependency-free offline static tests; verify TEST identity before runtime actions.

No user action is required. Keep main and production untouched.


## 19. Latest holistic reconciliation — Document 65

Document 65 completes the first archive/delete and database transfer safety trace. It maps hierarchy archive reference checks, restore ancestry validation, hard-delete cross-module preflight, reset tab coverage, backup, import coverage, API ledger preservation/invalidation and Change Set Journal reset/import behavior.

**New PMS-DATA-020:** Three archive APIs use truthiness for archiveFlag rather than strict Boolean validation. A string such as "false" selects archive behavior. UI callers currently pass Boolean, but server boundary remains permissive. No runtime call was performed.

PMS-DATA-001/002 remain open: Start Fresh and import lack verified TEST-only target/script/environment guards. Change_Set_Journal is imported with configured tables but reset with operational tables; owner/architecture policy for transaction-journal import remains open.

### Updated phase status
- Technical ledgers: Documents 54, 56–57; PMS-LEDGER-001 refined to duplicate header validation gap.
- Project lifecycle/readers: Documents 60–61; PMS-DATA-019.
- Execution hierarchy/UI/progress: Documents 55, 58–62; H-DEC-11.
- Quality/EVM: Document 63; PMS-REL-004, PMS-REL-005, H-DEC-12.
- Assignment identity/lifecycle: Document 64; PMS-SEC-003 and PMS-AUDIT-002.
- Archive/delete/transfer: Document 65; PMS-DATA-020 and PMS-DATA-001/002 safety gates.
- Canonical schema authority: unresolved; manifest remains non-authoritative and references absent JSON source.
- Static tests: specification only; runner not implemented or executed.
- TEST environment: separate Apps Script project and spreadsheet unverified.
- Safety: documentation-only; no app source, spreadsheet, Script Properties, triggers, deployment or production settings changed.

### Next sequence
1. Reconcile canonical schema authority and full table/header migration compatibility.
2. Finish report/export/reader coverage and the remaining owner decision register.
3. Implement the free offline static test runner after contract stabilization.
4. Verify TEST Script ID/spreadsheet ID and environment guards before any runtime test; obtain explicit approval before mutation.

No user action is required. Keep main and production untouched.


## 20. Latest holistic reconciliation — Document 66

Document 66 verifies the canonical schema source gap and diagnostic safety coupling. DatabaseSchemaManifest.gs describes itself as a runtime projection of docs/modernization/PHASE1_5_DATABASE_SCHEMA_MANIFEST.json, but that file/path and all JSON files are absent from the repository tree. The runtime manifest is explicitly non-authoritative and hierarchy storage alignment remains PENDING. Fresh initialization is correctly blocked; however DatabaseSchemaAudit calls the same fresh-init validator, so read-only schema diagnostics are also blocked.

This refines PMS-DOC-001 and PMS-DB-001. The required architecture is one canonical source of truth and separate structural diagnostic validation versus fresh-initialization authorization. The manifest contains headers but not the complete semantic data dictionary. No test runner or package manifest exists; Documents 53 and 56–65 remain specifications only.

### Updated phase status
- Canonical schema authority: unresolved; Document 66 records absent JSON source and required owner choice.
- Diagnostic safety: PMS-DB-001; read-only audit blocked by fresh-init authority check.
- P0 data dictionary: 47 tables / 771 headers; field semantics and reader/writer coverage remain partial.
- Technical ledgers: Documents 54, 56–57; PMS-LEDGER-001.
- Project lifecycle: Documents 60–61; PMS-DATA-019.
- Execution hierarchy/UI/progress: Documents 55, 58–62; H-DEC-11.
- Quality/EVM: Document 63; PMS-REL-004/005, H-DEC-12.
- Assignment lifecycle: Document 64; PMS-SEC-003, PMS-AUDIT-002.
- Archive/transfer: Document 65; PMS-DATA-001/002, PMS-DATA-020.
- Static tests: no runner implemented or run.
- TEST environment: separate Script ID and spreadsheet unverified.
- Safety: documentation-only; no app source, schema, spreadsheet, Script Properties, triggers, deployment or production settings changed.

### Next sequence
1. Continue table-by-table manifest/header and semantic dictionary reconciliation, with full caller inventory.
2. Prepare a single versioned canonical source manifest and generated runtime projection proposal for owner approval.
3. Separate read-only diagnostic validation from fresh initialization authorization in the design, but do not change code yet.
4. Implement free offline Node tests after source authority and owner decisions are stable.
5. Verify TEST Script ID/spreadsheet ID and environment guards before any runtime action.

No user action is required. Keep main and production untouched.


## Latest holistic reconciliation — Document 67: H-DEC-11/H-DEC-12 approved

The user approved both outstanding hierarchy policy decisions. H-DEC-11: Team Members report at the lowest applicable execution level (Sub-Task, otherwise Task, otherwise Activity); parent progress is derived through controlled roll-up using the Project's approved progress method/weights/quantities, without double-counting. Historical Activity-level Progress Logs remain supported. Submission, approval and calculated progress remain separate.

H-DEC-12: Quality Inspection and NCR may directly reference exactly one Activity, Task or Sub-Task. Server must resolve full ancestry, enforce same-Project ownership, reject archived/missing/duplicate/foreign references, and require linked NCR/Inspection ancestry parity. Quality Action remains linked to NCR and retains its workflow. Historical Activity-level quality records remain supported.

**Approval boundary:** Business policies approved; exact field/API schemas, aggregation formula, compatibility migration and application source edits are not approved. Canonical dictionary, impact inventory, tests and TEST safeguards come first. See Document 67.

### Updated phase status
- H-DEC-11: APPROVED policy; child-level Progress Log/API design pending.
- H-DEC-12: APPROVED policy; child-level Inspection/NCR schema/API design pending.
- PMS-REL-004: ancestry parity is now an approved required contract; remediation remains pending.
- PMS-REL-005: Quality Acceptance WBS/node parity remains separate.
- No application source, spreadsheet, Script Properties, triggers, deployment or production settings changed.


## Holistic governance update — Document 68

The user has delegated professional project-management judgment and routine technical decisions to the assistant. The assistant should decide routine technical matters independently using evidence, importance, logic, risk, maintainability, security, compatibility, zero-cost constraints and established industry practices. It should maintain the decision register, explain material consequences plainly and avoid asking the user to resolve routine implementation details. Only genuinely owner-level choices and mandatory approval gates should be escalated.

This delegation does not authorize paid services, production deployment/configuration/data changes, destructive or irreversible actions, database/schema migrations, protected-branch governance changes, external/billable AI, or material business/legal/regulatory/financial/role/retention policy changes without required explicit approval. Existing source-code and TEST mutation approval gates remain. Document 68 is the governing rule. No application source or live data changed.

### Project-management operating rule
At each major milestone, phase transition or lengthy review, reconcile the full roadmap, decisions, dependencies, findings, risks, tests and next actions; update audit records; report completed/pending/blocked work; and identify whether user action is genuinely required.
