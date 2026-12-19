# RPC Security Offline Correction Scope — Design Review

**Date:** 2026-12-17  
**Authoritative branch at drafting:** `modernization/control-baseline`  
**Source reviewed:** `Security.gs` blob `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`  
**Endpoint crosswalk:** `docs/modernization/RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv`  
**Crosswalk coverage:** 107 allowlisted RPC endpoints; 60 idempotent mutation endpoints; 107/107 allowlisted endpoints have request-schema entries.  
**Status:** APPROVED OFFLINE IMPLEMENTATION IN PROGRESS — NOT LIVE/TEST/PRODUCTION AUTHORIZATION.

## 1. Confirmed entry-path findings

### 1.1 Direct callable endpoint wrappers

`installApiAuthenticationGuards_` wraps the 107-name private API allowlist, except the dedicated `apiLoginWithGoogleCredential` identity-bootstrap endpoint. The wrapper obtains the current user context and checks authentication, then calls the original endpoint. It does **not** call `validateApiV2Request_`.

Consequently, a direct call to an allowlisted endpoint does not receive the common request-schema validation performed by `apiDispatchV2`. Endpoint-local validation may exist, but it is not a consistent substitute for the declared request contract.

### 1.2 Legacy compatibility dispatcher

`apiDispatch(functionName, args, token)` checks the endpoint allowlist and authentication, sets the call token, and invokes the endpoint. It does **not** call `validateApiV2Request_`.

This is a second schema-validation bypass when the compatibility dispatcher is called directly. Calls through `apiDispatchV2` do validate the argument array and schema before dispatch. The correction must cover both direct endpoint wrappers and the compatibility dispatcher without creating an unvalidated internal route or unintentionally validating twice.

### 1.3 Schema inventory is not proof of complete validation

- `API_V2_REQUEST_SCHEMAS_` contains **109** entries: the 107 allowlisted endpoints plus the dedicated password-login and logout routes.
- `API_V2_OBJECT_SCHEMAS_` contains **30** nested-object definitions.
- Static body census found direct `assertPermission_` calls in 73 endpoint bodies and no direct call in 34. The 34 are **not** a count of unprotected endpoints; they include shared authorization helpers, trusted-Administrator checks, composite per-resource flags, authenticated context routes and the public Google credential login route.
- Every one of the 107 allowlisted endpoints has a schema entry.
- `validateApiV2Request_` returns true when no schema is found. Private allowlisted endpoints should fail closed if their schema is absent.
- Nested object validation is defined only where an `API_V2_OBJECT_SCHEMAS_` entry exists. The current validator checks declared required fields and basic types but does not generally reject unknown nested keys or prove all field lengths, enums, numeric ranges, array item shapes and cross-field invariants.

The endpoint crosswalk records schema-entry presence and source signatures. It does not yet certify that every schema is semantically complete. The three authentication routes require their own explicit compatibility treatment; do not wrap or block the unauthenticated identity-verification flow as though it were an authenticated Project RPC.

## 2. Confirmed completed-idempotency replay finding

In `dispatchIdempotentMutationV2_`, a matching ledger row with status `COMPLETED` and the same payload fingerprint returns the stored `Response_JSON` before calling `apiDispatch`. The current actor is authenticated and the actor/endpoint/Project/key scope is checked, but the endpoint's own authorization and record/workflow guards are not re-executed before the cached response is disclosed.

A user's role grants, trusted-Administrator status, Project assignment, record ownership or source-module access may have changed since the original request. The cached response can therefore be returned without proving that the caller still has the current right to receive it. This is a source-confirmed design gap; it is not evidence of a live exploit.

## 3. Proposed coordinated correction batch

### A. One request-validation contract across all supported ingress paths

