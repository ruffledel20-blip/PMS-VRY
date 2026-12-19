# WP-02 Security and Permissions — Baseline Assessment

**Date:** 2026-12-19  
**Branch:** `modernization/control-baseline`  
**Package:** WP-02 — Security and permissions  
**Status:** BASELINE REVIEW — active; no security finding or acceptance scenario is closed  
**Predecessor:** WP-01 — COMPLETE / DESIGN CLOSED under DEC-029  
**Sequence:** WP-02 → WP-03 → WP-04 → WP-05 → WP-06 → WP-07 → WP-08 → WP-09

## 1. Purpose and boundaries

This document establishes WP-02's starting point by reusing the existing security, identity, permission, endpoint and RPC audits. It does not repeat every endpoint inventory or treat old source snapshots as current without revalidation.

WP-02 must align authentication, trusted Administrator authority, Project Assignment identity, configurable grants, page visibility, backend action checks, API ingress/response contracts, idempotent replay, composite readers/exports and system-only capabilities. It must preserve the simple PPCS scope and existing binding decisions.

WP-02 does not authorize grant creation, physical schema changes, permission migration, live spreadsheet access, TEST provisioning/mutation, Production access or deployment. WP-04 owns source-to-target migration/preflight; WP-08 owns offline regression/readiness; WP-09 owns separately authorized live TEST verification.

## 2. Binding decision baseline

The following decisions govern WP-02 and must not be reopened absent contradictory evidence or a material new constraint:

- **DEC-008:** only the trusted Administrator has Global Role/authority; ordinary users remain Project-scoped.
- **DEC-009:** Administrator-configurable resource/action permissions; no immutable role ceilings. Genuine system safeguards remain independent.
- **DEC-013:** Archive and Restore are distinct actions, separate from ordinary Edit, for each canonical hierarchy entity.
- **DEC-014:** canonical target permission resource namespace; no legacy hierarchy resource key, obsolete domain alias, fallback or dual-write.
- **DEC-016/017:** assignment-scoped grant design and storage contract, including `Assignment_ID + Resource_Key + Action_Key`, strict Boolean `Is_Allowed`, versioning and append-only grant events.
- **DEC-019:** binding 28-resource × nine-action applicability matrix and 14-row PMO endpoint disposition. Applicability is not an entitlement and does not create grants.
- **DEC-026/027:** reuse existing product/source, avoid unnecessary feature expansion and preserve zero additional operating cost.
- **DEC-028:** sequential package order; WP-09 live TEST acceptance remains last.
- **DEC-029:** WP-01 logical architecture is frozen; WP-02 must apply the canonical hierarchy/Project-scope boundaries and may not silently redefine them.

## 3. Existing authoritative evidence reused

Do not restart these audits without a specific current-source gap:

- `CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md`
- `ROLE_PERMISSION_CONTRACT_AUDIT.md`
- `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md`
- `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md`
- `USER_IDENTITY_AND_PERMISSION_AUDIT.md`
- `PERMISSION_GRANT_MIGRATION_CONTRACT.md`
- `ROLE_PERMISSION_PREFLIGHT_SPEC.md`
- `RPC_SECURITY_OFFLINE_CORRECTION_SCOPE.md`
- `PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv`
- `RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv`
- `WP01_WP02_TARGETED_IMPACT_REVIEW.md`

The audit corpus already includes the target resource/action applicability matrix, Assignment-scoped grant contract, Administrator API/UI recommendations, assignment lifecycle rules, migration preflight, endpoint/resource crosswalk, replay policies and multiple offline implementation tranches.

## 4. Current source fingerprint and revalidation warning

The current branch source blobs fetched for this baseline are:

| Source | Current blob SHA |
|---|---|
| `Security.gs` | `c7d3e89ed9782665f5fca8e5576f1580fb1cd3d2` |
| `Code.gs` | `91f9b448be227ec486423bbb7ea995a12f546b3d` |
| `index.html` | `96df6454141fe1b1216f083a38a852e5d0d20973` |

The large `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` records earlier source fingerprints, including Security.gs `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`, Code.gs `0531ce3706fa77fa894a5bec81caea1532874b84` and index.html `99db8255043f6a05628e4c6732a2efb227a7a30f`. These do not match the current branch blobs. Therefore the historical audit remains valuable design/evidence input, but every WP-02 finding must be revalidated against the current source before implementation or closure.

### 4.1 Current-source facts rechecked in this baseline

- `SYSTEM_MODULES` currently contains 27 resource keys; `PERMISSION_ACTIONS_` contains seven actions. The binding target is 28 resources × nine actions. The target matrix is not yet the current runtime schema.
- `getEffectiveRolePermissions_` resolves by normalized Role_Name + Module_Name and applies `getRolePermissionCeiling_`; current source still uses role-based permission rows and fixed role ceilings. This conflicts with DEC-009 and the Assignment-scoped target grant design.
- `getRolePageAccess_` returns a role-derived page map. `buildAuthenticatedUserContext_` returns this separately from effective resource permissions, and `index.html` consumes `ctx.pageAccess`. `assertPageAccess_` checks the role-derived page map and then Project assignment where a Project_ID is supplied. Page View parity remains open.
- `assertPermission_` resolves role-based permissions and independently enforces Project assignment. It still contains legacy Procurement/Financial alias translation. The target contract requires canonical resource keys and no legacy alias fallback.
- Current API entry paths call `validateApiV2Request_`: `apiDispatchV2`, `apiDispatch` and installed direct endpoint wrappers. The current request schema declares Boolean types for `apiArchiveProject`, `apiSetWbsRecordArchived` and `apiArchiveExecutionRecord`. This is evidence of source correction for the previously identified ingress/Boolean gaps, not closure without regression evidence.
- Completed idempotent replay now calls `authorizeCompletedIdempotencyReplay_`, refreshes authorization-table caches, checks the current authenticated actor and requires an approved endpoint-specific replay policy. Endpoints without an approved policy fail closed. This is a partial implementation boundary, not proof that all 60 idempotent endpoints have complete replay/ownership policies.
- Current Project assignment helpers require exact User_ID matching, Assignment_Status exactly Active, Is_Active explicitly true, unique Assignment_ID, unique active Project assignment and matching nonblank User_Email. This is stricter than some earlier audit descriptions. Revalidate all assignment consumers and tests; do not close PMS-SEC-005 or related scenarios solely from this helper review.
- Trusted Administrator resolution remains identity-derived from the trusted email allowlist; a Users.Role_Name value alone is not sufficient for global authority.

These observations are a bounded static recheck of high-risk current-source paths, not a complete WP-02 source audit or runtime test.

## 5. Register baseline

The authoritative registers were re-read and filtered by WP-02 assignment/participation:

| Register | WP-02 records | Current status |
|---|---:|---|
| Master Audit | 30 finding assignments | 25 OPEN; 1 DESIGN_REQUIRED; 4 blank/unresolved |
| Test and Acceptance | 25 scenario assignments | All 25 NOT_STARTED |
| Cross-Work-Package Dependencies | 23 records involving WP-02 | All 23 OPEN |

### 5.1 Master Audit findings

PMS-SEC-001, PMS-SEC-002, PMS-SEC-003, PMS-SEC-004, PMS-SEC-005, PMS-SEC-007, PMS-SEC-008, PMS-SEC-009, PMS-SEC-010, PMS-SEC-011, PMS-SEC-012, PMS-API-002, PMS-API-004, PMS-API-006, PMS-SEC-013, PMS-SEC-014, PMS-SEC-015, PMS-SEC-016, PMS-API-008, PMS-SEC-017, PMS-SEC-018, PMS-SEC-019, PMS-SEC-020, PMS-SEC-021, PMS-SEC-022, PMS-SEC-023, PMS-SEC-024, PMS-SEC-025, PMS-SEC-026 and PMS-AUD-003.

