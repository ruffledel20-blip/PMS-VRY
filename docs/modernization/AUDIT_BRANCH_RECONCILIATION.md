# Audit Branch Reconciliation Register

**Programme:** PMS-VRY Comprehensive Modernization  
**Authoritative destination:** `modernization/control-baseline`  
**Historical source:** `audit/repository-review`  
**Reconciliation date:** 2026-12-13  
**Status:** INITIAL INVENTORY COMPLETE — SEMANTIC ADJUDICATION OPEN

## 1. Purpose and branch authority

The `audit/repository-review` branch is retained as the historical read-only repository audit and evidence record. Its original `audit/03_BRANCHING_AND_DEPLOYMENT.md` states that `main` is the stable production baseline, `develop` is intended for integration/test candidates, and `audit/*` branches are for audit/documentation with no automatic deployment. The audit branch must not be deleted, force-updated, blindly merged, or treated as the current programme control baseline.

The `modernization/control-baseline` branch remains the sole authoritative programme-control branch for binding decisions, consolidated findings, dependencies, acceptance criteria, work-package status and session handoffs. Historical audit documents remain source evidence and must be cross-referenced rather than silently discarded.

## 2. Verified branch and document census

| Item | Verified result |
|---|---|
| Historical branch | `audit/repository-review` |
| Historical branch tip | `280f04197e8967b16d51897aeeeeeab2e3944c8d` |
| Control branch | `modernization/control-baseline` |
| Control branch tip at reconciliation start | `fd2b75c1fedf7d3d9faebb31f6d81d513c975f99` |
| Common ancestor | `4d84d10de04cf1510e248a4401ab184e139a2e79` |
| Git comparison | Diverged; latest recheck before this reconciliation note: control branch 1,174 commits ahead and 421 commits behind the audit branch (2026-12-14) |
| Historical audit directory | 151 numbered Markdown files, Documents 1–150 |
| Latest historical checkpoint | Document 150 — Team Workload Identity and Cross-Project Aggregation Reconciliation |
| Historical findings register | 68 finding headings, representing 65 unique IDs after duplicate-ID headings are collapsed |

The branch divergence is substantial. It is not a safe fast-forward or simple documentation merge. The Git comparison shows the modernization control documents as additions on the control branch. No merge or cherry-pick is performed by this reconciliation.

## 3. Historical findings-register crosswalk

The historical `audit/01_FINDINGS_REGISTER.md` contains 68 headings and 65 unique finding IDs. Eight historical ID strings also occur in the current modernization master register, but inspection confirms that all eight identify different root causes and different finding titles. They are ID collisions, not matches. The remaining 57 historical IDs do not occur under the same ID. Therefore none of the 65 historical unique findings has yet been semantically reconciled to a current finding.

### 3.1 Exact ID matches — semantic parity still to be checked

| Historical ID | Historical title |
|---|---|
| PMS-DOC-001 | Canonical schema document is absent from inspected tree |
| PMS-SEC-001 | Portfolio-wide PMO snapshots are not restricted to global viewers |
| PMS-SEC-002 | Client presentation bearer tokens are returned by a view-level options endpoint |
| PMS-SEC-003 | Project assignment identity uses an ambiguous User_ID-or-email match |
| PMS-SEC-004 | Public schema-migration wrapper is outside the authenticated API guard |
| PMS-SCH-001 | Execution CPM schedules parent and descendant nodes independently |
| PMS-GOV-001 | Change Request requester can be assigned as a stage approver |
| PMS-SEC-008 | revised owner-approved target (Document 95) |

### 3.2 No exact-ID match in current master register

The following historical IDs do not appear under the same ID in the current master register. They are **not automatically approved new findings**. Each must be checked for an equivalent existing finding, supersession, scope change, or still-valid uncovered defect before the master register is changed.

