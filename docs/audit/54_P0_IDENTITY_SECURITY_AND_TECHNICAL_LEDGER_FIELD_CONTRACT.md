# 54 — P0 Identity, Authorization, Audit, and Technical Ledger Field Contract

**Branch:** `audit/repository-review`  
**Review type:** Read-only source/document reconciliation  
**Sources:** Documents 43, 45, 46; `DatabaseSchemaManifest.gs`; reviewed identity, maintenance, ledger, and governance paths  
**Status:** Draft contract profile; not approved for schema changes, data repair, migration, or production use.  
**Changes:** Documentation only. No application code, spreadsheet, Script Properties, triggers, or deployments changed.

## 1. Purpose and boundaries

This document advances the P0 dictionary from table-level coverage to field-family contracts for the identity/security and technical-control tables. It distinguishes:
- **Observed:** behavior supported by the static source review.
- **Required contract:** a safety invariant that future implementation and tests must preserve.
- **Unresolved:** semantics or policy that source code cannot decide.

A manifest header proves only that a column is declared. It does not prove that the field is populated, unique in stored data, immutable, correctly protected, or consistently used by every caller. No live database rows were inspected.

## 2. P0 table inventory

| Current table | Manifest key | Headers | P0 purpose | Dictionary status |
|---|---|---:|---|---|
| `Users` | `USERS` | 11 | Principal identity and account lifecycle | Partially profiled |
| `Auth_Credentials` | `AUTH_CREDENTIALS` | 10 | Password credential and lockout state | Partially profiled |
| `Auth_Sessions` | `AUTH_SESSIONS` | 9 | Session identity, expiry, and revocation | Partially profiled |
| `Role_Permissions` | `ROLE_PERMISSIONS` | 10 | Role/module capability matrix | Partially profiled |
| `Project_Assignments` | `PROJECT_ASSIGNMENTS` | 12 | Principal-to-project authorization scope | Partially profiled |
| `Audit_Logs` | `AUDIT_LOGS` | 10 | Security and business audit evidence | Partially profiled |
| `System_Settings` | `SYSTEM_SETTINGS` | 2 | Application setting registry | Partially profiled |
| `API_Request_Ledger` | `API_REQUEST_LEDGER` | 13 | Idempotent API mutation/replay control | Partially profiled |
| `Change_Set_Journal` | `CHANGE_SET_JOURNAL` | 17 | Governed multi-record change/reconciliation | Partially profiled |

No field in these tables is marked Approved or Ready for TEST contract by this document.

## 3. Users — principal identity

Manifest fields: `User_ID`, `Email`, `Full_Name`, `Position`, `Department`, `Department_Or_Team`, `Role_Name`, `Role_ID`, `Is_Active`, `Created_At`, `Updated_At`.

| Field | Semantic contract direction | Evidence / unresolved item |
|---|---|---|
| `User_ID` | Required opaque principal ID; nonblank, unique, immutable after creation. Never infer identity from display name or row position. | Static review found authentication paths require unique User_ID and email match. Verify every import/restore/bootstrap path and stored-data uniqueness in TEST. |
| `Email` | Normalized identity email where applicable; not a substitute for a populated User_ID. | Password-only non-Administrator account rules permit some blank email cases. Exact normalization and uniqueness scope need full path/test confirmation. |
| `Full_Name` | Display text, not an identity key. | Length, requiredness, and privacy classification remain to be profiled. |
| `Position`, `Department`, `Department_Or_Team` | Descriptive text; preserve as separate fields until business meaning and consumers are reconciled. | Do not merge similarly named fields based on appearance. |
| `Role_Name`, `Role_ID` | Role assignment/configuration references; role ceiling remains server-enforced. | Determine authoritative key, legacy alias, and behavior when fields disagree. |
| `Is_Active` | Boolean lifecycle flag; API boundary must reject ambiguous Boolean/string coercion. | Test legacy Sheet encodings, blank values, deactivation, reactivation, and session invalidation. |
| `Created_At`, `Updated_At` | Timestamps, not date-only values; preserve creation versus latest-update meaning. | Confirm timezone/storage format and writer consistency. |

