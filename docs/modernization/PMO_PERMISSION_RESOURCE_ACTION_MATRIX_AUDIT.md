# PMO Permission Resource and Action Matrix Audit

**Date:** 2026-12-14  
**Branch:** `modernization/control-baseline`  
**Status:** SOURCE-VERIFIED CURRENT STATE; TARGET MAPPING PROPOSED, NOT APPROVED  
**Related decisions/findings:** DEC-008, DEC-009, DEC-013; PMS-SEC-003, PMS-SEC-008, PMS-SEC-012; DEP-084, DEP-100

## 1. Purpose and boundary

This audit classifies PMO, digest, escalation, snapshot, cross-module, readiness and Client Presentation endpoints that currently rely on a hard-coded privileged-role guard plus broad `Projects.view` or `Projects.edit`.

The current `SYSTEM_MODULES` list contains 27 resource keys. It does not contain dedicated keys for PMO Alerts, PMO Digest, Escalations, PMO Snapshots, Cross-Module Work, System Readiness or Client Presentations. This causes unrelated capabilities to share the Projects permission and a fixed role allowlist.

This document proposes a more explicit resource/action contract. It does not amend DEC-008/009/013, approve role grants, modify source code, or authorize TEST/production changes.

## 2. Current source behavior

| Endpoint | Current role / permission gate | Current behavior and issue |
|---|---|---|
| `apiGetAlertThresholdsData` | `assertPrivilegedManagementRole_` + `Projects.view` | PMO alert read uses broad Project View plus fixed role allowlist. |
| `apiGetScheduleRiskData` | Same | Schedule-risk read uses broad Project View plus fixed role allowlist. |
| `apiBuildUnifiedPmoDigest` | Same | Digest composition uses Project View and composes other PMO/source data. |
| `apiDispatchPmoDigestEmail` | Same | Sends email but checks Project View, not a send/dispatch permission. |
| `apiGetDigestTriggerStatus` | Same | Returns status/history; configuration details are redacted for non-Administrator context. |
| `apiSaveDigestTriggerConfig` | `Projects.view` + `isPhase17Admin_` | Script Property and time-driven trigger configuration is restricted to Administrator context; preserve as a trusted-Administrator system safeguard, not an ordinary project role grant. |
| `apiGetEscalationsData` | Privileged-role guard + `Projects.view` | Escalation read and candidate construction use broad Project View. |
| `apiUpsertEscalationItem` | Privileged-role guard + `Projects.edit` | Escalation create/update shares broad Project Edit; operation-specific create/edit should be distinguished. |
| `apiGetSnapshotsAndTemplatesData` | Privileged-role guard + `Projects.view` | Snapshot/template read uses broad Project View. |
| `apiCapturePmoSnapshot` | Privileged-role guard + `Projects.edit` | Snapshot capture is a state-creating operation but uses broad Project Edit. |
| `apiGetCrossModuleWorkData` | Privileged-role guard + `Projects.view` plus source-module View checks | Cross-module aggregate read uses broad Project View plus useful source-module checks; retain the latter. |
| `apiGetSystemReadinessStatus` | Privileged-role guard + `Projects.view` | Returns connected spreadsheet and sheet/readiness metadata; classify as system-level information, not ordinary Project data. |
| `apiGetPresentationScopeOptions` | Privileged-role guard + `Projects.view` | Returns deck metadata **and** bearer `Share_Token` / share URL. This is a credential-disclosure gap (PMS-SEC-012 / DEP-084). |
| `apiGenerateClientPresentation` | Privileged-role guard + `Projects.edit` | Generates/publishes a client deck using broad Project Edit. Preserve the zero-cost deterministic builder; billable Gemini path remains disabled. |

The digest trigger configuration endpoint is not in the `assertPrivilegedManagementRole_` call list. It independently checks `isPhase17Admin_(ctx)`; the current authentication context only authenticates an Administrator account when its identity is on the trusted Administrator allowlist. Preserve and verify that trusted-identity invariant.

## 3. Recommended target resource/action mapping

The following is the recommended design direction for DEC-008/009 reconciliation. The resource keys are proposed additions to the canonical module/resource registry; they are not current source keys.