| Historical ID | Historical title |
|---|---|
| PMS-APP-001 | Presentation routes depend on active spreadsheet context |
| PMS-DB-001 | Read-only schema audit is coupled to fresh-initialization approval |
| PMS-DB-002 | Hierarchy schema mapping is not fully aligned |
| PMS-DB-003 | Read-only hierarchy audit can miss duplicate or missing execution-node IDs |
| PMS-DATA-001 | Fresh database reset lacks a test-environment-only guard |
| PMS-DATA-002 | Database replacement/import requires environment isolation |
| PMS-SETUP-001 | Duplicate global setup function name |
| PMS-UI-001 | Large frontend files and duplicated frontend functions |
| PMS-UI-002 | Missing responsive/accessibility metadata |
| PMS-CLEAN-001 | Diagnostic and legacy files need dependency verification |
| PMS-EVM-001 | EVM numeric parsers can coerce blank or non-numeric input to zero |
| PMS-EVM-002 | Currency validation checks three-letter shape but not ISO 4217 membership |
| PMS-NAME-001 | Legacy hierarchy names collide across cross-module fields |
| PMS-NAME-002 | Server API names and record-type tokens do not match the entity they operate on |
| PMS-DATA-003 | Hierarchy API schema does not enforce execution Status enum values |
| PMS-DATA-004 | API field schemas do not fully express semantic type constraints |
| PMS-DATA-005 | Workflow status vocabularies are distributed and require per-workflow canonical catalogues |
| PMS-LIFE-001 | Archive/restore API contracts use inconsistent hierarchy tokens |
| PMS-DB-004 | Three manifest tables use dedicated phase-specific resolvers rather than DB_CONFIG |
| PMS-DATA-006 | Database manifest is a header inventory, not a complete typed data dictionary |
| PMS-DATA-007 | Workflow status values are distributed across separate state machines |
| PMS-REPORT-001 | Cross-module work and schedule-risk adapters do not match declared table headers |
| PMS-DATA-008 | Numeric API validation relies on JavaScript coercion |
| PMS-NAME-003 | Quality Acceptance and EVM use legacy hierarchy fields with shifted entity meanings |
| PMS-REL-001 | Cross-module references require table-specific and polymorphic relationship contracts |
| PMS-REL-002 | Issue and Permit Module references may bypass save-time ownership validation |
| PMS-REL-003 | Unified Action “Approvals” source key is ambiguous |
| PMS-REL-004 | Quality Inspection and NCR Activity/Module ancestry is not cross-checked |
| PMS-DATA-009 | Team Workload server validation does not enforce the UI's allocation bounds or enum options |
| PMS-DOC-002 | Rejected document revision has no visible correction/resubmission path |
| PMS-API-001 | Duplicate API object-schema keys silently override supported request fields |
| PMS-ESC-001 | Escalation enums are not enforced server-side |
| PMS-DATA-010 | Digest trigger configuration silently coerces invalid fields |
| PMS-OPS-001 | Scheduled digest dispatch is not visibly recorded in audit history |
| PMS-SETUP-002 | Fresh-database bootstrap changes the executing script project's trusted-admin allowlist |
| PMS-SETUP-003 | TEST initializer lacks an independent production spreadsheet deny-list |
| PMS-DIAG-001 | Legacy WBS diagnostic hard-codes a Project ID and logs a full sample record |
| PMS-API-002 | additional census evidence (Document 98) |
| PMS-API-003 | Response validation can intercept legacy failure envelopes before normalization |
| PMS-API-004 | PMO digest email dispatch has no visible duplicate-send protection |
| PMS-API-005 | Mutation exception inventory needs behavior-based classification |
| PMS-DATA-011 | Project Controls status dropdowns are not visibly enforced by server-side per-field enum contracts |
| PMS-DATA-012 | Quality NCR severity is not visibly enforced server-side |
| PMS-DATA-013 | Progress Log date is not visibly validated as a real date-only value |
| PMS-WKR-001 | Weekly Report period and submission attribution are not consistently enforced |
| PMS-AUDIT-002 | User administration audit events do not capture the assignment changes they describe |
| PMS-DATA-014 | Execution child numeric normalizer accepts coercible booleans and whitespace |
| PMS-DATA-015 | Module, Activity, Task, and Sub-Task status fields lack save-path enum enforcement |
| PMS-DATA-016 | Project and hierarchy date-only values are not consistently validated at save boundaries |
| PMS-DATA-017 | Module Sequence accepts permissive numeric fallback |
| PMS-DATA-018 | Project configuration and descriptive fields have incomplete semantic validation |
| PMS-DATA-019 | Project creation timestamp precision inconsistency |
| PMS-REL-005 | Quality Acceptance WBS reference may not match execution-node ancestry |
| PMS-DATA-020 | Archive endpoints do not enforce Boolean archiveFlag |
| PMS-DATA-021 | Project_Role is overwritten with application access role |
| PMS-REL-006 | Approved Task/Sub-Task Team Member progress reporting is not represented in the Progress Log contract |
| PMS-QUAL-001 | Quality Action owner or NCR raiser is not excluded from verification/closure |

The historical register contains repeated headings for PMS-API-005, PMS-SEC-008 and PMS-API-002. These are duplicate-ID headings, not additional unique findings. Historical PMS-SEC-008 also contains a revised permission-model checkpoint; its authorization content must be reconciled to binding DEC-008/009 separately from the current PMS-SEC-008 public-link lifecycle finding. The historical PMS-SEC-008 heading includes both earlier and revised permission-model material; the owner-approved DEC-008/009 model and later control baseline remain authoritative.

## 4. Latest audit checkpoints 139–150

| Document | Subject | Reconciliation outcome |
|---|---|---|
| 139 | Holistic WP-01 closure after consumer passes 134–138 | Confirms broad source-consumer coverage but WP-01 remains open; full semantic dictionary, complete consumer census, canonical schema/generator, TEST isolation and migration/rollback evidence remain open. |
| 140 | Document Register (26 fields) | Working field contract only; PMS-DOC-001/002 referenced. |
| 141 | Change Requests and Change Approvals (34 fields) | Working contract; existing GOV/API/permission/workflow issues refined, not a schema approval. |
| 142 | Quality Management (58 fields) | Working contract; strict execution ancestry, evidence and workflow semantics remain open. |
| 143 | Project Controls registry fields and mutation contracts | Four registry review; no new finding in that pass. |
| 144 | Permits, Repository, Approvals and Unified Actions | Contract review; PMS-ACT-002 identified for Unified Action source provenance. |
| 145 | Calendar and EVM consumer parity | Further source parity review; existing schedule, relationship, numeric and authorization issues refined. |
| 146 | Meeting nested data and lifecycle | PMS-MTG-001 and PMS-ACT-002 recorded as source/design gaps. |
| 147 | Escalation, PMO Snapshot and Client Presentation | PMS-ESC-001 plus PMS-COST-001 and PMS-DECK-001 recorded; zero-cost and public-link lifecycle implications require explicit reconciliation. |
| 148 | Procurement and financial consumers | PMS-PROC-001 recorded for explicit Total_Cost mismatch against Quantity × Unit_Cost; currency/unit policy remains unresolved. |
| 149 | Project master record and lifecycle | Project identity/lifecycle and creation/assignment target contract refined; no new finding. |
| 150 | Team Workload identity and cross-Project aggregation | PMS-WKR-002 recorded for Employee_Name identity fallback; PMS-DATA-009 workload validation also referenced. |

