# PMS-VRY Modernization Decision Log

This file records binding programme decisions. New decisions must have a stable ID, date, rationale, scope and status. Do not reopen a binding decision without contradictory evidence or a material new constraint.

| Decision ID | Decision | Rationale / application | Status |
|---|---|---|---|
| DEC-001 | Full-project hierarchy and naming refactor to Project → Module → Activity → Task → Sub-Task | Applies to database tabs/headers/IDs/FKs, backend, UI, permissions, reporting, integrations, docs and tests. | BINDING |
| DEC-002 | Canonical storage targets are Projects/Project_ID, Modules/Module_ID, Activities/Activity_ID, Tasks/Task_ID, Sub_Tasks/Sub_Task_ID | Legacy physical names are migration sources only. | BINDING |
| DEC-003 | Canonical JSON schema/data dictionary and dependency inventory precede runtime schema changes | Prevents partial or conflicting renames. | BINDING |
| DEC-004 | Migration must be staged and collision-safe | Legacy `Tasks` currently represents logical Sub-Tasks while canonical `Tasks` must represent legacy `Sub_Activities`; direct rename risks collision/data loss. | BINDING |
| DEC-005 | Preserve historical data and IDs wherever possible | Ambiguous/invalid legacy rows are classified for review; no silent repair or normalization. | BINDING |
| DEC-006 | TEST validation before production; production remains untouched until explicit authorization | No live migration, production binding or deployment as part of audit/preparation. | BINDING |
| DEC-007 | Zero-cost policy | No paid services, subscriptions, licenses, APIs or additional operating costs. | BINDING |
| DEC-008 | Only trusted Administrator has Global Role/authority | Other role permissions are configurable by Administrator; project scope remains independently enforced for non-Administrators. | BINDING |
| DEC-009 | Administrator-configurable module/action permissions, not immutable role ceilings | Supported actions include View/Create/Edit/Delete/Approve/Import/Export as applicable; preserve genuine system safeguards and audit changes. | BINDING |
| DEC-010 | Applicable entry/update workflows should use button-triggered drawers/popups | Applies to modules, activities, tasks, progress, milestones, deliverables and similar forms; avoid permanently visible static entry panels where a drawer is suitable. | BINDING |
| DEC-011 | Preserve workflow-specific historical statuses | Do not globally normalize status values across different workflows. | BINDING |
| DEC-012 | Audit and change records must remain traceable | API Request Ledger and Change Set Journal safeguards are to be retained and tested. | BINDING |
| DEC-013 | Archive and Restore are separate Administrator-configurable lifecycle actions, distinct from ordinary Edit | `Projects.archive` / `Projects.restore`, `Modules.archive` / `Modules.restore`, `Activities.archive` / `Activities.restore`, `Tasks.archive` / `Tasks.restore`, and `Sub_Tasks.archive` / `Sub_Tasks.restore` govern the corresponding canonical entity lifecycles. Ordinary Edit does not imply lifecycle authority. Preserve Project assignment, ownership, active-Project, ancestry/parent, child-dependency, historical-reference and audit safeguards. Archived Projects remain read-only for ordinary metadata updates; only an authorized restore path may change their lifecycle state. Do not silently translate existing Edit grants into Archive/Restore grants; define and review explicit role mappings before implementation. | BINDING |

