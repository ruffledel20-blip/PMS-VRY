# PMS-VRY Preliminary Repository Audit

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Reviewed ref:** `main`  
**Review branch:** `audit/repository-review`  
**Review type:** Read-only static source inspection  
**Status:** Preliminary findings; runtime verification remains outstanding

## Purpose

This document records the initial inspection and establishes a safe modernization plan. It is not a certification that the application is secure, correct, or production-ready.

## Scope inspected

The initial review examined the repository tree and the following source files:

- `Code.gs`
- `Database.gs`
- `Security.gs`
- `Governance.gs`
- `ChangeSet.gs`
- `EVM.gs`
- `ExecutionHierarchyProgress.gs`
- `DatabaseSchemaManifest.gs`
- `DatabaseSchemaAudit.gs`
- `FreshDatabaseInitializer.gs`
- `FreshDatabaseAdminBootstrap.gs`
- `InitialSetup.gs`
- `WbsDiagnostic.gs`
- `index.html`
- `Presentation.html`
- `ClientDeck.html`

The review also inspected the repository branch list, workflow directory, and root-level file inventory.

## Initial repository observations

- The repository default branch is `main`.
- At the time of inspection, only `main` existed and it was not protected.
- No GitHub Actions workflow files were found in the inspected repository tree.
- No `appsscript.json` or `clasp` deployment configuration was found in the inspected root inventory.
- The application has a substantial Google Apps Script backend and HTML frontend.
- The frontend files are large, and a static comparison found extensive overlap in function names between `index.html` and `Presentation.html`.
- `Presentation.html` was not identified as the current `doGet` entry-point template during the inspected source review. This is not sufficient evidence to delete it.

## Priority preliminary findings

| ID | Severity | Finding | Required next step |
|---|---|---|---|
| PMS-APP-001 | High | Presentation-related request paths call a helper that uses `SpreadsheetApp.getActiveSpreadsheet()`, although the database layer notes that web-app execution may not have an active spreadsheet context. | Verify all affected routes in a separate test deployment; use the configured database accessor if confirmed. |
| PMS-DB-001 | High | The read-only schema audit invokes a validator that rejects the manifest while it is explicitly non-authoritative and storage alignment is pending. | Separate diagnostic validation from permission to initialize a fresh database. |
| PMS-DB-002 | High | The manifest's intended hierarchy mapping and the actual table definitions/configuration are not yet aligned. The existing validator does not appear to prove all mappings agree. | Define and test an exact schema contract before enabling initialization. |
| PMS-DATA-001 | High | The fresh-database reset routine clears records from the configured spreadsheet; its safeguards do not by themselves prove the target is a non-production database. | Enforce an explicit environment guard and production-target deny rule. |
| PMS-DATA-002 | High | The database import/replace workflow can replace tabs in the configured database. | Apply environment and target-identity safeguards before any test execution. |
| PMS-SETUP-001 | Medium | Two global functions share the name `initializeFirstAdministrator` in different Apps Script files. | Rename the operations distinctly and document safe invocation. |
| PMS-DOC-001 | Medium | The schema manifest references canonical documentation that was not present in the inspected tree. | Add and maintain canonical schema documentation. |
| PMS-UI-001 | Medium | The main HTML interface is large and has frontend duplication/organization concerns. | Map UI dependencies and workflows before incremental component refactoring. |
| PMS-UI-002 | Medium | The inspected HTML entry point lacks a viewport declaration and document language declaration. | Verify current rendering, then add responsive and accessibility metadata. |
| PMS-CLEAN-001 | Medium | Diagnostic and presentation files may be candidates for cleanup, but indirect Apps Script and HTML references have not been fully traced. | Perform dependency and runtime verification before removal. |

Severity labels are preliminary and must be confirmed during deeper review.

## Existing strengths to preserve

The inspected code includes security and reliability mechanisms such as role and project access checks, password hashing, session expiration/revocation, audit logging, locking, backup/rollback patterns, and idempotency controls. These should be reviewed and retained where correct rather than replaced wholesale.

