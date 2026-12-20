### 10.25 PMS-SEC-026 / XWP-064 — Meetings permission-resource UI mapping correction (2026-12-20)

Branch-wide review confirmed the backend `apiSaveMeetingRecord()` requires `Meeting_Management.create`, but active `index.html` mapped the Meetings tab to `Quality_Management` when deriving the permission object used to display the form. This meant the form could be hidden from a user with the correct Meeting_Management grant or shown to a user with an unrelated Quality_Management grant (with the backend still denying unauthorized submission).

Corrected the active UI mapping so Meetings resolves to `Meeting_Management` before the existing Create gate is evaluated. Added a source-contract regression asserting that the mapping precedes the form gate and meeting form rendering.

This is a narrow UI parity correction only. It does not resolve the other Governance form groups that still combine Create/Edit/Approve affordances, and it does not replace direct endpoint authorization. PMS-SEC-026 and XWP-064 remain OPEN; TST-SEC-016 remains NOT_STARTED pending complete per-action UI/backend and isolated TEST acceptance.

Source commit: `abc24f966d6beaca8139428b570a8fdec0ec0f03`.
Test commit: `9d5b02660a75dd6e039022c272a351dd2bd86e12` (exact-commit Actions verification pending at checkpoint time).

No endpoint or live record was accessed; no live environment, spreadsheet or historical data was changed. No paid service was used.

### 10.24 PMS-API-006 / XWP-039 — archive and review Boolean request contract reconciled (2026-12-20)

A fresh source review found the earlier direct-call truthiness bypass had already been corrected in the three archive writers and `apiReviewProgressLog()`: each now rejects a non-Boolean argument before lock acquisition and before record reads/writes. This is an existing source mitigation and was not reimplemented.

One remaining schema inconsistency was actionable. `API_V2_REQUEST_SCHEMAS_` declared `apiReviewProgressLog.applyToSchedule` optional and nullable even though the endpoint itself requires an actual Boolean. Updated the schema to require a non-null Boolean, aligning versioned/legacy dispatcher validation with the direct writer contract.

Added an offline source-contract regression that checks all four writer guards precede lock acquisition and each endpoint's request schema requires a Boolean. `PMS-API-006` remains OPEN; `TST-API-004` remains NOT_STARTED; `XWP-039` remains OPEN. Static source-contract evidence does not replace isolated TEST of true/false and invalid string, number, null and object values through direct authenticated RPC, legacy `apiDispatch` and `apiDispatchV2`, including proof of no audit, write, recalculation or reference side effects.

No endpoint was invoked and no live records, audit rows, Apps Script runtime, spreadsheet or environment was accessed. No historical data was changed and no paid service was used.

### 10.23 PMS-SEC-007 — Progress Log attribution source mitigation (2026-12-20)

Branch-wide review confirmed the existing `apiSaveProgressLog()` accepted caller-supplied author display labels for non-Team-Member writers and caller-supplied `Approved_By` on non-Approved statuses. The writer also allowed generic save to set a review decision rather than requiring the controlled review endpoint.

Implemented a bounded source mitigation in `Code.gs`:
- New Progress Logs stamp `Submitted_By` and `Submitted_By_Email` from the authenticated actor; ordinary updates preserve the persisted snapshots.
- Caller-supplied `Submitted_By`, `Submitted_By_Email` and `Approved_By` are no longer consumed by the ordinary save writer.
- Ordinary save cannot create or change a Progress Log to Approved/Rejected; decisions must use `apiReviewProgressLog()`.
- Controlled review stamps `Approved_By` only for an authorized Approved decision and clears it for Rejected.
- Added offline source-contract regressions for the save and review paths.

This does not complete PMS-SEC-007. Team Member edit ownership still depends on legacy email snapshots because the current physical Progress Log contract has no approved `Submitted_By_User_ID` field. Do not add that field before canonical target-field approval and do not infer historical email-to-User_ID mappings. A policy contradiction also remains: PMS-SEC-007 requires no delegated authoring, while TST-REF-011 expects delegated authoring to an active same-Project User. No delegation implementation is authorized until that contradiction is resolved by a binding decision. PMS-SEC-007 remains DESIGN_REQUIRED; TST-REF-011 remains NOT_STARTED; XWP-012 remains OPEN. This is source mitigation and static/offline regression only, not behavioral or isolated TEST acceptance.

### 10.22 PMS-API-008 — durable idempotency Project scope reconciled (2026-12-20)

A branch-wide current-source check found that the reported positional-scope omission was already corrected in `Security.gs`: `idempotencyProjectScope_()` maps `apiArchiveExecutionRecord` to zero-based argument index 2. `dispatchIdempotentMutationV2_()` derives the Project_ID through that helper, includes it in the actor/endpoint/Project/idempotency-key digest, stores it as `Project_ID` in the IN_PROGRESS reservation and verifies the reservation after-image before invoking the business endpoint.

The existing offline test asserted only that the index mapping existed. Strengthened it to assert the derivation is consumed by the dispatcher, Project_ID is included in Scope_Key and the reservation, and reservation read-back is required before mutation. This remains a source-contract regression; it does not execute the Apps Script/Sheets ledger or prove two-Project runtime isolation.

PMS-API-008 remains OPEN and TST-SEC-008 remains NOT_STARTED pending behavioral and isolated TEST acceptance for independent Project scopes, same-scope payload conflicts, replay reauthorization and exactly-once mutation. No endpoint or ledger row was accessed.

### 10.21 PMS-SEC-014 — archived Project ordinary metadata update guard reconciled (2026-12-20)

A branch-wide current-source check found that the ordinary Project metadata writer already contains a fail-closed guard: `apiUpdateProject()` loads the persisted Project row, calls `isProjectArchived_(existing)`, and throws before `saveRecordAndAuditUnderLock_()` when the Project is archived. The Master Audit Register's previous description that the endpoint lacked an archived-state rejection was therefore stale.

Added an offline regression in `tests/security_rpc_target_controls.test.js` that verifies the persisted Project lookup precedes the archived-state guard and that the guard precedes the save/audit writer. This is a source-contract regression, not behavioral TEST acceptance.

The correction is deliberately narrow. `apiArchiveProject()` still uses the current `Projects.edit` permission for both archive and restore; the canonical independent `Projects.archive` / `Projects.restore` permission contract and UI parity remain outstanding under DEC-013 and the related dependencies. PMS-SEC-014 remains OPEN; TST-SEC-009 remains NOT_STARTED. No lifecycle transition, live endpoint, spreadsheet, permission row or deployment was accessed.

### 10.18 PMS-SEC-026 — approval-stage action separation and UI grant gating (2026-12-19)

Further corrected `Governance.gs` `apiRecordChangeApproval()` so authorization is selected from persisted stage existence and requested transition, rather than requested status alone:

- A new stage is permitted only with `Status=Pending` and requires `Approvals.create`.
- An existing pending stage update/delegation requires `Approvals.edit`.
- A decision on an existing pending stage requires `Approvals.approve`.
- Creating a new stage directly as Approved, Rejected or Skipped is rejected before persistence.
- Existing immutable-decision, assignee/role, stage-order, requester-versus-approver, Project scope, audit and Administrator Skip-with-reason safeguards remain in the path.

The Change Management approval-stage form now derives Pending and decision options from the caller's `Approvals.create`, `Approvals.edit` and `Approvals.approve` grants rather than the unrelated `Change_Management.create` flag. The Skip reason is included in the submitted payload. This UI adjustment covers the Change Approval stage form only; other Governance forms and the broader per-form parity scope remain open.

Added source-contract regressions in `tests/security_rpc_target_controls.test.js` for backend action selection and UI grant gating. The test suite initially failed because the new UI regression assertion searched the renderer body for a payload field owned by the separate submit handler; the assertion was corrected to inspect `submitGovernanceForm_()`. Complete offline Node.js repository regression then passed on exact source/test commit `67ae525029e71633cadf4c97629539076eb785df` in GitHub Actions run [50482594777](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50482594777). PMS-SEC-026 remains OPEN and TST-SEC-016 remains NOT_STARTED; this source correction is not behavioral/isolated TEST acceptance. No live endpoint, spreadsheet, permission row or deployment was accessed.

### 10.17 PMS-SEC-026 — requester/approver segregation source correction (2026-12-19)

Current-source correction: `apiRecordChangeApproval()` now compares the authenticated decision actor against the persisted parent Change Request `Requested_By` identity for `Approved` and `Rejected` decisions. It fails closed if either identity is blank and rejects a requester attempting to approve or reject their own request. The guard executes after the parent Change Request is loaded and before stage validation/write. The check does not trust caller-supplied requester identity. Administrator Skip remains a separate reason-required path and is not treated as an approval/rejection.

Added a source-contract regression in `tests/security_rpc_target_controls.test.js` to assert the stored-requester lookup, nonblank identities, self-decision denial and pre-write ordering. GitHub Actions run [50482216721](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50482216721) passed the complete repository offline Node.js test suite on exact source/test HEAD `eae1c62561a10e35b4ab9154f92a21e130ef1194`.

This correction addresses only the requester/approver self-decision gap in PMS-SEC-026. It does not close the finding: stage Create/Edit/Approve separation, UI action parity, actual behavior and isolated TEST evidence remain outstanding. PMS-SEC-026 remains OPEN; the linked acceptance scenario remains NOT_STARTED; WP-02 remains AUDITING. No live endpoint, spreadsheet, permission row, deployment or environment was accessed.



### 10.16 DEP-102 — versioned legacy preflight input contract proposed (2026-12-19)

Created `WP02_LEGACY_PERMISSION_PREFLIGHT_INPUT_CONTRACT_V1.md` as a repository-local proposal. It pins the ten-column ordered legacy physical schema, seven roles, 27 source resource keys and seven actions to the reviewed source revision. It proposes an empty alias registry with deliberately conservative role/resource matching; keeps all legacy resource/action applicability UNRESOLVED rather than projecting DEC-019's target matrix; defines a typed frozen-snapshot envelope, row-order-sensitive SHA-256 fingerprint rules, stable diagnostic ordering, Administrator-row diagnostic-only semantics and a BLOCKED migration-readiness outcome while applicability remains unresolved.

This is explicitly PROPOSED and requires design review. It is not an approved alias/applicability policy, migration map or runtime authorization model. No validator, test, source code or live data was changed. DEP-102 remains OPEN; WP-02 remains AUDITING. Next: review/approve or amend the seven proposal decisions in section 9, then implement the pure validator and golden hash tests only against the approved contract. Keep target Assignment-scoped grants separate.
# WP-02 Finding, Acceptance and Cross-Package Traceability Crosswalk

**Date:** 2026-12-19  
**Authoritative branch:** `modernization/control-baseline`  
**Initial branch-wide review HEAD:** `7a1a091de640005a6be68a1d79c1bf77d19e02bf`  
**Latest tested source/test commit:** `cc07479de4c095a65258929550f4408efb9754e4`  
**Status:** TRACEABILITY DRAFT — source/register statuses unchanged

## 1. Purpose and non-duplication rule

This crosswalk consolidates existing branch evidence for WP-02. It is not a new security audit, does not replace the authoritative CSV registers, and does not close findings, scenarios or dependencies. Its purpose is to prevent another session from repeating completed source inventories, permission design work, PMO classification, RPC implementation or existing offline tests.

The authoritative registers remain:
- `MASTER_AUDIT_REGISTER.csv`
- `TEST_AND_ACCEPTANCE_REGISTER.csv`
- `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv`

All identifiers, origins, affected-package strings, blank statuses and test assignments below are transcribed from those registers. No owner or relationship is inferred.

## 2. Existing branch work to reuse

| Existing artifact / implementation | Work already present | Reuse boundary |
|---|---|---|
| `ROLE_PERMISSION_CONTRACT_AUDIT.md` | Role permission resolver/seed audit; target Assignment-scoped grant contract; source workbook inventory and action disposition | Do not repeat the permission design or infer grants from roles |
| `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` | Extensive endpoint, page, UI, lifecycle, composite reader, export, PMO and action-gate census | Revalidate only exact current-source deltas |
| `CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md` | Canonical target resource namespace and legacy alias findings | DEC-014 namespace remains binding |
| `USER_IDENTITY_AND_PERMISSION_AUDIT.md` | User_ID, Project Assignment, role snapshot and identity contract | Reuse exact identity invariants; do not remap by email |
| `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` and `PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv` | DEC-019 PMO View/Export unions, system-only boundaries, blocked/deferred capabilities | Do not add PMO resources/actions or enable dispatch/publication |
| `CLIENT_PRESENTATION_AUDIT.md` | Current-source bearer reader, management metadata, token lifecycle and configured-database binding review | Reuse; token lifecycle remains deferred and database binding is a separate package handoff |
| `PERMISSION_GRANT_MIGRATION_CONTRACT.md` | Assignment_ID-scoped migration prerequisites, source exception handling and fail-closed mapping | Actual source-row mapping remains WP-04 and authorized TEST gated |
| `ROLE_PERMISSION_PREFLIGHT_SPEC.md` | Deterministic read-only permission snapshot preflight | Not implemented against a live environment; no source rows were read |
| `RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv` | 108-row endpoint authorization draft and source/target mapping | Now matches the 108-endpoint private allowlist; the previously omitted `apiExportUnifiedPmoDigest` row was added in this tranche |
| `RPC_SECURITY_OFFLINE_CORRECTION_SCOPE.md` | Request ingress validation, replay, Change Set, PMO and derived-write implementation history | Historical counts in older sections are not current counts |
| `WP01_WP02_TARGETED_IMPACT_REVIEW.md` | Cross-package identity, ownership, import isolation and governance safeguards | Reuse as WP-01 handoff; no duplicate identity audit |

## 3. Current source and offline evidence boundary

The initial branch-wide compare from source/test commit `4abdbfc1891662c615bd9b5ba91345d2eab36071` to review HEAD `7a1a091de640005a6be68a1d79c1bf77d19e02bf` showed 46 documentation-only commits. This tranche then changed `Security.gs` and added `tests/security_rpc_response_contract.test.js`; current `Security.gs` blob is `184ac4e0b1f370a3d38c6acffd7bd4d99421bd12` and the new test blob is `35d61a2ade5f80969349c61ba9b7802594c56915`. GitHub Actions run [50467099178](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50467099178) completed SUCCESS on exact source/test commit `cc07479de4c095a65258929550f4408efb9754e4` and ran every repository test file. Subsequent commits to the current branch head are documentation-only. This is offline regression evidence, not live Apps Script/Sheets acceptance.

Focused existing test suites present on the branch:

| Test file | Existing test count | Coverage to reuse |
|---|---:|---|
| `tests/project_assignment_identity.test.js` | 18 | Exact User_ID, active assignment lifecycle, duplicate identities, email mismatch, session identity, Project archive and Task assignee references |
| `tests/security_rpc_ingress_contract.test.js` | 20 | Direct wrapper/legacy dispatcher/v2 schema validation, Project scope, completed replay authorization and current-record response checks |
| `tests/security_rpc_target_controls.test.js` | 14 | Change Set per-operation preflight, trusted Administrator system gates, PMO View/Export, presentation redaction and derived writes |
| `tests/security_evm_replay.test.js` | 13 | EVM mutation replay, current authorization, exact source/record checks and independent review |
| `tests/security_governance_replay.test.js` | 5 | Meeting and Change Request replay ownership/state/response checks |
| `tests/security_rpc_response_contract.test.js` | 7 | Full private response-schema parity and nine formerly missing endpoint response contracts |
| **Total** | **77** | Existing focused source-contract/offline regression coverage; not live TEST evidence |

### 3.1 Exact current API/replay inventory correction

A fresh exact parse of the current `Security.gs` constants gives:

- Private API allowlist: **108 unique endpoints** (not 107 in older audit text).
- Request schema: **110 endpoint entries**, including the two additional `apiLoginWithPassword` and `apiLogout` entries.
- Response schema: **109 entries**, including public `apiGetPublishedClientDeckByToken`.
- Private allowlisted endpoints without an endpoint-specific response schema: **0**. All nine previously missing endpoints now have schemas.
- Durable idempotent mutation endpoints: **60**; explicit approved completed-replay policies: **29**; the remaining **31** stay fail-closed.
- `TST-API-001` was corrected to name the nine baseline omissions. New `tests/security_rpc_response_contract.test.js` adds seven tests for 108/108 private allowlist response-schema coverage, all nine endpoint contracts, strict field types and Google-login legacy failure handling. Full offline Actions run [50467099178](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50467099178) passed on exact test HEAD `cc07479de4c095a65258929550f4408efb9754e4`. TST-API-001 remains NOT_STARTED pending formal acceptance review; no live TEST evidence is claimed.

The endpoint authorization crosswalk now has 108 unique endpoint rows matching the 108 private allowlist names; the missing `apiExportUnifiedPmoDigest` row was added with its exact nine-source Export union and DEC-019 no-dispatch boundary. The 29 replay-policy count agrees with `WP02_BASELINE_ASSESSMENT.md` §10. Older RPC audit sections reporting 20/40 or 21/39 are historical checkpoints and must not be used as current coverage.

## 4. Master Audit finding assignments — 30

The table preserves the register status exactly. “BLANK” means the source status cell is empty and is not a proposed status. Test IDs are shown only where the finding's own registered acceptance-criteria cell explicitly names them; absence of an ID here is not permission to invent a mapping.