1. Make the declared request schema mandatory for every private allowlisted endpoint; unknown or missing private endpoint schemas deny by default.
2. Enforce schema validation before any endpoint mutation, idempotency-ledger reservation, audit write or external side effect.
3. Cover direct endpoint wrappers and the legacy `apiDispatch` compatibility route, as well as the existing `apiDispatchV2` route.
4. Preserve the three explicit authentication routes (`apiLoginWithPassword`, `apiLoginWithGoogleCredential`, `apiLogout`) with their own declared schemas and unauthenticated/authenticated semantics.
5. Reconcile nested payload schemas against the accepted argument contract in the crosswalk. Add required fields, types, bounds, enumerations, array-item contracts and cross-field invariants where source evidence supports them. Decide endpoint-by-endpoint whether unknown nested fields are rejected; do not silently break accepted clients.
6. Use one internal validated dispatch path so validation cannot be skipped by a compatibility route and cannot be accidentally bypassed by a wrapper/original-function reference. Avoid a mutable global “already validated” flag.

### B. Read-only reauthorization before completed replay disclosure

1. Add a fixed endpoint authorization-policy registry derived from the reviewed crosswalk. Every idempotent endpoint must have an explicit policy; missing/unknown policy denies replay disclosure by default.
2. Resolve the current actor from the supplied session token at replay time, under the same serialized execution boundary. Keep token context available to authorization helpers during the policy check and clear it in a `finally` path.
3. Recheck the current canonical resource/action entitlement, trusted-Administrator boundary where required, Project assignment/global scope, exact record ownership and any source-union requirements relevant to disclosure.
4. For dynamic registry/report endpoints, resolve only the fixed server-side registry key and deny unknown keys. For composite endpoints, require the complete approved source View union or the specifically approved partial-response contract; never substitute a broad page or management-role gate.
5. Keep DEC-019 deferred capabilities blocked: digest dispatch, snapshot capture/read, escalation read/write and Client Presentation generation/publication. Trigger configuration and System Readiness remain trusted-Administrator-only. Client Presentation metadata must follow the exact source View union and must never return a bearer token or share URL.
6. Revalidate authorization to disclose the cached response, not the pre-mutation business transition. A successful original request may have changed the workflow state; replay must not rerun the mutation or incorrectly require the old pre-state. Apply only those current-state checks necessary to establish current read/disclosure entitlement.
7. If reauthorization fails, do not return cached response and do not re-run the mutation. Do not append a second mutation audit or change the completed ledger result merely because the replay caller is no longer authorized.
8. Preserve the existing actor + endpoint + Project + idempotency-key scope and payload fingerprint conflict behavior.

### C. Crosswalk-driven source/target reconciliation required before implementation

The 107-row crosswalk is a draft. Material items already captured include:

