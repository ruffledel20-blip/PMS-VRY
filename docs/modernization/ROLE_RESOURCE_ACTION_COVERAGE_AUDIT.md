# Role / Resource / Action Coverage Contract — Source Audit

**Date:** 2026-12-14  
**Branch:** `modernization/control-baseline`  
**Status:** CURRENT SOURCE RECONCILED; TARGET REGISTRY AND ROLE GRANTS NOT APPROVED  
**Related controls:** DEC-008, DEC-009, DEC-013; `ROLE_PERMISSION_CONTRACT_AUDIT.md`; `ROLE_PERMISSION_PREFLIGHT_SPEC.md`; `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md`; DEP-073, DEP-100, DEP-101, DEP-102

## 1. Purpose and decision boundary

This artifact reconciles the seven source-defined roles against the current resource registry and action vocabulary. It distinguishes:
- **Source ceiling**: what the current hard-coded `getRolePermissionCeiling_()` returns.
- **Resource/action applicability**: whether the current source exposes a permission concept for the resource/action.
- **Target grant**: a future, explicitly reviewed role/resource/action value.

The source ceiling is evidence of current behavior only. It is **not** an approved target grant matrix. No role mapping, resource addition, action addition, permission schema extension, or migration is approved by this audit.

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
- `archive` and `restore` are mandatory separate lifecycle actions for `Projects` and `WBS_Structure` under DEC-013; they are not aliases for `edit`.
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