The four blank status values are PMS-SEC-008, PMS-SEC-010, PMS-API-004 and PMS-SEC-013. PMS-SEC-007 is DESIGN_REQUIRED. No status has been inferred or repaired.

### 5.2 Acceptance scenarios

TST-SEC-001, TST-SEC-002, TST-REF-007, TST-REF-008, TST-REF-011, TST-GOV-002, TST-SEC-003, TST-SEC-004, TST-SEC-005, TST-SEC-006, TST-SEC-007, TST-API-001, TST-API-003, TST-API-004, TST-SEC-008, TST-SEC-009, TST-SEC-010, TST-REF-014, TST-SEC-011, TST-SEC-012, TST-REF-015, TST-SEC-013, TST-SEC-014, TST-SEC-015 and TST-SEC-016.

### 5.3 Cross-package dependencies

XWP-001, XWP-004, XWP-005, XWP-007, XWP-008, XWP-012, XWP-013, XWP-015, XWP-023, XWP-024, XWP-025, XWP-033, XWP-035, XWP-036, XWP-038, XWP-039, XWP-049, XWP-051, XWP-052, XWP-061, XWP-062, XWP-063 and XWP-064.

XWP-015 retains originating package `UNRESOLVED`; WP-02 must not infer its origin. XWP-007 retains its combined origin `WP-01|WP-03`. All 23 statuses remain OPEN.

## 6. Main WP-02 design/implementation gaps

1. **Role-based grants versus Assignment-scoped grants:** current Role_Permissions rows and role ceilings are not the binding target. Implement only after the canonical manifest/dictionary and grant contract are ready under WP-03/WP-05.
2. **Resource/action parity:** current 27-resource/seven-action source vocabulary differs from the binding 28-resource/nine-action target. Archive/Restore must remain separate actions; no alias or broad role fan-out.
3. **Page View parity:** role-derived page visibility is separate from configured resource View. Target page visibility must map to canonical resource View while backend endpoint checks and Project scope remain mandatory.
4. **Project Assignment integrity:** revalidate all identity, lifecycle, duplicate, email-pair, reactivation and historical-assignment consumers against the strict current helper and binding target predicate.
5. **Endpoint/action completeness:** verify every endpoint, UI action, helper, composite reader, export and Change Set operation against the exact resource/action matrix; preserve multiple-resource authorization where one response contains data from several resources.
6. **API contract:** complete endpoint-specific nested request and response validation; preserve common validation across direct wrappers and both dispatchers.
7. **Idempotent replay:** establish policy coverage for every eligible endpoint, current authorization and response-disclosure revalidation, exact Project scope, actor consistency and fail-closed behavior for unapproved endpoints.
8. **System and PMO boundaries:** preserve trusted-Administrator-only operations, deferred dispatch/snapshot/escalation capabilities and Client Presentation bearer-token redaction/revocation rules.
9. **Approval and derived writes:** preserve segregation of duties, stage-specific Approve gates and constrained derived-progress write allowlists.
10. **Migration boundary:** no role-based fan-out, email-only guess, automatic grant default or inferred Assignment_ID. Row-level mapping requires exact read-only snapshots and remains WP-04/WP-09 gated.

## 7. WP-02 exit criteria

WP-02 may close only when:
- binding DEC-008/009/013/014/016/017/019 authorization contracts are reconciled to current source and downstream interface contracts;
- every one of the 30 findings has a current-source disposition, explicit owner and evidence boundary, with blank statuses left unresolved until source evidence supports correction;
- all 25 acceptance scenarios have exact assertions, offline test owner and live TEST owner where applicable;
- all 23 XWP records have WP-02 contribution, exact registered origin, counterpart owner and handoff condition, preserving unresolved/combined origins;
- canonical Assignment_ID/resource/action grant semantics and Project-scope invariants are explicit;
- page visibility, endpoint gates, composite reads/exports and UI controls have complete resource/action parity;
- API request/response validation and idempotent replay policies are fully mapped;
- trusted Administrator/system-only boundaries and approval/derived-write controls remain intact;
- existing audit and migration preflight artifacts are reconciled without repeating verified work;
- WP-03/WP-04/WP-05/WP-06/WP-07/WP-08 receive bounded handoffs and offline test criteria;
- tracking records are synchronized. No grant migration, physical schema, live TEST or Production action is required for WP-02 design closure.

## 8. Immediate next action

Perform a current-source, finding-by-finding WP-02 revalidation using the current blobs listed in §4.1. Start with the role/Assignment grant resolver, page View parity, Project Assignment identity/lifecycle, archive/restore actions, RPC request/response entry paths, completed idempotent replay and composite report/export authorization. Reuse the existing audit sections and record only differences or still-unverified consumers. Do not change source or runtime configuration in this baseline tranche.

## 9. Safety and evidence boundary

No live Users, Role_Permissions, Project_Assignments, Auth_Credentials, Auth_Sessions, Permission_Grants or audit rows were read or changed. No role grant was created or migrated. No application source, manifest, physical schema, TEST/DEVELOP/Production resource, migration or deployment was changed. This assessment is based on repository source and documents only. No additional operating cost was introduced.


## 10. Current-source delta revalidation — 2026-12-19

The following targeted rechecks supersede earlier statements only for the exact current functions inspected. They do not close any global finding or acceptance scenario.