### 4.1 Candidate finding IDs from Documents 140–150

These IDs are mentioned as new findings in the latest numbered documents and do not have exact-ID entries in the current modernization master register at this checkpoint:

| Candidate ID | Origin | Subject | Required disposition |
|---|---|---|---|
| PMS-MTG-001 | 146 | Meeting nested JSON/narrative payloads lack bounded versioned schemas | Revalidate source and deduplicate against existing JSON/schema findings. |
| PMS-ACT-002 | 144, 146 | Unified Action source provenance mutability | Revalidate writer paths and deduplicate against relationship/audit controls. |
| PMS-COST-001 | 147 | Client presentation generator can opt into billable Gemini usage | Reconcile against binding zero-cost decision DEC-007; confirm current source and whether code path is reachable/configurable. |
| PMS-DECK-001 | 147 | Public presentation bearer links lack application revocation lifecycle | Revalidate current source and map to existing security/share lifecycle findings. |
| PMS-PROC-001 | 148 | Explicit Procurement Total_Cost not reconciled to Quantity × Unit_Cost | Revalidate source and assess business policy dependencies for currency, units and adjustments. |
| PMS-WKR-002 | 150 | Workload aggregation uses Employee_Name as identity fallback | Revalidate all identity aggregation consumers and deduplicate against existing workload/identity findings. |

PMS-DATA-009, PMS-ESC-001 and other IDs referenced by the latest documents must also be reconciled by semantics, even where they are not repeated in this candidate list.

## 5. Reconciliation rules

1. Do not copy historical findings into the master register solely because their IDs are absent.
2. Revalidate each candidate against the source snapshot on the active control branch. Historical source blob SHAs and branch-specific observations are evidence, not proof of current source behavior.
3. Match by root cause, affected component, required behavior and acceptance criteria—not by title similarity alone.
4. Where an existing control finding covers the same root cause, preserve its stable ID and add the historical document as evidence/cross-reference.
5. Where a historical finding is genuinely distinct and still valid, add it once to the master register with source evidence, severity, required behavior and acceptance criteria.
6. Where superseded, mark the disposition and successor finding/decision explicitly; never erase the historical record.
7. Reconcile all 150 documents by topic and authority. Do not assume the latest numbered document supersedes every earlier document.
8. Preserve the owner-approved DEC-001 through DEC-012 decisions and zero-cost, data-preservation, TEST-first and production-authorization gates.
9. No application source, manifest, spreadsheet, Script Property, Apps Script project, trigger, deployment, TEST data or production resource may be changed as part of this documentation reconciliation.

## 6. Immediate next work

1. Complete the semantic crosswalk for the 57 no-exact-ID-match historical findings, beginning with high-risk data safety, security, API and migration findings.
2. Revalidate the six candidate findings from Documents 144 and 146–150 against current source and the existing control register.
3. Reconcile Documents 139–150 against current WP-01/WP-03 status, field dictionary, relationship register and acceptance scenarios.
4. Record accepted matches, supersessions and genuinely new findings in the master register only after the above checks.
5. Continue the active control-baseline source audit after the reconciliation tranche. Do not restart completed work or begin implementation based on historical audit notes alone.

## 7. Current disposition

- Historical branch retained; no branch mutation.
- No merge, cherry-pick, deletion or source-code change.
- No new master finding or dependency created by this initial inventory.
- WP-01 remains OPEN/AUDITING and not ready for implementation or migration.
- The historical audit branch is now a formally tracked evidence source for the modernization programme, not an abandoned branch.


## 4.2 Source snapshot parity and preliminary cross-ID mapping

The following nine high-impact source files have identical blob SHAs on both branches at the reviewed refs. This establishes that the historical source observations in these files are against the same code snapshot currently present on the control branch; it does not convert static findings into runtime-verified defects.

| Source file | Blob SHA on both branches |
|---|---|
| `Code.gs` | `0531ce3706fa77fa894a5bec81caea1532874b84` |
| `DatabaseSchemaAudit.gs` | `f87ce9e1a536449c9ce784e1159cd2482b807cd3` |
| `FreshDatabaseInitializer.gs` | `95ee1ee04c961520d8da82ccd0a7fc253c8610ce` |
| `DatabaseSchemaManifest.gs` | `39c38170a057ff4df22b498095b140a82f4f58dd` |
| `Security.gs` | `f84b6c4c27f0cd1170181066627b4fd3a8723eb2` |
| `Governance.gs` | `08079a638eb55b398ee9de947de6360ba09b8cbf` |
| `EVM.gs` | `ec161fd25af732afbcd511bc71765d3e142ca431` |
| `index.html` | `99db8255043f6a05628e4c6732a2efb227a7a30f` |
| `Presentation.html` | `532129a64ec145e9335c2243fecc9a6356a529ba` |