- Project, Module and Activity archive/restore source checks currently use Edit; DEC-013 requires distinct Archive and Restore actions.
- Execution hierarchy save/archive functions use source WBS permissions but map to canonical Tasks and Sub_Tasks; source identifiers are migration evidence only.
- System Readiness and Digest Trigger Status expose system metadata under broader Project/management-role checks than DEC-019 permits. Digest trigger writes do perform an Administrator check under lock; target design should remove the unnecessary Project-grant dependency while preserving the trusted-Administrator check.
- Project Register reads use a page gate and assignment filtering without a Projects.view check.
- Role/assignment administration responses need the Users_Admin boundary; global identity administration remains trusted-Administrator-only.
- PMO and composite reads require exact source View unions, not a new PMO permission resource.
- Schedule CSV export spans several canonical resources but currently uses a single source schedule Export check; the target contract requires the exact canonical Export union.
- Portfolio CSV export does check the effective Projects.export Boolean after Projects.view. Security.gs constructs permission action values as explicit Booleans, so a missing-grant fail-open is **not** established by this source path.
- `apiSaveMeetingRecord` and `apiSaveChangeRequest` currently use a create permission check for both new and existing records; update authorization requires explicit reconciliation.
- `apiArchiveExecutionRecord` has a separate idempotency scope defect: its Project_ID is the third primitive argument but `idempotencyProjectScope_` does not map that positional index. The payload fingerprint still includes the Project_ID, so this is a Project-key namespace collision/availability defect, not evidence of cross-Project cached-response disclosure. Reuse existing DEP-105 and TST-SEC-008: add the third-argument mapping and verify ledger Project_ID/Scope_Key separation without cached disclosure.
- `apiApplyApprovedChangeSet` currently validates the approved Change Set and `Approvals.approve`, but does not preauthorize every operation's target resource/action before the Prepared journal or business write. Existing PMS-SEC-024 / DEP-126 / TST-SEC-014 / XWP-062 requires atomic per-operation Edit/Delete preflight for Modules, Activities, Financial_Monitoring, Team_Workload, Risks, Document_Control and Quality_Management (with Document_Control.delete and Quality_Management.delete remaining conditional under the applicability matrix).
- `apiBuildUnifiedPmoDigest` has two distinct DEC-019 contracts: read requires the nine-source View union; the client Copy Digest action must require the exact same nine-source Export union before exportable `digestText` is returned. Current source returns text after View-oriented checks.
- `apiGetPresentationScopeOptions` currently returns `shareToken` and `shareUrl` in ordinary metadata and reads Modules, Permits, Milestones, Deliverables and Risks without independent source View checks. Target metadata must redact both bearer values and enforce the exact DEC-019 source View union.
- `apiSaveProjectWbsDepth` is a fixed-depth compatibility endpoint that returns fixed metadata; it is not a target hierarchy mutation. Retire it or make it a separately scoped read-only/no-op contract; do not invent a write grant.
- Apply the adopted section 36 derived-progress policy: explicit recalculation requires Project_Schedule.edit; Projects.edit only when Progress_Method changes; Quality_Management.view for accepted-quantity evidence. Derived hierarchy progress writes are constrained internal system effects, not user Edit grants on every parent entity. Gantt quick-update requires Activities.edit. Progress-log/review Activity synchronization additionally requires Progress.approve and Project_Schedule.edit before the secondary Activity write.
- Conditional action applicability (for example Approvals.delete) must remain conditional, not become an ordinary assignment grant.

The target namespace and applicability must remain exactly those in DEC-001/002/013/014 and the binding 28-resource × 9-action matrix. No legacy-oriented key may be introduced as a target resource/action.

## 4. Required offline regression coverage

Add one consolidated Security RPC test tranche using mocked/injected Apps Script services. It must prove:

### Request validation
- Valid and invalid direct calls to a wrapped endpoint.
- Unauthenticated direct calls are rejected before endpoint execution.
- Valid and invalid calls through `apiDispatch`.
- `apiDispatchV2` rejects invalid input before idempotency reservation or mutation.
- Missing schema for a private allowlisted endpoint fails closed.
- Authentication routes preserve their explicit request and session semantics.
- Nested payload required fields, primitive types, bounds, enums, arrays and cross-field rules match the reviewed schemas.
- No mutation, audit write or ledger reservation occurs after validation failure.

### Completed replay reauthorization
- An authorized first request executes exactly once and stores its completed response.
- An authorized matching replay returns the same stored response without another mutation or audit.
- `apiArchiveExecutionRecord` uses its third positional Project_ID in the idempotency scope; same-key calls for different Projects must remain separately namespaced.
- Approved Change Set application is rejected before any write if any operation's canonical resource/action preflight fails.
- Digest read and copy/export are separately tested: View union alone cannot authorize copying exportable digest text.
- Client Presentation metadata never returns Share_Token/shareToken/shareUrl and requires every DEC-019 source View grant.
- Derived progress writes are limited to the section 36 internal field allowlist; linked Activity synchronization checks Project_Schedule.edit.
- Replay is denied after role/resource grant revocation, Project assignment revocation, record ownership change or loss of trusted-Administrator status.
- Composite-source replay is denied when a required source View entitlement is no longer present.
- Dynamic registry/report keys and record types are allowlisted; unknown values deny.
- Deferred DEC-019 capabilities remain blocked.
- Failed replay reauthorization neither discloses the cached response nor retries the mutation.
- Token context is restored/cleared correctly on success and every error path.