| Finding ID | Register status | Severity field | Evidence status | Explicit test ID(s) in finding row |
|---|---|---|---|---|
| PMS-SEC-001 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | TST-SEC-001 |
| PMS-SEC-002 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | TST-SEC-001 |
| PMS-SEC-003 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | TST-SEC-001 |
| PMS-SEC-004 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | TST-SEC-001 |
| PMS-SEC-005 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | TST-SEC-024 |
| PMS-SEC-007 | DESIGN_REQUIRED | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-008 | BLANK — unresolved | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-009 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | TST-SEC-004 |
| PMS-SEC-010 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | TST-SEC-005 |
| PMS-SEC-011 | OPEN | CRITICAL | VERIFIED_CURRENT_SOURCE | TST-SEC-006 |
| PMS-SEC-012 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | TST-SEC-007 |
| PMS-API-002 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | TST-API-001 |
| PMS-API-004 | BLANK — unresolved | MEDIUM | VERIFIED_CURRENT_SOURCE | TST-API-003 |
| PMS-API-006 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | TST-API-004 |
| PMS-SEC-013 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | TST-SEC-008 |
| PMS-SEC-014 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | TST-SEC-009 |
| PMS-SEC-015 | OPEN | LOW | VERIFIED_CURRENT_SOURCE | TST-SEC-017 |
| PMS-SEC-016 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-API-008 | OPEN | LOW | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-017 | OPEN | LOW | VERIFIED_CURRENT_SOURCE | TST-SEC-019 |
| PMS-SEC-018 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-019 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-020 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-021 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-022 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-023 | OPEN | REGISTER FIELD EXCEPTION — raw value not normalized | VERIFIED_CURRENT_SOURCE | TST-SEC-013 |
| PMS-SEC-024 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-025 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | TST-SEC-015 |
| PMS-SEC-026 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-AUD-003 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | TST-SEC-013 |

**Register count:** 30 WP-02 finding assignments. Statuses: OPEN=25; DESIGN_REQUIRED=1; BLANK=4.

**Known register field exception:** the `PMS-SEC-023` severity cell contains the raw text `HIGH A 28×9 applicability baseline and assignment-scoped migration contract are now documented; target applicability remains a proposal and exact Assignment_ID migration/endpoint reconciliation remains open.`, rather than a single valid severity value. Preserve it as a source-register integrity exception; do not repair it by guessing. The finding status itself is `OPEN`.

## 5. Acceptance scenario assignments — 25

All statuses below are copied from the Test and Acceptance Register. The register has no named individual test-owner or live-TEST-owner columns; no person-level owner is inferred here.

| Test ID | Registered work-package string | Scenario | Status |
|---|---|---|---|
| TST-SEC-001 | WP-02 | Administrator grants and revokes supported module actions | NOT_STARTED |
| TST-SEC-002 | WP-02 | Non-Administrator accesses unassigned project despite module grant | NOT_STARTED |
| TST-REF-007 | WP-02/WP-03/WP-05 | Canonical actor identity and legacy Actor_ID reconciliation | NOT_STARTED |
| TST-REF-008 | WP-02/WP-03/WP-04 | Project assignment User_ID and User_Email identity consistency | NOT_STARTED |
| TST-REF-011 | WP-02/WP-03/WP-05 | Progress Log submitter ownership and delegated authoring | NOT_STARTED |
| TST-GOV-002 | WP-02/WP-05/WP-08 | Document revision approval segregation | NOT_STARTED |
| TST-SEC-003 | WP-02/WP-05/WP-07/WP-08 | Client Presentation token revocation and expiry | NOT_STARTED |
| TST-SEC-004 | WP-02/WP-03/WP-05/WP-08 | Role permission composite identity uniqueness | NOT_STARTED |
| TST-SEC-005 | WP-02/WP-05/WP-06/WP-08 | PMO snapshot capture and read remain blocked under DEC-019 | NOT_STARTED |
| TST-SEC-006 | WP-02/WP-04 | Public migration entry-point authentication and TEST isolation | NOT_STARTED |
| TST-SEC-007 | WP-02/WP-05/WP-07/WP-08 | Client presentation bearer-token disclosure by view-only roles | NOT_STARTED |
| TST-API-001 | WP-02/WP-03/WP-08 | Private API response-schema coverage and failure-envelope parity | NOT_STARTED |
| TST-API-003 | WP-02/WP-05/WP-06/WP-08 | PMO digest email dispatch remains blocked under DEC-019 | NOT_STARTED |
| TST-API-004 | WP-02/WP-03/WP-05/WP-08 | Archive and progress-review Boolean argument validation across RPC entry paths | NOT_STARTED |
| TST-SEC-008 | WP-02/WP-03/WP-05/WP-08 | Current authorization before completed idempotent replay | NOT_STARTED |
| TST-SEC-009 | WP-02/WP-05/WP-08 | Archived Project ordinary update versus lifecycle restore authorization | NOT_STARTED |
| TST-SEC-010 | WP-02/WP-03/WP-08 | Read-only Role_Permissions preflight determinism and fail-closed diagnostics | NOT_STARTED |
| TST-REF-014 | WP-02/WP-03/WP-05/WP-06/WP-07 | Event-time actor snapshot provenance and preservation | NOT_STARTED |
| TST-SEC-011 | WP-02/WP-03/WP-05/WP-07 | Project assignment role snapshot and compatibility alias parity | NOT_STARTED |
| TST-SEC-012 | WP-02/WP-03/WP-04/WP-05/WP-08 | User profile, credential and session lifecycle integrity | NOT_STARTED |
| TST-REF-015 | WP-02/WP-03/WP-04/WP-05/WP-08 | Project assignment lifecycle flag, actor and timestamp integrity | NOT_STARTED |
| TST-SEC-013 | WP-02/WP-03/WP-05/WP-06/WP-07/WP-08 | Canonical permission resource namespace and per-entity lifecycle grants | NOT_STARTED |
| TST-SEC-014 | WP-02/WP-03/WP-05/WP-08 | Change Set operation-level resource authorization | NOT_STARTED |
| TST-SEC-015 | WP-01/WP-02/WP-03/WP-05/WP-07/WP-08 | Derived progress write authorization policy | NOT_STARTED |
| TST-SEC-016 | WP-02/WP-05/WP-07/WP-08 | Change Approval stage Create/Edit/Approve separation | NOT_STARTED |

**Count:** 25 acceptance scenario assignments involving WP-02. All remain NOT_STARTED. Existing offline source-contract tests are supporting evidence only; they do not automatically complete the registered scenarios, particularly those requiring live TEST.

## 6. Cross-work-package dependencies — 23

The exact origin and affected-package values are retained, including the unresolved and combined origins. Scenario IDs are copied from the registered XWP row.

| XWP ID | Originating package (exact) | Affected packages (exact) | Status | Registered acceptance scenario IDs |
|---|---|---|---|---|
| XWP-001 | WP-03 | WP-01\|WP-02\|WP-05\|WP-06 | OPEN | TST-SCH-001;TST-SCH-002;TST-MIG-001;TST-MIG-002;TST-HIE-001;TST-SEC-001;TST-SEC-010 |
| XWP-004 | WP-03 | WP-02\|WP-05 | OPEN | TST-SEC-002;TST-REF-003;TST-REF-004;TST-REF-008;TST-REF-012;TST-REP-007;TST-REP-008;TST-GOV-006;TST-HIE-001;TST-REF-014;TST-SEC-011 |
| XWP-005 | WP-02 | WP-01\|WP-03\|WP-05\|WP-07 | OPEN | TST-SEC-001;TST-SEC-002;TST-SEC-004;TST-SEC-010;TST-SEC-011 |
| XWP-007 | WP-01\|WP-03 | WP-02\|WP-05\|WP-07 | OPEN | TST-SEC-001;TST-SEC-010;TST-UI-001 |
| XWP-008 | WP-03 | WP-01\|WP-02\|WP-04\|WP-08 | OPEN | TST-REF-003;TST-MIG-003;TST-MIG-004;TST-DEP-001 |
| XWP-012 | WP-03 | WP-01\|WP-02\|WP-04\|WP-05\|WP-08 | OPEN | TST-REF-003;TST-REF-004;TST-REF-005;TST-REF-007;TST-REF-008;TST-REF-009;TST-REF-010;TST-REF-011;TST-REF-013;TST-REF-014;TST-SEC-011;TST-SEC-012;TST-REF-015 |
| XWP-013 | WP-03 | WP-02\|WP-04\|WP-05\|WP-08 | OPEN | TST-REF-006;TST-REF-007;TST-AUD-001;TST-SEC-008;TST-REP-009;TST-REF-014 |
| XWP-015 | UNRESOLVED | WP-02\|WP-03\|WP-05\|WP-08 | OPEN | TST-DOC-001;TST-GOV-002;TST-GOV-007;TST-REF-002;TST-REF-003 |
| XWP-023 | WP-02 | WP-05\|WP-07\|WP-08 | OPEN | TST-SEC-003 |
| XWP-024 | WP-02 | WP-03\|WP-05\|WP-08 | OPEN | TST-SEC-004;TST-SEC-010 |
| XWP-025 | WP-02 | WP-03\|WP-05\|WP-06\|WP-08 | OPEN | TST-SEC-005;TST-REP-006;TST-REP-007;TST-REP-008;TST-REF-007 |
| XWP-033 | WP-04 | WP-02\|WP-03\|WP-05\|WP-08 | OPEN | TST-SEC-006;TST-MIG-003;TST-MIG-004;TST-DEP-001 |
| XWP-035 | WP-02 | WP-05\|WP-07\|WP-08 | OPEN | TST-SEC-007;TST-SEC-003 |
| XWP-036 | WP-02 | WP-03\|WP-04\|WP-05\|WP-08 | OPEN | TST-API-001 |
| XWP-038 | WP-02 | WP-05\|WP-06\|WP-08 | OPEN | TST-API-003 |
| XWP-039 | WP-02 | WP-03\|WP-05\|WP-08 | OPEN | TST-API-004 |
| XWP-049 | WP-02 | WP-03\|WP-05\|WP-08 | OPEN | TST-SEC-008;TST-AUD-001 |
| XWP-051 | WP-02 | WP-05\|WP-07\|WP-08 | OPEN | TST-SEC-001;TST-SEC-002;TST-SEC-004;TST-SEC-009;TST-SEC-010;TST-SEC-011 |
| XWP-052 | WP-02 | WP-05\|WP-08 | OPEN | TST-SEC-009;TST-SEC-001 |
| XWP-061 | WP-02 | WP-03\|WP-05\|WP-06\|WP-07\|WP-08 | OPEN | TST-SEC-013 |
| XWP-062 | WP-02 | WP-03\|WP-05\|WP-07\|WP-08 | OPEN | TST-SEC-014 |
| XWP-063 | WP-02 | WP-01\|WP-03\|WP-05\|WP-07\|WP-08 | OPEN | TST-SEC-015 |
| XWP-064 | WP-02 | WP-05\|WP-07\|WP-08 | OPEN | TST-SEC-016 |

**Count:** 23 dependency records involving WP-02; all remain OPEN. Preserve:
- `XWP-015` originating package = `UNRESOLVED`.
- `XWP-007` originating package = `WP-01\|WP-03`.
- Do not rewrite origin values to make WP-02 the sole origin.

The XWP semantic-mapping note explicitly names these finding IDs only:
- XWP-036 → PMS-API-002
- XWP-061 → PMS-SEC-023, PMS-AUD-003
- XWP-062 → PMS-SEC-024
- XWP-063 → PMS-SEC-025
- XWP-064 → PMS-SEC-026

No other finding-to-XWP links are asserted by this crosswalk. Where a relationship appears conceptually similar but the register does not explicitly identify it, it remains unlinked pending source-backed reconciliation.

## 7. Existing implementation versus remaining work

| Area | Existing implementation/evidence | Still open / not accepted |
|---|---|---|
| Assignment identity | Strict exact User_ID + active/unique Assignment validation; 18 focused tests | Full consumer-by-consumer evidence and registered scenario closure |
| RPC ingress/response | Direct wrappers, legacy dispatcher and v2 dispatcher use request-schema validation; all 108 private allowlisted endpoints now have response schemas; seven new response-contract tests pass in full offline CI | Nested request semantic completeness and formal TST-API-001 acceptance remain open |
| Completed replay | Current actor/session refresh and endpoint-specific authorization policy; 29 policies; unapproved endpoints fail closed | 31 endpoints remain fail-closed; policy completeness and registered TST-SEC-008 evidence |
| Change Set | Per-operation canonical resource/action preflight and seven-domain test coverage | Registered scenario closure and downstream interface parity |
| System/PMO | Trusted Administrator gates, exact PMO View/Export separation, deferred dispatch/snapshot/escalation/publication | Reconcile legacy scenario expectations to DEC-019 before changing any blocked capability |
| Client Presentation | Generation blocked; ordinary metadata redacts bearer values | Public bearer endpoint expiry/revocation and legacy published-deck lifecycle remain open/deferred |
| Resource/action matrix | Binding 28×9 applicability matrix and DEC-019 endpoint disposition | Current runtime still 27 resources/seven actions; grant editor and Assignment-scoped runtime implementation remain outstanding |
| Export controls | Unified PMO Digest has separate source Export preflight | Schedule CSV and other client-side report/clipboard/print paths still require exact source Export checks |
| Approval/derived writes | Current source has some canonical derived-write and replay safeguards | Project Controls approval, Change Approval stage Create/Edit/Approve separation and per-caller derived-write proof remain open |
| Migration entry | Public migration routine identified as unsafe; no live migration run | Internal auth/environment isolation and WP-04/WP-09 migration gates remain open |

### 7.1 DEC-019 scenario reconciliation completed where the binding scope is clear

`TST-API-003` / `XWP-038` now verify that manual and scheduled PMO digest email dispatch remain blocked before provider calls, with no email or dispatch-state write. `TST-SEC-005` / `XWP-025` now verify snapshot capture/read fail before spreadsheet access, with no metadata disclosure or historical-row mutation. Their IDs and NOT_STARTED/OPEN statuses remain unchanged.

`TST-SEC-003` / `XWP-023` still require token revocation/expiry, while DEC-019 defers the separate bearer-token lifecycle capability. Keep public-token lifecycle unresolved and do not add token-management endpoints without a separate approved decision.

## 8. Next WP-02 work, in order

1. Review the completed response-schema implementation and passing offline suite against TST-API-001; retain its NOT_STARTED status until formal acceptance evidence is reviewed.
2. Complete current-source bearer-token public-reader lifecycle review without enabling publication or token management.
3. Complete exact finding-to-scenario/test-assertion mapping for the 30 finding assignments, using existing source suites and XWP references; leave unproven relationships explicitly unmapped.
4. Complete the 23 XWP receiving-package handoff conditions and counterpart package interface obligations; preserve exact origins.
5. Reconcile TST-SEC-003/XWP-023 against DEC-019's deferred token lifecycle boundary.
6. Prepare WP-02 design closure only after all exit criteria in `WP02_BASELINE_ASSESSMENT.md` §7 are met.

## 9. Non-actions and evidence boundary

This crosswalk is repository-only. No application source, test, permission row, physical schema, spreadsheet, Apps Script deployment, TEST/DEVELOP/Production resource, migration, token, trigger, email or live data was changed or accessed. No register status, finding ID, test ID, dependency ID, origin or severity was changed. No additional paid service or operating cost was introduced.


## 10. Exact finding-to-acceptance mapping audit — 2026-12-19

This pass extracts only test IDs explicitly present in each finding's own `acceptance_criteria` cell in `MASTER_AUDIT_REGISTER.csv`. It does not infer a relationship from similar wording, component overlap, an XWP association or the existence of a test file. “UNMAPPED” means the finding's own register row names no acceptance scenario; it is a traceability gap, not permission to invent a test ID. Existing register statuses are unchanged.

| Finding ID | Exact registered acceptance scenario(s) | Mapping basis |
|---|---|---|
| PMS-SEC-001 | TST-SEC-001 | Explicit in finding acceptance criteria |
| PMS-SEC-002 | TST-SEC-001 | Explicit in finding acceptance criteria |
| PMS-SEC-003 | TST-SEC-001 | Explicit in finding acceptance criteria |
| PMS-SEC-004 | TST-SEC-001 | Explicit in finding acceptance criteria |
| PMS-SEC-005 | TST-SEC-024 | Explicit in finding acceptance criteria |
| PMS-SEC-007 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-008 | UNMAPPED | No test ID in finding acceptance criteria; status remains blank |
| PMS-SEC-009 | TST-SEC-004 | Explicit in finding acceptance criteria |
| PMS-SEC-010 | TST-SEC-005 | Master Audit acceptance criteria names deferred snapshot capture/read denial before storage access |
| PMS-SEC-011 | TST-SEC-006 | Finding acceptance criteria explicitly requires direct browser-call denial before spreadsheet access, owner/editor execution only against isolated TEST, and rejection of Production-bound targets |
| PMS-SEC-012 | TST-SEC-007 | Explicit in finding acceptance criteria |
| PMS-API-002 | TST-API-001 | Explicit in finding acceptance criteria |
| PMS-API-004 | TST-API-003 | Explicit in finding acceptance criteria; finding status remains blank |
| PMS-API-006 | TST-API-004 | Explicit in finding acceptance criteria |
| PMS-SEC-013 | TST-SEC-008 | Explicit in finding acceptance criteria; finding remains OPEN pending behavioral and isolated TEST acceptance |
| PMS-SEC-014 | TST-SEC-009 | Explicit in finding acceptance criteria |
| PMS-SEC-015 | TST-SEC-017 | Explicit in finding acceptance criteria |
| PMS-SEC-016 | TST-SEC-018 | Master Audit acceptance criteria names the eight-resource composite schedule Export scenario |
| PMS-API-008 | TST-SEC-008 | Finding acceptance criteria now explicitly names the registered replay/scope scenario |
| PMS-SEC-017 | TST-SEC-019 | Explicit in finding acceptance criteria |
| PMS-SEC-018 | TST-SEC-020 | Master Audit acceptance criteria names role-permission bootstrap denial before storage access |
| PMS-SEC-019 | TST-SEC-021 | Master Audit acceptance criteria names public fail-closed stubs and private owner/editor helpers |
| PMS-SEC-020 | TST-SEC-022 | Master Audit acceptance criteria now names the Deliverables/Approvals decision-outcome scenario |
| PMS-SEC-021 | TST-SEC-023 | Master Audit acceptance criteria now names the Progress approval and schedule-sync authorization scenario |
| PMS-SEC-022 | TST-SEC-013 | Master Audit acceptance criteria now explicitly names the canonical per-entity Archive/Restore authorization scenario |
| PMS-SEC-023 | TST-SEC-013 | Explicit in finding acceptance criteria; preserve malformed severity-cell exception |
| PMS-SEC-024 | TST-SEC-014 | Master Audit acceptance criteria now names seven-domain Change Set per-operation authorization |
| PMS-SEC-025 | TST-SEC-015 | Explicit in finding acceptance criteria |
| PMS-SEC-026 | TST-SEC-016 | Master Audit acceptance criteria now names approval-stage Create/Edit/Approve separation and UI parity |
| PMS-AUD-003 | TST-SEC-013 | Explicit in finding acceptance criteria |

