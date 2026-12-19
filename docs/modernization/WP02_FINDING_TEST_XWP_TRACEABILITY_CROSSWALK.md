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
| PMS-SEC-004 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-005 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-007 | DESIGN_REQUIRED | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-008 | BLANK — unresolved | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-009 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-010 | BLANK — unresolved | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-011 | OPEN | CRITICAL | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-012 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-API-002 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | TST-API-001 |
| PMS-API-004 | BLANK — unresolved | MEDIUM | VERIFIED_CURRENT_SOURCE | TST-API-003 |
| PMS-API-006 | OPEN | HIGH | VERIFIED_CURRENT_SOURCE | TST-API-004 |
| PMS-SEC-013 | BLANK — unresolved | HIGH | VERIFIED_CURRENT_SOURCE | TST-SEC-008 |
| PMS-SEC-014 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | TST-SEC-009 |
| PMS-SEC-015 | OPEN | LOW | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-016 | OPEN | MEDIUM | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-API-008 | OPEN | LOW | VERIFIED_CURRENT_SOURCE | Not explicitly named |
| PMS-SEC-017 | OPEN | LOW | VERIFIED_CURRENT_SOURCE | Not explicitly named |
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
| PMS-SEC-004 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-005 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-007 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-008 | UNMAPPED | No test ID in finding acceptance criteria; status remains blank |
| PMS-SEC-009 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-010 | UNMAPPED | No test ID in finding acceptance criteria; status remains blank |
| PMS-SEC-011 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-012 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-API-002 | TST-API-001 | Explicit in finding acceptance criteria |
| PMS-API-004 | TST-API-003 | Explicit in finding acceptance criteria; finding status remains blank |
| PMS-API-006 | TST-API-004 | Explicit in finding acceptance criteria |
| PMS-SEC-013 | TST-SEC-008 | Explicit in finding acceptance criteria; finding status remains blank |
| PMS-SEC-014 | TST-SEC-009 | Explicit in finding acceptance criteria |
| PMS-SEC-015 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-016 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-API-008 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-017 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-018 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-019 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-020 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-021 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-022 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-023 | TST-SEC-013 | Explicit in finding acceptance criteria; preserve malformed severity-cell exception |
| PMS-SEC-024 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-SEC-025 | TST-SEC-015 | Explicit in finding acceptance criteria |
| PMS-SEC-026 | UNMAPPED | No test ID in finding acceptance criteria |
| PMS-AUD-003 | TST-SEC-013 | Explicit in finding acceptance criteria |

**Result:** 12 of 30 finding rows explicitly name at least one acceptance scenario; 18 of 30 remain unmapped at the finding-row level. The 12 explicit assignments reference 9 distinct scenario IDs: TST-SEC-001, TST-API-001, TST-API-003, TST-API-004, TST-SEC-008, TST-SEC-009, TST-SEC-013 and TST-SEC-015 (8 distinct IDs; TST-SEC-013 is shared by two findings). The count is eight distinct IDs. No mapping was added to the registers.

### 10.1 Exact XWP semantic finding links

The XWP register's own semantic_mapping_note explicitly identifies only these finding relationships:
- XWP-036 → PMS-API-002
- XWP-061 → PMS-SEC-023 and PMS-AUD-003
- XWP-062 → PMS-SEC-024
- XWP-063 → PMS-SEC-025
- XWP-064 → PMS-SEC-026

All other conceptual relationships remain unasserted by the register. In particular, do not convert scenario overlap into finding-to-XWP linkage. Preserve XWP-015 origin `UNRESOLVED` and XWP-007 origin `WP-01|WP-03`.

### 10.2 Evidence distinction

The six focused offline security suites (77 tests) are implementation/source-contract evidence. The 25 registered acceptance scenarios remain NOT_STARTED, including the scenarios with existing offline test support. Do not mark a scenario complete based only on suite presence or an offline CI pass. Live TEST evidence remains reserved for WP-09 and separately authorized actions.

### 10.3 Remaining exact mapping work

For each of the 18 unmapped finding rows, a proposed scenario link must be supported by a deliberate register amendment and a matching assertion specification. Before proposing any ID, inspect the full finding, existing scenario's expected result/evidence fields, source implementation and current tests. If the existing scenario does not cover the finding's full required behavior, create a new scenario only through the programme's controlled register process; do not overload an unrelated scenario. Preserve all blank statuses and the PMS-SEC-023 severity-cell integrity exception.