| Proposed resource key | Endpoint / capability | Proposed action | Additional mandatory checks |
|---|---|---|---|
| `PMO_Alerts` | Alert-threshold and schedule-risk reads | `view` | Project assignment; View grants for every source module actually read; consistent active/archived Project scope. |
| `PMO_Digest` | Build/read digest and digest history/status | `view` | Project assignment and source-module View grants; redact recipients and configuration for non-trusted Administrators. |
| `PMO_Digest` | Manual email dispatch | `dispatch` (the one proposed additional common action verb) | Explicit grant, Project scope, recipient validation, durable duplicate-send protection and audit. `Projects.view` alone must not authorize sending. |
| `PMO_Digest_Trigger` | Configure/enable/disable scheduled triggers | Trusted-Administrator-only system operation | Keep outside ordinary project role grants; preserve trigger identity validation, Script Property/trigger rollback and audit. |
| `PMO_Escalations` | Read escalation records/candidates | `view` | Project assignment and source-module View grants where candidate data is derived. |
| `PMO_Escalations` | Create or update escalation | `create` / `edit` according to whether the record exists | Project assignment, same-Project source references, lifecycle/status validation and audit. |
| `PMO_Snapshots` | Read snapshots and templates | `view` | Project scope; keep PORTFOLIO snapshot visibility restricted to trusted global authority. |
| `PMO_Snapshots` | Capture immutable PMO snapshot | `create` | Project scope, immutable contributor-set provenance, idempotency/duplicate protection and audit. |
| `PMO_Cross_Module_Work` | Cross-module work aggregation | `view` | Keep every source-module View check and Project assignment; a PMO grant must not bypass source permissions. |
| `System_Readiness` | System readiness / connected spreadsheet diagnostics | Trusted-Administrator-only by default; optionally a redacted `view` capability after data-classification review | Do not expose spreadsheet identifiers, binding details or system internals to ordinary project roles by default. |
| `Client_Presentations` | Non-sensitive deck metadata and scope options | `view` | Project assignment; never return bearer tokens or share URLs from ordinary View. |
| `Client_Presentations` | Generate/publish a new deck | `create` | Project assignment; source-module View checks; deterministic zero-cost builder only. |
| `Client_Presentation_Tokens` | Retrieve a bearer link | `view` on the separate token resource | Never expose token fields through ordinary Client_Presentations.view; keep Project assignment and actor audit. |
| `Client_Presentation_Tokens` | Rotate or revoke a bearer link | `edit` to rotate; `archive` to revoke/disable | Audit each token lifecycle event; invalidate old tokens on rotation/revocation; public lookup must reject revoked tokens. |

### Design rules

1. A PMO resource grant does not replace the source-module View checks needed to read underlying data.
2. Project assignment, Project ownership and active/archived Project constraints remain independent of module/action grants.
3. Side effects such as email dispatch, snapshot capture, trigger configuration, deck publication and bearer-token management must not be authorized by a broad read permission.
4. Trigger configuration and global system diagnostics remain trusted-Administrator safeguards unless a separate redacted, project-scoped use case is justified.
5. The fixed `assertPrivilegedManagementRole_` allowlist must not remain an invisible second role ceiling for ordinary business actions. Retain only independently justified system safeguards.
6. Page visibility should derive from the same effective View/resource contract, not a separate role-name map. Hiding a page is not backend authorization.
7. Missing resource/action rows, duplicate normalized identities and unknown keys must fail closed; never choose an effective permission row by iteration order.
8. Keep DEC-013 Archive/Restore actions separate from Edit and preserve the proposed role mapping as unapproved pending review.

## 4. Required follow-up

- Add approved resource keys and actions to the canonical resource registry only after the target matrix is reviewed.
- Reconcile each endpoint's request schema, backend permission guard, source-module reads, project scope, UI button/page and audit event.
- Separate the bearer-token reader response from ordinary Client Presentation metadata.
- Keep digest dispatch protected by a dedicated action and durable idempotency; scheduled trigger configuration remains trusted-Administrator-only.
- Add tests for cross-module source permission denial, project assignment denial, duplicate/unknown resource identity, side-effect authorization, trigger guard, bearer-token redaction and lifecycle action parity.
- Update `SYSTEM_MODULES`, `PERMISSION_ACTIONS_`, Role_Permissions schema/manifest/dictionary, seed/resolver, both UI templates and acceptance tests together. Do not make partial runtime changes.