Initial semantic cross-ID candidates based on the current master-register descriptions are:

| Historical finding | Candidate current control | Preliminary relationship | Status |
|---|---|---|---|
| PMS-DB-001 — read-only schema audit blocked by fresh-initialization validation | PMS-SCH-003 | Same diagnostic-versus-initialization gate gap | LIKELY EQUIVALENT — verify acceptance detail |
| PMS-DB-002 — hierarchy schema mapping not aligned | PMS-SCH-001 and PMS-SCH-002 | Split coverage: runtime legacy mapping and non-authoritative manifest | PARTIALLY COVERED — retain any residual scope |
| PMS-DATA-002 — database import lacks environment isolation | PMS-MIG-002 and PMS-MIG-003 | Split coverage: row-level import preflight and bound-master/TEST-target restriction | LIKELY EQUIVALENT — verify acceptance detail |
| PMS-DOC-001 — canonical schema JSON absent | PMS-SCH-004 | Same absent canonical JSON source/path issue; current PMS-DOC-001 is a different Drive-file finding | LIKELY EQUIVALENT — retain correct current ID |
| PMS-SEC-001 — portfolio PMO snapshot visibility | PMS-SEC-010 | Same portfolio-snapshot reader scope issue; current PMS-SEC-001 is a different permission-ceiling finding | CONFIRMED EQUIVALENT — apiGetSnapshotsAndTemplatesData returns blank/PORTFOLIO rows to privileged management roles with Projects View without requiring ctx.isGlobalViewer |
| PMS-SEC-003 — Project Assignment User_ID/email OR-match | PMS-SEC-005 | Same identity-pair mismatch and cross-principal risk | LIKELY EQUIVALENT — verify full affected-call-site scope |
| PMS-REL-004 — Inspection/NCR Activity and Module ancestry mismatch | PMS-GOV-003 | Same linked NCR/Inspection and separately supplied execution-reference parity gap | LIKELY EQUIVALENT — verify Inspection and NCR scope |
| PMS-DECK-001 — public presentation link has no revocation lifecycle | PMS-SEC-008 | Same public bearer-token lifecycle and Project-archive revocation gap | LIKELY EQUIVALENT — verify all lifecycle consumers |
| PMS-SEC-008 (historical Assigned_Role/authorization checkpoint) | DEC-008/009 and P0-D-04 target model | Historical authorization vocabulary/target design was superseded by owner-approved configurable Project Assignment grants; source migration remains open | SUPERSESSION CANDIDATE — reconcile to WP-02, not current PMS-SEC-008 |

These are preliminary semantic mappings, not register closures. Confirm the exact required behavior and acceptance criteria before treating any as fully covered. Other historical findings remain pending, including Start Fresh TEST guard, public migration-wrapper authorization, response-schema coverage, digest safeguards, archive Boolean validation, workflow enums, workload bounds, Meeting JSON, Procurement arithmetic, Team Workload identity and other cross-module references.

## 4.3 Zero-cost policy checkpoint

Current `Code.gs` source contains an optional Gemini presentation-generation path. It requires both Script Properties `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION=true` and `PMS_ALLOW_BILLABLE_GEMINI_USAGE=true`; otherwise it returns the deterministic local deck builder. When both flags are enabled, the code reads `GEMINI_API_KEY` and calls the Gemini API. This is a source-established billable-capable path, not evidence that either property is enabled or that any paid request has occurred. DEC-007 remains binding: the optional external/billable path is not authorized by this programme and must remain disabled unless the owner explicitly approves a change to the zero-cost policy. No Script Properties were accessed and no API call was made.

## 4.4 Source-verified migration authorization and reset isolation adjudication — 2026-12-13

Two historical findings are confirmed as distinct current-source defects and have been added to the control registers:

- Historical PMS-SEC-004 (public schema-migration wrapper outside the authenticated API guard) maps to new **PMS-SEC-011**. `Database.gs` exposes public `runPMSecurityMigration()`, which delegates to `runPMSecurityMigration_()`. The public wrapper is absent from `PMS_API_ALLOWLIST_`, and the private implementation contains no internal authenticated-Administrator check. It resolves `getMasterSpreadsheet_()`, creates a backup, and performs schema/data writes. The trailing underscore on the implementation does not protect the public wrapper. This is a source-established browser-callable authorization gap; no invocation was attempted.
- Historical PMS-DATA-001 (fresh reset lacks a TEST-only guard) maps to new **PMS-MIG-004**. `apiStartFreshDatabase()` is in the authenticated API allowlist and calls `assertDatabaseTransferAdmin_()`, but then resolves `getMasterSpreadsheet_()` and clears operational tables without requiring `PM_TEST_DATABASE_SPREADSHEET_ID` or proving the target differs from `PM_DATABASE_SPREADSHEET_ID`. It creates a backup and has rollback logic, but those do not establish TEST isolation. No Script Properties, database binding or data were inspected; no reset was run.