| DEC-014 | Canonical permission resources must use target entity and capability names; no legacy hierarchy resource key, obsolete domain alias, fallback or dual-write is permitted. The base namespace comprises Projects, Modules, Activities, Tasks, Sub_Tasks, Project_Schedule and Schedule_Dependencies plus the existing non-hierarchy feature resources. Gantt is part of Project_Schedule, not a separate grant surface absent evidence of an independent security boundary. | Permission identity must describe the modernized application, support independent entity grants and preserve one consistent schedule-graph authorization boundary. Source-era keys are migration evidence only. | BINDING |
| DEC-015 | Target-state design and offline application development are not blocked by unavailable TEST or DEVELOP datasets. Design the target product from approved business needs and recognized project-management/project-controls practices; use clearly synthetic, isolated fixtures for deterministic offline functional/security tests. Independent environment snapshots are required for environment-specific row-level migration reconciliation and legacy Assignment-specific permission migration, not for target architecture or core application development. TEST validation remains mandatory before Production, and no Production change is authorized without explicit user approval. | Prevents unavailable legacy datasets from holding the entire modernization programme in audit; separates product design/build evidence from migration evidence while preserving migration and production safeguards. | BINDING |
| DEC-016 | Approve the Core Project Execution logical target-field contract in CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md: typed five-level hierarchy with persisted descendant Project_ID scope; Lifecycle_State ACTIVE/ARCHIVED separate from workflow status; Record_Version as the target concurrency token; Assignment_Status ACTIVE/INACTIVE as authoritative assignment lifecycle; Assignment_ID-scoped Permission_Grants; Actor_User_ID plus Actor_Identity_Snapshot; and a separate Core_Execution_Operation_Journal. | Converts the reviewed proposal into a binding logical contract so schema closure and bounded implementation preparation can proceed without reopening approved architecture. Physical storage types, exact headers/order, request/journal retention and attempt history, evidence payload storage, detailed migration transforms/exceptions, grant-event history and physical manifest remain subject to separate closure and review. | BINDING |

| DEC-027 | Adopt Project Portfolio & Controls System (PPCS) as the final product identity and continue implementation from the existing PMS-VRY repository/authoritative branch; do not start a fresh repository or parallel rebuild. Preserve the existing agreed capabilities and simplify delivery by completing and correcting the existing baseline rather than expanding scope. | Reuses the existing source, architecture, design evidence and tests; avoids duplicated work and unnecessary migration/rebuild risk; supports the zero-additional-cost constraint. PPCS is a product identity/delivery direction, not authorization for additional modules or features. DEC-026 remains binding: reuse existing capabilities and add nothing absent an essential evidenced requirement or safety blocker. Keep the five-level hierarchy, historical-data/ID preservation, no guessed mappings, TEST-before-Production and explicit Production authorization. | BINDING — USER-APPROVED PRODUCT DIRECTION |

## Decision authority

- **Already agreed:** binding; do not ask again.
- **Technical recommendation:** document and proceed within binding constraints unless a material trade-off requires user approval.
- **User authorization required:** stop before the action. Production migration/deployment and any other irreversible production action require explicit authorization.

## New decision template

| Field | Required content |
|---|---|
| Decision ID | DEC-NNN |
| Date | YYYY-MM-DD |
| Decision | Exact decision statement |
| Rationale | Why it is required |
| Scope | Affected work packages/components |
| Alternatives | Material alternatives considered |
| Approval | User / technical within existing authority |
| Status | PROPOSED / BINDING / SUPERSEDED |


## DEC-008/009 implementation interpretation — Project Assignment-scoped grants

This is a clarification of the existing binding decisions, not a new decision ID or a change to trusted Administrator global authority:

- Administrator-configurable module/action grants are attached to a specific Assignment_ID and canonical resource/action.
- Project_Role and Assigned_Role are descriptive only and do not confer permissions.
- New Project Assignments start with all actions denied; changing a role does not change grants.
- A grant on one Project Assignment does not transfer to another Project or assignment.
- The current Role_Permissions Role_Name + Module_Name table is source migration evidence, not the target grant identity.
- Trusted Administrator global authority remains identity-derived under DEC-008.

The target physical permission table/schema and migration mapping remain subject to schema review; no implementation is authorized by this clarification.


## DEC-008/009 system-administration safeguard clarification

The following previously approved safeguard remains binding alongside the Project Assignment-scoped grant interpretation: user administration, Project Assignment management, permission matrix/grant administration, audit access, system settings/readiness, triggers, Script Properties and database backup/import/reset are trusted-Administrator-only. Users_Admin is not a configurable non-Administrator assignment grant. The grant-management interface/API is itself trusted-Administrator-only and cannot be authorized by the grant rows it edits. This is an implementation clarification, not a new decision ID.


## DEC-003 application clarification — source-code-driven target schema