**Required invariant:** User_ID is the canonical principal identity. Email may be a compatibility or login attribute but must not silently override a populated, conflicting User_ID.

## 4. Auth_Credentials — password credential

Manifest fields: `Credential_ID`, `User_ID`, `Username`, `Password_Salt`, `Password_Hash`, `Is_Active`, `Failed_Attempts`, `Locked_Until`, `Created_At`, `Updated_At`.

| Field | Semantic contract direction | Evidence / unresolved item |
|---|---|---|
| `Credential_ID` | Opaque unique credential-record ID. | Verify all create/reset/import paths and duplicate rejection. |
| `User_ID` | Required FK to exactly one Users principal; one optional password credential per User_ID unless an approved model says otherwise. | Creation/login paths check username and User_ID uniqueness; TEST must include duplicate credential rows. |
| `Username` | Normalized login identifier with explicit uniqueness and case policy. | Exact normalization and whether it may change require verification. |
| `Password_Salt`, `Password_Hash` | Sensitive authentication material; never return to browser, logs, exports, or ordinary audit before/after images. | Password hashing and reset controls were observed; algorithm parameters and migration/rehash policy remain separate security review items. |
| `Is_Active` | Boolean credential lifecycle flag, distinct from Users.Is_Active. | Test inactive credential, account deactivation, reset, and reactivation behavior. |
| `Failed_Attempts` | Nonnegative integer counter; reject Boolean, fractional, non-finite, and malformed inputs. | Lockout threshold/reset semantics require exact source and TEST coverage. |
| `Locked_Until` | Nullable timestamp/lock expiry, not a date-only field. | Define null/blank behavior and timezone representation. |
| `Created_At`, `Updated_At` | Timestamps. | Verify consistent writer behavior. |

**Required confidentiality rule:** Never expose Password_Salt or Password_Hash in client payloads, diagnostic logs, exports, or generic audit values.

## 5. Auth_Sessions — session lifecycle

Manifest fields: `Session_ID`, `Token_Hash`, `User_ID`, `Username`, `Identity_Email`, `Auth_Method`, `Created_At`, `Expires_At`, `Revoked_At`.

| Field | Semantic contract direction | Evidence / unresolved item |
|---|---|---|
| `Session_ID` | Opaque unique session-record ID. | Duplicate session IDs are rejected in reviewed paths. |
| `Token_Hash` | Sensitive one-way token hash; never store or return raw bearer token in this field. | Lookup rejects duplicate token hashes; verify hashing and rotation behavior with tests. |
| `User_ID` | Required principal FK for the session. | Test account deletion/deactivation and identity mismatch. |
| `Username`, `Identity_Email` | Session-time identity snapshots/display attributes, not independent principal keys. | Confirm whether values are immutable snapshots or refreshed attributes. |
| `Auth_Method` | Controlled authentication-method key. | Exact allowed values and legacy aliases require inventory. |
| `Created_At`, `Expires_At`, `Revoked_At` | Timestamp fields; Revoked_At nullable until revocation. | Test expiry boundary, explicit logout, credential reset, and timezone semantics. |

**Observed control:** Session validation checks expiry/revocation; logout stamps Revoked_At. Whether logout must also produce an Audit_Logs event is a policy decision, not a confirmed defect.

## 6. Role_Permissions — authorization matrix

Manifest fields: `Permission_ID`, `Role_Name`, `Module_Name`, `Can_View`, `Can_Create`, `Can_Edit`, `Can_Delete`, `Can_Approve`, `Can_Import`, `Can_Export`.

- `Permission_ID`: opaque row identifier; uniqueness must be tested.
- `Role_Name` + `Module_Name`: composite configuration identity. Exactly one normalized row per role/module pair is required; duplicate pairs must be rejected, not silently resolved by row order.
- `Can_View`, `Can_Create`, `Can_Edit`, `Can_Delete`, `Can_Approve`, `Can_Import`, `Can_Export`: Boolean capabilities. Require actual Boolean API values and explicit translation for legacy spreadsheet encodings.
- The configured matrix must not exceed the hard-coded server authorization ceiling. UI visibility is not an authorization boundary.
- Initializer validation and runtime matrix construction must agree on duplicate handling.