Added DEP-082/083, XWP-033/034 and NOT_STARTED acceptance tests TST-SEC-006/TST-MIG-005. The findings are VERIFIED_CURRENT_SOURCE (static source evidence), not runtime-tested. DEC-006 remains binding; DEC-007 and all production authorization controls remain unchanged. No code, Script Properties, spreadsheet, TEST or production resource was changed.

`runPMSecurityMigration()` must be made non-browser-callable or guarded inside its public boundary, and Start Fresh must fail closed unless a distinct owner-verified TEST target is selected. Neither issue authorizes remediation in this audit tranche.

## 4.5 Client presentation bearer-token access control — 2026-12-13

Historical PMS-SEC-002 is a reused ID with a different current control finding; its semantic issue is nevertheless confirmed and is recorded under new **PMS-SEC-012**. `apiGetPresentationScopeOptions()` requires a privileged management role and `Projects` View permission, then returns each non-archived deck's `Share_Token` and bearer `shareUrl`. The public `apiGetPublishedClientDeckByToken()` endpoint accepts that token without user authentication. In contrast, `apiGenerateClientPresentation()` requires `Projects` Edit. Therefore a privileged view-only actor can retrieve and redistribute a credential that grants anonymous access to the published deck. The separate in-app revocation/expiry lifecycle gap remains PMS-SEC-008; this is a distinct authorization boundary, not a duplicate of that lifecycle finding.

Added DEP-084, XWP-035 and TST-SEC-007 (NOT_STARTED). The finding is VERIFIED_CURRENT_SOURCE based on static source paths. No token values or live deck rows were read, no endpoint was invoked, and no application code or data was changed. DEC-008/009 remain binding; no new permission model is approved by this finding.

## 4.6 Historical PMO snapshot authorization crosswalk — 2026-12-13

Historical PMS-SEC-001 is now **CONFIRMED EQUIVALENT** to current PMS-SEC-010; no additional finding is required. Current `apiGetSnapshotsAndTemplatesData()` first builds visible Project IDs from assignments unless `ctx.isGlobalViewer` is true, then filters snapshot rows with `if (!rPid || rPid === 'PORTFOLIO') return true`. Its caller gate is `assertPrivilegedManagementRole_()` plus `assertPermission_('Projects', 'view', ...)`, neither of which establishes trusted global-viewer status. Thus blank and PORTFOLIO snapshots bypass the Project-assignment filter for privileged management users who are not trusted global viewers. This is the same root cause and required behavior already captured by PMS-SEC-010 / XWP-025 / TST-SEC-005. Project-labelled rows remain assignment-filtered. The fix must require `ctx.isGlobalViewer === true` for blank/PORTFOLIO rows; historical rows remain untouched pending controlled review.

The mapping is based on current source and existing `USER_IDENTITY_AND_PERMISSION_AUDIT.md` section 7.5. No historical PMO_Snapshots/Audit_Logs rows were accessed; no runtime or data changes were made. The explicit authorization restriction on historical row review remains in force.

## 4.7 API response-schema coverage adjudication — 2026-12-13

Historical **PMS-API-002** is confirmed against the active control branch and has been added to the master register under the same ID (no current-ID collision). `Security.gs` contains 107 private allowlisted endpoint names, 109 request-schema entries (the two extras are `apiLoginWithPassword` and `apiLogout` dispatcher exceptions), and 100 response-schema entries. One response schema belongs to the separate public tokenized `apiGetPublishedClientDeckByToken` route, leaving eight private allowlisted endpoints without endpoint-specific response schemas: `apiAdminResetPassword`, `apiReconcileChangeSetJournal`, `apiDeleteFinancialItem`, `apiDeleteProcurementItem`, `apiDeleteProjectControlRecord`, `apiDeleteTeamWorkloadAssignment`, `apiDeleteWeeklyReport` and `apiLoginWithGoogleCredential`. `validateApiV2Response_()` returns true when no schema exists, so the gap is confirmed static coverage, not malformed runtime output.

Source return-shape review found reset and deletion operations currently return a simple success marker; Change Set reconciliation returns `success/reconciled/idempotent/changeSetId/status`; Google login returns `success/token/expiresAt/user` on success and legacy `success:false/error` objects on failure. Google login's failure path is important: `apiDispatchV2()` calls endpoint response validation before its legacy failure normalization branch, and `validateApiV2Response_()` rejects any schema-covered result whose `success` is not true. Therefore a Google-login response schema must not be added until failure envelopes are explicitly handled first. Historical **PMS-API-003** remains a conditional control-flow risk: the historical return-shape census did not identify a currently reachable schema-covered private mutation returning the problematic legacy failure shape. No current runtime endpoint failure was reproduced.

Added PMS-API-002, DEP-085, XWP-036 and TST-API-001 (NOT_STARTED). No endpoint was invoked; no application source, data, Script Property, TEST or production resource was changed. This is a documentation/control-register addition only.

## 4.7 Historical API response-schema coverage crosswalk — 2026-12-13

Historical **PMS-API-002** is confirmed equivalent to the current source gap and has been added to the master audit register under the same ID. Eight private allowlisted endpoints have no endpoint-specific response schema; request-schema coverage is complete. Supporting current records: DEP-085, XWP-036 and TST-API-001 (NOT_STARTED). Historical **PMS-API-003** remains a conditional control-flow risk only: source order is validate-before-normalize, but the return-shape census did not identify a currently reachable private mutation that returns a legacy failure object while covered by a response schema. The separate public deck endpoint is not routed through the private dispatcher. No duplicate finding is created for PMS-API-003 at this stage.