The presentation generator also contains a deterministic fallback path. Any external AI integration must remain disabled unless explicitly approved and proven to comply with the zero-cost policy.

## Important limitations

This inspection did not execute the Apps Script project, connect to its spreadsheets, inspect Script Properties, run the application as each user role, or perform live deployment tests. It did not prove that every function is reachable or unreachable. Static source review alone cannot certify security or runtime behavior.

## Immediate safety position

- No production Apps Script deployment was changed.
- No production spreadsheet was accessed or modified by this audit.
- No source code was deleted or rewritten.
- The audit work is being recorded on `audit/repository-review`, separate from `main`.
- No branch protection, Actions, billing, or external services have been enabled as part of this initial branch creation.

## Acceptance standard

A finding may be closed only when the root cause is understood, a safe fix is reviewed, regression tests pass in an isolated test environment, and the evidence is recorded. No production deployment occurs without the user's explicit approval.


## Additional audit work recorded

The read-only review has since expanded to include:

- [23 — Export, Import, Backup, and Template Review](23_EXPORT_IMPORT_BACKUP_TEMPLATE_REVIEW.md)
- [24 — Project Operations, Team Workload, Procurement, and Financial Data Contracts](24_PROJECT_OPERATIONS_FINANCIAL_DATA_CONTRACT_REVIEW.md)
- [25 — Canonical Schema Manifest Authority and Source-File Gap](25_CANONICAL_SCHEMA_MANIFEST_AUTHORITY_REVIEW.md)
- [26 — Schedule Dependencies, Project Calendars, and Baseline Review](26_SCHEDULE_DEPENDENCY_CALENDAR_BASELINE_REVIEW.md)

The review confirmed that the runtime schema manifest already states the intended Project → Module → Activity → Task → Sub-Task target mapping, while explicitly marking storage alignment as pending and fresh-initialization authority as false. The JSON file named by the runtime manifest as its canonical source is absent at the declared repository path in the reviewed branch.

The additional review also recorded the Team Workload server/UI validation mismatch as **PMS-DATA-009**. The UI supports allocation above 100% and sets a maximum of 200%, while the server save path does not visibly enforce the same integer/range contract. This is a static contract finding, not proof that invalid data exists.

All new work remains documentation-only on `audit/repository-review`. No application code, spreadsheet records, production settings, or deployments were changed.


- [27 — Governance, Change Control, Document Control, and Quality Workflow Review](27_GOVERNANCE_DOCUMENT_QUALITY_WORKFLOW_REVIEW.md)

The governance review confirmed strong project-user identity checks, ordered approval stages, immutable approval decisions, baseline-linked change control, document evidence validation, revision/transmittal audit, quality workflow state machines, execution ancestry checks, and progress rollback safeguards. It also recorded **PMS-DOC-002**: a rejected document revision has no visible correction/resubmission path in the inspected server/UI workflow. The intended business policy must be confirmed before any change is proposed.


- [28 — Versioned API Gateway and Request/Response Contract Review](28_VERSIONED_API_GATEWAY_CONTRACT_REVIEW.md)

The API review confirmed that all 107 allowlisted endpoints have declared request schemas, and the gateway includes response validation, idempotency integration, and structured versioned errors. It also identified **PMS-API-001**: duplicate object-schema declarations silently override earlier definitions, removing a lowercase `status` alias from the effective Change Approval contract. No application code was modified.


- [29 — PMO Digest, Escalation, Snapshot, and Readiness Review](29_PMO_DIGEST_ESCALATION_SNAPSHOT_READINESS_REVIEW.md)

The Phase 16–21 review recorded four additional static findings: **PMS-SEC-001** (portfolio-wide PMO snapshots are not restricted to global viewers), **PMS-ESC-001** (Escalation status/severity/source enums are not enforced server-side), **PMS-DATA-010** (scheduled digest trigger configuration silently coerces invalid fields), and **PMS-OPS-001** (scheduled digest dispatch is not visibly recorded in audit history). The same review confirmed useful existing controls for project-scoped escalation reads, locked and rollback-protected escalation/snapshot writes, Administrator-only trigger configuration, trigger identity checks, and manual digest audit logging.