| Finding | Current-source observation | WP-02 disposition |
|---|---|---|
| PMS-SEC-005 | `isProjectAssignmentActive_` now requires Assignment_Status exactly `Active` and Is_Active explicitly true. `getUserAssignedProjectIds_` uses exact User_ID, unique Assignment_ID, one active assignment per Project and rejects nonblank email mismatch. | Current helper is stricter than earlier audit descriptions. Revalidate all assignment/session/authentication consumers and offline tests before any finding disposition. |
| PMS-API-006 | Direct endpoint wrappers, `apiDispatch` and `apiDispatchV2` all invoke `validateApiV2Request_`. Current schemas declare archive flags as Boolean for `apiArchiveProject`, `apiSetWbsRecordArchived` and `apiArchiveExecutionRecord`; `apiReviewProgressLog` has an optional nullable Boolean flag. | The identified ingress/schema gap appears corrected in the inspected source. Keep finding and TST-API-004 OPEN/NOT_STARTED until offline regression evidence verifies every ingress path and invalid Boolean rejection. |
| PMS-API-008 | `idempotencyProjectScope_` now explicitly maps `apiArchiveExecutionRecord` to positional argument index 2 for Project_ID. | Historical scope-mapping defect appears corrected. Keep finding OPEN pending exact regression and cross-endpoint scope tests. |
| PMS-SEC-013 | Completed replay invokes `authorizeCompletedIdempotencyReplay_`, refreshes Auth_Sessions/Users/Role_Permissions/Project_Assignments caches, verifies the current actor and calls an endpoint-specific approved policy. The current policy object contains 29 approved endpoint policies; endpoints without one fail closed. | Partial implementation is present. Verify full eligible endpoint inventory, response disclosure, exact ownership and Project scope. Do not treat fail-closed as successful replay support or close the finding. |
| PMS-API-004 | `apiDispatchPmoDigestEmail` immediately throws a DEC-019 blocked/deferred error. | Manual dispatch side effect is disabled. Preserve blank register status and NOT_STARTED test; no email was sent. |
| PMS-SEC-010 | `apiCapturePmoSnapshot` and `apiGetSnapshotsAndTemplatesData` immediately throw DEC-019 deferred errors. | Snapshot capture/read paths are blocked in current source. Preserve blank register status and NOT_STARTED test; no snapshot was accessed or created. |
| PMS-SEC-012 / PMS-SEC-008 | `apiGenerateClientPresentation` is blocked under DEC-019. `apiGetPresentationScopeOptions` returns deck metadata without Share_Token/shareUrl fields. The public bearer-token retrieval endpoint remains a distinct surface; expiry/revocation and legacy published-deck exposure still require review. | Generation and direct token-field disclosure are reduced/blocked; public token access lifecycle is not proven closed. Keep findings open. |
| PMS-SEC-007 | Team Members are stamped with the authenticated identity, but non-Team-Member paths still accept payload-supplied Submitted_By / Submitted_By_Email values when creating a Progress Log. | Submitter/author identity and delegated submission semantics remain a current-source review item. |
| PMS-SEC-015 | `apiGetProcurementFinancialData` checks Procurement_Logistics.view and Financial_Monitoring.view, then returns Module reference data without a separate Modules.view check. `apiGetTeamWorkloadData` reads Project names for the caller's assigned Projects without an explicit Projects.view check in that function. | Cross-resource reference/metadata authorization remains open; define whether each reference is needed and apply the exact source View union. |
| PMS-SEC-016 | Schedule CSV export is gated by `WBS_Schedule.export` and then reads nine source groups (Modules, Activities, Tasks, Sub-Tasks, Dependencies, Baselines, Calendar Assignments, Milestones and Deliverables) without per-source Export checks in the inspected branch. | Composite export source authorization remains open; target must preauthorize every included resource before reading/exporting. |
| PMS-SEC-020 | `apiSaveProjectControlRecord` selects only Create or Edit based on record ID; it does not select Approve for approval-sensitive status changes. | Generic registry writer must not substitute Create/Edit for a workflow-specific approval action. |
| PMS-SEC-021 | `apiReviewProgressLog` requires Progress.approve and, when applying to schedule, Project_Schedule.edit; it does not separately check Activities.edit before changing the linked Activity. | Cross-resource write-set/action policy remains open; preserve atomic rollback and define exact Activity/Schedule authorization. |
| PMS-SEC-022 | `apiArchiveExecutionRecord` still uses `assertPrivilegedWbsRole_(..., 'edit')`; the helper applies a fixed privileged-role guard and WBS_Structure Edit. | DEC-013 Archive/Restore action separation is not implemented in this path. Keep open for WP-02/WP-05 implementation and WP-08 regression. |
| PMS-SEC-026 | `apiRecordChangeApproval` maps Pending to Approvals.edit and Approved/Rejected/Skipped to Approvals.approve. Creating a new Pending stage therefore does not use a distinct Approvals.create check. | Stage Create/Edit/Approve separation remains open; validate UI, API and lifecycle behavior together. |
| PMS-AUD-003 | `apiArchiveExecutionRecord` accepts a reason argument, but the inspected `saveRecordAndAuditUnderLock_` call uses a fixed description and does not pass the supplied reason into the audit event. | Archive/restore reason attribution remains open. |
| PMS-SEC-019 | Current tree still contains top-level `initializeFirstAdministrator` declarations in both `FreshDatabaseAdminBootstrap.gs` and `InitialSetup.gs`. | Shared Apps Script global-name collision remains a source issue requiring one safe, explicit bootstrap entry point. |
| PMS-SEC-024 | Change Set adapter maps each supported domain to a canonical resource and Edit/Delete action, denies unsupported generic deletes for Document_Control and Quality_Management, and uses per-operation authorization. | Positive source control exists; verify every domain/action and Project scope in tests before closure. |

The current-source review also confirms the PMO snapshot and manual digest dispatch paths are explicitly blocked under DEC-019, while target Permission_Grants storage, Assignment_ID-based effective resolution, canonical 28×9 runtime enforcement and dynamic page View parity are not present in the inspected Security.gs. These remain design/implementation gaps rather than live-test results.

**Review boundary:** this tranche is static source inspection only. No endpoint was executed, no live rows were accessed, no test was run and no global register status was changed. The next pass must finish the remaining WP-02 findings, including full Project Assignment/session consumers, role-row duplicate handling, archived Project lifecycle, Client Presentation bearer-token lifecycle, endpoint response-schema coverage, PMO/system boundaries, derived progress write-set and the complete composite reader/export inventory.


## 11. Additional current-source findings — 2026-12-19

Further targeted inspection of current Code.gs, Security.gs, Database.gs, Governance.gs and index.html produced these additional dispositions. These are source observations only; no finding status is changed.

| Finding | Current-source evidence | Disposition / next verification |
|---|---|---|
| PMS-SEC-001 | `getEffectiveRolePermissions_` still applies `getRolePermissionCeiling_` before configured Role_Permissions flags. | Confirmed current gap against DEC-009; target grant model must remove fixed role ceilings while preserving independent system safeguards. |
| PMS-SEC-002 | `apiGetRoleAccessAdminData` returns role rows to Administrators, but the active `index.html` renders the matrix as a read-only table; no corresponding role-permission mutation endpoint was found in the inspected Code.gs symbols. | Administrator grant management UI/API remains incomplete relative to DEC-009/017. |
| PMS-SEC-003 | PMO alert-threshold and schedule-risk readers still call `assertPrivilegedManagementRole_` in addition to Projects.view and per-source View checks. | The fixed role helper remains an additional policy layer; reconcile with DEC-019 canonical source-grant mapping and preserve only justified system safeguards. |
| PMS-SEC-004 | `getRolePageAccess_` is a hard-coded role/page map and is returned independently from effective resource permissions. | Confirmed current page View parity gap. |
| PMS-SEC-008 | Public deck retrieval validates a 32-hex bearer token, requires exactly one matching row and Status=PUBLISHED, and returns presentation-ready content only. No expiry/revocation timestamp is checked in the inspected endpoint. | Token collision and archived-status checks exist; expiry/revocation workflow remains open. Presentation generation is blocked under DEC-019. |
| PMS-SEC-009 | Effective permission resolver and additive seed index Role_Permissions by normalized Role_Name + Module_Name; later duplicate rows can overwrite earlier rows in the in-memory map. | Duplicate composite identity detection/repair-safe fail-closed behavior remains required. |
| PMS-SEC-011 | Database.gs still exposes public `runPMSecurityMigration()`, which delegates to private `runPMSecurityMigration_()`. The wrapper has no explicit authenticated API check; its comment says it must be run only against a disposable TEST copy, but the environment restriction is not enforced by that wrapper. | Preserve as a controlled manual migration entry point only after a separately approved TEST guard and operator authorization. Never execute it in this programme tranche. |
| PMS-SEC-012 | `apiGetPresentationScopeOptions` now returns deck metadata without Share_Token/shareUrl fields and checks Project plus source View grants. | Direct token-field disclosure described in the older finding appears reduced; public bearer endpoint lifecycle remains covered by PMS-SEC-008. Verify all deck readers/UI consumers. |
| PMS-SEC-014 | `apiUpdateProject` rejects ordinary metadata edits when the Project is archived; `apiArchiveProject` is a separate endpoint but still authorizes via Projects.edit with an explicit archived-lifecycle bypass. | Ordinary update-after-archive gap appears corrected. Verify archive/restore action distinction and current lifecycle tests; do not close solely from static inspection. |
| PMS-SEC-017 | `apiGetTeamWorkloadData` reads Project names for all assigned Projects to build its cross-Project workload map after checking Team_Workload.view; it does not separately call Projects.view in that function. | Project metadata source authorization remains a cross-resource contract question. |
| PMS-SEC-018 | `initializeDefaultRolePermissions` remains a public Apps Script editor function, but current implementation checks active/effective user identity and requires the script owner/trusted maintainer context before seeding. | Owner-run guard exists; verify no alternate callable wrapper or indirect invocation bypass. |
| PMS-SEC-019 | Both `FreshDatabaseAdminBootstrap.gs` and `InitialSetup.gs` still declare top-level `initializeFirstAdministrator`. | Confirmed shared-global function-name collision; resolve with one canonical bootstrap entry point in a separately controlled source change. |
| PMS-SEC-020 | The shared `apiSaveProjectControlRecord` still selects Create or Edit only, then writes the supplied record payload. | Approval-sensitive status mutation must be separated from generic save and require the canonical Approve action. |
| PMS-SEC-021 | Progress review uses Progress.approve; if applying approved progress to a linked Activity it additionally checks Project_Schedule.edit, but no explicit Activities.edit check is present. | Confirmed cross-resource action-policy gap; define the exact derived Activity write authorization and test rollback/side effects. |
| PMS-SEC-022 | WBS archive/restore endpoint still uses the fixed privileged-role helper and WBS_Structure.edit. | Confirmed mismatch with DEC-013's distinct Archive/Restore action contract. |
| PMS-SEC-025 | Current progress paths may recalculate and persist derived Activity/Task/Module/Project progress as a side effect of Progress and schedule workflows. A single explicit per-caller derived-write allowlist is not evident in the inspected central permission resolver. | Reconcile every caller against the approved derived-progress policy; no general permission bypass or automatic write expansion. |
| PMS-SEC-026 | Change Approval stage endpoint maps Pending to Approvals.edit and decision statuses to Approvals.approve. A new Pending stage is inserted through the same path as an existing stage update. | Confirmed Create/Edit/Approve distinction gap; stage creation must require Create, pending-stage edits Edit, decisions Approve. |