**Acceptance tests:** duplicate Permission_ID; duplicate normalized role/module pair; malformed Boolean values; role grant above server ceiling; missing matrix row; role rename compatibility.

## 7. Project_Assignments — project scope and lifecycle

Manifest fields: `Assignment_ID`, `User_ID`, `User_Email`, `Project_ID`, `Project_Role`, `Assigned_Role`, `Assignment_Status`, `Is_Active`, `Assigned_By`, `Assigned_At`, `Assignment_Date`, `Last_Updated`.

| Field | Semantic contract direction | Evidence / unresolved item |
|---|---|---|
| `Assignment_ID` | Opaque unique assignment identity; preserve history. | Synchronization detects missing/duplicate active IDs; test all rows including inactive history. |
| `User_ID` | Authoritative principal FK when populated. | Required canonical identity for new rows. |
| `User_Email` | Legacy fallback/display alias only when User_ID is genuinely blank and email resolves uniquely. | PMS-SEC-003: current OR matching is ambiguous; a populated mismatched ID/email pair must fail closed. |
| `Project_ID` | Required FK to Projects; scope must be valid and same-project checks enforced. | User create/update validates requested project IDs. |
| `Project_Role`, `Assigned_Role` | Role keys with distinct meanings until all readers/writers prove equivalence. | Do not collapse or globally rename. Confirm precedence and allowed sets. |
| `Assignment_Status` | Lifecycle enum, separate from Is_Active. | Observed blank status is treated as active for legacy compatibility; unknown/non-active values fail closed. |
| `Is_Active` | Boolean operational flag; explicit false prevents active access. | Test missing, blank, false, inconsistent status, and reactivation. |
| `Assigned_By`, `Assigned_At` | Original assignment creator and creation timestamp; do not overwrite on later transitions. | Preserve as immutable attribution. |
| `Assignment_Date` | Timestamp-semantic in the reviewed formatter and most writers; determine whether it is distinct from `Assigned_At`. | Project creation is an outlier and writes date-only; see PMS-DATA-019 / Document 60. |
| `Last_Updated` | Timestamp of most recent assignment-row update. | No Updated_By field was visible; actor attribution gap is recorded in PMS-AUDIT-002. |

**Required resolver rule:** If User_ID is populated, match by User_ID only and verify any populated email agrees with the resolved user. If User_ID is blank, email fallback is allowed only for one uniquely resolved active user. Any mismatch or ambiguity fails closed and is reported for controlled repair; never auto-rewrite a live assignment.

## 8. Audit_Logs — durable audit evidence

Manifest fields: `Audit_ID`, `Timestamp`, `User_Email`, `User_Name`, `Action`, `Module_Name`, `Record_ID`, `Previous_Value`, `Updated_Value`, `Reason_For_Change`.

- `Audit_ID`: opaque unique audit event ID; append-only identity.
- `Timestamp`: event timestamp with timezone convention.
- `User_Email`, `User_Name`: actor snapshot; retain a stable actor User_ID in a future version if approved, without silently changing the current schema.
- `Action`, `Module_Name`: controlled event/action and module identifiers; inventory exact stored values and consumers.
- `Record_ID`: opaque identifier scoped by module/table; never assume global uniqueness across entity types.
- `Previous_Value`, `Updated_Value`: bounded before/after evidence with explicit JSON/string encoding and mandatory redaction of credentials, session secrets, and bearer tokens.
- `Reason_For_Change`: bounded human-readable reason; preserve distinct from action key.

**Observed gap (PMS-AUDIT-002):** user administration audit entries describe project-assignment changes but do not preserve the exact Assignment_ID rows and before/after lifecycle states. Define an append-only assignment event contract or include exact assignment before/after images in an approved audit format. Preserve original Assigned_By/Assigned_At. TEST must verify committed changes and rollback behavior produce accurate audit evidence.

**Access rule:** preserve trusted-Administrator-only audit read scope found in the reviewed executive dashboard path; complete export and alternate-reader inventory before declaring global coverage.