The built-in QA smoke runner is not a comprehensive test suite: it uses the configured spreadsheet and current Apps Script identity, and does not cover the full write/rollback paths or authorization matrix. No smoke tests were executed as part of this static review. No source code, spreadsheet records, Script Properties, triggers, or deployments were changed.


- [30 — Canonical Data Dictionary Draft](30_CANONICAL_DATA_DICTIONARY_DRAFT.md)
- [31 — Controlled Hierarchy Migration Blueprint Draft](31_CONTROLLED_HIERARCHY_MIGRATION_BLUEPRINT_DRAFT.md)

The draft dictionary inventories all 47 tables and their ordered manifest headers, sets out the canonical Project → Module → Activity → Task → Sub-Task identity mapping, and documents table-aware legacy aliases. It also records proposed naming and semantic-type conventions while clearly marking incomplete type/relationship profiling and business decisions for approval. The migration blueprint explicitly addresses the critical existing `Tasks` tab collision: current `Tasks` contains Sub-Tasks, while target `Tasks` must contain Tasks. It proposes staging, ID preservation, relationship reconciliation, TEST-only cutover, and rollback; it does not authorize implementation.


- [32 — Bootstrap, Initializer, and Diagnostic Safety Review](32_BOOTSTRAP_INITIALIZER_AND_DIAGNOSTIC_SAFETY_REVIEW.md)

The bootstrap review recorded **PMS-SETUP-002**: the fresh-database Administrator bootstrap updates `PM_ADMIN_EMAILS` through Script Properties of the executing Apps Script project, not the target spreadsheet. Running it from the wrong script project could therefore alter that project's trusted-administrator allowlist. It also recorded **PMS-SETUP-003**: the TEST initializer lacks an independent production spreadsheet deny-list and explicit TEST Script ID/environment gate; the current non-authoritative manifest blocks the initializer before it can run. **PMS-DIAG-001** notes that the legacy WBS diagnostic hard-codes a Project ID and logs a full sample row. The duplicate `initializeFirstAdministrator` global and read-only schema-audit dependency on fresh-init approval were reaffirmed. No bootstrap, diagnostic, or live configuration was executed or changed.


- [33 — API Response Contract and Idempotency Review](33_API_RESPONSE_CONTRACT_AND_IDEMPOTENCY_REVIEW.md)

The API contract review confirmed request-schema coverage for all 107 private allowlisted endpoints, but found eight endpoints without endpoint-specific response schemas (**PMS-API-002**). It also inventoried the nine mutation-shaped endpoints outside the 60-endpoint durable-idempotency list for explicit policy classification; these are not automatically defects because some operations have domain-level replay protection or intentionally non-idempotent external side effects. No API calls were executed.


- [34 — API Failure Envelope and Idempotency Boundary Review](34_API_FAILURE_ENVELOPE_AND_IDEMPOTENCY_BOUNDARY_REVIEW.md)

The follow-up API control-flow review recorded **PMS-API-003**: response validation for schema-covered endpoints requires a success-shaped payload before the gateway reaches its legacy failure-envelope normalization branch. In the keyed mutation path, a returned legacy failure object can also enter the indeterminate-outcome recovery path. This is a confirmed static control-flow mismatch with conditional runtime impact; endpoint return-shape frequency remains to be inventoried and tested. No API endpoint was invoked and no application code or live data was changed.


- [35 — API Mutation Retry Semantics — Focused Follow-up](35_API_MUTATION_RETRY_SEMANTICS_REVIEW.md)

The focused mutation review corrected three classifications from document 33: approved change-set application already has durable domain-level replay protection; user status uses an explicit `setActive` target rather than a flip-toggle; and project WBS depth is currently a fixed-depth compatibility/no-op endpoint. It also identified **PMS-API-004**: PMO digest email is sent before audit persistence and has no visible durable duplicate-send protection. User creation guards duplicate identity but does not visibly replay the original success after an ambiguous response. These are static findings only; no API was invoked.