## 4.8 Historical API object-schema duplicate-key finding — 2026-12-13

Historical **PMS-API-001** is confirmed as a distinct current-source request-contract finding. Static inspection of Security.gs found exactly two duplicate keys in API_V2_OBJECT_SCHEMAS_: apiSaveChangeRequest (lines 1370 and 1558 in the reviewed source snapshot) and apiRecordChangeApproval (lines 1379 and 1576). Later object-literal definitions replace earlier ones. Writer comparison in Governance.gs confirms apiRecordChangeApproval consumes both Status and status, but the effective later schema declares Status without aliases:['status']; the supported lower-case alias therefore bypasses nested schema type validation. The writer still string-coerces and enforces the closed Pending/Approved/Rejected/Skipped domain, so arbitrary values are not thereby shown to persist. apiSaveChangeRequest's effective definition retains the writer-supported supportingDocumentIds alias and Description; no equivalent lost alias was confirmed there.

This is not a duplicate of PMS-SCH-025: that finding concerns field-dictionary requiredness attribution from same-named declarations, not duplicate JavaScript object keys or writer-supported alias validation. Added PMS-API-001, DEP-086, XWP-037 and TST-API-002 (NOT_STARTED). No source/runtime change, endpoint invocation or data access occurred.

## 4.9 Historical PMO digest duplicate-send safeguard — 2026-12-13

Historical PMS-API-004 is confirmed as a distinct current-source side-effect idempotency gap. apiDispatchPmoDigestEmail() sends directly through MailApp/GmailApp but is absent from PMS_IDEMPOTENT_MUTATION_ENDPOINTS_, so dispatchIdempotentMutationV2_() and the durable API_Request_Ledger do not protect repeat manual requests. The scheduled runScheduledPmoDigestTrigger_() path also sends directly through MailApp without a durable dispatch ID, send-state ledger or duplicate/retry guard. apiSaveDigestTriggerConfig() replaces existing matching triggers, but trigger maintenance is not a per-send idempotency safeguard. No email was sent, trigger inspected or Script Property accessed.

Added PMS-API-004, DEP-087, XWP-038 and TST-API-003 (NOT_STARTED). The required design must not claim exactly-once email delivery where provider acceptance can be ambiguous: persist a claim and payload fingerprint, record Sent/Failed/INDETERMINATE outcomes, and never automatically resend an uncertain dispatch. Reconciliation and any explicit resend require an auditable decision and new dispatch identity. This must use existing zero-cost Apps Script services.

## 4.10 Historical archive Boolean validation — 2026-12-13

Historical archive Boolean validation is confirmed as a current-source direct/legacy RPC boundary gap and is recorded as new **PMS-API-006**. Security.gs API_V2_REQUEST_SCHEMAS_ declares Boolean arguments for apiArchiveProject, apiSetWbsRecordArchived and apiArchiveExecutionRecord; apiDispatchV2 calls validateApiV2Request_ and rejects non-Boolean values. In contrast, installApiAuthenticationGuards_ wraps direct callable endpoints with authentication only, and legacy apiDispatch invokes the allowlisted function without request-schema validation. All three Code.gs writers branch on archiveFlag truthiness; for example, apiArchiveProject persists Is_Archived as archiveFlag ? 'TRUE' : 'FALSE'. A direct authenticated call passing the string 'FALSE' is therefore treated as true and can archive the target. The normal index.html PMS_SERVER_RUN controls send Boolean values; no evidence shows the ordinary UI sends strings. This is a call-path validation bypass, not a claim that the v2 schema is missing or that stored archive columns must contain native Boolean cells.

Added PMS-API-006, DEP-088, XWP-039 and TST-API-004 (NOT_STARTED). Historical PMS-API-005 is the broader mutation-exception inventory finding and is not closed by this single concrete example; continue its behavior-based classification across all mutation endpoints. Existing PMS-SCH-016 concerns Activity Is_Critical truthiness and remains a separate field-specific issue. No endpoint was invoked, no archive row was read or changed, and no source/runtime/TEST/production mutation occurred.

Additional writer comparison expanded the same validation-boundary finding: `apiReviewProgressLog()` uses `applyToSchedule` directly in a truthiness condition before applying approved progress to its linked Activity. A direct or legacy call with the string `FALSE` can therefore trigger schedule synchronization. Nearby Boolean writers were checked: `apiToggleUserStatus()` has a `typeof ... === 'boolean'` guard; `apiVerifyQualityAction()` and `apiTransitionQualityNcr()` require literal `true` for verification; and `apiSaveProgressLog()` delegates to `shouldApplyProgressLogToSchedule_()`, which accepts only literal `true` for an explicit request. No equivalent unsafe string coercion was confirmed in those reviewed functions. TST-API-004 and DEP-088/XWP-039 now include the progress-review path. PMS-API-005 remains open as the broader mutation-exception inventory.

## 4.11 Historical workflow enum enforcement — 2026-12-13