### 11.1 Findings with current-source correction or partial mitigation

The following source-level changes are worth retaining as evidence, but require their existing acceptance scenarios before global closure:

- PMS-SEC-005: stricter exact Project Assignment identity/lifecycle helper, described in §4.1.
- PMS-SEC-010: PMO snapshot capture and read endpoints are blocked under DEC-019.
- PMS-API-004: manual PMO digest dispatch is blocked under DEC-019.
- PMS-API-006: direct wrapper/dispatcher request schema validation and typed Boolean arguments are present.
- PMS-SEC-012: direct Share_Token/shareUrl fields are absent from the Project Presentation scope options response.
- PMS-SEC-013: completed replay has 29 approved endpoint-specific reauthorization policies and fails closed without a policy.
- PMS-API-008: apiArchiveExecutionRecord Project scope is mapped to argument index 2.

The four blank Master Audit statuses remain blank. Source-level mitigation does not authorize changing those fields or any other global register status.



## 12. Current-source consumer and offline-test revalidation — 2026-12-19

This tranche re-read the current source blobs and the existing security/assignment test files on the authoritative branch. It reuses the existing role/resource/action audits and does not repeat their full endpoint census.

### 12.1 Current source identity

| File | Current blob SHA |
|---|---|
| `Security.gs` | `c7d3e89ed9782665f5fca8e5576f1580fb1cd3d2` |
| `Code.gs` | `91f9b448be227ec486423bbb7ea995a12f546b3d` |
| `Governance.gs` | `19515705c7ed413a40274781998745886066f67c` |
| `Database.gs` | `c28b30830499fd75019b2d094eefc797baa9411d` |
| `index.html` | `96df6454141fe1b1216f083a38a852e5d0d20973` |
| `FreshDatabaseAdminBootstrap.gs` | `91f6f9a7b1aa99460ccfb5f916f36f4035780610` |
| `InitialSetup.gs` | `ec0ccbc9104d18ff51d15ef144037f2c89c9d81c` |

### 12.2 Project Assignment and identity findings

The current `getUserAssignedProjectIds_` path is materially stricter than earlier source snapshots. It requires one active Users row for the exact stable User_ID; rejects a supplied email that conflicts with the canonical Users email; requires Assignment_Status exactly `Active` and Is_Active explicitly TRUE; requires a nonblank globally unique Assignment_ID; requires exactly one active assignment for that User_ID/Project_ID pair; requires a unique Project_ID row; and rejects a nonblank assignment User_Email that conflicts with the canonical user email. It does not resolve a Project Assignment by email alone.

The authenticated-context builder derives Project IDs from this helper. Governance assignee validation also uses the helper. Existing `tests/project_assignment_identity.test.js` contains 18 focused cases for lifecycle flags, exact User_ID matching, email mismatch, duplicate assignment/user/project identities, session identity, assignment synchronization, archived Projects and task assignee references. This is strong existing offline source-contract coverage, but the file has not been independently executed in this documentation tranche. Do not close PMS-SEC-005 or related scenarios without confirming exact current-HEAD regression evidence and all remaining consumers.

### 12.3 Confirmed current-source gaps and exact boundaries

- **Role grants and page access:** `getEffectiveRolePermissions_` still applies `getRolePermissionCeiling_`; missing role/resource rows inherit role ceilings. `buildAuthenticatedUserContext_` returns role-derived `pageAccess`, and `assertPageAccess_` checks that map rather than the matching canonical resource View grant. The active index template uses the returned page map for navigation. The Role Permissions UI remains read-only. The runtime vocabulary remains 27 resources/seven actions rather than the binding 28-resource/nine-action target.
- **Legacy permission aliases:** `assertPermission_` still translates Procurement and Financial legacy aliases. DEC-014's canonical namespace/no-alias rule remains unmet.
- **Composite source authorization:** `apiGetProcurementFinancialData` checks Procurement_Logistics.view and Financial_Monitoring.view but returns Module reference data without Modules.view. `apiGetTeamWorkloadData` reads Project names for assigned Projects without a separate Projects.view check. PMO alert/schedule-risk readers still have fixed privileged-management-role gates in addition to Projects/source View checks. The existing PMO matrix and source audit remain authoritative for the full reader/export inventory.
- **Workflow action separation:** `apiSaveProjectControlRecord` selects only Create or Edit; approval-sensitive status changes are not separated into Approve. `apiRecordChangeApproval` maps a new Pending stage to Approvals.edit rather than Approvals.create; existing Pending stage edits and final decisions need distinct Create/Edit/Approve paths.
- **Progress identity and derived writes:** non-Team-Member Progress Log creation still accepts payload-supplied submitter identity fields. `apiReviewProgressLog` uses Progress.approve and Project_Schedule.edit for linked Activity updates, without a separately explicit Activities.edit gate. Progress recalculation is invoked by multiple workflows; each caller's derived write-set and initiating grant need the constrained per-caller allowlist in XWP-063/TST-SEC-015.
- **Lifecycle:** Project archive/restore still uses Projects.edit with a lifecycle bypass. WBS Module/Activity archive/restore and Task/Sub-Task archive/restore still use fixed privileged-role/WBS_Structure.edit paths rather than canonical separate Archive/Restore grants. Task/Sub-Task archive reason is accepted by the endpoint but not passed through as the actual audit reason. These remain implementation gaps under DEC-013/014.
- **Administrator bootstrap and migration boundary:** both `FreshDatabaseAdminBootstrap.gs` and `InitialSetup.gs` declare the same top-level `initializeFirstAdministrator` name. `Database.gs` retains a public `runPMSecurityMigration` entry point delegating to the private migration function; the public wrapper does not enforce an environment guard. Do not invoke either bootstrap or migration entry point in this tranche.
- **Client Presentation:** generation is blocked under DEC-019 and scope-options output no longer exposes bearer token/shareUrl fields. The public bearer retrieval path still needs a complete expiry/revocation and legacy published-deck lifecycle review; do not treat generation being blocked as proof that already published bearer access is closed.
- **UI export and action affordances:** existing audit evidence identifies client-side CSV/print/clipboard exports and Project Overview/WBS/Gantt report generation that do not consistently check each selected source's Export action. Some form/action visibility is role-only or combines Create and Edit, and WBS Restore discovery is absent. Reuse ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md sections 25, 27–29, 43–45 and 47; do not repeat those detailed source inventories.

### 12.4 Existing offline test coverage reused

The current branch tree contains these relevant focused suites:

- `tests/project_assignment_identity.test.js` — 18 assignment/session identity and lifecycle tests.
- `tests/security_rpc_ingress_contract.test.js` — 20 RPC schema, direct-wrapper/dispatcher validation, scope and replay-policy tests.
- `tests/security_rpc_target_controls.test.js` — 14 Change Set, system/PMO, composite export and derived-progress authorization tests.
- `tests/security_evm_replay.test.js` — EVM-specific current-authorization/replay and independent-review tests.
- `tests/security_governance_replay.test.js` — meeting and Change Request replay ownership/state/response tests.