The follow-up also confirmed `apiCreateDatabaseTemplateCopy` is non-idempotent artifact creation and `apiUpdateUser` is a locked state update with rollback but no visible original-response replay. Endpoint references exist in both major HTML templates for several of these workflows; occurrence counts do not replace full caller tracing.


- [36 — Field Semantics and Data-Type Contract Profile](36_FIELD_SEMANTICS_AND_DATA_TYPE_CONTRACT_PROFILE.md)

The canonical dictionary work now includes a prioritized field-semantic profile covering identity, hierarchy references, numeric values, dates/timestamps, money, percentages, status vocabularies, JSON structures, and cross-module references. It separates observed implementation behavior from proposed target contracts and lists business decisions still required. No schema or application code was changed.


- [37 — Project Controls and Operational Status Vocabulary Review](37_PROJECT_CONTROLS_STATUS_VOCABULARY_REVIEW.md)

The status audit now records exact UI options and report aliases for Project Controls and operational records. **PMS-DATA-011** tracks the lack of visible per-field server enum enforcement in inspected save paths. Similar field names with different meanings remain separate; historical values must be mapped before any validation change.


- [38 — Quality Metadata and Severity Contract Review](38_QUALITY_METADATA_AND_SEVERITY_CONTRACT_REVIEW.md)

The Quality review identified **PMS-DATA-012**: the NCR form restricts severity to Minor, Major, and Critical, but the inspected server save path accepts generic text. Inspection type and Quality Action type remain free-text fields; they should not be converted into enums without business confirmation. No application code or data was changed.


- [39 — Schedule Calendar and EVM Reconciliation Deep Review](39_SCHEDULE_CALENDAR_AND_EVM_RECONCILIATION_REVIEW.md)

The Schedule/EVM trace confirms immutable hash-checked calendar versions, versioned project assignments, cycle-checked dependencies, project-scoped baseline snapshots, and independently reconciled EVM period controls. It also turns the existing EVM numeric and currency findings into explicit dictionary fields and TEST acceptance cases. Calendar effective-date timezone remains a business decision. No application code or data was changed.


- [40 — Daily Progress Log Data and Approval Contract Review](40_DAILY_PROGRESS_LOG_DATA_AND_APPROVAL_REVIEW.md)

The Progress review confirms strong project/identity checks, immutable hierarchy scope, review gates, controlled schedule synchronization, audit logging, locking, read-back verification, and rollback. It identifies **PMS-DATA-013**: the server does not visibly validate `Log_Date` as a real date-only value even though the UI uses a date input. Quantity unit inheritance remains a business decision. No application code or data was changed.


- [41 — Repository Links, PMO Snapshots, Escalations, and Client Presentation Review](41_REPOSITORY_PMO_SNAPSHOT_ESCALATION_PRESENTATION_REVIEW.md)

Document 41 confirms Repository Links project/Module scoping and governed writes/deletes; records that Access_Classification is not currently enforced as an access-control boundary; strengthens the existing PMS-SEC-001 portfolio snapshot visibility concern and PMS-ESC-001 escalation enum gap; and adds PMS-SEC-002 for client presentation bearer tokens returned by a view-level management endpoint. The deterministic presentation builder remains the default unless both billable Gemini gates are explicitly enabled. No application code or data was changed.


- [42 — Weekly Reports, Meetings, Project Approvals, and Document Control Review](42_WEEKLY_REPORTS_MEETINGS_APPROVALS_DOCUMENT_CONTROL_REVIEW.md)

Document 42 adds **PMS-WKR-001** for unvalidated Weekly Report period semantics, possible duplicate/overlapping periods, and overwritten submitter/submission attribution on edits. It confirms the distinct general Project Approval and Change Approval Stage records, traces the Meeting date/attendee/agenda/minutes contract, and reconfirms PMS-DOC-002 for rejected document revisions. No application code or data was changed.