A separate current-source status-domain gap is confirmed for Procurement, Financial Monitoring and Team Workload. `index.html` presents closed selects: Delivery_Status = Pending / Ordered / In Transit / Customs / Port / Delivered; Financial_Status = On Track / Watch / Over Budget; Assignment_Status = Active / Planned / On Hold / Completed. Their respective `apiSaveProcurementItem()`, `apiSaveFinancialItem()` and `apiSaveTeamWorkloadAssignment()` writers merely trim the caller-supplied strings and persist them; no membership validation against those UI domains is present. Their API request schemas validate only that the payload is an object, so the v2 dispatcher does not supply nested enum validation either. Unsupported values can be stored by alternate/API callers.

This is distinct from PMS-GOV-007 (seven Project Controls registry schemas) and PMS-SCH-014/016 (core execution field/status validation). Added PMS-API-007, DEP-089, XWP-040 and TST-API-005 (NOT_STARTED). DEC-011 remains binding: these are three independent workflow vocabularies, not one global status enum. Existing unknown historical values must be preserved and reviewed, not silently normalized. Static source review only; no rows were read or changed.

## 4.12 Team Workload allocation range and aggregation — 2026-12-13

The Team Workload numeric-bound review confirms a per-assignment range gap. `index.html` defines `Workload_Allocation_Pct` with `min=0` and `max=200`; `apiSaveTeamWorkloadAssignment()` calls `nullableNonNegativeNumber_()`, which rejects malformed, non-finite and negative values but does not enforce an upper bound. Values above 200 can therefore be persisted through API/direct callers even though the UI declares a maximum of 200. The separate cross-project aggregator sums active assignments and sets `isOverallocated` when the aggregate exceeds 100; that is an intentional diagnostic, not a per-assignment limit and not grounds to cap total allocation at 100. Added PMS-DATA-009, DEP-090, XWP-041 and TST-API-006 (NOT_STARTED). No workload rows were read or changed.

Historical **PMS-DATA-009** from Document 83 is now confirmed equivalent to the current Team Workload per-assignment allocation bound gap. It describes the same UI 0–200 range versus backend non-negative-only validation and the separate over-100 aggregate warning semantics. The current master register now retains the historical ID PMS-DATA-009; no duplicate PMS-API finding is retained. Supporting records remain DEP-090, XWP-041 and TST-API-006 (NOT_STARTED).

## 4.13 Historical Team Workload identity finding — PMS-WKR-002 — 2026-12-13

Historical **PMS-WKR-002** from Document 150 is confirmed equivalent to the current source and is now recorded under the same ID. Current Code.gs confirms the workload writer accepts Employee_ID as optional free text and Employee_Name as required display text without resolving an immutable resource identity. `apiGetProjectEmployeeDirectory()` groups by lowercased Employee_Name and retains the first Employee_ID; `apiGetProjectReferenceNames()` uses Employee_ID and omits rows with blank IDs; `apiGetTeamWorkloadData()`, `apiGetExecutiveDashboardData()` and the PMO threshold digest use `(Employee_ID || Employee_Name).toLowerCase()`. This can merge different people with the same name or split one person with inconsistent IDs, producing false positive/negative over-allocation results. The identity rule is independent of the allocation-range finding PMS-DATA-009.

Added PMS-WKR-002, DEP-091, XWP-042 and TST-WKR-001 (NOT_STARTED). The target is one immutable internal/external resource identity, with Employee_Name as display-only. Do not infer Employee_ID equals Users.User_ID without an explicit crosswalk; preserve historical snapshots and suppress person-level totals for ambiguous identities. Document 150's per-Project Team_Workload.view requirement for cross-Project contributions remains a target permission reconciliation item under the binding DEC-008/009 model, not a separately duplicated finding in this tranche. No live workload/user rows were accessed and no runtime/data changes occurred.

## 4.14 Current branch divergence recheck — 2026-12-14

A fresh GitHub compare was run after the current control-baseline documentation updates:

- Base: `audit/repository-review`
- Head: `modernization/control-baseline`
- Status: `diverged`
- Control branch ahead: **1,228 commits**
- Control branch behind: **421 commits**

Earlier 509-ahead, 879-ahead, 1,165-ahead, 1,174-ahead, 1,191-ahead and 1,206-ahead figures are stale comparison snapshots. The latest live recheck immediately before this reconciliation update was 1,228 commits ahead / 421 behind the audit branch, and 1,228 ahead / 1 behind main (2026-12-14). The single main-only commit contains the initial 35-row relationship register; the control branch's 122-row register and semantic crosswalk have superseded that initial inventory. This update adds one further control-branch commit; refresh the live comparison before relying on an exact current count. The historical audit branch remains a retained evidence source. Do not merge, cherry-pick, force-update or delete it as a shortcut: the branches have substantial independent history and require semantic/document-level reconciliation. This compare is not evidence that all historical findings have been reconciled.


## Latest live branch comparison after WP-03 field tranche — 2026-12-14

The live branch inventory still contains exactly three branches:

- `main`
- `audit/repository-review`
- `modernization/control-baseline` (authoritative programme branch)

Immediately before this reconciliation note, GitHub compare showed:
- `modernization/control-baseline` versus `audit/repository-review`: **1,237 ahead / 421 behind**.
- `modernization/control-baseline` versus `main`: **1,237 ahead / 1 behind**.