## 9. System_Settings — key/value configuration

Manifest fields: `Setting_Key`, `Setting_Value`.

- `Setting_Key`: stable configuration key; uniqueness required. Store no secrets under browser-readable settings.
- `Setting_Value`: typed value serialized under a documented per-key contract; generic string storage must not imply arbitrary client exposure.
- Observed bootstrap path reads the table but exposes only the explicitly allowlisted `enable_financial_module` preference to the browser.
- No general browser-facing settings writer was found in the reviewed Code.gs, Security.gs, Database.gs, and Governance.gs paths. This is limited evidence, not proof of no other writer.
- Gemini billable-use flags and API credentials remain in Script Properties, not client-visible settings; billable gates remain disabled unless explicitly approved.

**Open work:** inventory every reader/writer across all repository files and Script Properties references; classify each key by owner, type, default, sensitivity, exposure, and mutation authorization.

## 10. API_Request_Ledger — idempotency and retry contract

Manifest fields: `Request_ID`, `Scope_Key`, `Endpoint`, `Actor_ID`, `Project_ID`, `Idempotency_Key`, `Payload_Fingerprint`, `Status`, `Response_JSON`, `Created_At`, `Updated_At`, `Expires_At`, `Failure_Message`.

| Field | Contract |
|---|---|
| `Request_ID` | Unique opaque ledger row identity; missing/duplicate IDs block mutation. |
| `Scope_Key` | Unique deterministic scope for actor + endpoint + project + normalized idempotency key; duplicates block mutation. |
| `Endpoint` | Stable API operation identity; must not be confused with display label. |
| `Actor_ID` | Authenticated actor identity bound into replay scope. |
| `Project_ID` | Project scope; nullability must follow endpoint contract and must not collapse different scopes. |
| `Idempotency_Key` | Safe 16–128 character key; normalized before scope construction. |
| `Payload_Fingerprint` | Canonical payload fingerprint; same key with changed payload conflicts. |
| `Status` | Technical lifecycle state; preserve IN_PROGRESS and indeterminate blocking semantics. Exact enum/transition list must be kept in code and tests. |
| `Response_JSON` | Serialized replay response; bounded to 40,000 characters. Oversized response becomes INDETERMINATE rather than unsafe replay. |
| `Created_At`, `Updated_At`, `Expires_At` | Timestamps; retention is 90 days for completed/reset-invalidated records, subject to cleanup limits. |
| `Failure_Message` | Bounded diagnostic text; must not contain secrets or sensitive payloads. |

**Observed safeguards:** exact 13-column header order; script lock; persisted IN_PROGRESS reservation read-back before business operation; completion write/read-back; same-key/same-payload replay; changed-payload conflict; in-progress/indeterminate replay block; at-most-20 eligible expired rows cleaned per request; in-progress/indeterminate rows are not pruned; reset/import invalidates completed replay responses before operational replacement.

**Acceptance tests:** concurrency; failure after reservation; failure after business write but before completion; duplicate Request_ID/Scope_Key; same-key same-payload replay; same-key changed-payload conflict; response-size boundary; expiry; reset invalidation; retention; secret redaction. Never “fix” uncertainty by blindly retrying a mutation.

## 11. Change_Set_Journal — governed multi-record transaction

The 17 declared headers are inventoried in the runtime manifest. The reviewed journal contract includes transaction identity, actor, status, operation JSON, request fingerprint, failure/rollback evidence, before-image hash, and reconciliation provenance. The exact ordered header list remains controlled by the manifest and must be asserted in parity tests; do not hand-maintain a second list in application code.

Required semantic families:
- Journal identity and project/actor scope: opaque IDs and exact ownership checks.
- Approval/request/baseline provenance: stable references that must resolve to the approved context.
- Operation payload: versioned JSON; validate operation types and target references before applying.
- Request fingerprint: canonical fingerprint bound to the intended change-set request.
- Before-image evidence: hash/attestation used to detect stale or changed source records.
- Status/failure/rollback/reconciliation fields: explicit technical state machine; retain enough evidence to distinguish applied, failed, rolled back, and indeterminate outcomes.
- Created/updated/reconciled actor and timestamps: immutable event attribution and timezone-aware timestamps.