- [43 — Canonical Data Dictionary Field-Coverage Register and Completion Plan](43_CANONICAL_DATA_DICTIONARY_FIELD_COVERAGE_REGISTER.md)

Document 43 reconciles all 47 manifest tables and 771 declared headers into a field-level completion register. It makes clear that manifest inventory is not semantic validation and sets evidence, owner-decision, and TEST readiness gates. No application code or data was changed.

- [44 — API Gateway Contract Parity and Mutation Retry Policy Census](44_API_GATEWAY_CONTRACT_PARITY_AND_MUTATION_RETRY_POLICY_CENSUS.md)

Document 44 records 109 request-schema entries, 100 response-schema entries, and 60 durable idempotency-eligible mutation endpoints in the inspected gateway. It reconciles response-schema exceptions, the nine bespoke mutation classifications, and free static parity tests. No endpoint was invoked and no application code or data was changed.


- [45 — P0 Identity, Authorization, Project Assignment, and Audit Contract Review](45_P0_IDENTITY_AUTHORIZATION_ASSIGNMENT_AUDIT_REVIEW.md)

The P0 identity review confirmed substantial existing controls for Google/password authentication, session expiry and revocation, trusted Administrator identity, role permission ceilings, project scoping, locked user administration, and rollback. It also recorded **PMS-SEC-003**: assignment authorization/synchronization matches either User_ID or email, so a conflicting populated User_ID/email pair could cause cross-account project-scope inheritance if such a row exists. **PMS-AUDIT-002** records that user-level audit events describe assignment changes without persisting exact assignment before/after images or a per-transition actor. These are static findings; no live assignment rows or audit records were inspected. No application source, spreadsheet, Script Property, trigger, or deployment was changed.


- [46 — P0 Maintenance Entry Points, System Settings, and Technical Ledger Review](46_P0_MAINTENANCE_ENTRYPOINTS_AND_TECHNICAL_LEDGER_REVIEW.md)

The maintenance-entry review recorded **PMS-SEC-004**: the public `runPMSecurityMigration()` wrapper performs schema/data migration work but is outside the authenticated API allowlist and has no editor-identity or TEST-target guard. Its actual browser reachability depends on deployment settings, which were not inspected. The review also confirmed the scheduled digest trigger checks its trigger UID, the executive dashboard limits Audit_Logs to trusted Administrators, and the API Request Ledger / Change Set Journal contain useful exact-schema, identity, lock, fingerprint, read-back, and reconciliation controls. No maintenance function was invoked and no live configuration was accessed or changed.


- [47 — Core Execution Hierarchy ID and Parent Contract Review](47_CORE_EXECUTION_HIERARCHY_ID_AND_PARENT_CONTRACT_REVIEW.md)

The hierarchy pass traced all four save paths and the shared parent resolver. It confirmed lock-protected writes, duplicate-aware ID lookup, Project ownership checks, immediate-parent/ancestry validation, archive restrictions, reparent safeguards, audit/read-back, and progress rollback. The pure progress calculator independently rejects missing/duplicate IDs in its supplied rows. The read-only schema audit does not yet apply those checks: its Map indexes can overwrite duplicate IDs, it does not require a nonblank Sub-Task ID, and it does not verify every Module Project_ID against an existing Project. These extend existing **PMS-DB-003**; no new save-path defect was established in this static pass. No source or data was changed.


## Latest continuation checkpoint — Documents 51–53

The latest audit additions cover Project/Module/Activity UI-to-server validation parity (Document 51), Project and execution status reader compatibility (Document 52), and Task/Sub-Task dynamic form inventory plus a zero-cost offline static-test specification (Document 53). These are documentation-only updates on `audit/repository-review`; application source remains unchanged.

A new owner decision is recorded: Task and Sub-Task forms currently submit an empty Sequence value and provide no Sequence control. Do not change this until the intended ordering semantics are confirmed. The proposed static test suite uses Node.js built-in modules only, but it has not been implemented or run. TEST environment verification and explicit approval remain prerequisites for runtime work.