## 5. Status

The current-state endpoint gates above are source-verified. The proposed target mapping is a technical recommendation only. Role grants and resource/action names remain pending design review. No source code, manifest, permission row, Script Property, trigger, spreadsheet, TEST data or production resource was changed by this audit.

## 6. UI consumer parity confirmation — 2026-12-14

A source-to-template pass was completed against the same `modernization/control-baseline` revision. The following UI consumers were found in **both** `index.html` and `Presentation.html`:

| Capability | Backend endpoint(s) | UI consumer behavior |
|---|---|---|
| PMO Alerts | `apiGetAlertThresholdsData` | Alerts modal loads selected-Project/portfolio data. |
| Schedule Risk | `apiGetScheduleRiskData` | Schedule-risk modal loads the scan. |
| Digest build and dispatch | `apiBuildUnifiedPmoDigest`, `apiDispatchPmoDigestEmail` | Digest modal builds a payload and exposes a manual email dispatch action. |
| Digest schedule/status | `apiGetDigestTriggerStatus`, `apiSaveDigestTriggerConfig` | Schedule modal reads trigger status/history and submits trigger configuration. |
| Escalations | `apiGetEscalationsData`, `apiUpsertEscalationItem` | Escalation modal reads records and submits create/update/resolve operations. |
| PMO snapshots/templates | `apiGetSnapshotsAndTemplatesData`, `apiCapturePmoSnapshot` | Snapshot modal reads history/templates and exposes a capture operation. |
| Cross-Module Work | `apiGetCrossModuleWorkData` | Cross-work modal loads the aggregate. |
| System Readiness | `apiGetSystemReadinessStatus` | Readiness modal invokes system diagnostics. |
| Client Presentations | `apiGetPresentationScopeOptions`, `apiGenerateClientPresentation` | Client-deck modal reads scope/history and submits generation/publication. |

**Source evidence:** `Code.gs` SHA `0531ce3706fa77fa894a5bec81caea1532874b84`; `index.html` SHA `99db8255043f6a05628e4c6732a2efb227a7a30f`; `Presentation.html` SHA `532129a64ec145e9335c2243fecc9a6356a529ba`. The UI call-site line ranges were inspected in the fetched source during this pass. Both templates contain matching endpoint call paths for the listed PMO workflows.

### Permission contract implications

1. The same PMO action matrix must cover both templates; a single-template implementation would leave a permission-parity defect.
2. Read-only consumers must use their dedicated resource View grant **and** retain Project/source-module checks.
3. Manual email dispatch is a side effect and must use the proposed dedicated `PMO_Digest.dispatch` action; `Projects.view` is insufficient.
4. Digest trigger configuration remains a trusted-Administrator system operation, not an ordinary project grant.
5. Escalation upsert must resolve `create` versus `edit` from whether the target record exists; resolve/status transitions remain governed by the explicit workflow transition rules.
6. Snapshot capture is a state-creating operation and must use `PMO_Snapshots.create`, with scope/provenance/idempotency safeguards.
7. Client deck generation is `Client_Presentations.create`; token disclosure/rotation/revocation must not be bundled into ordinary deck metadata View.
8. System Readiness remains trusted-Administrator-only by default until a redacted project-scoped use case is justified.

This pass confirms UI call-site parity only. It does **not** establish that the current UI hides controls by effective permissions; existing hard-coded page access and backend role gates remain subject to DEP-100 and the wider DEC-008/009 reconciliation. The proposed resource keys and grants remain unapproved. No source code, schema, permissions, Script Properties, triggers or spreadsheet data were changed.


## 7. Clipboard report outputs — source Export boundary and system metadata separation — 2026-12-15