**Observed safeguards:** schema checked before use; script lock; actor/project/active-project/approval context rechecked inside lock; duplicate Change_Set_ID, foreign project, and request mismatch rejected; before-image checks and persisted after-image read-back; reconciliation restricted to trusted Administrator with independent evidence; audit decision written before journal advancement; reconciliation records disposition and does not itself apply, restore, or delete business records.

**Do not weaken:** lock boundaries, fingerprint checks, before-image attestation, persisted read-back, independent reconciliation evidence, or the rule that reconciliation does not mutate business records.

## 12. P0 decision and evidence register

| ID | Item | Current disposition | Gate |
|---|---|---|---|
| P0-D-01 | User_ID vs email precedence | Required contract: User_ID authoritative; email fallback only for blank legacy User_ID | Ready for TEST contract only after shared resolver/caller census |
| P0-D-02 | Assignment_Status blank legacy behavior | Observed blank treated active; unknown values fail closed | Decide whether legacy blank support has a retirement date |
| P0-D-03 | Project_Role vs Assigned_Role | Distinct pending meanings | Trace every reader/writer before any alias decision |
| P0-D-04 | Assignment_Date vs Assigned_At | Both are timestamp-semantic in most reviewed writers/reader; whether they represent distinct events remains unresolved | Trace all source writers/readers and reports; preserve historical date-only Project-create rows |
| P0-D-05 | Logout audit event | Policy unresolved; session Revoked_At is written | Owner policy decision |
| P0-D-06 | Audit retention and size/redaction limits | Incomplete | Define policy and verify every writer/reader/export |
| P0-D-07 | System_Settings key catalog | Incomplete | Complete repository and Script Properties inventory |
| P0-D-08 | API ledger exact status transition list | Preserve observed behavior; full enum census required | Test all state transitions and recovery boundaries |
| P0-D-09 | Change Set journal field-by-field mapping | Semantic families profiled; exact 17-field map still needs source-line mapping | Complete source trace before test implementation |
| P0-D-10 | P0 table primary-key/uniqueness enforcement | Static checks in selected paths only | TEST negative fixtures for every ID and composite identity |

## 13. Offline static test cases to implement later

Use Node.js built-in modules only; no package installation:
1. Assert exact ordered headers for all nine P0 tables against the selected canonical schema source.
2. Reject duplicate table keys, duplicate headers, and duplicate primary IDs in fixtures.
3. Assert User_ID-authoritative assignment resolver contract and fail-closed mismatch cases.
4. Assert role/module composite uniqueness and Boolean capability types.
5. Assert credential/session secret fields are excluded from client response and diagnostic/audit serializers.
6. Assert API ledger scope includes actor, endpoint, project, and normalized key; fingerprint binds payload.
7. Assert IN_PROGRESS/INDETERMINATE states are not blindly replayed or pruned.
8. Assert Change Set lock/fingerprint/before-image/reconciliation controls remain present.
9. Assert settings browser exposure is allowlist-only.
10. Assert audit readers require trusted Administrator in reviewed paths.

Static tests must inspect source or pure fixtures only. They must not import Apps Script runtime globals, invoke APIs, contact Google services, access live spreadsheets, mutate Script Properties, install triggers, or deploy.

## 14. Next work and safety gate

1. Complete the exact 17-field Change_Set_Journal mapping and exact API_Request_Ledger state enum from source.
2. Complete the P0 core hierarchy field-level mapping, including Task/Sub-Task ancestry, status/date/numeric contracts and reader/writer aliases.
3. Reconcile the absent canonical JSON source artifact and choose a versioned authority only after owner review.
4. Complete remaining System_Settings and Script Properties reader/writer inventory.
5. Then implement the offline static tests and provide beginner-friendly instructions to run them locally.

No user action is required at this static-review stage. No application or database change is authorized. Production remains untouched; no TEST mutation occurs until a separate TEST Script ID and spreadsheet ID are verified and explicit approval is obtained.