## Latest continuation checkpoint — Document 54

Document 54 adds a P0 field-family contract for Users, Auth_Credentials, Auth_Sessions, Role_Permissions, Project_Assignments, Audit_Logs, System_Settings, API_Request_Ledger, and Change_Set_Journal. It records observed safeguards and required invariants separately from unresolved policy. Key requirements include User_ID-authoritative assignment matching with fail-closed mismatch handling, secret-field redaction, role/module permission uniqueness, and preservation of idempotency and Change Set recovery controls. This is a draft profile; no fields are approved for migration or production use.

The holistic roadmap and field-coverage register now reference Document 54. Current branch verification: `audit/repository-review` is 163 commits ahead of `main`, 0 behind; comparison reports 55 changed files, all under `docs/audit/`. No application source files are changed. `main` remains unchanged. The branch contains 55 audit documents numbered 00–54. Static tests remain specified but not implemented or run; the separate TEST Apps Script project and spreadsheet remain unverified. No application source, spreadsheet, Script Properties, triggers, deployments, or production configuration was changed. Continue with exact technical-ledger state/field mapping and P0 core hierarchy field profiling before implementing tests.


## Latest continuation checkpoint — Documents 54–55

Documents 54 and 55 advance the P0 dictionary. Document 54 profiles identity, credentials, sessions, role permissions, project assignments, audit logs, system settings, API idempotency, and Change Set journal controls. Document 55 profiles the Project → Module → Activity → Task → Sub-Task identity/ancestry, descriptive and assignment fields, schedule/dependency fields, numeric/progress fields, and status/date contracts. Both are draft profiles, not approval for schema changes or migration. Owner decisions remain explicit, including Sequence, weights, quantity units/precision, duration basis, progress methods, entity-specific statuses, date-only semantics, and legacy compatibility.

Repository review remains documentation-only. The canonical runtime manifest is still non-authoritative and its referenced JSON source is absent. Static tests have not been implemented or run; the separate TEST Apps Script project and spreadsheet remain unverified. No application source, spreadsheet, Script Properties, triggers, deployment, or production configuration has been changed. Continue with exact technical-ledger field/state mapping and full P0 hierarchy caller/source tracing before implementing tests.


## Latest continuation checkpoint — Document 56

Document 56 now maps the exact API Request Ledger and Change Set Journal fields, state machines, and recovery boundaries from Security.gs and ChangeSet.gs. API ledger states are IN_PROGRESS, COMPLETED, RESET_INVALIDATED, INDETERMINATE (90-day retention, 40,000-character response cap, cleanup batch 20). Change Set states are Prepared, Committed, Rolled_Back, Rollback_Failed, with separate Administrator dispositions CONFIRM_COMMITTED and CONFIRM_ROLLED_BACK. Their semantics must not be merged.

A static schema-validation inconsistency candidate, PMS-LEDGER-001, is recorded: Change Set journal validation checks required-header presence, whereas API ledger validation enforces exact ordered headers. Further tracing is required before classifying it as a defect or changing code. The review remains documentation-only; no app source, live spreadsheet, Script Properties, triggers, deployment, or production settings changed. Static tests remain unimplemented and unrun; TEST environment remains unverified.


## PMS-LEDGER-001 clarification — Document 57

The earlier wording that implied exact-order Change Set Journal validation should be implemented is superseded by Document 57. The current presence-based check is consistent with the additive migration strategy that appends missing headers while preserving legacy order. The confirmed source-level gap is the lack of duplicate physical-header rejection in the additive helper and generic record mapper. Later duplicate headers overwrite object properties, while ID lookup uses the first occurrence. This remains a latent integrity risk; no live duplicate or corruption was observed. Exact-order enforcement is not recommended without a versioned migration and compatibility review.

Document 57 further records that API Request Ledger is excluded from ordinary import and separately invalidated, whereas Change Set Journal currently participates in the ordinary configured-table import. Review import policy before changing this behavior.


## Latest continuation checkpoint — Document 58