The existing 124/124 Core Execution result remains user-reported offline fake-port evidence. It is a separate test suite and does not cover these Security RPC cases.

## 5. Explicit non-scope and safety controls

- No permission grants or role rows are seeded, edited or migrated.
- No legacy resource namespace is promoted into the target architecture.
- No Production or live Apps Script/Sheets operation.
- No spreadsheet, Script Property, trigger, email, snapshot, publication, import/export, migration or deployment is executed.
- No TEST/DEVELOP resource is provisioned or modified.
- No new paid service, API, subscription or operating cost.
- Historical IDs and data remain preserved; no guessed mappings or silent corrections.
- Any eventual integration must be isolated and explicitly authorized; TEST validation remains mandatory before Production, and Production requires separate explicit authorization.

## 6. Review/approval boundary and next action

This document defines the proposed offline correction scope only. It does **not** authorize Security.gs implementation or grant changes.

**Next action:** review the 107-row endpoint crosswalk and this correction scope as one unit. Once the scope is accepted, implement one coordinated offline Security RPC correction batch with its regression tests, then request one fresh-ZIP full offline verification rather than repeated one-file/one-test runs.


## 7. Implementation progress — 2026-12-17

The user approved offline implementation of this scope. The following corrections have been committed to `modernization/control-baseline`:

- Common request-schema validation now runs on direct authenticated wrappers, legacy `apiDispatch`, and `apiDispatchV2`; missing schema entries fail closed.
- `apiArchiveExecutionRecord` now extracts Project_ID from positional argument index 2 for idempotency scope.
- Change Set execution preflights each operation against its canonical target resource/action before Prepared journal or business writes. Generic Document_Control and Quality_Management deletes fail closed while conditional applicability is unresolved.
- System Readiness and Digest Trigger Status require trusted Administrator identity. Digest trigger configuration is Administrator-only and cannot enable dispatch while DEC-019 defers it; the scheduled handler is inert.
- Unified PMO Digest read requires the exact nine-source View union and returns counts only. A separate Export RPC requires the exact nine-source Export union before returning clipboard-ready report text; the UI calls it only on Copy.
- Manual PMO digest dispatch, scheduled dispatch, snapshot read/capture and escalation read/write remain blocked under DEC-019.
- Client Presentation metadata requires Projects, Modules, Permits, Milestones, Deliverables and Risks View grants and omits bearer tokens/share URLs. Generation/publication remains blocked.
- Weighted progress, Gantt quick-update and linked Progress Log Activity synchronization follow the adopted section 36 canonical resource/action policy.
- GitHub Actions now runs the full repository Node test suite on pushes. Latest verified run: 143 passed, 0 failed, 0 skipped; [run 49942515680](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49942515680).

### Remaining blocking implementation work

- Completed idempotency replay still returns cached responses without a completed endpoint-specific current reauthorization/record-ownership policy. This is **not fixed** and remains the next security priority.
- Nested request-schema semantics are not yet complete for all 107 endpoints; field bounds, enums, array item shapes and cross-field constraints require evidence-based endpoint review.
- Dynamic registry authorization, Project Register View, `apiSaveProjectWbsDepth` disposition, remaining report/CSV export unions, and remaining response sensitivity/record-ownership checks remain open.
- The 143-test suite includes offline source-contract tests and the Core Execution offline suite; it does not prove Apps Script runtime, live Sheets, TEST acceptance or Production readiness.

No live Apps Script/Sheets, grants, permission rows, historical data, Script Properties, triggers, email, TEST/DEVELOP or Production resources were modified or accessed. No paid services were introduced. Existing register statuses and gates remain unchanged.