A further active-index trace identified five record-bearing clipboard outputs: Executive Report Text, Alerts Digest, Schedule Risk Digest, Unified PMO Digest and Snapshot report templates. Their current producers are the Projects/View-gated Executive Dashboard, Alert Threshold, Schedule Risk, Unified Digest and Snapshot readers. The readers preserve useful source-specific View checks, but the client copy actions do not perform a separate Export authorization check.

Target disposition:
- Treat clipboard-ready report text as report export, not as a free consequence of View.
- Require the union of exact canonical source Export grants for the data actually represented. Executive report sources include Projects, Team_Workload, Financial_Monitoring, Procurement_Logistics, Progress and Weekly_Reports. Alert digest sources include Projects, Team_Workload, Financial_Monitoring and Procurement_Logistics. Schedule Risk sources include Projects, Milestones, Deliverables and Permits. Unified Digest requires the union of its component report source grants.
- Snapshot templates use Executive, Alert, Schedule Risk and Escalation metrics. Keep Escalation and Snapshot resource/action candidates unapproved; do not create PMO_Digest/PMO_Snapshots permission keys or derive Export from Projects.view. Resolve the Escalation source through this existing PMO matrix and the formal DEC-008/009 decision process.
- Preflight all required source grants before returning clipboard-ready composite text. Preserve Project scope, source completeness, redaction and audit evidence.

The Cutover Checklist copies connected-spreadsheet and system-readiness metadata, not an ordinary feature dataset; retain the separate trusted system-metadata authorization classification. Copy Presentation Link copies only a URL and remains under the separate Client Presentation token contract. These do not create new feature Export actions.

This evidence refines the existing source/action and UI matrix only. The proposed PMO resources/actions remain unapproved; no code, permission schema, Script Property, trigger, spreadsheet, TEST or Production resource was changed.


## 8. PMO capability disposition against DEC-014's fixed 28-resource namespace — 2026-12-15

The source review distinguishes derived views from separately persisted or system-sensitive capabilities. The 28-resource base remains binding and unchanged; every PMO label below remains a proposal only.

| Capability | Source-verified behavior | Disposition against the fixed registry |
|---|---|---|
| PMO Alerts | Derived from Projects plus Team_Workload, Financial_Monitoring, Procurement_Logistics, Milestones, Deliverables and Permits source readers. | Use source View and Project-scope checks; do not add PMO_Alerts unless a separate confidentiality boundary is approved. |
| Unified PMO Digest | Composes Executive, Alert and Schedule Risk readers; copied/email output is report Export. | Use source View for read and exact union of source Export grants for copy/email. No PMO_Digest key or dispatch action is approved. |
| Cross-Module Work | Derived from Projects plus View-gated Milestones, Deliverables and Permits. | Use source View grants; no independent key absent separate boundary evidence. |
| Escalations | Separate persisted ledger; current endpoints reuse Projects View/Edit and privileged-role guard. | PMO_Escalations remains unapproved; do not silently map to Projects or add a resource key. Formal owner/resource/action decision required before implementation. |
| Snapshots | Separate immutable snapshot ledger; capture/read currently reuse Projects View/Edit and privileged-role guard. | PMO_Snapshots remains unapproved; resolve ownership/scope/lifecycle and preserve contributor provenance before implementation. |
| Digest trigger | isPhase17Admin_ relies on ctx.isGlobalViewer or Administrator identity; Security.gs binds global viewer to trusted Administrator authentication. | Preserve as trusted-Administrator-only system operation; no project grant or new feature key. |
| System Readiness | Current endpoint uses privileged-role allowlist plus Projects View and exposes spreadsheet identifiers, tab and trigger metadata. | Tighten target to trusted Administrator; no ordinary project resource grant. |
| Client Presentations | Generator uses Projects Edit and reads Project, Module/WBS, Activity, Permit, Milestone, Deliverable, Risk and Issue sources; publishes an externally accessible deck. | Require source Export for every selected section plus a separately approved publish capability. Client_Presentations remains unapproved and outside the 28-resource base. |
| Client Presentation Tokens | Scope reader currently returns Share_Token/shareUrl with ordinary Projects View. | Separate bearer-token retrieval/rotation/revocation from deck metadata; Client_Presentation_Tokens remains unapproved and outside the 28-resource base. |