Document 58 maps the execution save APIs and ancestry: Module saves to Main_WBS/Main_WBS_ID; Activity to Activities_Schedule/Activity_ID; Task to Sub_Activities/Sub_Activity_ID; Sub-Task to Tasks/Task_ID. It records immediate-parent and same-Project validation, ancestry fields, archive/reparent restrictions, dependency ownership, and compensation boundaries. Legacy API/field names must be migrated through explicit adapters, not global replacement. No new independent defect was opened; existing naming, numeric, status and date findings were strengthened.

The next step is UI caller tracing across index.html and Presentation.html, then progress-engine and report/export readers. Technical ledger migration and duplicate-header review are documented in Documents 56–57. The project remains in read-only audit; no application source, spreadsheet, Script Properties, triggers, deployment, or production settings changed.


## Latest continuation checkpoint — Document 59

Document 59 maps the two HTML templates to their execution hierarchy server APIs and the progress engine. Compared UI helpers are mostly identical; Presentation.html has one extra Activity edit-mode refresh call. The shared Task/Sub-Task form saves the record and dependency separately, warns on partial success, sends blank Sequence, and currently submits Assigned_To_Email without Assigned_To_User_ID. The progress engine preserves Reported_* input values, calculates parent progress using five configured methods, and retains a legacy Activity-only fallback.

These details add owner decisions but no confirmed new defect. Next is Project save/UI mapping and cross-module reader tracing. No application source, spreadsheet, Script Properties, triggers, deployment, or production configuration changed.


## Latest continuation checkpoint — Document 60

Document 60 traces Project Register UI fields to apiCreateProject/apiUpdateProject and the creator Project_Assignment write. It records PMS-DATA-019: Project creation uses date-only values for Project.Created_At and creator assignment Assigned_At/Assignment_Date, while other assignment writers use timestamps and Database.gs treats Assignment_Date as timestamp. Project_Manager remains descriptive text, distinct from User_ID-based assignment identity. No live data was inspected and no source was changed.


## Latest continuation checkpoint — Document 61

Document 61 maps Project Register, Portfolio, Overview, WBS/schedule, client-deck summary and CSV/report readers. It confirms project assignment scoping, privileged archived visibility, archive status overlay and audit-based restore. Client-deck data remains allowlist-only. An owner decision is recorded for whether privileged users may edit archived Projects; no defect is claimed. PMS-DATA-019 remains the timestamp precision inconsistency from Document 60.


## Latest continuation checkpoint — Document 62

Document 62 traces Gantt and Daily Progress Log hierarchy behavior. Gantt quick-update is Activity-only. Progress Logs link only to Module/Activity; Team Members may submit their own logs but cannot apply them. Approved schedule synchronization requires a leaf Activity and is blocked when active Tasks or direct Sub-Tasks exist. Task/Sub-Task save APIs require privileged WBS roles. H-DEC-11 is added: decide how Team Members report progress against child execution records. No code or permissions were changed.


## Latest continuation checkpoint — Document 63

Document 63 traces Quality Acceptance and EVM Evidence across Activity, Task and Sub-Task nodes. It confirms leaf-only accepted quantity behavior and EVM ancestry checks. New PMS-REL-005 records a missing Quality Acceptance WBS_ID-to-node-Module equality check; EVM later rejects mismatched source acceptances. No live mismatch was observed. Existing PMS-REL-004 remains for Inspection/NCR ancestry. H-DEC-12 asks whether Inspection/NCR should support child execution nodes.


## Latest continuation checkpoint — Document 64

Document 64 maps Project_Assignments lifecycle and identity matching. Assignment history is preserved; deactivation does not delete history, and reactivation requires explicit reassignment. PMS-SEC-003 is expanded: several authentication/scope/mutation paths use User_ID OR email, while Governance uses populated User_ID as authoritative. Conflicting IDs/emails can cause cross-principal attribution or mutation. PMS-AUDIT-002 remains for exact assignment-row before/after audit evidence. No live assignment data was inspected or changed.


## Latest continuation checkpoint — Document 65