## 15. Exact technical-ledger source mapping — Document 56

Document 56 now maps every API_Request_Ledger field and every Change_Set_Journal field against the actual source writers/readers and records the exact state machines, retry boundaries, retention, and reconciliation semantics. The API ledger states are IN_PROGRESS, COMPLETED, RESET_INVALIDATED, INDETERMINATE; retention is 90 days, response cap 40,000 characters, cleanup batch 20, and only expired COMPLETED/RESET_INVALIDATED rows are pruned. Change Set states are Prepared, Committed, Rolled_Back, Rollback_Failed; Administrator dispositions are CONFIRM_COMMITTED and CONFIRM_ROLLED_BACK. These vocabularies must remain separate.

Document 56 also records a new static contract inconsistency candidate PMS-LEDGER-001: ChangeSet.gs checks for presence of the 17 required journal headers but does not enforce exact order or reject extra/duplicate headers, while Security.gs enforces exact ordered 13-column API ledger parity. This is not yet a confirmed runtime defect; generic record mapping, initializer/migration, backup/import/restore, and legacy extension expectations must be traced before deciding whether exact order is required. No live sheet was inspected.


## 16. Migration and record-mapping refinement — Document 57

Document 57 traces the additive migration and generic record mapping. Change Set Journal presence-based validation is consistent with the legacy migration helper, which appends missing headers without reordering existing columns. The actual integrity gap is duplicate physical headers: the generic reader silently overwrites duplicate object properties, while ID lookup selects the first physical occurrence. PMS-LEDGER-001 is refined accordingly. No live duplicate or runtime corruption was observed.

Reset treats Change Set Journal as an operational table with snapshot/rollback; API Request Ledger is separately preserved and completed replay responses are invalidated. Import excludes API Request Ledger but currently imports Change Set Journal through the ordinary configured-table path. Import policy for transaction journals remains an open owner/architecture decision.


## 17. Assignment_Date and Project creation timestamp correction — Document 60

Document 60 refines the earlier provisional statement in Section 7. Assignment_Date should not be treated as date-only based on its name alone: Database.gs formatDatabaseCellValue_ explicitly formats it as a timestamp, and assignment creation/synchronization/migration paths commonly use getNowTimestamp_(). The Project creation path is the outlier: apiCreateProject writes date-only nowDate into Project.Created_At, Project_Assignments.Assigned_At and Project_Assignments.Assignment_Date while using timestamp nowTs for Updated_At and Last_Updated.

Therefore P0-D-04 is refined: Assignment_Date and Assigned_At are currently timestamp-semantic in most reviewed paths; whether they represent distinct timestamp events or duplicate legacy attributes remains unresolved. The Project creation writer is recorded as PMS-DATA-019. Do not overwrite existing date-only historical values with invented timestamps.


## 18. Superseding clarification — Assignment_Date and Assigned_At (Document 60)

This clarification supersedes the earlier provisional classification of Assignment_Date as a date-only candidate. The Database.gs formatter explicitly treats Assignment_Date as a timestamp, and most assignment creation/migration paths use getNowTimestamp_() for both Assigned_At and Assignment_Date. Their semantic distinction remains unresolved. apiCreateProject is the known outlier that writes date-only values into both fields, and Project.Created_At; see PMS-DATA-019 in Document 60. Do not infer or manufacture time values for existing rows.


## 19. Project assignment resolver refinement — Document 64

The earlier assignment profile is expanded by Document 64. The canonical target remains: populated User_ID is authoritative; email fallback only when User_ID is blank and uniquely resolved. This is not yet implemented across all paths. Security.gs buildAuthenticatedUserContext_ and Code.gs getUserAssignedProjectIds_, syncUserProjectAssignments_, apiUpdateUser and apiDeactivateUser still use OR matching. Governance.assertGovernanceProjectUser_ uses the safer User_ID-authoritative pattern. PMS-SEC-003 must cover all these readers and writers, not only the initial assignment resolver.

P0-D-03 remains unresolved: Project_Role and Assigned_Role are both written from the user's normalized role in current sync paths, but the separate business meanings and readers have not been fully reconciled.