Additional target controls:
1. The digest email endpoint currently accepts client-supplied body text and uses Projects View plus a privileged-role guard. Target must bind dispatch to an authorized server-generated source manifest, require all source Export grants and an explicitly approved dispatch capability, validate recipients and preserve durable idempotency. The proposed dispatch action is not approved by DEC-009.
2. The digest trigger helper is a trusted-Administrator safeguard; the System Readiness endpoint is not yet equivalent and must not be described as trusted-Administrator-only in current source.
3. Public presentation generation must not be authorized by Projects Edit alone; selected source datasets require exact canonical Export checks before publication.
4. Derived PMO reads must retain their existing per-source View gates and Project scope. A PMO label does not override or replace source permissions.

No PMO resource key, action verb, role grant or registry expansion is approved by this audit. Any expansion beyond DEC-014's 28-resource base requires a formal decision. This section updates source classification only; no code, schema, permissions, triggers, token, spreadsheet, TEST or Production resource was changed.


## 9. Exact PMO clipboard and Client Presentation source authorization — 2026-12-15

The source review in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 56 refines the earlier PMO source matrix with exact clipboard and presentation scopes.

### Clipboard report outputs
- Executive Report Text requires the Export union for Projects, Team_Workload, Financial_Monitoring, Procurement_Logistics, Progress and Weekly_Reports.
- Alerts Digest requires Projects, Team_Workload, Financial_Monitoring and Procurement_Logistics Export.
- Schedule Risk Digest requires Projects, Milestones, Deliverables and Permits Export.
- Unified PMO Digest composes those readers and requires the atomic union of Projects, Team_Workload, Financial_Monitoring, Procurement_Logistics, Progress, Weekly_Reports, Milestones, Deliverables and Permits Export. The current unified digest does not include the persisted Escalations ledger.
- Snapshot templates include an open-escalation metric sourced through the Escalations reader; Escalations and PMO_Snapshots remain unapproved, so do not expose this copy path until their scope is decided.
- Cutover Checklist copies system-readiness metadata and must be trusted-Administrator-only.

Every clipboard output is a report export. The current client copy functions have no separate Export preflight. Target must authorize the exact source union on the server before returning the text; UI button visibility is not sufficient.

### Client Presentations
- Required Export sources depend on the selected focus scope; see section 56.C in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md.
- The current generator checks Projects.edit and a privileged-role allowlist, reads multiple source arrays before scope filtering, and publishes a bearer-token deck without per-source Export preflight.
- Client_Presentations publication and Client_Presentation_Tokens remain unapproved and outside DEC-014's fixed 28-resource base. No resource/action is added by this audit.
- Scope-option reader currently returns Share_Token/shareUrl under Projects.view. Separate ordinary deck metadata from bearer-token issuance/retrieval/rotation/revocation.
- Public token reader returns presentation-ready slides only; preserve rawMetrics and presenter-note exclusion.
- Deterministic local slide generation is the permitted zero-cost path. The external Gemini call is gated by two Script Properties including PMS_ALLOW_BILLABLE_GEMINI_USAGE; DEC-007 prohibits billable usage. Runtime property values were not inspected.

### System boundaries and traceability
- System Readiness currently uses privileged-role plus Projects.view but exposes spreadsheet and trigger metadata; target is trusted Administrator only.
- PMO Escalations/Snapshots and digest dispatch remain blocked pending formal capability decisions; no Projects.view/edit substitution is allowed.
- Audit_Logs has a trusted-Administrator-only composite reader in apiGetExecutiveDashboardData; no standard CSV Export route exists. Non-Administrator View/Export remains unsupported pending audience approval.
- Reuses PMS-SEC-003 / PMS-SEC-010 / PMS-REP-001 / PMS-REP-006 / PMS-REP-007, DEP-075 / DEP-078 / DEP-079, XWP-028 / XWP-029 and TST-REP-005 / TST-REP-006. No new IDs or permission namespace expansion.


## 10. DEC-014 PMO endpoint authorization disposition — 2026-12-16