Document 65 traces archive/restore/delete across the hierarchy and database backup/reset/import. It records PMS-DATA-020: three archive APIs do not enforce a strict Boolean archiveFlag; a nonempty string "false" is truthy and selects archive behavior. Current UI callers send Booleans. No runtime action was executed. Start Fresh/import remain blocked by unverified TEST-only guards (PMS-DATA-001/002); Change_Set_Journal is included in import but cleared by reset, while API Request Ledger is separately preserved and invalidated.


## Latest continuation checkpoint — Document 66

Document 66 verifies that the runtime manifest references an absent JSON file/path and remains explicitly non-authoritative with storage alignment pending. Fresh initialization is blocked as intended, but the read-only schema audit also calls the fresh-init validator and is blocked. This refines PMS-DOC-001 and PMS-DB-001. The next prerequisite is one canonical schema source and separation of read-only diagnostics from initialization authorization; the offline test runner remains unimplemented.


## Owner decisions approved — Document 67

H-DEC-11 and H-DEC-12 are APPROVED business policies. Team Members report at the lowest applicable execution level and parent progress rolls up under the approved method/quantity/weighting contract without double-counting; historical Activity Progress Logs remain supported. Quality Inspection and NCR may target Activity, Task or Sub-Task with strict Project/ancestry parity; historical Activity-level records remain supported and Quality Action workflow is unchanged.

Approval is not implementation authorization. Exact field/API contracts, formula, migration, source edits and deployments remain pending. See Document 67.


## Project governance update — Document 68 (11 December 2026)

The user delegated professional project-management judgment and routine technical decision-making to the assistant. The assistant is to resolve technical questions using importance, logic, rationale, risk, security, maintainability, compatibility, zero-cost constraints and established industry practice; document decisions and avoid burdening the user with routine technical choices. Mandatory approval gates remain: paid services/costs, production changes/deployment, destructive or irreversible actions, database/schema migrations, protected-branch governance changes, external/billable AI, and material business/legal/regulatory/financial/role/retention policy where intent cannot safely be inferred. Existing source-code and TEST-mutation approval gates remain. See Document 68.


## Latest authorization architecture checkpoint — 11 December 2026

The owner-approved target authorization model is now documented in Document 95 (P0-D-04): only trusted Administrator has a Global Role; ordinary users receive individually configured module/action permissions per Project assignment; Project_Role is descriptive only. The earlier role-intersection proposal in Document 94 is superseded.

Documents 96, 98 and 99 provide first-pass authorization caller, API dispatcher/schema and 107-endpoint classification reviews. They confirm the current runtime remains role-driven and is not yet migrated. Project creation, global administration, database transfer, portfolio aggregation, composite responses and session/bootstrap data have explicit target scope rules. PMS-API-002's eight missing response schemas are confirmed; PMS-API-003 remains a separate failure-envelope/idempotency issue.

The review branch remains documentation-only. No source, spreadsheet, live permission, Script Property, trigger, TEST or production setting has been changed. TEST isolation and runtime validation remain NOT VERIFIED.


## Authorization vocabulary checkpoint — Document 100

Document 100 inventories the legacy authorization vocabulary (27 modules, seven generic actions, seven fixed roles and 25 page keys) and establishes that page access must be mapped explicitly to Project module/action grants. Legacy role-permission seed/bootstrap routines must not be used to create the new permission model. The exact target and migration safeguards remain in Document 95.


## Frontend page authorization checkpoint — Document 101

Both dashboard templates currently use a global role-derived pageAccess map. Document 101 records their exact tab mappings and confirms that the new model must load Project-specific permission summaries, clear stale context on Project switch, and independently gate composite sections. The templates differ in tab coverage and must be preserved until deployment/use is verified.


## Workspace UI action mapping — Document 102

Document 102 maps the primary Project tabs to their API loaders and actions. It confirms that the new permission model must update both global page visibility and the permission objects returned to individual module UIs. Composite pages and exports require independent per-Project/module/action checks. No code has been changed.