These files provide existing test ownership and should be extended rather than duplicated. They are not a complete substitute for the 25 registered WP-02 acceptance scenarios; each scenario still needs an explicit assertion-to-test mapping and WP-08 offline execution owner. Live TEST evidence remains WP-09 only.

### 12.5 Exact-commit regression boundary

GitHub Actions run [50456070695](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50456070695) completed SUCCESS for source/test commit `4abdbfc1891662c615bd9b5ba91345d2eab36071`; its job ran every repository test file. The current authoritative branch HEAD is `7f20a6ebb73e264b618e5561429642f2a7035f9c`. GitHub compare confirms the 41 commits between those commits changed documentation files only; no application source or test file changed in that interval. Therefore the successful offline run remains applicable to the current source/test blobs, but it is not a fresh run against the documentation HEAD and does not establish live Apps Script/Sheets acceptance or WP-08 completion.

### 12.6 Disposition and next action

This is current-source static revalidation plus reuse of existing offline-test coverage. It does not close any Master Audit finding, acceptance scenario, component dependency or XWP record; it does not alter blank/unresolved statuses or origins. No source, test, permission row, schema, live spreadsheet, TEST/DEVELOP/Production resource, migration or deployment was changed.

**Next:** finish the remaining finding-by-finding consumer review against the exact register rows, then create the WP-02 finding/test/XWP disposition and receiving-package handoff crosswalk. Prioritize the full Project Assignment/session consumer inventory, bearer-token lifecycle, action and export authorization, and test-owner mapping. Keep all global statuses unchanged until their registered evidence is produced.


## 13. Branch-wide existing-work reconciliation and traceability checkpoint — 2026-12-19

This checkpoint was performed against the complete recursive branch tree and recent commit history, not only the previous session handoff. The branch tree contains 145 paths. Comparing the successful offline source/test commit `4abdbfc1891662c615bd9b5ba91345d2eab36071` with the reviewed branch HEAD `7a1a091de640005a6be68a1d79c1bf77d19e02bf` shows 46 intervening commits and documentation-only file changes; no application source or test file changed in that range. The successful Actions run 50456070695 therefore remains applicable to the unchanged source/test blobs, but it is not a fresh run on the documentation HEAD or live acceptance.

### 13.1 Existing artifacts and implementation reused

The branch-wide inventory confirmed that the existing permission contract, canonical namespace, resource/action coverage, PMO disposition, identity/assignment, migration preflight, RPC correction, and WP-01/WP-02 impact artifacts already cover the bulk of the design and source census. Their exact reuse inventory is consolidated in `WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md` §2. Do not restart these audits or create duplicate endpoint/resource matrices.

Existing focused offline suites comprise 70 tests across five files: 18 assignment identity, 20 RPC ingress/replay, 14 RPC target-control, 13 EVM replay and five Governance replay tests. These tests are evidence of existing source-contract coverage, not automatic closure of the 25 registered WP-02 acceptance assignments.

Current source has 60 durable idempotent mutation endpoints, 29 explicit approved replay policies and 31 endpoints that remain fail-closed. This agrees with the 29-policy count in this assessment's earlier §10; older RPC audit sections showing 20/40 or 21/39 are historical implementation checkpoints only.

### 13.2 Exact API schema count correction

A fresh exact parse of current `Security.gs` constants corrects older endpoint-count statements:

| Contract | Current count |
|---|---:|
| Private API allowlist | 108 unique endpoints |
| Request schemas | 110 entries (108 private endpoints plus `apiLoginWithPassword` and `apiLogout`) |
| Response schemas | 100 entries (includes public `apiGetPublishedClientDeckByToken`) |
| Private allowlisted endpoints missing response schema | 9 |

The nine private response-schema omissions are `apiAdminResetPassword`, `apiReconcileChangeSetJournal`, `apiExportUnifiedPmoDigest`, `apiDeleteFinancialItem`, `apiDeleteProcurementItem`, `apiDeleteProjectControlRecord`, `apiDeleteTeamWorkloadAssignment`, `apiDeleteWeeklyReport` and `apiLoginWithGoogleCredential`. Older source audit text and the current TST-API-001 description refer to eight omissions; the acceptance specification must be reconciled to nine. No schema was added or changed in this review.

### 13.3 Register traceability and integrity

The new `WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md` transcribes all 30 WP-02 Master Audit finding assignments, all 25 acceptance scenario assignments and all 23 XWP records involving WP-02. It preserves exact origin/affected-package values, direct test references only where registered, and explicit non-mappings where no source evidence exists.

The crosswalk confirms the existing status distribution: 25 OPEN, one DESIGN_REQUIRED and four blank/unresolved findings; all 25 acceptance assignments remain NOT_STARTED; all 23 XWP records remain OPEN. `XWP-015` retains origin `UNRESOLVED`; `XWP-007` retains combined origin `WP-01|WP-03`. No global register status or origin was modified.

A separate Master Audit data-quality exception was observed: the `PMS-SEC-023` Severity cell contains the string beginning `HIGH A 28×9 applicability baseline...` rather than one canonical severity value. The row remains structurally 11 columns wide and its status remains OPEN, but the severity cell must be preserved as an unresolved register-integrity exception; no severity was guessed or corrected.

The Test and Acceptance Register has no individual offline-test-owner or live-TEST-owner columns. The crosswalk therefore records package assignments only and does not invent people or ownership.

### 13.4 DEC-019 acceptance-scope conflicts to reconcile before implementation

- `TST-API-003` / `XWP-038` still describe durable PMO digest email duplicate-send protection, while DEC-019 and current source block/defer dispatch. Do not implement dispatch; reconcile the scenario to prove blocked/no-side-effect behavior unless a separate formal decision authorizes it.
- `TST-SEC-005` / `XWP-025` describe PMO portfolio snapshot authorization, while DEC-019 and current source block snapshot capture/read. Reconcile the scenario to the binding deferred boundary before implementation.
- `TST-SEC-003` / `XWP-023` describe token revocation/expiry, while DEC-019 defers the separate bearer-token lifecycle capability. Preserve the public-token lifecycle gap and do not add token-management endpoints without a separate approved decision.

These are test/design alignment issues, not changes to binding decisions or register status.

### 13.5 Disposition and next action

The branch-wide review found substantial completed work and no intervening application/test changes. The next WP-02 work is therefore limited to: (1) reconcile the nine response-schema omissions and TST-API-001 acceptance count; (2) finish exact finding-to-test assertion mapping using the existing suites; (3) complete XWP counterpart handoff conditions without changing origins; (4) reconcile the three DEC-019 scenario conflicts; and (5) complete bearer-token public-reader lifecycle disposition.

No source, test, permission row, schema, spreadsheet, environment, migration, token, trigger, email or deployment was changed or accessed. No audit finding, acceptance scenario, dependency, gate or WP-02 status was closed.


## 14. DEC-019 acceptance-scope reconciliation — 2026-12-19

The branch-wide reconciliation identified acceptance wording that conflicted with binding DEC-019. The affected register rows have now been corrected without changing IDs, package assignments, origins or statuses:

- **TST-API-001:** corrected from eight to nine private response-schema omissions and names the exact nine endpoints. The scenario remains NOT_STARTED; the source gaps remain.
- **TST-API-003 / XWP-038:** re-scoped from implementing duplicate-send protection to proving PMO digest email dispatch remains blocked before provider calls, with no email or dispatch-state write. The scenario remains NOT_STARTED and XWP remains OPEN.
- **TST-SEC-005 / XWP-025:** re-scoped to prove PMO snapshot capture/read remain blocked before spreadsheet access, without metadata disclosure or historical-row mutation. The scenario remains NOT_STARTED and XWP remains OPEN.
- **TST-SEC-003 / XWP-023:** unchanged and deferred. Token revocation/expiry remains outside the approved capability boundary; no token-management endpoint is authorized.