DEC-003 requires the canonical JSON schema/data dictionary and dependency inventory to precede runtime schema changes. The target schema is to be derived from the approved architecture and complete source-code/business-consumer contracts; current Production tabs, headers and source-era physical structures are migration evidence only and do not constrain target naming or structure. The five hierarchy tab/ID pairs in DEC-002 remain binding. All other target tabs/headers require source-backed entity, field, relationship, lifecycle and consumer reconciliation before approval. The current 47-table runtime manifest is not an approved target schema. This is an interpretation of DEC-003, not a new architecture decision or authorization to implement.


## DEC-016 — user approval record

**Approval:** User approved the seven logical target-contract decision groups on 2026-12-16. This is approval of the logical target contract only. It is not approval to initialize or mutate physical headers, connect live storage, run migrations, change TEST/DEVELOP/Production, deploy, or modify Production. Those actions retain their existing separate readiness and authorization gates.


## DEC-017 — physical design baseline approval record

**Approval:** User approved `CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md` on 2026-12-16 as the physical design baseline for implementation planning. This approves the proposed 13-table design and its stated physical representation/recovery approach as a planning baseline only. It does not authorize schema initialization, header or manifest changes, live storage access, environment mutation, migration, deployment or Production modification.

**Explicit exclusions and open addendum:** Target `Audit_Logs` headers/key/migration semantics were expressly left unresolved in the parent proposal; the canonical Audit_Logs and generalized evidence-chunk amendments are proposed separately in `CORE_EXECUTION_AUDIT_AND_EVIDENCE_PHYSICAL_ADDENDUM.md` and require review. The 28×9 applicability matrix remains a separate proposal, not a binding authorization contract. Apps Script/Sheets platform suitability remains conditional on isolated integration, concurrency, failure-recovery, quota, backup/restore and capacity evidence. No implementation or test status is promoted by this approval.


## DEC-018 — audit and evidence physical design extension approval record

**Approval:** User approved `CORE_EXECUTION_AUDIT_AND_EVIDENCE_PHYSICAL_ADDENDUM.md` on 2026-12-16 as an extension of DEC-017. The combined Core Project Execution planning design comprises **14 physical tables**: the original 13-table baseline plus canonical `Audit_Logs`. The approved addendum defines its ordered 14-column contract, append-only audit identity/actor/resource/entity semantics, historical Audit_ID duplicate/blank preflight and preservation rules, generalized `Core_Execution_Evidence_Chunks` ownership (`Owner_Type + Owner_ID + Payload_Kind`) and `API_Request_Ledger.Response_Evidence_ID`.

**Rationale:** The operation journal requires a canonical, verifiable audit reference, and oversized request responses require durable evidence ownership without truncation. Historical actor/resource/entity attribution cannot be guessed; source IDs must be preserved only after explicit uniqueness preflight.

**Scope:** Physical design baseline for implementation planning and register traceability only. This decision does not authorize physical header initialization, manifest/runtime changes, live storage access, Apps Script/Sheets integration, TEST/DEVELOP/Production mutation, migration, deployment or Production modification. Historical Audit_ID preflight remains a mandatory migration gate; acceptance scenarios and programme gates remain unchanged.

**Status:** BINDING DESIGN BASELINE — NOT IMPLEMENTATION AUTHORIZATION.

### DEC-018 addendum — Document Control audit entity scope — 2026-12-17

**Approval:** User approved the minimal cross-domain audit resolution on 2026-12-17 as a design-only extension of DEC-018.

**Binding design extension:** `Audit_Logs.Entity_Key` may identify the following canonical Document Control entities, with `Entity_ID` interpreted as the corresponding immutable entity/event key: `Document_Revisions.Document_Revision_ID`; `Document_Revision_Review_Attempts.Review_Attempt_ID`; `Document_Revision_Events.Revision_Event_ID`; `Document_Transmittals.Transmittal_ID`; `Document_Transmittal_Events.Transmittal_Event_ID`; `External_Recipients.External_Recipient_ID`; `Transmittal_Recipient_Assignments.Recipient_Assignment_ID`; `Transmittal_Recipient_Assignment_Events.Assignment_Event_ID`; `Transmittal_Receipts.Transmittal_Receipt_ID`; and `Transmittal_Recipient_Verification_Attempts.Verification_Attempt_ID`.