## 8. Interim completed-replay mitigation — 2026-12-17 (superseded by section 9)

The initial fail-closed mitigation prevented every completed replay from disclosing cached response data or rerunning the mutation while endpoint policies were unverified. Section 9 records the subsequent implementation of nine source-evidence-backed policies. The remaining 51 idempotent endpoints continue to fail closed. The target authorization crosswalk remains draft; replay-policy readiness is tracked separately in its dedicated columns.

## 9. Endpoint-specific replay policy tranche — 2026-12-17

Sixteen idempotent endpoints now have explicit read-only reauthorization callbacks in `PMS_IDEMPOTENCY_REPLAY_POLICIES_`: document revision create/approve/reject/submit-for-review/transmittal acknowledgement; Quality NCR/Action/Inspection creation; Quality Inspection result recording; Quality Action verify/transition; Quality NCR transition; Unified Action transition; Meeting transition. Each checks the endpoint's current source permission, current Project assignment, exact current record ownership and the stored response's identity and status/details against the current record. The generic helper rejects archived records and stale statuses. Close transitions require current approve permission.

The policy receives the raw stored response JSON only after the current authenticated context is rebuilt. The dispatcher parses and returns the cached response only after the policy returns true. All other idempotent endpoints remain fail-closed.

The crosswalk adds `Replay_Policy_Status` and `Replay_Policy_Evidence`, separate from the still-draft target authorization `Crosswalk_Status`: 16 policies implemented, 44 fail-closed/not implemented. Behavioral tests cover current-record success, revoked assignment, changed Project ownership, archived records and stale response status. Full offline regression [run 49947637847](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49947637847) passed **153/153**.

Cache design verified: `Role_Permissions` and `System_Settings` are CacheService-backed; Auth_Sessions, Users and Project_Assignments are direct sheet reads in the current authentication path. The replay gate invalidates Role_Permissions before context reconstruction.

Remaining 51 endpoints require endpoint-specific work for delete/dynamic registries, WBS hierarchy archive/restore, secondary writes, EVM segregation-of-duties, trusted global admin and DEC-019 blocks. No live app, TEST or Production resources were changed. This offline validation is not TEST acceptance.


## 10. Additional Quality Inspection replay policy — 2026-12-17

Added `apiRecordQualityInspectionResult` to the approved read-only replay registry. The policy requires current `Quality_Management.approve`, current Project assignment, exact `Quality_Inspections.Inspection_ID` ownership, and equality between the stored response's inspection ID, Completed status and result value and the current record. The offline behavioral regression covers this path. Full suite [run 49947637847](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49947637847) passed **153 tests, 0 failures, 0 skips**. The replay registry now covers 14 endpoints; the other 46 idempotent endpoints remain fail-closed.


## 11. Completed replay actor/cache behavioral regression — 2026-12-17

Added behavioral tests for current-token context reconstruction after authorization-state invalidation, original ledger actor verification before endpoint policy invocation, stored response JSON handoff to the endpoint policy, and fail-closed behavior on actor mismatch or policy denial. The full Node.js 24 offline suite [run 49947637847](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49947637847) passed **153 tests, 0 failures, 0 skips**. The endpoint replay registry remains at 16 implemented policies and 44 fail-closed endpoints. No live application, TEST or Production resource was touched.


## 12. Project-level replay policy tranche — 2026-12-17

Added `apiUpdateProject` and `apiArchiveProject` policies. Both recheck current `Projects.edit`, Project assignment and exact Project identity, then require canonical equality between the stored full Project response and the current Project row. Archive/restore additionally verifies that the current archived state matches the original flag; the Project-specific resolver permits a valid restore replay for an archived Project. Behavioral tests cover exact response match, stale response denial and archive-state matching. The registry now has 16 implemented policies and 44 fail-closed endpoints. Full offline regression [run 49948035644](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49948035644) passed **155/155**.