The exact edits are in the authoritative Test and Acceptance and Cross-Work-Package Dependency registers and are reflected in `WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md`. All WP-02 finding statuses, all acceptance statuses, all XWP statuses and exact XWP origins remain unchanged. No source/test/runtime/permission/schema/live environment was changed or accessed.

**Next:** resolve the nine response-schema gaps through the approved offline implementation path and tests; complete exact finding-to-assertion and receiving-package handoffs; keep bearer-token lifecycle deferred until a separate decision.


## 15. Private RPC response-schema correction and offline regression — 2026-12-19

The nine response-schema omissions identified in §13.2 have been corrected in `Security.gs` without changing endpoint business behavior:

- Added success contracts for `apiAdminResetPassword`, `apiReconcileChangeSetJournal`, `apiExportUnifiedPmoDigest` and the five dedicated delete endpoints.
- Added a typed success contract for `apiLoginWithGoogleCredential` (token, expiry, user name/role/Admin flag) and an explicit, narrow allowance for its existing `{success:false,error:string}` legacy failure envelope. Other malformed failure payloads remain rejected.
- Extended response validation for typed record fields and strict Boolean/string fields used by the Google login response.
- Added `tests/security_rpc_response_contract.test.js` with seven tests: all 108 private allowlist endpoints have a response schema; all nine formerly missing endpoint contracts are present; valid success shapes pass; reconciliation and digest types fail when malformed; Google login success/failure envelopes are validated; and simple delete/password-reset responses reject failure objects.

Exact current counts are now 108 private allowlist endpoints, 110 request-schema entries, and 109 response schemas (108 private + one public deck reader). The private response-schema gap is zero.

GitHub Actions run [50467099178](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50467099178) completed SUCCESS on exact source/test HEAD `cc07479de4c095a65258929550f4408efb9754e4`; its job ran every repository test file. This is offline regression evidence only. TST-API-001 remains NOT_STARTED pending formal acceptance review; PMS-API-002 remains OPEN. No live TEST or Production integration was exercised.

No other source or test files were changed in this tranche. Existing 29 replay policies and 31 fail-closed idempotent endpoints are unchanged. The response-schema implementation does not close nested request semantic validation, replay policy completeness or the wider API acceptance boundary.

## 16. Branch-wide endpoint crosswalk parity — 2026-12-19

The branch-wide comparison found the existing `RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv` contained 107 endpoint rows against the 108-name private API allowlist. Exact set comparison identified the omitted endpoint as `apiExportUnifiedPmoDigest`; there were no duplicate or extra endpoint rows. A source-backed row has now been added. The draft crosswalk contains 108 unique endpoint rows and exactly matches the 108 private allowlist names.

The new row records the exact nine-source Export union (Projects, Team_Workload, Financial_Monitoring, Procurement_Logistics, Progress, Weekly_Reports, Milestones, Deliverables and Permits), the additional source View/privileged-management checks performed during digest construction, project/portfolio scope and DEC-019's no-dispatch boundary. It does not introduce a PMO-specific permission resource/action. The row is still marked DRAFT_NOT_APPROVED; source mapping is not formal target design acceptance.

The same response-schema tranche added explicit `apiExportUnifiedPmoDigest` response validation for digest text and the count object. Its endpoint is therefore covered in both the 108-row authorization draft and the 109-entry response schema registry (108 private + one public). No endpoint was added to or removed from the allowlist. No source/test changes followed tested commit `cc07479de4c095a65258929550f4408efb9754e4`; subsequent changes in this checkpoint are documentation-only. All global findings/tests/XWP statuses remain unchanged.


## 17. Client Presentation bearer boundary revalidation — 2026-12-19

The existing `CLIENT_PRESENTATION_AUDIT.md` was reused and extended after exact current-source inspection. Current source confirms:
- Generation/publication is blocked at the first executable statement under DEC-019.
- The management scope reader requires privileged management role and the listed source View grants; it omits Share_Token/shareUrl and filters ARCHIVED records.
- The public doGet routes remain unauthenticated bearer-token readers. The reader requires a 32-hex token, exactly one matching row and Status=PUBLISHED, and returns a sanitized slide projection only.
- Client_Presentations still stores plaintext Share_Token. No token hash, expiry, revocation timestamp/version or app-level archive/revoke/rotate writer exists. The public reader does not verify the owning Project remains active or non-archived.
- `readSheetObjectsSafe_` still uses SpreadsheetApp.getActiveSpreadsheet(), while sheet creation uses getMasterSpreadsheet_(); this configured-database mismatch is PMS-SCH-031 / DEP-071 and belongs to the owning database/schema package, not a new WP-02 feature.
- `ClientDeck.html` renders untrusted slide fields with textContent. Existing `security_rpc_target_controls.test.js` already covers management metadata redaction and generation blocking; no public token expiry/revocation/archived-Project acceptance test exists.

DEC-019 defers token lifecycle capability. Do not add token management endpoints, schema fields, generation or publication. TST-SEC-003 remains NOT_STARTED and XWP-023 remains OPEN. PMS-SEC-008 remains BLANK in the Master Audit Register; no status was inferred. The public bearer lifecycle is an unresolved security boundary and requires a separate binding decision before implementation. No live sheet/token or environment was accessed.


## 18. Exact finding-to-acceptance mapping audit — 2026-12-19

A fresh parse of all 30 WP-02-assigned Master Audit rows and their own `acceptance_criteria` cells confirms 11 findings explicitly name one or more registered acceptance scenarios, while 19 do not name a scenario. The eight distinct explicit IDs are TST-SEC-001, TST-API-001, TST-API-003, TST-API-004, TST-SEC-008, TST-SEC-009, TST-SEC-013 and TST-SEC-015. The full 30-row exact mapping/unmapped table is in `WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md` §10.

This is a register-traceability observation only. It does not mean the eight scenarios are complete: all 25 WP-02 acceptance assignments remain NOT_STARTED. No new finding-to-test links were written to the registers. The 19 unmapped findings require source-backed scenario review; where no existing scenario fully covers the required behavior, a new acceptance scenario must be proposed through controlled register change rather than overloading an unrelated scenario. Preserve all blank statuses and the malformed PMS-SEC-023 severity-cell exception.

## 19. Receiving-package handoff decomposition — 2026-12-19

The 23 XWP records have now been decomposed into package-level receiving deliverables in `WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md` §11. The matrix preserves exact origin and affected-package strings, including XWP-015 = UNRESOLVED and XWP-007 = WP-01|WP-03. It identifies the expected interfaces for WP-01 hierarchy/resource mapping, WP-03 schema/field/FK contract, WP-04 migration/preflight, WP-05 backend enforcement, WP-06 report/export source authorization, WP-07 UI parity and WP-08 offline regression/readiness.

This is a handoff checklist, not evidence that the receiving package has accepted the dependency. Every XWP remains OPEN; each receiver still requires artifact/interface evidence and its registered acceptance scenario(s). No package status, finding status, gate or test status changed. WP-09 live TEST remains separately gated and is not started.


## 20. Scenario-level mapping refinement — 2026-12-19

A second, full-text review compared the 19 findings whose own Master Audit rows contain no test ID against the 25 registered scenario expected-result/evidence fields and explicit XWP semantic links. Nine additional crosswalk-level links are now supported: PMS-SEC-004→TST-SEC-001; PMS-SEC-009→TST-SEC-004; PMS-SEC-010→TST-SEC-005; PMS-SEC-011→TST-SEC-006; PMS-SEC-012→TST-SEC-007; PMS-API-008→TST-SEC-008; PMS-SEC-022→TST-SEC-013; PMS-SEC-024→TST-SEC-014 via XWP-062; and PMS-SEC-026→TST-SEC-016 via XWP-064.