`Core_Execution_Operation_Journal.Entity_Key` remains restricted to `Projects`, `Modules`, `Activities`, `Tasks` and `Sub_Tasks`. RPC-originated Document Control attempts/events/receipts correlate through `Request_ID` to `API_Request_Ledger.Request_ID`. Document Control contracts do not carry `Operation_ID`; `Audit_Logs.Operation_ID` remains blank for these non-Core Execution operations and retains its existing typed Core Execution FK and conditional uniqueness rule. The shared audit row references the exact Document Control entity/event through the typed `Entity_Key` + `Entity_ID` pair; domain event rows remain distinct and append-only.

**Scope limitation:** This addendum approves only the Audit_Logs typed-entity design extension and Document Control correlation contract. It does not approve Document Control physical headers or schemas, runtime/manifest changes, live storage, TEST/DEVELOP/Production mutation, migration, deployment or Production modification. The listed Document Control entity names remain proposed logical target entities until their own contracts pass the applicable review and gates. No historical actor, Project, recipient or entity reference may be guessed.

**Status:** BINDING DESIGN EXTENSION — NOT IMPLEMENTATION AUTHORIZATION.

| DEC-019 | Approve the complete 28-resource × 9-action applicability matrix and 14-row PMO endpoint disposition as the binding target authorization design | Establishes the complete canonical resource/action applicability contract and explicit disposition of derived PMO endpoints without creating extra resource keys or actions. Preserves Project scope, source-module View checks, exact source Export unions, trusted-Administrator-only controls, and token redaction. Does not authorize grants, runtime changes, integration, migration or deployment. | BINDING — DESIGN ONLY |
| DEC-023 | Every Project must have a designated Drive folder; a Document Control Drive file reference is valid only when the exact file is accessible in the authorized execution context and membership in that Project folder is verified. | Prevents cross-Project file references and inferred folder ownership. Requires exact Project-to-folder mapping and fail-closed file/folder verification. Does not authorize moving/sharing files, live Drive access, physical schema or runtime changes. | BINDING DESIGN — NOT IMPLEMENTATION AUTHORIZATION |
| DEC-024 | Add `Projects.Drive_Folder_ID` to the logical Project contract as the required, unique, immutable mapping to the Project's designated Drive folder. | Stores the one-to-one Project-to-folder mapping on its owning Project, avoids a new registry table, and preserves exact-ID lookup. This is a logical contract amendment only; physical schema, runtime, Drive access, folder provisioning and migration remain unauthorized. | BINDING DESIGN — NOT PHYSICAL/IMPLEMENTATION AUTHORIZATION |
| DEC-025 | A real file belongs to the designated Project folder when its verified parent-ID ancestry reaches that folder; nested descendants qualify and shortcuts/third-party shortcuts are rejected as content. | Permits nested Project organization while preventing a shortcut's location from being treated as ownership of its target content. This logical membership rule does not authorize Drive API configuration/access or runtime changes; ancestry/access behavior must be proven in authorized TEST. | BINDING DESIGN — NOT IMPLEMENTATION AUTHORIZATION |

## DEC-019 — binding target authorization design approval

**Approval:** User approved the complete 28-resource × 9-action applicability matrix (252 cells) and the 14-row PMO endpoint authorization disposition on 2026-12-16.

**Binding contract:** Every matrix cell is now a binding target applicability decision under DEC-014's fixed resource namespace and nine-action vocabulary. Every PMO disposition row is binding. Derived PMO reads require the exact underlying source-module View grants and Project scope. Unified PMO digest copy/export requires the complete exact nine-source Export union, preflighted atomically. No derived PMO resource key is created. Manual digest email dispatch remains blocked because `dispatch` is not an approved action. Digest trigger configuration, System Readiness/Cutover Checklist and Audit history remain trusted-Administrator-only. Escalations, PMO Snapshots, Client Presentation publication and bearer-token management remain deferred as specified in the disposition register. Ordinary presentation metadata must not expose bearer tokens or share URLs.

**Safeguards:** Retain source-module View checks, Project assignment/scope, ownership and ancestry validation, active-state/workflow checks, trusted Administrator identity safeguards, exact-source Export preflight, and audit/locking/rollback controls. View does not imply Export. Composite reads/exports fail closed and return no partial result if any required source grant is missing.