A source-evidence reconciliation has been materialized in `PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv`. This is a technical disposition proposal for user review; it does not add resources/actions to DEC-014, approve grants, or change the 28×9 matrix's proposal status.

### Derived capabilities mapped to existing canonical source grants
- PMO Alerts: require Project-scoped View on Projects, Team_Workload, Financial_Monitoring, Procurement_Logistics, Milestones, Deliverables and Permits as actually read. No PMO_Alerts resource.
- Schedule Risk: require Project-scoped View on Projects, Milestones, Deliverables and Permits. No separate PMO schedule-risk resource.
- Unified PMO Digest read: require the union of its source View grants across Projects, Team_Workload, Financial_Monitoring, Procurement_Logistics, Progress, Weekly_Reports, Milestones, Deliverables and Permits. No PMO_Digest resource.
- Unified PMO Digest clipboard/report output: require the exact same nine-source Export union, preflighted atomically on the server before returning any composite text. View never implies Export.
- Cross-Module Work: require Projects, Milestones, Deliverables and Permits View grants and retain all source-module checks. No PMO_Cross_Module_Work resource.
- Client Presentation scope metadata, if exposed independently of publication: require source View for Projects, Modules, Permits, Milestones, Deliverables and Risks; return stable IDs/options only and never include bearer tokens or share URLs.

### Deferred or blocked capabilities
- Manual digest email dispatch is blocked. `dispatch` is outside DEC-014's nine-action vocabulary; source Export grants alone do not authorize sending email. Do not add a PMO_Digest resource or dispatch action by implication. A future proposal must define server-generated source manifest, recipients, durable idempotency and mandatory audit outcome.
- Digest trigger configuration is trusted-Administrator-only, outside assignment grants; preserve Script Property/trigger identity and rollback safeguards.
- Escalations and PMO Snapshots remain blocked/deferred. They are separate persisted ledgers and cannot be silently mapped to Projects.view/edit. Their ownership, scope, lifecycle, transitions, provenance and audit contracts need a separate decision.
- System Readiness and Cutover Checklist remain trusted-Administrator-only. Do not expose spreadsheet IDs, bindings, tab checks or trigger metadata through ordinary Project grants.
- Client Presentation publication/generation remains deferred because the publication resource/action is outside DEC-014. Selected-source Export preflight is necessary but not sufficient. If later approved, apply the exact focus-scope source Export map in section 56.C before reading/publishing.
- Client Presentation bearer-token issuance/retrieval/rotation/revocation remains a separate deferred capability. Never return Share_Token/shareUrl in ordinary metadata; preserve unique-token, PUBLISHED-state and public-output redaction checks.
- Audit history reading remains trusted-Administrator-only; no ordinary Audit_Logs.export route is approved.

### Contract integrity and approval boundary
- All proposed derived reads preserve Project assignment/scope and every source-module View check; composite report exports require the complete exact source Export union.
- No PMO resource key or `dispatch` action is added to the canonical 28-resource × nine-action matrix.
- The matrix remains 252 evidence-backed proposal cells and remains `EVIDENCE_BACKED_PROPOSAL_NOT_SEPARATELY_APPROVED`; no grant is created or inferred.
- The disposition CSV contains 14 capability rows. Every row is `RECOMMENDATION_PENDING_USER_APPROVAL`. This proposal must be reviewed before it is promoted into a binding authorization contract.
- No endpoint, email, publication, trigger, token, grant, runtime code, TEST/DEVELOP/Production resource or acceptance test was executed or changed.


## 11. DEC-019 — complete target authorization contract approved — 2026-12-16

The user approved the full 28-resource × 9-action applicability matrix and the 14-row PMO endpoint disposition. DEC-019 records them as the binding target authorization design. The CSV registers carry the binding status on every row. This does not authorize grants, source permission edits, runtime changes, integration tests, environment access, migration or deployment.

The exact source-module View and Export unions, Project scoping, trusted-Administrator-only system boundaries, dispatch block, deferred persisted PMO capabilities and presentation bearer-token redaction are now binding as specified in `PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv`. No PMO resource key or dispatch action is added to DEC-014.
