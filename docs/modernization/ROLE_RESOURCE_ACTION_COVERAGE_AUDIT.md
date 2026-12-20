# Role / Resource / Action Coverage Contract — Source Audit

**Date:** 2026-12-14  
**Branch:** `modernization/control-baseline`  
**Status:** CURRENT SOURCE RECONCILED; DEC-014 BASE RESOURCE NAMES BINDING; ROLE GRANTS AND ACTION APPLICABILITY OPEN  
**Related controls:** DEC-008, DEC-009, DEC-013; `ROLE_PERMISSION_CONTRACT_AUDIT.md`; `ROLE_PERMISSION_PREFLIGHT_SPEC.md`; `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md`; DEP-073, DEP-100, DEP-101, DEP-102

## 1. Purpose and decision boundary

This artifact reconciles the seven source-defined roles against the current resource registry and action vocabulary. It distinguishes:
- **Source ceiling**: what the current hard-coded `getRolePermissionCeiling_()` returns.
- **Resource/action applicability**: whether the current source exposes a permission concept for the resource/action.
- **Target grant**: a future, explicitly reviewed role/resource/action value.

The source ceiling is evidence of current behavior only. It is **not** an approved target grant matrix. DEC-014 binds the 28-resource base namespace. No role mapping, PMO candidate resource addition, candidate action addition, permission schema extension or migration is approved by this source-coverage audit.

## 2. Canonical source registries

Source file: `Security.gs`, blob SHA `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`.

The seven exact roles in `REQUIRED_SYSTEM_ROLES` are:
1. Administrator
2. Project Director
3. Project Manager
4. Assistant Project Manager
5. Management
6. Project Team Member
7. Client

The 27 exact current `SYSTEM_MODULES` resource keys are:
`Portfolio`, `Projects`, `WBS_Schedule`, `WBS_Structure`, `Schedule_Activities`, `Dependencies`, `Gantt_Chart`, `Progress`, `Milestones`, `Deliverables`, `Permits`, `Risks`, `Issues`, `Repository`, `Weekly_Reports`, `Team_Workload`, `Approvals`, `Change_Management`, `Action_Register`, `Meeting_Management`, `Document_Control`, `Quality_Management`, `Procurement_Logistics`, `Financial_Monitoring`, `Excel_Import_Export`, `Users_Admin`, `Audit_Logs`.

The seven current actions are `view`, `create`, `edit`, `delete`, `approve`, `import`, `export`. The current `Role_Permissions` manifest has corresponding `Can_View`, `Can_Create`, `Can_Edit`, `Can_Delete`, `Can_Approve`, `Can_Import`, `Can_Export` columns.

DEC-013 additionally requires distinct `archive` and `restore` actions, but neither is present in the current source action list or Role_Permissions manifest. The PMO proposal adds only a candidate `dispatch` action for manual digest email; it is not present in current source or schema.

## 3. Seven-role source-ceiling matrix

The matrix below describes current source ceilings, not desired or approved grants.

| Role | Current source ceiling by resource |
|---|---|
| **Administrator** | All seven current actions on all 27 resources in the hard-coded ceiling. Effective global authority is nevertheless identity-gated: the authenticated account must be on the trusted Administrator allowlist. The permission row is not the source of trusted global authority. |
| **Project Director** | All seven current actions on every resource except `Users_Admin` and `Audit_Logs`, which are denied by the ceiling. |
| **Project Manager** | Same current ceiling as Project Director. |
| **Assistant Project Manager** | Same current ceiling as Project Director. |
| **Management** | `view` only on `Portfolio`, `Projects`, `WBS_Schedule`, `WBS_Structure`, `Schedule_Activities`, `Dependencies`, `Gantt_Chart`, `Progress`, `Milestones`, `Deliverables`, `Permits`, `Risks`, `Issues`, `Repository`, `Weekly_Reports`, `Team_Workload`, `Approvals`, `Change_Management`, `Action_Register`, `Meeting_Management`, `Document_Control`, `Quality_Management`, `Procurement_Logistics`, `Financial_Monitoring`. All other resources/actions are denied by the current ceiling. |
| **Project Team Member** | `view` only on `Portfolio`, `Projects`, `WBS_Schedule`, `Gantt_Chart`, `Team_Workload`, `Milestones`, `Deliverables`, `Document_Control`. `view/create/edit` on `Schedule_Activities`, `Dependencies`, `Permits`, `Risks`, `Issues`, `Repository`, `Weekly_Reports`, `Approvals`, `Change_Management`, `Action_Register`, `Meeting_Management`, `Quality_Management`. `Progress` has `view/create/edit/export`. All other combinations are denied by the current ceiling. |
| **Client** | `view` only on `Portfolio`, `Projects`, `WBS_Schedule`, `WBS_Structure`, `Schedule_Activities`, `Dependencies`, `Gantt_Chart`, `Progress`, `Milestones`, `Deliverables`, `Permits`, `Risks`, `Issues`, `Repository`, `Weekly_Reports`. All other resources/actions are denied by the current ceiling. |

### Interpretation

- The three project leadership roles currently share a broad ceiling. This is not evidence that every endpoint should be available to each role; endpoint-specific invariants and DEC-008/009 resource decisions remain to be reconciled.
- The current Management and Client ceilings are read-only but differ in resource coverage.
- The Project Team Member ceiling has resource-specific create/edit/export differences and must not be flattened to a generic role template.
- A configured row can only reduce the current ceiling. The resolver currently treats a missing row as inheriting the ceiling and silently uses last-row-wins for duplicate normalized pairs; these are existing defects/constraints, not target behavior.
- The current ceiling grants all seven actions to the Administrator role label, but trusted global authority is separately gated by trusted identity. Do not use an Administrator Role_Permissions row as authority evidence.

## 4. Resource/action applicability disposition

### Current registry

For the 27 current resources, the current source exposes the seven-action vocabulary globally. Applicability is **not** the same as a role being allowed: each role/resource combination is constrained by the ceiling summarized above, then by configured flags, Project assignment, ownership, approval segregation and endpoint-specific checks.

No blanket assertion is made that every action is semantically appropriate for every resource. The current source registry does not contain a resource-specific action applicability map. Therefore the target contract must add an explicit per-resource applicability classification before any role grants are approved. In particular:
- `archive` and `restore` are mandatory separate lifecycle actions for `Projects`, `Modules`, `Activities`, `Tasks` and `Sub_Tasks` under DEC-013; they are not aliases for `edit`.
- `dispatch` is a candidate action for `PMO_Digest` only, pending approval.
- unsupported action/resource combinations must deny and be reported, not inferred from a broad role ceiling.

### Proposed PMO resources (not current registry entries)

| Candidate resource | Candidate actions | Disposition |
|---|---|---|
| `PMO_Alerts` | `view` | Proposal only |
| `PMO_Digest` | `view`, `dispatch` | Proposal only; dispatch is the sole proposed new common action |
| `PMO_Escalations` | `view`, `create`, `edit` | Proposal only |
| `PMO_Snapshots` | `view`, `create` | Proposal only |
| `PMO_Cross_Module_Work` | `view` | Proposal only; source-module View checks remain independently mandatory |
| `Client_Presentations` | `view`, `create` | Proposal only; ordinary View must not disclose bearer credentials |
| `Client_Presentation_Tokens` | `view`, `edit`, `archive` | Proposal only; separate token retrieval/rotation/revocation from deck metadata |
| `PMO_Digest_Trigger` | Trusted-Administrator-only configuration | Keep outside ordinary project-role grants unless a separate decision changes this safeguard |
| `System_Readiness` | Trusted-Administrator-only by default | A redacted project-scoped View requires separate data-classification review |

No candidate PMO resource currently exists in `SYSTEM_MODULES`; no candidate PMO role/action grants can be inferred from the current role ceilings.

## 5. Required deny-by-default coverage report

The existing `ROLE_PERMISSION_PREFLIGHT_SPEC.md` defines the read-only snapshot preflight. This coverage contract extends its expected registry inputs; it does not authorize a live read or preflight run.

For each approved schema/registry version, the deterministic report must evaluate the Cartesian coverage of:
- each approved configurable role (trusted Administrator is handled separately);
- each approved resource;
- each resource's explicitly applicable action set.

Report and deny the affected pair/action for:
1. Missing role/resource row.
2. Duplicate normalized `Role_Name + Module_Name` rows (quarantine the whole pair).
3. Blank/unknown role or resource key, including stale aliases not explicitly versioned.
4. Missing, duplicate or unexpected action columns.
5. Blank or malformed Boolean values; accept only Boolean true/false or exact trimmed case-insensitive `TRUE` / `FALSE`.
6. A grant for an action marked unsupported for that resource.
7. A role/resource/action present in data but absent from the approved registry.
8. Duplicate or malformed `Permission_ID` values that make the target row ambiguous.
9. Drift between approved role/resource/action registry versions and the snapshot header/data.

The report must include stable exception codes, severity, row numbers and Permission_ID references, normalized identity, action, observed-value category, deterministic input fingerprint and required human disposition. It must not mutate, normalize, reorder, merge or delete source rows. Duplicate historical rows remain preserved and quarantined until a documented human decision.

A clean structural report does not approve grants, prove endpoint authorization, or waive independent project assignment, source-module View, ownership, active/archived Project, approval-segregation or trusted-Administrator checks.

## 6. Decisions still open

1. Approve or revise the candidate PMO resource keys and per-resource action applicability.
2. Decide whether to add `Can_Dispatch` after approving `PMO_Digest.dispatch`.
3. Define the explicit initial role mapping for each approved resource/action. DEC-013 Archive/Restore role mapping remains unapproved; do not copy Edit values.
4. Approve the target Role_Permissions schema evolution, including Archive/Restore fields and any approved dispatch field.
5. Define the audited Administrator write API and UI contract; current Administrator matrix is read-only and the current template truncates columns with `slice(0, 8)`.
6. Resolve how missing role/resource rows are created without granting implicit access, while preserving historical rows and audit evidence.

## 7. Non-actions and verification boundary

- No live Role_Permissions rows were read.
- No Develop, TEST or Production spreadsheet was accessed.
- No permission seed, row mutation, schema update, Script Property, trigger, application source or UI was changed.
- No tests or preflight were run.
- No role grant or candidate resource/action was approved.
- Project assignment, source-module View, ownership, approval segregation and trusted-Administrator controls remain independent requirements.


## 8. First endpoint/page-gate applicability pass — 2026-12-14

Additional source evidence:
- `Code.gs` blob SHA `0531ce3706fa77fa894a5bec81caea1532874b84`.
- `Security.gs` blob SHA `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`.
- `index.html` blob SHA `99db8255043f6a05628e4c6732a2efb227a7a30f`.
- `Presentation.html` blob SHA `532129a64ec145e9335c2243fecc9a6356a529ba`.

### PMO privileged-role guard

`assertPrivilegedManagementRole_()` authenticates the caller, enforces Project assignment when a Project ID is supplied, and then hard-denies every role except Administrator, Project Director, Project Manager and Assistant Project Manager. It does not consult a resource/action grant. The guard is used by PMO alerts, schedule risk, digest build/dispatch/status, escalation read/upsert, snapshot/template read/capture, cross-module work, system readiness and Client Presentation scope/generation endpoints.

Disposition:
- The Project assignment check is an independent invariant and must remain.
- The trusted Administrator identity check remains independent for global/system operations.
- The fixed four-role business allowlist is a second, non-configurable role ceiling. For ordinary project-scoped business capabilities it conflicts with DEC-009's configurable resource/action model unless each exclusion is justified as an independent invariant.
- Digest trigger configuration remains separately protected by `isPhase17Admin_()`; do not convert it to an ordinary project grant.
- The exact proposed PMO resource/action mapping remains pending review; this pass does not grant access to Management, Project Team Member or Client.

### WBS role-only UI gate

`apiGetWbsData` sets `canManageWbs` from `isPrivilegedProjectRole_(ctx.role)`, rather than an effective `WBS_Structure` permission. Both templates use that Boolean to show/hide WBS structure controls and to guard edit helpers. The same UI flag controls archive/delete buttons in `index.html`; the Presentation template's rendered action set differs in places. Backend WBS action authorization separately delegates to `assertPermission_('WBS_Structure', action, projectId)`.

Disposition:
- Replace the role-name-derived UI capability with server-provided effective resource/action capabilities when DEC-008/009 implementation is authorized.
- Keep backend action checks authoritative; UI hiding is not authorization.
- Archive and Restore must use the distinct DEC-013 actions, not the current role-only capability or Edit.
- Compare both templates for action parity as part of the eventual implementation acceptance tests.

### Page access

`getRolePageAccess_()` remains a separate role-name-based page map. It grants page visibility based on `knownRole`, privileged role, Management, or Client classifications; it is not derived from the effective resource View grants. `assertPageAccess_()` is called directly by the Project Register API, while most page navigation uses the returned `ctx.pageAccess` object in the templates. This is a separate page/resource policy layer and must be reconciled against the approved resource registry; it cannot be treated as proof of backend action authorization.

### Current scope of this pass

This is a targeted first pass over the privileged PMO guard and WBS/page role gates, not a complete endpoint-to-resource matrix for all 27 current resources. It does not resolve the remaining endpoint guard, page consumer or role mapping inventory. No source, UI, permission row or schema was changed; no tests or live data access occurred.


## 9. High-risk endpoint authorization reconciliation — 2026-12-14

Source evidence:
- `Code.gs` blob SHA `0531ce3706fa77fa894a5bec81caea1532874b84`.
- `Security.gs` blob SHA `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`.

### 9.1 Project lifecycle: Edit currently authorizes Archive and Restore

- `apiArchiveProject()` calls `assertPermission_('Projects', 'edit', projectId)` for both archive and restore branches.
- `apiUpdateProject()` also calls `Projects.edit`.
- `assertPermission_()` explicitly exempts the entire `Projects` resource from the archived-Project write block, with a comment that the exception is needed for restore. That exemption also permits ordinary `Projects.edit` operations against an archived Project.
- This conflicts with DEC-013: lifecycle must be `Projects.archive` and `Projects.restore`, separate from `Projects.edit`. The archived-project exception must be narrowed to the restore path only; ordinary edits must remain blocked while archived.
- Preserve existing assignment, lock, audit and restoration-status behavior. Do not map current Edit flags to Archive/Restore.

### 9.2 WBS lifecycle: archive/restore currently use Edit plus a fixed role guard

- `apiSetWbsRecordArchived()` calls `assertPrivilegedWbsRole_(projectId, 'edit')`.
- `assertPrivilegedWbsRole_()` requires Project assignment, applies the four-role privileged allowlist, then checks `WBS_Structure.edit`.
- The same endpoint handles both archive and restore through `archiveFlag`; the permission action is not differentiated.
- DEC-013 now requires `Modules.archive` / `Modules.restore`, `Activities.archive` / `Activities.restore`, `Tasks.archive` / `Tasks.restore`, and `Sub_Tasks.archive` / `Sub_Tasks.restore` as distinct canonical entity actions. The fixed role guard must be reconciled with DEC-009, while Project assignment and ancestry/reference-integrity checks remain independent invariants.

### 9.3 Portfolio CSV export uses Projects.export, not resource-specific export grants

- `apiExportScopedDatasetCsv()` handles the portfolio/default branch by calling `assertPermission_('Projects', 'view', pid || null)`, then checks `Projects.export` unless the caller is an admin/global viewer.
- It exports the portfolio Project summary only, so this is a distinct `Projects.export` capability and should be explicit in the resource/action contract; it must not be confused with exports of module data.
- The export is filtered to global-viewer or assigned Project IDs. Retain that scope and audit logging. The current code does not demonstrate a separate Portfolio.export check.

### 9.4 PMO snapshots and escalations: broad Projects grants do not prove source-module access

- `apiGetEscalationsData()` uses the privileged-role guard plus `Projects.view`, then returns stored escalation rows and derives candidate alerts from alert-threshold and schedule-risk readers. Those readers also use the fixed privileged-role guard, not dedicated resource View grants or a visible per-source-module View matrix.
- `apiUpsertEscalationItem()` uses `Projects.edit` for both creation and update, despite checking whether the escalation exists and choosing CREATE vs UPDATE audit events.
- `apiGetSnapshotsAndTemplatesData()` uses the privileged-role guard plus `Projects.view`, filters rows by Project assignment, and returns snapshot records. It does not establish that the caller has View access to each source module represented in the snapshot.
- `apiCapturePmoSnapshot()` uses `Projects.edit` for a state-creating capture. The persisted snapshot contains Financial Monitoring and alert/escalation metrics. The capture/read authorization contract should be explicit and must retain exact Project/portfolio scope, source-module View eligibility, contributor-set consistency, provenance and idempotency requirements already tracked in DEP-078/079/080/087/100.
- Do not infer snapshot or escalation access from Projects View/Edit alone. A dedicated PMO grant, if approved, supplements rather than replaces each source-module View and Project-scope check.

### 9.5 Procurement / Financial legacy resource aliases

- Procurement and Financial writers/deleters call `assertPermission_()` using `Procurement` and `Financials`.
- `assertPermission_()` currently aliases those values to `Procurement_Logistics` and `Financial_Monitoring`, so the calls resolve today; the alias layer does not justify keeping stale resource names in endpoint code.
- The shared export resolver tries canonical keys first for Procurement and Financial exports, then legacy aliases. Its final fallback to `Projects.view` is limited to Administrator/global-viewer contexts.
- Canonicalize endpoint resource identifiers to `Procurement_Logistics` and `Financial_Monitoring` in a later controlled implementation, remove legacy aliases only after a source-wide call-site and compatibility check, and retain existing project assignment, record ownership and audit behavior. Do not interpret this finding as evidence that ordinary roles currently bypass the canonical resource grants.

### 9.6 Resource-specific applicability status

| Resource/action | Current source evidence | Target classification |
|---|---|---|
| `Projects.view/create/edit` | Project read/create/update endpoints | Applicable; lifecycle excluded from Edit |
| `Projects.archive/restore` | One endpoint currently uses Edit for both | Required distinct DEC-013 actions; role mapping open |
| `Projects.export` | Portfolio CSV branch checks Projects.export | Applicable to portfolio summary export; preserve assignment filter |
| `WBS_Structure.edit` | WBS structure edit and current archive/restore guard | Applicable to edit only |
| Canonical entity lifecycle actions | One source endpoint currently uses a shared Edit gate for archive and restore | Required distinct Modules/Activities/Tasks/Sub_Tasks Archive and Restore actions; role mapping open |
| `Procurement_Logistics.view/create/edit/delete/export` | Data reader, writer, deleter and CSV export | Applicable; source still has legacy call-site aliases on write/delete |
| `Financial_Monitoring.view/create/edit/delete/export` | Data reader, writer, deleter and CSV export | Applicable; source still has legacy call-site aliases on write/delete |
| Candidate PMO resources | PMO endpoints still use Projects grants plus fixed role guard | Proposal only; add no grant until source-module checks and scope contract are explicit |

This table is limited to the inspected high-risk endpoints; it is not a declaration that all 27 resources have complete action applicability closure.

### 9.7 Implementation boundary

All findings above are source-level audit results. No application code, permission schema, live permission row, spreadsheet, Script Property, trigger, TEST or Production resource was changed or read. No tests, preflight or migration were run. Remediation requires a separately approved implementation plan and isolated TEST authorization.


## 10. Direct backend permission-call inventory and module-filtered composite readers — 2026-12-14

### 10.1 Static inventory result

A source scan of `Code.gs` SHA `0531ce3706fa77fa894a5bec81caea1532874b84` found **67 direct `assertPermission_()` call sites across 56 enclosing functions**. This is a syntactic inventory, not a count of unique API endpoints or all authorization gates. It includes dynamic action arguments and helper calls; it excludes indirect checks through `assertPrivilegedManagementRole_()`, `assertPrivilegedWbsRole_()`, `assertScheduleActivityPermission_()`, `resolvePhase10PermCtx_()`, `isPhase17Admin_()`, page gates and other helper layers.

Directly represented resource/action areas include:
- `Users_Admin`: create, edit, view.
- `Projects`: view, create, edit; portfolio summary export is separately checked through the resolved `Projects.export` flag.
- `Portfolio.view`.
- `WBS_Schedule`: view, edit, approve.
- `WBS_Structure`: dynamic action through the privileged WBS helper.
- `Schedule_Activities`: dynamic action plus edit.
- `Dependencies`: create/edit.
- `Gantt_Chart.view`.
- `Quality_Management.view` and registry-configured actions.
- `Progress`: view, create/edit, approve.
- `Weekly_Reports`: create/edit/delete.
- `Team_Workload`: view, create/edit/delete/export.
- `Procurement_Logistics` and `Financial_Monitoring`: view; writer/deleter call sites use aliases `Procurement` / `Financials`; export resolver tries canonical keys first.
- Registry-configured Project Controls modules include Risks, Issues, Permits, Repository, Approvals, Change_Management, Action_Register, Meeting_Management, Document_Control and other configured modules.
- PMO endpoints mostly reuse `Projects.view/edit` with the fixed privileged-role guard; see section 9.

The 67 call sites must not be mistaken for complete coverage: API v2 dispatch, idempotent replay, dedicated administrator guards, helper-internal checks and template-side gates require separate inspection.

### 10.2 Positive composite-reader patterns

The following current readers already apply source-module View checks after authenticating the Project context. Preserve these patterns and make them part of the target contract:
- `apiGetProjectOverviewData()`: `Projects.view` establishes Project context; schedule, milestones, risks, issues, deliverables and weekly reports are conditionally read according to their own View permissions.
- `apiGetPortfolioData()`: Portfolio View establishes the portfolio context; each embedded module summary is gated by its own View permission and Project visibility/assignment.
- `apiGetExecutiveDashboardData()`: Projects View establishes visible Project IDs; workload, financial, procurement, progress and weekly-report contributors are each gated by their respective View grants.
- `apiGetProjectControlsInputs()`: Projects View establishes the Project context; schedule, milestones, risks, issues, financial and quality source tables are conditionally read using their own View grants.
- `apiGetProjectControlRegistry()`: the configured resource View is checked, and WBS references are returned only when WBS_Schedule View is present.
- `apiGetPortfolioControlsSummary()`: obtains the portfolio context and conditionally reads each source module according to its View permission.

These are useful positive patterns but do not prove every composite endpoint is correct. The PMO readers in section 9 remain inconsistent with this pattern.

### 10.3 Other direct endpoint observations

- `apiGetProjectModuleReportData()` uses the module-specific `export` action for the selected module and conditionally returns Project details only when Projects View is available. Project Team Member Progress exports are further filtered to the submitting actor.
- `apiGetRoleAccessAdminData()` starts with Projects View but only returns role-permission rows and user assignments when its separate Administrator predicate is true. The endpoint is read-only; it is not an Administrator permission-write API.
- `apiGetProjectControlsInputs()` returns null for module datasets where View is not granted; it does not treat a hidden UI tab as authorization.
- `apiGetProjectOverviewData()` and other composite readers should be tested for consistent behavior when one source-module View grant is removed while Project View remains.

### 10.4 Remaining scope

This scan does not yet map all 56 functions to both templates, enumerate every indirect permission resolver in all server-side files, or classify every action as applicable/unsupported for all 27 resources. It is the backend inventory baseline for the next consumer-parity pass. No source/schema/permission rows/spreadsheets changed; no live data, tests or preflight were used.

## 11. Project Controls registry and composite-reader consumer pass — 2026-12-14

### 11.1 Source and configuration evidence

Reviewed current source:
- `Code.gs` SHA `0531ce3706fa77fa894a5bec81caea1532874b84`
- `Security.gs` SHA `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`
- `index.html` SHA `99db8255043f6a05628e4c6732a2efb227a7a30f`
- `Presentation.html` SHA `532129a64ec145e9335c2243fecc9a6356a529ba`

A cross-file static scan reconfirmed 67 direct `assertPermission_()` call sites across 56 enclosing functions in `Code.gs`. The same scan found additional direct checks in other server-side files: 40 references across 20 functions in `Governance.gs`, one internal resolver reference in `Security.gs`; the inspected `EVM.gs`, `ChangeSet.gs` and `Database.gs` also contain references. These are source-reference counts, not unique endpoint counts; nested helper calls and indirect gates still require semantic classification.

### 11.2 Registry endpoint contract

`CONTROLS_REGISTRY_CONFIG` maps seven registry keys to resource, ID column and physical tab:
- Milestones → `Milestones`
- Deliverables → `Deliverables`
- Permits → `Permits`
- Risks → `Risks`
- Issues → `Issues`
- Repository → `Repository` (physical tab `Repository_Links`)
- Approvals → `Approvals`

The shared endpoints implement these actions:
- `apiGetProjectControlRegistry()`: `cfg.module.view`; returns Project-filtered records and effective create/edit/delete/approve booleans. WBS reference options are returned only when the caller also has `WBS_Schedule.view` (or is trusted Administrator).
- `apiSaveProjectControlRecord()`: selects `create` for a new record and `edit` for an existing ID; validates Project ownership on update and active-Project state before writing/auditing.
- `apiDeleteProjectControlRecord()`: checks `delete`, active-Project state, record Project ownership and governed-reference/deletion safeguards before deletion/audit.

The shared registry path does not itself perform an Approve action. The read response includes an `approve` Boolean, but the reviewed `index.html` registry UI does not consume `permissions.approve`; do not infer an approval workflow from this unused response field. The separate governance approval endpoints require their own resource/action classification.

### 11.3 Target UI consumer evidence

`index.html` exposes the seven registry tabs and calls the three shared endpoints. The registry shell displays its entry form when Create or Edit is present; it displays Edit and Delete row controls only when their respective returned flags are true. The server independently chooses Create versus Edit from the submitted record ID and enforces Delete, so the UI flags are presentation gates, not the security boundary.

The legacy `Presentation.html` contains a parallel copy of the registry UI but is now a user-confirmed removal candidate (see SESSION_HANDOFF.md). It is not a target UI to preserve. Its observed registry table differs from `index.html` in the reviewed path (the index template includes a View action; Presentation's row renderer exposes Edit/Delete only). Do not spend remediation effort maintaining parity with this obsolete candidate; retain the evidence only until the approved cleanup tranche removes it after a full reference/dependency census.

### 11.4 Composite Project Controls reader

`apiGetProjectControlsInputs()` establishes Project scope with `Projects.view`, then reads each optional source dataset only when the corresponding resource View grant is present; denied datasets are returned as null. This is a positive source-module filtering pattern. Preserve the independent Project scope and per-source View checks. The target UI must not infer backend access from tab visibility alone.

### 11.5 Classification and open points

- The seven registry resources have direct View/Create/Edit/Delete applicability through the shared endpoints, subject to resource-specific writer/read semantics and governed delete restrictions.
- `approve` is not established as an action of the generic registry endpoints. Classify Approvals and other governance workflows from their dedicated transition/approval endpoints before assigning action applicability.
- The current registry entry form remains a static inline panel. DEC-010's button-triggered drawer direction remains a separate UI modernization requirement; no UI change was made in this audit.
- No new audit finding is added from this pass. The response-only unused `approve` flag is recorded for registry contract cleanup/reconciliation, not treated as a proven authorization bypass.
- No source, schema, permission row, spreadsheet, Script Property, TEST or Production resource was changed or accessed. No tests or preflight were run.

### 11.6 Remaining scope

Continue semantic classification of the remaining Code.gs endpoints and the 20 Governance.gs functions, then inspect all remaining server-side files and helper guards. Map actual controls in the target `index.html` only; carry `Presentation.html` as an approved cleanup candidate and preserve its historical audit evidence until the cleanup-stage reference census is complete. Prioritize governance transitions, composite report/export paths, page visibility and API v2/idempotent replay authorization. Keep all proposed resource keys/grants and role mappings unapproved.

## 12. Governance transition endpoint semantics — 2026-12-14

### 12.1 Source and target consumer evidence

Reviewed `Governance.gs` SHA `08079a638eb55b398ee9de947de6360ba09b8cbf` and target `index.html` SHA `99db8255043f6a05628e4c6732a2efb227a7a30f`. The 20 permission-guarded Governance endpoints below each have a direct server-call reference in `index.html`. This confirms endpoint invocation paths, not that every corresponding control is hidden/disabled from users lacking the effective action grant.

### 12.2 Endpoint resource/action classification

| Endpoint | Current resource/action gate | Semantic operation |
|---|---|---|
| `apiSaveMeetingRecord` | `Meeting_Management.create` | Create meeting record |
| `apiTransitionMeetingRecord` | `Meeting_Management.edit`; `approve` when target status is Closed | Edit meeting state; close is approval-like transition |
| `apiSaveChangeRequest` | `Change_Management.create` | Create Change Request |
| `apiRecordChangeApproval` | `Approvals.edit` for pending/non-decision stage; `Approvals.approve` for Approved/Rejected/Skipped | Maintain approval stages and record a decision |
| `apiTransitionChangeRequest` | `Change_Management.edit` for ordinary transitions; `Approvals.approve` for Approved/Rejected | Submit/review/edit versus final decision |
| `apiUpsertUnifiedAction` | `Action_Register.create/edit` by record identity | Create or update Unified Action |
| `apiTransitionUnifiedAction` | `Action_Register.edit` | Status transition; not separately classified as Approve in current source |
| `apiCreateDocumentRevision` | `Document_Control.create` | Create revision |
| `apiSubmitDocumentRevisionForReview` | `Document_Control.edit` | Submit revision for review |
| `apiAcknowledgeDocumentTransmittal` | `Document_Control.edit` | Recipient acknowledgement; authenticated recipient identity is separately checked |
| `apiRejectDocumentRevision` / `apiApproveDocumentRevision` | `Document_Control.approve` | Review decision |
| `apiSaveQualityInspection` / `apiCreateQualityNcr` / `apiCreateQualityAction` | `Quality_Management.create` | Create inspection, NCR or quality action |
| `apiRecordQualityInspectionResult` | `Quality_Management.approve` | Record inspection result/acceptance decision |
| `apiTransitionQualityAction` | `Quality_Management.edit` | Update action state |
| `apiVerifyQualityAction` / `apiRecordQualityAcceptance` | `Quality_Management.approve` | Verification/acceptance decision |
| `apiTransitionQualityNcr` | `Quality_Management.edit`; `approve` when target status is Closed | Ordinary transition versus closure decision |

### 12.3 Common independent controls and unresolved classification

- Each reviewed endpoint calls `assertProjectAssignment_(ctx, projectId)` in addition to its resource/action check. Preserve Project assignment as an independent scope control.
- Several mutating endpoints repeat the permission and assignment check after acquiring the script lock. Preserve the recheck; do not collapse it into a pre-lock UI decision.
- Change Request final decisions use the `Approvals` resource while ordinary transitions use `Change_Management`; this is an intentional current source distinction to reconcile with the final resource registry, not a basis to merge the two resources.
- Meeting closure and Quality NCR closure are currently represented by `approve` even though the state transition is initiated through a general transition endpoint. Confirm the business meaning and approval segregation before deciding whether a dedicated action is required; do not add new global verbs by assumption.
- Unified Action status transitions use `Action_Register.edit`; whether any terminal transition is an approval decision remains a workflow-specific open question.
- The UI call sites are present, but effective-grant visibility/disable logic for each create/edit/approve action has not yet been verified. Backend gates remain authoritative. Continue control-by-control review in `index.html`; do not use the obsolete `Presentation.html` as a target parity requirement.

### 12.4 Audit boundary

This is a static source and UI call-site review. No Governance endpoint was invoked, no meeting/change/document/quality rows were read, and no source, schema, permission row, spreadsheet, Script Property, TEST or Production resource was changed or accessed. No tests or preflight were run. No new finding is added until control visibility and workflow-specific approval-segregation evidence are complete.

### 12.5 Governance UI action-gate mismatch — confirmed

A focused inspection of `index.html` `renderGovernanceModule_()` confirms the form container is gated by one Boolean, `canCreate`, derived from the current module's Create grant (or trusted Administrator). The same container includes non-Create workflows:
- Change Management: Change Request transition and Approval Stage create/decision forms are rendered under `Change_Management.create`; the decision endpoint requires `Approvals.approve`, and ordinary transition requires `Change_Management.edit`.
- Action Register: status transition is rendered under `Action_Register.create`, although the endpoint requires `Action_Register.edit`.
- Meetings: meeting transition/closure is rendered under `Meeting_Management.create`, although the endpoint requires Edit or Approve depending on target status.
- Document Control: submit, approve/reject and transmittal acknowledgement are rendered under `Document_Control.create`, although their endpoints require Edit or Approve.
- Quality Management: inspection result, Quality Action transition/verification, NCR transition/closure and acceptance are rendered under `Quality_Management.create`, although the endpoints require Edit or Approve.

This produces both directions of UI mismatch: Create-only users can see controls that the backend will deny, while users who have Edit/Approve but not Create cannot see workflows they are authorized to perform. No backend bypass was demonstrated; the endpoint action checks remain authoritative. This is a confirmed UI action-gate defect under existing DEP-100 / XWP-051, not a new duplicate finding.

Target behavior: render each form/button against the exact resource/action required by the endpoint and current workflow state. Where a single form can dispatch to multiple actions (for example Document Control submit/approve/reject or meeting/NCR transition), gate the selected action separately before enabling submission; retain backend checks as the security boundary. Keep Project assignment, ownership, actor/recipient identity and approval-segregation checks independent.

## 13. Target UI action-gate census — Project Register, WBS and exports — 2026-12-14

### 13.1 Page visibility is a separate role policy, not an effective View grant

Reviewed `Security.gs` `getRolePageAccess_()` and `assertPageAccess_()` against `index.html` `applyRoleNavigation_()`, `switchView()` and `selectProjectTab()`.

- Project page visibility is computed from a fixed role map (known role, privileged role, Management, Member, Client), not from `ctx.permissions[module].view`.
- `index.html` hides/shows project tabs using `ctx.pageAccess`; it does not compare each tab with the matching effective module View grant.
- Server data endpoints still perform their own resource/action checks in the reviewed paths. The page map therefore controls navigation, not the security boundary.
- This can expose a page/tab whose reader then denies the user for missing View, and can suppress a page even if a future approved configurable View grant would otherwise allow it. The target design must explicitly reconcile page navigation with effective View permissions while preserving any separately approved role/page policy (for example, administrator-only Users/Permissions and Audit Logs).

### 13.2 Project Register actions

`getRolePageAccess_()` grants Project Register page access to the fixed privileged-role set. `apiGetProjectRegisterData()` checks `assertPageAccess_('Project_Register')`, filters records by assignment and archived visibility, but does not require `Projects.view` as a resource action.

In `index.html`, `renderRegisterTable()` always emits Edit and Archive/Restore buttons for every returned row; it does not bind them to `Projects.edit`, `Projects.archive` or `Projects.restore`. The Project form is likewise not split into Create/Edit action controls. Backend writers currently enforce `Projects.create` or `Projects.edit`, so no backend bypass was demonstrated. This is a confirmed control-visibility mismatch already covered by PMS-SEC-003 / PMS-SEC-014 and DEP-101. DEC-013 lifecycle actions remain unimplemented in the current endpoint: `apiArchiveProject()` still checks `Projects.edit` for both archive and restore.

### 13.3 WBS Structure and Activity controls

`apiGetProjectWbsAndSchedule()` returns:
- `canManageWbs` from `isPrivilegedProjectRole_(ctx.role)` alone;
- `canCreateActivities` from `Schedule_Activities.create`;
- `canEditActivities` from `Schedule_Activities.edit`;
- separate `WBS_Schedule.create` and role-only `canEdit` fields.

The target `index.html`:
- Shows the Module/Structure panel and Module/Activity row Edit/Archive controls from role-only `canManageWbs`, although backend WBS writes also require the relevant `WBS_Structure` action (and privileged role/Project assignment).
- Shows the Activity entry panel only when `canCreateActivities` is true. An Edit-only user cannot reach the same form through that panel even though row Edit logic separately checks `canEditActivities`.
- Uses role-only `canManageWbs` for Module and Activity Edit/Archive controls; backend archive endpoint still checks `WBS_Structure.edit`, not the DEC-013 Archive/Restore actions.
- The WBS data reader returns active WBS records only; the reviewed UI exposes Archive but no Restore path for archived Module/Activity records.

These are UI/action contract mismatches and a lifecycle discoverability gap, not proof of a backend authorization bypass. Existing PMS-SEC-003 and DEC-013 cover the role-only WBS controls and lifecycle split; do not create duplicates.

### 13.4 Module report export

`index.html` shows `btn-export-module-report` for a fixed list of tabs, without checking the selected module's effective Export grant. The server endpoint `apiGetProjectModuleReportData()` independently checks the corresponding resource's `export` action and Project assignment. This prevents the UI visibility condition from becoming the security boundary, but users without Export still see an unusable export control. Target UI should bind the button to the exact module Export grant and preserve the backend check.

### 13.5 Findings and next review boundary

- Extend existing PMS-SEC-003 / PMS-SEC-014 / DEP-100 / DEP-101 evidence; no duplicate finding is added in this pass.
- Confirmed UI action-gate areas: Governance multi-action forms (section 12.5), Project Register controls, WBS Structure/Activity forms and controls, and module report export.
- Page visibility remains a separate fixed role map and must be reconciled with configurable resource View without weakening true system-only page restrictions.
- Positive backend patterns remain: module report export enforces Export; WBS writers enforce privileged role plus WBS_Structure action; Project Register writers enforce Projects Create/Edit; data readers retain resource View checks and Project assignment where applicable.
- Static source review only. No endpoint was invoked, no live business or permission rows were read, no source/schema/permission/spreadsheet/Script Property/TEST/Production resource changed or was accessed, and no tests/preflight were run.

## 14. API v2 dispatch and completed idempotent replay authorization — 2026-12-14

### 14.1 Current dispatch path

Reviewed `Security.gs` SHA `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`, including `apiDispatchV2()`, `validateApiV2Request_()`, `apiDispatch()`, `installApiAuthenticationGuards_()`, `PMS_API_ALLOWLIST_`, `PMS_IDEMPOTENT_MUTATION_ENDPOINTS_`, `idempotencyProjectScope_()` and `dispatchIdempotentMutationV2_()`.

- `apiDispatchV2()` validates argument shape, determines whether the endpoint/key is eligible for durable idempotency, and routes keyed mutations through `dispatchIdempotentMutationV2_()`.
- `apiDispatch()` checks the private endpoint allowlist, establishes authenticated context, and invokes the selected function. Direct callable API wrappers also enforce authentication.
- The endpoint implementations remain responsible for resource/action and Project assignment authorization. The argument/response validators are structural contract checks, not authorization.
- The idempotency helper binds a key to actor, endpoint, derived Project scope and canonical payload fingerprint; validates ledger identity uniqueness; reserves IN_PROGRESS; verifies ledger after-images; and avoids automatic re-execution for uncertain/in-progress states. These controls should be preserved.

### 14.2 Confirmed completed-replay authorization gap

The helper authenticates the current actor and derives the same actor/endpoint/Project/key scope. For a matching, unexpired row with status COMPLETED and matching payload fingerprint, it parses and returns `Response_JSON` immediately.

That return occurs before the helper calls `apiDispatch()` or invokes the endpoint implementation. Consequently, it does not re-evaluate the endpoint's current resource/action permission or Project assignment on the completed replay path. Authentication/session validity is refreshed, but current authorization is not.

This confirms the existing **PMS-SEC-013** finding: a still-authenticated actor whose Project assignment or module/action permission was revoked after the original mutation can retrieve the cached response during the retention window. Depending on endpoint response content, this may disclose business data after access revocation. No replay was attempted and no cached response was accessed.

### 14.3 Required target correction

Before returning a completed cached response, perform a side-effect-free current authorization check bound to the exact endpoint, action, actor and Project scope. The authorization check must:
- revalidate current authenticated account state and trusted-Administrator status;
- revalidate the endpoint's current resource/action grant and Project assignment (including global-vs-Project scope rules);
- retain endpoint-specific ownership, recipient, approval-segregation and other authorization invariants where the response is sensitive;
- deny without returning or logging `Response_JSON` when any current check fails;
- return the exact stored response only after current authorization succeeds;
- never re-run the mutation merely to authorize a replay.

A central endpoint authorization descriptor/resolver or extracted side-effect-free endpoint guard may be needed because some endpoint actions depend on record identity, transition status or target state. Do not assume a single static resource/action pair is sufficient for every endpoint. Keep the existing actor/endpoint/Project/key/payload binding, durable reservation, read-back verification, retention, IN_PROGRESS/INDETERMINATE handling and no-duplicate mutation guarantees.

### 14.4 API v2 review boundary and next coverage

- `PMS_API_ALLOWLIST_` limits callable API names; authentication wrappers are not substitutes for resource/action authorization.
- `validateApiV2Request_()` and `validateApiV2Response_()` enforce payload/response structure, not permission.
- `idempotencyProjectScope_()` contains endpoint-specific positional mappings and payload traversal. Complete endpoint-by-endpoint validation that every keyed Project mutation resolves the intended Project scope; global/system endpoints must remain explicitly distinguishable from missing Project IDs.
- Reconcile every idempotent endpoint with its current authorization descriptor, including PMO and EVM operations, and ensure non-idempotent dispatch paths still execute endpoint authorization.
- Existing PMS-SEC-013 remains OPEN and VERIFIED_CURRENT_SOURCE; no duplicate finding is added.

Static source review only. No API was dispatched, no ledger or business rows were read, no replay was attempted, no source/schema/permission/live resource changed, and no tests/preflight were run.

### 14.5 Idempotency Project-scope derivation crosswalk

Compared all 60 entries in `PMS_IDEMPOTENT_MUTATION_ENDPOINTS_` with the explicit first-argument and positional mappings in `idempotencyProjectScope_()`, then checked the remaining endpoint signatures/payloads.

- 47 endpoints have an explicit Project-first-argument mapping; five more have explicit positional mappings.
- The remaining eight were checked: `apiCreateProject` and `apiCreateProjectCalendarVersion` are global operations (the latter is Administrator-only); `apiSaveMainWbs`, `apiSaveActivity`, `apiSaveSubActivity`, `apiSaveTask` and `apiQuickUpdateGanttActivity` expose Project_ID in an object payload discovered by the generic traversal.
- `apiArchiveExecutionRecord(recordTypeValue, recordIdValue, projectIdValue, archiveFlag, reason)` is the one Project-scoped exception: its Project ID is a third positional string argument, but it is absent from `positionalProjectIndex`. The scope helper therefore records an empty Project_ID and computes the scope key without the Project component for this endpoint.
- The canonical payload fingerprint still includes the full argument list, including Project_ID, so a different Project payload using the same actor/endpoint/key conflicts rather than replaying another Project's response. No cross-Project response disclosure was demonstrated. However, the ledger loses the explicit Project scope and same key reuse across Projects is not independently scoped as designed.

Target correction: add the endpoint's third argument to the explicit positional scope map and verify `Project_ID` in the resulting ledger reservation. Keep the endpoint's own privileged WBS role, WBS_Structure action, Project assignment, record ownership and active-Project checks. Treat this as a scope-integrity defect to reconcile with the existing API/idempotency dependency; do not broaden it into a replay-disclosure claim. No runtime ledger was read and no request was dispatched.

## 15. Composite reader and export source authorization — 2026-12-14

### 15.1 Positive source-filtering patterns

Reviewed `apiGetProjectOverviewData()`, `apiGetPortfolioData()`, `apiGetExecutiveDashboardData()`, `apiGetPortfolioControlsSummary()`, `apiGetProjectControlsInputs()`, `apiGetProgressAndWeeklyReports()`, `apiGetProjectModuleReportData()` and `apiExportScopedDatasetCsv()`.

Positive patterns to preserve:
- Project Overview requires `Projects.view` and independently includes WBS, Milestones, Risks, Issues, Deliverables and Weekly Reports only when the corresponding source View grants exist.
- Portfolio requires `Portfolio.view`, filters projects to assigned/global scope, and independently gates each source roll-up by that resource's View grant.
- Executive Dashboard requires `Projects.view`, filters projects to assigned/global scope and independently gates workload, financial, procurement, progress and weekly-report sources. Audit log rows are returned only to trusted Administrator context.
- Portfolio Controls Summary derives its Project set from the authorized Portfolio reader and filters each source table by that resource's View grant and Project IDs.
- Project Controls Inputs requires `Projects.view`, then filters each optional source dataset by its corresponding View grant and Project ID.
- Progress/Weekly Reports requires `Progress.view`; Weekly Reports, WBS and Project reference data are separately included only when their respective View flags are present.
- Project module report export checks the selected resource's Export grant and Project assignment; Team Member Progress exports are further filtered to the caller's own submitted records.

### 15.2 Confirmed WBS reference metadata exposure in Procurement/Financial reader

`apiGetProcurementFinancialData()` requires both `Procurement_Logistics.view` and `Financial_Monitoring.view`, but unconditionally reads active `MAIN_WBS` records and returns their Module IDs/names in `mainWbs`. The target `index.html` consumes this list to populate optional Module selectors in Procurement and Financial forms.

The endpoint does not check `WBS_Schedule.view` before reading/returning those WBS reference labels. A caller authorized for Procurement and Financial but not WBS Schedule can therefore receive Project-scoped WBS identifiers and names. This is a limited cross-resource metadata exposure; Project assignment and the two required source View grants remain enforced. Target behavior should either require WBS_Schedule.view before returning the list (return null/empty when denied) or use a separately approved minimal reference-data permission. Do not silently treat Procurement/Financial View as WBS View.

### 15.3 Confirmed composite schedule CSV Export crosses resource boundaries

`apiExportScopedDatasetCsv('schedule', projectId)` checks only `WBS_Schedule.export` for the schedule export bundle. The bundle includes:
- Main WBS, Activities, Sub-Activities, Tasks, Dependencies and Baselines;
- Project Calendar Assignments;
- Milestones; and
- Deliverables.

Milestones and Deliverables are separate resources in `SYSTEM_MODULES` and have their own Export actions, but the composite schedule branch reads and exports those two tables without checking `Milestones.export` or `Deliverables.export`. A user with WBS Schedule Export but without one or both of those source Export grants can receive their records through the schedule CSV. This is a confirmed resource/action boundary mismatch in the current source.

Target options: either remove Milestones/Deliverables from the WBS Schedule export bundle, or require the corresponding source Export grants before including each dataset (and disclose omitted datasets clearly). Preserve Project scoping, raw row provenance and existing CSV audit event. Do not infer Export from View.

### 15.4 Findings and boundary

- Record the Procurement/Financial reader's WBS reference list as a limited source View-gating defect.
- Record the schedule CSV cross-resource Export as an authorization defect requiring a per-source Export decision.
- Positive per-source View patterns above should be retained as target architecture examples.
- No API was invoked and no Project, WBS, Procurement, Financial, Milestone, Deliverable or permission rows were read. Static source review only; no source/schema/permission/spreadsheet/Script Property/TEST/Production resource changed and no tests/preflight were run.

### 15.5 Additional Team Workload reader reference-data checks

The same source review of `apiGetTeamWorkloadData()` found that it:
- requires `Team_Workload.view` for the selected Project;
- reads active `MAIN_WBS` rows for that Project and returns Module IDs/names in `mainWbs` without checking `WBS_Schedule.view`;
- reads the Projects table to build a Project_ID → Project_Name map and includes those names in cross-Project workload roll-ups for assigned/visible Projects, without checking `Projects.view`.

The target `index.html` uses the returned Module list for workload assignment selectors and the Project names in workload roll-ups. The cross-Project roll-up is limited to the caller's assigned/global Project set and requires Team Workload View, but the additional WBS and Project labels cross separate resource boundaries. Gate the Module list on WBS_Schedule.view and expose Project names only when Projects.view is present (otherwise retain Project_ID as the label). This is separate from the positive `apiGetProjectReferenceNames()` pattern, which already gates Projects, WBS Schedule and Team Workload reference maps independently.

### 15.6 Gantt and other PMO composite readers — positive controls

- `apiGetGanttAndBaselines()` requires `Gantt_Chart.view` and separately checks `WBS_Schedule.view` before reading WBS, execution nodes, dependencies, baselines and calendar data; Project metadata is separately gated by `Projects.view`.
- `apiGetCrossModuleWorkData()` and `apiGetScheduleRiskData()` require the existing privileged-management/Projects.View gates and independently include Milestones, Deliverables and Permits only when each source View grant is present, filtering records to the visible Project set.
- `apiGetAlertThresholdsData()` independently gates Team Workload, Financial Monitoring and Procurement source data by their respective View grants and Project scope.
- These positive patterns should be preserved while the target PMO resource/action model is finalized; the existing PMO role/resource classification remains separately open.

## 16. EVM endpoint and reader authorization crosswalk — 2026-12-14

Reviewed `EVM.gs` SHA `ec161fd25af732afbcd511bc71765d3e142ca431`.

### 16.1 Shared authorization contract

All reviewed EVM endpoints use `evmRequireProject_(projectId, action)`, which:
- requires a nonblank Project_ID;
- delegates to `assertPermission_('Financials', action, projectId)` (the existing alias resolves to canonical `Financial_Monitoring`);
- preserves Project assignment and effective action checks; and
- rejects missing or archived Projects before continuing.

### 16.2 Endpoint action classification

| Endpoint | Current effective action | Operation |
|---|---|---|
| `apiCreateEvmCostBaseline` | Financial_Monitoring.create | Create a Draft cost baseline revision |
| `apiApproveEvmCostBaseline` | Financial_Monitoring.approve | Approve baseline; creator cannot approve own baseline |
| `apiCreateEvmEarnedValueEvidence` | Financial_Monitoring.create | Submit Earned Value evidence |
| `apiReviewEvmEarnedValueEvidence` | Financial_Monitoring.approve | Review submitted evidence; submitter cannot approve own |
| `apiCreateEvmActualCost` | Financial_Monitoring.create | Submit Actual Cost evidence |
| `apiReviewEvmActualCost` | Financial_Monitoring.approve | Review submitted Actual Cost; submitter cannot approve own |
| `apiSubmitEvmPeriodControl` | Financial_Monitoring.create | Submit period reconciliation |
| `apiApproveEvmPeriodControl` | Financial_Monitoring.approve | Approve period reconciliation; submitter cannot approve own |
| `apiCalculateEvmPeriod` | Financial_Monitoring.create | Create calculated period snapshot |
| `apiGetEvmProjectData` | Financial_Monitoring.view | Read EVM baseline, evidence, actual cost, period-control and snapshot ledgers |

The endpoints also retain record Project ownership, current approved baseline/revision, period-open/closed, evidence/document validity, and source-link consistency checks. Review/approval paths enforce separation of submitter and approver. These are independent business invariants, not substitutes for resource/action grants.

### 16.3 EVM read/export and idempotency coverage

- `apiGetEvmProjectData()` reads only EVM ledger tables after the Financial_Monitoring View and Project checks.
- The `evm` branch of `apiExportScopedDatasetCsv()` checks Financials/Financial_Monitoring Export and Project scope before including EVM baseline, evidence, actual cost, period-control and snapshot tables. No additional source module is bundled in that EVM export branch.
- All ten EVM endpoints appear in the durable idempotency endpoint list; all have explicit Project-first-argument scope mapping.
- `evmRequireProject_()` centralizes action and active-Project enforcement, so any future replay authorization resolver must preserve the exact Create/Approve/View distinction and Project check rather than treating all EVM calls as generic Financial View.

No new EVM authorization finding was identified in this pass. Keep the existing EVM source-data, numeric, approval-segregation and provenance findings open for their respective audits. Static review only; no EVM endpoint, ledger or Project data was accessed; no source/schema/permission/live data changed and no tests/preflight were run.


## 17. PMO digest, escalation and snapshot endpoint authorization crosswalk — 2026-12-14

Reviewed current `Code.gs` SHA `0531ce3706fa77fa894a5bec81caea1532874b84`, covering `apiGetAlertThresholdsData()`, `apiGetScheduleRiskData()`, `apiBuildUnifiedPmoDigest()`, `apiDispatchPmoDigestEmail()`, digest trigger status/configuration and scheduled execution, `apiGetEscalationsData()`, `apiUpsertEscalationItem()`, `computePhase19CurrentMetrics_()`, `apiGetSnapshotsAndTemplatesData()` and `apiCapturePmoSnapshot()`.

### 17.1 Composite PMO read paths

- `apiGetAlertThresholdsData()` requires `Projects.view`, constructs its Project label/visible-ID map from the caller's assigned/global Project set, and independently gates Team Workload, Financial Monitoring and Procurement rows on each source resource's View permission. Each source row is filtered to the visible Project set. This preserves the per-source gating pattern; it does not establish that broad PMO role eligibility is the final target permission contract.
- `apiGetScheduleRiskData()` requires `Projects.view`, builds labels/visible IDs from the assigned/global Project set, and independently gates Milestones, Deliverables and Permits by their respective View permissions before applying Project filtering.
- `apiBuildUnifiedPmoDigest()` composes the Executive Dashboard, Alert Thresholds and Schedule Risk endpoints. Each is called through its own server function and repeats its current authorization checks. The resulting digest therefore inherits those source-specific omissions and scope filters; no independent raw source-table bypass was found in this composition.
- `apiGetEscalationsData()` requires `Projects.view` and filters persisted escalation rows to assigned Projects, with blank-Project_ID rows limited to global viewers. Its generated candidates are derived through the independently permission-gated Alert Thresholds and Schedule Risk readers. No new cross-source View bypass was found in this pass. Existing broad PMO/Escalations permission-model gaps remain governed by the PMO resource/action matrix and DEP-100.

### 17.2 Dispatch and trigger side effects

- `apiDispatchPmoDigestEmail()` currently authorizes with the privileged-management role guard plus `Projects.view`, then sends to caller-supplied recipients. This is not a dedicated dispatch permission. Preserve the proposed `PMO_Digest.dispatch` target action from `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md`; it remains proposed, not approved or implemented.
- Manual and scheduled sends still lack durable duplicate-send protection. Existing PMS-API-004 / DEP-087 remain the governing findings; no duplicate was added. The manual endpoint is not in the durable idempotency endpoint list, and the scheduled sender has no durable dispatch claim/outcome state.
- `apiGetDigestTriggerStatus()` requires the privileged-management guard and `Projects.view`; recipient configuration is redacted unless the caller passes the trusted Administrator check. Dispatch history is filtered to visible Project scope, with the actor's own events also visible. This history projection does not expose digest body content.
- `apiSaveDigestTriggerConfig()` independently requires trusted Administrator context before changing Script Properties or installable triggers. The scheduled handler validates the trigger UID against an installed trigger before invoking the configured sender. Preserve this trusted-Administrator system safeguard; do not convert trigger configuration into an ordinary project grant. No Script Properties or trigger state was read or changed.

### 17.3 Snapshot and escalation lifecycle boundaries

- `apiGetSnapshotsAndTemplatesData()` requires `Projects.view` and limits Project-labelled snapshots to the caller's assigned/global Project set, but its current filter also admits blank-Project_ID and literal `PORTFOLIO` rows for every caller who passes the privileged-management guard. This is the already-registered PMS-SEC-010 global snapshot disclosure; do not add a duplicate. Target behavior must restrict global/legacy unscoped snapshots to trusted global Administrators and keep legacy values unchanged pending controlled review.
- `apiCapturePmoSnapshot()` uses `Projects.edit` for a state-creating capture. The proposed target is the separate `PMO_Snapshots.create` action with exact Project/portfolio scope, source completeness and immutable contributor provenance. This is already covered by the PMO permission matrix and PMS-SEC-010 / DEP-075; no target grant is approved.
- `computePhase19CurrentMetrics_()` composes the Executive Dashboard, Alert Thresholds, Schedule Risk and Escalations readers. Existing PMS-REP-006 through PMS-REP-009 and their dependencies govern source read-state, metric scope, contributor consistency and unscoped escalation integrity. This pass does not close those findings or claim snapshots are comparable.
- `apiUpsertEscalationItem()` uses broad `Projects.edit` for both create and update, then returns the authorized escalation reader result. The target `PMO_Escalations.create/edit` split remains proposed in the PMO matrix; existing DEP-100 governs this action mismatch.

### 17.4 Disposition and boundary

- No new finding or dependency was justified. Existing records remain authoritative: PMS-SEC-010 (global/blank snapshot visibility), PMS-API-004 (duplicate digest dispatch), PMS-REP-005/006 (snapshot and PMO read-state), PMS-REP-007/008/009 (snapshot scope and escalation integrity), and DEP-075/076/077/078/079/080/087/100.
- Preserve positive source-specific View and Project-scope checks in Alert Thresholds, Schedule Risk and composite digest/candidate construction.
- Static source review only. No PMO endpoint was invoked; no snapshot, escalation, Project, audit, permission, Script Property or trigger rows/state were read; no email was sent; no source/schema/permission/spreadsheet/TEST/Production resource changed; no tests or preflight were run.


## 18. Non-idempotent privileged system endpoints and database-transfer boundary — 2026-12-14

Reviewed the private API allowlist and the high-impact non-idempotent database/system operations in current `Code.gs` and `Security.gs`.

- `PMS_API_ALLOWLIST_` is the dispatch allowlist; `apiDispatch()` rejects names outside it and requires an authenticated context for private calls. `installApiAuthenticationGuards_()` also wraps allowlisted functions against direct browser invocation. These are authentication/dispatch controls, not substitutes for endpoint authorization.
- `apiCreateDatabaseBackupCopy()`, `apiCreateDatabaseTemplateCopy()`, `apiStartFreshDatabase()` and `apiImportDatabaseFromGoogleSheet()` each invoke `assertDatabaseTransferAdmin_()` internally. The destructive reset/import paths recheck Administrator authority inside the mutation lock. Backup/template creation also use lock protection and attempt rollback of created files/audit records when their operation fails.
- `apiStartFreshDatabase()` requires exact typed confirmation and snapshots affected sheets before clearing them; `apiImportDatabaseFromGoogleSheet()` checks source/target tab coverage, exact ordered headers, captures target snapshots, checks source modification time and creates a pre-import backup before applying the import plan. These safeguards are source-level observations only; no operation was executed.
- The existing TEST-target isolation gaps remain open and are not resolved by Administrator authorization: `PMS-SEC-018` / `DEP-082` (public migration wrapper/target authorization) and `PMS-SEC-019` / `DEP-083` (Start Fresh TEST-target identity and production-binding separation) remain governing records. Do not duplicate or close them.
- No new finding or dependency was justified in this pass. Keep database transfer operations Administrator-only, preserve the safeguards above, and require explicit TEST-target isolation before any controlled destructive operation.

Static review only. No endpoint, spreadsheet, Drive file, permission row, Script Property, trigger, TEST or Production resource was accessed or changed. No backup, import, reset, migration, test or deployment was run.


## 19. User/role administration and Client Presentation publishing/token lifecycle — 2026-12-14

Reviewed the current user-administration and Client Presentation endpoints in `Code.gs` and the private API boundary in `Security.gs`.

### 19.1 User and role administration

- `apiGetUsersList()` requires `Users_Admin.view`; it returns user identity/profile, active state, assignment IDs and password-login presence, but not password material. It validates unique credential, assignment and user identities and normalized user-email uniqueness.
- `apiCreateUser()` requires `Users_Admin.create` under a ScriptLock. It validates supported roles, unique email/username and known Project IDs; a non-Administrator cannot create an Administrator account. It synchronizes assignments and trusted-Administrator identity as applicable, writes an audit event, verifies after-images and attempts compensating rollback on failure.
- `apiToggleUserStatus()` requires `Users_Admin.edit` under the shared mutation lock. Deactivation revokes active sessions and active/legacy-active Project assignments; activation deliberately does not resurrect historical assignments. It protects the last active trusted Administrator, writes an audit event, verifies persisted state and has a compensating rollback path.
- `apiUpdateUser()`, `apiAdminResetPassword()` and `apiAdminDeleteUser()` require `assertAdministrator_()`, not an ordinary role grant. Update/reset revoke sessions when identity or credentials change; delete requires exact User_ID confirmation, checks governed references, protects the last trusted Administrator, preserves audit history and snapshots related credentials/sessions/assignments for rollback.
- `apiGetRoleAccessAdminData()` requires Projects View and returns role/user administration data only when the caller passes the trusted Administrator test; password/secret/token/hash fields are removed from returned user rows. The current role-permission UI/API limitations remain those already documented in `ROLE_PERMISSION_CONTRACT_AUDIT.md`; no new permission-write endpoint was identified in the allowlist. Do not infer that UI visibility or the Projects View gate is a substitute for trusted Administrator authority.

### 19.2 Client Presentation generation and bearer links

- The legacy `apiGenerateClientPresentation()` implementation generated a public bearer token, but the current endpoint is unconditionally deferred under DEC-019 at its first statement before permission checks, source reads, AI/Drive/Spreadsheet access or audit writes. No new token is issued by the current application.
- The default generation path is deterministic/local. The external Gemini path is entered only when both `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION=true` and `PMS_ALLOW_BILLABLE_GEMINI_USAGE=true`; the latter remains prohibited by the binding zero-cost policy. No external call was made and no Script Property was read or changed in this audit.
- `apiGetPresentationScopeOptions()` requires privileged-management role plus `Projects.view` and the exact source View grants for Modules, Permits, Milestones, Deliverables and Risks. It now returns non-sensitive deck metadata only and omits `Share_Token`/`shareUrl`; PMS-SEC-012 records the corrected disclosure boundary.
- `apiGetPublishedClientDeckByToken()` remains the intentionally public bearer endpoint. It requires one unique 32-hex token match, `Status=PUBLISHED`, and exactly one owning Project row that is not archived; missing, duplicate or archived Projects deny. It returns slide-ready fields while omitting rawMetrics and speaker notes. There is still no application archive/revoke/rotate/expiry writer for existing published tokens; PMS-SEC-008 / DEP-072 remain the governing lifecycle gap. The configured-database versus active-spreadsheet reader mismatch remains PMS-SCH-031 / DEP-071; do not duplicate either issue.

### 19.3 Disposition and boundary

- No new finding or dependency was justified. Preserve the existing records: PMS-SEC-008 / DEP-072 (bearer-token lifecycle), PMS-SEC-012 (token exposure through View-scoped options), PMS-SCH-031 / DEP-071 (presentation database binding), and the existing role-permission contract findings/design items.
- User/role safeguards above are source-level observations, not a declaration that the current permission contract is fully closed. The difference between delegated `Users_Admin.create/edit/view` operations and trusted-Administrator-only profile/reset/delete operations remains visible for the target action matrix; no grant or architecture was changed.
- Static review only. No user, role, credential, session, assignment, permission, deck, Project or audit row was accessed; no password reset, user mutation, deck generation/publication or public-token request was executed. No Script Property, email, source/schema/grant, TEST or Production resource was changed; no tests or deployment were run.


## 20. Report/export permission matrix and UI Import/Export/lifecycle action-gate census — 2026-12-14

Reviewed `apiExportScopedDatasetCsv()`, the active `doGet()` route, `index.html`, `Presentation.html`, and the database-transfer UI/backend boundary.

### 20.1 CSV export source/action crosswalk

| UI dataset key | Backend resource/action gate | Source set / scope | Disposition |
|---|---|---|---|
| `portfolio` | `Projects.view` plus the current Projects Export check | Projects rows limited to global or assigned Project IDs | Keep the existing Project scope and export audit; reconcile the current check with the canonical fail-closed action resolver under PMS-SEC-001. |
| `workload` | `Team_Workload.export` | Team_Workload rows for the selected Project | Single-resource export. |
| `procurement` | legacy alias resolver for Procurement / Procurement_Logistics Export | Procurement rows for the selected Project | Existing alias drift remains PMS-REP-001; migrate only through approved permission mapping. |
| `financials` | legacy alias resolver for Financial_Monitoring / Financials Export | Financial Monitoring rows for the selected Project | Existing alias drift remains PMS-REP-001. |
| `schedule` | `WBS_Schedule.export` | Main WBS, Activities, Sub-Activities, Tasks, Dependencies, Baselines, Project Calendar Assignments, Milestones and Deliverables | Milestones and Deliverables are separately permissioned resources but are included without their own Export checks; existing PMS-SEC-016 / DEP-104 governs. |
| `progress` | `Progress.export` | Progress_Log rows for the selected Project | Single-resource export. |
| `weekly_reports` | `Weekly_Reports.export` | Weekly Reports rows for the selected Project | Single-resource export. |
| `quality` | `Quality_Management.export` | Quality Inspections, NCRs, Actions and Acceptance rows for the selected Project | Single-resource resource-key gate across its registered tables. |
| `evm` | Financials / Financial_Monitoring Export | EVM baselines, evidence, actual costs, period controls and period snapshots for the selected Project | Financial resource scope; retain the already reviewed EVM source contract. |

The endpoint writes an EXPORT_CSV audit event after constructing the dataset. Project-scoped branches filter rows to the selected Project; portfolio output filters to the actor's global/assigned Project set. Missing tabs are reported rather than silently represented as complete coverage. The schedule bundle's cross-resource grant gap is not duplicated.

### 20.2 UI visibility versus backend authorization

- Both `index.html` and `Presentation.html` define the same nine Governance/Export CSV buttons. `renderGovernanceAdminContent_()` places the complete button block in the non-Administrator branch as well as the Administrator branch. The backend export endpoint remains the authorization boundary and denies callers without the required resource/action grant; the UI nevertheless advertises controls that may fail when clicked.
- The module report/export visibility and Project/WBS lifecycle-control parity gaps are already within PMS-SEC-003. Keep that finding as the consolidated cross-template action-gate record; do not create a duplicate for the Governance modal.
- Project Register Edit/Archive/Restore controls do not derive visibility from effective Projects action flags (PMS-SEC-003 / PMS-SEC-014). WBS Module/Activity and execution-node controls use role-derived `canManageWbs`; the UI archive call sites submit only `true` and do not expose Restore for archived WBS/execution records. Backend paths still apply the current role, WBS_Structure action, Project assignment, active-Project, ancestry/reference and audit checks. DEC-013's separate Archive/Restore actions remain binding but are not implemented in the current action vocabulary/path.

### 20.3 Database Import/Export and active template boundary

- The active `doGet()` serves `index.html` for the dashboard and `ClientDeck.html` for the public `page=deck` route. `ClientDeck.html` is therefore an active public-viewer dependency and must be preserved.
- `index.html` contains the Administrator database-transfer modal for backup copy, blank template, Google Sheets import and Start Fresh. Each backend endpoint independently requires the trusted-Administrator database-transfer guard; import/reset also recheck under lock. This does not satisfy the open TEST-target isolation requirements in DEP-082/DEP-083.
- The repository's `Presentation.html` file is not selected by `doGet()` and is not referenced by an include call in the active `index.html` or `Code.gs` read in this pass. It is a cleanup candidate, not deleted here: complete a repository-wide reference/build/deployment scan before removal. Do not confuse it with `ClientDeck.html`, which is actively served.

### 20.4 Disposition and boundary

- No new finding or dependency was justified. Existing records remain authoritative: PMS-SEC-001 (fail-closed configurable permission resolver), PMS-SEC-003 (cross-template UI/action-gate parity), PMS-SEC-014 (archived Project ordinary mutation), PMS-SEC-016 / DEP-104 (composite schedule export source grants), PMS-REP-001 (legacy export permission aliases), and DEP-082/DEP-083 (migration/reset TEST isolation).
- This is a static source/UI census only. No export/import/backup/reset/archive/restore endpoint was invoked; no CSV was generated; no spreadsheet, Drive file, account, permission, business row, Script Property, trigger, TEST or Production resource was accessed or changed. No source was deleted or modified; no tests/deployment were run.


## 21. Approved removal of unused Presentation.html — 2026-12-14

The user had explicitly confirmed that `Presentation.html` was not needed and authorized its removal during source cleanup. Before removal, the current 16-file `SOURCE_INVENTORY.csv` source set was scanned for runtime references to the file name and template/include calls. No reference to `Presentation.html` was found in the other inventoried source files. Current `doGet()` serves `index.html` for the dashboard and `ClientDeck.html` for the public `page=deck` route. The public deck viewer is an active dependency and was not removed.

- Deleted root `Presentation.html` from `modernization/control-baseline` after the reference check.
- Updated `SOURCE_INVENTORY.csv` to mark the row `REMOVED_UNUSED`; original size/line/locator counts are retained as historical metadata with the removal reason.
- Historical audit/register text that names `Presentation.html` records the pre-removal source state; it is not a runtime dependency after this cleanup. Future UI parity work must target the active `index.html` and public `ClientDeck.html` as applicable.
- This was a source-file cleanup action explicitly authorized by the user. No other source file was deleted or changed; no backend/schema/permission/data/Script Property/trigger/TEST/Production resource was changed. No deployment or test was run.


## 22. Public role-permission bootstrap and indirect browser-callable entry points — 2026-12-14

### 22.1 Verified source path

- `initializeDefaultRolePermissions()` is declared as a public top-level Apps Script function without a trailing underscore and is absent from the 107-entry `PMS_API_ALLOWLIST_`.
- `installApiAuthenticationGuards_()` wraps only names in that allowlist. The normal `apiDispatch()` also rejects names outside the allowlist. Neither boundary protects a direct client call to this separate public function.
- The initializer's purported owner check compares the active user's email with the effective user's email. The application source documents the WebApp deployment mode as `Execute as: User accessing the web app`; in that mode, equality can hold for the accessing caller and does not establish script-owner identity.
- The function calls `seedDefaultPermissions_()`, which can insert missing Role_Permissions role/module rows and fill blank `Can_*` fields using hard-coded role ceilings. Explicit TRUE/FALSE values are preserved. Blank fields previously resolve false in `getEffectiveRolePermissions_()`, so the seeding path can turn a blank deny into a default grant. It does not emit a dedicated audit event for the seed operation.
- The actual deployment execution setting and any historical invocation were not inspected. This finding is a source-level exposure under the documented execute-as-user mode, not a claim that an unauthorized invocation has occurred.

### 22.2 Disposition

- Added **PMS-SEC-018** and **DEP-107** for this distinct public bootstrap entry point. Keep PMS-SEC-001 for fail-closed permission resolution/seed semantics and PMS-SEC-011 for the separate public database migration wrapper; do not merge away their distinct impacts.
- Required control: make the initializer private/editor-only or verify the configured script-owner identity in a context that cannot be satisfied by an ordinary web-app caller. Keep any approved seed operation auditable and do not convert blank denies or infer Archive/Restore grants without explicit approval.
- Static review only. No function was invoked; no Role_Permissions row, Script Property, deployment setting, user, credential, audit row, TEST or Production resource was read or changed. No test, migration, source behavior change or deployment was performed.


## 23. Duplicate first-Administrator bootstrap declarations — 2026-12-14

- `FreshDatabaseAdminBootstrap.gs` declares public `initializeFirstAdministrator(databaseSpreadsheetId)`; `InitialSetup.gs` separately declares public `initializeFirstAdministrator()`. Both are top-level functions in one Apps Script project. Google documents that project script files execute in a shared global scope; duplicate function names therefore collide and the effective declaration depends on the project’s function-definition/load resolution.
- The two implementations are not equivalent. The explicit-ID implementation delegates to `initializeFirstAdministratorForSpreadsheet_()`, which checks the configured owner identity, refuses the currently bound database and requires a verified fresh-database manifest/target. The no-argument implementation reads `PM_INITIAL_ADMIN_EMAILS`, calls `setPMSuperAdminEmails_()` to initialize the trusted Administrator allowlist, then deletes the bootstrap property. That helper's active/effective-user equality check is not a reliable owner proof in the documented execute-as-user WebApp mode.
- The repository does not include the Apps Script project file-order/runtime manifest, and the actual project configuration was not inspected. The currently resolving declaration is therefore unknown; no claim is made about which implementation is active in the live Apps Script project.
- Added **PMS-SEC-019** and **DEP-108**. This is separate from PMS-SEC-018 (public permission-matrix initializer) and PMS-SEC-011 (public database migration wrapper). Recommended disposition is unique names, private/editor-only bootstrap boundaries, verified owner identity and one documented bootstrap sequence.
- Static review only. No bootstrap was invoked; no Script Property, account, permission, spreadsheet, deployment, TEST or Production resource was accessed or changed. No source code was changed and no test/deployment was run.


## 24. Public entry-point and indirect mutation-helper disposition — 2026-12-14

### 24.1 Public functions outside the private API allowlist

A source-wide top-level function census across the inventoried `.gs` files compared public function names against the 107-entry `PMS_API_ALLOWLIST_`. The following dispositions were verified:

| Public function / family | Disposition |
|---|---|
| `apiDispatch` / `apiDispatchV2` | Intended dispatch boundary. Legacy dispatch rejects methods outside the allowlist and requires authentication; V2 also validates endpoint request schemas before dispatch. Direct callable API wrappers receive authentication guards but do not receive the same request-schema validation; existing PMS-API-006 governs affected strict-Boolean writers. |
| `apiGetPublishedClientDeckByToken` | Intentionally public bearer-token reader; token uniqueness/status and sanitized response contract are already covered by PMS-SEC-008 / PMS-SEC-012 and the published-deck audit. |
| `runScheduledPmoDigestTrigger(e)` | Public trigger handler validates a supplied trigger UID against installed project triggers before invoking the private scheduled sender. Duplicate-send/retry safety remains PMS-API-004; no trigger was inspected or invoked. |
| `initializeDefaultRolePermissions()` | Public, unallowlisted permission seeder; owner-boundary gap recorded as PMS-SEC-018 / DEP-107. |
| `initializeFirstAdministrator()` | Duplicate public declaration across two files with incompatible contracts; collision and unresolved active declaration recorded as PMS-SEC-019 / DEP-108. |
| `initializeConfiguredTestAdministrator()` | Delegates to the private first-Administrator routine, which checks configured owner identity, explicit TEST/fresh target, target ownership, schema and blank-database conditions. No additional gap found in source. |
| `initializeConfiguredBlankTestDatabase()` | Checks configured owner identity, configured TEST target, non-equality with current binding, file owner, exact blank-sheet condition and lock-protected recheck. No additional gap found in source. |
| `runPmsDatabaseSchemaAudit()` | Read-only editor entry point; its private implementation verifies configured owner, explicit/configured target identity and Drive ownership before reading schema/header and hierarchy data. No additional gap found in source. |
| `diagnoseWbsData()` / `diagnoseWbsDashboardApi()` | Developer diagnostics, not allowlisted application APIs. They log limited diagnostic output; the dashboard diagnostic calls the authenticated Project/WBS endpoint. No business mutation or browser UI call site was found in the active `index.html`. Retain for a separate cleanup decision; do not treat them as production API contracts. |

### 24.2 Active browser RPC boundary

- The active `index.html` defines one `PMS_SERVER_RUN` proxy. Its only direct `google.script.run` call is `apiDispatchV2(prop, args, token, '', idempotencyKey)`; no direct client call to the non-allowlisted bootstrap, diagnostic or trigger functions was found. `ClientDeck.html` has no server RPC call.
- The V2 dispatcher validates endpoint argument schemas, rejects non-allowlisted methods through the legacy dispatcher, and applies durable idempotency only to the declared mutation list. Direct endpoint wrappers remain authentication-only, so strict argument validation parity continues to be PMS-API-006 rather than a new finding.
- `apiApplyApprovedChangeSet()` delegates to `changeSetRequireProject_()`, which enforces `Approvals.approve`, active Project status and verified actor identity. The executor checks approved request/stages, baseline provenance and revision, journal identity/fingerprint, serializes under the adapter lock, records before-images/audit and compensates failed operations. No new gap was justified in this pass.
- EVM mutations share `evmRequireProject_()`, which checks the Financials permission action and rejects missing/archived Projects; source links and execution ancestry are checked through EVM ownership/reference helpers. The legacy Financials permission identifier remains within PMS-REP-001 for canonical alias reconciliation.
- Governance mutation families use per-operation action selection (Create/Edit/Approve), Project assignment and record ownership; lock/audit patterns are present in the reviewed writers. The dynamic action checks were not counted as missing merely because the static literal-call census did not find a fixed action string.

### 24.3 Disposition and boundary

- No additional finding/dependency was justified beyond PMS-SEC-018 / DEP-107 and PMS-SEC-019 / DEP-108 recorded in sections 22–23. Existing PMS-API-004, PMS-API-006, PMS-SEC-008, PMS-SEC-012 and PMS-REP-001 remain open and unchanged.
- This remains source-only. No Apps Script project settings, file ordering, Script Properties, installed triggers, user/permission/business rows, Drive files, emails, deck tokens, TEST or Production resources were accessed or changed. No public helper, API endpoint, migration, backup, import, reset, deck generation or email dispatch was invoked. No application source was changed and no tests/deployment were run.


## 25. Active Governance/Quality UI action gates and DEC-010 drawer compliance — 2026-12-14

### 25.1 Data visibility and backend actions

- `openGovernanceModule()` calls `apiGetGovernanceData(projectId)`. The backend requires an authenticated context and Project assignment, then returns each dataset only when the corresponding resource View flag is true (trusted Administrator is separately recognized). Restricted datasets are represented as null; no additional View bypass was found in this reader.
- Backend mutation contracts remain resource/action-specific: Change Request create uses Change_Management.create; change transitions use Change_Management.edit or Approvals.approve; approval-stage changes use Approvals.edit/approve; Unified Actions use Action_Register.create/edit; Meetings use Meeting_Management.create/edit/approve; Document Control uses Document_Control.create/edit/approve; Quality Management uses Quality_Management.create/edit/approve.
- `submitGovernanceForm_()` routes all form submissions through `PMS_SERVER_RUN` and V2 dispatcher, and uses idempotency keys for the reviewed create/transition/approval calls. Backend resource/action and Project/record/workflow checks remain in force.

### 25.2 Confirmed active UI mismatches

- `renderGovernanceModule_()` maps Change Management, Action Register and Document Control to their correct resource keys, but its fallback maps Meetings to `Quality_Management` instead of `Meeting_Management`. Consequently, the Meetings form group is hidden from a user with Meeting_Management.create but no Quality_Management.create, and may be displayed to a user with Quality_Management.create but no Meeting_Management.create. The backend still requires Meeting_Management.create. This is added to the existing consolidated PMS-SEC-003 finding; no duplicate authorization finding was created.
- The same renderer computes one `canCreate` flag and uses it to show the entire form group for each module. The groups contain Create, Edit and Approve actions. This hides Edit/Approve controls from users who have only those grants and shows them to Create-only users whose submissions are then denied by backend gates. This is already covered by PMS-SEC-003 / DEP-100; preserve the backend as the security boundary.
- The renderer appends `formHtml` directly to the workspace with the record table and approval history. These Governance/Quality forms are static inline panels, not button-triggered drawers/popups, contrary to DEC-010. Added the separate UI layout finding **PMS-UI-001 / DEP-109**. This does not duplicate the action-gate defect.

### 25.3 EVM UI surface

- The active `index.html` does not call the dedicated EVM mutation APIs (`apiCreateEvmCostBaseline`, `apiApproveEvmCostBaseline`, `apiCreateEvmEarnedValueEvidence`, `apiReviewEvmEarnedValueEvidence`, `apiCreateEvmActualCost`, `apiReviewEvmActualCost`, `apiSubmitEvmPeriodControl`, `apiApproveEvmPeriodControl`, `apiCalculateEvmPeriod`, or `apiGetEvmProjectData`). The Project Controls view displays a read-only EVM summary through its existing Project Controls input projection, but no dedicated baseline/evidence/actual-cost/period-control entry or approval workflow is present in the active UI.
- This is recorded as an outstanding WP-07/WP-06 UI coverage item for the future implementation design, not a backend authorization bypass or a new finding in this audit pass. When designed, it must map each EVM operation to Financials/Financial_Monitoring action grants, Project assignment, source ownership and workflow-state gates.

### 25.4 Disposition and boundary

- Updated existing PMS-SEC-003 with the Meetings resource-key mismatch and action-specific form visibility evidence. Added PMS-UI-001 / DEP-109 for DEC-010 inline Governance/Quality form layout. No further finding was added.
- Static UI/source review only. No form was submitted; no governance, quality, EVM or business record was read or changed; no API, email, deck, trigger, Script Property, TEST or Production resource was accessed. No application source or UI was changed; no tests or deployment were run.


## 26. Generic Project Controls save bypasses Deliverables/Approvals Approve action — 2026-12-14

### 26.1 Verified field-to-endpoint path

- `CONTROLS_REGISTRY_CONFIG` maps the Deliverables registry to resource `Deliverables` and the legacy Approval Item registry to resource `Approvals`. The permission contract includes a distinct `approve` action for both resources.
- The active `index.html` Deliverables form exposes `Approval_Status` values `Approved`, `Approved with Comments` and `Rejected`. The Approvals form exposes `Approved`, `Approved with Conditions` and `Rejected`.
- Both forms submit through `apiSaveProjectControlRecord(projectId, registryKey, payload)`. The writer determines only `create` versus `edit` from whether the record ID is present, calls `assertPermission_(cfg.module, action, pid)`, and passes the full payload to `saveRecordAndAuditUnderLock_()`. It does not inspect approval-status transitions or require `assertPermission_(cfg.module, 'approve', pid)` for approval outcomes.
- Therefore a user granted Create/Edit but denied Approve can submit an approval outcome through the generic writer. The endpoint still enforces authentication, Project assignment, active-Project state, record ownership and audit write; those safeguards do not substitute for the missing Approve action.
- API object schema and enum/required-field validation are separate issues already covered by PMS-GOV-007; this finding is specifically the missing action authorization.

### 26.2 Disposition

- Added **PMS-SEC-020** and **DEP-110**. The required behavior is independent Deliverables.approve and Approvals.approve authorization for approval outcomes, preferably through dedicated transition endpoints that cannot mutate unrelated metadata.
- Keep PMS-GOV-007 for required-field/enum/date validation and PMS-SEC-003 for broader UI action-gate parity. Do not infer approval from Create/Edit and do not rewrite historical status values.
- Static source review only. No registry endpoint was invoked and no Deliverables, Approvals, audit, permission, user, Script Property, TEST or Production row/resource was accessed or changed. No source, schema or grant was modified; no test/deployment was run.


## 27. Progress/Weekly, registry, workload and financial UI action-gate review — 2026-12-14

### 27.1 Backend action contracts and UI affordances

- Project Controls registry read uses `assertPermission_(cfg.module, 'view', projectId)`; response returns Create/Edit/Delete/Approve flags. Table Edit/Delete buttons are gated by Edit/Delete. The shared form is rendered when `create || edit`, however, and always starts in Add New mode; an Edit-only user is shown a create form that the backend will deny. Generic save correctly chooses Create versus Edit based on record ID. This is UI mismatch under PMS-SEC-003, not a backend bypass.
- Daily Progress and Weekly Reports reader requires Progress.view and separately scopes Weekly_Reports rows to Weekly_Reports.view; it also returns separate Progress create/edit/approve/export and Weekly Reports create/edit/delete/export flags. Daily log Edit and Approve/Reject buttons are individually gated; `apiSaveProgressLog` independently requires Progress.approve for Approved/Rejected outcomes, and `apiReviewProgressLog` requires Progress.approve. Weekly report Edit/Delete buttons are individually gated. Their shared forms are shown for Create OR Edit, so Edit-only users see a blank create form; this is UI mismatch under PMS-SEC-003.
- Team Workload reader requires Team_Workload.view and returns Create/Edit/Delete/Export flags. Edit/Delete row controls are gated; its shared form is shown for Create OR Edit and starts in Add mode, so Edit-only users see a create form that backend will deny. Existing PMS-SEC-015 / PMS-SEC-017 remain the cross-resource WBS/Project metadata disclosure findings.
- Procurement/Financial reader requires both Procurement_Logistics.view and Financial_Monitoring.view and returns separate Create/Edit/Delete flags. Edit/Delete controls are gated. The forms use Create OR Edit visibility and start in Add mode; backend endpoints independently require the selected action and active Project. Legacy writer aliases remain PMS-REP-001. Cross-resource WBS reference exposure remains PMS-SEC-015.

### 27.2 Progress/Weekly client-side CSV export gap

- The Progress/Weekly action bar always renders `Export Excel / CSV`. `exportPhase8Csv()` downloads the currently loaded Progress or Weekly Reports rows directly from browser state and does not check `progressExport` or `weeklyExport`, despite those flags being returned by `apiGetProgressAndWeeklyReports()`.
- No export-specific backend endpoint is used for this download. The source reader is correctly View-gated, but View does not replace the distinct Export action in the permission contract. This UI/export gap is added to the existing consolidated PMS-SEC-003 record; no duplicate finding was created. Required behavior is to gate the client action by the matching resource Export grant and preferably recheck that grant in an export-specific server endpoint.

### 27.3 DEC-010 form layout coverage

- Project Controls registry, Daily Progress, Weekly Reports, Team Workload and Procurement/Financial entry/update forms are also rendered as inline panels; edit handlers scroll to the panel rather than opening a drawer. This extends the existing **PMS-UI-001 / DEP-109** scope beyond Governance/Quality. The required layout change is separate from authorization and must not alter the underlying writer contracts.
- These forms use existing API idempotency keys where applicable. No form was submitted and no data or UI behavior was changed.

### 27.4 Disposition and boundary

- Updated PMS-SEC-003 with the client-side Progress/Weekly Export gate omission and Create/Edit form visibility mismatch. Expanded PMS-UI-001 / DEP-109 to cover all reviewed active inline entry/update panels. No new finding/dependency was added.
- Static source review only. No export was generated; no API was invoked; no Progress, Weekly, Workload, Procurement, Financial or Project Controls row was accessed or changed. No source, grant, Script Property, TEST or Production resource was changed; no tests/deployment were run.


## 28. WBS/Gantt, report/print/export and database-transfer UI gate census — 2026-12-14

### 28.1 WBS and execution lifecycle controls

- WBS Module/Activity row controls and execution Task/Sub-Task row controls are rendered from the role-derived `canManageWbs` flag, not separate effective `WBS_Structure.edit/archive/restore` or execution-resource actions. The WBS archive call sites pass `true`; `archiveExecutionChild_()` also always calls `apiArchiveExecutionRecord(..., true, reason)`. No Restore control or archived-record discovery path is exposed in the active UI.
- Backend paths continue to enforce their current role/action, Project assignment, active Project, record ownership, ancestry, child/reference and audit safeguards. The UI's role-only visibility and absence of Restore remain within PMS-SEC-003 / PMS-SEC-014 and binding DEC-013; no new finding was created.

### 28.2 Project Overview, WBS/Gantt and module report generation

- Project Overview's `Build Overview Report` button is displayed for every Project Overview viewer and builds a printable report client-side from the already loaded Project Overview data. It does not check `Projects.export` or the Export grants of the included source resources.
- WBS and Gantt `Export Report` actions are displayed based on the selected tab. The WBS path builds a report directly from `APP_STATE.wbsData`; the Gantt path clones the rendered Gantt workspace and prints it. Neither client-side path checks `WBS_Schedule.export`.
- Other Project Module report exports call `apiGetProjectModuleReportData()`, which correctly calls `assertPermission_(resource, 'export', projectId)` before returning rows. This is a positive control; preserve it.
- Progress/Weekly `Export Excel / CSV` and `Print / Save PDF` controls are always visible. The CSV path downloads browser-loaded rows and ignores the distinct `progressExport` / `weeklyExport` flags; print also has no Export gate. These specific omissions were added to PMS-SEC-003 in section 27/this update. The read endpoints are View-gated, but View does not replace the separately defined Export action.

### 28.3 Database transfer modal visibility

- The PMO Tools panel always includes the `Database Import / Export (Admin)` button; `openDatabaseTransferModal_()` itself does not check trusted Administrator context. The backend backup/template/import/Start Fresh endpoints still require `assertDatabaseTransferAdmin_()`, so this is a UI visibility mismatch, not a demonstrated backend bypass.
- Preserve the backend trusted-Administrator guard and hide the modal entry point from non-Administrators in the target UI. DEP-082/DEP-083 TEST-target isolation remains open for migration/reset operations.

### 28.4 Disposition and boundary

- Updated existing PMS-SEC-003 with client-side Project Overview/WBS/Gantt/Progress/Weekly export/print gates, WBS lifecycle controls and database-transfer modal visibility. No new finding/dependency was added.
- Static source review only. No report, CSV, print/PDF, archive, restore, backup, template, import or Start Fresh operation was executed. No API, data, Script Property, trigger, permission, TEST or Production resource was accessed or changed. No source, schema, grant or deployment was modified; no tests were run.


## 29. WBS form action gates, DEC-010 drawer coverage and Progress-to-schedule synchronization — 2026-12-14

### 29.1 WBS form and action visibility

- `apiGetProjectWbsAndSchedule()` returns `canManageWbs` from the hard-coded privileged-role predicate, plus separate `canCreateActivities`, `canEditActivities`, `canCreate` and `canEdit` permission flags.
- `loadProjectWbsSchedule()` shows the Module form panel only when `canManageWbs`; Module Edit/Archive/Delete row controls also use `canManageWbs` rather than the effective WBS_Structure action flags. The server's Create/Edit/Archive checks remain authoritative.
- The Activity form panel is shown only when `canCreateActivities`, but Activity Edit buttons use `canEditActivities`. Therefore an Edit-only user can see an Edit button while the target form panel remains hidden. This is an active UI action-gate mismatch under PMS-SEC-003.
- Add Task and Add Sub-Task buttons are always rendered in the execution-level section. They reveal the inline form without checking the corresponding create action. Execution Edit/Archive row controls use role-only `canManageWbs`; no Restore control is exposed. Backend checks still reject unauthorized operations and enforce ownership/ancestry/child/reference rules.
- These mismatches are added to existing PMS-SEC-003; no duplicate finding was created.

### 29.2 Progress approval and linked schedule synchronization

- `apiSaveProgressLog()` requires Progress.create/edit, requires Progress.approve when the status is Approved/Rejected, and uses `shouldApplyProgressLogToSchedule_(isPrivilegedProjectRole_(ctx.role), ...)` to decide whether to update the linked Activity. The helper checks role, Approved status and the caller's apply flag, but not WBS_Schedule.edit.
- `apiReviewProgressLog()` requires Progress.approve and active Project. When the caller supplies `applyToSchedule=true` for an Approved decision, it directly sets `reviewActivity` and updates Activity progress/recalculates Project roll-up; it does not call the privileged-role helper and does not require WBS_Schedule.edit.
- Thus a caller with Progress.approve but without WBS_Schedule.edit can trigger a cross-resource schedule write. This is possible under current permission data if a privileged role's WBS_Schedule.edit grant is revoked while Progress.approve remains. The two paths also enforce different role restrictions.
- Added **PMS-SEC-021 / DEP-111**. Required control is Progress.approve plus WBS_Schedule.edit for schedule synchronization, while preserving approval-only behavior when schedule editing is not granted. Keep existing Project assignment, record ownership, active Project, leaf Activity, archived state, lock, audit, read-back and rollback checks.

### 29.3 DEC-010 coverage expansion

- Expanded **PMS-UI-001 / DEP-109** to include Module, Activity, Task and Sub-Task forms. Module/Activity forms are static panels; Task/Sub-Task editor expands inline beneath the execution section. These are applicable entry/update workflows and must use button-triggered drawers/popups under DEC-010.

### 29.4 Disposition and boundary

- No other new issue was added. PMS-SEC-003 now includes WBS form action visibility and Add Task/Sub-Task visibility; PMS-SEC-021 / DEP-111 captures the cross-resource Progress-to-schedule authorization gap; PMS-UI-001 / DEP-109 includes WBS drawer compliance.
- Static source review only. No Progress Log, Activity, WBS, permission or audit row was accessed or changed. No endpoint, export, archive, restore, email, Script Property, TEST or Production resource was invoked or modified. No application source, schema, grant or deployment was changed; no tests were run.


## 30. WBS Archive/Restore backend gates still use ordinary Edit — 2026-12-14

- `apiSetWbsRecordArchived()` handles Module/Activity archive and restore. `apiArchiveExecutionRecord()` handles Task/Sub-Task archive and restore. Both call `assertPrivilegedWbsRole_(projectId, 'edit')` before examining the requested `archiveFlag`.
- `assertPrivilegedWbsRole_()` enforces a hard-coded privileged-role list and `assertPermission_('WBS_Structure', 'edit', projectId)`. Neither endpoint selects `WBS_Structure.archive` for `archiveFlag=true` or `WBS_Structure.restore` for `archiveFlag=false`.
- This directly conflicts with binding DEC-013, which requires separate configurable Archive and Restore actions for Module, Activity, Task and Sub-Task, distinct from ordinary Edit. Current safety checks for Project assignment, active Project, record ownership, hierarchy/ancestry, active children/references, locking, audit and rollback are preserved and should not be weakened.
- Added **PMS-SEC-022 / DEP-112**. The existing PMS-SEC-003 covers role-only UI visibility and missing Restore UI; this finding is the distinct backend action-gate failure. PMS-SEC-014 remains the corresponding Project lifecycle finding.
- Static source review only. No archive/restore endpoint was invoked; no WBS/Project/dependency/reference/audit/permission row, TEST or Production resource was accessed or changed. No source, schema or grant was modified and no test/deployment was run.


### 30.1 Ordinary WBS Structure Create/Edit also retains a hard-coded role ceiling

A source cross-check confirmed that `apiSaveMainWbs()`, `apiSaveSubActivity()` and `apiSaveTask()` also call `assertPrivilegedWbsRole_()` with Create/Edit. The helper requires Administrator/Project Director/Project Manager/Assistant Project Manager in addition to the corresponding `WBS_Structure.create/edit` permission. An Administrator-configured grant to another project role therefore cannot authorize ordinary WBS Structure Create/Edit. This extends existing **PMS-SEC-001** (fixed role ceilings conflict with DEC-009); it is not a new finding. Preserve Project assignment, ownership, active-Project, parent/ancestry, child/reference, audit and rollback safeguards when removing the hard-coded business-role ceiling. The Archive/Restore-specific action mismatch remains PMS-SEC-022.

## 22. Audit Log and durable idempotency ledger consumer census — 2026-12-14

- Audit_Logs writer: Database.gs writeAuditLog_ writes Module_Name and Reason_For_Change, while the active index.html renderer reads Entity/Table_Name/Module and Summary/Details/Notes. Actor label, timestamp, action and Record_ID map correctly; module and reason do not. apiGetExecutiveDashboardData returns Audit_Logs only to trusted Administrators; no standard CSV export exists. Existing PMS-REP-010 / TST-REP-009 updated to active index.html only. Presentation.html is removed and is historical only.
- API_Request_Ledger writer/reader: Security.gs dispatchIdempotentMutationV2_ creates IN_PROGRESS reservations, writes COMPLETED Response_JSON on success, and writes INDETERMINATE on ambiguous outcomes. Completed replay returns cached response before current resource/action/Project-assignment reauthorization (PMS-SEC-013 / DEP-098); Scope_Key identity fields are not revalidated (DEP-058); apiArchiveExecutionRecord Project positional mapping remains DEP-105 / PMS-API-008.
- Retention: 90 days, cleanup batch 20, only expired COMPLETED/RESET_INVALIDATED rows pruned. IN_PROGRESS/INDETERMINATE rows persist indefinitely; import/Start Fresh invalidates only completed rows and preserves the ledger. No reconciliation/reset API or Admin UI exists. Added DEP-115 for an audited Administrator recovery path; unresolved rows must not be silently deleted or retried.
- API_Request_Ledger has no UI reader or scoped CSV export; it is an internal idempotency ledger. Actor_ID is User_ID when present, otherwise normalized email; it is a polymorphic scope key, not a Users FK.
- Static review only. No Audit_Logs or API_Request_Ledger row was read, changed, pruned, replayed or reconciled. No endpoint, import, reset, export, TEST or Production resource was used.


## Canonical permission resource naming — 2026-12-14

DEC-014 now binds the 28-resource base namespace. The canonical hierarchy resources are Projects, Modules, Activities, Tasks and Sub_Tasks; Project_Schedule covers schedule, Gantt, baseline and calendar capability; Schedule_Dependencies governs typed dependency edges. The existing non-hierarchy feature resources remain as listed in CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md.

The full 15-file root-source scan also identified non-registry aliases: Procurement and Financials, plus display aliases used by resolvePhase10PermCtx_. These are source-only identifiers; target checks and audit attribution must use Procurement_Logistics and Financial_Monitoring. The target must not retain legacy hierarchy keys, obsolete domain aliases, runtime fallbacks or dual-write.

DEC-013 now assigns separate Archive/Restore actions to Projects, Modules, Activities, Tasks and Sub_Tasks. The base schema requires Can_Archive and Can_Restore; role grants and applicability remain open. The PMO capability candidates remain separate proposals pending source-to-endpoint and data-classification review. No source, permission row or runtime configuration was changed.


## 31. Post-DEC-014 root-source resource identity census — 2026-12-14

### Source scope and evidence
A fresh read-only scan fetched all 15 root source files on `modernization/control-baseline`: ChangeSet.gs, ClientDeck.html, Code.gs, Database.gs, DatabaseSchemaAudit.gs, DatabaseSchemaManifest.gs, EVM.gs, ExecutionHierarchyProgress.gs, FreshDatabaseAdminBootstrap.gs, FreshDatabaseInitializer.gs, Governance.gs, InitialSetup.gs, Security.gs, WbsDiagnostic.gs and index.html.

The source registry still declares 27 keys in Security.gs. The target registry is the 28-resource set in DEC-014. The literal `assertPermission_` census found source resource/action pairs including Projects.view/create/edit; Portfolio.view; WBS_Schedule.view/edit/approve; Schedule_Activities.edit; Dependencies.create/edit; Gantt_Chart.view; Progress.view/approve; Weekly_Reports.delete; Team_Workload.view/delete/export; Procurement_Logistics.view; Financial_Monitoring.view; Procurement.delete; Financials.delete; Users_Admin.view/create/edit; Quality_Management.view/create/edit/approve; Meeting_Management.create; Change_Management.create; Action_Register.edit; Document_Control.create/edit/approve; and Approvals.approve.

Dynamic resource/action paths also exist:
- Project Controls registry reads/writes/deletes use `CONTROLS_REGISTRY_CONFIG[registryKey].module`; current configured resources are Milestones, Deliverables, Permits, Risks, Issues, Repository and Approvals.
- Project Controls reference-list visibility still reads `ctx.permissions.WBS_Schedule.view`; target resource is `Project_Schedule.view`.
- Scoped exports use a dataset-specific configuration. Schedule export currently uses the source schedule key; EVM export currently uses the `Financials` alias. These must be remapped to `Project_Schedule` and `Financial_Monitoring` respectively, with each included dataset separately authorized where required.
- `resolvePhase10PermCtx_` iterates source-era/display aliases for Procurement/Financials and has a broad `Projects.view` fallback for selected global/admin roles. The target resolver must use the exact canonical feature resource/action, with trusted Administrator authority handled explicitly—not alias iteration or a missing-grant fallback.
- Governance change transitions select `Approvals.approve` for decision transitions and `Change_Management.edit` for ordinary transitions; Change Set execution separately requires `Approvals.approve`.

### Immediate canonicalization obligations
1. Replace every source-era hierarchy/schedule resource key with the exact DEC-014 resource and preserve the entity-specific boundary. The old combined structure helper cannot remain as a universal gate for all four entity types.
2. Replace `Procurement` / `Financials` permission calls, export module labels and resolver aliases with `Procurement_Logistics` / `Financial_Monitoring`.
3. Remove alias-iteration and implicit Project View fallback from the target permission resolver. Trusted Administrator is a separate identity-derived bypass, not a general feature grant.
4. Ensure schedule export and EVM export use the correct canonical resource and enforce source-specific Export permissions for every table included in a composite file.
5. Reconcile every audit `Module_Name` / resource attribution to the canonical resource that actually authorized the operation; preserve original source labels only in immutable history or migration evidence.
6. Keep all project assignment, same-Project ownership, parent/ancestry, active/archived, approval segregation, source-module View, child/reference, locking, idempotency and audit controls independent of the resource rename.

This census is read-only. It does not approve role grants, PMO candidate resources, the dispatch action or historical grant migration. No application source, permission row, TEST or Production resource was changed or accessed.


## 32. Endpoint-to-canonical-resource crosswalk — first high-risk tranche — 2026-12-14

This is a source-to-target authorization mapping, not an implementation instruction. Source resource names below are shown only to identify the current call sites. Target gates use DEC-013/014 names.

| Current endpoint / helper | Current source gate or behavior | Canonical target resource/action | Additional contract that must remain |
|---|---|---|---|
| `apiSaveMainWbs` | Shared privileged-role helper plus combined structure Edit/Create | `Modules.create` / `Modules.edit` | Project assignment, Module ownership, active Project, Module parent/ancestry, child/reference and audit safeguards. Remove the fixed business-role ceiling under DEC-009. |
| `apiSaveActivity` / `assertScheduleActivityPermission_` | Activity-specific role helper and source Activity resource; dependency edits separately check the source dependency resource | `Activities.create` / `Activities.edit`; additionally `Schedule_Dependencies.create` / `Schedule_Dependencies.edit` when dependency edges are created/changed | Keep Project assignment and the Project Team Member own/assigned-Activity restriction as an explicit record-ownership rule; remove hard-coded role eligibility as a second grant ceiling. Preserve typed edge validation. |
| `apiSaveSubActivity` (logical Task) | Shared privileged-role helper plus combined structure Create/Edit | `Tasks.create` / `Tasks.edit` | Preserve immediate Activity parent, same-Project ownership, reparent checks, child/reference and audit safeguards. |
| `apiSaveTask` (logical Sub-Task) | Shared privileged-role helper plus combined structure Create/Edit | `Sub_Tasks.create` / `Sub_Tasks.edit` | Preserve immediate Task parent, same-Project ownership, reparent checks, child/reference and audit safeguards. |
| `apiSetWbsRecordArchived` | One shared structure Edit gate for Module and Activity archive/restore | `Modules.archive` / `Modules.restore`; `Activities.archive` / `Activities.restore`, selected from record type and requested transition | Keep active-Project, ownership, ancestry, active-child, historical-reference, lock, rollback and audit checks. |
| `apiArchiveExecutionRecord` | One shared structure Edit gate for Task and Sub-Task archive/restore | `Tasks.archive` / `Tasks.restore`; `Sub_Tasks.archive` / `Sub_Tasks.restore`, selected from record type and requested transition | Keep Project scope, immediate-parent validation, child/reference, lock, rollback and audit checks. |
| `apiQuickUpdateGanttActivity` | Schedule-wide Edit gate mutates Activity schedule/progress fields | Mandatory `Activities.edit`; determine whether this interactive schedule mutation also requires `Project_Schedule.edit` as a second capability | The Activity row is the mutated entity. The additional schedule-surface grant is a resource/action applicability decision; do not silently assume either a Gantt-specific resource or a legacy alias. |
| `assignProjectCalendarToProject_` | Schedule-wide Edit gate | `Project_Schedule.edit` | Preserve Project assignment, active Project, calendar-version/hash validation, compare-and-set, lock and audit. |
| `apiGetProjectControlRegistry` Module reference list | Registry resource View plus a separate schedule View flag before reading Module rows | `Modules.view` for Module names/IDs; retain the registry's own resource View grant | A Module reference list is Module data, not schedule data. Keep same-Project filtering and unique-ID validation. |
| `apiSaveProcurementItem` / `apiDeleteProcurementItem` | Non-registry source alias for Create/Edit/Delete | `Procurement_Logistics.create` / `Procurement_Logistics.edit` / `Procurement_Logistics.delete` | Preserve Project ownership, active-Project, Module reference and numeric validation. |
| `apiSaveFinancialItem` / `apiDeleteFinancialItem` | Non-registry source alias for Create/Edit/Delete | `Financial_Monitoring.create` / `Financial_Monitoring.edit` / `Financial_Monitoring.delete` | Preserve Project ownership, Module reference, EVM provenance and category-change guards. |
| `apiGetProcurementFinancialData` | Already checks both canonical feature View resources | `Procurement_Logistics.view` and `Financial_Monitoring.view` | Preserve separate resource checks; neither View grant substitutes for the other. |
| `apiExportScopedDatasetCsv` procurement/financial/EVM branches | Procurement/Financial aliases and schedule-wide source key; EVM is grouped under Financials | `Procurement_Logistics.export`; `Financial_Monitoring.export`; `Project_Schedule.export` for schedule-only content | EVM and schedule bundles must be reconciled to every included source resource. A composite export must check each source's Export grant or omit that source; do not use one broad schedule grant to export Milestones/Deliverables or execution/dependency data without their grants. |
| `resolvePhase10PermCtx_` and `Security.assertPermission_` | Alias iteration/normalization for Procurement and Financials plus a broad Projects View fallback for selected roles | Exact canonical resource/action only; trusted Administrator handled by the independent identity-derived path | Remove source aliases and implicit feature-grant fallback in the target. Missing or unknown resource/action rows deny. |
| Change Set source-reference checks | Source structure/schedule labels in Unified Action reference lookups | Typed canonical entity resource: `Modules` for Module references and `Activities` for Activity references; use the relevant canonical source entity for every other domain | Keep the allowlisted source-type map, Project ownership and deletion/archive guards. No generic legacy resource identity in target Action Register data. |

### Confirmed cross-cutting resolver issue

Current `Security.assertPermission_` contains a source alias dictionary for Procurement and Financial Monitoring labels. Current `getEffectiveRolePermissions_` still loops the 27 source registry entries, applies hard-coded role ceilings, treats missing role/resource rows as inheriting the ceiling, and builds duplicate identities with last-row-wins behavior. The target resolver must instead use the DEC-014 registry, resource-specific supported actions, one unique explicit row, strict Boolean values and deny-by-default behavior. Trusted Administrator authority remains a separate identity-derived check.

### Open action-applicability item

The Gantt quick-update endpoint changes an Activity row but is exposed through a schedule interaction. The target must at minimum require `Activities.edit`. Whether `Project_Schedule.edit` is an additional required capability must be decided from the final UI/page security boundary and applied consistently to every schedule mutation entry point. No separate Gantt permission resource is introduced by this crosswalk.

This tranche does not yet close the full 28-resource endpoint/page/report matrix, the PMO candidate resource classification, role grant mapping, or the Administrator permission management API/UI. No source or permission rows were changed and no tests were run.


## 33. Progress-to-Activity synchronization and Gantt action-boundary reconciliation — 2026-12-15

### Source evidence revalidated

Read the current authoritative-branch source at the recorded branch head:

- `Code.gs:5062–5073`: `apiQuickUpdateGanttActivity()` currently checks the source schedule Edit permission, then resolves and updates an Activity owned by the supplied Project. It rejects archived Activities and performs progress recalculation, audit logging, read-back/rollback handling. The write target is the Activity record, not a separate Gantt data entity.
- `index.html:2767–2768`: the Gantt quick-edit form invokes `apiQuickUpdateGanttActivity()`; no other UI caller was found in this targeted scan.
- `Code.gs:5708–5776, 5801–5805, 5848–5870`: `apiSaveProgressLog()` checks Progress Create/Edit and, for an Approved status, Progress Approve. Whether it synchronizes an Activity is decided by `shouldApplyProgressLogToSchedule_(isPrivilegedProjectRole_(ctx.role), statusVal, applyToSchedule)`; that branch does not explicitly check the source schedule Edit grant. When it proceeds, it updates Activity progress/quantity/status fields and recalculates Project roll-up.
- `Code.gs:5941–5978, 6002–6035`: `apiReviewProgressLog()` checks Progress Approve and Project activity/ownership/ancestry safeguards. If the decision is Approved and `applyToSchedule` is true, it sets `reviewActivity` and directly updates the linked Activity; this path does not invoke the privileged-role helper or explicitly check the source schedule Edit grant.
- `index.html:4282–4314, 4317–4330`: the Progress Log form exposes an apply-to-schedule option and the review flow asks for confirmation before passing the synchronization flag. These controls do not independently establish the required schedule-edit capability.

### Canonical target mapping and disposition

- Existing **PMS-SEC-021 / DEP-111** remains the governing finding; no duplicate finding or dependency is created.
- Under binding **DEC-014**, the old schedule permission identity maps to **Project_Schedule**. The required target authorization for an approved Progress Log that also mutates the linked schedule is therefore **Progress.approve plus Project_Schedule.edit**. Ordinary Progress approval without synchronization remains a Progress.approve operation and must not implicitly mutate an Activity.
- Apply the same rule to both `apiSaveProgressLog()` and `apiReviewProgressLog()`. Remove role-name-based permission substitution from the target contract. The UI must not offer or submit synchronization unless the effective schedule-edit capability is present; the backend remains authoritative.
- Preserve the existing active-Project, Project assignment, Progress ownership, Activity ownership, same-Module relationship, leaf-Activity, archived-state, lock, audit, read-back and rollback safeguards. Approval and schedule synchronization must be handled as distinct effects with a consistent atomicity/failure contract.
- For Gantt quick update, the record being changed is an Activity. The canonical minimum mutation gate is **Activities.edit**; Gantt access remains within the **Project_Schedule** page/capability boundary under DEC-014. Whether Gantt mutation also requires **Project_Schedule.edit** as a second grant remains an action-applicability decision, not a new permission resource. Do not infer it from the legacy source gate; retain it as an explicit open matrix item until the full page/action boundary is approved.
- The permission crosswalk must also reconcile audit attribution: new target audit events identify the canonical resource/action that authorized the mutation. Historical source labels remain only as immutable source evidence.

### Scope and verification boundary

This was a read-only source review of the named functions and active UI callers. No endpoint was invoked, no Progress/Activity/Audit row was accessed or changed, no source code or permission row was modified, and no test was executed. The findings remain OPEN; no implementation or acceptance is claimed.


## 34. Canonical page, entity-read, report/export and lifecycle gate reconciliation — 2026-12-15

### Source revision and method

Read-only review of the authoritative branch source:
- `Code.gs` blob `0531ce3706fa77fa894a5bec81caea1532874b84`
- `Security.gs` blob `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`
- `index.html` blob `99db8255043f6a05628e4c6732a2efb227a7a30f`

The endpoint census covered literal `assertPermission_()` calls, the page-access resolver and its consumers, hierarchy/schedule reads, lifecycle writes, Administrator permission reads, CSV export branches and module report export.

### A. Page visibility and page-to-resource contract

Current source evidence:
- `Security.gs:174–238`: `getRolePageAccess_()` builds page access from fixed role names and privileged-role classifications, independently of configured permission rows.
- `Security.gs:602–616`: `buildAuthenticatedUserContext_()` exposes both effective role permissions and `pageAccess: getRolePageAccess_(roleName)`; the two authorization maps are separate.
- `index.html:733–760, 842–845`: project-tab navigation maps page labels to page keys and hides/blocks pages using `ctx.pageAccess`, not the effective resource View grants.
- `Code.gs:2536–2554`: `apiGetProjectRegisterData()` is the one direct `assertPageAccess_()` consumer found in the current Code.gs scan. It checks the role-derived `Project_Register` page key, then applies Project assignment and archived-record filtering. Other server endpoints use resource checks and Project assignment rather than a shared canonical page gate.

Target mapping:
- Portfolio dashboard → `Portfolio.view`.
- Project Register and Project Overview → `Projects.view`, with Project assignment and explicit archived-record policy.
- Project Schedule, including the Gantt presentation → `Project_Schedule.view`; Gantt is a view within this resource, not a separate permission resource.
- Progress, Weekly Reports, Team Workload, Milestones, Deliverables, Permits, Risks, Issues, Repository, Approvals, Change Management, Action Register, Meeting Management, Document Control, Quality Management, Procurement & Logistics and Financial Monitoring → the matching canonical resource's `view`.
- Users and Permissions → trusted-Administrator identity boundary plus the applicable `Users_Admin` capability; never substitute `Projects.view`.
- Import/export orchestration → `Excel_Import_Export` plus the relevant source-resource action for each imported/exported dataset.
- Audit history → `Audit_Logs.view` under its own access contract.

Target navigation/page labels and keys must not retain source-era hierarchy/schedule identities. Use the approved entity names and `Project_Schedule`; Gantt remains a presentation mode under Project Schedule. Page hiding is only a UI affordance; each data endpoint continues to enforce its own action and Project scope.

### B. Project Schedule and hierarchy read composition

- `Code.gs:2825–2848`: `apiGetProjectWbsAndSchedule()` currently gates one combined response with the source schedule View identity, then returns Module, Activity, Task, Sub-Task and dependency rows. Its optional quality-acceptance branch separately checks `Quality_Management.view`.
- `Code.gs:4672–4704, 4778–4784`: `apiGetGanttAndBaselines()` checks the source Gantt View identity, then conditionally reads schedule data through a source schedule View flag; it returns hierarchy nodes, dependencies, baselines and calendar data, and exposes edit/approve flags from the source schedule identity.
- `Code.gs:4788–4810`: Project Calendar reads and assignment are guarded by the source schedule identity; calendar-version creation is separately trusted-Administrator-only.
- `Code.gs:10522–10600`: `apiGetProjectControlsInputs()` gates Module, Activity, Task, Sub-Task, dependency and baseline inputs through one source schedule View flag, while Milestones, Risks, Issues, Financial Monitoring and Quality use separate View flags.

Canonical target contract:
- Project Schedule presentation/baseline/calendar capability uses `Project_Schedule.view`.
- Underlying entity records must retain independent read boundaries: `Modules.view`, `Activities.view`, `Tasks.view`, `Sub_Tasks.view`, and `Schedule_Dependencies.view` for the corresponding source rows included in a response.
- Milestones, Deliverables, Quality Management, Financial Monitoring and every other included source continue to require their own View grant. A Project Schedule page grant must not silently grant access to the underlying entity or feature records.
- Project assignment, active-Project checks, same-Project relationships, typed dependency validation and archived-row filtering remain independent safeguards.
- Baseline capture currently uses the source schedule Approve action and reads all hierarchy/dependency source arrays. Map the approval operation to `Project_Schedule.approve`; explicitly reconcile the View rights required for each source array in the final action matrix.
- Weighted-progress recalculation currently uses one source schedule Edit gate while updating Project progress method/roll-ups and reading/writing multiple hierarchy levels. Keep this as an unresolved composite-mutation row: trace every actual writer in the roll-up engine and require all applicable canonical entity/schedule actions. Do not infer that one Project Schedule grant authorizes all entity mutations.

### C. Project lifecycle and Administrator permission access

- `Code.gs:2798–2816`: `apiArchiveProject()` uses `Projects.edit` for both archive and restore transitions. This remains governed by PMS-SEC-014 and DEC-013; target checks must be `Projects.archive` and `Projects.restore` separately. Ordinary Project Edit must not authorize either lifecycle transition.
- `Code.gs:7150–7172`: `apiGetRoleAccessAdminData()` first checks `Projects.view`, then returns permission/user rows only when its Administrator-context predicate succeeds. The target read boundary must be trusted Administrator plus `Users_Admin.view`; Project View is not an authorization substitute.
- `Code.gs:237–238, 1609` and `9645`: user creation/status mutation and user listing already reference `Users_Admin` actions, but the role-permission read endpoint remains inconsistent.
- `index.html:8394–8407`: `canManageProject_()` and `canManageUsers_()` derive UI visibility from role-name lists/text, not effective resource/action flags. These are UI-only gates and must not be treated as authorization.

### D. Report and export source coverage

- `Code.gs:7179–7268`: `apiExportScopedDatasetCsv()` correctly distinguishes some source exports but still uses source aliases for Procurement and Financials. The schedule bundle is gated only by the source schedule Export flag while its source list includes Module, Activity, Task, Sub-Task, dependency, baseline/calendar, Milestone and Deliverable data. The EVM bundle is grouped under the Financials alias. This is not sufficient evidence of per-source authorization.
- Target Procurement and Financial exports use `Procurement_Logistics.export` and `Financial_Monitoring.export`; audit attribution must use those canonical resource identities.
- The Project Schedule export bundle must be reconciled to every included source resource: `Modules.export`, `Activities.export`, `Tasks.export`, `Sub_Tasks.export`, `Schedule_Dependencies.export`, `Project_Schedule.export`, `Milestones.export` and `Deliverables.export`, as applicable to each emitted dataset. If a source grant is absent, omit that source or deny the composite export according to the approved contract.
- EVM must use `Financial_Monitoring.export` and any additional source-resource Export grants proven necessary by the actual EVM payload provenance. Do not assume one broad feature grant covers unrelated source data.
- `Code.gs:10172–10218`: `apiGetProjectModuleReportData()` maps report modules to their resource and checks that resource's Export action. This backend pattern is retained; its UI affordance must also reflect the same grant.
- Existing client-side Project Overview, Project Schedule/Gantt and Progress/Weekly download/print paths remain covered by PMS-SEC-003 and the existing UI audit sections. View-scoped data does not itself authorize Export. Client-side export/print must be hidden/denied without the matching resource Export grant, and the preferred target is a server endpoint that rechecks the action.

### E. Existing traceability and open decisions

- PMS-SEC-004 / DEP-009: correct the source statement about `assertPageAccess_()`; there is one direct current caller (`apiGetProjectRegisterData()`), not zero. The broader finding remains that page visibility is independently role-derived and is not aligned to effective resource View grants.
- PMS-SEC-003 / DEP-100: retain the existing cross-cutting UI/action, role-ceiling, lifecycle, PMO and export mismatch coverage; do not create duplicate findings for the same defects.
- PMS-SEC-014: retain Project Archive/Restore action mismatch.
- PMS-SEC-021 / DEP-111: retain Progress approval/schedule synchronization mismatch.
- PMS-SEC-023 / DEP-125: retain canonical resource namespace reconciliation.
- PMO resource/action candidates remain proposals in `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md`; no proposed PMO resource or `dispatch` action is promoted into the binding 28-resource registry by this tranche.
- No business decision is required to continue this read-only crosswalk. Resource/action applicability and composite source coverage must be fully documented before implementation authorization.

### Verification boundary

This was static source inspection only. No API endpoint was invoked, no user/permission/project/business record was read or changed, no Script Property or trigger was accessed, and no test was executed. No application source, schema, permission row, TEST or Production resource was modified.


## 35. Change Set operation gates, derived progress writes and Governance source identity — 2026-12-15

### Source revision reviewed

- `ChangeSet.gs`: `f27072f036c5f55b7709a8ed7081349796ca5c03`
- `Database.gs`: `c28b30830499fd75019b2d094eefc797baa9411d`
- `ExecutionHierarchyProgress.gs`: `bdbef2dcc8bc5851efb8b0e41fb3203598916a0b`
- `Governance.gs`: `08079a638eb55b398ee9de947de6360ba09b8cbf`
- `index.html`: `99db8255043f6a05628e4c6732a2efb227a7a30f`

### A. Approved Change Set operation-level authorization

Source evidence:
- `ChangeSet.gs:793–810`: `changeSetRequireProject_()` checks `Approvals.approve`, validates an active Project and actor identity; `apiApplyApprovedChangeSet()` then validates and executes the submitted operations.
- `ChangeSet.gs:7–17, 68–81`: seven Change Set domains map to existing source tables and editable fields:
  - `scope` → Module records (current source table Main_WBS);
  - `schedule` → Activity records;
  - `cost` → Financial Monitoring;
  - `resources` → Team Workload;
  - `risk` → Risks;
  - `documents` → Document Control;
  - `quality` → Quality Management.
- `ChangeSet.gs:144–170`: generic create operations are currently disabled; update and delete operations are accepted for supported domains.
- `ChangeSet.gs:872–927`: the executor validates the approved request, approval stages and baseline provenance, then updates/deletes the operation's target record. No per-operation canonical resource/action check is performed before the write; the only endpoint-level permission is `Approvals.approve`.

Verified authorization gap: a caller with `Approvals.approve` but without the applicable target resource Edit/Delete grant can submit an approved Change Set that mutates that domain. Approval of the Change Request and authorization to mutate each affected resource are distinct controls.

Required target contract:
- Keep `Approvals.approve` as the approval/execution authority for an approved Change Set.
- Before any Prepared journal write or business mutation, validate every operation against its canonical target resource and operation action:
  - Module domain: `Modules.edit` for update, `Modules.delete` for delete.
  - Activity domain: `Activities.edit` / `Activities.delete`.
  - Cost domain: `Financial_Monitoring.edit` / `Financial_Monitoring.delete`.
  - Resources domain: `Team_Workload.edit` / `Team_Workload.delete`.
  - Risk domain: `Risks.edit` / `Risks.delete`.
  - Documents domain: `Document_Control.edit` / `Document_Control.delete`.
  - Quality domain: `Quality_Management.edit` / `Quality_Management.delete`.
- Keep Project assignment, active Project, approved Change Request, completed approval stages, source/target baseline sequence, record revision, ownership/reference, delete-safety, lock, before-image, journal, audit and compensation safeguards.
- Reject the entire Change Set before any Prepared journal/business write if any operation lacks its required action. Do not partially authorize a multi-domain Change Set.
- Use canonical resource/action identity in new audit attribution. Do not use a source alias or the approval resource as a substitute for the affected record's resource action.

This is newly registered as **PMS-SEC-024 / DEP-126 / TST-SEC-014 / XWP-062**. It is OPEN and does not authorize code changes.

### B. Derived progress engine write-set and action boundary

Source evidence:
- `Database.gs:1492–1680`: `recalculateProjectProgressEngine_()` loads the Project, Module, Activity, Task and Sub-Task source records; validates hierarchy/Project ancestry; and may read Quality Acceptance evidence for the accepted-quantity method.
- When execution-child rows exist, it initializes preserved reported-progress inputs on Activity, Task and Sub-Task records, calculates derived Task/Activity/Module roll-ups, writes Activity/Task/Module rows, then writes Project overall planned/actual progress.
- `ExecutionHierarchyProgress.gs:183–225` computes Task, Activity and Module roll-up values. The writer in Database.gs persists the calculated Activity/Task/Module results; Sub-Task records receive progress-input initialization but are not the calculated parent roll-up target.
- `Code.gs:4978–5020`: explicit `apiRecalculateWeightedProgress()` currently checks only the source schedule Edit action before it may update `Projects.Progress_Method` and invoke the multi-entity engine.
- The same engine is called after multiple hierarchy, schedule and Progress mutations. Those initiating endpoints have different source action gates, so the derived write-set is not represented by one isolated endpoint.

Target contract gap:
- The engine's actual write-set crosses `Projects`, `Modules`, `Activities`, `Tasks` and `Sub_Tasks`; the explicit recalculation endpoint also represents a Project Schedule operation and can read Quality Acceptance evidence.
- The target must explicitly classify derived-field roll-up writes as either (a) an intrinsic, tightly constrained system consequence of the authorized initiating entity action, with no user-controlled mutation of unrelated fields, or (b) separately permission-gated writes to every affected canonical resource. This classification must be consistent across all engine call sites.
- The explicit progress-method/recalculation operation must separately authorize the Project field it changes and the schedule/progress operation; it cannot rely on a single source-era schedule grant while writing across entity resources.
- Preserve same-Project ancestry, active/archived row scope, strict progress-input preservation, finite/validated calculation, audit, read-back and rollback behavior.
- No implicit broad entity grant, hidden role ceiling or source-era permission identity may be used to resolve this question.

This design boundary is registered as **PMS-SEC-025 / DEP-127 / TST-SEC-015 / XWP-063**, status DESIGN_REQUIRED. No action applicability has been silently selected.

### C. Governance action gates and Unified Action source identity

Source evidence:
- `Governance.gs:210–252`: `apiGetGovernanceData()` already reads Change Management, Approvals, Action Register, Meeting Management, Document Control and Quality Management through separate View grants (trusted Administrator remains a separate bypass).
- `Governance.gs:255–310, 351–389, 393–429, 585–656, 709–820, 820–999, 1000–1397`: write/transition endpoints generally distinguish Create, Edit and Approve actions on the appropriate feature resource. Preserve those backend action gates and workflow/assignment rules.
- `Governance.gs:664–706`: Unified Action source allowlist currently uses source labels `WBS_Schedule` for Activity records and `Meetings` for Meeting records; it has no Module source entry. `ChangeSet.gs:275, 310` still checks historical source labels `WBS_Structure` and `WBS_Schedule` for Module/Activity references.
- `index.html:1012–1018`: the Unified Action source selector includes source-era schedule naming and the display label `Meetings`. Target source identities must be `Modules`, `Activities` and `Meeting_Management` respectively.
- `index.html:973–979`: `renderGovernanceModule_()` maps the Meetings tab to `Quality_Management` in its Create visibility calculation, even though the backend uses `Meeting_Management`. The same renderer uses one Create flag to show all governance forms, including Edit/Approve transitions. This remains covered by PMS-SEC-003; do not create a duplicate finding.

Target mapping:
- Keep the current feature resources and action verbs where supported; map Meeting source identity to `Meeting_Management`.
- Replace source-era Module/Activity references in the target Unified Action source-type contract with `Modules` and `Activities`; add the Module source type explicitly.
- Preserve immutable source-pair rules, unique source resolution, Project ownership and archive restrictions. Source resource View requirements must be resolved in the full action matrix; Action_Register grants do not silently grant access to a source resource.
- Render each Create, Edit and Approve control from its own effective grant. Correct the Meetings visibility mapping to `Meeting_Management`; do not use Quality Management grants to show or hide Meeting actions.

### Scope and verification boundary

This was static source inspection only. No Change Set, Governance or hierarchy endpoint was invoked; no user, permission, Project, business or journal row was accessed or changed; no TEST/Production resource was touched; and no test was run.


## 36. Derived progress authorization policy and remaining Governance/Project Controls crosswalk — 2026-12-15

### A. Adopted target recommendation for derived progress writes

The target policy is now classified as **constrained system-derived writes**, not separate user Edit grants for every parent entity touched by a roll-up.

1. A user-authored mutation must pass the exact canonical Create/Edit/Delete action for the resource being changed.
2. The trusted progress engine may persist only an explicit allowlist of system-derived progress fields as an intrinsic consequence of an already-authorized initiating operation. This is constrained internal system authority, not an implicit user grant to Projects, Modules, Activities, Tasks or Sub_Tasks.
3. The allowlist is limited to the calculated progress outputs and narrowly required progress-input initialization metadata. It must not include unrelated user-editable fields. Existing Reported_Planned_Progress and Reported_Actual_Progress values are preserved and are never overwritten by a roll-up.
4. A user-selected change to Projects.Progress_Method is a distinct user-authored Project mutation and requires Projects.edit. It must not be bundled behind a schedule-only permission.
5. An explicit recalculation request must pass Project_Schedule.edit (the canonical target action for the recalculation operation) and Projects.edit only when the request changes Projects.Progress_Method. If the selected method reads Quality Acceptance evidence, the caller must also have Quality_Management.view.
6. Every caller must authorize its initiating user-authored mutation before invoking the engine. The engine may not be invoked as a way to bypass that caller's resource/action gate.
7. Every derived write must retain same-Project ancestry, active-record rules, validated finite calculation, actor/correlation audit attribution, read-back and rollback behavior. A failure must not leave a partial roll-up.

This policy closes the design choice recorded under PMS-SEC-025. It does not close the source audit: all engine callers still require a writer-by-writer verification against this policy before implementation. PMS-SEC-025 remains OPEN until that cross-call-site contract and acceptance evidence are complete. TST-SEC-015 remains NOT_STARTED.

### B. Additional source-backed Project Controls and Governance observations

- `Code.gs:5220–5275`, `apiSaveProjectControlRecord()`, uses `CONTROLS_REGISTRY_CONFIG[registryKey].module` and chooses Create versus Edit from whether the registry ID is supplied. `Code.gs:5410–5440`, `apiDeleteProjectControlRecord()`, checks the configured module's Delete action. This generic backend action pattern is sound in principle; the registry-to-canonical-resource map and exact UI action visibility must be reconciled against the 28-resource DEC-014 registry. Keep same-Project ownership, record-specific deletion safety and audit/rollback safeguards.
- `Code.gs:10522+`, `apiGetProjectControlsInputs()`, currently begins with `Projects.view` and then reads hierarchy rows through the single source-era schedule View permission, while separately gating Milestones, Risks, Issues, Financial_Monitoring and Quality_Management. The target must replace the hierarchy-wide gate with independent Modules.view, Activities.view, Tasks.view, Sub_Tasks.view and Schedule_Dependencies.view checks, and must keep each feature dataset behind its own resource View grant. Projects.view remains necessary for the Project context; it does not imply child-resource access.
- `Code.gs:4871+`, `apiCreateProjectBaseline()`, currently uses a source-era schedule Approve gate and captures a multi-source snapshot. The target operation maps to Project_Schedule.approve, with read authorization for every source included in the snapshot (canonical hierarchy entities, Schedule_Dependencies and the applicable calendar/schedule source). Approval to create a baseline must not silently grant read access to unrelated source resources.
- `Code.gs:2798+`, `apiArchiveProject()`, uses Projects.edit for both archive and restore. The target must enforce Projects.archive and Projects.restore separately, consistent with DEC-013/DEC-014; Edit must not imply either lifecycle action.
- Governance source review confirms `apiSaveMeetingRecord()` uses Meeting_Management.create; `apiTransitionMeetingRecord()` uses Meeting_Management.edit for Held/Cancelled and Meeting_Management.approve for Closed. Preserve those backend distinctions. The active Governance renderer still fails to map the Meetings tab to Meeting_Management and uses one Create flag to expose forms that include Edit/Approve operations; this remains under PMS-SEC-003, not a duplicate finding.
- `apiTransitionChangeRequest()` distinguishes Change_Management.edit for ordinary transitions and Approvals.approve for Approved/Rejected decisions. The action audit must attribute approval decisions to the canonical Approvals resource/action, not merely the Change Management record being updated. Preserve separation between Change Request workflow state and approval authority.

### C. Required next audit work

1. Complete the call-site census for `recalculateProjectProgressEngine_()`; verify each caller's initiating resource/action and confirm no caller relies on derived-write authority to mutate user-authored fields.
2. Reconcile all `CONTROLS_REGISTRY_CONFIG` entries to canonical resources, then inspect every Project Controls UI Create/Edit/Delete control and its backend counterpart.
3. Complete Project Controls source-read contracts for baseline snapshots, combined inputs, reports and exports; preserve independent resource View/Export checks.
4. Finish Governance audit attribution for approval decisions and exact Create/Edit/Approve UI controls across Change Management, Approvals, Action Register, Meeting Management, Document Control and Quality Management.
5. Continue PMO candidate classification only after the fixed 28-resource registry is fully reconciled; do not promote candidate resources or actions without approval.

Static source inspection only. No endpoint, live row, permission row, TEST or Production resource was accessed or changed. No runtime code was modified.


### D. Direct progress-engine caller census — Code.gs and Governance.gs

A fresh function-boundary scan found these direct business-operation callers (the compensation/recalculation helpers are listed separately because they are rollback mechanics, not independent user operations):

| Caller | Current initiating gate | Target action boundary under the adopted policy |
|---|---|---|
| `apiSetWbsRecordArchived()` (Module/Activity) | `assertPrivilegedWbsRole_(..., 'edit')` | Modules.archive/restore or Activities.archive/restore respectively; derived roll-up is a constrained system effect. |
| `apiDeleteWbsRecord()` (Module/Activity) | `assertPrivilegedWbsRole_(..., 'delete')` | Modules.delete or Activities.delete respectively; derived roll-up is a constrained system effect. |
| `apiSaveActivity()` | `Schedule_Activities` precheck plus `assertScheduleActivityPermission_` Create/Edit; dependency changes have a separate legacy Dependencies check | Activities.create/edit; Schedule_Dependencies.create/edit when dependency data changes; roll-up is a constrained system effect. |
| `apiSaveSubActivity()` (Task target) | `assertPrivilegedWbsRole_` Create/Edit | Tasks.create/edit; roll-up is a constrained system effect. |
| `apiSaveTask()` (Sub-Task target) | `assertPrivilegedWbsRole_` Create/Edit | Sub_Tasks.create/edit; roll-up is a constrained system effect. |
| `apiArchiveExecutionRecord()` (Task/Sub-Task) | `assertPrivilegedWbsRole_(..., 'edit')` for both archive and restore | Tasks.archive/restore or Sub_Tasks.archive/restore; roll-up is a constrained system effect. |
| `apiRecalculateWeightedProgress()` | source-era schedule Edit; additionally Quality_Management.view when switching to accepted-quantity method | Project_Schedule.edit for explicit recalculation; Projects.edit only when Progress_Method is changed; Quality_Management.view when accepted-quantity evidence is used. |
| `apiQuickUpdateGanttActivity()` | source-era schedule Edit | Activities.edit for the Activity mutation; derived roll-up is a constrained system effect. |
| `apiSaveProgressLog()` | Progress.create/edit; Progress.approve only when submitted status is Approved/Rejected; linked Activity write is conditional on privileged-role/status/apply flag | Progress.create/edit for the log. If linked Activity synchronization is requested/allowed, require Progress.approve plus Project_Schedule.edit before the Activity write, as already tracked by PMS-SEC-021 / DEP-111. |
| `apiReviewProgressLog()` | Progress.approve; linked Activity write is conditional on Approved + applyToSchedule | Progress.approve plus Project_Schedule.edit before linked Activity synchronization, as tracked by PMS-SEC-021 / DEP-111. |
| `apiRecordQualityAcceptance()` | Quality_Management.approve | Preserve Quality_Management.approve for the acceptance record; derived roll-up is a constrained system effect. |

Rollback helpers `rollbackDeletedWbsRecordAndRecalculate_()` and `rollbackExecutionMutationAndRecalculate_()` also call the engine only to restore consistency after a failed transaction. They must execute as trusted compensation for the original operation, retain the original actor/correlation context and never become externally callable permission bypasses.

### E. Caller-census findings

- The target authorization policy is now explicit, but the current source callers do **not** uniformly satisfy it. Several hierarchy save/archive/delete endpoints use a privileged-role helper rather than the canonical per-resource grants. These must be converted to the target resource/action checks before implementation acceptance; do not treat privileged role identity as a substitute for a configured grant.
- Progress synchronization remains a distinct cross-resource mutation and must be authorized before the linked Activity write, not after it. Existing PMS-SEC-021 / DEP-111 govern this issue; no duplicate finding is added.
- The source scan found direct business callers in Code.gs and Governance.gs; the two rollback helpers are compensation paths. This census is source evidence, not implementation or test evidence.


## 37. Project Controls registry-to-resource and UI action crosswalk — 2026-12-15

### A. Complete current registry key inventory

The server-side `CONTROLS_REGISTRY_CONFIG` in `Code.gs` contains seven keys, and the active `REGISTRY_SCHEMAS` in `index.html` contains the same seven keys. Exact key equality is confirmed:

| Registry key | Canonical resource target | Current source tab | Primary ID |
|---|---|---|---|
| Milestones | Milestones | Milestones | Milestone_ID |
| Deliverables | Deliverables | Deliverables | Deliverable_ID |
| Permits | Permits | Permits | Permit_ID |
| Risks | Risks | Risks | Risk_ID |
| Issues | Issues | Issues | Issue_ID |
| Repository | Repository | Repository_Links | Repository_ID |
| Approvals | Approvals | Approvals | Approval_ID |

No registry key mismatch exists between the backend registry and active UI schema. The Repository physical tab is a storage detail; its resource identity remains Repository. The seven mappings are source crosswalk evidence, not permission-schema implementation approval.

### B. Registry UI action defects and boundaries

1. `renderControlsRegistryShell()` computes `canWrite = create || edit` and renders one blank Add form whenever either action is true. For an Edit-only user this exposes a Create operation that the backend correctly denies; the form is not an edit form until an existing record is selected. The UI must render a separate Add button/form only for Create, and open an edit drawer only after an authorized Edit action. This is already covered by PMS-SEC-003 / DEP-100; no duplicate finding.
2. `renderControlsRegistryTable()` correctly gates Edit and Delete buttons on the returned edit/delete flags, but the View action is always rendered for each row. The backend registry read is already protected by the resource View check, so row-level View is consistent with the current read contract. The table action header may remain but should not imply any additional authority.
3. The backend returns an `approve` permission flag in the registry response, but the active registry renderer does not use it to control decision affordances. Deliverables and Approvals expose final decision statuses through the generic registry form; `apiSaveProjectControlRecord()` uses only Create/Edit based on record ID and does not require Approve for those status decisions. This is the already-registered PMS-SEC-020 authorization defect. Generic create/edit must not set or change final decision outcomes; route decision transitions through an Approve-gated operation.
4. `apiGetProjectControlRegistry()` currently populates the Module reference selector from the source-era schedule View permission and a legacy Module storage tab. The target read boundary is `Modules.view`; it must not be coupled to Project_Schedule.view. A user allowed to view a Project Controls registry but not Modules must not receive Module reference records. Conversely, Modules.view should control Module reference availability independently of schedule graph access.
5. The generic save/delete endpoints use the registry's configured resource for Create/Edit/Delete and retain Project ownership, active-Project, record safety, Unified Action reference and audit/rollback checks. Keep these safeguards when the canonical permission resolver and UI are implemented.
6. The seven registry mappings are all canonical feature resources under DEC-014; no additional Project Controls permission resource is justified by this registry inventory. Do not add resources or actions based solely on a registry screen.

### C. Scope and status

The exact seven-key registry inventory is reconciled. Remaining work is action-specific UI behavior, approval transition separation, Module reference-list View authorization, and the separate source-specific Project Controls combined-read/baseline/export contracts already recorded in section 36.B. Existing PMS-SEC-003/PMS-SEC-020 and DEP-100/DEP-125 remain the traceability records. Static source review only; no API endpoint, live row, permission row, TEST or Production resource was accessed or changed.


## 38. Project Controls source-read and baseline snapshot preauthorization — 2026-12-15

### A. Combined Project Controls input endpoint

The current `apiGetProjectControlsInputs()` requires `Projects.view`, then uses one source-era schedule View flag to return all hierarchy data:

- Module rows (currently read from the source Module/WBS tab)
- Activity rows
- Task rows (current source tab)
- Sub-Task rows (current source tab)
- Schedule dependency rows
- Schedule baseline rows

It separately gates Milestones, Risks, Issues, Financial Monitoring and Quality Acceptance. The target read contract must split the combined hierarchy result by canonical resource:
- Project context: `Projects.view`
- Module rows: `Modules.view`
- Activity rows: `Activities.view`
- Task rows: `Tasks.view`
- Sub-Task rows: `Sub_Tasks.view`
- Dependency rows: `Schedule_Dependencies.view`
- Baseline/calendar/CPM schedule products: `Project_Schedule.view`, plus the entity-source View grants for every raw entity array used to derive the returned product.
- Milestones, Risks, Issues, Financial_Monitoring and Quality_Management datasets remain behind their respective feature-resource View grants.

The endpoint currently returns a single `access.schedule` flag and nulls all hierarchy arrays together. Target response access metadata must distinguish each independently authorized source; a user with Activities.view must not receive Module/Task/Sub-Task/Dependency rows merely because one schedule grant is present. Derived CPM and baseline summaries must not disclose data from a source whose View grant is absent. Project context access does not imply child entity access.

### B. Immutable baseline snapshot creation

`apiCreateProjectBaseline()` currently checks only the source-era schedule Approve action before creating a baseline row. Its snapshot builder directly reads and captures Module, Activity, Task, Sub-Task and active dependency source rows for the Project, and also captures the assigned project calendar identity/version/hash.

Target preauthorization must occur before any baseline row or audit write:
1. Require `Project_Schedule.approve` for the baseline approval operation.
2. Require `Project_Schedule.view` for schedule/calendar baseline context.
3. Require `Modules.view`, `Activities.view`, `Tasks.view`, `Sub_Tasks.view` and `Schedule_Dependencies.view` for the corresponding source arrays included in the immutable snapshot.
4. Validate Project assignment/ownership and active Project state, then capture the exact authorized source set under the existing lock and preserve the existing immutable snapshot, revision, read-back, audit and compensation safeguards.
5. If any required source grant is missing, deny before the baseline record, snapshot or audit is written. Do not silently omit a source array and claim a complete baseline.

This is an explicit approval plus source-read contract; Approve does not implicitly grant View of the data being approved.

### C. Reporting and export distinction

`apiGetProjectModuleReportData()` already requires the mapped resource Export action and filters the emitted rows to the Project. Retain that behavior. The Project Controls combined read endpoint is not an export endpoint and must not be used as an authorization shortcut for a download. Any future composite Project Controls export must require Export for each source resource actually emitted, as already required by the earlier composite schedule/EVM bundle findings.

Static source inspection only. No endpoint was called, no baseline was created, and no live source rows, permission rows, TEST or Production resource were accessed or changed.


## 39. Composite report and CSV export source provenance — 2026-12-15

### A. Server-side scoped CSV export inventory

Static review of `apiExportScopedDatasetCsv()` confirms the following current bundle contracts:

| Dataset key | Current single gate | Actual included source tables | Target export authorization |
|---|---|---|---|
| `schedule` | source-era schedule Export | Module, Activity, Task, Sub-Task, Schedule Dependencies, Baselines, Project Calendar Assignments, Milestones, Deliverables | Project_Schedule.export plus Modules.export, Activities.export, Tasks.export, Sub_Tasks.export, Schedule_Dependencies.export, Milestones.export and Deliverables.export for each included source. |
| `progress` | Progress.export | Progress Logs | Progress.export |
| `weekly_reports` | Weekly_Reports.export | Weekly Reports | Weekly_Reports.export |
| `quality` | Quality_Management.export | Quality Inspections, NCRs, Quality Actions, Quality Acceptance | Quality_Management.export |
| `evm` | source-era Financials Export | EVM Cost Baselines, Earned Value Evidence, Actual Costs, Period Controls, Period Snapshots | Financial_Monitoring.export plus every distinct source-resource Export grant required by the verified EVM provenance map; retain PMS-SCH-022 as the provenance authority. |
| `workload` | Team_Workload.export | Team Workload assignments | Team_Workload.export |
| `procurement` | alias resolver for Procurement_Logistics | Procurement records | Procurement_Logistics.export only |
| `financials` | alias resolver including Financial_Monitoring | Financial records | Financial_Monitoring.export only |
| portfolio default | Projects View plus conditional Projects Export check | Project records | Projects.export for all non-Administrator exports; no fallback from View to Export. |

The schedule bundle is not a single-resource export: it emits multiple canonical entity and feature datasets. A single Project_Schedule.export check cannot authorize every included source. All required source grants must be checked before any rows are read or CSV is generated; if a required grant is missing, deny the composite bundle rather than silently omitting data and presenting a partial bundle as complete.

The EVM bundle is not fully classified by this pass. Its source tables are identified, but their upstream provenance and distinct canonical resource ownership must be reconciled against PMS-SCH-022 before the complete target grant list is finalized. Do not infer that every EVM table belongs only to Financial_Monitoring merely because the current bundle is grouped under Financials.

### B. Client-side report, print and CSV paths

- `exportPhase8Csv()` serializes already-loaded Progress Logs or Weekly Reports directly in the browser. The action bar always renders CSV and Print/Save PDF controls; it does not use the returned `progressExport` / `weeklyExport` flags. The server read endpoint returns those flags but they are not applied to these controls. This remains under PMS-SEC-003 / DEP-100; target UI must gate each dataset's CSV/print/export affordance by its own Export action, and an auditable server export endpoint should recheck the grant.
- `generateProjectOverviewReport_()` assembles Project KPIs, Module/Activity/Task/Sub-Task progress, weekly narratives, Risks, Issues and Deliverables from the current dashboard payload, then prints locally. Its target Export action must be determined by the exact selected report sections and the source resources emitted; no broad Projects.view grant can authorize all those source arrays.
- `exportHierarchicalWbsTree_()` prints Module, Activity, Task, Sub-Task and Schedule Dependency data plus CPM results from the loaded schedule payload. Target export requires Project_Schedule.export and the corresponding Modules/Activities/Tasks/Sub_Tasks/Schedule_Dependencies export grants for all emitted source data.
- `exportCurrentModuleReport_()` routes WBS/Gantt tabs to client-side print generation, while ordinary feature-module reports call `apiGetProjectModuleReportData()`, which already enforces the mapped feature resource Export grant. Preserve this backend gate; the WBS/Gantt client-side paths need equivalent source-specific Export checks.
- Project Overview and Gantt print/PDF output are exports of data even when no CSV file is produced. Print, Save PDF, browser download, clipboard and generated report paths must all be classified as export actions, not treated as a free side effect of View.

### C. Traceability and open boundary

Existing PMS-SEC-003 / DEP-100 govern client-side export visibility and report action controls; PMS-SEC-023 / DEP-125 govern canonical resource mapping; PMS-SCH-022 governs EVM provenance. No duplicate finding was added. The source-level schedule bundle map is now known; the EVM map remains explicitly unresolved pending the authoritative provenance audit. Static source inspection only; no export endpoint was invoked and no file/data was downloaded.


### E. EVM export source-resource disposition

The EVM CSV branch was rechecked against `Security.gs:assertPermission_()` and the EVM source audit. The source-era `Financials` key is normalized to `Financial_Monitoring`; the exported five tables and both referenced source ledgers belong to the EVM/Financial Monitoring dataset. The CSV does not emit raw schedule hierarchy or calendar source rows. Accordingly, the target authorization for this specific EVM CSV is `Financial_Monitoring.export` only; no additional hierarchy or Project_Schedule Export grant is justified by the stored source IDs alone. PMS-SCH-022 remains OPEN for immutable array member provenance validation. This refines section 39.A without closing the separate provenance finding.


## 40. Governance Create/Edit/Approve action reconciliation and Change Approval stage defect — 2026-12-15

### A. Backend endpoint action map

| Workflow operation | Current backend gate | Target canonical gate |
|---|---|---|
| Create Change Request | Change_Management.create | Change_Management.create |
| Submit/withdraw/ordinary Change Request transition | Change_Management.edit | Change_Management.edit |
| Approve/reject Change Request | Approvals.approve | Approvals.approve |
| Create/update Change Approval stage | Current code selects Approvals.edit for Pending regardless of record existence | New Pending stage: Approvals.create; existing Pending stage edit/delegation: Approvals.edit |
| Decide Change Approval stage | Approvals.approve | Approvals.approve on an existing Pending stage only |
| Create Unified Action | Action_Register.create | Action_Register.create |
| Edit/transition Unified Action | Action_Register.edit | Action_Register.edit (preserve current workflow contract) |
| Create Meeting | Meeting_Management.create | Meeting_Management.create |
| Hold/cancel Meeting | Meeting_Management.edit | Meeting_Management.edit |
| Close Meeting | Meeting_Management.approve | Meeting_Management.approve |
| Create Document Revision | Document_Control.create | Document_Control.create |
| Submit revision / acknowledge transmittal | Document_Control.edit | Document_Control.edit |
| Approve/reject Document Revision | Document_Control.approve | Document_Control.approve |
| Create Quality Inspection/NCR/Quality Action | Quality_Management.create | Quality_Management.create |
| Record inspection result / verify Quality Action / record Acceptance | Quality_Management.approve | Quality_Management.approve |
| Ordinary Quality Action transition | Quality_Management.edit | Quality_Management.edit |
| NCR transition | Quality_Management.edit; Closing requires Quality_Management.approve | Preserve split: edit for ordinary transitions, approve for close |

The `apiGetGovernanceData()` read path already applies separate View checks for Change_Management, Approvals, Action_Register, Meeting_Management, Document_Control and Quality_Management. Preserve those source-specific read gates.

### B. New finding: PMS-SEC-026 — Change Approval stage lifecycle/action separation

`apiRecordChangeApproval()` selects `Approvals.edit` when requested status is Pending and `Approvals.approve` for Approved/Rejected/Skipped. It performs the stage lookup only after this gate, then passes `Boolean(existing)` to the save helper. Therefore:
- A caller with Approvals.edit but without Approvals.create can create a new Pending stage.
- A caller with Approvals.approve can create a new stage directly in Approved/Rejected/Skipped state when the remaining assignment/role/order checks pass.
- The stage endpoint does not enforce a two-step lifecycle of create Pending, then decide an existing Pending stage.

Target policy:
1. New stage must be created only in Pending state and requires Approvals.create.
2. Existing Pending stage metadata/delegation updates require Approvals.edit.
3. Approved/Rejected/Skipped decisions require Approvals.approve on an existing Pending stage. No decision-stage creation in the same request.
4. Preserve required approver role and identity, assigned-user decision restriction, Administrator-only skip with reason, sequential stage completion, immutable decisions, requester/approver segregation, Project ownership and audit attribution.
5. The preflight must identify the stage before selecting Create/Edit/Approve, while validating Project ownership before mutation.

Registered PMS-SEC-026 / DEP-128 / TST-SEC-016 / XWP-064. Finding is OPEN; test is NOT_STARTED.

### C. Governance UI action mismatch

`renderGovernanceModule_()` calculates one `canCreate` flag and uses it to render every form group. This groups Create, Edit and Approve operations together:
- Change Management: Create Change Request, Change Request transitions, and Approvals stage configuration/decision form are all shown only under Change_Management.create, even though stage operations require Approvals.create/edit/approve.
- Action Register: Create and transition forms are both shown under Action_Register.create; transition endpoint requires Action_Register.edit.
- Meetings: module-name mapping falls through to Quality_Management rather than Meeting_Management. Both Create and Held/Cancelled/Closed transition forms are gated by the wrong resource's Create flag; backend requires Meeting_Management.create/edit/approve.
- Document Control: create, submit, transmittal receipt and approve/reject forms are all shown under Document_Control.create, although backend operations require Create, Edit and Approve respectively.
- Quality Management: inspection/NCR/action/acceptance create, result, transition and verification forms are all shown under Quality_Management.create, although backend uses Create/Edit/Approve according to the operation.

The data-read endpoint itself has correct per-resource View gates. The defect is in UI affordance and action visibility; backend authorization remains authoritative. These UI issues are already covered by PMS-SEC-003 / DEP-100; this section refines their exact action matrix and adds no duplicate UI finding.

### D. Disposition and next work

The target UI must derive each form/button independently from the exact resource/action gate used by its endpoint. Do not expose transition/approval controls to Create-only users, and do not hide permitted Edit/Approve actions from users who lack Create. Correct the Meeting_Management mapping. Preserve DEC-010 drawer behavior when refactoring forms. No application source was changed and no endpoint was invoked.


## 41. Canonical per-entity Archive/Restore endpoint and audit-attribution crosswalk — 2026-12-15

### A. Source endpoints and current authorization

The current source implements five logical entity lifecycles through three endpoints:

| Canonical target entity | Current endpoint / discriminator | Current authorization path | Required target authorization |
|---|---|---|---|
| Project | `apiArchiveProject(projectId, archiveFlag, reason)` | `assertPermission_('Projects', 'edit', projectId)` for both values of `archiveFlag` | `Projects.archive` when archiving; `Projects.restore` when restoring |
| Module | `apiSetWbsRecordArchived(...)`, `recordType='main'` | `assertPrivilegedWbsRole_(projectId, 'edit')` → `WBS_Structure.edit` | `Modules.archive` / `Modules.restore` |
| Activity | `apiSetWbsRecordArchived(...)`, `recordType='activity'` | Same privileged-role and `WBS_Structure.edit` path | `Activities.archive` / `Activities.restore` |
| Task | `apiArchiveExecutionRecord(...)`, `recordType='SUB_ACTIVITY'` | Same privileged-role and `WBS_Structure.edit` path | `Tasks.archive` / `Tasks.restore` |
| Sub-Task | `apiArchiveExecutionRecord(...)`, `recordType='TASK'` | Same privileged-role and `WBS_Structure.edit` path | `Sub_Tasks.archive` / `Sub_Tasks.restore` |

Source evidence:
- `Code.gs:2798-2815`: Project archive and restore share the Projects Edit grant.
- `Code.gs:2932-2938`: `assertPrivilegedWbsRole_()` requires project assignment, applies a fixed privileged-role allowlist, and then requests the source-era `WBS_Structure` action.
- `Code.gs:3011-3068`: Module/Activity lifecycle uses the shared privileged WBS Edit gate; the audit module attribution is `WBS_Structure`.
- `Code.gs:4524-4661`: Task/Sub-Task lifecycle uses the same shared privileged WBS Edit gate; audit module attribution is `WBS_Schedule`.
- `Security.gs:2401-2437`: the current central resolver recognizes only View/Create/Edit/Delete/Approve/Import/Export, normalizes Procurement/Financials aliases, and applies configured permission checks after the Administrator shortcut. It has no Archive/Restore action support.

### B. Target contract and safeguards

1. Select the action from the requested lifecycle transition before any mutation: true means Archive; false means Restore. Reject missing/invalid transition values rather than coercing an ambiguous request.
2. Authorize the exact canonical resource/action pair in the table above. Archive and Restore are independent grants and never derive from Edit, Create, Delete, role name or another hierarchy entity's grant.
3. Retain trusted Administrator identity as the only global authority. For other users, preserve independent Project assignment and same-Project record ownership. Do not use a fixed Project Director/Project Manager/Assistant Project Manager allowlist as a substitute for the DEC-009 configurable grant.
4. Preserve all existing lifecycle safeguards: active Project restrictions; Module/Activity/Task/Sub-Task ancestry checks; active-child blocking; schedule dependency checks; historical Progress, Quality and EVM reference protection; Unified Action references; restore-parent validation; mutation lock; audit write/read-back; and rollback/recalculation behavior.
5. Canonicalize lifecycle audit attribution to `Projects`, `Modules`, `Activities`, `Tasks` and `Sub_Tasks`, respectively. Preserve the existing action event, actor identity, reason, before/after images and historical audit records; do not rewrite history.
6. The endpoint's existing shared implementation may remain a shared internal mechanism only if it selects and enforces the exact canonical entity/action pair server-side. UI visibility is not an authorization boundary.

### C. Existing traceability and verification boundary

This evidence refines **PMS-SEC-023 / DEP-125 / TST-SEC-013 / XWP-061**; it does not create a duplicate finding. The finding remains OPEN because the current runtime still uses Edit/role-based lifecycle gates and source-era attribution. This is static source inspection only: no endpoint was invoked, no permission row or application source was changed, and no test was executed. TST-SEC-013 remains NOT_STARTED pending authorized implementation and isolated TEST.



## 42. Canonical Procurement / Financial Monitoring and EVM endpoint identity crosswalk — 2026-12-15

### A. Verified source paths

| Capability | Source endpoint/helper | Current authorization identity | Required target identity |
|---|---|---|---|
| Procurement read | `apiGetProcurementFinancialData` (Code.gs:6559-6565) | `Procurement_Logistics.view` and `Financial_Monitoring.view` | Same two independent canonical View grants |
| Procurement create/update | `apiSaveProcurementItem` (Code.gs:6661 onward) | `Procurement.create/edit` | `Procurement_Logistics.create/edit` |
| Procurement delete | `apiDeleteProcurementItem` (Code.gs:6734 onward) | `Procurement.delete` | `Procurement_Logistics.delete` |
| Financial create/update | `apiSaveFinancialItem` (Code.gs:6752 onward) | `Financials.create/edit` | `Financial_Monitoring.create/edit` |
| Financial delete | `apiDeleteFinancialItem` (Code.gs:6835 onward) | `Financials.delete` | `Financial_Monitoring.delete` |
| EVM operations | `evmRequireProject_` (EVM.gs:10-14), shared by EVM create/approve/review/calculation endpoints | `Financials` plus active-Project check | `Financial_Monitoring` with resource-specific action and existing active-Project/ownership/source-reference safeguards |
| Procurement/Financial CSV | `apiExportScopedDatasetCsv` (Code.gs:7179-7310) | Alias arrays via `resolvePhase10PermCtx_`; audit labels `Procurement` / `Financials` | `Procurement_Logistics.export` / `Financial_Monitoring.export` and canonical audit attribution |
| Module report exports | `apiGetProjectModuleReportData` (Code.gs:10172 onward) | Already maps Procurement/Financial display selectors to canonical resources and requires Export | Preserve canonical gates; do not reintroduce display aliases as permission identities |

### B. Alias/fallback mechanism

- `resolvePhase10PermCtx_` (Code.gs:6532-6554) iterates `Financials`, `Financial Monitoring`, `Budget & Financials`, `Procurement & Financials` and `Procurement` aliases by default.
- If those checks fail, it attempts `Projects.view` and returns that context for Administrator/global-viewer role labels. This is an unnecessary authorization fallback in the target contract; trusted Administrator authority is already identity-derived in the central resolver.
- `assertPermission_` (Security.gs:2401-2437) currently normalizes Procurement and Financials aliases to the canonical resources at runtime. This is a source compatibility behavior, not an approved target-state resource identity.
- The EVM helper calls the Financials alias for every EVM action. Its action argument does distinguish create/approve/etc.; the target must retain the exact action distinction while changing the resource identity to Financial_Monitoring.

### C. Existing traceability and safeguards

This evidence refines **PMS-REP-001** (report/export permission identity) and **PMS-SEC-023 / DEP-125** (canonical permission resource namespace). It does not create a new finding or dependency. The current backend source has correct separate View gates for the combined Procurement/Financial reader and canonical feature Export in the module report endpoint, but CRUD/EVM/CSV paths still contain source aliases and the CSV resolver fallback.

Preserve independent Procurement_Logistics and Financial_Monitoring grants; Project assignment and active-Project checks; record Project ownership; Procurement Module reference validation; EVM baseline, financial source-link and ancestry validation; duplicate-ID guards; mutation locks; audit attribution and rollback. Do not automatically fan out historical grants or treat aliases as target permission rows.

Static source review only. No endpoint was invoked, no export was generated, no permission row or runtime data was accessed, no code was changed and no test was executed.



## 43. Active index.html action-gate reconciliation — Procurement/Financial Monitoring, Project Schedule, PMO and EVM — 2026-12-15

### A. Procurement and Financial Monitoring
- `index.html:5145` and `5270` derive shared form visibility from `create || edit`. Row Edit/Delete controls use individual flags, but an Edit-only user still sees a blank Add/Create form.
- `apiSaveProcurementItem` (`Code.gs:6661`) and `apiSaveFinancialItem` (`Code.gs:6752`) select Create when no record ID is supplied and Edit when an existing ID is supplied. Thus the Edit-only user is offered a Create path that the backend correctly denies. Create-only users do not receive Edit row controls.
- The backend still checks source-era Procurement/Financials identities. Section 42 already records target identities Procurement_Logistics and Financial_Monitoring; do not duplicate that namespace finding.
- Target UI: separate button-triggered Create and Edit drawers, each visible only for its exact action, under DEC-010. Keep independent Delete controls and backend authorization. This refines PMS-SEC-003 / DEP-100 and PMS-UI-001.

### B. Project Schedule, Gantt, baseline and calendar controls

| UI / operation | Current source behavior | Target action gate |
|---|---|---|
| Gantt workspace read | `apiGetGanttAndBaselines` is gated by `Gantt_Chart.view` (`Code.gs:4670`), although DEC-014 makes Gantt part of the single schedule authorization boundary. | `Project_Schedule.view`; no independent Gantt grant. |
| Gantt weighted-progress recalculation | The response returns `canEdit` from the schedule Edit grant and `canManageControls` from `isPrivilegedProjectRole_`. UI hides roll-up controls using only `canManageControls` (`index.html:2350-2356`); `apiRecalculateWeightedProgress` requires `WBS_Schedule.edit` (`Code.gs:4978`). | `Project_Schedule.edit`; no fixed role allowlist substitute. |
| Schedule baseline capture | The same role-only flag controls the button, while `apiCreateProjectBaseline` requires `WBS_Schedule.approve` (`Code.gs:4871`). Returned `canApprove` is not used. | `Project_Schedule.approve`; show the button from the effective Approve flag. |
| Calendar definition version | `apiCreateProjectCalendarVersion` calls `assertAdministrator_` (`Code.gs:4798`; `Database.gs:392`). The Project Work Calendar panel is shown only when `APP_STATE.ctx.isAdmin` (`index.html:2120, 2153`). | Preserve trusted-Administrator-only calendar-definition creation as an independent system safeguard. |
| Project calendar assignment | `assignProjectCalendarToProject_` requires `WBS_Schedule.edit` and Project assignment, then checks active-Project state and compare-and-set assignment version (`Database.gs:463` onward). The only UI assignment path is inside the Administrator-only definition form (`index.html:2290-2343`). | `Project_Schedule.edit` for assignment of an existing immutable version. Separate assignment UI from Administrator-only definition creation; retain concurrency, active-Project and ownership checks. |

The Gantt response supplies separate Edit and Approve flags; the active UI ignores them in favor of a role-derived flag. The current helper admits Administrator, Project Director, Project Manager and Assistant Project Manager, not a substitute for DEC-009 configurable actions. This refines PMS-SEC-003 / DEP-100 and PMS-SEC-023 / DEP-125. No new finding.

### C. PMO Digest, Escalations and Snapshots

| Operation | Current backend gate / UI evidence | Target disposition |
|---|---|---|
| Build/read PMO Digest | `apiBuildUnifiedPmoDigest` and source reads require `Projects.view` plus `assertPrivilegedManagementRole_` (`Code.gs:7767` onward). | Keep Project scope and source-module View checks; resolve dedicated PMO capability classification only through the existing PMO matrix/decision process. |
| Manual email dispatch | `apiDispatchPmoDigestEmail` requires `Projects.view` plus the same role allowlist (`Code.gs:7868`). Send Digest is rendered without a dispatch action flag (`index.html:6803`). `sendUnifiedDigestEmail_` calls the endpoint without an explicit idempotency key (`index.html:6820-6846`); this remains under PMS-API-004 / TST-API-003. | A read grant must not by itself authorize an email side effect. Keep dispatch candidates unapproved until the existing PMO decision; retain durable duplicate-send protection and audit outcomes. |
| Scheduled trigger configuration | UI hides Schedule unless `APP_STATE.ctx.isAdmin` and shows the form only when `res.isAdmin` (`index.html:6904` onward). Backend combines `Projects.view` with `isPhase17Admin_` (`Code.gs:7998`). | Preserve trusted Administrator-only trigger/system configuration; verify trusted identity rather than role labels under DEC-008. |
| Escalation create/update/resolve | UI always renders Save, Edit and Resolve controls (`index.html:7095-7250`). `apiUpsertEscalationItem` distinguishes new/existing records, but both require `Projects.edit` (`Code.gs:8274` onward). | Separate Create and Edit affordances/actions in the approved model; do not promote proposed PMO_Escalations or new keys without a formal decision. Preserve Project ownership, lock, audit and rollback. |
| Snapshot capture | Capture Snapshot is always rendered (`index.html:7495-7508`); `apiCapturePmoSnapshot` requires `Projects.edit` after the privileged-role check (`Code.gs:8535`). | Bind visibility to the approved action model. PMO_Snapshots remains a proposal, not an approved resource. Preserve immutable snapshot, actor, audit and rollback safeguards. |

The PMO Quick Access panel is itself shown through `canManageProject_()`, but that role-based visibility does not provide per-operation Create/Edit/dispatch authorization. Keep proposed PMO resources/actions unapproved until existing classification and decision work is complete. These mismatches refine PMS-SEC-003 / DEP-100; no duplicate finding or dependency.

### D. EVM UI integration boundary
- Active `index.html` contains no call to `apiGetEvmProjectData` or any EVM create/submit/review/approve/calculation endpoint. Its only EVM presentation is a read-only summary from `res.evmPeriod` when schedule and Financial Monitoring access are both present (`index.html:2994-3025`), plus an EVM CSV export control (`index.html:6146-6148`).
- `EVM.gs` describes the operational APIs as source-only until deployed with the matching database migration (`EVM.gs:1-7`). No active EVM authoring controls exist to reconcile; do not infer availability or invent a UI path.
- At implementation readiness, wire EVM operations to canonical `Financial_Monitoring` View/Create/Approve actions as applicable, preserving Project ownership, baseline revision, evidence, segregation-of-duties and source-link safeguards. EVM CSV remains `Financial_Monitoring.export` as resolved in sections 39/42.

### E. Traceability and verification
This tranche refines existing **PMS-SEC-003 / DEP-100 / TST-SEC-001**, canonical namespace **PMS-SEC-023 / DEP-125**, and digest duplicate-send **PMS-API-004 / TST-API-003**. No new finding, dependency, test ID or PMO resource/action.

Static inspection only. No endpoint, email, trigger, Script Property, permission row, spreadsheet, database, TEST or Production resource was accessed. No application source/runtime configuration was changed and no test was executed.


## 44. Source-by-source report, print and composite export authorization reconciliation — 2026-12-15

### A. Active report/print/download surfaces

| Surface | Current read/generation path | Current gap | Required target Export authorization |
|---|---|---|---|
| Project Overview report | `apiGetProjectOverviewData` (`Code.gs:2110`) requires `Projects.view`; it separately View-gates schedule hierarchy, Weekly Reports narratives, Risks, Issues and Deliverables. `generateProjectOverviewReport_` (`index.html:5941`) builds the selected report sections from `APP_STATE.projectOverviewData` and prints locally through `openPrintDocument_`. | No Export recheck for any selected section. View-loaded arrays can be assembled into a printable report. | Require `Projects.export` for Project fields; `Modules.export`, `Activities.export`, `Tasks.export`, `Sub_Tasks.export` for the hierarchy section; `Project_Schedule.export` for included schedule-derived KPIs/graphs; `Weekly_Reports.export` for narratives; and `Risks.export`, `Issues.export`, `Deliverables.export` for the respective selected sections. Derive the exact grant set from selected sections and deny the selected report atomically if any required grant is absent. |
| WBS hierarchy / schedule tree print | `apiGetProjectWbsAndSchedule` (`Code.gs:2825`) requires the current schedule View grant and returns Module, Activity, Task, Sub-Task, dependency and CPM data. `exportHierarchicalWbsTree_` (`index.html:5972`) renders the loaded data locally and prints it. | No Export action is checked before browser-side report generation. | Require `Modules.export`, `Activities.export`, `Tasks.export`, `Sub_Tasks.export`, `Schedule_Dependencies.export` and `Project_Schedule.export` for the corresponding emitted hierarchy/graph data. |
| Gantt print/PDF | `apiGetGanttAndBaselines` (`Code.gs:4672`) currently requires Gantt View and separately loads schedule hierarchy, dependencies, baselines and calendar data under schedule View. `exportCurrentModuleReport_` (`index.html:5993-5998`) clones the rendered workspace and prints locally. | The report path does not recheck Export for Project details, hierarchy, dependency graph, baselines or calendar content. | Require the applicable `Projects.export`, `Modules.export`, `Activities.export`, `Tasks.export`, `Sub_Tasks.export`, `Schedule_Dependencies.export` and `Project_Schedule.export` grants for the selected emitted content. No separate Gantt resource is permitted under DEC-014. |
| Daily Progress Logs / Weekly Reports CSV and print | `apiGetProgressAndWeeklyReports` (`Code.gs:5446`) requires `Progress.view`, separately reads Weekly Reports only when `Weekly_Reports.view` is granted, and returns `progressExport` and `weeklyExport` flags. `exportPhase8Csv` and `printPhase8View` (`index.html:4538-4576`) serialize/print browser-loaded rows. | Both controls are always rendered and neither function checks the returned Export flag. The reader is not an export endpoint. | For the active sub-tab, require `Progress.export` or `Weekly_Reports.export` respectively before producing CSV or print/PDF output. Prefer a server-side export/print payload endpoint that rechecks the exact grant and records the export audit event. |
| Ordinary feature-module report | `apiGetProjectModuleReportData` (`Code.gs:10172 onward`) maps the selected feature to its resource and calls `assertPermission_(resource, 'export', projectId)` before returning rows. | Positive backend control. The UI button is shown from a fixed tab-name list rather than the selected effective Export flag. The list includes `Meetings`, but the endpoint map has no `Meetings` entry, so that visible action fails with “Report export is not available for this module.” | Preserve the per-feature Export endpoint. Bind button visibility to the exact mapped resource Export flag. For Meetings, either provide the intended report mapped to `Meeting_Management.export` or do not render an unsupported report button. |
| Scoped CSV datasets | `apiExportScopedDatasetCsv` (`Code.gs:7179-7310`) handles Portfolio, Team Workload, Procurement, Financial, schedule, Progress, Weekly Reports, Quality and EVM dataset keys. | Workload, Progress, Weekly Reports and Quality have one corresponding resource gate; Procurement/Financial aliases and EVM identity are governed by existing PMS-REP-001/section 42 and the previously resolved EVM mapping. Portfolio checks Projects View and then tests its Export flag. Schedule is a composite bundle with multiple source resources but only one current schedule Export gate. | Use `Projects.export`, `Team_Workload.export`, `Procurement_Logistics.export`, `Financial_Monitoring.export`, `Progress.export`, `Weekly_Reports.export` and `Quality_Management.export` for their respective single-resource datasets. EVM remains `Financial_Monitoring.export` as already resolved in EVM_AND_PMO_REPORTING_AUDIT.md section 19.5; do not reopen that finding here. Portfolio must fail closed on `Projects.export`. The schedule bundle requires every exact source grant listed below. |

### B. Schedule CSV bundle — exact current source inventory and canonical target grants

The current `schedule` branch of `apiExportScopedDatasetCsv` emits nine table groups:
1. Module records.
2. Activity records.
3. Task records.
4. Sub-Task records.
5. Schedule Dependency records.
6. Schedule Baseline records.
7. Project Calendar Assignment records.
8. Milestone records.
9. Deliverable records.

The current implementation checks only the source-era schedule Export grant before reading all nine groups. DEC-014's 28-resource target namespace separates these emitted datasets across **Modules.export**, **Activities.export**, **Tasks.export**, **Sub_Tasks.export**, **Schedule_Dependencies.export**, **Project_Schedule.export**, **Milestones.export** and **Deliverables.export**. Baseline and calendar-assignment rows belong to Project_Schedule; the other seven named datasets retain their own canonical resource identity. No one broad schedule grant authorizes the other source resources.

Target contract: preflight every required source grant before reading any source rows or generating the composite CSV. If any required grant is absent, deny the entire bundle atomically; do not silently return a partial schedule export or expose which restricted source rows exist. Preserve exact Project filtering, uniqueness checks, source-row fidelity and export audit attribution. This expands the existing **PMS-SEC-016 / DEP-104** finding; no duplicate record is created.

### C. Additional source-contract observations
- The Project Overview API's View gates are independent and useful for dashboard composition, but do not constitute Export permission. Its report builder has selectable sections, so its export preflight must derive source grants from the actual selected sections rather than assume every dashboard source is included.
- The WBS and Gantt report functions use browser-loaded View data. Hiding their buttons is necessary for UI parity but is not sufficient; a server-side report/export boundary must recheck the exact source grants.
- The Progress/Weekly reader already returns distinct Export flags. The current browser action bar ignores them; retain those separate flags and do not infer Weekly Reports Export from Progress Export or vice versa.
- The module report API is a positive control: it checks the mapped resource's Export action and Project scope before returning records. Keep this exact backend pattern and align the UI to it. The Meetings button/map mismatch is a separate completeness issue within the same existing reporting/export finding.
- `ClientDeck.html` has print CSS but no report/download action; `Presentation.html` is removed and is not an active consumer. Database backup/template transfer remains a separate trusted-Administrator system operation, not a normal feature Export grant.

### D. Existing traceability and verification
This tranche refines **PMS-SEC-003 / DEP-100 / TST-SEC-001** for browser-side UI parity, **PMS-SEC-016 / DEP-104** for complete schedule bundle source authorization, and **PMS-REP-001 / TST-REP-001** for feature export mapping and report-route completeness. Existing EVM provenance remains **PMS-SCH-022 / TST-REF-012**; existing EVM CSV authorization resolution is preserved. No new finding, dependency or test ID is created.

Static inspection only. No report, CSV, print/PDF, endpoint, spreadsheet, permission row or runtime data was accessed or generated. No application source or runtime configuration was changed; no tests were executed.


## 45. Clipboard-based composite report outputs and source Export authorization — 2026-12-15

### A. Record-bearing clipboard outputs

| Clipboard action | Data producer / current gate | Output and source resources | Target disposition |
|---|---|---|---|
| Executive Report Text | `copyExecutiveReportText_` (`index.html:5886-5894`) copies `data.reportText` from `apiGetExecutiveDashboardData` (`Code.gs:6878 onward`). The API requires `Projects.view` and independently View-gates Team Workload, Financial Monitoring, Procurement, Progress and Weekly Reports. | Composite project/portfolio financial, procurement, progress, weekly-report and workload summary. | Require the exact Export grants for each source actually represented: `Projects.export`, `Team_Workload.export`, `Financial_Monitoring.export`, `Procurement_Logistics.export`, `Progress.export` and `Weekly_Reports.export`. No broad Projects View grant substitutes for these. |
| Alerts Digest | `copyAlertsDigest_` (`index.html:6499-6509`) copies `digestText` returned by `apiGetAlertThresholdsData` (`Code.gs:7320 onward`). The API uses a privileged-role guard plus `Projects.view`, then View-gates Team Workload, Financial Monitoring and Procurement. | Composite resource-capacity, budget and procurement alerts. | Require `Projects.export`, `Team_Workload.export`, `Financial_Monitoring.export` and `Procurement_Logistics.export` for the included alert sources. Retain Project assignment and source-completeness diagnostics. |
| Schedule Risk Digest | `copyScheduleRiskDigest_` (`index.html:6678-6689`) copies `digestText` from `apiGetScheduleRiskData` (`Code.gs:7580 onward`). The API uses a privileged-role guard plus `Projects.view`; it separately View-gates Milestones, Deliverables and Permits. | Composite overdue/due-soon item summary and source labels. | Require `Projects.export`, `Milestones.export`, `Deliverables.export` and `Permits.export` for the sources included in the digest. |
| Unified PMO Digest | `copyUnifiedDigestText_` (`index.html:6811-6817`) copies the text returned by `apiBuildUnifiedPmoDigest` (`Code.gs:7760 onward`). The builder uses a privileged-role guard and Projects View, then composes Executive Dashboard, Alert Threshold and Schedule Risk readers. | Union of Executive, Alert and Schedule Risk source data. | Require the union of applicable source Export grants: Projects, Team_Workload, Financial_Monitoring, Procurement_Logistics, Progress, Weekly_Reports, Milestones, Deliverables and Permits. Preflight the complete included-source set before returning clipboard-ready text; do not introduce a new PMO resource/action key without formal approval. |
| Snapshot report templates | `copyPhase19TemplateText_` (`index.html:7595-7601`) copies locally formatted text from `apiGetSnapshotsAndTemplatesData` (`Code.gs:8500 onward`). The reader uses a privileged-role guard plus Projects View, reads the snapshot archive and calls `computePhase19CurrentMetrics_`, which composes Executive, Alert, Schedule Risk and Escalation readers. | Financial, weekly and schedule/handover summaries derived from current metrics; the template includes open Escalation counts. | Require the underlying registered-source Export grants for each included metric. Escalation and snapshot capabilities remain unapproved PMO candidates; do not infer their authority from Projects.view or create new keys. Keep the copy/report path gated until the existing PMO decision matrix resolves the Escalation source and the snapshot output contract. Preserve immutable snapshot provenance. |

These clipboard actions are report exports even though they do not create files. They must not be treated as a free side effect of View. The current source reader gates are valuable for preventing unauthorized reads, but the separate Export action must also be enforced before returning a clipboard-ready report payload or before the client exposes a copy action. For a composite report, determine the exact sources represented in the output, preflight every corresponding Export grant, and deny the output atomically if any required grant is missing.

### B. Clipboard actions that are not ordinary feature-data exports
- `copyCutoverChecklist_` (`index.html:8005-8015`) copies system readiness metadata assembled from `apiGetSystemReadinessStatus` (`Code.gs:8800`): connected spreadsheet name/ID, active user/role, missing-tab counts and trigger counts. This is not a normal Project feature dataset. Preserve the separate System Readiness/system-metadata authorization classification in the existing PMO matrix and DEP-100; do not infer an ordinary Projects Export grant or expose system identifiers to unapproved roles.
- `copyGeneratedDeckUrl` (`index.html:8275-8281`) copies only the published presentation URL. It does not copy report records or source data. Keep its bearer-link disclosure/rotation/revocation controls under the separate Client Presentation token classification; do not treat it as a feature-data export.

### C. Existing traceability
This evidence refines **PMS-REP-001 / TST-REP-001** for clipboard report output and **PMS-SEC-003 / DEP-100 / TST-SEC-001** for PMO/system UI parity. Proposed PMO resource/action keys remain unapproved. No new finding, dependency, test ID or PMO permission key is created.

Static source inspection only. No clipboard operation was invoked, no report text copied, no endpoint called, no email sent, and no snapshot or system readiness action executed. No application source/runtime configuration or data was changed; no tests were run.


## 46. Final active report-selector and source-file export census — 2026-12-15

### A. Module report selector parity
The active `index.html` module-report tab allowlist contains 16 labels:
- Two special client-side report routes: `WBS and Schedule` and `Gantt Chart`.
- Thirteen ordinary feature report selectors, all present in the `apiGetProjectModuleReportData` backend map: Project Progress, Milestones, Deliverables, Permits, Risks, Issues, Repository, Weekly Reports, Team Workload, Approvals, Procurement and Logistics, Procurement & Logistics, and Financial Monitoring.
- One unsupported selector: `Meetings`. It appears in the UI allowlist but is absent from the backend map, so the visible report button reaches the endpoint's unsupported-module error. This remains within PMS-REP-001 / TST-REP-001; no duplicate finding.

### B. Scoped CSV selector parity
The active CSV UI exposes nine dataset keys — `portfolio`, `workload`, `procurement`, `financials`, `schedule`, `progress`, `weekly_reports`, `quality` and `evm` — matching the nine backend branches in `apiExportScopedDatasetCsv`. No unmatched UI dataset key was found. Their current/target gates and composite-source caveats are recorded in sections 39 and 44; EVM CSV authorization remains resolved under EVM_AND_PMO_REPORTING_AUDIT.md section 19.5.

### C. Remaining source-file scan
Searched the remaining inventoried source files for report/export/CSV/print/download producers: Governance.gs, ChangeSet.gs, Database.gs, ExecutionHierarchyProgress.gs, DatabaseSchemaManifest.gs, ClientDeck.html, DatabaseSchemaAudit.gs, FreshDatabaseInitializer.gs, FreshDatabaseAdminBootstrap.gs and WbsDiagnostic.gs. No additional report/download/CSV/print endpoint or browser export action was identified. ChangeSet's fingerprint helper is not an export producer. ClientDeck.html contains print styling only, with no report/download action. Presentation.html remains removed. Database backup/template transfer remains a distinct trusted-Administrator system operation.

This closes the active report-selector and source-file export census for the current inventoried source set. It does not close the outstanding permission implementation, composite-export acceptance tests, EVM source-array provenance or PMO candidate decision gates. No new finding, dependency or test ID was created. Static source inspection only; no exports, endpoints, data, TEST or Production resources were accessed.


## 47. PMO candidate reconciliation against DEC-014's fixed 28-resource namespace — 2026-12-15

### A. Derived PMO views versus stored PMO entities

| Capability | Current source evidence | Fit with fixed 28-resource base | Target recommendation |
|---|---|---|---|
| PMO Alerts | apiGetAlertThresholdsData reads Projects and source-View-gated Team_Workload, Financial_Monitoring and Procurement_Logistics. apiGetScheduleRiskData reads Projects and source-View-gated Milestones, Deliverables and Permits. | Derived projections; no independent source ledger. | Use exact source View grants and Project scope; remove fixed role allowlist as an extra business-action ceiling under DEC-009. Do not add PMO_Alerts to the base registry absent evidence of a separate confidentiality boundary. |
| Unified PMO Digest | apiBuildUnifiedPmoDigest composes Executive Dashboard, Alerts and Schedule Risk readers. | Derived composite; no independent source ledger. | Keep source View checks for read; treat copied or emailed digest text as Export requiring the union of exact source Export grants (section 45). No PMO_Digest resource key or dispatch verb is approved. |
| Cross-Module Work | apiGetCrossModuleWorkData reads Projects and separately checks View for Milestones, Deliverables and Permits. | Derived projection of existing feature resources. | Preserve each source View check and Project assignment; no independent PMO_Cross_Module_Work key unless a separate security boundary is formally established. |
| Escalations | apiGetEscalationsData and apiUpsertEscalationItem use Projects View/Edit plus a privileged-role guard for a separate persisted Escalation ledger. | No direct one-to-one resource in the fixed 28-resource base. | Keep PMO_Escalations as an unapproved classification candidate. Do not map it silently to Projects or create a new key; resolve its owner/resource and Create/Edit/transition contract by formal decision before implementation. |
| Snapshots | apiGetSnapshotsAndTemplatesData and apiCapturePmoSnapshot use Projects View/Edit plus a privileged-role guard for a separate snapshot archive. Current metrics compose Executive, Alert, Schedule Risk and Escalation sources. | No direct one-to-one resource in the fixed 28-resource base. | Keep PMO_Snapshots unapproved. Resolve ownership, scope and lifecycle against the existing decision process; preserve immutable contributor-set provenance, idempotency and audit. Do not authorize capture through Projects.edit in the target. |

### B. System-only and Client Presentation capabilities

- Digest trigger configuration: apiSaveDigestTriggerConfig and detailed trigger status use isPhase17Admin_. Security.gs confirms ctx.isGlobalViewer is set only from trusted Administrator authentication; this is an independent trusted-Administrator system safeguard. Preserve it. Do not turn trigger configuration into an ordinary Project grant.
- System Readiness: apiGetSystemReadinessStatus currently uses assertPrivilegedManagementRole_ plus Projects.view, and returns connected spreadsheet name/ID, tab availability and trigger counts. Unlike the digest trigger helper, it does not verify trusted Administrator identity. Target must restrict system identifiers and diagnostics to trusted Administrator; no ordinary Projects View or PMO candidate key should substitute.
- Client Presentation scope reader: apiGetPresentationScopeOptions currently uses Projects View plus the privileged-role allowlist and returns Module/WBS selector data and published deck metadata including Share_Token and shareUrl. Separate non-sensitive deck metadata from bearer-token retrieval; ordinary metadata View must never disclose token material.
- Client Presentation generation: apiGenerateClientPresentation currently uses Projects Edit plus the privileged-role allowlist, then reads Project, Module/WBS, Activity, Permit, Milestone, Deliverable, Risk and Issue sources without independent source View/Export checks. It publishes an externally accessible deck. Target must derive the exact source set from the selected focus/custom sections and require each corresponding canonical Export grant before publishing; Project assignment/ownership and a separately approved publish/create capability remain mandatory. Do not add Client_Presentations or Client_Presentation_Tokens to the fixed 28-resource base without formal approval.
- Digest email dispatch: apiDispatchPmoDigestEmail currently accepts a client-supplied body and sends it after only the privileged-role guard plus Projects View. It does not bind the body to a server-generated source manifest or source Export grants. Target must authorize the exact report source set, require explicit approved dispatch authority, validate recipients and retain durable duplicate-send protection under PMS-API-004 / TST-API-003. The proposed dispatch verb is not part of DEC-009's currently approved common action set and remains unapproved.

### C. Fixed-registry decision and implementation boundary

DEC-014's 28-resource base remains unchanged. The PMO candidate labels in PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md are analysis-only; none is approved, seeded, migrated or added to SYSTEM_MODULES. Derived PMO views should use the exact underlying feature View grants. Record-bearing PMO report outputs and public presentation generation require the exact underlying source Export grants. Standalone Escalation and Snapshot ledgers remain unresolved because neither should be silently collapsed into Projects. System trigger and readiness controls remain independent trusted-Administrator operations. Client bearer-token material remains a separate sensitive capability.

This section reconciles source evidence and target disposition only; it does not approve any new resource key or action verb and does not alter DEC-008/009/014. It refines PMS-SEC-003 / PMS-REP-001 / DEP-100 and existing TST-SEC-001 / TST-REP-001. No duplicate finding, dependency or test ID.

Static source inspection only. No digest email, trigger, snapshot, escalation, presentation, bearer token, spreadsheet, permission row, TEST or Production resource was accessed or changed. No endpoint was invoked and no tests were run.


## 48. Consolidated target role/resource/action matrix and implementation dependency map — 2026-12-15

### A. Binding registry and role model

This consolidation uses DEC-008, DEC-009, DEC-013 and DEC-014 only. It does not create a new permission architecture or reopen the approved namespace.

The exact 28-resource target registry is:

| # | Canonical resource | Target boundary |
|---:|---|---|
| 1 | Portfolio | Portfolio-level projections; record exports remain source-resource gated. |
| 2 | Projects | Project records and Project lifecycle. |
| 3 | Modules | Module records. |
| 4 | Activities | Activity records, including Activity scheduling fields. |
| 5 | Tasks | Task records. |
| 6 | Sub_Tasks | Sub-Task records. |
| 7 | Project_Schedule | Cross-entity schedule, baseline, calendar, Gantt and schedule-report presentation. |
| 8 | Schedule_Dependencies | Typed schedule dependency graph and edge operations. |
| 9 | Progress | Progress records and review workflow. |
| 10 | Milestones | Milestone records. |
| 11 | Deliverables | Deliverable records and approval status boundary. |
| 12 | Permits | Permit records. |
| 13 | Risks | Risk records. |
| 14 | Issues | Issue records. |
| 15 | Repository | Repository records. |
| 16 | Weekly_Reports | Weekly report records. |
| 17 | Team_Workload | Workload records and views. |
| 18 | Approvals | Approval stages and decisions. |
| 19 | Change_Management | Change requests and change workflow. |
| 20 | Action_Register | Unified action records. |
| 21 | Meeting_Management | Meeting records and meeting workflow. |
| 22 | Document_Control | Controlled documents and revisions. |
| 23 | Quality_Management | Quality records and workflows. |
| 24 | Procurement_Logistics | Procurement records. |
| 25 | Financial_Monitoring | Financial records and monitoring. |
| 26 | Excel_Import_Export | Import/export orchestration; source-resource grants remain independently required. |
| 27 | Users_Admin | User and role administration, subject to trusted-Administrator safeguards. |
| 28 | Audit_Logs | Audit-log access. |

No source-era hierarchy resource, domain alias, compatibility fallback or dual-write is part of the target registry. In particular, old hierarchy/schedule permission names and Procurement/Financial aliases remain migration-source evidence only.

The seven source-defined role labels remain the exact role registry: Administrator, Project Director, Project Manager, Assistant Project Manager, Management, Project Team Member and Client. Under the previously approved assignment-scoped authorization requirement, each non-Administrator grant is bound to a specific Assignment_ID and canonical resource/action. Project_Role and Assigned_Role are descriptive assignment snapshots, not permission sources; changing a role does not create, revoke or transfer grants. The six non-Administrator labels are not grant templates. Trusted Administrator global authority remains identity-derived under DEC-008.

### B. Action vocabulary and lifecycle separation

The target common action vocabulary is the seven existing actions — view, create, edit, delete, approve, import and export — plus the two separately required lifecycle actions — archive and restore.

DEC-013 mandates archive and restore independently for each of Projects, Modules, Activities, Tasks and Sub_Tasks. Neither action may be inferred from edit, another entity's grant or a role name.

No dispatch, publish, manage_links or other additional action is approved. In particular, PMO_Digest.dispatch remains a proposal and Can_Dispatch must not be added to the target common schema unless formally approved.

### C. Initial resource/action applicability crosswalk

The following is a consolidated source-evidence and design-candidate crosswalk, not an approved grant matrix. It records minimum action paths already evidenced in the current source/audit records or mandated by binding decisions. It is deliberately not a claim that the listed actions are the complete supported set. Any action not established below remains unclassified and must not be enabled by inference.

| Canonical resource | Evidence-backed candidate actions | Qualification / remaining classification |
|---|---|---|
| Portfolio | view | Portfolio projections use Portfolio.view. The portfolio CSV contains Project summary records only and is authorized by Projects.export with per-Project assignment filtering; composite reports require the exact Export grant for every additional source resource actually included. No separate Portfolio.export is established. |
| Projects | view, create, edit, export, archive, restore | Projects.export authorizes the Project-summary portfolio CSV. Archive/Restore are separate under DEC-013. No Project hard-delete endpoint was found in the inspected active source; do not infer Projects.delete. Ordinary metadata edit on archived Projects remains restricted. |
| Modules | view, create, edit, delete, archive, restore, export | Dedicated endpoint supports guarded hard Delete as well as separate Archive/Restore. Preserve Module parent/Project ancestry, child/reference guards and progress rollback. |
| Activities | view, create, edit, delete, archive, restore, export | Dedicated endpoint supports guarded hard Delete as well as separate Archive/Restore. Preserve Activity parent/Project ancestry, dependency/reference guards and progress rollback. |
| Tasks | view, create, edit, archive, restore, export | Current source exposes Archive/Restore only; no Task hard-delete endpoint was found, and generic registry deletion explicitly blocks hierarchy records. Do not infer Tasks.delete. |
| Sub_Tasks | view, create, edit, archive, restore, export | Current source exposes Archive/Restore only; no Sub-Task hard-delete endpoint was found, and generic registry deletion explicitly blocks hierarchy records. Do not infer Sub_Tasks.delete. |
| Project_Schedule | view, edit, approve, export | Baseline capture currently uses Approve; Project Calendar assignment uses Edit; calendar-definition version creation is trusted-Administrator-only. Gantt is not a separate resource; Gantt Activity quick-update also requires Activities.edit. |
| Schedule_Dependencies | view, create, edit, delete, export | Edge clearing is implemented as logical deactivation with an audit record; classify it as Delete while preserving the historical edge row. Do not hard-delete without separate evidence. |
| Progress | view, create, edit, approve, export | Linked Activity synchronization additionally requires Project_Schedule.edit; constrained derived writes follow the adopted policy in section 36. |
| Milestones | view, create, edit, delete, export | Generic Project Controls registry writer exposes Create/Edit/Delete; report/publication requires Export. |
| Deliverables | view, create, edit, delete, approve, export | Generic registry exposes Create/Edit/Delete; approval outcomes require Deliverables.approve, not Create/Edit alone (PMS-SEC-020). |
| Permits | view, create, edit, delete, export | Generic Project Controls registry exposes Create/Edit/Delete; report/publication requires Export. |
| Risks | view, create, edit, delete, export | Generic Project Controls registry exposes Create/Edit/Delete; report/publication requires Export. |
| Issues | view, create, edit, delete, export | Generic Project Controls registry exposes Create/Edit/Delete; report/publication requires Export. |
| Repository | view, create, edit, delete, export | Generic Project Controls registry exposes Create/Edit/Delete; report/publication requires Export. |
| Weekly_Reports | view, create, edit, delete, export | CSV/print requires its own Export grant, distinct from Progress. |
| Team_Workload | view, create, edit, delete, export | Cross-Project roll-ups require the corresponding resource grant for every contributing Project and a canonical identity key. |
| Approvals | view, create, edit, delete, approve, export | Covers both Project Approvals registry rows and Change_Approvals workflow stages. Delete applies only to eligible Project Approvals registry rows; Change_Approvals stages are immutable and explicitly non-deletable. Export is source-evidenced by the Project module report route. New Pending stage = Create; existing Pending edit/delegation = Edit; decision of existing Pending stage = Approve. |
| Change_Management | view, create, edit | No active Change_Management hard-delete or Export endpoint was found. Preserve Change Request transition, stage ordering, assignment and segregation rules; decision authority is separately Approvals.approve. |
| Action_Register | view, create, edit | No active Action_Register Delete or Export endpoint was found. Preserve canonical source entity identity and same-Project scope. |
| Meeting_Management | view, create, edit, approve | Meeting close/decision paths require the exact action; unsupported Meetings report selector remains tracked separately. |
| Document_Control | view, create, edit, delete, approve | Create/Edit/Approve are endpoint-backed; eligible non-approved revision deletion is exposed through the Change Set documents domain and requires Document_Control.delete preauthorization. No current Document_Control Export endpoint was found. Preserve revision identity, evidence, reviewer segregation and immutable approved history. |
| Quality_Management | view, create, edit, delete, approve, export | Create/Edit/Approve are endpoint-backed; Change Set delete operations require Quality_Management.delete preauthorization. Preserve NCR/inspection ancestry and approval/acceptance boundaries. |
| Procurement_Logistics | view, create, edit, delete, export | Use only this canonical resource for procurement CRUD/export; no source alias or Projects fallback. |
| Financial_Monitoring | view, create, edit, delete, approve, export | EVM submit/review/approval paths use the Financial Monitoring authorization boundary; use only this canonical resource for financial/EVM export, with no source alias or Projects fallback. |
| Excel_Import_Export | system-only import/export orchestration | Database backup/template/import safeguards remain trusted-Administrator-only; no ordinary role Import grant is established. Feature dataset export still requires each source resource's Export grant. |
| Users_Admin | view, create, edit | User deactivation uses Edit. Account hard deletion is separately trusted-Administrator-only and must not be converted to a configurable Users_Admin.delete grant. |
| Audit_Logs | trusted-Administrator-only view; system append | apiGetExecutiveDashboardData returns scoped Audit_Logs rows only when ctx.isAdmin === true; no standard CSV Export route exists. Do not grant non-Administrator View or Export until an explicit audience/redaction/retention contract is approved. writeAuditLog_ remains system-generated; no ordinary Create/Edit/Delete. |

Matrix limitation: this table is not yet the frozen resource-specific applicability registry. It does not approve role grants, assign defaults, or authorize schema changes. Before implementation, complete the remaining endpoint/action census and explicitly classify every one of the nine actions as applicable or unsupported for every resource. Unsupported combinations must deny. Do not convert an unclassified action into an implicit grant.

### D. Role/resource grant matrix status

The earlier count of 168 role/resource pairs is not the target grant model and must not be used to prepare six role-based TRUE/FALSE matrices. The target grant identity is one explicit Assignment_ID + canonical Resource_Key record, with the nine action values classified by section 57. A user's Project_Role does not determine those values. Every active Project Assignment is evaluated independently; new assignments start with all actions denied, and changing a role does not alter grants.

Trusted Administrator global authority remains identity-derived and is not represented by assignment grant rows. Any retained Administrator display row cannot confer or restrict global authority.

### E. Implementation dependency map

| Sequence | Dependency / workstream | Required deliverable and gate |
|---:|---|---|
| 1 | Registry and schema — WP-02/WP-03 | Freeze the 28 canonical resources and nine action fields; design the assignment-scoped permission relation keyed by Assignment_ID + canonical Resource_Key. Add Archive/Restore fields after schema approval; do not treat the current Role_Permissions role/resource table as the target grant store or add Can_Dispatch without approval. |
| 2 | Endpoint/action contract — WP-02/WP-05/WP-06 | Map every endpoint, mutation, composite read/export and audit attribution to exact canonical resource/action pairs. Preauthorize every operation before any write; preserve Project scope, ownership, ancestry, approval segregation and trusted system safeguards. |
| 3 | Resolver and preflight — WP-02/WP-03 | Replace fixed role ceilings and missing-row inheritance with one unique explicit Assignment_ID/resource grant record; missing, duplicate, unknown, malformed or unsupported values deny. Keep the source Role_Permissions preflight read-only and design a separate assignment-grant preflight. |
| 4 | Administrator management — WP-02/WP-07 | Add trusted-Administrator-only permission writer and schema-driven UI; require reason, actor, before/after values, lock, read-back and audit. No browser-only authorization. |
| 5 | Page and action UI parity — WP-02/WP-07 | Derive page visibility and action affordances from effective View/action grants; remove role-name-only business gates. Preserve trusted-Administrator-only system pages and applicable DEC-010 drawer workflows. |
| 6 | Audit and change traceability — WP-02/WP-05 | Reuse existing Audit_Logs fields where sufficient: Action, Module_Name, Record_ID, Previous_Value, Updated_Value, Reason_For_Change and actor fields. Do not add columns unless a source-backed gap is demonstrated. |
| 7 | Historical grant reconciliation — WP-02/WP-04 | Snapshot/fingerprint source permission rows; classify aliases, duplicates, missing pairs and ambiguous broad grants. No automatic fan-out, Edit-to-Archive/Restore conversion, row selection, deletion or normalization. |
| 8 | Acceptance and TEST — WP-08 | Reuse TST-SEC-001, TST-SEC-010, TST-SEC-013, TST-SEC-014–016, TST-REP-001 and linked XWP dependencies. Offline fixtures precede separately authorized isolated TEST validation. No Production work. |

### F. Minimum formal decision package before grant migration

1. Assignment grant model: confirm the target permission storage contract and Administrator workflow for Assignment_ID × canonical Resource_Key × nine action flags. No role-based TRUE/FALSE grant matrix is authorized; current role ceilings and Project_Role values are not grant sources.
2. PMO capability disposition: either formally approve the exact independent resource/action boundaries for Escalations, Snapshots, Client Presentations and bearer-token operations, including whether a digest dispatch action is required, or explicitly defer/block those capabilities outside the 28-resource base. No candidate key or dispatch action is approved today.

The following do not require reopening: target hierarchy, the 28-resource namespace, trusted Administrator global authority, zero-cost policy, separate Archive/Restore semantics, fail-closed handling of missing/duplicate/unknown rows, and source-specific Export checks. The recommended missing-row behavior is deny; a trusted Administrator may create an explicit row with all actions initially FALSE, then grant only reviewed actions with a reason and audit event.

The current Audit_Logs fields can represent permission changes through a canonical action/resource/record reference, structured before/after values, reason and actor attribution. Reuse this contract unless later source evidence demonstrates a concrete retention or queryability gap.

### G. Status and verification boundary

This section consolidates existing evidence and technical recommendations; it does not approve grants, add resources/actions, amend DEC-008/009/013/014, or authorize implementation. The PMO candidates remain blocked. WP-02 remains AUDITING; dependent WP-03/WP-04/WP-05/WP-06/WP-07/WP-08 work remains at its recorded status. All acceptance scenarios remain NOT_STARTED.

Static repository inspection and documentation design only. No source code, manifest, dictionary, permission row, spreadsheet, Apps Script project, Script Property, trigger, TEST or Production resource was changed or accessed. No endpoint or test was executed.


## 49. Backend permission-call census and action applicability refinements — 2026-12-15

### A. Source set and method

Read-only source scan against the authoritative branch:
- Code.gs — blob SHA 0531ce3706fa77fa894a5bec81caea1532874b84.
- Security.gs — blob SHA f84b6c4c27f0cd1170181066627b4fd3a8723eb2.
- Governance.gs — blob SHA 08079a638eb55b398ee9de947de6360ba09b8cbf.
- ChangeSet.gs — blob SHA f27072f036c5f55b7709a8ed7081349796ca5c03.
- EVM.gs — blob SHA ec161fd25af732afbcd511bc71765d3e142ca431.
- ExecutionHierarchyProgress.gs — blob SHA bdbef2dcc8bc5851efb8b0e41fb3203598916a0b.

The scan enumerated literal assertPermission_ calls, variable/dynamic permission calls, registry configurations, EVM action arguments, report/export maps and the current API allowlist. This is a static call-site census; it does not prove runtime behavior or close every action's semantic applicability.

### B. Source-to-target action evidence

| Current source path / contract | Current source action evidence | Canonical target disposition |
|---|---|---|
| Module writer and lifecycle | apiSaveMainWbs uses WBS_Structure Create/Edit behind a fixed privileged-role helper; apiSetWbsRecordArchived uses WBS_Structure.edit for both archive and restore. | Modules.create/edit and Modules.archive/restore. Remove the role-name ceiling; lifecycle is separate from Edit. |
| Activity writer and lifecycle | apiSaveActivity uses Schedule_Activities Create/Edit behind a fixed role/ownership helper; archive uses WBS_Structure.edit. | Activities.create/edit and Activities.archive/restore. Activity dependency changes additionally require Schedule_Dependencies actions. |
| Task and Sub-Task writers/lifecycle | apiSaveSubActivity and apiSaveTask use the WBS structure helper for Create/Edit; apiArchiveExecutionRecord uses the same legacy Edit gate for both lifecycle directions. | Tasks and Sub_Tasks have independent Create/Edit and Archive/Restore grants. Do not share one entity grant. |
| Schedule and Gantt readers | apiGetProjectWbsAndSchedule uses WBS_Schedule.view; apiGetGanttAndBaselines uses Gantt_Chart.view and then WBS_Schedule.view; Project Controls inputs also use one WBS_Schedule.view for multiple hierarchy/schedule datasets. | Project_Schedule.view governs schedule/Gantt/baseline/calendar presentation. Modules, Activities, Tasks, Sub_Tasks and Schedule_Dependencies require their own View grants for separately exposed entity datasets. |
| Schedule dependency writer | apiSaveExecutionDependency uses Dependencies Create/Edit. | Schedule_Dependencies.create/edit. Delete applicability remains unconfirmed by this direct-call scan and must be checked against every edge deactivation/deletion path. |
| Project Controls registry | CONTROLS_REGISTRY_CONFIG includes Milestones, Deliverables, Permits, Risks, Issues, Repository and Approvals. The generic registry endpoints use the configured resource for View, Create/Edit and Delete. | All seven resources require explicit View/Create/Edit/Delete classification. Report output additionally requires the exact resource Export grant. Deliverables approval outcomes require Deliverables.approve. Approvals stage creation/edit/decision are distinct Create/Edit/Approve operations. Approval Delete must be reconciled with immutable history safeguards. |
| Progress and weekly reports | Progress reader/writer/reviewer use Progress View/Create/Edit/Approve; Weekly Reports writer/deleter use Weekly_Reports Create/Edit/Delete; Project Overview also composes Progress and Weekly Reports. | Keep Progress and Weekly_Reports independent. Progress-linked Activity synchronization additionally requires Project_Schedule.edit. CSV/print requires each respective Export grant. |
| Team Workload | Team Workload readers/writer/deleter use Team_Workload View/Create/Edit/Delete. | Team_Workload View/Create/Edit/Delete; Export remains separately gated. Cross-Project aggregation requires the grant for each contributing Project and a canonical identity key. |
| Procurement and Financial Monitoring | Procurement/Financial writers and deleters use source aliases; readers use canonical View; EVM passes Create/Approve/View through the Financials alias; scoped exports use alias resolution. | Use Procurement_Logistics and Financial_Monitoring only. Financial_Monitoring must cover EVM View/Create/Approve and Export as applicable. Remove aliases/fallbacks during controlled implementation. |
| Governance — Meetings | Governance endpoints use Meeting_Management Create/Edit/Approve. | Meeting_Management.view/create/edit/approve; preserve transition rules and Project scope. |
| Governance — Change Requests and Approvals | Change request creation/edit uses Change_Management; decisions use Approvals.approve; approval stages use Approvals.edit/approve, with the new-stage defect already tracked. | Change_Management.view/create/edit and Approvals.view/create/edit/approve. Reuse PMS-SEC-026 / DEP-128 / TST-SEC-016. |
| Governance — Unified Actions | Unified Action create/update/transition uses Action_Register Create/Edit. | Action_Register.view/create/edit. No separate delete action was established in this scan. |
| Governance — Document Control | Document revision endpoints use Document_Control Create/Edit/Approve. | Document_Control.view/create/edit/approve; Change Set deletion also requires Document_Control.delete before any write. |
| Governance — Quality | Quality inspection/NCR/action/acceptance endpoints use Quality_Management Create/Edit/Approve. | Quality_Management.view/create/edit/approve; Change Set deletion also requires Quality_Management.delete before any write. |
| Change Set execution | apiApplyApprovedChangeSet currently requires Approvals.approve, then applies update/delete operations across Module, Activity, Financial Monitoring, Team Workload, Risk, Document Control and Quality domains without matching per-operation resource Edit/Delete checks. | Preauthorize each operation against the exact canonical resource Edit/Delete action before Prepared journal or business writes. Reuse PMS-SEC-024 / DEP-126 / TST-SEC-014. |
| Portfolio export | apiExportScopedDatasetCsv portfolio branch checks Projects.view and Projects.export, then filters Project summary rows by global/assigned Project scope. | Projects.export authorizes the Project-summary CSV; no separate Portfolio.export is established. Preserve per-Project scope. |
| Feature module reports | apiGetProjectModuleReportData uses an explicit resource map and each mapped resource's Export action. | Retain exact per-resource Export. The supported selector list and Meetings mismatch remain under PMS-REP-001 / TST-REP-001. |
| Composite schedule CSV | The schedule export emits nine groups across Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Project_Schedule, Milestones and Deliverables, while the current branch checks one source-era schedule Export grant. | Preflight all eight canonical source Export grants before any source read/output; deny atomically. Reuse PMS-SEC-016 / DEP-104 / TST-REP-001. |
| EVM CSV | EVM CSV currently uses the Financials alias. | Financial_Monitoring.export; preserve the already-resolved mapping. EVM source-array provenance remains separate under PMS-SCH-022 / TST-REF-012. |
| Database transfer and readiness | Import/backup/template paths use dedicated trusted-Administrator guards rather than ordinary feature permission calls. | Preserve trusted-Administrator-only system safeguards. Do not turn database transfer into ordinary Excel_Import_Export grants. |
| Audit trail | writeAuditLog_ appends Audit_Logs records; apiGetExecutiveDashboardData also returns scoped audit rows when ctx.isAdmin === true. No standard CSV Export route was found. | Preserve trusted-Administrator-only audit reading; do not infer configurable non-Administrator View or Export. Audit creation remains a system-generated append, not an ordinary user Create action. |

### C. Action applicability corrections to section 48

The Project Controls registry configuration confirms Delete endpoints for Milestones, Deliverables, Permits, Risks, Issues, Repository and Approvals. Change Set domains additionally require explicit Delete/Edit preauthorization for Modules, Activities, Financial_Monitoring, Team_Workload, Risks, Document_Control and Quality_Management. These are target action requirements even though the current Change Set executor does not enforce the per-operation grants.

Financial Monitoring also carries EVM Create/Approve/View paths, not only financial CRUD and Export. The portfolio summary CSV is a Projects.export operation, not Portfolio.export. Audit_Logs remains unclassified for read/export because the inspected active API surface only establishes audit writes.

### D. Remaining classification boundary

The current source uses dynamic resource/action arguments and source-era aliases. Before the applicability registry is frozen, continue checking:
- all nine actions against every canonical resource, including unsupported combinations;
- Project_Schedule baseline/calendar create, edit, approve and delete boundaries;
- Schedule_Dependencies edge deactivation versus hard deletion;
- Project and entity delete semantics versus Archive/Restore and historical-reference guards;
- Users_Admin and Audit_Logs read/write audience and system safeguards;
- import applicability outside trusted-Administrator-only database transfer;
- composite reader and export source sets, including the per-Project contributor set.

No action is approved merely because the current source exposes it in the global seven-action list. Unclassified combinations remain denied pending evidence and formal applicability approval.

Static source inspection only. No API endpoint, spreadsheet, permission row, Script Property, trigger, TEST or Production resource was accessed or changed. No runtime test was executed. No new finding, dependency, test or decision ID was created.


## 50. Schedule lifecycle, dependency-edge and system-administration action boundaries — 2026-12-15

### A. Project Schedule baseline and calendar operations

| Endpoint / helper | Current source authorization | Target action classification |
|---|---|---|
| apiGetProjectCalendar | WBS_Schedule.view plus explicit Project assignment | Project_Schedule.view. |
| apiCreateProjectBaseline | WBS_Schedule.approve before immutable Project_Baselines snapshot creation | Project_Schedule.approve is source-evidenced. Whether a separate Project_Schedule.create grant is also required remains open; do not infer it from record creation alone. |
| apiAssignProjectCalendar / assignProjectCalendarToProject_ | WBS_Schedule.edit, repeated after lock, plus Project assignment and active-Project validation | Project_Schedule.edit. Preserve compare-and-set assignment version, immutable calendar version, exact Project scope and audit. |
| apiCreateProjectCalendarVersion | assertAdministrator_() | Keep calendar definition/version creation trusted-Administrator-only. Do not expose it as ordinary Project_Schedule.create without a separate decision. |
| apiQuickUpdateGanttActivity | WBS_Schedule.edit, then updates Activity schedule fields | Activities.edit is mandatory because the persisted record is an Activity. Whether Project_Schedule.edit is an additional required boundary remains the existing PMS-SEC-021 action-boundary question. |
| apiRecalculateWeightedProgress | WBS_Schedule.edit; adds Quality_Management.view for Accepted Quantity-Based Accomplishment | Project_Schedule.edit for the schedule roll-up; preserve Quality_Management.view for accepted-quantity source data. Any additional Progress action must be supported by a distinct source operation, not inferred. |

The baseline snapshot captures Module, Activity, Task, Sub-Task, dependency, baseline and calendar source state. The Project_Schedule view boundary does not replace the independent canonical entity grants required when a caller directly reads or exports those source records.

### B. Schedule dependency edge deactivation

apiSaveExecutionDependency currently checks whether the caller has either Dependencies.create or Dependencies.edit before reading the requested schedule node. It then determines whether the managed edge is new or existing. When the user clears/replaces a predecessor, the endpoint sets Is_Active to FALSE and writes an ARCHIVE_EXECUTION_DEPENDENCY audit event; it preserves the dependency row rather than hard-deleting it.

Target classification:
- New edge: Schedule_Dependencies.create.
- Existing edge update/reactivation: Schedule_Dependencies.edit.
- Removal from the active graph: Schedule_Dependencies.delete, implemented as a soft deactivation retaining the historical edge and audit evidence.
- The current Create-OR-Edit precheck is too broad for a removal operation; the target must require the exact action before reading or mutating the edge.
- No hard-delete operation was identified in this endpoint. Do not equate logical deactivation with physical row deletion.

This is an action-boundary refinement of the existing namespace/endpoint coverage work. Reuse PMS-SEC-003 / DEP-100 / TST-SEC-001 and the existing typed dependency relationship evidence; do not create a duplicate finding without a separate source-backed defect record.

### C. User administration and audit access

- apiGetUsersList uses Users_Admin.view.
- apiCreateUser uses Users_Admin.create.
- apiUpdateUser and apiToggleUserStatus use Users_Admin.edit.
- apiAdminDeleteUser uses assertAdministrator_() and independent last-trusted-Administrator, identity-reference and rollback safeguards. It does not use Users_Admin.delete; retain the trusted-Administrator-only boundary.
- apiGetRoleAccessAdminData uses Projects.view to authenticate/scope the call, then returns role/user administration rows only when the caller is a trusted Administrator. This read path must be reconciled to the future Administrator permission-management contract; Projects.view must not become the target authority for editing role grants.
- apiGetExecutiveDashboardData is an active composite reader for Audit_Logs: it returns scoped audit rows only when ctx.isAdmin === true. No dedicated Audit_Logs reader or standard CSV Export route was found. Keep audit reading trusted-Administrator-only by default; do not add configurable non-Administrator View or Export without a separately approved audience/redaction/retention contract. writeAuditLog_ remains a system append.

### D. Import/export and system safeguards

Database import, backup, template creation and fresh-database operations use dedicated trusted-Administrator guards. They are not evidence of ordinary role-level Excel_Import_Export.import/export grants. Preserve the separate system safeguard. Feature exports remain gated by each canonical source resource and, for composite output, by the full required source grant set.

### E. Remaining action decisions

1. Project_Schedule baseline capture: recommend Project_Schedule.approve only. The current endpoint creates the immutable baseline under the Approve gate; no separate Project_Schedule.create path is source-evidenced. Calendar-definition version creation remains trusted-Administrator-only.
2. Gantt quick update: recommend Activities.edit only because the endpoint mutates Activity fields. Project_Schedule.edit remains for Project Schedule configuration/baseline/calendar assignment; do not require it as a proxy for Activity editing.
3. Schedule dependency removal: classify as Schedule_Dependencies.delete, implemented as logical deactivation while retaining the historical row and audit evidence. Require the exact action before reading/mutating the edge.
4. Audit_Logs: no active reader or Export endpoint was found. Keep View/Export and other user-configurable actions unsupported/denied until a reader, audience and contract are formally approved; system append-only audit writes remain separate.

These are explicit applicability questions, not permission to add new action verbs or resource keys. The target remains the seven existing actions plus DEC-013 Archive/Restore.

Static source inspection only. No baseline, calendar, dependency, user, audit or import/export endpoint was invoked. No source, runtime data, permission row, TEST or Production resource was changed. No test was run.


## 51. Project and hierarchy deletion/lifecycle endpoint classification — 2026-12-15

### A. Project lifecycle

- apiArchiveProject sets Is_Archived and Project_Status, records ARCHIVE_PROJECT / RESTORE_PROJECT and retains the Project row.
- The endpoint currently authorizes both directions with Projects.edit; target actions remain separate Projects.archive and Projects.restore under DEC-013.
- No Project hard-delete endpoint was found in the inspected active Code.gs function inventory. Do not infer Projects.delete from generic resource action vocabulary or from archive semantics.
- Project hard deletion is therefore unsupported by current source evidence and remains denied unless a separately approved target lifecycle is designed.

### B. Module and Activity lifecycle

- apiSetWbsRecordArchived performs soft Archive/Restore for Module and Activity records. It retains the row, enforces child/reference and parent ancestry safeguards, writes an audit event and recalculates progress with rollback.
- apiDeleteWbsRecord accepts only recordType main (Module) or activity (Activity). It performs physical row deletion through deleteRecordWithAuditRollbackUnderLock_, with Project ownership, active-Project, child/reference and Change Set delete-safety preflight; it recalculates progress and restores the captured record/audit state if recalculation fails.
- Target actions are independent Modules.delete / Activities.delete plus the five-entity DEC-013 Archive/Restore actions. Delete must not be substituted for Archive; Archive must not be substituted for Delete. Preserve all existing guards and transactional rollback.

### C. Task and Sub-Task lifecycle

- apiArchiveExecutionRecord accepts TASK and SUB_ACTIVITY and performs soft Archive/Restore. It checks parent ancestry, child existence, progress/quality/acceptance/EVM references, Unified Action references and active schedule dependency references.
- Generic Project Controls deletion explicitly rejects Module, Activity, Task and Sub-Task hierarchy tables and directs callers to dedicated workflows.
- apiDeleteWbsRecord does not accept Task or Sub-Task record types. No other active Task/Sub-Task hard-delete endpoint was found in the inspected Code.gs inventory, and Change Set domain configuration contains only Module and Activity hierarchy domains.
- Therefore current evidence supports Tasks.archive/restore and Sub_Tasks.archive/restore, but does not support Tasks.delete or Sub_Tasks.delete. Keep those action combinations unsupported/denied; do not invent a hard-delete lifecycle or silently equate Archive with Delete.

### D. Project Controls and governed record deletion

The generic Project Controls registry exposes a Delete operation for configured records, but applicability is conditional on record type and immutable-history rules:
- Milestones, Deliverables, Permits, Risks, Issues and Repository records have a generic hard-delete path with Project ownership, active-Project, audit and rollback checks; Risk and Issue deletion also preserve Unified Action reference safeguards.
- Change_Approvals workflow stages are explicitly rejected by assertGovernedRegistryRecordDeleteSafe_ as controlled governance history. Separately, the configured Project Controls Approvals registry maps to DB_CONFIG.TABS.APPROVALS, not CHANGE_APPROVALS, and its eligible Project Approval rows have a generic hard-delete path. Approvals.delete is therefore applicable only to the Project Approvals registry record type; it must never delete Change_Approvals stages.
- Quality Acceptance records are explicitly non-deletable; they are progress evidence resolved through the governed quality workflow.
- Approved Document Control revisions are immutable and cannot be deleted; create a superseding revision. Non-approved document revision deletion is source-exposed through the Change Set documents domain, subject to reference checks and per-operation authorization being added.
- Submitted or decided Change Requests are non-deletable; Draft records may be deleted subject to reference checks. Change_Management.delete is therefore conditional and cannot be treated as an unrestricted record-level delete.
- Accepted Quality Inspection records are immutable. Non-accepted inspection records and Quality NCR/Action records have Change Set delete-domain support, subject to relationship guards and the missing per-operation authorization already tracked under DEP-126 / PMS-SEC-024 / TST-SEC-014.
- These are record-state safeguards, not new resource keys or action verbs. A resource Delete grant never overrides immutable-history or foreign-key protections.

### E. Target applicability matrix corrections

- Projects: no source-evidenced hard Delete; retain View/Create/Edit/Export/Archive/Restore only.
- Modules and Activities: Delete is source-evidenced independently of Archive/Restore.
- Tasks and Sub_Tasks: Delete is not source-evidenced; retain Archive/Restore and deny Delete.
- Approvals: Delete is conditional by record type: eligible Project Approvals registry rows may be deleted; Change_Approvals workflow stages are immutable. Retain View/Create/Edit/Approve for workflow stages and Export for the Project Approvals report route.
- Document_Control and Quality_Management: Delete is conditional for eligible record states and remains subject to exact operation-level authorization, provenance and immutable-history checks.
- Change_Management: Delete is conditional to Draft Change Requests only; submitted/decided records are immutable.
- The remaining generic registry resources retain their guarded Delete path; all cross-reference and rollback protections remain mandatory.

### F. Method and limitations

This tranche inspected the authoritative Code.gs, ChangeSet.gs and Governance.gs source blobs and enumerated active delete/archive/restore functions. It is static source evidence, not runtime proof. The function inventory did not establish a Project hard-delete path or Task/Sub-Task hard-delete path; do not infer that an uninspected external integration cannot exist. No source, database row, schema, permission grant, spreadsheet, Script Property, TEST or Production resource was changed or accessed. No endpoint or test was run. No new finding, dependency, test or decision ID was created.


## 52. Composite reader and export source-grant reconciliation — 2026-12-15

### A. Project Overview reader

Current apiGetProjectOverviewData requires Projects.view, then conditionally reads:
- Module rows, Activity rows, Task rows and Sub-Task rows behind one source-era WBS_Schedule.view gate.
- Milestones, Deliverables, Risks and Issues behind their respective View gates.
- Weekly Reports behind the combined Progress.view AND Weekly_Reports.view condition, although this reader's weekly narrative source is the Weekly Reports table; Module names/progress context comes from Module rows.
- Project-level schedule/progress fields are also hidden behind WBS_Schedule.view.

Target contract:
- Projects.view governs Project identity and Project-owned fields.
- Modules.view, Activities.view, Tasks.view and Sub_Tasks.view govern their respective returned hierarchy datasets.
- Project_Schedule.view governs schedule-derived Project Schedule fields if those remain part of this reader's output.
- Milestones.view, Deliverables.view, Risks.view and Issues.view remain independent.
- Weekly_Reports.view governs Weekly Report records and narratives; Modules.view is additionally required for Module labels/ancestry. Do not require Progress.view merely as a proxy for Weekly_Reports.view unless a distinct Progress source is added to the reader.
- The response must identify unavailable datasets rather than silently represent denied data as empty records. Any aggregate requiring a complete hierarchy must be withheld or marked incomplete if one or more required source grants are absent.

### B. Project WBS/Schedule and Gantt readers

apiGetProjectWbsAndSchedule currently uses WBS_Schedule.view for Module, Activity, Task, Sub-Task, Dependency and Baseline source arrays, and separately checks Quality_Management.view when accepted-quantity Quality Acceptance data is included. apiGetGanttAndBaselines begins with Gantt_Chart.view, conditionally reads Project metadata under Projects.view, and uses WBS_Schedule.view for hierarchy arrays, active dependencies and baseline snapshots.

Target contract:
- Modules.view, Activities.view, Tasks.view and Sub_Tasks.view govern their own returned entity arrays.
- Schedule_Dependencies.view governs dependency-edge rows.
- Project_Schedule.view governs baseline, calendar, Gantt and schedule projection data; Gantt is not a separate resource.
- Projects.view governs any Project record metadata returned.
- Quality_Management.view is required when accepted-quantity/Quality Acceptance records are read.
- If CPM, baseline comparison or another calculation depends on a complete source graph, require all grants needed for the complete graph before calculating it; do not calculate from a silently partial graph and present it as complete.
- apiGetProjectControlsInputs and apiGetPortfolioControlsSummary repeat the same source-era WBS_Schedule gate for multiple independent datasets. Split these gates to the same canonical source grants; Portfolio-level outputs also retain Portfolio.view and exact Project assignment scope.

### C. Progress, Weekly Reports and dashboard readers

- apiGetProgressAndWeeklyReports starts with Progress.view, conditionally reads Weekly Reports under Weekly_Reports.view, hierarchy context under WBS_Schedule.view and Project metadata under Projects.view. Target grants are Progress.view, Weekly_Reports.view, the relevant canonical hierarchy View grants, and Projects.view for Project metadata. Do not use one resource as a proxy for another.
- apiGetExecutiveDashboardData starts with Projects.view and conditionally reads Team_Workload, Financial_Monitoring, Procurement_Logistics, Progress and Weekly_Reports under their own View grants. It also returns scoped Audit_Logs rows only to ctx.isAdmin === true. Preserve the source-specific feature gates and the trusted-Administrator-only audit reader; do not treat the audit tab as an ordinary configurable View or Export route.
- apiGetPortfolioData starts with Portfolio.view and separately gates Milestones, Risks, Issues, Deliverables, Permits, Approvals, Team_Workload, Procurement_Logistics and Financial_Monitoring. Preserve those source gates and the visible-Project contributor filter. Any hierarchy/schedule data still gated by WBS_Schedule must be split into the canonical hierarchy and Project_Schedule source grants.
- apiGetPortfolioControlsSummary composes Risks, Issues, Milestones, Activities, Tasks, Sub-Tasks, Baselines and Financial Monitoring. Target gates must be Risks.view, Issues.view, Milestones.view, Activities.view, Tasks.view, Sub_Tasks.view, Project_Schedule.view and Financial_Monitoring.view respectively; Module/Activity/Task/Baseline completeness must be represented explicitly.
- apiGetGovernanceData already gates Approval, Change Management, Action Register, Meeting Management, Document Control and Quality datasets independently. Preserve this exact-resource pattern and its Project assignment check.

### D. Cross-resource reference metadata

Existing dependencies DEP-103 and DEP-106 identify missing cross-resource reference-data checks:
- apiGetTeamWorkloadData requires Team_Workload.view and filters assignment rows to Projects visible through assignment scope, but it also returns Project_Name labels without Projects.view and Module IDs/names without Modules.view.
- apiGetProcurementFinancialData requires Procurement_Logistics.view and Financial_Monitoring.view but also returns Module reference IDs/names without Modules.view.
- Target: require Projects.view before returning Project names and Modules.view before returning Module names; otherwise return stable IDs only. Preserve the primary feature View grant and Project assignment scope. Do not elevate a reference-data read into a broad schedule permission.

### E. Export source sets

| Export operation | Current gate | Required canonical target preflight |
|---|---|---|
| Project-summary portfolio CSV | Projects.view plus Projects.export | Projects.export and per-Project scope. No Portfolio.export. |
| Team Workload CSV | Team_Workload.export | Team_Workload.export. |
| Procurement CSV | Alias resolver currently accepts canonical and source-era aliases | Procurement_Logistics.export only. |
| Financial Monitoring CSV | Alias resolver currently accepts canonical and source-era aliases | Financial_Monitoring.export only. |
| Progress CSV | Progress.export | Progress.export. |
| Weekly Reports CSV | Weekly_Reports.export | Weekly_Reports.export. |
| Quality composite CSV | Quality_Management.export | Quality_Management.export, with exact Project scope. |
| EVM composite CSV | Financials alias | Financial_Monitoring.export only. |
| Schedule composite CSV | One WBS_Schedule.export gate emits nine table groups across eight canonical resources | Modules.export, Activities.export, Tasks.export, Sub_Tasks.export, Schedule_Dependencies.export, Project_Schedule.export, Milestones.export and Deliverables.export. Preflight every grant before reading any source or producing output; deny atomically, never return a partial bundle. Reuse DEP-104 / PMS-SEC-016 / TST-REP-001. |
| Feature module report | Selected resource's Export action | Preserve the exact selected resource Export gate. Keep unsupported report selectors unavailable; no generic Projects fallback. |

Client-side Project Overview/WBS/Gantt report builders, Progress/Weekly downloads/print and PMO clipboard outputs remain separately covered by PMS-SEC-003 and PMS-REP-001 and their existing acceptance scenarios. Their client-side visibility is not a substitute for server-side export preflight; selected composite sections must be authorized against every source resource actually included.

### F. Traceability and limits

This reconciliation refines existing PMS-SEC-003, PMS-SEC-004, PMS-SEC-016, PMS-REP-001, DEP-100, DEP-103, DEP-104 and DEP-106, and existing TST-SEC-001 / TST-REP-001 coverage. No duplicate finding, dependency, test or decision ID was created. The source scans are static; they do not establish runtime correctness. No endpoint, spreadsheet, permission row or external environment was accessed or changed. No test was executed.


## 53. Governance, approval and quality action applicability — 2026-12-15

### A. Distinct Project Approvals and Change Approval stage records

The source contains two different approval record stores under the canonical Approvals resource:
- The Project Controls registry config maps key Approvals to DB_CONFIG.TABS.APPROVALS, ID Approval_ID. apiSaveProjectControlRecord exposes Create/Edit/Delete for these registry rows; apiDeleteProjectControlRecord calls the generic delete-safety helper. These are Project Approval records.
- Governance apiGetGovernanceData reads DB_CONFIG.TABS.CHANGE_APPROVALS and apiRecordChangeApproval writes Change_Approvals stages. The generic delete-safety helper explicitly prohibits permanent deletion from this table because stages are controlled governance history.

Target applicability:
- Approvals.view applies to both Project Approval rows and Change Approval stages.
- Approvals.create/edit/approve govern Change Approval stage lifecycle: new Pending stage = Create; edit/delegation of existing Pending stage = Edit; decision of existing Pending stage = Approve. DEP-128 remains open because the current writer uses Edit for a missing Pending stage and can create decision-stage statuses.
- Approvals.delete applies only to eligible Project Approvals registry rows. It must not apply to Change_Approvals workflow stages.
- Approvals.export is source-evidenced by apiGetProjectModuleReportData's selected Approvals export route.
- DEP-110 remains open: generic Project Approvals registry save currently persists Approval_Status decisions through Create/Edit without Approvals.approve. Use a dedicated decision transition and prevent generic Create/Edit from writing decision outcomes.

This distinction corrects the over-broad Delete prohibition in section 51. Do not collapse Project Approvals records and Change Approval stages into one physical lifecycle.

### B. Deliverables

- CONTROLS_REGISTRY_CONFIG maps Deliverables to the Deliverables table and exposes generic View/Create/Edit/Delete.
- apiSaveProjectControlRecord authorizes only Create or Edit and can persist Approval_Status values; it does not require Deliverables.approve for decision outcomes. This is the existing DEP-110 / PMS-SEC-020 issue.
- Deliverables.approve is applicable to approval outcomes and must be enforced by a dedicated state-validated, audited transition. Generic Create/Edit must not approve/reject.
- Deliverables.export is source-evidenced by the selected module report route and the schedule composite CSV.
- Preserve generic Delete's Project ownership, active-Project, reference, audit and rollback guards.

### C. Change Management

- apiSaveChangeRequest creates Draft Change Requests under Change_Management.create.
- apiTransitionChangeRequest handles controlled lifecycle transitions. Non-decision transitions use the Change_Management boundary; Approved/Rejected decisions require Approvals.approve and the required Change Approval stage conditions.
- No active Change_Management Delete endpoint or Change_Management Export route was found. A helper contains Change Request delete safeguards, but the active generic registry configuration does not map Change Requests and the active API inventory exposes no corresponding delete endpoint. Do not infer Change_Management.delete from that unreachable helper.
- Change_Management.view/create/edit remain applicable. Preserve immutable submitted/decided requests, approval sequence and baseline safeguards.

### D. Document Control

- apiCreateDocumentRevision uses Document_Control.create.
- Submit-for-review and transmittal acknowledgement use Document_Control.edit.
- Approve/reject of an UnderReview revision use Document_Control.approve.
- The Change Set documents domain supports deletion of eligible non-approved Document_Register revisions, subject to document/evidence reference checks; exact Document_Control.delete preauthorization is missing and remains part of DEP-126 / PMS-SEC-024 / TST-SEC-014.
- Approved revisions are immutable; create a superseding revision instead.
- No active Document_Control Export route was found in the selected module report map or scoped CSV export configuration. Do not assign Document_Control.export without a source-backed target requirement.

### E. Quality Management

- Quality Inspection request and Quality NCR/Action creation use Quality_Management.create.
- Quality Action and NCR non-final transitions use Quality_Management.edit.
- Inspection result recording, Quality Action verification, Quality Acceptance and final NCR closure use Quality_Management.approve.
- The Change Set quality domain maps to Quality_Inspections only; it does not establish a generic Delete route for NCR, Quality Action or Quality Acceptance records. Eligible non-accepted inspection deletion is conditionally source-exposed through Change Set; accepted inspections and Quality Acceptance evidence are immutable.
- Quality_Management.export is source-evidenced by the quality composite CSV route. It remains one resource-level export for the Quality dataset; preserve Project filtering and exact table coverage.

### F. UI action-gate evidence

The active index.html renderGovernanceModule_ currently derives one canCreate flag and uses it to show/hide entire Change Management, Action Register, Meetings, Document Control and Quality Management form groups. Those groups contain Edit and Approve operations as well as Create operations. This does not match the endpoint action contracts and is already covered by PMS-SEC-003 / PMS-SEC-020 / PMS-SEC-026 and DEP-128. The target UI must gate each form, transition and decision control by the exact resource/action, while preserving the existing Project assignment and workflow invariants. The separate Meetings resource mapping defect remains under PMS-SEC-003.

### G. Matrix correction and traceability

- Restored Approvals.delete with a strict Project Approvals versus Change_Approvals record-type boundary; retained Approvals.export.
- Removed Document_Control.export because no active Document_Control export endpoint was found.
- Confirmed Change_Management.delete remains unsupported because the inspected helper is not reachable through the active registry/API route.
- Reused PMS-SEC-003 / PMS-SEC-020 / PMS-SEC-026, DEP-110 / DEP-126 / DEP-128, and TST-SEC-001 / TST-SEC-014 / TST-SEC-016. No duplicate finding, dependency, test or decision ID was created.
- Static source inspection only. No endpoint, registry row, approval record, document, quality record, permission row, TEST or Production resource was accessed or changed. No test was run.


## 54. Project Controls registry configuration, endpoint and UI parity — 2026-12-15

### A. Exact seven-key registry reconciliation

The active CONTROLS_REGISTRY_CONFIG and REGISTRY_SCHEMAS contain the same seven keys and corresponding record identity:

| Registry key / canonical resource | Configured table | Identity field | Generic actions / additional rule |
|---|---|---|---|
| Milestones | Milestones | Milestone_ID | View/Create/Edit/Delete; Export through selected module report. |
| Deliverables | Deliverables | Deliverable_ID | View/Create/Edit/Delete; Approve must be a separate decision transition; Export through selected module report and schedule composite. |
| Permits | Permits | Permit_ID | View/Create/Edit/Delete; Export through selected module report. |
| Risks | Risks | Risk_ID | View/Create/Edit/Delete; Delete must preserve Risk-to-Unified-Action and source-reference safeguards; Export through selected module report. |
| Issues | Issues | Issue_ID | View/Create/Edit/Delete; Delete must preserve Issue-to-Unified-Action and source-reference safeguards; Export through selected module report. |
| Repository | Repository_Links | Repository_ID | View/Create/Edit/Delete; Export through selected module report. |
| Approvals | Approvals | Approval_ID | View/Create/Edit/Delete for Project Approval registry rows; Approve is a separate decision action; Export through selected module report. Never apply Project Approvals Delete to Change_Approvals stages. |

The seven configured keys match the seven active UI REGISTRY_SCHEMAS. No additional registry key is evidenced or approved.

### B. Backend endpoint contract

- apiGetProjectControlRegistry requires the configured resource View action, returns that table's Project-scoped records and returns Create/Edit/Delete/Approve flags. It also returns Module reference choices, currently gated by source-era WBS_Schedule.view; target reference choices require Modules.view.
- apiSaveProjectControlRecord chooses Create for a new record and Edit for an existing record, validates Project ownership and Module references, and writes with audit/rollback. It does not use the Approve flag for status fields.
- apiDeleteProjectControlRecord requires the configured resource Delete action, checks Project ownership and active-Project status, applies governed/reference safeguards, and uses audited deletion with rollback.
- apiGetProjectModuleReportData has selected-resource Export routes for all seven registry resources. Keep the exact resource Export grant and Project scope.
- The generic endpoint contract does not make every Delete permissible for every record state; record-level reference and immutable-history rules remain authoritative.

### C. Action and UI parity gaps

- The Deliverables and Project Approvals UI schemas include Approval_Status fields directly in the generic Create/Edit form. The shared writer can persist Approved/Rejected-like outcomes under Create/Edit without Approve. Reuse DEP-110 / PMS-SEC-020; separate descriptive editing from state-validated Approve transitions.
- apiGetProjectControlRegistry returns an approve permission flag, but renderControlsRegistryShell/renderControlsRegistryTable do not expose a separate Approve action. The UI instead leaves decision status inside the generic form.
- Registry form visibility uses Create OR Edit for one shared form. The table Edit button is separately gated by Edit and Delete button by Delete, but the blank form remains visible to Edit-only users and can submit as a new record (backend then denies Create). Split Add and Edit entry points and gate each by its exact action; retain server authorization.
- Module reference choices are currently gated by WBS_Schedule.view rather than Modules.view. Reuse the existing source crosswalk and DEP-103 / PMS-SEC-003 evidence.
- The UI shows Delete buttons based on the resource Delete flag; the backend remains responsible for rejecting records with protected references or immutable state. Preserve this defense-in-depth behavior.

### D. Target implementation contract

1. Keep the exact seven registry keys and table/ID crosswalk as source migration evidence only; the target uses the canonical resource names and target-aligned record contracts, not source tab/header naming.
2. Split Create and Edit into distinct entry/update flows and gate each independently.
3. Add explicit Approve controls and server-side transition endpoints for Deliverables and Project Approvals; generic Create/Edit must not set decision outcomes.
4. Require Modules.view for Module reference options; if absent, omit Module names/options and do not leak Module metadata.
5. Preserve resource-specific Delete, Project ownership, active-Project, reference, immutable-history, audit and rollback safeguards.
6. Keep selected-resource Export authorization for all seven report routes; schedule composite export still requires the eight-source atomic preflight from DEP-104.

### E. Traceability and limits

This is a source/UI reconciliation of the exact configured registry map and active template. Reuse PMS-SEC-003 / PMS-SEC-020, DEP-103 / DEP-110 and existing TST-SEC-001 / TST-REP-001 coverage. No new finding, dependency, test or decision ID was created; no finding was resolved. No source, runtime, registry row, permission data, spreadsheet, TEST or Production resource was changed or accessed. No endpoint or test was run.


## 55. Remaining canonical resource action applicability and system boundaries — 2026-12-15

### A. Project_Schedule

Source evidence:
- apiGetProjectCalendar reads under WBS_Schedule.view.
- apiCreateProjectBaseline creates an immutable Project_Baselines snapshot under WBS_Schedule.approve.
- apiAssignProjectCalendar uses WBS_Schedule.edit, compare-and-set assignment versioning and immutable calendar version identity.
- apiCreateProjectCalendarVersion uses assertAdministrator_(), not an ordinary resource Create grant.
- apiQuickUpdateGanttActivity currently uses WBS_Schedule.edit but mutates an Activity row.
- apiRecalculateWeightedProgress uses WBS_Schedule.edit and adds Quality_Management.view when accepted-quantity evidence is read.

Recommended target applicability:
- View: supported for Gantt, baselines, calendar assignment and schedule projections.
- Edit: supported for Project Calendar assignment and explicit Project Schedule recalculation/configuration.
- Approve: supported for baseline capture and approval-controlled schedule decisions.
- Create: not independently evidenced for Project_Schedule; baseline capture is already an Approve operation and calendar-definition version creation is trusted-Administrator-only.
- Delete, Archive, Restore: no source-backed Project_Schedule record deletion/lifecycle endpoint was found.
- Gantt Activity quick-update requires Activities.edit because the persisted business record is an Activity; do not add Project_Schedule.edit unless the operation also mutates a Project_Schedule record.
- Export: supported only as a source component of the composite schedule export and requires Project_Schedule.export within the eight-resource preflight.

### B. Schedule_Dependencies

- View is required for dependency graph readers.
- Create is required for a new edge; Edit for changing/reactivating an existing edge.
- Delete is required to remove an edge from the active graph. The current source implements this as Is_Active=FALSE and an audit event, preserving the historical row.
- Export is required for dependency rows included in the schedule composite CSV.
- Approve, Archive and Restore are not source-evidenced as separate dependency-edge actions.
- The current endpoint's Create-OR-Edit precheck is not sufficient for edge removal; target authorization must select the exact action before edge read/write.

### C. Financial_Monitoring and Procurement_Logistics

| Canonical resource | Source-evidenced actions | Source-era alias defect / target boundary |
|---|---|---|
| Financial_Monitoring | View, Create, Edit, Delete, Approve, Export | Financial item CRUD and EVM View/Create/Approve use Financials aliases; scoped CSV accepts aliases and a Projects.view/global-role fallback. Target uses Financial_Monitoring only, with no alias/fallback. |
| Procurement_Logistics | View, Create, Edit, Delete, Export | Procurement item CRUD uses Procurement alias; scoped CSV accepts alias variants and Projects.view/global-role fallback. Target uses Procurement_Logistics only, with no alias/fallback. |

Neither resource has source-evidenced Archive/Restore. No separate Approve path was found for Procurement_Logistics. Financial_Monitoring.approve is required for EVM approval/review operations and must remain distinct from ordinary financial record Edit.

### D. Team_Workload

- View/Create/Edit/Delete/Export are source-evidenced by the Team Workload reader, assignment writer, delete endpoint and CSV route.
- No Approve, Archive or Restore operation was found.
- Cross-project utilization is filtered to the caller's accessible Project assignments. The reader additionally returns Project names and Module reference names; DEP-106 requires Projects.view for Project_Name and DEP-103 requires Modules.view for Module names. If either reference grant is absent, return stable IDs only.
- Preserve canonical employee identity and allocation-completeness constraints under existing DEP-091 / DEP-090.

### E. Users_Admin

- View: apiGetUsersList.
- Create: apiCreateUser.
- Edit: apiToggleUserStatus (deactivation/reactivation).
- Full profile/role/credential update (apiUpdateUser) and account hard deletion (apiAdminDeleteUser) are separately trusted-Administrator-only; do not treat them as ordinary Users_Admin.edit/delete operations.
- Delete, Approve, Export, Archive and Restore are not source-evidenced as configurable Users_Admin actions.
- apiGetRoleAccessAdminData currently checks Projects.view before returning role/user administration rows only to a trusted Administrator. The target authority for permission-management data must be trusted Administrator / Users_Admin administration contract, not Projects.view.

### F. Audit_Logs

- writeAuditLog_ is the source-backed append-only system writer used by business operations.
- apiGetExecutiveDashboardData returns Audit_Logs rows only when ctx.isAdmin === true; this is a trusted-Administrator-only composite reader, not a dedicated Audit_Logs endpoint. No standard CSV Export route was found.
- Do not convert system audit writes into ordinary Audit_Logs.create grants. Keep the existing reader trusted-Administrator-only; non-Administrator View and Export remain unsupported until a separate audience, redaction and retention contract is approved.
- Audit history must remain protected from generic update/delete and from application users.

### G. Excel_Import_Export

- Database import, fresh-database reset, backup copy and template copy use assertDatabaseTransferAdmin_(), which requires authenticated ctx.isAdmin === true.
- These are trusted-Administrator-only system transfer operations, not ordinary role-level Import/Export actions.
- Feature CSV/report exports remain governed by the exact source resource Export grants, including the atomic eight-resource schedule bundle. Do not use Excel_Import_Export as a broad export fallback.
- No ordinary Create/Edit/Delete/Approve/Archive/Restore action is source-evidenced for this resource.

### H. Recommended resolution of previously open action-boundary questions

The endpoint evidence supports the following target classifications without adding resource keys or action verbs:
1. Baseline capture = Project_Schedule.approve only; no separate Project_Schedule.create precondition.
2. Gantt quick update = Activities.edit only because it mutates an Activity row; Project_Schedule.edit is not an additional proxy gate.
3. Dependency graph removal = Schedule_Dependencies.delete, implemented as soft deactivation with retained history.
4. Audit_Logs View = trusted-Administrator-only through the Executive Dashboard composite reader; non-Administrator View and Export remain unsupported pending a separately approved audience contract; system append-only write remains outside configurable grants.

These are evidence-based target recommendations for the role/action matrix. They do not amend DEC-008/009/013/014 or authorize implementation. If formal policy approval is required, present the four recommendations in the consolidated decision package rather than silently changing a binding decision.

### I. Traceability and limits

Reuses PMS-SEC-003 / PMS-SEC-016 / PMS-REP-001, DEP-091 / DEP-100 / DEP-103 / DEP-104 / DEP-106 / DEP-125, and existing TST-SEC-001 / TST-REP-001 coverage. No duplicate finding, dependency, test or decision ID was created; no finding was marked resolved. Static source inspection only; no endpoints, user rows, permission rows, audit rows, TEST or Production resources were accessed or changed. No tests were executed.


## 56. PMO clipboard, snapshot, system-readiness and Client Presentation authorization — 2026-12-15

### A. Clipboard report source sets

The active UI exposes Copy actions that copy already-loaded report text without a separate Export preflight. These are report exports even though they use the browser clipboard rather than a CSV file.

| Copy output | Current source reader / exact data sources | Required canonical Export preflight |
|---|---|---|
| Executive Report Text | apiGetExecutiveDashboardData: Projects, Team_Workload, Financial_Monitoring, Procurement_Logistics, Progress and Weekly_Reports. The separate Audit tab is trusted-Administrator-only and is not included in reportText. | Projects.export, Team_Workload.export, Financial_Monitoring.export, Procurement_Logistics.export, Progress.export and Weekly_Reports.export. |
| Alerts Digest | apiGetAlertThresholdsData: Projects, Team_Workload, Financial_Monitoring and Procurement_Logistics. | Projects.export, Team_Workload.export, Financial_Monitoring.export and Procurement_Logistics.export. |
| Schedule Risk Digest | apiGetScheduleRiskData: Projects, Milestones, Deliverables and Permits. | Projects.export, Milestones.export, Deliverables.export and Permits.export. |
| Unified PMO Digest | apiBuildUnifiedPmoDigest composes Executive Dashboard, Alert Thresholds and Schedule Risk. It does not read the persisted Escalations ledger. | Atomic union: Projects.export, Team_Workload.export, Financial_Monitoring.export, Procurement_Logistics.export, Progress.export, Weekly_Reports.export, Milestones.export, Deliverables.export and Permits.export. |
| Snapshot report templates | buildPhase19TemplateText_ uses current metrics from computePhase19CurrentMetrics_, which composes Executive Dashboard, Alerts, Schedule Risk and Escalations. The template includes financial, workload/alert, overdue and open-escalation metrics. | Exact feature-source Export union plus an approved Escalations capability for the open-escalation metric. The Escalations and PMO Snapshots capabilities remain unapproved; keep this composite copy blocked until their scope is decided. |
| Cutover Checklist | apiGetSystemReadinessStatus returns connected spreadsheet identity, sheet/tab presence and trigger metadata; it is system-readiness metadata, not a feature dataset. | Trusted Administrator only. Do not substitute Projects.export or Excel_Import_Export.export. |

The current copy functions do not call a server-side Export authorization endpoint. UI visibility is not an authorization boundary. Target must preflight every selected source grant server-side before returning clipboard-ready text and deny the entire composite when any required grant is missing. Preserve source completeness and Project contributor scope.

### B. PMO ledger and dispatch boundaries

- apiGetEscalationsData reads the separate persisted Escalations ledger under privileged-role plus Projects.view and composes suggested candidates from Alerts and Schedule Risk. apiUpsertEscalationItem uses privileged-role plus Projects.edit. Escalations remains an unapproved PMO capability outside DEC-014's fixed 28 resources; do not map it silently to Projects or create a new resource/action.
- apiCapturePmoSnapshot persists a separate PMO snapshot ledger under privileged-role plus Projects.edit. apiGetSnapshotsAndTemplatesData reads snapshot rows and computed current metrics under privileged-role plus Projects.view. PMO_Snapshots remains unapproved; keep capture and ledger access blocked until scope, owner, lifecycle, contributor provenance and completeness are decided.
- computePhase19CurrentMetrics_ combines Executive Dashboard, Alert Thresholds, Schedule Risk and Escalations. Preserve PMS-REP-006 source completeness requirements and PMS-REP-007 / DEP-078 Project-versus-portfolio contributor scope. Do not persist mixed-scope or incomplete metrics as a complete Project snapshot.
- apiDispatchPmoDigestEmail uses privileged-role plus Projects.view, accepts caller-supplied body text, sends before best-effort audit logging and has no source Export preflight or durable idempotency boundary. Keep email dispatch blocked: DEC-009 has no approved dispatch action. Any future proposal must use a server-generated source manifest, exact source Export union, validated recipients, durable idempotency and mandatory audit outcome.

### C. Client Presentation selected-source Export map

apiGenerateClientPresentation currently authorizes Projects.edit plus a privileged-role allowlist, then reads Project, Module, Activity, Permit, Milestone, Deliverable, Risk and Issue rows. It does not perform selected-source Export preflight before reading and publishing. Its current focus-scope source map is:

| Focus scope | Sources included in generated fact packet | Required canonical Export preflight |
|---|---|---|
| OVERALL | Project, Module summary, Milestones, Deliverables, Permits, Risks, Issues | Projects.export, Modules.export, Milestones.export, Deliverables.export, Permits.export, Risks.export, Issues.export |
| WBS | Project, selected Modules, Activities, Deliverables, Milestones, Risks | Projects.export, Modules.export, Activities.export, Deliverables.export, Milestones.export, Risks.export |
| PERMITTING | Project, Permits | Projects.export, Permits.export |
| MILESTONES_DELIVERABLES | Project, Milestones, Deliverables | Projects.export, Milestones.export, Deliverables.export |
| CUSTOM | Project plus only selected custom modules | Projects.export plus the union of selected source grants: WBS = Modules.export + Activities.export; PERMITS = Permits.export; MILESTONES = Milestones.export; DELIVERABLES = Deliverables.export; RISKS = Risks.export + Issues.export. |

The current implementation reads all source arrays before applying the selected focus-scope filter. Target must validate the selected scope, preflight every required Export grant, and only then read the selected sources. Deny atomically; never publish partial or unauthorized content. The source arrays do not establish a separate Project_Schedule export requirement because the fact packet uses Project, Module and Activity fields rather than Project_Baselines or calendar records.

Publication is a separate externally visible capability. Client_Presentations is not in DEC-014's fixed 28-resource base and no publication action is approved. Keep generation/publication blocked until a formal decision defines the owner, audience, publication authority, revocation, retention and audit contract. Do not add a new resource or action in this audit.

### D. Presentation scope and bearer-token handling

- apiGetPresentationScopeOptions currently uses Projects.view plus a privileged-role allowlist, reads Module/Permit/Milestone/Deliverable/Risk options and counts, and returns Share_Token/shareUrl for existing published decks.
- Target source-option metadata requires Projects.view and the matching Modules/Permits/Milestones/Deliverables/Risks View grants. Return only stable IDs or omit a source option when its View grant is absent.
- Do not return Share_Token or bearer shareUrl in ordinary scope metadata. Token retrieval, issuance, rotation and revocation are a separate Client_Presentation_Tokens capability that remains unapproved and outside DEC-014's fixed resource base.
- apiGetPublishedClientDeckByToken is a public bearer-link reader. It requires a unique token match and PUBLISHED state and returns presentation-ready slides only; rawMetrics and presenter-only speaker notes remain excluded. Preserve these redaction and state checks.
- apiGenerateClientPresentation returns shareToken/shareUrl to the caller after publication; this return path is blocked with publication until the token-management contract is approved.

### E. Zero-cost constraint for presentation generation

generateAiSlideDeckWithGemini_ uses the deterministic local slide builder unless both PMS_ENABLE_GEMINI_PRESENTATION_GENERATION and PMS_ALLOW_BILLABLE_GEMINI_USAGE are true. When both are true it reads GEMINI_API_KEY and calls the external Gemini API through UrlFetchApp. DEC-007 is binding: billable Gemini usage must remain disabled. The deterministic local path is the only permitted default unless a separately approved zero-cost service is evidenced. No live Script Properties were inspected or changed; the runtime flag values are unknown.

### F. Audit and system-readiness clarification

The earlier matrix entries stating that no Audit_Logs reader exists are superseded by this source finding: apiGetExecutiveDashboardData returns scoped Audit_Logs rows only to trusted Administrators (ctx.isAdmin === true). No dedicated Audit_Logs reader or standard CSV Export route was found. Retain trusted-Administrator-only audit reading; non-Administrator View and Export remain unsupported pending a separately approved audience/redaction/retention contract. writeAuditLog_ remains a system-generated append.

apiGetSystemReadinessStatus currently uses privileged-role plus Projects.view and returns spreadsheet ID/name, sheet/tab checks and active trigger count. Target must require trusted Administrator, not merely a privileged management role or Projects.view. The Cutover Checklist copy action inherits this system-metadata boundary.

### G. Traceability and limits

This reconciliation refines PMS-SEC-003 / PMS-SEC-010 / PMS-REP-001 / PMS-REP-006 / PMS-REP-007, DEP-075 / DEP-078 / DEP-079, XWP-028 / XWP-029 and TST-REP-005 / TST-REP-006, and existing PMO matrix sections 7–8. No new PMO resource, action, finding, dependency, test or decision ID was created; no finding was marked resolved. No code, Script Property, token, trigger, spreadsheet, permission row, TEST or Production resource was changed or accessed. No endpoint, email, publication or test was executed.


## 57. Complete 28-resource × nine-action applicability matrix — 2026-12-15

### A. Status codes

- S — source-supported and applicable under the canonical target contract, subject to Project scope and ordinary record safeguards.
- C — conditional applicability: record type/state or operation semantics constrain the action; exact preauthorization and immutable-history/reference guards are mandatory.
- A — trusted Administrator only; not an ordinary configurable non-Administrator grant.
- SYS — system-generated operation only; not an ordinary user permission grant.
- N — unsupported by current source/approved target; deny by default. Do not infer applicability from the global action vocabulary.

This matrix classifies applicability, not whether current source enforcement is already correct. Existing defects remain open under their recorded findings/dependencies.

| Canonical resource | View | Create | Edit | Delete | Approve | Import | Export | Archive | Restore |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Portfolio | S | N | N | N | N | N | N | N | N |
| Projects | S | S | S | N | N | N | S | S | S |
| Modules | S | S | S | S | N | N | S | S | S |
| Activities | S | S | S | S | N | N | S | S | S |
| Tasks | S | S | S | N | N | N | S | S | S |
| Sub_Tasks | S | S | S | N | N | N | S | S | S |
| Project_Schedule | S | N | S | N | S | N | S | N | N |
| Schedule_Dependencies | S | S | S | C | N | N | S | N | N |
| Progress | S | S | S | N | S | N | S | N | N |
| Milestones | S | S | S | S | N | N | S | N | N |
| Deliverables | S | S | S | S | C | N | S | N | N |
| Permits | S | S | S | S | N | N | S | N | N |
| Risks | S | S | S | S | N | N | S | N | N |
| Issues | S | S | S | S | N | N | S | N | N |
| Repository | S | S | S | S | N | N | S | N | N |
| Weekly_Reports | S | S | S | S | N | N | S | N | N |
| Team_Workload | S | S | S | S | N | N | S | N | N |
| Approvals | S | S | S | C | S | N | S | N | N |
| Change_Management | S | S | S | N | N | N | N | N | N |
| Action_Register | S | S | S | N | N | N | N | N | N |
| Meeting_Management | S | S | S | N | S | N | N | N | N |
| Document_Control | S | S | S | C | S | N | N | N | N |
| Quality_Management | S | S | S | C | S | N | S | N | N |
| Procurement_Logistics | S | S | S | S | N | N | S | N | N |
| Financial_Monitoring | S | S | S | S | S | N | S | N | N |
| Excel_Import_Export | N | N | N | N | N | A | A | N | N |
| Users_Admin | A | A | A | A | N | N | N | N | N |
| Audit_Logs | A | SYS | N | N | N | N | N | N | N |

### B. Conditional and Administrator-only boundaries

- Schedule_Dependencies.delete means logical removal from the active graph through soft deactivation; preserve the historical edge row and audit event.
- Deliverables.approve is required for approval outcomes; the current generic registry writer bypasses it (DEP-110 / PMS-SEC-020). Until corrected, this is a required target gate, not a claim of current enforcement.
- Approvals.delete applies only to eligible Project Approvals registry rows; never delete Change_Approvals workflow stages.
- Document_Control.delete applies only to eligible non-approved revisions through the Change Set documents domain; approved revisions are immutable and per-operation preauthorization remains open under DEP-126.
- Quality_Management.delete applies only to eligible non-accepted inspection records through the Change Set quality domain; accepted inspections and Quality Acceptance evidence are immutable. It does not establish deletion of NCR, Quality Action or Acceptance records.
- Users_Admin.delete is trusted-Administrator-only account hard deletion; full user profile/role/credential updates are also separately trusted-Administrator-only. Users_Admin.edit covers the source-evidenced status toggle.
- Excel_Import_Export Import/Export operations are dedicated trusted-Administrator system transfer operations. They are not configurable role grants and do not replace source-resource Export checks.
- Audit_Logs.view is currently available only through the Executive Dashboard composite reader to trusted Administrators. Audit append is system-generated; there is no ordinary Audit_Logs.create or standard Audit_Logs.export route.
- Project_Schedule baseline capture uses Approve only; no separate Create action is evidenced. Gantt quick update is Activities.edit because it mutates Activity rows.
- Action_Register has no active Delete or Export endpoint. Change Management has no active Delete or Export endpoint. Document_Control has no active Export endpoint. Meeting_Management has no active Export route.

### C. Consistency checks and remaining implementation dependencies

1. The table has exactly 28 canonical resources and nine action columns. Every cell has an explicit S/C/A/SYS/N disposition.
2. Archive/Restore is applicable only to Projects, Modules, Activities, Tasks and Sub_Tasks under DEC-013.
3. No Portfolio.export is introduced; Project-summary portfolio CSV remains Projects.export. Composite exports require the union of exact source Export grants.
4. No PMO resource/action is added beyond DEC-014's fixed 28-resource base. Escalations, PMO_Snapshots, Client_Presentations, Client_Presentation_Tokens and digest dispatch remain blocked pending formal decisions.
5. Existing implementation defects remain open: source aliases/fallbacks, action preauthorization gaps, generic approval-status bypass, PMO source/export boundaries, UI action parity and permission resolver migration. This applicability table does not resolve those findings.

The matrix is an evidence-backed target recommendation and does not authorize permission-row migration or runtime implementation. Existing DEC-008/009/013/014 remain binding. No new finding, dependency, test or decision ID was created.


## 58. Binding permission grant scope — Project Assignment × canonical resource/action

### A. Previously approved user requirement carried forward

The target authorization model must grant permissions to a specific Project Assignment and canonical resource/action, not globally to a role label. Each Project is evaluated independently. The following requirements are binding and must be preserved:
- A permission grant is attached to a specific Assignment_ID and canonical resource/action.
- Project_Role and Assigned_Role are descriptive role snapshots; they do not confer or inherit permissions.
- Changing a user's Project_Role does not automatically change, create, revoke or transfer permission grants.
- A new Project Assignment receives no permissions by default; all actions deny until explicitly granted.
- A user's grants on Project A never imply access to Project B, even when the role label is the same.
- Team Member ownership/assigned-record restrictions remain separate record-level safeguards, not role-derived permission ceilings.
- Trusted Administrator global authority remains identity-derived under DEC-008 and is not limited by assignment grant rows.

### B. Reconciliation with DEC-008/009 and the current source contract

DEC-008 and DEC-009 remain binding. Their Administrator-configurable module/action permission requirement is to be implemented at Project Assignment scope, with Project assignment and record ownership safeguards enforced independently. This clarification does not restore immutable role ceilings and does not reopen the trusted Administrator identity rule.

The current Role_Permissions source table and ROLE_PERMISSION_CONTRACT_AUDIT sections describing normalized Role_Name + Module_Name identity are observations of the existing implementation and migration input only. They are not the target authorization identity. The previous 168 role/resource pair count is superseded as a target grant model; do not prepare or apply six role-based TRUE/FALSE matrices.

### C. Recommended target permission record identity

Recommended target grant identity:
- Parent identity: Assignment_ID (FK to one active Project_Assignments record).
- Resource identity: exact canonical Resource_Key from the frozen 28-resource registry.
- Grant values: explicit Boolean View/Create/Edit/Delete/Approve/Import/Export/Archive/Restore fields, each subject to section 57 applicability.
- Uniqueness: one record per Assignment_ID + Resource_Key.
- Project_ID and User_ID are derived and validated through the referenced Project_Assignments record; do not let a mismatched denormalized identity widen scope.
- Missing, duplicate, unknown, blank or malformed records/flags deny. A complete assignment may be initialized with all-FALSE rows only through an approved deterministic process; no action is granted by initialization.
- The candidate storage name Project_Assignment_Permissions is a proposal only. It is not a new business resource key and no schema/table name is approved or implemented by this audit.

### D. Grant lifecycle and authorization evaluation

1. Resolve authenticated User_ID from the trusted session.
2. Resolve exactly one active Project_Assignments record matching User_ID and the requested Project_ID.
3. Resolve exactly one assignment grant row for that Assignment_ID and exact canonical Resource_Key.
4. Validate the action flag as an explicit Boolean; absent/malformed/duplicate/unsupported resolves DENY.
5. Enforce the resource/action grant plus independent Project active/archive state, record ownership, ancestry, approval segregation, reference and system safeguards.
6. On assignment deactivation, the grant becomes ineffective immediately; preserve historical grant records and audit evidence.
7. On role change, keep existing assignment grants unchanged. A role change must not fan-out, reset or inherit grants.
8. On new assignment creation, begin with all actions denied. An Administrator must explicitly grant each needed action for that assignment with reason, actor, before/after values and audit.

### E. Source migration and preflight consequences

- Current Role_Permissions rows keyed by Role_Name + Module_Name are source evidence only. Snapshot/fingerprint them unchanged, classify duplicates/aliases/values and preserve history.
- Do not fan one role/resource row out to every user or every Project Assignment with that role. That would create unapproved broad grants and violate Project isolation.
- Any proposed migration from Role_Permissions to assignment grants requires explicit mapping evidence per Project Assignment and user approval of unresolved/ambiguous cases.
- The source Role_Permissions preflight remains useful to classify the old table, but it cannot certify target authorization coverage. A separate target preflight must validate active assignments × canonical resources, explicit flags, uniqueness, Project/User FK integrity and assignment lifecycle.
- The 28-resource × nine-action matrix in section 57 remains the resource/action applicability matrix only. It is not a role grant matrix and does not populate any assignment grant.

### F. Programme and decision status

No new resource key, action verb or decision ID is created. DEC-008/009/013/014 remain binding. This clarification carries forward the previously approved Project Assignment-level grant requirement and identifies that the current role-keyed source contract does not yet represent it. The exact physical permission table name and schema remain design work; no schema, manifest, dictionary, Role_Permissions row, Project Assignment, grant, application source, TEST or Production resource was changed. No endpoint or test was run.


### G. Administrator-only system capabilities

The following remain outside ordinary Project Assignment grant rows, consistent with the previously approved security boundary:
- Users_Admin: all user list/create/status/profile/credential/delete operations are trusted-Administrator-only. The source's Users_Admin.view/create/edit checks are not a target authorization path for non-Administrators.
- Project_Assignments: creation, update, deactivation, synchronization and identity repair are trusted-Administrator-only. Assignment management must not be delegated through a project role or a permission grant on the assignment being administered.
- Permission matrix/grant administration: trusted Administrator only. A user cannot grant, revoke or edit their own assignment permissions through ordinary project feature grants.
- Audit_Logs: reading remains trusted-Administrator-only; append is system-generated.
- Excel_Import_Export, database backup/template/import/reset, Script Properties, triggers and System Readiness metadata remain trusted-Administrator-only.
- The candidate Project_Assignment_Permissions writer is trusted-Administrator-only and must validate Assignment_ID, User_ID, Project_ID and assignment lifecycle before any change.


## 59. Trusted-Administrator-only management contract for assignment grants

### A. Current source and target boundary

The current source has no authenticated permission-grant writer. apiGetRoleAccessAdminData is a trusted-Administrator-only read endpoint but currently requires Projects.view and returns Role_Permissions plus user rows. The active UI renders a read-only role matrix and truncates the displayed columns. Current user list/create/status endpoints use Users_Admin.view/create/edit; profile/role update and account deletion already require trusted Administrator.

The target boundary is stricter and follows the previously approved safeguard:
- Only trusted Administrator may view or change user administration, Project Assignments, assignment grants, permission matrix, audit history, system settings/readiness, triggers and database transfer.
- Users_Admin is Administrator-only across View/Create/Edit/Delete. It is not a configurable non-Administrator Project Assignment grant.
- The permission grant editor itself is Administrator-only; assignment-scoped grants cannot authorize a caller to administer their own or another user's grants.

### B. Administrator read contract

A future read endpoint should:
1. Authenticate through the trusted Administrator identity path; do not require Projects.view as the authority for system administration.
2. Return Project Assignments using stable Assignment_ID, User_ID, Project_ID, lifecycle state and role snapshots as display-only context.
3. Return assignment grant rows keyed by Assignment_ID + canonical Resource_Key, with all nine action fields and schema/applicability metadata.
4. Reject duplicate/missing Assignment_ID, User_ID mismatch, Project_ID mismatch, inactive/terminal assignment, duplicate grant rows and unknown resource keys; never guess which row is authoritative.
5. Strip passwords, hashes, credentials, session tokens, bearer tokens and unnecessary personal fields.
6. Distinguish source Role_Permissions migration rows from target assignment grant rows; never render source role grants as effective assignment permissions.

### C. Administrator write contract

A future write endpoint should:
1. Require trusted Administrator identity on the server for every call.
2. Accept one Assignment_ID + canonical Resource_Key target and an explicit before/after action state; do not accept role-wide or all-assignments-by-role fan-out.
3. Validate that the Assignment_ID resolves exactly once to the expected User_ID and Project_ID and is active; reject terminal/inactive assignments and mismatched identity pairs.
4. Validate every action against section 57. N, A and SYS cells cannot be granted as ordinary assignment actions. C cells require their exact record-state/operation safeguards in the business endpoint.
5. Require a non-empty reason; record actor, timestamp, Assignment_ID, User_ID, Project_ID, resource, action, previous value and new value in Audit_Logs.
6. Use ScriptLock, deterministic uniqueness checks, before-image capture, atomic write, read-back verification and rollback on partial failure.
7. Preserve existing grants on unrelated Assignment_ID/resource rows. A role change, user email change or another Project Assignment must not mutate this grant.
8. Deactivation makes grants ineffective immediately but preserves grant history; reactivation does not silently restore access unless the existing assignment's grants remain valid and the assignment lifecycle policy explicitly permits it.

### D. UI contract

The Administrator UI must select a specific Project Assignment, then show the 28 canonical resources and nine action columns for that assignment only. Show the role snapshot as non-authoritative metadata. Do not present a six-role global grant matrix, role ceiling, role template, or bulk "apply to every assignment with this role" operation. All changes require a reason and visible before/after review. The UI must display unsupported, conditional, system-only and Administrator-only actions as non-grantable, not as ordinary toggles.

This is a design contract only. No new endpoint, UI, schema, permission row or grant is implemented.


## 60. Assignment lifecycle and identity-integrity effects on permission grants

### A. Exact source identity

DatabaseSchemaManifest.gs and FIELD_DICTIONARY_BASELINE.csv confirm the current Project_Assignments identity:
- Primary key: Assignment_ID (generated ASG-####).
- User identity: User_ID; User_Email is a mutable consistency/reference value and legacy email-only fallback.
- Project scope: Project_ID.
- Project_Role and Assigned_Role: synchronized role snapshots, not permission keys.
- Lifecycle: Assignment_Status plus Is_Active.
- Provenance: Assigned_By, Assigned_At, Assignment_Date and Last_Updated.

Do not rename Assignment_ID to Project_Assignment_ID or invent a different source identifier. The recommended permission key uses the exact Assignment_ID FK.

### B. Current lifecycle behavior

- syncUserProjectAssignments_ validates requested Project_ID values and enforces one active assignment per User/Project pair and unique active Assignment_ID.
- Existing active assignments retain their Assignment_ID when the user role changes; Project_Role and Assigned_Role snapshots are updated. The target assignment grant rows must remain unchanged.
- Removing a Project from the user's assignedProjectIds changes the assignment to Inactive / Is_Active=FALSE; the historical assignment row remains.
- Re-adding a previously removed Project creates a new Assignment_ID. Grants from the old inactive Assignment_ID must never transfer to the new assignment.
- apiToggleUserStatus deactivation deactivates active Project_Assignments and revokes Auth_Sessions. Reactivation does not reactivate historical assignments; an Administrator must explicitly assign Projects again.
- apiAdminDeleteUser is trusted-Administrator-only and preserves governed references/assignment history; deletion is not a normal assignment lifecycle operation.

### C. Source gaps and target authorization predicate

Current isProjectAssignmentActive_ treats blank Assignment_Status as active and missing/blank Is_Active as true. buildAuthenticatedUserContext_ and syncUserProjectAssignments_ also match assignments by User_ID OR User_Email, so a mismatched identity pair can be selected through either identifier (PMS-SEC-005).

Target grant resolution must:
1. Resolve the authenticated stable User_ID.
2. Resolve exactly one Assignment_ID with that User_ID and requested Project_ID.
3. Require exact canonical Assignment_Status=Active and explicit Is_Active=true. Blank, malformed, unknown, terminal or contradictory lifecycle values deny; preserve the source row for review rather than silently normalize it.
4. Require User_Email to match the same User_ID when present. A legacy blank User_ID may be mapped only after unique email resolution in controlled migration; a row with a nonblank mismatched User_ID/User_Email must never authorize through OR matching.
5. Require exactly one grant row for Assignment_ID + canonical Resource_Key and validate the explicit action flag.
6. Require the Project_ID to resolve to an active Project; archived Projects remain read-only and only the separately authorized restore path may change lifecycle state.
7. On assignment deactivation or user deactivation, all grants become ineffective immediately while grant/audit history is retained.
8. On reactivation or re-assignment, do not restore or copy old grants. A new Assignment_ID starts all denied and requires explicit Administrator grants.

### D. Identity and lifecycle test cases

Extend the existing PMS-SEC-005 / TST-SEC-001 evidence to cover:
- valid stable User_ID + matching email + explicit Active/TRUE assignment;
- mismatched User_ID/User_Email pair (deny);
- legacy blank User_ID with exactly one email match (migration review only; no automatic broad grant);
- duplicate Assignment_ID, duplicate active User/Project pair, missing Project_ID or missing Assignment_ID (deny);
- blank/unknown/terminal Assignment_Status, blank/malformed Is_Active or contradictory flags (deny);
- assignment removed, user deactivated, assignment re-added with a new Assignment_ID, and user reactivated without explicit reassignment;
- role change updates display snapshots but leaves grants unchanged;
- grant on one Assignment_ID never authorizes another Assignment_ID or Project_ID.

Static source inspection only. No user, assignment, session, permission or grant row was read from a live spreadsheet or changed. No endpoint or test was run.


## 61. Assignment-scoped permission storage schema and Administrator API/UI contract

### A. Recommended target relation (proposal; not implemented)

Candidate relation name: Project_Assignment_Permissions. This is an authorization storage table, not a new business resource key. The exact physical table name remains subject to schema approval.

| Field | Proposed type | Contract |
|---|---|---|
| Assignment_Permission_ID | string | Generated primary key; immutable. |
| Assignment_ID | string | Required FK to Project_Assignments.Assignment_ID. |
| Resource_Key | string enum | Exact one of the frozen 28 canonical resource keys; no aliases or display labels. |
| Can_View | boolean | Required; explicit TRUE/FALSE. |
| Can_Create | boolean | Required; explicit TRUE/FALSE. |
| Can_Edit | boolean | Required; explicit TRUE/FALSE. |
| Can_Delete | boolean | Required; explicit TRUE/FALSE. |
| Can_Approve | boolean | Required; explicit TRUE/FALSE. |
| Can_Import | boolean | Required; explicit TRUE/FALSE. |
| Can_Export | boolean | Required; explicit TRUE/FALSE. |
| Can_Archive | boolean | Required; explicit TRUE/FALSE. |
| Can_Restore | boolean | Required; explicit TRUE/FALSE. |
| Grant_Version | integer | Positive optimistic-concurrency version; increment on each accepted change. |
| Created_By_User_ID | string | Trusted Administrator actor identity; immutable. |
| Created_At | timestamp | Immutable creation timestamp. |
| Updated_By_User_ID | string | Trusted Administrator actor identity for latest change. |
| Updated_At | timestamp | Latest accepted change timestamp. |
| Last_Change_Reason | string | Required reason for the latest grant/revocation change. |

Identity constraints:
- Unique Assignment_ID + Resource_Key.
- One row for each of the 28 canonical resources per Project_Assignments.Assignment_ID (28 rows per assignment); new assignments initialize all nine action flags FALSE.
- Project_ID and User_ID are derived through the Assignment_ID FK and are not duplicated as independently writable scope fields.
- No Is_Active flag on the grant row: Project_Assignments lifecycle determines whether the entire grant set is effective.
- Grant rows are not hard-deleted during normal revocation; set the relevant action flag FALSE and retain the audit trail.
- Rows for inactive historical Assignment_ID values remain for traceability but are never effective.

This schema is a recommendation, not an approved manifest or migration. No physical table or field has been created.

### B. Action validation against section 57

- S cells may be granted subject to the exact endpoint/resource/Project safeguards.
- C cells may be granted only where the record-state and exact operation preconditions are enforced by the business endpoint. A grant never overrides immutability or reference guards.
- A and SYS cells are structurally excluded from assignment grants. N cells must remain FALSE and the writer rejects any attempt to set them TRUE.
- Users_Admin, Project_Assignment management, permission matrix administration, Audit_Logs, Excel_Import_Export, System Readiness, triggers, Script Properties and database transfer remain trusted-Administrator-only and outside ordinary assignment grant rows.
- Archive and Restore fields are independently grantable only for Projects, Modules, Activities, Tasks and Sub_Tasks.
- A role label is never an input to action applicability or effective permission calculation.

### C. Administrator read API

Recommended read contract (endpoint name illustrative only):
- Require assertAdministrator_() directly; do not use Projects.view, Users_Admin.view or a role label as the authorization boundary.
- Accept one Assignment_ID and return its exact Project_Assignments identity/lifecycle metadata plus the 28 canonical resource rows and nine explicit Boolean action values.
- Return Project_Role/Assigned_Role as display-only context.
- Validate unique Assignment_ID, stable User_ID, matching User_Email when present, valid Project_ID, explicit Active/TRUE lifecycle and exactly 28 unique resource rows.
- Never return passwords, credential hashes, Auth_Sessions tokens, bearer share tokens or unnecessary personal data.
- Clearly mark S/C/A/SYS/N applicability; non-grantable cells are disabled, not merely hidden.

### D. Administrator write API

Recommended write contract (endpoint name illustrative only):
- Require trusted Administrator identity on every request and re-check after acquiring ScriptLock.
- Target one Assignment_ID + Resource_Key record. No role-wide, user-wide, Project-wide or all-assignments-with-same-role fan-out.
- Accept an explicit action-field patch, Expected_Grant_Version and non-empty Reason_For_Change. Reject unknown fields, non-Boolean values, stale versions, N/A/SYS grants, and C actions lacking supported state-specific validation.
- Validate the assignment parent and all identity/lifecycle constraints before any grant read/write.
- Capture before-image, update only the selected grant record, increment Grant_Version, append the full actor/assignment/Project/resource/action/before/after/reason audit event, then read back and verify.
- Treat grant-row write and audit append as one logical transaction with rollback on any failure. Preserve unrelated Assignment_ID/resource rows.
- Revoke by setting the selected action flag FALSE; never delete the grant row or silently alter other actions.
- Require a separate audit event for every accepted change. An attempted invalid change must not mutate the grant.

### E. Assignment creation and lifecycle integration

- New Project_Assignments rows receive exactly 28 grant rows with all action flags FALSE in the same controlled transaction, or remain wholly ungrantable until deterministic initialization completes.
- If any grant-row initialization fails, do not leave a partially authorized assignment; rollback or keep the assignment inactive until the full 28-row set is verified.
- Role changes update Project_Role/Assigned_Role snapshots only; grant rows and Grant_Version values remain unchanged.
- Assignment deactivation/user deactivation immediately makes all linked grants ineffective; retain grant rows and audit history.
- Re-adding a Project creates a new Assignment_ID and 28 all-FALSE rows. Never copy grants from the prior inactive Assignment_ID.
- User reactivation does not restore prior assignments or grants. A trusted Administrator must explicitly create the new assignment and review its grants.
- Project_ID or User_ID identity change is not an in-place grant transfer; resolve through controlled assignment lifecycle and a new Assignment_ID.

### F. Migration and preflight contract

- Snapshot and fingerprint the existing Role_Permissions table as source evidence.
- Do not fan out Role_Name + Module_Name source rows to every Project Assignment carrying the same role. That is prohibited broad grant expansion.
- Build a candidate mapping only for review; every assignment/resource/action value requires explicit mapping evidence and trusted Administrator approval. Ambiguous source rows remain unassigned/deny.
- Target preflight expects 28 unique Resource_Key rows for each active Assignment_ID; validates all nine fields as explicit booleans and rejects unknown/duplicate/missing rows. Inactive assignments retain historical rows but have no effective grants.
- Compare expected active assignment count, grant row count (28 × active assignments), unique Assignment_ID/Resource_Key pairs, and all parent User_ID/Project_ID/lifecycle constraints.
- Keep the source Role_Permissions preflight and target assignment-grant preflight separate. Neither preflight writes data.

### G. Status

This contract completes the design proposal for assignment grant identity, nine action fields, Administrator-only management, concurrency, audit, rollback and lifecycle integration. It does not authorize a schema change, grant migration, UI/API implementation or TEST execution. The exact physical table name, manifest order, field dictionary entries, ID-generation convention and audit event schema remain subject to the next schema review.


## 62. Field-level schema and audit-event reconciliation for assignment grants

### A. Source-to-target field crosswalk

| Current source | Target proposal | Disposition |
|---|---|---|
| Role_Permissions.Permission_ID | Assignment_Permission_ID | New generated immutable row ID; do not reuse or reinterpret source permission IDs. |
| Role_Permissions.Role_Name | Assignment_ID | Replace role identity with exact Project_Assignments FK. |
| Role_Permissions.Module_Name | Resource_Key | Exact canonical 28-resource enum; no source alias/display name. |
| Can_View / Can_Create / Can_Edit / Can_Delete / Can_Approve / Can_Import / Can_Export | Same seven Can_* flags | Preserve action meaning but require strict Boolean type. |
| Not present in source | Can_Archive / Can_Restore | Add as independent strict Boolean fields; applicable only to five DEC-013 resources. |
| Not present in source | Grant_Version | Positive integer for optimistic concurrency; starts at 1 and increments on each accepted update. |
| Not present in source | Created_By_User_ID / Created_At | Immutable grant-row creation actor snapshot and timestamp. |
| Not present in source | Updated_By_User_ID / Updated_At | Latest accepted grant-change actor snapshot and timestamp. |
| Not present in source | Last_Change_Reason | Required non-empty reason for latest grant update; full history remains in Audit_Logs. |

The current Role_Permissions schema has ten headers and only seven actions; it is a migration-source shape, not the target schema. The Project_Assignments source primary key is Assignment_ID. The current generic generated-ID helper holds ScriptLock, checks existing IDs and appends with rollback; it can support a generated Assignment_Permission_ID once the prefix/width and manifest contract are approved. Do not choose or deploy a new prefix during this audit.

### B. Audit event schema crosswalk

Current Audit_Logs fields are Audit_ID, Timestamp, User_Email, User_Name, Action, Module_Name, Record_ID, Previous_Value, Updated_Value and Reason_For_Change. writeAuditLog_ serializes before/after values to JSON and generates AUD IDs, but it does not store stable Actor_User_ID, Project_ID or Assignment_ID as dedicated fields and uses source-era Module_Name.

Target audit contract for permission changes:
- Preserve immutable Audit_ID and Timestamp.
- Add stable Actor_User_ID as an actor identity snapshot, plus Actor_Email and Actor_Name snapshots.
- Replace Module_Name with canonical Resource_Key; distinguish Event_Type (e.g. PERMISSION_GRANT_INITIALIZE / PERMISSION_GRANT_CHANGE / PERMISSION_GRANT_REVOKE) from the permission action being changed.
- Add Assignment_ID and Project_ID scope; User_ID is resolved from the assignment and may be stored as a snapshot for audit search.
- Record_ID identifies Assignment_Permission_ID.
- Previous_Value and Updated_Value contain the complete before/after grant row, including Grant_Version and all nine action flags.
- Reason_For_Change is mandatory for every grant change.
- Audit_Logs remains append-only and trusted-Administrator-readable. Audit rows are not ordinary assignment grants.

This is a target field contract proposal. The exact audit schema change must be reconciled across all audit writers/consumers and the field dictionary; do not add fields only for this one endpoint or leave mixed Module_Name/Resource_Key attribution in the target.

### C. ID, version and concurrency contract

- Assignment_Permission_ID is generated under ScriptLock using the approved ID helper and a separately approved prefix/width; it is immutable and globally unique.
- Assignment_ID + Resource_Key is the unique business key even when a generated row ID exists.
- Grant_Version begins at 1 and increments exactly once per successful update to that grant row. The client supplies Expected_Grant_Version; stale updates reject without mutation.
- A write transaction holds one ScriptLock across re-authentication, assignment validation, uniqueness/version preflight, before-image capture, grant write, audit append, read-back and rollback.
- The helper functions must not release the outer lock; use their existing lock ownership semantics.
- If the grant write or audit append fails, restore the grant before-image and verify the restored row. If rollback is incomplete, return a failure that explicitly reports the incomplete rollback and preserve evidence for Administrator reconciliation.
- No-op patches do not increment Grant_Version or emit a successful-change audit event.

### D. Type and integrity constraints

- All nine Can_* fields are actual Boolean values, never text "TRUE"/"FALSE", 0/1, null or blank.
- Resource_Key must exactly match one canonical registry key and the applicability matrix version.
- Assignment_ID must reference exactly one Project_Assignments row with stable User_ID, matching User_Email when present, explicit Active/TRUE lifecycle and an active Project_ID.
- Grant_Version must be a positive integer; stale or malformed versions deny.
- The generated row ID and composite Assignment_ID + Resource_Key pair must each be unique.
- Created_By_User_ID and Updated_By_User_ID are immutable event-time actor snapshots; do not make audit history depend on the continued existence of the User row.
- Do not store independently writable User_ID/Project_ID columns in the grant row; derive them through Assignment_ID to prevent scope mismatch.

### E. No implementation or migration

This crosswalk is a read-only design recommendation. No manifest, dictionary, sheet header, ID prefix, Audit_Logs schema, Script Property, source code, permission row, assignment, grant, TEST or Production resource was changed. The exact physical table and audit field names remain pending schema approval.


## 63. Read-only Role_Permissions to Assignment_ID migration inventory

### A. Required source snapshots

The migration inventory must compare independent, read-only snapshots from TEST, DEVELOP and PRODUCTION. Required source tabs/records:
- Role_Permissions: raw Permission_ID, Role_Name, Module_Name and all seven existing action fields.
- Project_Assignments: Assignment_ID, User_ID, User_Email, Project_ID, Project_Role, Assigned_Role, Assignment_Status, Is_Active and provenance fields.
- Users: User_ID, User_Email, account status and identity consistency fields.
- Projects: Project_ID and lifecycle status.

Each snapshot records environment, source spreadsheet identity, tab name, export timestamp, original header order, row count and cryptographic file hash. Preserve original raw values and cell types; do not normalize the source snapshot in place. Production is read-only.

### B. Row-level inventory columns

Recommended offline inventory fields:
- Environment and source row number.
- Source Permission_ID, raw Role_Name, raw Module_Name.
- Raw seven action values and observed cell types.
- Source composite key Role_Name + Module_Name; duplicate count and source row fingerprint.
- Candidate canonical Resource_Key and exact alias-mapping evidence (unmapped/ambiguous remains unresolved).
- Target Assignment_ID, User_ID and Project_ID selected by explicit review; role label is display context only.
- Assignment lifecycle and identity validation result.
- Target nine action values (initially FALSE); reviewer, reason and approval evidence for every proposed TRUE.
- Applicability status from section 57 and final disposition.

### C. Classification rules

Classify each source row as one or more of:
- VALID_SOURCE_ROW — unique source Permission_ID and Role_Name + Module_Name pair, known source role/resource and parseable raw action values.
- DUPLICATE_SOURCE_PAIR / DUPLICATE_PERMISSION_ID — do not choose a winner automatically.
- UNKNOWN_ROLE / UNKNOWN_RESOURCE / AMBIGUOUS_ALIAS — preserve raw value; no target mapping.
- MALFORMED_ACTION / MISSING_ACTION — deny and review; do not coerce.
- ADMINISTRATOR_SOURCE_ROW — does not create assignment grants; trusted Administrator authority remains identity-derived.
- ROLE_FANOUT_RISK — one role/resource source row could match multiple Project Assignments; never fan it out.
- UNRESOLVED_ASSIGNMENT_IDENTITY — missing/duplicate Assignment_ID, mismatched User_ID/User_Email, unresolved User_ID or Project_ID.
- INACTIVE_OR_INVALID_ASSIGNMENT — no effective grant; preserve historical source and assignment rows.
- UNSUPPORTED_ACTION — section 57 N/A/SYS/A cells cannot become ordinary assignment grants.
- REVIEW_REQUIRED — source evidence is insufficient for a target TRUE value.

A source row can be structurally valid while still being unusable as a target grant. No source Role_Permissions action value is copied into a target assignment grant without an explicit Assignment_ID-specific review and approval.

### D. Cross-environment reconciliation

- Compare TEST, DEVELOP and PRODUCTION snapshots independently; report row counts, fingerprints, missing/extra keys, duplicate pairs, alias differences and raw flag differences.
- Do not assume one environment is authoritative for another or merge values across environments.
- Preserve Production source data; no writes, migrations or synchronization.
- The authoritative target mapping is per Assignment_ID, not per role. A role/resource row that could apply to several assignments remains a candidate reference only.
- Do not use current role ceilings or resolver fallback behavior to infer a target TRUE value.

### E. Inventory outputs

Produce:
1. Environment snapshot manifest and hashes.
2. Source Role_Permissions row classification report.
3. Project_Assignments identity/lifecycle validation report.
4. Unmapped/duplicate/malformed/alias exception report.
5. Candidate Assignment_ID + Resource_Key mapping register with all target flags FALSE until approved.
6. Separate approved grant-change schedule showing exactly which Assignment_ID/resource/action flags an Administrator authorized.

This inventory is read-only. It does not write target grant rows, modify role permissions, resolve ambiguous identities or create new Project Assignments.

## 64. Permission/action implementation-readiness consolidation — 2026-12-15

### 64.1 Binding design baseline already established
This readiness consolidation reuses, and does not reopen, DEC-008, DEC-009, DEC-013 and DEC-014. The following design inputs are already recorded:
- Exact 28-resource canonical namespace; no source-era resource aliases, fallback or dual-write.
- Complete 28 × nine-action applicability matrix in section 57. Every one of 252 cells has an explicit S/C/A/SYS/N disposition. Unsupported actions deny; A/SYS are outside ordinary assignment grants; C remains conditional on operation/state guards.
- Assignment_ID × Resource_Key grant identity, not role-wide grant inheritance. Role labels remain descriptive only; new assignments begin all-denied; role changes do not mutate grants; assignment deactivation makes grants ineffective.
- Candidate grant-row field contract, nine strict Boolean flags, unique Assignment_ID + Resource_Key, optimistic Grant_Version, audited Administrator writer, 28-row assignment initialization and rollback/read-back in sections 58–62.
- Trusted-Administrator-only grant management and user/assignment/system-administration boundaries; stable User_ID, exact Active/TRUE assignment lifecycle and matching email checks.
- Read-only source Role_Permissions migration inventory and exception classes in section 63. No source role/resource row may be fanned out by role label or copied as an assignment grant without per-Assignment_ID review.

These are design recommendations under binding decisions, not a frozen physical schema, a live permission grant migration or implementation authorization.

### 64.2 Runtime implementation blockers remain explicit
The current repository findings still identify the following implementation work. No finding/dependency status is changed by this consolidation:
- **Resolver and schema:** PMS-SEC-001/009/023; DEP-073/125. Replace role ceilings, last-row-wins duplicates, missing-row inheritance and source-era resource aliases with exact canonical assignment-grant resolution and fail-closed behavior. Security.gs still exposes only the source action model; Archive/Restore and canonical resource keys must be implemented with the approved schema.
- **Administrator grant management:** PMS-SEC-002; DEP-102/107. Build the trusted-Administrator-only read/write API and UI; the current matrix is read-only. Every mutation needs reason, before/after, lock, version, read-back and audit.
- **Page/action UI parity:** PMS-SEC-003/004; DEP-009/100. Replace role-name/page maps and client-only action assumptions with effective canonical View/action grants in both templates. Backend gates remain authoritative.
- **Assignment identity/preflight:** PMS-SEC-005, PMS-GOV-004; DEP-057/073/102. Enforce stable User_ID, exact Assignment_ID, matching email, explicit Active/TRUE lifecycle and same-Project ownership. No OR-match authorization or automatic role fan-out.
- **Endpoint/action enforcement:** PMS-SEC-011/013/014/016/020/021/022/024/025/026; DEP-082/088/104/110/111/112/126/127/128. Reconcile exact action checks and preauthorize every composite/multi-resource operation before writes. Preserve independent Project, ownership, ancestry, workflow, approval, idempotency and reference safeguards.
- **Lifecycle/audit:** PMS-AUD-003; DEP-131. Task/Sub-Task Archive/Restore must enforce separate DEC-013 grants and persist the exact user-supplied reason with actor/time/Project/canonical entity/before-after evidence.
- **Schema authority:** PMS-SCH-037; DEP-129. The candidate grant relation and audit fields must enter the approved canonical manifest/dictionary only after cross-work-package schema closure; do not create a permission table directly from this proposal.

### 64.3 Previously supplied PRODUCTION source data and remaining snapshot limitations

The user supplied the following four PRODUCTION source tables as pasted tabular data in the 2026-12-15 conversation. They are existing migration evidence and must not be described as never supplied or requested again:

| Source table | Supplied row count | Recorded row identity |
|---|---:|---|
| Role_Permissions | 189 | Permission_ID range PRM-0001 through PRM-0189 |
| Project_Assignments | 1 | Assignment_ID ASG-0001 |
| Users | 1 | User_ID USR-001 |
| Projects | 1 | Project_ID PRJ-BSCS |

The prior conversation record confirms the identity relationship USR-001 → ASG-0001 → PRJ-BSCS. The tables were supplied by the user; this is not evidence that a live Production spreadsheet was accessed. No Production data was modified.

Evidence limitation: the current repository does not contain the pasted table bodies, a frozen CSV package, spreadsheet identity, export timestamp, original header-order manifest or file hashes. The current recovered conversation context confirms the dataset counts and key identifiers but does not expose every raw cell value and cell type for deterministic reprocessing in this session. Do not invent those values or claim the 189-row inventory has been rerun. Preserve the prior supplied dataset as existing PRODUCTION evidence and recover its original message payload from conversation history when the row-level pass is executed; do not ask the user to resupply it merely because it is absent from this repository.

TEST and DEVELOP source snapshots have not been confirmed as supplied. Do not infer either environment from PRODUCTION or repository source. Any future comparison must keep each environment separate, with raw values preserved and no role fan-out.

### 64.4 Implementation entry decision
**Not ready to implement permission storage/resolver or migrate grants.** The 28 × nine applicability and assignment-grant design baselines are complete enough to avoid reopening architecture, but the target canonical schema is not approved, endpoint/action runtime enforcement remains open, assignment identity preflight is not executed, and no environment source snapshots exist. The first bounded permission implementation package, after Gate 1/2/3 scope approval, is:
1. canonical grant-store schema/manifest/dictionary integration;
2. trusted-Administrator-only grant resolver/read/write transaction and preflight;
3. both-template Administrator grant UI and effective page/action gate parity;
4. endpoint-by-endpoint canonical action enforcement and audit attribution;
5. offline deterministic tests, then separately authorized isolated TEST validation and rollback.

Do not split the grant-store/resolver from its strict preflight or leave the old resolver as a fallback. Do not implement a role-wide grant migration. No code, manifest, live permission row, TEST or Production resource was changed in this tranche.



## 65. Page visibility and WBS action parity — 2026-12-16

### 65.1 Source revision inspected

Read-only static inspection of the current authoritative branch confirmed:
- `Security.gs` blob SHA `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`.
- `Code.gs` blob SHA `0531ce3706fa77fa894a5bec81caea1532874b84`.
- `index.html` blob SHA `99db8255043f6a05628e4c6732a2efb227a7a30f`.

This pass extends the existing page/endpoint review; it does not repeat the source-role ceiling or 28 × nine applicability work in sections 2–64.

### 65.2 Page visibility remains role-derived, not effective-View-derived

`buildAuthenticatedUserContext_()` populates `permissions` from `getEffectiveRolePermissions_(roleName, Role_Permissions)`, and separately populates `pageAccess` from `getRolePageAccess_(roleName)`. The latter builds a fixed role-name map:
- Most module pages are visible to every known role, regardless of the corresponding effective resource View permission.
- Client visibility is returned from a separate hard-coded allow/deny object.
- Procurement and Financial Monitoring visibility is restricted by fixed role classes.
- `Users_Permissions` and `Audit_Logs` are Administrator-only.
- `Excel_Import_Export` is exposed to the four `isPrivilegedProjectRole_` roles, rather than being derived from the trusted-Administrator-only applicability classification in section 57.

In `index.html`, `applyRoleNavigation_()` and `selectProjectTab()` consume `ctx.pageAccess`; they do not derive page visibility from the canonical resource View grants. This is a presentation/page policy layer separate from backend authorization. Under DEC-009, ordinary module page visibility must ultimately be computed from effective canonical View grants, with trusted-Administrator-only system pages remaining separately protected.

### 65.3 Page-only Project Register endpoint

`apiGetProjectRegisterData()` calls `assertPageAccess_('Project_Register')`, filters non-Administrator results to `ctx.assignedProjectIds`, and checks uniqueness of visible Project IDs. It does not call `assertPermission_('Projects', 'view', ...)`. `assertPageAccess_()` itself checks the role-derived page map and only enforces Project assignment when a Project ID is passed.

The assignment filter and duplicate-ID guard are useful independent safeguards and must remain. However, the endpoint's authorization currently depends on the fixed Project_Register role page gate rather than an effective `Projects.view` grant. Target contract: derive Project Register visibility from `Projects.view`, preserve the assignment filter, and separately gate create/edit/archive/restore actions with their applicable canonical actions. Do not interpret page visibility as a write grant.

### 65.4 WBS UI capability flags do not consistently represent resource/action grants

`apiGetProjectWbsAndSchedule()` enforces `WBS_Schedule.view` before returning Project-scoped WBS/schedule data. Its response then supplies:
- `canManageWbs` from `isPrivilegedProjectRole_(ctx.role)`;
- `canEdit` from the same role-name predicate;
- `canCreateActivities` and `canEditActivities` from the legacy `Schedule_Activities.create/edit` permission entries;
- `canCreate` from `WBS_Schedule.create`.

The target `index.html` uses `canManageWbs` to render Module (current source Main_WBS) Edit, Archive and Delete controls. It uses `canEditActivities` for Activity Edit and `canManageWbs` for Activity Archive/Delete controls. Therefore the UI capability set is mixed: role-derived, source-era resource-derived and WBS_Schedule-derived. The backend helper `assertPrivilegedWbsRole_()` also retains the four-role allowlist and checks `WBS_Structure.edit`, as recorded in section 9.2.

Target disposition:
- Page View must be based on the approved canonical View capability.
- Module, Activity, Task and Sub-Task create/edit/delete controls must use their own canonical resource/action capabilities and independent ownership/ancestry/reference safeguards.
- Archive and Restore must use the distinct DEC-013 actions for each canonical entity; they must not be exposed by a generic role-derived manage flag or mapped from Edit.
- Backend enforcement remains authoritative; hiding a control is not a security boundary.

### 65.5 System-page exceptions and target boundaries

The current Administrator-only `Users_Permissions` and `Audit_Logs` page restrictions align with the trusted-Administrator safeguard in DEC-008 and section 57. The `Excel_Import_Export` page's broader four-role visibility does not align with section 57's `A` classification for system Import/Export; it must be narrowed to trusted Administrator visibility when the target page contract is implemented. This is not a request to make these capabilities ordinary assignment grants.

Composite pages such as Project Overview must retain per-source-resource View filtering; the positive composite-reader patterns in section 10.2 remain the reference. Page-level visibility cannot substitute for those source checks.

### 65.6 Bounded conclusion and implementation dependencies

This pass confirms actionable page/action parity gaps already tracked by DEP-009 and DEP-100, and the WBS enforcement/lifecycle dependencies already tracked by DEP-073, DEP-125 and the relevant security findings. No new IDs are created and no binding decision is reopened.

No runtime source, UI, permission row, database, spreadsheet, Script Property, trigger, TEST or Production resource was changed or accessed. No tests or migration were run. This is source evidence for the later controlled implementation package, not implementation or readiness approval.



## 66. Indirect authorization helpers and composite PMO endpoint parity — 2026-12-16

### 66.1 Fixed role helper gates

The current `Code.gs` helper `assertPrivilegedManagementRole_()` authenticates the caller, optionally checks Project assignment, and then permits only the four roles Administrator, Project Director, Project Manager and Assistant Project Manager. It does not evaluate an effective resource/action grant.

The helper is used by the following endpoint families:
- Alert thresholds and schedule risk: `apiGetAlertThresholdsData()`, `apiGetScheduleRiskData()`.
- Digest: `apiBuildUnifiedPmoDigest()`, `apiDispatchPmoDigestEmail()`, `apiGetDigestTriggerStatus()`.
- Escalations: `apiGetEscalationsData()`, `apiUpsertEscalationItem()`.
- Snapshots: `apiGetSnapshotsAndTemplatesData()`, `apiCapturePmoSnapshot()`.
- Cross-module work and readiness: `apiGetCrossModuleWorkData()`, `apiGetSystemReadinessStatus()`.
- Client presentation scope and generation: `apiGetPresentationScopeOptions()`, `apiGenerateClientPresentation()` and related write/refresh endpoints.

The fixed role gate is a second authorization ceiling alongside Project assignment and resource/action checks. For ordinary project-scoped business capabilities, it conflicts with DEC-009's configurable grant model unless a specific independent safeguard justifies the exclusion. Preserve Project assignment, trusted-Administrator checks, record ownership, workflow/state and source-module View requirements; do not preserve a blanket role-name ceiling as a substitute for configurable grants. Candidate PMO resources remain unapproved and no grant is inferred.

### 66.2 Schedule activity and WBS helper gates

`assertScheduleActivityPermission_()` requires Project assignment, restricts the operation to Create/Edit, applies a fixed privileged-role-or-Project-Team-Member allowlist, enforces the Project Team Member's own-activity ownership check for Edit, and then calls `assertPermission_('Schedule_Activities', action, projectId)`.

Target contract:
- Retain authentication, exact Project assignment and the Team Member ownership rule as independent safeguards.
- Replace the fixed role allowlist with the approved assignment-scoped canonical grant check.
- Replace the source-era resource key with the canonical entity/action contract after the source-to-target mapping is approved.

`assertPrivilegedWbsRole_()` requires Project assignment, applies the same four-role allowlist and then calls `assertPermission_('WBS_Structure', action, projectId)`. It is used by Module and Activity save/delete/archive paths and by Task/Sub-Task save and lifecycle paths. One shared source resource therefore currently gates multiple logical hierarchy entities. Target enforcement must resolve to Modules, Activities, Tasks and Sub_Tasks independently, retaining same-Project parent/ancestry, ownership, active-Project and reference-integrity safeguards. Archive and Restore must use the distinct DEC-013 actions; the current shared Edit path is not a valid target mapping.

### 66.3 Composite PMO readers: positive source checks and remaining gaps

Positive patterns:
- `apiGetAlertThresholdsData()` separately checks View for Team_Workload, Financial_Monitoring and Procurement_Logistics before reading those source datasets.
- `apiGetScheduleRiskData()` separately checks View for Milestones, Deliverables and Permits.
- `apiGetCrossModuleWorkData()` separately checks View for Milestones, Deliverables and Permits.
- Existing executive/portfolio composite-reader patterns in section 10.2 remain positive reference behavior.

These per-source View checks are useful and must survive the modernization. They are currently combined with the blanket privileged-role helper and source `Projects.view`; target policy must derive eligibility from canonical source View grants plus Project scope, not the fixed role allowlist.

Open source-boundary gaps already tracked in sections 9 and 64:
- `apiGetSnapshotsAndTemplatesData()` returns stored PMO snapshots and computes current metrics after `Projects.view` and Project filtering, but does not establish each source module's View eligibility before returning the aggregate snapshot data.
- `apiCapturePmoSnapshot()` uses `Projects.edit` for a state-creating snapshot and computes Financial Monitoring and alert/escalation metrics without an explicit preauthorization set for every contributing source module. Preauthorize all contributors before capture; do not infer their View permission from Projects Edit.
- `apiGetEscalationsData()` reads stored escalation records under Projects View. Its derived candidates call the source-filtered alert and schedule-risk readers, but the stored escalation resource/action contract is not independently represented in the approved 28-resource base. Keep PMO escalation resource proposals unapproved until a binding resource decision exists.
- `apiUpsertEscalationItem()` uses `Projects.edit` for both create and update. Do not translate this into a new permission resource or grant without an approved target resource decision.
- `apiDispatchPmoDigestEmail()` uses `Projects.view` and the fixed role helper; the proposed `PMO_Digest.dispatch` action remains proposal-only. No dispatch grant or action column is approved.

### 66.4 Trusted-Administrator-only system boundaries

Two endpoint behaviors require explicit preservation of DEC-008:
- `apiGetDigestTriggerStatus()` uses the four-role PMO helper and `Projects.view`. It redacts recipient details for non-Administrators but still returns trigger count, configuration metadata and history. Trigger management/configuration is trusted-Administrator-only; the entire trigger status/configuration endpoint must not become available through an ordinary project grant.
- `apiGetSystemReadinessStatus()` uses the four-role PMO helper and `Projects.view` while returning spreadsheet identity, sheet inventory and trigger count. System readiness is trusted-Administrator-only under the existing system-administration safeguard; Projects View is not a substitute.

These are not ordinary configurable assignment grants. The trusted Administrator identity gate must remain independent and must be applied server-side.

### 66.5 Client Presentation bearer-token boundary

`apiGetPresentationScopeOptions()` currently returns each visible deck's `Share_Token` and constructed `shareUrl` after the PMO role helper and `Projects.view`. This exposes bearer access material through a metadata/scope reader. Existing permission design notes already distinguish Client_Presentation_Tokens from deck metadata and prohibit ordinary View from disclosing bearer credentials.

Target contract: separate deck metadata View from token retrieval, rotation and revocation; do not return bearer tokens in ordinary scope/options responses. Keep Client Presentation resource proposals unapproved pending the applicable decision. Treat the current token exposure as a source remediation item, not as approval for a new grant key.

### 66.6 Implementation implications

This pass confirms the existing endpoint/action enforcement dependencies and does not create new IDs or reopen DEC-008/009/013/014:
- Remove blanket role-name helper ceilings only where the operation is an ordinary configurable project capability; retain exact Project assignment, ownership, parent/ancestry, state, approval and source-module View safeguards.
- Keep trusted-Administrator-only system readiness, trigger, user/assignment/grant administration, audit and system-transfer boundaries outside ordinary assignment grants.
- Preauthorize every source resource/action before a composite read or state-changing capture; no partial contributor access or Projects-grant substitution.
- Keep PMO candidate resources/actions unapproved; no PMO permission key or grant is introduced by this audit.

No runtime source, UI, permission row, database, spreadsheet, Script Property, trigger, TEST or Production resource was changed or accessed. No tests, migration or preflight were run.

## 67. Direct endpoint/action preflight — reports, exports, dashboards and calendar boundaries (2026-12-16)

**Source revisions:** `Code.gs` `0531ce3706fa77fa894a5bec81caea1532874b84`; `Security.gs` `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`; `Database.gs` `c28b30830499fd75019b2d094eefc797baa9411d`; `EVM.gs` `ec161fd25af732afbcd511bc71765d3e142ca431`. Static read-only inspection.

### 67.1 Composite read paths that already apply source View checks

The following endpoint families were checked for cross-resource reads and independent authorization:

- `apiGetProjectOverviewData()` and `apiGetPortfolioData()` begin with Projects/Portfolio View and gate schedule, milestones, risks, issues, deliverables, permits, approvals, workload, procurement, finance and weekly-report data using the corresponding effective source View flags before reading or returning those datasets.
- `apiGetExecutiveDashboardData()` applies separate Team Workload, Financial Monitoring, Procurement, Progress and Weekly Reports View flags. Audit-log rows are returned only to the trusted Administrator context.
- `apiGetProgressAndWeeklyReports()` requires Progress View and conditionally reads Weekly Reports, schedule and Project data only when their respective View flags are present.
- `apiGetProjectControlsInputs()` requires Projects View and independently gates schedule, milestones, risks, issues, financial monitoring and Quality Management. Its EVM summary path reads an already-calculated EVM snapshot/baseline and does not directly read Quality Acceptance rows in the inspected builder.
- `apiGetProcurementFinancialData()` requires both Procurement/Logistics View and Financial Monitoring View before reading either source.
- `apiGetProjectModuleReportData()` uses the selected module's Export action rather than treating View as Export.

These checks are useful source patterns for the target authorization resolver. They do not approve the current source-era permission keys or remove the need for canonical resource mapping.

### 67.2 Composite schedule CSV export — source-specific Export preflight remains required

`apiExportScopedDatasetCsv('schedule', projectId)` currently performs one `WBS_Schedule.export` check and then combines rows from nine physical tabs: Module, Activity, Task, Sub-Task, dependency, baseline, Project Calendar Assignment, milestone and deliverable sources. Those rows represent eight canonical source resources under the target contract: Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Project_Schedule, Milestones and Deliverables.

A single schedule Export grant is not sufficient target authorization for this composite bundle. Before any rows are read or CSV is returned, the target endpoint must preauthorize the exact Export action for every canonical source resource included in the requested bundle. The check must be atomic: if any required source grant is absent, deny the entire export and return no partial CSV. Preserve Project assignment and row Project scoping, duplicate-identity checks, export audit evidence and formula-injection protection.

This confirms and sharpens the existing composite-export requirement already tracked under PMS-SEC-003 / PMS-SEC-016 and DEP-104 / DEP-125. No new finding or dependency ID is required.

### 67.3 Direct action gates and delegated safeguards confirmed

- `apiSaveExecutionDependency()` checks for Dependency Create or Edit permission before resolving predecessor/successor node IDs, then selects Edit when updating an existing managed relationship and Create for a new relationship. The target mapping must use canonical Schedule_Dependencies and preserve the preauthorization-before-lookup and atomic rollback behavior.
- `apiAssignProjectCalendar()` delegates to `assignProjectCalendarToProject_()`, which independently checks the current schedule Edit permission and Project assignment both before and after acquiring the lock, and rejects inactive/archived Projects. This is not an unguarded wrapper; its source-era resource must map to Project_Schedule.
- `apiCreateProjectCalendarVersion()` uses the trusted Administrator identity guard, consistent with the system-wide calendar-definition administration boundary.
- User administration is not opened by an ordinary grant: `getRolePermissionCeiling_()` denies Users_Admin and Audit_Logs for every non-Administrator role; user update and other sensitive account-management paths also retain trusted-Administrator checks.
- `apiGetProjectRegisterData()` remains page-map plus assignment scoped rather than Projects View scoped; this is already recorded in sections 13 and 65 and PMS-SEC-004. It is not duplicated here.
- `apiArchiveProject()` still uses Projects Edit for both lifecycle directions; Gantt and calendar endpoints still reference source-era schedule keys. These are already covered by DEP-125 and the lifecycle/resource namespace audit.

### 67.4 Closure implications

1. Implement the canonical resource resolver and source-specific composite Export preflight as one contract; do not use a legacy schedule grant as a proxy for entity/feature Export.
2. Retain the positive per-source View patterns identified above while replacing source-era resource identifiers with the DEC-014 target namespace.
3. Preserve the existing independent trusted-Administrator, Project assignment, object ownership, active-Project, ancestry, workflow, audit, locking and rollback safeguards.
4. Keep all findings and acceptance tests OPEN/NOT_STARTED until the target authorization contract is approved, implemented and tested. This static review does not close Gate 1 or authorize implementation.

No runtime endpoint was invoked. No application source, permission row, database, spreadsheet, Script Property, trigger, TEST or Production resource was changed or accessed. No test, export, migration or deployment was executed.

## 68. PMO snapshot completeness and contributor-coverage propagation (2026-12-16)

**Source revision:** `Code.gs` `0531ce3706fa77fa894a5bec81caea1532874b84`. Static read-only inspection; reuses the existing PMO authorization finding and DEP-100.

### 68.1 Source readers apply permissions, but derived snapshot metrics discard coverage state

The inspected PMO source readers do apply separate View gates:
- `apiGetExecutiveDashboardData()` gates Team Workload, Financial Monitoring, Procurement/Logistics, Progress and Weekly Reports.
- `apiGetAlertThresholdsData()` gates Team Workload, Financial Monitoring and Procurement/Logistics, and returns per-source coverage status.
- `apiGetScheduleRiskData()` gates Milestones, Deliverables and Permits, and returns `restrictedModules`.
- `apiGetEscalationsData()` calls the alert and schedule-risk readers, so candidate source rows are filtered by their source View permissions.

This means the individual readers do not simply bypass all contributor View checks. The remaining defect is that the aggregation layer does not preserve their coverage state.

### 68.2 Snapshot and escalation aggregators can make partial data look complete

`computePhase19CurrentMetrics_()` consumes the executive, alert, schedule-risk and escalation results but extracts only metric values/counts. It drops the alert reader's workload/financial/procurement coverage statuses and the schedule-risk reader's `restrictedModules`. When a contributor source is restricted, its source reader may return no rows and a zero count; when only some contributor resources are visible, the resulting count is a partial subset. The aggregator does not carry a completeness/coverage flag alongside those values.

`apiCapturePmoSnapshot()` persists `Total_Budget`, `Total_Committed`, `Total_Actual`, `Budget_Variance`, `Open_Escalations`, `Overdue_Items` and `High_Alerts`, but no source-coverage or completeness fields. Consequently, a restricted/partial `Overdue_Items` or `High_Alerts` value can be stored as an ordinary numeric snapshot without indicating that some source modules were unavailable. `apiGetSnapshotsAndTemplatesData()` also returns the reduced current metrics without restoring those coverage indicators. `apiGetEscalationsData()` returns a candidate list/count but does not surface the restricted source modules inherited from its two contributor readers.

### 68.3 Required target behavior

Before snapshot mutation, the target must either:

1. preauthorize all canonical source View grants required by the selected snapshot metric set and deny the capture atomically when any required source is unavailable; or
2. explicitly persist per-source coverage/completeness metadata and represent unavailable/partial metrics distinctly from a verified zero.

Do not silently treat a restricted or missing source as zero. Apply the same coverage contract to the current snapshot preview and escalation candidate summaries. Preserve trusted-Administrator controls, Project assignment, source-specific View, snapshot immutability/audit, lock and rollback safeguards. No new PMO resource/action key is approved by this finding; continue using the existing decision matrix and DEP-100 until a binding resource decision exists.

This refines the existing PMO source-preauthorization requirement under PMS-SEC-003 and DEP-100. No new finding, dependency or decision ID is created.

No runtime endpoint, snapshot, spreadsheet, permission row, Script Property or trigger was accessed or changed. No snapshot was captured, no email was sent and no test or deployment was executed.



## 69. DEC-019 — authorization design approval and closure — 2026-12-16

**Approval:** The user approved the complete 28-resource × 9-action applicability matrix and the 14-row PMO endpoint authorization disposition. DEC-019 makes the full 252-cell matrix and all 14 endpoint dispositions binding target design. The register CSVs now mark every row `BINDING_TARGET_APPLICABILITY_DEC019` or `BINDING_TARGET_ENDPOINT_DISPOSITION_DEC019`, respectively.

This closes the authorization design decision only. It does not close Gate 1, execute acceptance tests, create permission grants, or authorize implementation/deployment. Existing role/assignment grant eligibility remains subject to the matrix codes, exact Project scope and all source safeguards. All deferred/blocked PMO capabilities remain blocked until a later explicit decision. The full matrix and endpoint disposition must be implemented exactly; no extra resource keys/actions or implicit grants may be introduced.


## 70. RPC endpoint entry-path, authorization and idempotency crosswalk — 2026-12-17

The authoritative-branch endpoint census and detailed draft are recorded in `RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv`; the proposed offline implementation boundary is in `RPC_SECURITY_OFFLINE_CORRECTION_SCOPE.md`. This section records the source-backed findings that must remain visible in the authorization audit. It does not approve implementation.

### A. Source inventory and schema coverage

| Control | Verified result |
|---|---:|
| Private RPC allowlist endpoints | 107 |
| Endpoint function definitions located | 107 |
| Idempotent mutation endpoints | 60 |
| Request-schema entries | 109 |
| Allowlisted endpoints without a schema entry | 0 |
| Additional schema-only entries | `apiLoginWithPassword`, `apiLogout` |
| Nested-object schema definitions | 30 |
| Endpoint bodies with a direct `assertPermission_` call | 73 |
| Endpoint bodies without a direct `assertPermission_` call | 34 |

The 34 endpoints without a direct `assertPermission_` call are **not** a count of unprotected endpoints. They include shared authorization helpers, trusted-Administrator checks, composite per-resource permission flags, authenticated context routes and the public Google credential login route. Each endpoint must be classified by its delegated control.

### B. Request-validation entry paths

- `apiDispatchV2` invokes `validateApiV2Request_` before dispatch.
- The legacy `apiDispatch` compatibility route checks allowlisting/authentication but does not invoke the common request validator.
- `installApiAuthenticationGuards_` wraps the allowlisted direct-call functions with authentication checks but does not invoke the common argument/object validator. The dedicated Google identity-bootstrap endpoint has separate public authentication semantics.
- All 107 allowlisted endpoints have schema entries; therefore the principal issue is inconsistent enforcement, not missing top-level entries.
- `validateApiV2Request_` is permissive when no schema is found, and nested-object coverage is partial. The 30 nested definitions do not establish that all endpoint payloads have complete field, bound, enum, array-item and cross-field validation.

The target must enforce one accepted request contract across direct wrappers, compatibility dispatch and V2 dispatch, preserve explicit login/logout behavior, and fail closed for a private endpoint with no schema. Do not infer that the 34 bodies without a direct permission call are unprotected.

### C. Completed idempotency replay and Project scope

A matching `COMPLETED` ledger row with the same payload fingerprint returns stored `Response_JSON` before the endpoint function is called. The current actor and idempotency identity scope are checked, but endpoint-specific authorization, record ownership and workflow checks are not re-run before cached response disclosure. Target behavior requires read-only current authorization preflight for the exact resource/action, Project assignment, record ownership and relevant disclosure scope. It must not re-run the mutation, append a second audit or alter the completed ledger result.

A separate Project-scope extraction exception affects `apiArchiveExecutionRecord(recordTypeValue, recordIdValue, projectIdValue, archiveFlag, reason)`:
- It is one of the 60 idempotent endpoints.
- `projectIdValue` is the third primitive argument.
- `idempotencyProjectScope_` does not include this endpoint in its third-argument positional map, so its Project scope component is empty.
- The payload fingerprint still includes all arguments. A different Project_ID with the same key is therefore expected to produce a fingerprint conflict rather than a cross-Project cached-response replay. This is a Project-key namespace collision/availability defect, not evidence of cross-Project disclosure.
- Reuse existing DEP-105 and TST-SEC-008: add the explicit third-argument Project mapping and verify ledger Project_ID/Scope_Key separation in the approved implementation tranche.

### D. Canonical resource/action and workflow refinements

- **Hierarchy:** `apiSaveSubActivity` writes the canonical Task entity; `apiSaveTask` writes the canonical Sub-Task entity. The target hierarchy remains Project → Module → Activity → Task → Sub-Task. Save actions map to Tasks.create/edit and Sub_Tasks.create/edit; do not invert these mappings from the source function names.
- **Lifecycle:** Project, Module, Activity, Task and Sub-Task archive/restore operations currently use Edit-style checks in source. Target requires separate Projects.archive/restore, Modules.archive/restore, Activities.archive/restore, Tasks.archive/restore and Sub_Tasks.archive/restore. Tasks.delete and Sub_Tasks.delete remain not applicable under the binding matrix.
- **Fixed depth:** `apiSaveProjectWbsDepth` returns fixed-depth metadata and is not a target hierarchy mutation. Retire it or make it a separately scoped read-only/no-op contract; do not assign a fabricated write grant.
- **Derived progress:** the adopted section 36 policy is constrained system-derived writes, not user Edit grants on every parent entity. Explicit recalculation requires Project_Schedule.edit; Projects.edit only when Progress_Method changes; Quality_Management.view when accepted-quantity evidence is used. Derived hierarchy progress fields are a constrained internal allowlist. Gantt quick-update requires Activities.edit. Progress-log/review Activity synchronization additionally requires Progress.approve and Project_Schedule.edit before the secondary Activity write.
- **Project register and identity:** `apiGetProjectRegisterData` must enforce Projects.view in addition to its page and Project-scope checks. Role/assignment administration data must be governed by Users_Admin.view and the trusted-Administrator boundary, not Projects.view.
- **Project Controls and composite readers:** preserve configured canonical resource actions and exact Project/record ownership. Replace hierarchy-wide source View checks with independent Modules, Activities, Tasks, Sub_Tasks and Schedule_Dependencies View checks where those datasets are returned. Registry references to Modules require Modules.view. Conditional Approvals.delete remains conditional.
- **Update action mismatches:** `apiSaveMeetingRecord` and `apiSaveChangeRequest` currently use Create authorization for both new and existing records. Their update paths require explicit Edit authorization. Preserve the existing Meeting Edit/Approve and Change Management Edit/Approvals Approve transition distinctions.
- **Approved Change Set:** `apiApplyApprovedChangeSet` checks Approvals.approve and validates the Change Set but does not preauthorize every operation's target resource/action before the Prepared journal or business write. Existing PMS-SEC-024 / DEP-126 / TST-SEC-014 / XWP-062 requires atomic per-operation Edit/Delete preflight for Modules, Activities, Financial_Monitoring, Team_Workload, Risks, Document_Control and Quality_Management; reject the entire Change Set before any write if one operation is unauthorized.
- **Export:** schedule CSV output spans Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Project_Schedule, Milestones and Deliverables. Target must preflight the complete canonical Export union. The portfolio CSV source does check the effective Projects.export Boolean after Projects.view; a missing-grant fail-open is not established because the effective permission map populates explicit Boolean action values.

### E. DEC-019 PMO disposition and response sensitivity

The binding 14-row `PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv` remains unchanged. The endpoint crosswalk preserves these rules:

- PMO Alerts, Schedule Risk and Cross-Module Work use their exact existing source View unions; no new PMO resource/action.
- Unified Digest read uses the nine-source View union. The current API returns `digestText` after View-oriented checks and the browser Copy Digest control copies it. Copy/export must require the exact nine-source Export union before exportable digest text is returned; View does not imply Export.
- Manual digest email remains blocked; no dispatch action is approved.
- Escalations and PMO Snapshots remain deferred and blocked; no Projects.view/edit substitute.
- System Readiness and Digest Trigger Status are trusted-Administrator-only. Current System Readiness and Trigger Status source paths expose system/trigger metadata through broader management-role paths. Digest Trigger configuration writes do perform a trusted-Administrator check under lock; preserve it and remove the unnecessary Project-grant dependency in the target.
- Client Presentation metadata requires Projects, Modules, Permits, Milestones, Deliverables and Risks source View grants. Current `apiGetPresentationScopeOptions` reads those sources without independent checks and returns `shareToken` and `shareUrl`; target must enforce each View grant and redact both bearer values.
- Client Presentation generation/publication and separate bearer-token issuance/retrieval/rotation/revocation remain deferred. Audit_Logs remains trusted-Administrator-only.

### F. Implementation boundary

The crosswalk is a 107-row draft and the correction scope is a proposal for review. No Security.gs, Code.gs, Governance.gs, EVM.gs or ChangeSet.gs implementation was changed in this tranche. No grants, permission rows, historical data, TEST/DEVELOP/Production resources, Script Properties, triggers, email, migration or deployment were accessed or changed. The 124/124 Core Execution test result remains user-reported synthetic/fake-port evidence; no Security RPC tests have yet been executed.

**Next action:** review the endpoint crosswalk and offline correction scope together. After acceptance, implement one coordinated offline Security RPC correction batch with its regression tests. Do not merge the diverged offline branch or change executable RPC code without the required review/approval.


## 71. Approved offline RPC security implementation checkpoint — 2026-12-17

Following explicit user approval, an offline-only correction tranche was committed on `modernization/control-baseline`:

- Uniform request-schema validation across direct wrappers, legacy `apiDispatch` and `apiDispatchV2`, with missing-schema fail-closed behavior.
- Third positional Project_ID mapping for `apiArchiveExecutionRecord` (existing DEP-105 / TST-SEC-008).
- Canonical resource/action preflight for every Change Set operation before journal/business writes; conditionally applicable generic deletes remain denied.
- Trusted-Administrator-only System Readiness and Digest Trigger Status; trigger configuration cannot enable deferred PMO dispatch; scheduled handler is inert.
- Separate PMO Digest View and Export APIs with exact nine-source View and Export unions; export text is withheld from the read response.
- DEC-019 deferred PMO email dispatch, scheduled dispatch, snapshot and escalation capabilities remain blocked.
- Client Presentation metadata now checks the six-source View union and omits bearer values; generation/publication remains blocked.
- Section 36 weighted progress, Gantt Activity update and linked Progress Log synchronization use canonical target resources/actions.
- Automated GitHub Actions regression run 49942515680 passed 143/143 offline Node tests.

**Unresolved and still blocking security completion:** completed idempotency replay reauthorization and exact record-ownership policies; endpoint-by-endpoint semantic completion of nested request schemas; dynamic registry authorization and remaining report/CSV export and response-sensitivity controls. Do not report these as complete. The existing crosswalk and register statuses remain draft/open; no new audit/test/dependency IDs or guessed mappings were introduced.

No live services, grants, historical data, Script Properties, triggers, emails, TEST/DEVELOP or Production resources were accessed or modified. No new cost or paid service was introduced.

## 72. Identity-derived global Administrator hardening — 2026-12-20

A focused review found two role-label fallbacks in the active source: isPhase12AdminCtx_ accepted Role_Name='Administrator' even when trusted identity flags were false, and apiGetBootstrapData derived isAdmin/isGlobalViewer from ctx.role. Both have been corrected. isPhase12AdminCtx_ now requires ctx.isAdmin===true and ctx.isGlobalViewer===true; apiGetBootstrapData copies only those identity-derived flags; apiGetRoleAccessAdminData calls assertAdministrator_ before reading Role_Permissions or Users.

Added VM behavior regression using an authenticated-looking context with role='Administrator' but isAdmin=false/isGlobalViewer=false. The bootstrap response has no global scope, the role matrix API denies, and no Role_Permissions/Users read occurs. Exact-commit offline CI run 50578963054 passed 325/325.

This correction removes only role-label-based global authority. It does not resolve the separate privileged Project Director/Project Manager/APM role gates, PMO candidate resource/action mapping, system metadata, Client Presentation source Export, digest dispatch, archive/restore or report/export UI gaps. Those remain governed by PMS-SEC-003/DEP-100 and the approved canonical permission contract. No new PMO resource/action was added.
## 69. Progress and Weekly Reports CSV/print Export reauthorization — 2026-12-20

The prior `exportPhase8Csv()` and `printPhase8View()` handlers consumed browser-loaded View data without a server-side Export check. The action bar also ignored the `progressExport` and `weeklyExport` flags already returned by `apiGetProgressAndWeeklyReports()`.

Current source now hides both controls unless the active sub-tab's exact Export flag is true. Both handlers call `apiGetProgressAndWeeklyReportExportData(datasetKey, projectId)`, which validates only `progress` or `weekly_reports`, rechecks `Progress.export` or `Weekly_Reports.export` before source reads, filters to the selected Project, preserves Team Member own-record filtering and denies Team Member rows when the authenticated email is missing. It strips internal row indices and records `EXPORT_REPORT` audit evidence. The endpoint is included in the private RPC allowlist and has explicit V2 request/response schemas.

Offline regression: exact resource grant denial occurs before source reads or audit; positive fixtures verify Project isolation, Team Member ownership, missing-identity denial, and UI/server boundary parity. Exact-commit CI [50579164791](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50579164791) passed **330/330**.

This is a narrow correction only. Project Overview, WBS/Gantt, other report and clipboard export surfaces, PMO capability policy, role/page parity, and the remaining PMS-SEC-003 requirements are still open. No live data or environment was accessed.
## 70. Trusted Administrator database-transfer UI entry — 2026-12-20

The PMO Tools database import/export entry previously appeared to all users, even though backend transfer operations already checked trusted Administrator identity. `injectPhase13HeaderButtons_()` now renders the entry only when `APP_STATE.ctx.isAdmin === true`, and `openDatabaseTransferModal_()` denies before DOM access or modal creation for all other contexts.

An offline VM regression invokes the actual modal handler with a non-Administrator context and confirms zero DOM reads. Exact-commit CI [50579403710](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50579403710) passed **334/334**. This is UI parity only; the backend guard remains authoritative and no transfer/backup operation was run.
## 71. Project Register Create/Edit action visibility — 2026-12-20

Project Register row Edit was previously rendered for all non-archived records, and the Create form was visible regardless of the effective Projects action grants. The active UI now derives Create/Edit from `APP_STATE.ctx.permissions.Projects` (with identity-derived trusted Administrator authority as the existing global exception). Create users see the form; Edit-only users see it after selecting a row; users without Edit receive a disabled row action. The direct `startEditProject()` handler denies before DOM writes when Projects.edit is absent. Archived Edit and Archive/Restore remain disabled.

Exact-commit offline CI [50579754190](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50579754190) passed **336/336**. This is UI parity only; backend authorization remains authoritative and the Project lifecycle feature remains deferred pending separate canonical Archive/Restore grants.
## 72. Project Register page View authorization — 2026-12-20

`apiGetProjectRegisterData()` was the only direct backend caller of `assertPageAccess_()` and relied on the role-derived `Project_Register` page key. It now requires `assertPermission_('Projects', 'view', null)` before reading Project rows. The active index.html also derives `nav-register` visibility and `switchView('register')` authorization from effective `Projects.view`; other pageAccess keys remain role-derived.

Offline VM tests verify denial before Project-row reads without Projects.view, assigned-Project filtering with the grant, and active-UI navigation/switchView parity. Exact-commit CI [50580133583](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50580133583) passed **338/338**. This resolves only Project Register page access; the remaining page-to-resource mappings and full TST-SEC-001 acceptance remain open.
## 73. Manual PMO digest dispatch fail-closed boundary — 2026-12-20

`apiDispatchPmoDigestEmail()` now denies immediately under DEC-019 before permission checks, MailApp/GmailApp access, lock acquisition, Script Properties, source-table reads or audit writes. This prevents a Projects.view-only caller from sending arbitrary client-supplied content while no approved dispatch action or source Export manifest exists.

Offline VM behavior regression confirms zero permission, mail, lock, property, source-read and audit calls. Exact-commit CI [50580049093](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50580049093) passed **338/338**. Dispatch remains unavailable pending a binding capability decision, server-generated source manifest, exact source Export preflight, recipient validation and durable idempotency.
## 74. Client Presentation bearer-token interim controls — 2026-12-20

The current source now defers new Client Presentation generation/publication before permission, source, AI, Drive, Spreadsheet or audit access. The management scope reader requires the six relevant source View grants and returns only non-sensitive deck metadata; it omits Share_Token and shareUrl. The public token reader still serves an exact unique PUBLISHED token only when its owning Project resolves to exactly one non-archived Project row; missing, duplicate and archived Project identities fail closed. Its slide projection continues to omit rawMetrics and speaker notes.

Offline VM behavior tests cover generation denial before side effects, metadata bearer-field absence/source View checks, public token success for an active Project, and denial for archived/missing/duplicate Project identities. Exact-commit CI [50580828256](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50580828256) passed **340/340**. No token was generated, read from a live sheet, rotated, revoked or published.

PMS-SEC-008 / DEP-072 / XWP-023 remain OPEN/DEFERRED under DEC-019 because no in-app archive/revoke/rotate/expiry workflow exists for already-published tokens. Do not implement token lifecycle or publication capability without a separate binding decision. The active-spreadsheet versus configured-master database mismatch remains separately tracked under PMS-SCH-031 / DEP-071.
## 75. First Administrator bootstrap has no approved editor invocation path — 2026-12-20

The public `initializeFirstAdministrator()` and `initializeConfiguredTestAdministrator()` wrappers are fail-closed stubs. The private underscore-suffixed helpers are not exposed through `google.script.run` and are not directly selectable in the Apps Script editor Run selector. No supported editor-only invocation mechanism currently calls them. The prior comment instructing users to run the underscore helper directly from the editor was inaccurate and has been removed; public denial messages now state bootstrap remains disabled pending WP-05 authorization design.

Offline source regression verifies the public stubs remain fail-closed and no unsupported direct-editor invocation claim remains. Exact-commit CI [50581339659](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50581339659) passed **340/340**. No bootstrap helper, Script Property, spreadsheet, permission row or environment was accessed.