**Scope limitation:** DEC-019 approves the authorization design baseline only. It does not create or seed Permission_Grants, modify Role_Permissions or any source permission row, implement resolver/endpoint changes, provision or access a spreadsheet, run tests, modify TEST/DEVELOP/Production, migrate data, deploy, send email, publish presentations or issue/retrieve/rotate/revoke tokens. Those actions remain subject to implementation readiness, TEST validation and separate explicit authorization.

**Status:** BINDING TARGET DESIGN — NOT IMPLEMENTATION AUTHORIZATION.

## DEC-020 — rejected document revision recovery policy

- **Date:** 2026-12-17
- **Decision:** Adopt Option C. Support both (1) a controlled reopen/resubmission path for a rejected revision and (2) creation of a new sequential revision from the latest approved predecessor.
- **Rationale:** A rejection must remain visible and auditable without permanently blocking the document-number series. Some corrections may be handled as a governed new review attempt on the same revision; substantive changes may require a new revision. Neither path may erase the rejection or corrupt revision lineage.
- **Scope:** Document Control revision lifecycle, Document_Register target schema, transition/API contracts, UI, audit history, migration exceptions and TST-DOC-002.
- **Required controls:** Preserve each rejection as an append-only review event with actor, timestamp and reason/comments. Reopening/resubmission requires an explicitly authorized transition and a recorded new attempt; it must not overwrite the prior rejection event. A new revision must receive the next valid sequence and link to the latest Approved predecessor, never to a rejected revision. Define the rule for a document with no approved predecessor, and prevent duplicate/gapped or ambiguous revision chains. Preserve all historical records and do not infer or rewrite lineage.
- **Alternatives considered:** Option A, new revision only; Option B, reopen/resubmit only; Option C, both under separate governed paths.
- **Approval:** User-selected Option C.
- **Status:** BINDING DESIGN DECISION — NOT IMPLEMENTATION AUTHORIZATION.

## DEC-021 — internal and external transmittal recipient policy

- **Date:** 2026-12-17
- **Decision:** Adopt Option C. A transmittal may be assigned to either a registered internal PMS-VRY user or a formally registered external recipient. Internal and external recipients use distinct identity, authorization and verification rules.
- **Rationale:** Document transmittals may need to reach parties outside the application while receipt must remain attributable to the actual intended recipient. A caller-supplied email address alone is not proof of assignment or identity.
- **Scope:** Document Control/transmittals, recipient identity and registration model, recipient assignment relationship, receipt API/UI, audit evidence, migration exceptions and TST-DOC-003.
- **Required controls:** Persist an explicit recipient assignment bound to the exact Project, document revision and transmittal. Internal recipients resolve to a stable active User identity and require the applicable Project authorization. External recipients must have a durable registered external-recipient identity and a separately defined, zero-additional-cost verification and authorization path; do not assume an external identity provider or paid service. Receipt must be accepted only for the exact assigned recipient after the appropriate identity proof, and must preserve actor/recipient identity, receipt time and comments as immutable audit evidence. Recipient reassignment, if permitted, is explicit, authorized and audited. Historical transmittals without reliable recipient evidence remain unassigned/unverified and must not be backfilled by guess.
- **Alternatives considered:** Option A, internal registered users only; Option B, internal plus formally registered external recipients; Option C, both with distinct authorization and verification.
- **Approval:** User-selected Option C.
- **Status:** BINDING DESIGN DECISION — NOT IMPLEMENTATION AUTHORIZATION.


## DEC-022 — multiple independently receipted transmittal recipients