Accordingly, 20/30 findings have a supported scenario link in the crosswalk. Ten remain unmapped or conflicting: PMS-SEC-005, PMS-SEC-007, PMS-SEC-008, PMS-SEC-015, PMS-SEC-016, PMS-SEC-017, PMS-SEC-018, PMS-SEC-019, PMS-SEC-020 and PMS-SEC-021. Exact rationale and required gap handling are in crosswalk §10.4–10.5.

This refinement does not alter the Master Audit Register's finding-row cells: only 11/30 rows explicitly name a test ID. No new scenario IDs were created, no register status changed, and all 25 existing WP-02 acceptance scenarios remain NOT_STARTED. In particular, TST-REF-011 conflicts with PMS-SEC-007's no-delegation requirement; TST-SEC-003 remains deferred under DEC-019; and TST-SEC-016 does not cover Deliverables/Approvals decision outcomes under PMS-SEC-020.

## 21. Controlled acceptance-register expansion — 2026-12-19

Eight dedicated WP-02 acceptance scenarios were added to `TEST_AND_ACCEPTANCE_REGISTER.csv`, each with status NOT_STARTED:

- TST-SEC-017 — WBS reference metadata requires WBS_Schedule.view.
- TST-SEC-018 — composite schedule CSV preauthorizes all eight source Export grants atomically.
- TST-SEC-019 — Team Workload Project names require Projects.view.
- TST-SEC-020 — permission bootstrap cannot be invoked by WebApp clients and requires a verified owner/editor path.
- TST-SEC-021 — first-Administrator bootstrap entry points are unique and owner-bound.
- TST-SEC-022 — Deliverables and Approvals decision outcomes require independent Approve grants.
- TST-SEC-023 — Progress approval and Project_Schedule.edit are separate prerequisites for schedule synchronization.
- TST-SEC-024 — Project assignment ledger and Sub-Task assignee identity/lifecycle invariants.

The WP-02 acceptance assignment count is now 33 (25 original + 8 added); all 33 remain NOT_STARTED. TST-SEC-024 was also added to XWP-004's registered scenario list; all 23 XWP statuses remain OPEN. The Master Audit register's finding-row test-ID cells and all finding statuses are unchanged.

The ten prior mapping gaps are reduced to two policy matters: PMS-SEC-007 (TST-REF-011 delegated-authoring expectation conflicts with the no-delegation baseline) and PMS-SEC-008 (bearer-token lifecycle remains deferred under DEC-019). No new capability is approved by adding an acceptance scenario. See crosswalk §10.6 for the full controlled mapping.


## 22. Receiving-package artifact existence review — 2026-12-19

The WP-02 crosswalk §11.4 now records the receiving-package artifact check for WP-01 through WP-08. WP-01 supplies a closed logical design interface. WP-03 has schema/field/relationship planning artifacts but the 14-table Core Execution slice is not the complete 47-table application schema. WP-04 has migration/preflight plans but no row-level source snapshot or authorized migration. WP-05 has existing backend implementation but open security/workflow findings. WP-06 has reporting/export audits but open composite-source authorization. WP-07 has an active UI but no accepted action-level parity. WP-08 has full offline CI evidence and an unexecuted Apps Script/Sheets integration plan, not live TEST evidence.

This review confirms artifact existence and identifies evidence gaps; it is not receiving-package acceptance. All 23 XWPs remain OPEN and all 33 WP-02 acceptance scenarios remain NOT_STARTED. No package or gate status is changed.


## 23. PMS-SEC-021 current-source correction reconciliation — 2026-12-19

A current Code.gs recheck confirms both `apiSaveProgressLog` and `apiReviewProgressLog` now call `assertPermission_('Project_Schedule', 'edit', pid)` before the linked Activity write. The existing offline source-contract test in `security_rpc_target_controls.test.js` checks both functions and authorization-before-write ordering. The Master Audit finding description/recommendation now reflect this source correction; PMS-SEC-021 remains OPEN and TST-SEC-023 remains NOT_STARTED pending behavioral/no-side-effect, UI, rollback and isolated TEST evidence. This corrects the stale prior finding narrative without promoting status.


## 24. WBS reference and Project-name disclosure corrections — 2026-12-19

Two current-source defects were corrected in Code.gs:

1. Procurement/Financial and Team Workload readers now return an empty Module/WBS reference list unless current source `WBS_Schedule.view` is granted (or caller is trusted Administrator). Restricted WBS rows are not read. The canonical target resource remains `Project_Schedule`; current WBS_Schedule is a source-era compatibility key only and must be retired through the canonical resource transition, not treated as a target alias or dual grant.
2. Team Workload now reads Project names only when `Projects.view` is granted (or caller is trusted Administrator). Without it, workload roll-ups use Project_ID labels and preserve existing assigned/global workload scope.

Two source-contract tests were added to `tests/security_rpc_target_controls.test.js`. GitHub Actions run 50468950255 passed 281/281 repository tests on exact source/test commit `81b8458224a52628625c8759720ad3cde6b96dca`. This is offline regression evidence only; TST-SEC-017 and TST-SEC-019 remain NOT_STARTED and PMS-SEC-015/017 remain OPEN pending full behavioral, UI and isolated TEST evidence. No live data was accessed.


## 25. Remaining current-source implementation boundaries — 2026-12-19

Crosswalk §10.10 records the rechecked remaining gaps: PMS-SEC-016 composite schedule export still uses one source-era WBS_Schedule.export gate for nine table groups; PMS-SEC-018 remains a public, weakly owner-checked permission bootstrap that seeds blank flags; PMS-SEC-019 retains duplicate public first-Administrator function names; PMS-SEC-020's shared registry writer still uses only Create/Edit for approval-sensitive outcomes. PMS-SEC-007 remains a policy conflict with TST-REF-011, and PMS-SEC-008 remains deferred under DEC-019.

These items cross WP-03/WP-05/WP-06/WP-07 boundaries and must be implemented against canonical grant/schema contracts, not by adding legacy aliases or parallel approval paths in WP-02. PMS-SEC-021's explicit Project_Schedule.edit source correction and PMS-SEC-015/017 disclosure fixes are separately documented; all associated findings remain OPEN pending formal acceptance. No live functions, permission rows, data or deployment were accessed.


## WP-02 CANONICAL RECEIVING INTERFACE CONTRACT — 2026-12-19

Added `WP02_CANONICAL_EXPORT_APPROVAL_AND_BOOTSTRAP_AUTHORIZATION_CONTRACT.md` after rechecking current source and existing branch artifacts. It defines: (1) the nine schedule export source groups mapped to eight canonical Export resources, with complete preflight before any source read and atomic denial; (2) separation of Deliverables/Approvals decision transitions from generic Create/Edit, requiring the exact resource Approve grant and server-derived decision identity; and (3) distinct trusted-owner bootstrap entry points, no RPC/UI exposure, no automatic blank-flag seeding, and fail-closed first-Administrator uniqueness. It records WP-03/WP-05/WP-06/WP-07/WP-08 receiving responsibilities and reuses TST-SEC-018, TST-SEC-020–024 without changing IDs or statuses.

This is a design/receiving-interface artifact only. WP-02 remains AUDITING; PMS-SEC-016/018/019/020 remain OPEN; TST-SEC-017–024 remain NOT_STARTED; all 23 WP-02 XWPs remain OPEN. No runtime source, tests, permission rows, physical schema, live environment, migration or deployment was changed. Next: reconcile this contract against the canonical resource/data dictionary and receiving-package artifacts, then implement the WP-02-owned source corrections only where the current schema and identity contracts are already binding; add offline assertion coverage without claiming acceptance.


## WP-02 CANONICAL RESOURCE AND BOOTSTRAP BOUNDARY RECONCILIATION — 2026-12-19