**Result (reconciled 2026-12-20):** 28 of 30 finding rows explicitly name at least one acceptance scenario; 2 of 30 remain unmapped at the finding-row level. The 22 distinct scenario IDs are TST-API-001, TST-API-003, TST-API-004, TST-SEC-001, TST-SEC-004, TST-SEC-005, TST-SEC-006, TST-SEC-007, TST-SEC-008, TST-SEC-009, TST-SEC-013, TST-SEC-014, TST-SEC-015, TST-SEC-016, TST-SEC-017, TST-SEC-018, TST-SEC-019, TST-SEC-020, TST-SEC-021, TST-SEC-022, TST-SEC-023 and TST-SEC-024. TST-SEC-001 is shared by three findings; TST-SEC-013 is shared by three findings (PMS-SEC-022, PMS-SEC-023 and PMS-AUD-003). The two remaining unassigned policy gaps are PMS-SEC-007 (delegated Progress Log authoring conflict) and PMS-SEC-008 (DEC-019-deferred bearer-token lifecycle). These are traceability assignments only; all referenced acceptance scenarios retain their existing NOT_STARTED status until the full evidence requirements are met.

### 10.1 Exact XWP semantic finding links

The XWP register's own semantic_mapping_note explicitly identifies only these finding relationships:
- XWP-036 → PMS-API-002
- XWP-061 → PMS-SEC-022, PMS-SEC-023 and PMS-AUD-003
- XWP-062 → PMS-SEC-024
- XWP-063 → PMS-SEC-025
- XWP-064 → PMS-SEC-026

All other conceptual relationships remain unasserted by the register. In particular, do not convert scenario overlap into finding-to-XWP linkage. Preserve XWP-015 origin `UNRESOLVED` and XWP-007 origin `WP-01|WP-03`.

### 10.2 Evidence distinction

The six focused offline security suites (77 tests) are implementation/source-contract evidence. The 25 registered acceptance scenarios remain NOT_STARTED, including the scenarios with existing offline test support. Do not mark a scenario complete based only on suite presence or an offline CI pass. Live TEST evidence remains reserved for WP-09 and separately authorized actions.

### 10.3 Remaining exact mapping work

For each of the 18 unmapped finding rows, a proposed scenario link must be supported by a deliberate register amendment and a matching assertion specification. Before proposing any ID, inspect the full finding, existing scenario's expected result/evidence fields, source implementation and current tests. If the existing scenario does not cover the finding's full required behavior, create a new scenario only through the programme's controlled register process; do not overload an unrelated scenario. Preserve all blank statuses and the PMS-SEC-023 severity-cell integrity exception.


## 11. Receiving-package handoff decomposition — 2026-12-19

This section decomposes each of the 23 registered XWP records into a concrete receiving-package interface, using the package definitions in `WORK_PACKAGE_RECONCILIATION.md` and the exact affected-package strings in the XWP register. It is a handoff checklist, not a claim that a receiving package has accepted the dependency. All 23 XWP statuses remain OPEN. No origin or affected-package value is changed.

### 11.1 Package-level deliverable definitions

| Receiving package | Named deliverable required at handoff | Evidence/acceptance interface |
|---|---|---|
| WP-01 | Canonical five-level hierarchy and typed identity/resource mapping | `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md`, `WP01_HIERARCHY_CONSUMER_MATRIX.md`; exact entity/Project ownership and immediate-parent invariants |
| WP-03 | Canonical field, key, FK, schema/manifest and audit contract | Approved target dictionary/relationship register, `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json`, schema validator and consumer-to-field parity |
| WP-04 | Source-to-target mapping, preservation, exception/quarantine and read-only preflight package | `MIGRATION_PLAN.md`, `DATABASE_IMPORT_PREFLIGHT_AUDIT.md`, `PERMISSION_GRANT_MIGRATION_CONTRACT.md`; no inferred IDs or source mutation |
| WP-05 | Backend authorization/workflow contract and deterministic enforcement/recovery tests | Exact resource/action, Project/record ownership, lifecycle, transaction/read-back and fail-closed behavior for each endpoint/workflow |
| WP-06 | Composite read/report/export source contract and all-or-nothing authorization | Source-by-source View/Export union, no partial output, scoped data provenance and DEC-019 no-dispatch boundary |
| WP-07 | UI navigation/form/action-control parity contract | Active UI route/form/control visibility matches configured resource/action flags and direct backend denial; no role-only substitutes |
| WP-08 | Offline regression and deployment-readiness evidence package | Deterministic contract tests, full offline CI, test fixtures, environment readiness, security review, operational/rollback procedures; no live TEST acceptance claim |

Where a named WP-05/WP-06/WP-07 package artifact has not yet been established, the deliverable above is the required receiving interface, not a claim that an artifact already exists. WP-08 remains offline/readiness only; WP-09 alone owns separately authorized live TEST acceptance.

### 11.2 XWP receiving-package handoff matrix