- **Date:** 2026-12-17
- **Decision:** A single transmittal may be assigned to multiple recipients. Each recipient has a distinct assignment and an independent receipt record. A transmittal with one recipient is the valid single-recipient case of this model.
- **Rationale:** Supports controlled distribution to several internal and external parties without duplicating the transmittal, while ensuring that one party's acknowledgement never implies receipt by another.
- **Scope:** Document Control transmittal lifecycle, recipient identity/registration, assignment history, issue controls, receipt evidence, read APIs/UI, migration exceptions and TST-DOC-003.
- **Required controls:** Each assignment resolves to exactly one registered internal User or external recipient; the transmittal may have multiple assignments. The recipient set is finalized before issue and is immutable after issue. Corrections after issue require an explicit cancellation/supersession and a newly issued transmittal, not silent addition/removal. Each assignment may have at most one accepted receipt; receipt evidence is append-only and tied to that exact assignment. Reassignment before issue is audited; after issue, use cancellation/supersession and reissue. Failed/denied proof attempts are security/audit events, not accepted receipts. Internal and external identity/authorization paths remain distinct. Historical recipient assignments are never inferred.
- **Alternatives considered:** Exactly one recipient per transmittal; multiple recipients sharing one receipt; multiple recipients with independent receipts. Selected: multiple recipients with independent receipts.
- **Approval:** User instructed to proceed with the assistant's recommendation.
- **Status:** BINDING DESIGN DECISION — NOT IMPLEMENTATION AUTHORIZATION.


## DEC-023 — designated Project Drive folder membership

- **Date:** 2026-12-17
- **Decision:** Every Project must have one exact designated Drive folder. A Document Control `Drive_File_ID` is valid only when the file exists, is accessible in the authorized application/actor contexts, and membership in the folder designated for that exact `Project_ID` is verified. Missing or ambiguous folder mapping, inaccessible file/folder, unavailable Drive service or failed membership check must fail closed.
- **Rationale:** A Project-scoped document reference must not resolve to a file from another Project or rely on caller-supplied names/paths. Exact folder membership supplies a Project boundary in addition to actor and application access checks.
- **Scope:** Document Control Drive file validation, Project-to-folder mapping, revision creation/review/approval/issue gates, migration exceptions and TST-DOC-002/003.
- **Required controls:** Resolve by exact `Project_ID` → designated folder ID and exact `Drive_File_ID`; never infer a folder by its name, create/move/copy a file, or change sharing as a side effect. Verify actor and effective application access independently; owner-context lookup alone is insufficient proof of actor access. Preserve historical references without a provable Project-folder mapping as unresolved exceptions. DEC-024 records the logical mapping field; DEC-025 closes nested-folder and shortcut semantics. Supported API/access checks remain to be proven before implementation.
- **Approval:** User selected “Require a designated Project folder and verify membership” on 2026-12-17.
- **Status:** BINDING DESIGN DECISION — NOT IMPLEMENTATION AUTHORIZATION.


## DEC-024 — store the designated Drive folder ID on Projects

- **Date:** 2026-12-17
- **Decision:** Add logical field `Projects.Drive_Folder_ID`, required for every Project, unique across Projects and immutable after assignment. The exact value identifies the designated Drive folder from DEC-023. Resolve only by exact `Project_ID`; never infer a folder from a name or path.
- **Rationale:** A Project has one designated folder, so storing the external reference on its owning Project is the smallest target model and avoids an additional mapping table/relationship. It also avoids broadening the DEC-018 audit discriminator with a new registry entity.
- **Scope:** Logical Project contract, Project creation/provisioning, Document Control Drive membership checks, migration exceptions, and TST-DOC-002/003.
- **Required controls:** Each Project's folder ID is verified as an existing Drive folder and distinct from every other Project's folder. New Projects cannot become active without an exact designated folder ID. Existing Projects without evidence-backed mappings remain unresolved and Document Control is blocked for them; no folder is guessed or automatically created. Once assigned, the mapping cannot be changed after any Document Revision exists except through a separately approved migration/rebinding plan; no document is moved/copied and no sharing is changed as a side effect. Membership semantics are defined by DEC-025. This logical amendment does not change the approved physical 14-table JSON/header package or authorize its initialization.
- **Approval basis:** The user delegated the folder-mapping storage choice to the Project Manager/technical lead on 2026-12-17; selected the single `Projects.Drive_Folder_ID` logical field as the minimal one-to-one model.
- **Status:** BINDING LOGICAL DESIGN — PHYSICAL SCHEMA AND IMPLEMENTATION NOT AUTHORIZED.


## DEC-025 — exact Project-folder descendant and shortcut semantics