The 1,237-ahead control head includes the first staged WP-03 field behavior tranche: 38 field mappings, two new NOT_STARTED scenarios (TST-SEC-012 and TST-REF-015), expansions to TST-SEC-010/TST-REP-009, and updated crosswalk/XWP/audit/status/master-control/handoff documentation. The single main-only commit remains the initial 35-row relationship register, superseded by the control branch's 122-row relationship register and semantic crosswalk. No merge, cherry-pick, force update, branch deletion or audit-branch modification occurred. This note itself adds one control-branch commit; recheck exact counts after the next documentation update. Historical branch evidence remains retained and must be reconciled semantically, not merged wholesale.


## Latest live branch comparison and register checkpoint — 2026-12-14

Immediately before this documentation tranche, the verified control branch head was `747b3cf7ab1e465bc96cefae09d67d95abecc072` (commit date 2026-12-14T05:30:13Z). GitHub compare showed `modernization/control-baseline` 1,241 commits ahead / 421 behind `audit/repository-review`, and 1,241 ahead / 1 behind `main`. The branch inventory remained exactly `main`, `audit/repository-review` and `modernization/control-baseline`; no historical branch was changed. The control branch remains the authoritative programme record. This update adds a control-only documentation commit; refresh the comparison after the commit before relying on a new exact ahead/behind count.


## Post-tranche GitHub verification — 2026-12-14

The primary Module field-behavior documentation tranche is committed as `108c30ca09759a9b8745f60eb008d2824c1ae92b`. GitHub confirmed that SHA as the `modernization/control-baseline` head immediately after the update. The post-commit comparison was 1,242 ahead / 421 behind `audit/repository-review` and 1,242 ahead / 1 behind `main`. A follow-on commit records the verified handoff and branch-comparison evidence; refresh the live counts at the next session start. No other branch was modified.


## Handoff commit verification — 2026-12-14

The handoff verification commit `cd5314f580d759ad6f9bcc0ef11cad55cc3bd81b` was confirmed as the `modernization/control-baseline` head. Immediately after that commit, GitHub compare showed 1,243 ahead / 421 behind `audit/repository-review` and 1,243 ahead / 1 behind `main`. A small follow-on documentation-diff refinement is being committed separately; refresh the live comparison at the next session start.


## Documentation refinement verification — 2026-12-14

The documentation-diff refinement commit `ca0e366a12652b3d4b423de91abeac2a01262695` was confirmed as the `modernization/control-baseline` head. GitHub compare immediately after that commit showed 1,244 ahead / 421 behind `audit/repository-review` and 1,244 ahead / 1 behind `main`. A final count correction records the verified unique IDs in the master audit and dependency registers; the current head is verified in the session closure.


## Projects field-behavior tranche — starting branch comparison — 2026-12-14

Starting authoritative head: `4e6770d384efd9aeda26313339aaafc8f95923e0`. Immediately before the Projects documentation update, GitHub compare showed `modernization/control-baseline` 1,245 commits ahead / 1 behind `main` and 1,245 ahead / 421 behind `audit/repository-review`. Branch inventory was `main`, `audit/repository-review` and `modernization/control-baseline`. The Projects tranche is documentation-only; the final commit and post-commit comparisons must be refreshed after the write.


## Post-commit Projects audit verification — 2026-12-14

GitHub confirmed the Projects field-behavior documentation commit `751dfe323ed12144257d9e527b60da46b57ba1da` as the `modernization/control-baseline` head. Post-commit comparison: 1,246 ahead / 1 behind `main`; 1,246 ahead / 421 behind `audit/repository-review`. The commit changed only 12 programme documentation files under `docs/modernization/`; no application source, data, spreadsheet, Apps Script project, TEST or Production resource was changed. This verification note is a follow-on control-only commit; refresh the live branch state at the next session start.


## Activity field-behavior tranche — branch verification — 2026-12-14

Starting authoritative head: `6b41d091805954b2d6aee70b52458374339e3fc0`. Starting comparisons: 1,247 ahead / 1 behind `main`; 1,247 ahead / 421 behind `audit/repository-review`. The Activity validation tranche is limited to documentation under docs/modernization/. It adds PMS-SCH-036 / DEP-120 / TST-SCH-010 / XWP-056 and records the Is_Critical writer-boundary evidence. Final commit SHA, changed-file list and post-commit comparisons are to be verified after the writes. No other branch is to be changed.


## Post-commit Activity audit verification — 2026-12-14

GitHub confirmed the ten-file Activity documentation tranche ending at `ec65059c64350fdd3b596b86bbd8e19e6b43d47a`. The handoff verification was committed as `ce422b714b0195b73439dc0aa1a3125a58793cee`; after that commit, GitHub compare showed 1,258 ahead / 1 behind `main` and 1,258 ahead / 421 behind `audit/repository-review`. The tranche changed only the ten listed files under docs/modernization/; no application source or other branch was changed. Register read-back: 106 findings, 116 dependencies, 56 cross-work-package groups, 73 acceptance scenarios, 771 dictionary fields and five UNCLASSIFIED fields. All acceptance scenarios remain NOT_STARTED. This reconciliation note is a final control-only follow-up; the resulting commit SHA and branch comparison must be verified after this write.