The new export/approval/bootstrap contract was checked against `CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md`, `ROLE_PERMISSION_CONTRACT_AUDIT.md`, the canonical field dictionary and current Security.gs/Code.gs/Governance.gs. Its eight export resources are all members of the binding DEC-014 28-resource namespace: Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Project_Schedule, Milestones and Deliverables. The nine physical source groups map to those eight resources without creating a new grant or preserving a source-era alias. Current runtime still registers legacy WBS_Schedule/WBS_Structure/Schedule_Activities/Dependencies and lacks the canonical hierarchy/schedule grant identities, so the composite preflight cannot safely be wired into current runtime until WP-03/WP-05 establish the approved grant store and resource resolver.

Approval review confirms Approvals and Deliverables are canonical resource keys with the existing approve action; the generic registry writer is not a valid decision transition boundary. The contract now explicitly records the Apps Script owner limitation: runtime active/effective-user email comparison alone cannot prove project ownership; bootstrap requires an independently verified owner/editor access-control roster and is blocked if that cannot be established. No source/test code or permission rows were changed. WP-02 remains AUDITING; findings OPEN, TST-SEC-017–024 NOT_STARTED, XWPs OPEN.


## WP-02 FIRST-ADMINISTRATOR BOOTSTRAP COLLISION CORRECTION — 2026-12-19

A branch-wide Apps Script global-function review confirmed duplicate declarations of \`initializeFirstAdministrator()\` in \`FreshDatabaseAdminBootstrap.gs\` and \`InitialSetup.gs\`. The legacy \`InitialSetup.gs\` allowlist writer has been retired (file retained as a non-executable deprecation notice); the guarded fresh-database bootstrap remains the sole declared \`initializeFirstAdministrator(databaseSpreadsheetId)\` entry point. Added a source-contract regression assertion in \`tests/security_rpc_target_controls.test.js\` to enforce exactly one declaration, ensure the legacy writer does not call \`setPMSuperAdminEmails_()\`, and ensure the bootstrap is not in the private RPC allowlist.

GitHub Actions run 50469793652 passed the complete repository offline Node.js regression suite on exact commit \`a51dc694e6bcca6d1372b9af51148c2642020e03\`. This proves the offline regression suite passes at that exact commit; it is not live Apps Script/Sheets behavior, trusted-owner roster verification, first-Administrator bootstrap execution, or acceptance evidence. The separate permission-matrix initializer and blank-flag seeding behavior remain unresolved because the runtime's current permission schema/resource namespace is not yet aligned with DEC-014. Do not invoke or modify live permission data.

PMS-SEC-019 remains OPEN; PMS-SEC-018 remains OPEN; TST-SEC-020 and TST-SEC-021 remain NOT_STARTED; all 23 XWPs remain OPEN. WP-02 remains AUDITING. No finding, test, dependency, package or gate status is promoted. No live environment, spreadsheet, permission row, deployment, trigger, credential or token was accessed or changed.


## WP-02 DELIVERABLES / APPROVALS GENERIC-WRITER SOURCE RECHECK — 2026-12-19

Current source and UI were rechecked after the bootstrap correction. Both Deliverables and Approvals are registered in \`CONTROLS_REGISTRY_CONFIG\` and are saved through the same \`apiSaveProjectControlRecord\` endpoint. That endpoint authorizes only \`create\` or \`edit\` via \`assertPermission_\`, then copies the full client payload into the record and calls \`saveRecordAndAuditUnderLock_\`; it has no dedicated decision-command branch or Approve-grant check. The UI schemas expose \`Approval_Status\` as an editable select for both resources and \`submitControlsRegistryForm\` includes every configured field in the generic payload. The status vocabularies differ: Deliverables offers Not Submitted / Under Internal Review / Submitted to Client / Approved / Approved with Comments / Rejected; Approvals offers Pending Submission / Submitted / Under Review / Approved / Approved with Conditions / Rejected. \`Approving_Person_Or_Authority\` is a free-text field and is not authenticated actor identity.

This confirms PMS-SEC-020 remains a current source defect. No patch was applied because a safe correction requires an approved entity-specific transition map, initial-state rules, required evidence/reason rules and decision actor/time fields, plus the receiving WP-05 server command and WP-07 UI separation. Guessing or collapsing the two status vocabularies would silently change workflow semantics. The existing canonical contract in \`WP02_CANONICAL_EXPORT_APPROVAL_AND_BOOTSTRAP_AUTHORIZATION_CONTRACT.md\` remains the receiving interface; do not add a parallel endpoint or status normalization in WP-02.

PMS-SEC-020 remains OPEN and TST-SEC-022 remains NOT_STARTED. All 23 XWPs remain OPEN; WP-02 remains AUDITING. No register status, package gate or acceptance result is promoted.


## WP-02 COMPOSITE SCHEDULE EXPORT SOURCE RECONFIRMATION — 2026-12-19

Re-read \`apiExportScopedDatasetCsv\` in current Code.gs. The \`schedule\` branch still calls a single \`assertPermission_('WBS_Schedule', 'export', pid)\` before reading nine source groups: MAIN_WBS, ACTIVITIES, SUB_ACTIVITIES, TASKS, DEPENDENCIES, BASELINES, PROJECT_CALENDAR_ASSIGNMENTS, MILESTONES and DELIVERABLES. The nine source groups are emitted into one composite CSV. This does not satisfy DEC-014's canonical resource namespace or the all-source authorization contract: the source-era WBS_Schedule gate cannot stand in for the eight canonical Export grants. No source reads should occur until all eight canonical grants are resolved and preflighted. Current WP-02 contract defines the mapping; implementation remains blocked on the canonical grant store/resolver from WP-03/WP-05 and source-manifest ownership from WP-06. Do not add a WBS_Schedule alias or partial/legacy fallback.

PMS-SEC-016 remains OPEN; TST-SEC-018 remains NOT_STARTED; XWPs remain OPEN. No source or test code was changed in this recheck.

### 10.12 PMS-SEC-019 — fail-closed active-owner identity guard (2026-12-19)

A deeper Apps Script exposure review identified that a global function not ending in an underscore can be called through `google.script.run`; exclusion from the private `apiDispatchV2` allowlist does not make a global function private. The existing first-Administrator wrapper must remain manually invocable from the Apps Script editor, so simply renaming it with a trailing underscore would remove it from the editor's Run-function list. The official Apps Script HTML-service guidance confirms that underscore-suffixed functions are private and cannot be called by `google.script.run`, while editor-run guidance confirms that underscore-suffixed functions are not directly selectable in the editor. See Google documentation: https://developers.google.com/apps-script/guides/html/communication and https://developers.google.com/apps-script/guides/standalone.

The chosen source-level mitigation preserves the editor entry point but makes the owner identity check fail closed: both the initial and post-lock checks now require a nonblank `Session.getActiveUser().getEmail()` exactly matching `PM_DATABASE_BINDING_OWNER_EMAIL`, as well as the effective identity matching that configured owner. A blank active identity no longer passes merely because the effective identity matches. This blocks the known web-app-as-owner context in which the active caller identity is hidden but the effective identity is the deploying owner. Added regression assertions for both checks and for removal of the prior optional-active-identity condition.

GitHub Actions run 50470790534 passed the complete repository offline Node.js regression suite on exact source/test commit `efdfac8bb6cf6ba0e9556d1ce01d5f8676297364`. This is source/offline evidence only. It does not establish that Apps Script editor execution always exposes the active owner identity, verify the actual deployment mode, verify the project owner/editor roster, or prove live web-app denial. If the editor context does not expose the active identity, bootstrap now deliberately fails closed and requires a separately approved setup method; do not weaken the check or execute bootstrap to work around it. PMS-SEC-019 remains OPEN, TST-SEC-021 remains NOT_STARTED, related XWPs remain OPEN, and WP-02 remains AUDITING. No live Apps Script, spreadsheet, permission row, TEST/DEVELOP/Production, deployment, credential or token was accessed.