- **Date:** 2026-12-17
- **Decision:** A real Drive file is a member of a Project folder when its exact, unambiguous, cycle-free parent-ID chain reaches that Project's `Drive_Folder_ID`; nested descendants qualify. Drive shortcuts and third-party shortcuts do not qualify as document content, regardless of the location of either the shortcut or its target.
- **Rationale:** Parent-ID ancestry gives nested Project folder structures a checkable boundary while preventing a link located inside one Project folder from asserting ownership of content stored elsewhere. Google describes Drive shortcuts as metadata-only links with a target ID and inherited parent ACL; they are not the target content.
- **Scope:** DEC-023 membership validation, Document Control revision lifecycle, migration exception classification, and TST-DOC-002/003.
- **Required controls:** Verify every ancestor lookup; fail closed on inaccessible, missing, ambiguous or cyclic ancestry. Reject shortcut MIME types including `application/vnd.google-apps.shortcut` and `application/vnd.google-apps.drive-sdk`. Do not follow shortcuts as a substitute for membership and do not move/copy files or change sharing.
- **Approval basis:** The user delegated programme and technical decisions to the assistant on 2026-12-17; selected as the bounded fail-closed design.
- **Status:** BINDING DESIGN DECISION — NOT IMPLEMENTATION AUTHORIZATION.


## DEC-026 — reuse existing source; finalize design without feature expansion — 2026-12-17

| DEC-026 | Reuse the existing PMS-VRY source-code capabilities, parameters and structures as the product baseline; finalize only the design/implementation contracts and repair evidence-backed essential defects. Do not add new features, tables, modules, roles, workflows, integrations or advanced controls absent a demonstrated essential requirement or safety blocker. | The current source already contains the basic project-management and reporting structures. The user's objective is a practical project-management application with clear client presentation, not another expansion of feature scope. Reuse reduces complexity, preserves existing work and supports the zero-additional-cost constraint. | BINDING — USER-DIRECTED PRODUCT SCOPE |

**Scope and safeguards:** DEC-026 supplements but does not supersede DEC-001 through DEC-025. The five-level hierarchy, approved permission and audit contracts, historical ID/data preservation, no guessed mappings, zero-cost rule, TEST-before-Production and explicit Production authorization remain binding. Advanced Document Control expansion remains deferred/proposal-only and must not block the core baseline. This decision does not authorize runtime schema changes, live data, TEST provisioning/mutation, migration or deployment.


## DEC-028 — sequential WP-01 to WP-08 closure followed by WP-09 live TEST acceptance — 2026-12-19

- **Decision:** Manage the PPCS programme in a sequential, dependency-led order. Complete and evidence-close WP-01 through WP-08 before starting WP-09, which is dedicated to live-environment testing, verification and formal acceptance.
- **Approved sequence:** WP-01 Architecture and hierarchy; WP-02 Security and permissions; WP-03 Database schema and data dictionary; WP-04 Data migration and reconciliation; WP-05 Backend and business workflows; WP-06 Reporting, exports and integrations; WP-07 Frontend and user experience; WP-08 Testing and deployment readiness; WP-09 Live testing, verification and acceptance.
- **WP-08 boundary:** Offline/non-live automated regression, component and contract tests, test planning, environment/test-data readiness, security/readiness review and deployment/rollback preparation.
- **WP-09 boundary:** Authorized Apps Script/Sheets integration and end-to-end testing in isolated TEST; role and Project-scope verification; authorized migration validation; data-integrity and recovery verification; user acceptance, defect retest and formal acceptance evidence.
- **Rationale:** Separating pre-live package closure from live TEST acceptance provides a clear sequence, prevents offline test success from being mistaken for live acceptance, and reduces cross-package rework and premature environment activity.
- **Controls:** WP-09 may start only after WP-01–WP-08 meet their exit criteria, dependencies are resolved or formally accepted, and TEST access/actions are separately authorized. “Live testing” does not mean Production. No Production access, migration, data mutation or deployment is authorized by this decision. Production requires separate explicit user authorization.
- **Execution method:** Work one package at a time in the approved order. Perform only necessary dependency checks or evidence-backed corrections in other packages; reuse verified existing work and do not repeat it. Keep all nine package statuses current in each programme report, with status, progress summary, outstanding work and next milestone; use TO BE VERIFIED where evidence is absent.
- **Immediate next step:** Start WP-01 baseline verification and closure planning. Existing WP-03 work is preserved but is not the default active workstream unless WP-01 dependency evidence requires it.
- **Approval:** User-directed and approved in conversation on 2026-12-19.
- **Status:** BINDING PROGRAMME EXECUTION DECISION; no implementation, TEST, migration or Production authorization.