| XWP ID | Exact origin | Exact affected packages | Receiving-package deliverables required (excluding WP-02's own contribution) |
|---|---|---|---|
| XWP-001 | WP-03 | WP-01|WP-02|WP-05|WP-06 | WP-01 hierarchy/resource mapping; WP-05 canonical consumer adapters; WP-06 report/export identifier parity |
| XWP-004 | WP-03 | WP-02|WP-05 | WP-05 Project ownership and same-Project reference enforcement |
| XWP-005 | WP-02 | WP-01|WP-03|WP-05|WP-07 | WP-01 canonical resource semantics; WP-03 grant schema/keys; WP-05 backend enforcement; WP-07 permission-aware UI |
| XWP-007 | WP-01|WP-03 | WP-02|WP-05|WP-07 | WP-05 explicit route/endpoint mapping; WP-07 canonical navigation and module terminology |
| XWP-008 | WP-03 | WP-01|WP-02|WP-04|WP-08 | WP-01 logical identity compatibility; WP-04 isolated import preflight/exception/rollback design; WP-08 import contract regression/readiness |
| XWP-012 | WP-03 | WP-01|WP-02|WP-04|WP-05|WP-08 | WP-01 actor/assignment identity invariant; WP-04 historical assignment/identity exceptions; WP-05 exact actor/assignee enforcement; WP-08 identity/lifecycle regression |
| XWP-013 | WP-03 | WP-02|WP-04|WP-05|WP-08 | WP-04 historical actor/ledger mapping exceptions; WP-05 request/replay/audit scope consistency; WP-08 event/provenance regression |
| XWP-015 | UNRESOLVED | WP-02|WP-03|WP-05|WP-08 | WP-03 document/audit identity fields; WP-05 document revision/approval ownership; WP-08 document/segregation regression. Origin remains unresolved and must not be inferred. |
| XWP-023 | WP-02 | WP-05|WP-07|WP-08 | WP-05 deferred bearer-reader security boundary; WP-07 token redaction/no publication UI; WP-08 future lifecycle tests only after separate decision. Lifecycle remains deferred. |
| XWP-024 | WP-02 | WP-03|WP-05|WP-08 | WP-03 Role_Permissions identity/uniqueness diagnostic contract; WP-05 deterministic fail-closed resolver; WP-08 duplicate/unknown-row regression |
| XWP-025 | WP-02 | WP-03|WP-05|WP-06|WP-08 | WP-03 snapshot storage remains absent/deferred; WP-05 capture/read blocked before data access; WP-06 no snapshot-derived reporting/export; WP-08 blocked/no-side-effect regression |
| XWP-033 | WP-04 | WP-02|WP-03|WP-05|WP-08 | WP-03 import-target schema/binding contract; WP-05 trusted entry-point guard; WP-08 unauthenticated/non-Administrator/target-isolation regression |
| XWP-035 | WP-02 | WP-05|WP-07|WP-08 | WP-05 public reader and management metadata redaction; WP-07 View-only UI redaction; WP-08 current public reader boundary regression. Do not add lifecycle capability under DEC-019. |
| XWP-036 | WP-02 | WP-03|WP-04|WP-05|WP-08 | WP-03 typed response contract/schema parity; WP-04 import/exception API response contract; WP-05 endpoint response validation; WP-08 full offline contract regression |
| XWP-038 | WP-02 | WP-05|WP-06|WP-08 | WP-05 manual/scheduled dispatch blocked before side effects; WP-06 no email/dispatch state or digest integration; WP-08 blocked/no-side-effect regression |
| XWP-039 | WP-02 | WP-03|WP-05|WP-08 | WP-03 typed Boolean request-field contract; WP-05 all RPC ingress paths reject coercion before side effects; WP-08 cross-entry-path regression |
| XWP-049 | WP-02 | WP-03|WP-05|WP-08 | WP-03 request-ledger actor/scope field contract; WP-05 current authorization and actor/Project/payload replay checks; WP-08 revoked/out-of-scope replay regression |
| XWP-051 | WP-02 | WP-05|WP-07|WP-08 | WP-05 exact endpoint/action gates; WP-07 page/form/button and archived Restore parity; WP-08 UI/backend grant matrix regression |
| XWP-052 | WP-02 | WP-05|WP-08 | WP-05 archived Project write/restore lifecycle enforcement; WP-08 negative/positive lifecycle regression |
| XWP-061 | WP-02 | WP-03|WP-05|WP-06|WP-07|WP-08 | WP-03 canonical resource/action and grant/event schema; WP-05 lifecycle/audit enforcement; WP-06 schedule/export resource mapping; WP-07 canonical navigation/control mapping; WP-08 28×9 and lifecycle regression |
| XWP-062 | WP-02 | WP-03|WP-05|WP-07|WP-08 | WP-03 Change Set/journal typed identity contract; WP-05 atomic operation preflight/rollback; WP-07 approval and operation UI parity; WP-08 mixed-domain atomic-denial regression |
| XWP-063 | WP-02 | WP-01|WP-03|WP-05|WP-07|WP-08 | WP-01 derived progress semantics; WP-03 typed derived fields/relationships; WP-05 constrained recalculation and caller authorization; WP-07 explicit recalculation controls; WP-08 per-caller/field allowlist regression |
| XWP-064 | WP-02 | WP-05|WP-07|WP-08 | WP-05 stage Create/Edit/Approve state machine and segregation; WP-07 per-action approval controls; WP-08 role/action/state regression |

### 11.3 Handoff completion rule

A receiving package may accept an XWP only when its named deliverable exists, its interface matches the originating contract, and the registered acceptance scenario(s) have the required evidence. Where a scenario spans multiple packages, each package supplies its own interface evidence; WP-08 verifies offline integration, and WP-09 verifies live TEST only after its prerequisites and explicit authorization. A conceptual deliverable description alone does not close an XWP.

**Current handoff result:** decomposition recorded for all 23 XWPs. Receiving-package artifact/evidence review is still required; no dependency is closed, no acceptance scenario is completed, and no package status or gate is promoted.


### 10.4 Scenario-level coverage review for findings with blank finding-row links

The 19 “UNMAPPED” entries in §10 mean the finding's own Master Audit row has no test ID. A second review compared the full finding criteria against the registered scenario expected-result/evidence fields and the XWP register's explicit semantic links. The following nine additional crosswalk-level links are supported by direct scenario wording or an explicit XWP semantic mapping. They are documented here as traceability proposals; the authoritative finding rows are not amended in this tranche.

| Finding ID | Scenario link | Exact basis | Coverage disposition |
|---|---|---|---|
| PMS-SEC-004 | TST-SEC-001 | Scenario explicitly requires page visibility and action buttons in both templates to follow grants and direct endpoint authorization | Direct scenario coverage; full UI/backend parity still requires implementation and evidence |
| PMS-SEC-009 | TST-SEC-004 | Scenario explicitly rejects duplicate normalized Role_Name + Module_Name and unknown role/module identities before resolution/seed | Direct scenario coverage |
| PMS-SEC-010 | TST-SEC-005 | DEC-019-aligned scenario explicitly blocks snapshot capture/read before spreadsheet access and prevents metadata disclosure | Direct coverage of the currently deferred/no-side-effect boundary; does not approve future scoped snapshot reads |
| PMS-SEC-011 | TST-SEC-006 | Scenario explicitly tests direct browser invocation of runPMSecurityMigration and denial before spreadsheet access | Direct scenario coverage |
| PMS-SEC-012 | TST-SEC-007 | Scenario explicitly tests Projects View-only bearer-token disclosure and absence of Share_Token/shareUrl | Direct scenario coverage |
| PMS-API-008 | TST-SEC-008 | Scenario explicitly requires apiArchiveExecutionRecord's third positional Project_ID in Scope_Key/ledger Project_ID | Direct scenario coverage |
| PMS-SEC-022 | TST-SEC-013 | Scenario explicitly requires canonical per-entity Archive/Restore actions independent from Edit and no legacy WBS resource alias | Direct scenario coverage |
| PMS-SEC-024 | TST-SEC-014 | XWP-062 semantic mapping explicitly links PMS-SEC-024; TST-SEC-014 specifies seven-domain per-operation Edit/Delete authorization and atomic preflight | Explicit XWP-linked scenario coverage |
| PMS-SEC-026 | TST-SEC-016 | XWP-064 semantic mapping explicitly links PMS-SEC-026; TST-SEC-016 specifies approval-stage Create/Edit/Approve separation and UI parity | Explicit XWP-linked scenario coverage |

**Crosswalk-level result at this checkpoint:** 20 of 30 findings have a supported scenario link before controlled additions in §10.6. Ten gaps were identified; eight have now received dedicated NOT_STARTED acceptance scenarios TST-SEC-017 through TST-SEC-024. The two remaining policy gaps are PMS-SEC-007 and PMS-SEC-008. The Master Audit register still has only 11 finding rows with explicit IDs; no finding-row cells or statuses were changed.

### 10.5 Unmapped and conflicting scenario gaps

- **PMS-SEC-005:** Existing TST-SEC-002, TST-REF-008, TST-REF-015, TST-SEC-009 and TST-SEC-011 cover parts of Project scope, identity, assignment lifecycle, archived Project writes and role snapshots. New TST-SEC-024 consolidates the remaining duplicate/ambiguous assignment ledger, User deactivation/reactivation, exact Project reference and Sub-Task assignee preservation/validation assertions. It remains NOT_STARTED.
- **PMS-SEC-007:** TST-REF-011 currently expects delegated authoring, while the finding's required behavior rejects delegated authoring absent a separately approved contract. This is a substantive expectation conflict, not a safe mapping. Reconcile the binding authoring policy before linking or executing.
- **PMS-SEC-008:** TST-SEC-003 requires token revocation/expiry, while DEC-019 defers token lifecycle. Keep unmapped/deferred until a separate binding decision approves lifecycle scope.
- **PMS-SEC-015:** New TST-SEC-017 explicitly tests WBS Module ID/name omission when the caller lacks WBS Schedule View.
- **PMS-SEC-016:** New TST-SEC-018 explicitly tests all eight source Export grants and atomic denial for the nine-group composite schedule CSV.
- **PMS-SEC-017:** New TST-SEC-019 explicitly tests Project_Name redaction when Team_Workload View exists without Projects View.
- **PMS-SEC-018:** New TST-SEC-020 explicitly tests direct browser denial of initializeDefaultRolePermissions and the owner/editor-only, audited seed boundary.
- **PMS-SEC-019:** New TST-SEC-021 explicitly tests duplicate first-Administrator bootstrap function resolution and unique, owner-verified entry-point behavior.
- **PMS-SEC-020:** TST-SEC-016 covers Change Approval stage lifecycle, not Deliverables/Approvals registry decision outcomes. New TST-SEC-022 separately covers both registry decision transitions.
- **PMS-SEC-021:** TST-API-004 covers strict Boolean argument validation and TST-SEC-015 covers derived recalculation policy, but neither proves Progress.approve plus Project_Schedule.edit separation across both save/review schedule-sync paths. New TST-SEC-023 covers that exact dual-grant boundary.

No new test IDs are assigned here. The ten gaps require controlled acceptance-register changes or a separately approved policy reconciliation. All 25 existing WP-02 scenario statuses remain NOT_STARTED.


### 10.6 Controlled acceptance scenario additions — 2026-12-19

The Test and Acceptance Register now contains eight additional WP-02 acceptance scenarios. All new rows are explicitly NOT_STARTED. These IDs are now registered rather than proposed informally.

| Finding | New scenario | Purpose |
|---|---|---|
| PMS-SEC-005 | TST-SEC-024 | Assignment ledger uniqueness, stable User_ID, lifecycle and Sub-Task assignee invariants |
| PMS-SEC-015 | TST-SEC-017 | WBS reference metadata visibility under WBS_Schedule.view |
| PMS-SEC-016 | TST-SEC-018 | Eight-source Export preflight and atomic composite schedule CSV denial |
| PMS-SEC-017 | TST-SEC-019 | Projects.view gate for Team Workload Project_Name disclosure |
| PMS-SEC-018 | TST-SEC-020 | Browser denial and trusted owner/editor boundary for permission bootstrap |
| PMS-SEC-019 | TST-SEC-021 | Unique bootstrap function names and distinct owner-bound contracts |
| PMS-SEC-020 | TST-SEC-022 | Deliverables/Approvals decision outcome requires resource Approve |
| PMS-SEC-021 | TST-SEC-023 | Progress approval and Project_Schedule.edit dual authorization for schedule sync |

The additions do not alter existing test IDs, findings, dependency IDs or statuses. They do not claim that any source defect is fixed or any scenario has passed. TST-SEC-017–024 remain NOT_STARTED and require offline assertion implementation plus separately authorized isolated TEST evidence where specified.

**Remaining policy gaps:** PMS-SEC-007 remains unresolved because TST-REF-011's delegated-authoring expectation conflicts with the finding's no-delegation baseline; do not change either requirement without a binding decision. PMS-SEC-008 remains deferred under DEC-019 because TST-SEC-003 token lifecycle behavior is not approved. These are the only two findings from the ten-gap list without a new/complete scenario mapping; no capability is authorized by adding test coverage.


### 11.4 Receiving-package artifact existence and acceptance evidence check — 2026-12-19

The following check distinguishes an artifact's existence from completion of its receiving-package deliverable. It uses the current branch tree and the named artifacts below; it does not promote the receiving package's status or accept an XWP.

| Receiver | Existing branch artifacts verified | What the artifacts currently establish | Handoff disposition |
|---|---|---|---|
| WP-01 | `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md`, `WP01_HIERARCHY_CONSUMER_MATRIX.md`, `WP01_INDUSTRY_PRACTICE_CONFORMANCE.md`, `WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md` | Binding logical five-level architecture and downstream hierarchy/schedule/progress semantics; WP-01 is design-closed under DEC-029. | **DESIGN INTERFACE AVAILABLE.** Receiver implementation/consumer parity remains downstream work; no claim that all WP-01-related XWPs are closed. |
| WP-03 | `CANONICAL_TARGET_FIELD_DICTIONARY.csv`, `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`, `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json`, `CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md`, `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md`, `WP03_CORE_EXECUTION_FIRST_IMPLEMENTATION_PACKAGE.md` | Detailed schema/field/relationship design and a 14-table Core Execution vertical slice exist. Existing WP-03 audit states that the 14-table slice does not complete the full 47-table application schema and does not authorize physical initialization. | **PARTIAL DESIGN ARTIFACTS AVAILABLE.** Full canonical dictionary/manifest/consumer parity and approval evidence remain outstanding. |
| WP-04 | `MIGRATION_PLAN.md`, `DATABASE_IMPORT_PREFLIGHT_AUDIT.md`, `PERMISSION_GRANT_MIGRATION_CONTRACT.md` | Collision-safe staging, preservation, fail-closed exception rules and current import preflight gaps are documented. The plan states no migration is authorized/executed and no row-level source snapshot was available. | **DESIGN/PREFLIGHT ARTIFACTS AVAILABLE.** Row-level mapping, source snapshots, reviewed exception dispositions and TEST migration evidence are not available; no migration handoff accepted. |
| WP-05 | Current backend `Code.gs`, `Governance.gs`, `Security.gs`; existing focused offline tests and Core Execution service/adapter suites | Existing business workflows and partial authorization/transaction/replay safeguards are implemented and have offline source/contract evidence. Current WP-02 findings still identify open backend authorization/workflow defects (including PMS-SEC-020/021 and bootstrap exposure). | **IMPLEMENTATION EVIDENCE PARTIAL.** Required security/workflow corrections and full receiver acceptance are outstanding. |
| WP-06 | `DOCUMENT_REPORT_FINANCIAL_PROCUREMENT_AUDIT.md`, `EVM_AND_PMO_REPORTING_AUDIT.md`, `PROJECT_CONTROLS_REPORTING_AND_VALIDATION_AUDIT.md`, PMO permission matrix and endpoint authorization crosswalk | Source/report/export inventories and specific projection/authorization contracts exist. Composite schedule export and reference-data disclosure findings remain open; no integrated report/export acceptance evidence was found in this handoff check. | **AUDIT/CONTRACT ARTIFACTS AVAILABLE.** Source-specific authorization and integrated report/export assertions remain outstanding. |
| WP-07 | Current `index.html`, `ClientDeck.html`, UI/source audits and existing UI acceptance wording in TST-SEC-001/TST-SEC-016 | Active application UI and public deck viewer exist; several action/permission parity issues are already identified. New scenarios TST-SEC-017–023 require UI-facing controls to match backend grants where applicable. | **CURRENT UI AVAILABLE; PARITY NOT ACCEPTED.** Exact route/form/button behavior still requires implementation and offline regression. |
| WP-08 | Repository `tests/*.test.js`, `CORE_EXECUTION_APPS_SCRIPT_SHEETS_INTEGRATION_TEST_PLAN.md`, GitHub Actions run 50467099178 | Full offline Node suite passed on tested source/test commit `cc07479...`; integration plan explicitly states Apps Script/Sheets behavior was not executed and the plan is NOT EXECUTED. | **OFFLINE REGRESSION EVIDENCE AVAILABLE; READINESS PARTIAL.** No real Sheets integration, live TEST acceptance, migration or deployment evidence. |

#### 11.4.1 Handoff acceptance conclusion

- WP-01 supplies a closed logical design interface.
- WP-03, WP-04, WP-06 and WP-08 have useful planning/audit/test artifacts but do not yet meet their full receiving deliverable definitions.
- WP-05 has existing implementation but remains subject to open security/workflow corrections and acceptance evidence.
- WP-07 has an active UI but action-level parity is not accepted.
- No receiving package has formally accepted all relevant WP-02 dependencies in the authoritative XWP register.

This check does not alter the 23 XWP OPEN statuses, 33 WP-02 acceptance NOT_STARTED statuses, any Master Audit finding status or any package/gate status. It is a documented artifact-existence and evidence-boundary review only.


### 10.7 Consolidated scenario mapping status after controlled additions

After registering TST-SEC-017–TST-SEC-024, supported scenario mapping in this crosswalk covers **28 of 30** WP-02 findings. The two remaining policy gaps are:
- **PMS-SEC-007:** no-delegation authoring baseline conflicts with the current TST-REF-011 delegated-authoring expectation; requires a binding policy decision before changing either contract.
- **PMS-SEC-008:** token revoke/expire/rotate lifecycle remains deferred under DEC-019; TST-SEC-003 remains NOT_STARTED and must not be treated as authorization to implement lifecycle.

The Master Audit Register itself still contains explicit test IDs in only 11 of 30 finding-row acceptance-criteria cells; this is intentionally distinct from the broader crosswalk mapping. The Test and Acceptance Register now has 33 WP-02 scenario assignments, all NOT_STARTED. No finding, test, dependency, package or gate is closed by this traceability work.


### 10.8 Current-source correction detected — PMS-SEC-021

A current-branch source/test recheck found that the earlier PMS-SEC-021 finding description was stale for one specific requirement. `Code.gs` now contains `assertPermission_('Project_Schedule', 'edit', pid)` in both `apiSaveProgressLog` and `apiReviewProgressLog`, before the linked Activity `updateRecordById_` write. The existing offline suite `tests/security_rpc_target_controls.test.js` includes the source-contract assertion “Progress Log linked Activity synchronization requires Project Schedule edit before the Activity write,” checking both functions and ordering. The Master Audit finding description/recommendation were updated to record this correction; status remains OPEN.

This is source-presence and offline static-contract evidence only. TST-SEC-023 remains NOT_STARTED and still requires behavior-level tests for no-side-effect denial, both save/update/review paths, UI parity, exact same-Project leaf scope, audit/read-back and rollback. Do not claim the finding or scenario closed.


### 10.9 Current-source corrections — PMS-SEC-015 and PMS-SEC-017

Current Code.gs and new offline source-contract tests now verify two narrow reference-disclosure corrections:

- **PMS-SEC-015:** `apiGetProcurementFinancialData` and `apiGetTeamWorkloadData` now return no Module/WBS reference list unless the caller has the current source `WBS_Schedule.view` permission or trusted Administrator status. The restricted reference table is not read when denied. The existing `apiGetProjectReferenceNames` pattern is reused. The target resource remains canonical `Project_Schedule` under DEC-014; the current `WBS_Schedule` key is only a source-era runtime compatibility gate pending WP-03/WP-05 resource transition, not a target alias or dual grant.
- **PMS-SEC-017:** `apiGetTeamWorkloadData` reads Projects only when the caller has `Projects.view` or trusted Administrator status. Without that grant, Project_Name is omitted and Project_ID remains the label. Existing global/assigned Project workload scope is preserved.

Two new source-contract tests in `tests/security_rpc_target_controls.test.js` assert these gates. GitHub Actions run [50468950255](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50468950255) passed **281/281** tests on exact source/test commit `81b8458224a52628625c8759720ad3cde6b96dca`. This is offline regression only. TST-SEC-017 and TST-SEC-019 remain NOT_STARTED pending full behavioral, UI, cross-Project and isolated TEST evidence. PMS-SEC-015 and PMS-SEC-017 remain OPEN; source narratives were updated to reflect the correction.


### 10.10 Remaining current-source checks — composite export, bootstrap and approval boundaries

The following checks were repeated against the current source blobs after the two reference-disclosure corrections. These remain open implementation/handoff items:

| Finding | Current source recheck | Required receiving boundary |
|---|---|---|
| PMS-SEC-016 | `apiExportScopedDatasetCsv('schedule', ...)` still performs one `assertPermission_('WBS_Schedule', 'export', pid)` and then reads the nine configured schedule groups. It does not preflight the eight canonical resource Export grants before source reads. | WP-02 defines the all-source atomic Export policy; WP-03/WP-05 establish canonical resource keys and server grant checks; WP-06 owns the composite export source manifest/payload; WP-08 verifies each independently missing grant denies before reads. Do not add new legacy module keys or infer a source grant from another. |
| PMS-SEC-018 | `initializeDefaultRolePermissions()` remains a public global name for compatibility but is now inert: it throws immediately before PropertiesService, SpreadsheetApp, database access, permission-row reads or `seedDefaultPermissions_()`. Exact offline source-contract regression passed within Actions run 50570582385 (290/290). | The unsafe legacy seed is disabled, not replaced by an approved bootstrap. WP-02/WP-03/WP-05 must still define the canonical grant store, controlled/auditable bootstrap and separately authorized TEST target/owner boundary. TST-SEC-020 remains NOT_STARTED; no live function or permission row was invoked/read/changed. |
| PMS-SEC-019 | `FreshDatabaseAdminBootstrap.gs` and `InitialSetup.gs` still declare the same public `initializeFirstAdministrator` global function name with materially different signatures/contracts. No manifest/runtime file-order evidence was found to identify the effective declaration. | WP-02/WP-05 require distinct, unambiguous owner-bound bootstrap entry points; verify project function resolution only in separately authorized TEST, never Production. |
| PMS-SEC-020 | `apiSaveProjectControlRecord` still selects only Create or Edit from record-ID presence and persists the submitted payload; no independent Deliverables/Approvals Approve transition was found in this shared writer. | WP-05 must separate decision transition from generic create/edit and write only permitted decision fields; WP-07 mirrors exact action controls; WP-08 tests state/actor/audit and no-side-effect denials. |
| PMS-SEC-007 | Progress Log save source still accepts caller-supplied submitter display labels on non-Team-Member paths and can accept caller-supplied Approved_By outside the Approved path. The registered TST-REF-011 still specifies delegated authoring, conflicting with the finding's no-delegation baseline. | Binding policy reconciliation is required before changing TST-REF-011 or implementing author attribution. Preserve historical labels and do not map email-only rows to User_ID. |
| PMS-SEC-008 | Published bearer token remains usable by public reader while row status is PUBLISHED; lifecycle remains deferred under DEC-019. | No token revoke/rotate/expiry implementation until separate binding decision. TST-SEC-003 remains NOT_STARTED. |

PMS-SEC-021 is not listed as an outstanding source defect: its two current Progress Log paths now contain Project_Schedule.edit preflight before linked Activity writes, as documented in §10.8. Its finding remains OPEN pending behavior-level acceptance. PMS-SEC-015/017 source corrections are recorded in §10.9.

**Scope:** source inspection only; no endpoint invocation, live data access, deployment or runtime configuration change.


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

### 10.11 Post-correction reconciliation — first-Administrator bootstrap declaration (2026-12-19)

The older PMS-SEC-019 row in §10.10 describes the pre-correction state and is superseded by this dated recheck. Current branch source now has exactly one declared `initializeFirstAdministrator(databaseSpreadsheetId)` entry point in `FreshDatabaseAdminBootstrap.gs`; `InitialSetup.gs` is a non-executable deprecation notice and no longer declares the duplicate global function or invokes the legacy allowlist writer. The source-contract regression in `tests/security_rpc_target_controls.test.js` asserts the single declaration, expected location/signature, absence of the legacy writer call, and absence from the private RPC allowlist.

This closes the duplicate-declaration source correction only. It does **not** prove trusted-owner roster verification, owner-bound execution in Apps Script, first-Administrator uniqueness behavior in a live spreadsheet, permission seed safety, or full TST-SEC-021 acceptance. PMS-SEC-019 remains OPEN; TST-SEC-021 remains NOT_STARTED; related XWP records remain OPEN; WP-02 remains AUDITING. The separate permission-matrix initializer, blank-flag seeding and canonical resource/schema alignment remain unresolved under PMS-SEC-018 and the WP-03/WP-05 receiving boundary. No permission rows, live spreadsheets, TEST/DEVELOP/Production, deployment or credentials were accessed.

### 10.12 PMS-SEC-019 — fail-closed active-owner identity guard (2026-12-19)

A deeper Apps Script exposure review identified that a global function not ending in an underscore can be called through `google.script.run`; exclusion from the private `apiDispatchV2` allowlist does not make a global function private. The existing first-Administrator wrapper must remain manually invocable from the Apps Script editor, so simply renaming it with a trailing underscore would remove it from the editor's Run-function list. The official Apps Script HTML-service guidance confirms that underscore-suffixed functions are private and cannot be called by `google.script.run`, while editor-run guidance confirms that underscore-suffixed functions are not directly selectable in the editor. See Google documentation: https://developers.google.com/apps-script/guides/html/communication and https://developers.google.com/apps-script/guides/standalone.

The chosen source-level mitigation preserves the editor entry point but makes the owner identity check fail closed: both the initial and post-lock checks now require a nonblank `Session.getActiveUser().getEmail()` exactly matching `PM_DATABASE_BINDING_OWNER_EMAIL`, as well as the effective identity matching that configured owner. A blank active identity no longer passes merely because the effective identity matches. This blocks the known web-app-as-owner context in which the active caller identity is hidden but the effective identity is the deploying owner. Added regression assertions for both checks and for removal of the prior optional-active-identity condition.

GitHub Actions run 50470790534 passed the complete repository offline Node.js regression suite on exact source/test commit `efdfac8bb6cf6ba0e9556d1ce01d5f8676297364`. This is source/offline evidence only. It does not establish that Apps Script editor execution always exposes the active owner identity, verify the actual deployment mode, verify the project owner/editor roster, or prove live web-app denial. If the editor context does not expose the active identity, bootstrap now deliberately fails closed and requires a separately approved setup method; do not weaken the check or execute bootstrap to work around it. PMS-SEC-019 remains OPEN, TST-SEC-021 remains NOT_STARTED, related XWPs remain OPEN, and WP-02 remains AUDITING. No live Apps Script, spreadsheet, permission row, TEST/DEVELOP/Production, deployment, credential or token was accessed.


### 10.13 PMS-SEC-019 — Master Audit current-source evidence reconciliation (2026-12-19)

A fresh review found that the Master Audit Register's PMS-SEC-019 finding and recommendation still described the pre-correction duplicate public function declarations. The current row has now been reconciled to the live branch source: exactly one `initializeFirstAdministrator(databaseSpreadsheetId)` declaration remains in `FreshDatabaseAdminBootstrap.gs`; `InitialSetup.gs` is a non-executable deprecation notice and contains no legacy initializer or allowlist-writer call; and `tests/security_rpc_target_controls.test.js` asserts the single declaration, expected signature/location, absence of the legacy writer call and absence from the private RPC allowlist.

The correction is deliberately narrow. The surviving entry point remains a public top-level Apps Script function, and its nonblank active/effective identity comparison to `PM_DATABASE_BINDING_OWNER_EMAIL` is only source-level fail-closed mitigation. It does not prove editor-only invocation or direct `google.script.run` denial under the actual project/deployment context. The Apps Script owner/editor roster, deployment execution mode and live function resolution remain unverified. Do not execute the bootstrap to obtain that evidence outside separately authorized TEST.

PMS-SEC-019 remains OPEN; TST-SEC-021 remains NOT_STARTED; related XWPs remain OPEN; WP-02 remains AUDITING. No finding/test/XWP/dependency status or gate was promoted. No live Apps Script, spreadsheet, permission row, deployment or environment was accessed.


The corresponding register contract has also been reconciled without changing IDs or status: PMS-SEC-019's affected-component and acceptance text now describe the single fresh-database entry point and retired legacy allowlist initializer; TST-SEC-021 now verifies one public fresh-database bootstrap contract, absence of an executable legacy initializer, the actual owner/editor invocation boundary and the separately verified fresh TEST target. TST-SEC-021 remains NOT_STARTED; this is scope/evidence wording alignment, not a passed test or a claim of live verification.


### 10.14 PMS-SEC-019 — second public bootstrap wrapper identified (2026-12-19)

A fresh read of `FreshDatabaseAdminBootstrap.gs` found two public top-level bootstrap wrappers, not one: `initializeFirstAdministrator(databaseSpreadsheetId)` and `initializeConfiguredTestAdministrator()`. The latter reads `PM_TEST_DATABASE_SPREADSHEET_ID`, validates its shape and calls the same `initializeFirstAdministratorForSpreadsheet_` implementation. The shared implementation requires nonblank active and effective identities to match `PM_DATABASE_BINDING_OWNER_EMAIL` before lock acquisition and repeats the identity check after acquiring the lock. `initializeFirstAdministratorForSpreadsheet_` is underscore-suffixed and therefore private to `google.script.run`; the two wrappers are not underscore-suffixed and remain public global functions.

The existing offline test `First Administrator bootstrap has one distinct global entry point and the legacy allowlist writer is retired` counts only declarations named `initializeFirstAdministrator`; it does not enumerate all public global bootstrap wrappers or prove direct browser-call denial for either wrapper. Therefore the prior statement “exactly one public first-Administrator fresh-database entry point” is too broad if interpreted as one public bootstrap callable. The source evidence supports exactly one `initializeFirstAdministrator` declaration and one retired legacy initializer, but also a second public TEST convenience wrapper. Both wrappers share the fail-closed identity guard; static tests do not establish actual Apps Script invocation behavior, owner/editor roster, deployment mode or browser-call denial. No source/test code was changed and no bootstrap was invoked.

PMS-SEC-019 remains OPEN; TST-SEC-021 remains NOT_STARTED; related XWPs remain OPEN; WP-02 remains AUDITING. Acceptance must enumerate both public wrappers and verify direct browser invocation denial before Script Properties or spreadsheet access, plus separately verify the owner/editor path and fresh TEST target. Do not remove/rename the TEST wrapper or weaken the shared guard without an approved replacement setup path.


### 10.15 PMS-SEC-019 — TEST wrapper reads Script Properties before shared guard (2026-12-19)

A closer line-by-line review found a concrete source-order defect in `initializeConfiguredTestAdministrator()`: it calls `PropertiesService.getScriptProperties().getProperty('PM_TEST_DATABASE_SPREADSHEET_ID')` and validates the target ID before invoking `initializeFirstAdministratorForSpreadsheet_()`. The shared implementation performs the active/effective owner identity check only after that wrapper has already read Script Properties. Therefore the TEST wrapper does not satisfy the registered TST-SEC-021 requirement that direct browser invocation be denied before Script Properties or spreadsheet access. The wrapper remains a public global function, and the offline test does not exercise this call path or assert the guard precedes the Script Properties read.

The shared implementation still checks the active/effective owner identities before opening the spreadsheet and repeats the check after acquiring the lock. That later check does not undo the earlier Script Properties access. Both wrappers must have an approved invocation boundary and an identity check that precedes all protected configuration/storage access. Do not claim current source meets the TST-SEC-021 boundary. No runtime/test source was changed; no bootstrap was invoked. PMS-SEC-019 remains OPEN; TST-SEC-021 remains NOT_STARTED; WP-02 remains AUDITING.


## 10.19 Direct RPC Boolean argument enforcement — PMS-API-006

The three Project/WBS/execution lifecycle RPCs now validate `archiveFlag` with an exact Boolean type check before acquiring the ScriptLock. The Progress review RPC similarly validates `applyToSchedule` before lock acquisition. The active `index.html` call sites pass Boolean values (the WBS call explicitly coerces with `Boolean(archiveFlag)`; execution archive passes `true`; Project archive passes its Boolean state; Progress review passes a Boolean expression).

A source-contract regression asserts all four checks precede lock acquisition. Exact source/test HEAD `3a5524fdb4334e51635766267a4132f8b98af5af` passed the complete offline Node suite, 286/286, in [Actions run 50483445240](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50483445240). This does not prove direct Apps Script invocation behavior in a deployed runtime or substitute for TST-API-004 acceptance. PMS-API-006 and TST-API-004 remain open.

PMS-SEC-020 was rechecked in the same tranche. No binding entity-specific approval transition matrix or decision-only field contract exists for Deliverables and Approvals. Preserve the two distinct historical status vocabularies; do not normalize statuses or add a superficial Approve check. PMS-SEC-020 remains OPEN and TST-SEC-022 remains NOT_STARTED.


## 10.20 Role_Permissions composite identity integrity — PMS-SEC-009

The source previously constructed its effective-permission map by assigning each row to `normalized Role_Name + Module_Name`; duplicate rows therefore produced last-row-wins authorization. The additive seed used the same pattern and could preserve ambiguous identities.

The new `assertRolePermissionIdentityIntegrity_()` validates nonblank, known role and resource identities and rejects duplicate normalized pairs. It is called before effective-permission map construction, before additive seed insert/update planning, and before the Management permission policy update. It does not delete, merge, choose or rewrite existing conflicting rows; the operation fails closed pending explicit review.

Node regression coverage executes the pure validator for valid identities, duplicate normalized identities, blank role, unknown role and unknown resource, and checks that resolver/seed/policy paths preflight before mapping or writes. Exact source/test HEAD `206258765e09e1e79d4339e9b1fdc1f0236276e7` passed the full offline suite, 286/286, in [Actions run 50484619221](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50484619221). PMS-SEC-009 remains OPEN until approved TEST permission rows are validated and negative-path behavioral acceptance is complete. No live permission data was accessed or changed.


## 9. PMS-SEC-013 completed replay reauthorization — current-source reconciliation — 2026-12-19

The original finding statement that a matching COMPLETED ledger row returned Response_JSON without current authorization is stale against the current authoritative branch. `Security.gs` now calls `authorizeCompletedIdempotencyReplay_()` before parsing/returning the stored response. The helper refreshes the current session, user, role-permission and Project-assignment sources; verifies the current actor equals the original ledger actor; and requires an explicit APPROVED endpoint-specific policy. Those policies recheck the relevant current action permission, Project assignment, record ownership/lifecycle/status and response shape/current-state match. An endpoint with no approved policy fails closed. Replay does not invoke the mutation again.

Offline coverage is present in `tests/security_rpc_ingress_contract.test.js`, including registry completeness for the currently approved set, unresolved-policy denial, authorization-before-response-parse, no mutation re-execution, and dynamic denial after Project assignment revocation. Additional replay tests cover foreign Project ownership, archived records and stale status. Exact branch HEAD `781e1d6637ee089924e4b8d758e15a8c90616f69` passed [Actions run 50484729078](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50484729078), 288/288.

**Disposition:** PMS-SEC-013 remains OPEN and TST-SEC-008 remains NOT_STARTED pending full behavioral and isolated TEST acceptance across every eligible endpoint, current permission/action revocation and regrant, account access changes, exact actor/project/endpoint/payload conflicts, global Administrator handling and retention boundaries. Do not close the finding from source inspection or offline tests alone. No live API replay or spreadsheet access occurred.


## 10. PMS-SEC-011 public migration wrapper removal — current-source reconciliation — 2026-12-19

The public top-level `runPMSecurityMigration()` wrapper has been removed from `Database.gs`; the private `runPMSecurityMigration_()` implementation remains. It is no longer a browser-callable global function and is not exposed through `PMS_API_ALLOWLIST_`. A source-contract regression in `tests/security_rpc_ingress_contract.test.js` checks that the public wrapper is absent while the private implementation remains.

The exact source/test HEAD `9417e3a11dd2e1c2dfc4c35e5ebca076d5ea0a9f` passed [GitHub Actions run 50485147188](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50485147188), **289 passed / 0 failed**.

**Disposition:** PMS-SEC-011 remains CRITICAL and OPEN; TST-SEC-006 remains NOT_STARTED pending behavioral and isolated TEST acceptance. This source correction removes the ordinary browser-callable wrapper only. The private implementation still uses `getMasterSpreadsheet_()` and has no approved explicit owner/editor identity plus isolated TEST target guard. Do not invoke it, access Script Properties, create a backup or mutate any spreadsheet until the guard and TEST target are approved and independently verified. No live migration or spreadsheet operation occurred.


## 11. PMS-SEC-012 presentation bearer-token response redaction — current-source reconciliation — 2026-12-19

The original finding statement that `apiGetPresentationScopeOptions()` returns `Share_Token` and `shareUrl` is stale against current source. The endpoint now projects only non-sensitive deck metadata (`deckId`, `deckTitle`, `focusScope`, `createdAt`, `createdBy`) and omits bearer credentials. It retains Project View and exact source-module View checks with Project scope. The existing offline test in `tests/security_rpc_target_controls.test.js` asserts the required source View grants and absence of bearer fields.

Client Presentation generation/publication and bearer-token management remain deferred under binding DEC-019. No token retrieval, issuance, rotation, revocation or live endpoint call occurred. Exact source/test HEAD `9417e3a11dd2e1c2dfc4c35e5ebca076d5ea0a9f` passed [Actions run 50485147188](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50485147188), **289 passed / 0 failed**.

**Disposition:** PMS-SEC-012 remains OPEN and TST-SEC-007 remains NOT_STARTED pending behavioral and isolated TEST verification. Keep the response redacted; do not reintroduce token fields into ordinary Project View responses. Do not implement bearer-token management while DEC-019 defers it.


### 10.16 PMS-SEC-018 — legacy permission bootstrap disabled (2026-12-20)

The public `initializeDefaultRolePermissions()` function now throws a fixed fail-closed error as its first executable statement. The function body contains no PropertiesService, SpreadsheetApp, database binding, permission-table read, seed call or write helper. This prevents browser invocation from reaching the legacy source-era permission seeding behavior while the approved canonical resource/action matrix and receiving bootstrap contract remain incomplete.

Added a deterministic offline source-contract test in `tests/security_rpc_target_controls.test.js`. GitHub Actions run [50570582385](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50570582385) passed the full repository suite: **290 passed / 0 failed / 0 skipped** on test commit `5b9b5a36796feec5e3fe60d3995d2e7213136124`.

This is a bounded source mitigation, not TST-SEC-020 acceptance. The registered scenario also requires the future controlled/auditable owner/editor bootstrap boundary and isolated TEST evidence. PMS-SEC-018 remains OPEN; TST-SEC-020 remains NOT_STARTED; all XWPs remain OPEN; WP-02 remains AUDITING. No permission data, spreadsheet, Script Property, Apps Script runtime, deployment or live environment was accessed or changed.


### 10.17 PMS-AUD-003 — execution lifecycle reason traceability (2026-12-20)

`apiArchiveExecutionRecord()` now validates that the fifth argument is a nonblank string before lock acquisition, trims it, and passes the exact trimmed reason to `saveRecordAndAuditUnderLock_()`. That helper writes the supplied value to `Audit_Logs.Reason_For_Change`; the `Action` field independently records the typed ARCHIVE_/RESTORE_ action. The offline source-contract regression is included in Actions run [50570848046](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50570848046), which passed **291/291** on test commit `3b580fb90cd5fb8ea5f3a758278484f75cd35217`.

No maximum reason length was introduced because the current approved field contract supplies no limit. PMS-AUD-003 remains OPEN and TST-SEC-013 remains NOT_STARTED pending behavioral verification of pre-write denial, exact audit read-back, actor/time/Project/entity/action attribution, replay behavior and rollback preservation. No live lifecycle action or Audit_Logs row was exercised.


### 10.19 PMS-SEC-020 — generic approval outcome transition blocked (2026-12-20)

`apiSaveProjectControlRecord()` now blocks generic Create/Edit requests that create a Deliverables or Approvals record with a final `Approval_Status`, change a non-final status to a final outcome, or change an existing final outcome to another status. The guard runs after Project/record ownership validation and before the generic save/audit writer. The final outcome sets are source-contract-specific: Deliverables = Approved, Approved with Comments, Rejected; Approvals = Approved, Approved with Conditions, Rejected. Unchanged final status remains permitted when editing unrelated metadata. This is a fail-closed mitigation, not a completed approval workflow: dedicated resource-specific Approve transition endpoints and their approved state/actor/reason/audit/idempotency contract remain outstanding. The new offline regression is in `tests/security_rpc_target_controls.test.js`; source commit `163bfcfd8fca5f103ea655fd1ff909e4e0537797`, test commit `ace384df2d44585000d08db8475e538bfad4e85a`. Exact-commit Actions status was not yet returned at checkpoint. PMS-SEC-020 remains OPEN; TST-SEC-022 remains NOT_STARTED. No live record or endpoint was accessed.


### 10.26 PMS-SEC-026 / XWP-064 — Change Management transition UI action parity (2026-12-20)

A current-source review of `renderGovernanceModule_()` confirmed that the Change Management draft-create form and its transition form were both exposed only when `Change_Management.create` was true. This did not match `apiTransitionChangeRequest()`: Submitted/InReview/Withdrawn transitions require `Change_Management.edit`, while Approved/Rejected transitions require `Approvals.approve`.

Corrected the active UI to:
- show draft creation only with `Change_Management.create`;
- show the transition form when the actor has the relevant Edit or Approve capability;
- offer Submitted/InReview/Withdrawn only with `Change_Management.edit`;
- offer Approved/Rejected only with `Approvals.approve`;
- retain the existing backend authorization and workflow validation as the authoritative enforcement boundary.

Added an offline source-contract regression checking the exact UI grants and confirming the backend transition action split. This is a narrow Change Management correction. Action Register, Meetings transition, Document Control and Quality Management form groups still require independent per-operation UI/backend parity review. PMS-SEC-026 and XWP-064 remain OPEN; TST-SEC-016 remains NOT_STARTED. No live endpoint or record was accessed, no environment or historical data was changed, and no paid service was used.

Source commit: `a2c7fd99f2f9e3481ef5868ab52e83da129410e9` (UI source file commit).
Test commit: `f3b0e624f2f9e3481ef5868ab52e83da129410e9` (offline source-contract regression; exact-commit Actions verification pending at checkpoint time).


### 10.27 PMS-SEC-026 / XWP-064 — Action Register UI Create/Edit parity (2026-12-20)

Current backend contracts were compared with the Action Register forms:
- `apiUpsertUnifiedAction()` requires `Action_Register.create` when creating a new record and `Action_Register.edit` when an Action_ID is supplied for update.
- `apiTransitionUnifiedAction()` requires `Action_Register.edit`.

The active UI previously exposed both the new Action form and status-transition form under the shared Create gate. Updated `renderGovernanceModule_()` so the new-action form is shown only with Create, while the status-transition form is shown only with Edit. The module visibility condition now also permits an Edit-only user to reach the transition form; the backend checks remain authoritative.

Added an offline source-contract regression for the UI/backend action split. This correction does not complete Action Register edit/update UX or the wider Governance parity scope. PMS-SEC-026 and XWP-064 remain OPEN; TST-SEC-016 remains NOT_STARTED. No live endpoint, record, spreadsheet or environment was accessed or changed; no paid service was used.

Source commit: `72dd38800c2c9d37d5bc9f43bb75793f6cbcf559`.
Test commit: `21f37cf5122859d941d17a8454b8aaf6d3b5de51`.
Exact-commit offline CI: [run 50574487999](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50574487999) — SUCCESS; **299 passed / 0 failed / 0 skipped**.


### 10.28 PMS-SEC-026 / XWP-064 — Meetings lifecycle UI action parity (2026-12-20)

The backend `apiTransitionMeetingRecord()` requires `Meeting_Management.edit` for Held/Cancelled transitions and `Meeting_Management.approve` for Closed. The Meetings UI previously placed both creation and transition forms under the shared Create gate.

Corrected `renderGovernanceModule_()` so meeting creation remains gated by `Meeting_Management.create`, Held/Cancelled transitions are available only with Edit, and Closed is available only with Approve. The transition form is shown to Edit-only or Approve-only users when they hold a relevant grant. The existing backend checks remain authoritative.

Added an offline source-contract regression for UI/backend action parity. PMS-SEC-026 and XWP-064 remain OPEN; TST-SEC-016 remains NOT_STARTED. Document Control and Quality Management still require per-operation UI/backend review. No live endpoint, record, spreadsheet or environment was accessed or changed; no paid service was used.

Source commit: `da848bc23d4e7ff5c2d8bf40c66677b4ff6916f3`.
Test commit: `5e3751420b5d76108d3a2fab48c651942385cce6`.
Exact-commit offline CI: [run 50574706509](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50574706509) — SUCCESS; **300 passed / 0 failed / 0 skipped**.


### 10.29 PMS-SEC-026 / XWP-064 — Document Control UI action parity (2026-12-20)

Compared each Document Control form with the current backend authorization:
- Draft revision creation requires `Document_Control.create`.
- Submit for review and transmittal receipt acknowledgement require `Document_Control.edit`.
- Approve and reject revision decisions require `Document_Control.approve`.

Corrected the UI so the draft form, submit/receipt controls and approval/rejection options are independently gated by these exact grants. An Edit-only or Approve-only user can reach the corresponding transition form without receiving unrelated controls. Existing endpoint authorization and recipient identity checks remain authoritative.

Added offline source-contract regression coverage for each UI form and backend permission. PMS-SEC-026 and XWP-064 remain OPEN; TST-SEC-016 remains NOT_STARTED. Quality Management still requires per-operation UI/backend review. No live endpoint, record, spreadsheet or environment was accessed or changed; no paid service was used.

Source commit: `0ba84c555cb8dc412a551d5af3892b17559ef765`.
Test commit: `f1a95f1e03a65ba93e211442dd9a4a7585518167`.
Exact-commit offline CI: [run 50574761436](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50574761436) — SUCCESS; **301 passed / 0 failed / 0 skipped**.


### 10.30 PMS-SEC-026 / XWP-064 — Quality Management UI action parity (2026-12-20)

Current Quality Management backend action contracts were reconciled with each UI form:
- Inspection, NCR and Quality Action creation require `Quality_Management.create`.
- Inspection result, Quality Acceptance and Quality Action verification require `Quality_Management.approve`.
- Quality Action transitions require `Quality_Management.edit`.
- NCR transitions require Edit for Containment/CorrectiveAction/Verification and Approve for Closed.

Corrected the UI to gate each operation independently. The NCR transition status list now exposes only statuses corresponding to the actor's Edit/Approve grants; Edit-only and Approve-only users can reach their permitted controls without being given unrelated forms. Existing backend authorization, Project scope, evidence and workflow checks remain authoritative.

Added offline source-contract regressions covering the form gates and backend action mapping. Together with §10.25–§10.29, all five Governance module groups now have source-level UI/action parity corrections recorded. This does not prove actual rendered behavior under authenticated grant combinations or live Apps Script/Sheets behavior. PMS-SEC-026 and XWP-064 remain OPEN; TST-SEC-016 remains NOT_STARTED pending complete acceptance and isolated TEST evidence. No live endpoint, record, spreadsheet or environment was accessed or changed; no paid service was used.

Source commit: `92025d7ca77b70a60ae8f3aa2509d32de22298d5`.
Test commit: `508dc0710a02255b530e4f4294be93e875421e27`.
Exact-commit offline CI: [run 50574867197](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50574867197) — SUCCESS; **302 passed / 0 failed / 0 skipped**.


### 10.31 PMS-SEC-021 / TST-SEC-023 — Progress approval and schedule synchronization boundary (2026-12-20)

Rechecked the current Progress data reader, save/review endpoints, UI and leaf-Activity validation. The backend already required `Progress.approve` for review and `Project_Schedule.edit` before an approved Progress Log could write to a linked Activity. The ordinary save endpoint also rejects direct Approved/Rejected decisions, so its former UI approval and sync controls were misleading and could never be used as a valid review path.

Corrected the current source:
- `apiGetProgressAndWeeklyReports()` now returns the effective `Project_Schedule.edit` flag as `projectScheduleEdit` for UI decisions.
- The ordinary Progress Log form no longer exposes Approved/Rejected or a schedule-sync checkbox; it submits only the ordinary Submitted state and passes `false` for schedule sync.
- `reviewDailyLog()` separately confirms the approval/rejection decision, and only offers the additional schedule synchronization prompt when the returned Project Schedule Edit grant is present. Backend checks remain authoritative.
- Added `tests/progress_log_schedule_authorization.test.js` with behavioral VM fixtures for: denial before writes when schedule sync is requested without Edit; approval-only with no Activity/roll-up mutation; approval plus Edit syncing the same-Project leaf Activity; foreign/archived Activity denial; active Task/Sub-Activity leaf denial; rejection without schedule mutation; idempotent completed-review replay; and UI action parity. It also verifies ordinary save cannot directly approve.

Exact-commit offline CI: [run 50575687595](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50575687595) — SUCCESS; **310 passed / 0 failed / 0 skipped**. The earlier first run exposed a test-reference typo, then a too-broad UI assertion that also matched the legitimate status filter; both test-only issues were corrected before the successful exact-commit run.

PMS-SEC-021 remains OPEN and TST-SEC-023 remains NOT_STARTED because the scenario also requires isolated TEST evidence, direct authenticated RPC/idempotent replay, complete audit/read-back and rollback verification in the real Apps Script/Sheets runtime. This offline harness does not prove live runtime behavior. No live endpoint, spreadsheet, record, TEST/DEVELOP/Production environment or migration was accessed or changed. No paid service was used.


### 10.32 PMS-SEC-022 / TST-SEC-013 — lifecycle authorization and schema boundary reconciliation (2026-12-20)

A branch-wide recheck confirmed the current source defect and the exact implementation boundary:
- `apiSetWbsRecordArchived()` (Module/Activity) and `apiArchiveExecutionRecord()` (Task/Sub-Task) still call the hard-coded privileged-role helper with `WBS_Structure.edit` for both Archive and Restore.
- The active WBS UI uses `canManageWbs` (a privileged-role visibility flag) for Edit/Archive controls, exposes no Restore action, and `apiGetProjectWbsAndSchedule()` returns only active hierarchy rows. This is not parity with independently configurable lifecycle grants.
- Source-to-target entity mapping is grounded in the endpoint record types and UI labels: `main` → Modules; `activity` → Activities; source `SUB_ACTIVITY` (displayed as Task) → Tasks; source `TASK` (displayed as Sub-Task) → Sub_Tasks.
- The active source permission engine accepts only seven actions and the physical `Role_Permissions` manifest has only seven `Can_*` fields. It cannot authorize `archive` or `restore`; `assertPermission_()` rejects those action names. The target canonical matrix has nine actions, while the binding DEC-016 logical grant identity is `Assignment_ID + Resource_Key + Action_Key`.
- The legacy Role_Permissions proposal to add `Can_Archive`/`Can_Restore` is superseded. Do not extend the legacy role table, use `WBS_Structure` as a target key, or translate Edit into lifecycle grants. The target Assignment-scoped grant storage/physical schema and effective resolver are WP-03 receiving work; backend lifecycle enforcement is WP-05; UI capability and archived-record Restore discovery are WP-07; full offline and isolated TEST verification is WP-08/WP-09 as assigned.
- Reconciled PMS-SEC-022 to TST-SEC-013 and linked XWP-061 to PMS-SEC-022 / PMS-SEC-023 / PMS-AUD-003. Updated DEP-125 and the legacy role permission audit to use the canonical Action_Key model. PMS-SEC-022, DEP-125 and XWP-061 remain OPEN; TST-SEC-013 remains NOT_STARTED.
- No lifecycle source code, permission row, manifest, physical schema, live endpoint, spreadsheet, TEST/DEVELOP/Production environment, migration or deployment was changed. No role mapping or grant was inferred. No paid service was used.

**WP-02 disposition:** retain the exact security policy and target resource/action mapping as a binding implementation handoff. Do not attempt a partial runtime fix against the seven-action legacy table. Resume lifecycle endpoint/UI implementation only after the approved target grant schema and fail-closed effective permission resolver are available, without reopening DEC-013/014/016/019.


### 10.33 PMS-SEC-024 / TST-SEC-014 — Change Set operation-level authorization behavior (2026-12-20)

The current source review confirmed that `createAppsScriptChangeSetAdapter_()` maps the seven Change Set domains to canonical target resources and checks each operation's exact Edit/Delete action plus Project Assignment before any Prepared journal or business write. The conditional Document Control and Quality Management generic Delete paths fail closed. This source implementation was already present; no redundant backend patch was made.

Added `tests/change_set_authorization_behavior.test.js` to execute the actual adapter and coordinator functions in isolated Node VM fixtures. Coverage verifies:
- all seven domain-to-resource mappings and exact Edit/Delete action requests;
- generic Document Control and Quality Management Delete denial;
- unknown domain denial without a permission lookup; and
- a mixed Change Set with one denied operation is rejected before record reads, Prepared journal writes, audit writes or business writes.

Exact-commit offline CI: [run 50576092233](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50576092233) — SUCCESS; **313 passed / 0 failed / 0 skipped**. PMS-SEC-024 and DEP-126 remain OPEN; TST-SEC-014 remains NOT_STARTED pending complete all-domain/action coverage, authenticated grant combinations, canonical audit attribution, durable read-back, compensation/replay and isolated TEST evidence. No live endpoint, spreadsheet, record or environment was accessed or changed; no paid service was used.


### 10.34 PMS-AUD-003 / DEP-131 — Task and Sub-Task lifecycle reason behavior (2026-12-20)

The current source already validates a nonblank string reason before lock acquisition and passes the trimmed reason through `saveRecordAndAuditUnderLock_()` to `writeAuditLog_()` as `Reason_For_Change`. No redundant source patch was made.

Added `tests/lifecycle_audit_reason_behavior.test.js`, which executes the actual `apiArchiveExecutionRecord()` and `saveRecordAndAuditUnderLock_()` functions in Node VM fixtures. It verifies:
- missing, null, empty, whitespace-only and non-string reasons are denied before ScriptLock acquisition or mutation;
- exact trimmed reason persistence in Audit_Logs for both Task and Sub-Task Archive and Restore;
- distinct ARCHIVE_/RESTORE_ action names, record identity and actor attribution remain present.

Exact-commit offline CI: [run 50576442008](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50576442008) — SUCCESS; **315 passed / 0 failed / 0 skipped**. PMS-AUD-003 and DEP-131 remain OPEN; TST-SEC-013 remains NOT_STARTED because complete canonical lifecycle grants, all entity/Project/parent/reference checks, replay, rollback/read-back and isolated TEST evidence remain outstanding. No maximum reason length was invented. No live lifecycle event, Audit_Logs row, spreadsheet or environment was accessed or changed.


### 10.35 PMS-SEC-020 / TST-SEC-022 — generic approval registry UI fail-closed parity (2026-12-20)

The backend mitigation already blocks generic Project Controls Create/Edit from creating or changing final Deliverables/Approvals decision outcomes. A branch-wide UI review found the generic registry schemas still displayed those final statuses, causing users to submit actions the backend correctly rejected.

Corrected the active registry UI:
- Deliverables generic form now offers only Not Submitted, Under Internal Review and Submitted to Client.
- Approvals generic form now offers only Pending Submission, Submitted and Under Review.
- Both Approval_Status fields display help text that final outcomes require a separate Approve-authorized transition.
- The registry shell displays an explicit notice that final decisions are not available in the generic Create/Edit form. Existing final statuses remain visible in historical records and status filters; only generic write options are restricted.
- No dedicated approval transition endpoint or new decision capability was invented. The exact status maps, decision actor/time/reason, evidence and audit contract remain receiving work for WP-03/WP-05/WP-07.

Added an offline source-contract regression in `tests/security_rpc_target_controls.test.js`. Exact-commit offline CI: [run 50576640796](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50576640796) — SUCCESS; **316 passed / 0 failed / 0 skipped**. PMS-SEC-020 remains OPEN and TST-SEC-022 remains NOT_STARTED pending dedicated Approve transition implementation and isolated TEST acceptance. No live record, endpoint, spreadsheet or environment was accessed or changed; no paid service was used.


### 10.36 PMS-SEC-019 / TST-SEC-021 — public bootstrap denial before storage access (2026-12-20)

The current bootstrap source was corrected to enforce the browser/RPC boundary before any storage access:
- Public `initializeFirstAdministrator(databaseSpreadsheetId)` and `initializeConfiguredTestAdministrator()` are fail-closed stubs that throw immediately.
- Actual editor-run functions are `initializeFirstAdministrator_()` and `initializeConfiguredTestAdministrator_()`, using the Apps Script underscore-suffixed private-function convention. They are not exposed through `google.script.run` or the private API allowlist.
- The TEST helper reads `PM_TEST_DATABASE_SPREADSHEET_ID` only within the private helper. Both private paths retain the shared owner identity, fresh-target, manifest, one-time setup, audit/read-back and rollback safeguards.

Added a VM behavior regression in `tests/security_rpc_target_controls.test.js`: invoking either public stub throws before Script Properties or SpreadsheetApp access counters increment. Exact-commit offline CI: [run 50576803659](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50576803659) — SUCCESS; **317 passed / 0 failed / 0 skipped**.

PMS-SEC-019 remains OPEN and TST-SEC-021 remains NOT_STARTED. Offline source/VM evidence does not verify the actual Apps Script project owner/editor roster, deployed execution mode, editor-run private helper availability, project function resolution or successful bootstrap on a separately authorized fresh TEST database. No bootstrap function/helper was invoked and no Script Properties, spreadsheet, permission row, deployment or credential was accessed.


### 10.37 PMS-SEC-018 / TST-SEC-020 — legacy Role_Permissions bootstrap denial before storage access (2026-12-20)

The current `initializeDefaultRolePermissions()` entry point is intentionally inert and throws before any storage or seed operation. Added a VM behavior regression that invokes the actual public function with counters around Script Properties, SpreadsheetApp, master spreadsheet reads, table reads and `seedDefaultPermissions_()`. The function denies with all counters remaining zero.

Exact-commit offline CI: [run 50576990243](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50576990243) — SUCCESS; **318 passed / 0 failed / 0 skipped**. PMS-SEC-018 remains OPEN and TST-SEC-020 remains NOT_STARTED because the actual deployed `google.script.run` denial, project owner/editor roster, editor-only target setup and controlled canonical grant seed have not been verified in isolated TEST. No permission rows, Script Properties, spreadsheet or deployment were accessed or changed.

### 10.38 PMS-SEC-016 / TST-SEC-018 — composite schedule export fail-closed interim control (2026-12-20)

The current Security.gs permission engine exposes only the seven source-era resource keys and seven actions; the canonical target source resources Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Project_Schedule, Milestones and Deliverables cannot yet be independently resolved by the current runtime. The prior WBS_Schedule.export gate therefore authorized a composite bundle across eight canonical resource domains.

To prevent overbroad disclosure while the target Assignment-scoped grant schema/resolver is pending:
- apiExportScopedDatasetCsv('schedule') now fails closed immediately, before any permission lookup, SpreadsheetApp access, source-row read, CSV construction or audit write.
- The WBS & Schedule CSV UI control is disabled and explains the canonical source Export grant prerequisite.
- Other scoped export types retain their existing independent authorization paths.

Added an offline VM behavior test that invokes the actual export endpoint with counters for permission checks, spreadsheet access, source reads and audit writes; all remain zero. Exact-commit offline CI: [run 50577188245](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50577188245) — SUCCESS; **319 passed / 0 failed / 0 skipped**.

PMS-SEC-016 and DEP-014 remain OPEN; TST-SEC-018 remains NOT_STARTED. The complete schedule export feature may be restored only after WP-03/WP-05 implement the canonical Assignment_ID-scoped Permission_Grants resolver and the endpoint preflights all eight grants before any source read, with positive full-grant and independent negative-grant acceptance. No live export, spreadsheet, record, permission row or environment was accessed or changed; no paid service was used.

### 10.39 PMS-SEC-010 / TST-SEC-005 — PMO snapshot capture/read denial before storage access (2026-12-20)

Both public PMO snapshot APIs are explicitly deferred under DEC-019. A VM behavior regression now invokes the actual apiCapturePmoSnapshot() and apiGetSnapshotsAndTemplatesData() functions with counters around ScriptLock, SpreadsheetApp, source/table reads, metrics calculation and audit writes. Both functions throw before every counter increments.

Exact-commit offline CI: [run 50577379943](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50577379943) — SUCCESS; **320 passed / 0 failed / 0 skipped**. PMS-SEC-010 is recorded OPEN and TST-SEC-005 remains NOT_STARTED. This proves the current deferral boundary only; it does not accept future global-viewer or project-scoped snapshot reads. Before re-enabling, implement DEC-019 scope controls and verify isolated TEST. No snapshot row, spreadsheet, endpoint, or environment was accessed or changed.
### 10.40 PMS-SEC-011 / TST-SEC-006 — private legacy migration disabled before all side effects (2026-12-20)

The public runPMSecurityMigration() wrapper remains absent. The private runPMSecurityMigration_() now begins with an unconditional fail-closed throw before LockService, getMasterSpreadsheet_(), DriveApp backup, Script Properties, SpreadsheetApp, table reads or schema/data writes.

Added a VM behavior regression invoking the actual private function with side-effect counters for lock, master spreadsheet, spreadsheet open, Drive copy, Script Properties and table reads. Every counter remains zero. Exact-commit offline CI: [run 50577611998](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50577611998) — SUCCESS; **321 passed / 0 failed / 0 skipped**.

PMS-SEC-011, DEP-082 and XWP-033 remain OPEN; TST-SEC-006 remains NOT_STARTED. This is an interim disablement, not an owner-authorized migration implementation. WP-04/WP-05 must replace the legacy routine with a separately guarded owner/editor-bound migration against an explicit isolated TEST target, rejecting the currently bound/Production target before backup or spreadsheet access. No migration, Drive backup, Script Property, spreadsheet, permission row or live environment was accessed or changed.
### 10.41 PMS-SEC-014 / TST-SEC-009 — Project Archive/Restore interim fail-closed boundary (2026-12-20)

apiArchiveProject() previously used Projects.edit for both Archive and Restore, contrary to DEC-013. Because the current legacy permission engine does not support separate Projects.archive and Projects.restore actions, the endpoint now throws before LockService, permission lookup, Project read, audit or write. Project Register Archive/Restore controls are disabled with a clear explanation, and Edit is disabled for archived rows; apiUpdateProject() retains its archived-state guard.

Added an offline VM behavior regression for both Archive and Restore directions and UI parity. Exact-commit offline CI: [run 50577840427](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50577840427) — SUCCESS; **322 passed / 0 failed / 0 skipped**.

PMS-SEC-014 remains OPEN and TST-SEC-009 remains NOT_STARTED. This is an interim disablement, not the final lifecycle feature. Re-enable only after the canonical grant resolver independently enforces Projects.archive and Projects.restore and isolated TEST verifies positive/negative role combinations, archived Project immutability, audit and rollback. No Project row or environment was accessed or changed.
### 10.42 PMS-SEC-025 / TST-SEC-015 — explicit weighted-progress authorization preflight (2026-12-20)

Current apiRecalculateWeightedProgress() source requires Project_Schedule.edit before reading the Project; requires Projects.edit before changing Progress_Method; and requires Quality_Management.view before any source/evidence reads when Accepted Quantity-Based Accomplishment is effective. These checks are distinct from the constrained system-derived write policy used by ordinary authorized entity/Progress operations.

Added a VM behavior regression that invokes the actual endpoint with controlled grant denials. It verifies zero Project reads without Project_Schedule.edit, zero Project writes without Projects.edit when changing the method, and zero source/evidence reads without Quality_Management.view. Exact-commit offline CI: [run 50578078593](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50578078593) — SUCCESS; **323 passed / 0 failed / 0 skipped**.

PMS-SEC-025, DEP-127 and XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. The test covers only the explicit recalculation endpoint's denial preflight. The complete recalculateProjectProgressEngine_ caller census, exact derived-field allowlist, successful partial-grant combinations, source/ancestry invariants, read-back, rollback and isolated TEST remain outstanding. No live Project, hierarchy row or environment was accessed or changed.
### 10.43 Controlled direct finding-to-acceptance mapping reconciliation (2026-12-20)

Rechecked each of the 30 WP-02 findings against the authoritative Master Audit Register acceptance_criteria cells. Six previously proposed crosswalk links are now explicitly named in those finding rows: PMS-SEC-004 → TST-SEC-001; PMS-SEC-005 → TST-SEC-024; PMS-SEC-009 → TST-SEC-004; PMS-SEC-012 → TST-SEC-007; PMS-SEC-015 → TST-SEC-017; PMS-SEC-017 → TST-SEC-019. The corresponding direct-mapping tables and summary above are reconciled.

Current result: 28/30 WP-02 finding rows explicitly name one or more registered acceptance scenarios; only PMS-SEC-007 and PMS-SEC-008 remain unmapped because their policy conflicts/deferred scope are unresolved. No test status was changed; all 30 WP-02 acceptance scenarios remain NOT_STARTED until the required evidence is completed. No test ID was invented.
### 10.44 PMS-SEC-002 / TST-SEC-001 — complete read-only Role Permissions Matrix rendering (2026-12-20)

A branch-wide tree check confirmed that Presentation.html is absent; the only active role matrix is in index.html. ClientDeck.html is a client deck and contains no role matrix. The index.html matrix previously sliced roleHeaders to eight properties, hiding Can_Import/Can_Export and any future Can_* fields.

Corrected the active matrix to derive columns from Role_Name, Module_Name and every Can_* field, and added an explicit read-only notice. The backend apiGetRoleAccessAdminData remains an Administrator-context read endpoint; no grant/revoke write endpoint or legacy Role_Permissions mutation was added.

Added an offline source-contract regression for complete field rendering, read-only presentation, read-only backend behavior and branch file inventory. Exact-commit offline CI: [run 50578635128](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50578635128) — SUCCESS; **324 passed / 0 failed / 0 skipped**. PMS-SEC-002 remains OPEN and TST-SEC-001 remains NOT_STARTED pending canonical grant schema, audited write endpoint, grant/revoke behavior, unauthorized denial, actor/reason audit and read-back verification. No permission row or environment was changed.
### 10.45 PMS-SEC-003 / TST-SEC-001 — role-label global authority removed (2026-12-20)

The active source previously allowed isPhase12AdminCtx_ and apiGetBootstrapData to infer global Administrator scope from Role_Name text. Corrected both to rely only on the authenticated context's identity-derived isAdmin and isGlobalViewer flags. apiGetRoleAccessAdminData now uses assertAdministrator_ before reading Role_Permissions or Users, rather than Projects.view plus a role-label check.

Added VM behavior regression for a context labelled Administrator but carrying isAdmin=false and isGlobalViewer=false. It verifies no global scope is returned and the role matrix API denies before any Role_Permissions/Users read. Exact-commit offline CI: [run 50578963054](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50578963054) — SUCCESS; **325 passed / 0 failed / 0 skipped**.

PMS-SEC-003 and DEP-100 remain OPEN; TST-SEC-001 remains NOT_STARTED. Remaining hard-coded privileged Project-role gates, PMO resource/action mapping, source-specific Export, lifecycle and UI parity gaps are not resolved by this narrow identity correction. No PMO key or dispatch action was added.
### 10.46 PMS-SEC-003 / TST-SEC-001 — Progress and Weekly report export preflight (2026-12-20)

The Progress/Weekly Reports action bar previously exposed CSV and Print/Save PDF for every View user. The CSV handler serialized browser-loaded rows directly, and the print handler rendered the same View payload without an Export recheck. The existing read endpoint already returned distinct `progressExport` and `weeklyExport` flags, but the UI ignored them.

Added `apiGetProgressAndWeeklyReportExportData(datasetKey, projectId)` as the server-side boundary for both actions. It accepts only the Progress or Weekly Reports dataset, calls `assertPermission_` with the exact resource's `export` action before source reads, filters rows to the selected Project, preserves Team Member own-record filtering (and returns no Progress rows if the authenticated actor email is absent), strips internal row indices, and records an `EXPORT_REPORT` audit event. The endpoint is in the private RPC allowlist and has explicit request/response schemas. CSV download and Print/Save PDF now both invoke it; the action bar hides both controls when the matching Export grant is false.

Offline VM tests cover exact-grant denial before table read/audit, same-Project filtering, Team Member ownership filtering, missing actor-email denial, correct resource/action selection, and UI/server-boundary parity. Exact-commit offline CI: [run 50579164791](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50579164791) — SUCCESS; **330 passed / 0 failed / 0 skipped**.

PMS-SEC-003, DEP-100 and XWP-051 remain OPEN; TST-SEC-001 remains NOT_STARTED. This closes only the Progress/Weekly CSV/print sub-gap. Project Overview, WBS/Gantt, other report/clipboard exports, lifecycle/action UI, PMO resource/action policy and the remaining role/page authorization reconciliation remain outstanding. No live endpoint, spreadsheet, Project row, permission row, TEST/DEVELOP/Production environment or deployment was accessed or changed.
### 10.47 PMS-SEC-003 / PMS-SEC-007 / XWP-051 — exact actor ownership across all Progress export routes (2026-12-20)

The dedicated Progress/Weekly report endpoint already filtered Team Members by authenticated email, but its legacy Submitted_By display-name substring fallback was not a reliable ownership identity. The generic apiExportScopedDatasetCsv('progress') route also remained a project-wide export path without Team Member ownership filtering.

Both endpoints now require an exact case-insensitive match between authenticated ctx.email and the row's Submitted_By_Email for Project Team Members. Missing actor email or missing/mismatched Submitted_By_Email yields zero rows. Legacy Submitted_By display text is not accepted as ownership. Project Managers retain their same-Project export behavior under the exact Progress/Weekly Export grant.

Added offline VM behavior tests for the dedicated and generic endpoints, including legacy display-name-only rows, missing actor email, foreign Project rows, exact owner match, audit and no-row outcomes. Exact-commit offline CI: [run 50579387185](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50579387185) — SUCCESS; **334 passed / 0 failed / 0 skipped**.

PMS-SEC-003, PMS-SEC-007 and XWP-051 remain OPEN; TST-SEC-001 remains NOT_STARTED. This narrows export disclosure but does not resolve stable User_ID-based Progress Log edit ownership, historical identity reconciliation or isolated TEST acceptance. No Progress Log row or environment was accessed or changed.
### 10.48 PMS-SEC-003 / TST-SEC-001 — trusted Administrator database-transfer UI entry (2026-12-20)

The PMO Tools database import/export entry previously appeared to all users, even though backend transfer operations already checked trusted Administrator identity. The active index.html now renders the entry only when the session context has identity-derived `isAdmin === true`; `openDatabaseTransferModal_()` independently denies non-Administrators before any DOM lookup or modal creation.

Offline VM regression verifies the non-Administrator handler returns before DOM access. Exact-commit CI: [run 50579403710](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50579403710) — SUCCESS; **334 passed / 0 failed / 0 skipped**. The same suite includes exact actor-email ownership tests for both dedicated and generic Progress exports; legacy display-name fallback is not accepted.

PMS-SEC-003, DEP-100 and XWP-051 remain OPEN; TST-SEC-001 remains NOT_STARTED. This closes only the database-transfer UI visibility sub-gap and adds no new transfer capability. Server-side trusted-Administrator checks remain authoritative; actual owner/editor and isolated TEST boundary acceptance remains outstanding. No backup, import, export, Drive copy, spreadsheet or environment was accessed or changed.
### 10.49 PMS-SEC-003 / TST-SEC-001 / XWP-051 — database transfer UI and server authorization (2026-12-20)

The Database & Template Import/Export entry is hidden from non-Administrators in the active index.html UI, and openDatabaseTransferModal_ repeats the identity-derived APP_STATE.ctx.isAdmin guard. Server-side apiCreateDatabaseBackupCopy, apiCreateDatabaseTemplateCopy, apiImportDatabaseFromGoogleSheet and apiStartFreshDatabase each call assertDatabaseTransferAdmin_ before Drive, SpreadsheetApp or master database access. Import checks authorization before opening an arbitrary Drive spreadsheet ID.

Added a VM behavior regression that invokes all four server endpoints with a context carrying role='Administrator' but isAdmin=false. All deny; counters for Drive reads/copies, SpreadsheetApp opens/creates, master database reads, table reads, writes and audit remain zero. Exact-commit offline CI: [run 50579677061](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50579677061) — SUCCESS; **335 passed / 0 failed / 0 skipped**.

PMS-SEC-003, DEP-100 and XWP-051 remain OPEN; TST-SEC-001 remains NOT_STARTED. This verifies only the database transfer boundary and does not resolve the broader PMO, privileged Project-role, report/export, lifecycle or page/action mapping gaps. No Drive file, spreadsheet, backup, import, database row or environment was accessed or changed.
### 10.50 PMS-SEC-003 / TST-SEC-001 — Project Register Projects.edit action parity (2026-12-20)

The Project Register previously rendered an active Edit action for every non-archived Project row regardless of the effective `Projects.edit` grant. Its Create form was also always visible, including for users without `Projects.create`.

The active index.html now derives Project Register actions from the authenticated context's effective Projects grants. The form card is available to Create users; Edit-only users see it only after selecting a Project row. Edit row controls are disabled without Projects.edit, and `startEditProject()` independently denies before DOM writes when the grant is absent. Archived Project Edit remains disabled; Archive/Restore remain disabled until canonical separate grants and an authorized Restore path exist.

Offline regression covers Create/Edit grant interpretation, row-control gating, form visibility contract and direct-handler denial before DOM access. Exact-commit CI: [run 50579754190](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50579754190) — SUCCESS; **336 passed / 0 failed / 0 skipped**.

PMS-SEC-003, DEP-100 and XWP-051 remain OPEN; TST-SEC-001 remains NOT_STARTED. This closes only the Project Register Edit/Create visibility sub-gap; backend `apiCreateProject`/`apiUpdateProject` authorization remains authoritative, and Archive/Restore is still intentionally disabled. No Project row or environment was accessed or changed.
### 10.51 PMS-SEC-014 / TST-SEC-009 / XWP-061 — Project Register Create/Edit action visibility (2026-12-20)

The active Project Register now derives Create and Edit visibility from hasProjectActionGrant_('create'/'edit'). The project form is hidden unless the actor has Create or is editing an existing record with Edit; row Edit controls are disabled without Projects.edit and for archived Projects. Archive/Restore remains separately disabled pending canonical Projects.archive and Projects.restore grants.

Offline source-contract regression verifies the Project Register action visibility gates. Exact-commit CI: [run 50579754190](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50579754190) — SUCCESS; **336 passed / 0 failed / 0 skipped**.

PMS-SEC-014 and XWP-061 remain OPEN; TST-SEC-009 remains NOT_STARTED. This closes only the Create/Edit UI visibility sub-gap; backend lifecycle transitions, separate Archive/Restore grants, positive/negative authenticated behavior, audit and isolated TEST acceptance remain outstanding. No Project record or environment was accessed or changed.
### 10.52 PMS-SEC-004 / TST-SEC-001 — Project Register Projects.view page authorization (2026-12-20)

The only direct `assertPageAccess_()` backend caller was `apiGetProjectRegisterData()`, which used the role-derived `Project_Register` page key before reading Project rows. The endpoint now calls `assertPermission_('Projects', 'view', null)` first. The active UI also derives Project Register navigation and `switchView('register')` from the effective Projects.view grant rather than the role-only pageAccess value.

Offline VM tests verify denial before any Project-table read without Projects.view, assigned-Project filtering when the grant is present, and navigation/switchView parity. Exact-commit CI: [run 50580133583](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50580133583) — SUCCESS; **338 passed / 0 failed / 0 skipped**.

PMS-SEC-004 and DEP-009 remain OPEN; TST-SEC-001 remains NOT_STARTED. This closes the Project Register page's specific backend and active-UI View-gate mismatch only. Other role-derived pageAccess entries and feature-page mappings remain outstanding. No Project row or environment was accessed or changed.
### 10.53 PMS-SEC-003 / TST-SEC-001 — PMO digest dispatch fail-closed boundary (2026-12-20)

`apiDispatchPmoDigestEmail()` now throws immediately under DEC-019 before checking permissions, parsing recipients/body, accessing MailApp/GmailApp, acquiring a lock, reading Script Properties/source tables, or writing an audit event. This prevents the former Projects.view-only path from sending arbitrary client-supplied digest content while the dispatch action and source Export manifest remain unapproved.

Offline VM behavior test invokes the actual endpoint with counters for permission checks, email services, locks, properties, source reads and audit; every counter remains zero. Exact-commit CI: [run 50580049093](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50580049093) — SUCCESS; **338 passed / 0 failed / 0 skipped**.

PMS-SEC-003, DEP-100 and XWP-051 remain OPEN; TST-SEC-001 remains NOT_STARTED. Manual dispatch remains unavailable until a binding decision approves the capability and source/action contract, server-generated source manifest, recipient validation and durable duplicate-send protection. No email was sent and no live data or environment was accessed.
### 10.54 PMS-SEC-008 / DEP-072 / XWP-023 — bearer-token interim controls without lifecycle authorization (2026-12-20)

The current source defers new Client Presentation generation/publication before permission, source, AI, Drive, Spreadsheet or audit access. `apiGetPresentationScopeOptions()` returns only non-sensitive metadata and omits bearer token/URL values. `apiGetPublishedClientDeckByToken()` now requires a unique PUBLISHED token and exactly one non-archived owning Project; missing, duplicate or archived Project identities deny, and the public slide projection omits rawMetrics and speaker notes.

Offline VM behavior tests cover generation denial before side effects, management metadata redaction/source View gates, active-Project public read, and archived/missing/duplicate Project denial. Exact-commit CI: [run 50580828256](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50580828256) — SUCCESS; **340 passed / 0 failed / 0 skipped**.

**Traceability disposition:** PMS-SEC-008 remains intentionally UNMAPPED to TST-SEC-003 while DEC-019 defers the full revoke/rotate/expiry capability; do not treat the interim public-reader checks as acceptance of token lifecycle. The two policy gaps remain PMS-SEC-007 and PMS-SEC-008. No token was issued, retrieved, rotated or revoked and no live sheet or environment was accessed.
### 10.55 PMS-SEC-019 / TST-SEC-021 — bootstrap invocation path remains unavailable (2026-12-20)

The public `initializeFirstAdministrator()` and `initializeConfiguredTestAdministrator()` wrappers are fail-closed stubs that throw before Script Properties or Spreadsheet access. The actual implementations are underscore-suffixed private helpers; they are not exposed through `google.script.run` and are not directly selectable as Apps Script editor Run targets. The source comment and public error messages were corrected to remove the unsupported instruction to run these private helpers directly from the editor.

Added an offline source regression that asserts the current invocation status is explicitly DISABLED and no source comment claims a direct editor Run path. Exact-commit CI: [run 50581339659](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50581339659) — SUCCESS; **340 passed / 0 failed / 0 skipped**.

PMS-SEC-019 / DEP-108 remain OPEN; TST-SEC-021 remains NOT_STARTED. No approved editor-only invocation mechanism exists. WP-05 must define and verify a supported editor-only entry path and independent owner/editor roster before any bootstrap execution. Do not call the underscore helpers, add a public pass-through wrapper, read bootstrap Script Properties, or access any live database as a workaround.

### 10.55 PMS-SEC-025 / DEP-127 / XWP-063 — derived progress engine caller census (2026-12-20)

Created `PMS_SEC_025_DERIVED_PROGRESS_CALLER_CENSUS.md` after a branch-wide search of `Code.gs`, `Database.gs` and `ExecutionHierarchyProgress.gs` at source/test commit `afa79906e183f01bd3cbc8176b5a852032262982`. The private `recalculateProjectProgressEngine_()` is defined in `Database.gs`; all 16 call expressions were found in `Code.gs`: ten primary endpoint paths and six rollback/compensation paths. No call expression was found in `ExecutionHierarchyProgress.gs`.

The census records each primary caller's current preflight, Project/ancestry/ownership checks, conditional secondary grants and rollback path. It distinguishes explicit canonical gates (`Project_Schedule.edit`, `Projects.edit`, `Quality_Management.view`, `Activities.edit`, and Progress actions) from source-era `WBS_Schedule` / `Schedule_Activities` and privileged-role checks. The latter remain unresolved against the canonical Assignment-scoped grant contract and are not declared equivalent.

The source inspection identifies the engine's intended derived write scope as preserved progress-input initialization fields, derived Module/Activity/Task/Sub-Task progress fields, and Project aggregate progress/timestamp fields. This remains a source-derived description, not an exhaustive tested field allowlist. TST-SEC-015's existing offline behavior test proves only the explicit `apiRecalculateWeightedProgress()` denial preflights; it does not establish all caller combinations, exact write-set, positive paths, rollback/read-back or isolated TEST behavior.

The census is documentation/static evidence only. It does not close PMS-SEC-025, DEP-127 or XWP-063; TST-SEC-015 remains NOT_STARTED. The last complete offline regression remains GitHub Actions run [50581620311](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50581620311), SUCCESS, 340/340, on the code/test baseline `afa79906e183f01bd3cbc8176b5a852032262982`; subsequent changes through the current branch checkpoint are documentation-only. WP-02 remains ACTIVE — AUDITING. No live endpoint, Apps Script/Sheets, TEST/DEVELOP/Production environment, permission row, migration or deployment was accessed or changed.


### 10.56 PMS-SEC-025 / DEP-127 / XWP-063 — progress calculator input isolation and bounded update shape (2026-12-20)

The first bounded source implementation under the derived-progress census changes `ExecutionHierarchyProgress.gs` so `calculateExecutionHierarchyProgress_()` clones each supplied Module, Activity, Task and Sub-Task row before attaching temporary calculation metadata. This prevents internal `__CalculatedProgress` properties from mutating caller-owned row objects through shallow array copies.

Added `tests/execution_hierarchy_progress.test.js` to verify: (1) caller-owned input rows remain unchanged; (2) hierarchy update descriptors contain only `Planned_Progress` and `Actual_Progress`; and (3) expected Module and Project roll-up values remain unchanged. Exact-commit GitHub Actions run [50585050337](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50585050337) passed **343/343** tests on commit `aec148708f5cc01d5af12379641ddee5194436bb`.

This is a bounded pure-calculator isolation test, not proof of the complete `recalculateProjectProgressEngine_()` write-set. It does not yet test preserved-input initialization fields, the 10 primary caller authorization paths, positive grant combinations, denial-before-write across all callers, Apps Script/Sheets read-back or rollback. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No live or historical data was accessed or changed.


### 10.57 PMS-SEC-025 / DEP-127 / XWP-063 — derived progress engine write-set fixture (2026-12-20)

Added `tests/progress_engine_write_allowlist.test.js`. It executes the actual private `recalculateProjectProgressEngine_()` with deterministic in-memory ports and the actual initialization, ownership and hierarchy calculator helpers. The exercised Project → Module → Activity → Task scenario asserts:
- Activity and Task initialization writes are limited to `Reported_Planned_Progress`, `Reported_Actual_Progress` and `Progress_Input_Initialized`.
- Activity, Task and Module derived writes are limited to `Planned_Progress` and `Actual_Progress`.
- Project aggregate writes are limited to `Overall_Planned_Progress`, `Overall_Actual_Progress` and `Updated_At`.
- An already initialized Activity's reported input snapshots are not rewritten; unrelated Project/Module/Activity/Task metadata is preserved.

Exact-commit GitHub Actions run [50613597916](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50613597916) passed **345/345** on source/test commit `46d3ee5533a1f5668c6dd795b2c0dafba688402f`.

This fixture proves the observed write descriptors only for the exercised hierarchy and method. It does not exhaust alternative hierarchy shapes, all progress methods, ten public caller grant paths, partial-write/rollback behavior or isolated TEST. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No live endpoint, spreadsheet, permission row or environment was accessed or changed.


### 10.58 PMS-SEC-025 / DEP-127 / XWP-063 — nested Task/Sub-Task write-set fixture (2026-12-20)

Extended `tests/progress_engine_write_allowlist.test.js` with a nested Project → Module → Activity → Task → Sub-Task fixture. The test verifies that Activity, Task and Sub-Task initialization writes are limited to `Reported_Planned_Progress`, `Reported_Actual_Progress` and `Progress_Input_Initialized`; derived writes remain limited to `Planned_Progress` / `Actual_Progress` on Activity, Task and Module; and the Sub-Task leaf receives only preserved-input initialization in this scenario. Expected Project roll-up and unrelated Sub-Task metadata preservation are also asserted.

Exact-commit GitHub Actions run [50613756304](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50613756304) passed **346/346** on commit `25109687ead695367e83975e852dff1903782c4b`.

The test extends offline write-shape evidence only. It does not prove all progress methods, caller-specific authorization, partial-write/rollback, Apps Script/Sheets read-back or isolated TEST. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING.

### 10.59 PMS-SEC-025 / DEP-127 / XWP-063 — progress-method engine fixtures (2026-12-20)

The actual-engine deterministic write-set fixture now covers two additional methods. Quantity-Based Accomplishment verifies quantity-derived actual progress and Target_Quantity-weighted Activity/Module/Project roll-ups. Manually Approved WBS Weights verifies sibling Activity allocations and the resulting weighted roll-ups. The first CI attempt failed because the synthetic quantity fixture omitted the Module Target_Quantity required by the source's Module-to-Project weighting; the fixture was corrected without changing application source. Exact-commit offline CI run [50616380192](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50616380192) passed **348/348**.

This evidence does not cover Accepted Quantity-Based Accomplishment evidence, Duration-Based Weighting, all malformed/empty hierarchy cases, every public caller's grant combinations, partial-write/read-back/rollback or isolated TEST. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No live endpoint, spreadsheet, permission row or environment was accessed or changed.

### 10.60 PMS-SEC-025 / DEP-127 / XWP-063 — accepted quantity and duration method fixtures (2026-12-20)

Actual-engine offline fixtures now cover Accepted Quantity-Based Accomplishment and Duration-Based Weighting. Accepted Quantity-Based Accomplishment confirms only Accepted quality records contribute, Pending records are ignored, and accepted leaf quantities roll up through the hierarchy without mutating source acceptance records. An additional negative fixture rejects a zero accepted quantity before any progress write. Duration-Based Weighting confirms Baseline_Duration is used for hierarchy weighting and verifies expected roll-up values. Exact-commit offline CI run [50617083907](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50617083907) passed **351/351**. The earlier accepted-quantity-only commit's exact run [50617013399](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50617013399) passed 349/349.

This evidence does not exhaust malformed/duplicate/cross-project/non-leaf acceptance references, all empty hierarchy shapes, all ten public callers' grant combinations, partial-write/read-back/rollback or isolated TEST. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No live endpoint, spreadsheet, permission row or environment was accessed or changed.


## CURRENT SESSION CHECKPOINT — duplicate accepted-quantity identity rejection — 2026-12-20

**Verified branch HEAD before test commit:** `c68454bb7793bb6e01c0eea7cf9b82bedb1960af`  
**Test commit / current verified branch HEAD:** `d00e246913d2b53b8c8f36bcd7df7c5024c0cec1`  
**Exact-commit offline CI:** [GitHub Actions run 50631451424](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50631451424) — SUCCESS.

### Work implemented
- Added an actual-engine negative fixture to `tests/progress_engine_write_allowlist.test.js` with two Accepted quality records sharing the same `Acceptance_ID`.
- Verified the engine rejects duplicate accepted identity before any progress write and leaves both source acceptance rows unchanged.
- This exercises the existing source guard at `Database.gs` accepted-quantity validation; no application source behavior was changed.

### Evidence limits / controls
- This is deterministic offline evidence for duplicate accepted IDs only. It does not close the malformed-row, ancestry, leaf-only, all-caller authorization, partial-write/read-back/rollback, or live Apps Script/Sheets evidence gaps.
- WP-02 remains ACTIVE — AUDITING. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. No Work Package, finding, dependency, acceptance scenario, or gate was closed/promoted.
- WP-01 remains design-closed only with implementation/acceptance outstanding. WP-09 remains reserved for separately authorized live TEST verification and acceptance.
- No live endpoint, spreadsheet, permission row, TEST/DEVELOP/Production environment, migration, or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** continue source-backed negative tests for accepted-quantity ancestry and malformed/incomplete input, then test caller-specific authorization only where the canonical contract is explicit. Keep WP-02 open and do not issue its Exit Audit until all exit evidence is met.

## CURRENT SESSION CHECKPOINT — accepted-quantity ancestry and leaf-only negative fixtures — 2026-12-20

**Verified branch HEAD before test commit:** `2697e5dbdc0746e2049478dcf76bfd9acc6960d3`  
**Test commit / exact tested HEAD:** `d0437e7e3c6a1b771bfa65c495a46668f8d3ee20`  
**Exact-commit offline CI:** [GitHub Actions run 50635781125](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50635781125) — SUCCESS; **354 passed / 0 failed / 0 skipped**.

### Work implemented
- Added an actual-engine negative fixture proving an Accepted quality record with inconsistent Activity ancestry is rejected before any progress write.
- Added an actual-engine negative fixture proving Accepted quality quantity cannot target a Task with active Sub-Tasks (non-leaf target); rejection occurs before any progress write.
- Both fixtures assert source acceptance rows remain unchanged. Validation behavior is already implemented in `Database.gs`; this tranche adds deterministic offline evidence and does not change application source.

### Evidence limits / controls
- Together with the prior duplicate-ID and non-positive-quantity fixtures, the accepted-quantity suite now covers those four specific failure cases. It does not establish full malformed-row validation, cross-project foreign acceptance detection, all non-leaf variants, every caller's authorization, read-back/rollback safety, or live Apps Script/Sheets behavior.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- WP-01 remains design-closed only with implementation/acceptance outstanding. WP-09 remains reserved for separately authorized live TEST verification and acceptance.
- No live endpoint, spreadsheet, permission row, TEST/DEVELOP/Production environment, migration, deployment or historical data was accessed/changed. No paid service was used.

**Next exact action:** inspect the accepted-quantity validation for remaining schema/ownership gaps (especially missing IDs and foreign-project acceptance rows) and continue caller-specific authorization tests only where canonical permission contracts are explicit. Do not infer behavior where the current contract is silent; keep WP-02 open and do not issue its Exit Audit until all exit evidence is met.

### 10.61 PMS-SEC-025 / DEP-127 / XWP-063 — missing accepted-quantity identity (2026-12-20)

Added an actual-engine offline negative fixture in `tests/progress_engine_write_allowlist.test.js` for an Accepted Quality_Acceptance row with a blank `Acceptance_ID`. The existing source guard rejects it before any progress write; the fixture verifies the source acceptance row remains unchanged. No application source behavior changed. Exact-commit offline CI: [run 50638528297](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50638528297), queued when recorded; recheck result.

Together with prior fixtures, the exercised failure cases are missing/duplicate Acceptance_ID, non-positive accepted quantity, inconsistent Activity ancestry and a non-leaf Task target. This does not prove the complete Quality_Acceptance schema/ownership contract, foreign-project row handling, all node-type/ID mismatch cases, every caller's authorization, read-back/rollback or isolated TEST. Current source filters Accepted rows by Project_ID before validation; whether foreign-project rows must be rejected or excluded is unresolved pending the authoritative writer/ownership contract. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING.

### 10.62 PMS-SEC-025 / DEP-127 / XWP-063 — accepted quantity target integrity (2026-12-20)

Added actual-engine offline negative fixtures in `tests/progress_engine_write_allowlist.test.js` for mismatched `Execution_Node_Type`, mismatched `Execution_Node_ID`, and Accepted quantity targeting a non-leaf Activity. Each fixture verifies rejection before progress writes and preservation of the source Quality Acceptance record. Existing Database.gs validation is exercised; application source unchanged. Exact-commit CI [50639635842](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50639635842) queued at checkpoint creation; recheck.

Combined accepted-quantity offline cases now include missing/duplicate Acceptance_ID, non-positive quantity, inconsistent Activity ancestry, non-leaf Task/Activity target, and execution node type/ID mismatch. This is not full caller, write-set, authorization, partial-write/read-back/rollback or live TEST acceptance. Foreign-project row handling remains unresolved pending authoritative Quality Acceptance writer/ownership contract. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 NOT_STARTED; WP-02 ACTIVE — AUDITING.


### 10.63 PMS-SEC-025 / DEP-127 / XWP-063 — Quality Acceptance Project scope and foreign-Project filtering (2026-12-20)

Branch-wide source reconciliation located `Governance.gs apiRecordQualityAcceptance(projectId, payload)`: the writer requires Quality_Management.approve, an active Project assignment and active Project, validates execution-node ownership/ancestry against the supplied Project_ID, and persists that server-supplied Project_ID. `Database.gs recalculateProjectProgressEngine_(projectId)` intentionally selects Accepted records whose Project_ID exactly matches the requested Project. Foreign-Project records are therefore excluded from this Project's roll-up rather than treated as malformed same-Project evidence.

Added actual-engine fixture in `tests/progress_engine_write_allowlist.test.js` with one valid P-1 Accepted record and one malformed-but-foreign P-OTHER Accepted record. It verifies only P-1 quantity contributes, the foreign row does not block P-1 recalculation, and source rows remain unchanged. Test commit `4b2615b71efe55749ab2d95231312addf54a97d2`; exact-commit CI [50643072522](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50643072522) queued at checkpoint creation; recheck.

This resolves the Project-filter interpretation only; it does not close PMS-SEC-025, DEP-127, XWP-063 or TST-SEC-015. All-caller authorization, complete engine write-set, optional/ambiguous typed-node contract, read-back/rollback and isolated TEST evidence remain outstanding. WP-02 remains ACTIVE — AUDITING.


### 10.64 PMS-SEC-025 / DEP-127 / XWP-063 — ambiguous accepted child execution references (2026-12-20)

Source-backed contract reconciliation: `Governance.gs apiRecordQualityAcceptance()` rejects more than one selected child target (`Sub_Activity_ID` and `Task_ID`) before write. The progress engine previously selected the first populated child reference and ignored the second. Updated `Database.gs recalculateProjectProgressEngine_()` to reject multiple populated child target fields before any progress write; `Activity_ID` remains allowed as ancestry when one child target is present. Added an actual-engine negative fixture proving fail-closed rejection and unchanged source row. Source correction `1185b6afd3a467f16ed2b29d3f2186edfcbcecbd`; test commit `f12d8fccc2bb0440082d8be5b6ba0fed69c46800`; exact-commit CI [50643217331](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50643217331) passed **360/360**.

Project-scope fixture in test commit `4b2615b71efe55749ab2d95231312addf54a97d2` passed [50643072522](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50643072522), **359/359**. It confirms a foreign-Project Accepted row is excluded from the requested Project's roll-up and left unchanged.

These narrow tests do not close PMS-SEC-025 / DEP-127 / XWP-063 or TST-SEC-015. Full caller authorization, exhaustive write-set, read-back/rollback and isolated TEST remain open; WP-02 remains ACTIVE — AUDITING.


### 10.65 PMS-SEC-025 / DEP-127 / XWP-063 — progress engine write-then-throw compensation fixture (2026-12-20)

Added a deterministic actual-engine failure-injection fixture in `tests/progress_engine_write_allowlist.test.js`. It injects an error after the Module derived-progress write has been applied, then exercises the actual `restoreProgressRowsIfUnchanged_()` compensation helper and verifies the persisted Project, Module, Activity and Task progress/input fields return to their original values. The test does not alter application source.

Final test commit `a8fea5931056111e979502843924615ebeba54c3`; exact-commit offline CI [50646128600](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50646128600) SUCCESS, **361/361**. The initial fixture attempt `cbf5fa8f0e354ca730f3362b1626e3090efb3ad6` failed because the harness omitted blank persisted progress-input fields and compared a transient in-memory hierarchy property as if persisted; corrected fixture passed.

This establishes one offline write-then-throw compensation case only. Real Sheets read-back, partial batch semantics, concurrent foreign-change refusal, other failure boundaries, all caller authorization and isolated TEST remain open. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No exit audit or gate promotion is claimed.


### 10.66 PMS-SEC-025 / DEP-127 / XWP-063 — concurrent derived-field change during progress rollback (2026-12-20)

Added an actual-engine failure-injection fixture that applies the Module progress write, simulates a concurrent external change to Activity.Actual_Progress, then throws. The test verifies `restoreProgressRowsIfUnchanged_()` refuses to overwrite the conflicting Activity field while restoring uncontested Module and Task changes. No application source behavior changed.

Test commit `fa958272661819bf152e7a57aecddf1fdcb741ac`; exact-commit offline CI [50646272469](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50646272469) SUCCESS, **362/362**. Preceding exact write-then-throw compensation fixture passed [50646128600](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50646128600), **361/361**.

These tests remain deterministic offline evidence; they do not prove real Sheets read-back/cache invalidation, partial batch semantics, all failure boundaries, every caller's authorization or isolated TEST. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No exit audit or gate promotion is claimed.



### 10.67 PMS-SEC-025 / DEP-127 / XWP-063 — weighted progress public endpoint permission and rollback boundary (2026-12-20)

The public Gantt UI invokes `apiRecalculateWeightedProgress()`. Source inspection confirms three gates: `Project_Schedule.edit` for recalculation; `Projects.edit` additionally when changing `Progress_Method`; and `Quality_Management.view` additionally for Accepted Quantity-Based Accomplishment. Source-level regression tests assert these gates occur before the first Project write.

The former endpoint catch block restored full Activity/Sub-Activity/Task records unconditionally. A fresh post-engine after-image is not a safe expected state because a manual Sheet edit between engine return and read-back could be mistaken for an engine write. The outer full-record rollback was removed. Engine-owned conditional compensation remains responsible for failures inside the engine; if the engine succeeds and the later audit write fails, the endpoint refuses unsafe outer rollback and surfaces an explicit audit-transaction failure. A requested Progress_Method change is conditionally restored only when the engine itself fails and the field still matches the requested value.

Final source/test commit `1582b622e332314e49041fa9277767cb71ff9e3c`; exact-commit offline CI [50648812339](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50648812339) SUCCESS, **364/364**. New tests are source-contract assertions; no dynamic endpoint harness or live Sheets evidence is claimed. An engine-success/audit-failure can leave the completed roll-up applied without a success audit, and this remains a non-atomic acceptance gap.

PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, scenario, dependency, Work Package or gate closed/promoted.


## CURRENT SESSION CHECKPOINT — weighted progress endpoint runtime harness — 2026-12-20

**Test commit:** `d95d2086b1c3a49913108ce6f81303f0b7a32bdb`
**Exact-commit offline CI:** [GitHub Actions run 50649545095](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50649545095) — SUCCESS; **368 passed / 0 failed / 0 skipped**.

### Work implemented
- Added a deterministic VM harness that executes the actual `Code.gs apiRecalculateWeightedProgress()` endpoint with in-memory Project, permission, audit and progress-engine ports.
- Runtime permission coverage now verifies: `Project_Schedule.edit` alone permits a recalculation using the existing method; changing the method additionally requires `Projects.edit`; selecting Accepted Quantity-Based Accomplishment additionally requires `Quality_Management.view`. Denied method/quality combinations are rejected before Project writes or engine execution.
- Injected an audit-writer failure after successful engine completion and a simulated concurrent manual Project description edit. The endpoint reports the applied-but-unaudited state and preserves the concurrent description edit; it does not attempt unsafe outer rollback.
- Injected engine failure after a requested method change. The harness verifies the endpoint restores only `Progress_Method` when its value remains the endpoint's requested value, and refuses restoration when an external change has replaced it.
- Two intermediate harness-only CI attempts failed due to test extraction/newline construction defects. Both were corrected in the final test commit; no application source correction was needed in this tranche.

### Evidence limits and controls
- This is deterministic offline endpoint execution using stubs, not live Apps Script/Sheets read-back, lock behavior, audit persistence, or isolated TEST acceptance. The audit-failure case deliberately confirms the documented non-atomic applied-but-unaudited state; it does not close that acceptance gap.
- WP-02 remains ACTIVE — AUDITING. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- No live endpoint, spreadsheet, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** continue remaining WP-02 caller-specific authorization and progress-engine write-set/failure-boundary evidence, reusing branch-wide tests and source findings. Keep WP-02 open; do not issue its Exit Audit or advance to WP-03 until every exit criterion is evidenced.