## Additional update-only replay policies — 2026-12-17

Three additional policies were implemented in \`Security.gs\` and covered by the consolidated offline regression:

- \`apiSaveFinancialItem\`: current \`Financials.edit\`; current assignment and active Project; response item ID and Project match the original update request; every returned item field matches the current row; linked Module ownership is rechecked.
- \`apiSaveProcurementItem\`: equivalent update-only checks under current \`Procurement.edit\`, using the configured Procurement tab and validating the linked Module.
- \`apiSaveTeamWorkloadAssignment\`: current \`Team_Workload.edit\`; verifies \`Assigned_Project_ID\`, exact current assignment fields and linked Module ownership.

The helper requires an existing ID in the original payload. Create operations for these endpoints remain fail-closed because the original payload has no existing record ID; the policy does not infer a generated ID. It is read-only and never calls the endpoint or repeats its writes. Unexpected response shape, stale response fields, missing/archived/cross-Project records, inactive Projects, missing linked Modules, or revoked authorization withhold the cached response.

The replay crosswalk now records 19 implemented source-rule policies and 41 fail-closed/not implemented idempotent endpoints. The draft target authorization mappings are unchanged.

Full offline Node.js 24 regression [run 49949599196](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49949599196): **156 passed, 0 failed, 0 skipped**, tested source/test commit \`3455467310df01d24add0f1f53805b8f9bd61d49\`.

No live Apps Script/Sheets, TEST/DEVELOP/Production, grants, historical data, Script Properties, triggers, migration or deployment were accessed or changed. No additional operating cost was introduced.

**Next:** continue with deletion and dynamic-registry endpoints, requiring exact audit-log identity/ownership and fixed registry key resolution before any policy is approved.


## Fixed-key Project Controls registry update replay — 2026-12-17

Implemented \`apiSaveProjectControlRecord\` update-only replay reauthorization in \`Security.gs\`:

- Registry key is resolved against an own property of the fixed server-side \`CONTROLS_REGISTRY_CONFIG\`; unknown and prototype keys are rejected.
- Only updates with an existing ID in the original payload are eligible; create replay remains fail-closed.
- The current module-specific \`edit\` permission, Project assignment, active Project and exact record-to-Project ownership are rechecked.
- Stored \`{success, record}\` must match the current record's full business-field set and values. The volatile \`_rowIndex\` is excluded.
- Supplied Module references are revalidated using the source reference validator.

Behavioral regression added for fixed-key resolution, permission context, assignment, active Project, current-row equality, linked Module validation, unknown/prototype keys, create replay and stale/extra response data.

Replay crosswalk: **20 implemented source-rule policies / 40 fail-closed** of 60 idempotent endpoints. Full Node.js 24 offline regression [run 49950217245](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49950217245): **157 passed, 0 failed, 0 skipped** on source/test commit \`402e317d28f126b781174636e05ecdacf3437c4e\`.

### Deletion replay decision

Deletion endpoints remain fail-closed. Their helper writes a before-image to Audit_Logs, but the replay policy interface has no unique audit event ID or request-to-audit correlation key. Matching only the record ID, action and module cannot safely distinguish repeated deletion lifecycles. Do not implement deletion replay until a unique, durable correlation exists and tests prove actor, Project ownership, exact before-image and current absence without ambiguity.

No live Apps Script/Sheets, TEST/DEVELOP/Production, historical data, grants, Script Properties, triggers, migration or deployment was accessed or changed. No additional operating cost introduced.

**Next:** WBS archive/delete and fixed-registry delete review with exact audit identity, lifecycle and reference integrity; then continue EVM/other endpoint-specific source-rule review.


## Weekly Report update replay — 2026-12-17

Added update-only \`apiSaveWeeklyReport\` replay policy using the shared read-only payload-update helper:
- Current \`Weekly_Reports.edit\`, Project assignment and active Project.
- Existing \`Report_ID\` must be present in the original request.
- Returned report identity and Project must match the request.
- Every returned report business field must match the current Weekly_Reports row.
- A supplied \`Main_WBS_ID\` is re-resolved and checked for same-Project ownership and non-archived state.

Create replay remains fail-closed. The policy never reruns the write and does not disclose stale report content.

The replay crosswalk now records **21 implemented / 39 fail-closed** of 60 idempotent endpoints. Full Node.js 24 offline regression [run 49950449234](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49950449234): **158 passed, 0 failed, 0 skipped** on source/test/crosswalk commit \`54e751b1068ef1f5852c2f3d690e67a2a0640e78\`.

Deletion endpoints remain fail-closed because the audit before-image has no unique durable correlation to the idempotency request. Record-ID/action matching is not sufficient to disambiguate repeated deletion lifecycles.

No live Apps Script/Sheets, TEST/DEVELOP/Production, historical data, grants, Script Properties, triggers, migration or deployment was accessed or changed. No additional operating cost introduced.

**Next:** continue WBS archive/delete and fixed-registry delete review with exact audit-event identity, lifecycle and reference integrity, then EVM segregation.



## 12. Complete private response-schema coverage — 2026-12-19

A fresh exact parse of current `Security.gs` found 108 unique private allowlist endpoints, 110 request-schema entries and 100 response-schema entries (one public deck reader plus 99 private entries), leaving nine private endpoints without endpoint-specific response schemas. The nine were `apiAdminResetPassword`, `apiReconcileChangeSetJournal`, `apiExportUnifiedPmoDigest`, `apiDeleteFinancialItem`, `apiDeleteProcurementItem`, `apiDeleteProjectControlRecord`, `apiDeleteTeamWorkloadAssignment`, `apiDeleteWeeklyReport` and `apiLoginWithGoogleCredential`.

Implemented in `Security.gs`:
- Added explicit success response schemas for all nine.
- The Change Set reconciliation contract validates its two Boolean outcomes, Change_Set_ID and status.
- Unified PMO Digest export validates digest text and count object.
- Delete/password-reset endpoints validate the stable success envelope.
- Google login validates token, expiry and typed user fields while preserving its existing controlled `success:false,error:string` legacy failure envelope. Malformed failure shapes remain rejected.
- The validator now supports typed fields inside a response record for the Google login user object.

Added `tests/security_rpc_response_contract.test.js` with seven tests for 108/108 private allowlist response-schema parity, the nine formerly missing contracts, valid and malformed response shapes, Google login legacy failure handling and delete/reset success envelopes.

Current response schema count is **109** (108 private endpoints + one public deck reader); no private allowlisted endpoint is missing a response schema. Full offline GitHub Actions run [50467099178](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50467099178) passed on exact source/test HEAD `cc07479de4c095a65258929550f4408efb9754e4`, running every repository test file.

This closes the identified code-level response-schema gap only. TST-API-001 remains NOT_STARTED and PMS-API-002 remains OPEN pending formal acceptance review. No live Apps Script/Sheets, TEST/DEVELOP/Production, credentials, session data, permission rows, or deployment was accessed or changed. No additional cost was introduced.

## 13. Endpoint authorization crosswalk parity — 2026-12-19

A branch-wide set comparison found the existing `RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv` had 107 endpoint rows while the private API allowlist had 108 names. The sole missing endpoint was `apiExportUnifiedPmoDigest`; no duplicate or extra rows existed. Added its source-backed row with the exact nine-source Export union, source View/privileged-management checks, project/portfolio scope, composite export classification and DEC-019 no-dispatch boundary. The draft now contains 108 unique endpoint rows matching the 108 private allowlist names.

The row remains `DRAFT_NOT_APPROVED`; it is a source mapping, not formal target design acceptance. The endpoint now also has an explicit response schema from §12's implementation tranche. No additional application code changed in this endpoint-crosswalk update.