## DEC-029 — WP-01 logical architecture and hierarchy design freeze — 2026-12-19

- **Decision:** Adopt the integrated WP-01 logical architecture contract in `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md` and `WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md` as the binding logical design baseline for PPCS. This includes the five-level hierarchy, 100% scope rule, terminal work-package semantics, separation of WBS hierarchy from typed schedule precedence, Project calendar/baseline version rules, Project/optional Module Milestone boundary, progress/quantity/acceptance/EVM anti-double-counting rules, lifecycle consistency and historical exception preservation.
- **Milestone boundary:** Retain Project-owned Milestones with optional same-Project Module scope and existing baseline/forecast/actual dates/status. Do not add a direct terminal-work-package FK, new milestone node type or CPM milestone workflow in the current baseline. Any future extension requires a separately evidenced scope decision.
- **Rationale:** The design reuses the existing audited schedule graph, calendar, baseline, milestone, hierarchy, progress, quality and EVM contracts; applies recognized project-management/WBS/scheduling/EVM practices; and avoids adding entities or workflows without an essential requirement. Terminal Activity/Task/Sub-Task nodes provide the measurable work-package basis; parents with children remain summary-only. Existing historical exceptions are preserved for evidence-based downstream reconciliation.
- **Traceability:** Current-register identity verification confirms 17/17 WP-01 finding assignments, 18/18 WP-01 acceptance assignments and 18/18 XWP records. WP-08 owns offline test execution; WP-09 owns live TEST execution only for explicitly required scenarios after WP-01–WP-08 closure and separate TEST authorization. All global finding/test/XWP/component statuses remain unchanged.
- **Approval basis:** Technical design accepted under the existing Decision authority rule (technical recommendations proceed within binding constraints) and the previously recorded delegation of programme/technical decisions. No additional user approval is inferred for implementation, live TEST, migration or Production actions.
- **Scope and safeguards:** This freezes logical architecture only. It does not approve physical schema changes, source implementation, migration, live data access/mutation, TEST provisioning or execution, deployment, or Production access. WP-03 owns physical schema; WP-04 owns migration mapping/preflight; WP-02/05/06/07/08 own their respective downstream implementation and offline evidence. WP-09 remains last and separately authorized.
- **Status:** BINDING LOGICAL DESIGN — WP-01 DESIGN CLOSED; DOWNSTREAM IMPLEMENTATION AND ACCEPTANCE REMAIN OPEN.


## DEC-030 — weighted progress endpoint rollback safety after engine completion — 2026-12-20

- **Decision:** The public weighted-progress endpoint must not perform unconditional whole-record rollback after the progress engine has completed. It must not manufacture an expected-after image by rereading rows after the engine returns, because an intervening manual Sheet edit could be mistaken for an engine write.
- **Failure handling:** The progress engine remains responsible for conditional compensation of its own failed writes. If the engine completes and the endpoint's subsequent audit write fails, the endpoint must refuse unsafe outer rollback and report an explicit audit-transaction failure/recovery note. If the engine itself fails after the endpoint changed `Progress_Method`, restore only that field and only when its current value still equals the endpoint's requested value; otherwise refuse restoration.
- **Rationale:** Preserving concurrent/manual changes is safer than falsely claiming atomic rollback or overwriting a field whose provenance cannot be established. The resulting audit-failure state is explicitly non-atomic and remains an acceptance gap.
- **Scope:** This is an offline source correction and design control only. It does not authorize live Apps Script/Sheets access, isolated TEST execution, migration, deployment or Production changes.
- **Status:** BINDING SOURCE-SAFETY RULE; endpoint runtime matrix and isolated TEST evidence remain OPEN.
