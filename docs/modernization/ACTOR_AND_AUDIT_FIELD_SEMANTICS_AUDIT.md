# Actor and Audit Field Semantics Audit

**Work package:** WP-03 with WP-01/WP-02/WP-04/WP-05/WP-08 dependencies  
**Review date:** 2026-12-12  
**Evidence status:** Current-source review; no live records inspected  
**Status:** Source semantics classified; historical values remain unverified

## 1. Governing rule

Actor/audit fields are table- and workflow-specific. A field ending in _By or _Email is not automatically a Users foreign key. The canonical schema must distinguish stable User_ID references, immutable email snapshots, display labels, login identity labels, external contact metadata and free-text person labels.

## 2. Verified table-specific classifications

| Table / field | Current source behavior | Canonical interpretation |
|---|---|---|
| Auth_Sessions.User_ID | Set from the authenticated Users row for both password and Google OAuth sessions | Stable Users.User_ID reference |
| Auth_Sessions.Username | Populated for PASSWORD sessions; blank for GOOGLE_OAUTH | Password login-name snapshot, not a User FK |
| Auth_Sessions.Identity_Email | Blank for PASSWORD sessions; populated with verified Google email for GOOGLE_OAUTH | Conditional external identity-email snapshot |
| Auth_Sessions.Auth_Method | PASSWORD or GOOGLE_OAUTH | Required authentication-method enum |
| Auth_Credentials.Username | Normalized lowercase password-login identifier, unique in Auth_Credentials and linked to User_ID | Login identifier, not a Users FK |
| Audit_Logs.User_Name | Authenticated Full_Name, falling back to actor identity label | Historical display actor snapshot, not a User FK |
| Audit_Logs.User_Email | writeAuditLog_ stores ctx.email or fallback; password login uses username:<name>, Google login uses email | Actor identity label, not guaranteed to be an email or Users.Email FK |
| PMO_Snapshots.Captured_By | Authenticated context email, active-user email fallback or literal system | Event attribution snapshot; not a User FK |
| Change_Requests.Requested_By | Stamped from ctx.email at request creation | Historical requester email snapshot |
| Change_Requests.Decision_By | Stamped from authenticated transition actor | Historical decision email snapshot |
| Quality_Acceptance.Accepted_By | Stamped from ctx.email at acceptance | Historical acceptance email snapshot |
| Activities_Schedule.Created_By_Email | Lowercased authenticated email on create; preserved on update; used in Team Member edit-ownership comparison | Creation-time email/ownership snapshot; not a stable User_ID FK |
| Activities_Schedule.Updated_By_Email | Lowercased authenticated email on ordinary Activity create/update | Last-editor email snapshot |
| Activities_Schedule.Updated_By | Stamped by Change Set clean-payload writer; ordinary apiSaveActivity writes Updated_By_Email instead | Change Set actor email snapshot; separate from Updated_By_Email |
| Change_Approvals.Assigned_To | Must resolve to one active User with one active same-Project assignment and required role | Validated current approver email reference; User_ID should be canonical |
| Change_Approvals.Decision_By | Authenticated ctx.email for Approved/Rejected/Skipped | Historical decision email snapshot |
| Change_Approvals.Delegated_From | Previous Assigned_To email on reassignment; for initial delegation non-Admin must identify self, while Admin may supply value | Historical previous/delegating-assignee email snapshot; not the current assignee FK |
| Unified_Actions.Owner_Email | Resolves to exactly one active same-Project User and is checked against Owner_User_ID | Validated email lookup/snapshot; Owner_User_ID is stable FK |
| Quality_Actions.Owner_Email | Resolves to exactly one active same-Project User and is checked against Owner_User_ID | Validated email lookup/snapshot; Owner_User_ID is stable FK |
| Quality_Inspections.Inspector | Trimmed caller-supplied text; no User lookup | Free-text person/organization label |
| Progress_Updates.Submitted_By | Team Member path stamps Full_Name plus email; non-Team-Member path accepts caller text | Display attribution, not a User FK |
| Progress_Updates.Submitted_By_Email | Team Member path stamps authenticated email; non-Team-Member path accepts caller value and it is used for edit ownership | Unvalidated submitter email/ownership candidate; PMS-SEC-007 |
| Progress_Updates.Approved_By | Approved path stamps Full_Name plus email; other paths may preserve or accept a display value | Conditional display actor snapshot, not a User FK |
| Weekly_Reports.Submitted_By | Writer stamps Full_Name plus email | Display actor snapshot |
| Project_Baselines.Approved_By | Baseline writer stamps Full_Name plus email | Display actor snapshot |
| EVM evidence / actual costs Submitted_By and Approved_By | evmRequireActor_ requires normalized authenticated email; submit/review writes it | Historical actor email snapshots |
| Project_Calendar_Assignments.Assigned_By | Authenticated email at assignment event | Historical actor email snapshot |
| Project_Assignments.Assigned_By | Authenticated email at assignment event; legacy migration may use a migration marker | Historical actor email snapshot / migration provenance |
| Escalations.Owner_Email | Caller-supplied email or actor fallback without same-Project User resolution | Unvalidated contact metadata, not a User FK |
| Task / Sub-Task Assigned_To_Email | UI currently submits free text; backend does not distinguish internal User from external contact | Explicit internal/external assignee contract required; PMS-SCH-027 |

## 3. Identity and provenance design rules

1. User_ID is the canonical stable account identity. Email fields are not substitutes for User_ID where a user relationship is intended.
2. Preserve event-time email snapshots even if the underlying User is later renamed, deactivated or deleted. Do not cascade-update historical actor fields.
3. Preserve display attribution strings such as Full_Name plus email as display snapshots; do not parse them into User foreign keys during migration.
4. Keep login identity separate from account identity: Auth_Sessions.User_ID is authoritative; Username and Identity_Email describe the authentication method used for the session.
5. Keep actual recorder/decision actor separate from a reported submitter or on-behalf-of subject. Progress Log delegation must be explicit and validated; preserve the current PMS-SEC-007 finding.
6. Keep current email references that are validated to a same-Project User (for example Change_Approvals.Assigned_To and action Owner_Email) separate from free-text contacts (for example Escalations.Owner_Email and Inspector).
7. Treat Activities_Schedule.Created_By_Email, Updated_By_Email and Updated_By as distinct audit fields because they are written by different workflows.
8. Treat Change_Approvals.Delegated_From as previous-assignee history, not as the current assignee or the authenticated actor by definition.
9. Classify legacy or ambiguous values only through deterministic source evidence; preserve unknown values for controlled review.

## 4. Existing related findings and tests

- PMS-SEC-005: Project_Assignments User_ID/User_Email consistency and authorization OR-match.
- PMS-SEC-007 / DEP-061 / TST-REF-011: Progress Log submitter ownership and delegated authoring.
- PMS-SCH-027 / DEP-060 / TST-REF-010: internal versus external Sub-Task assignee representation.
- PMS-SCH-028 / DEP-058 / TST-REF-007: API idempotency versus Change Set actor identity and transaction provenance.

## 5. Evidence boundary and remaining work

The classifications above are based on source writers, authentication context, schema headers and UI payloads. Historical spreadsheet values were not inspected. The field dictionary is source-classified only; legacy value distribution, malformed email strings, display-label variants and account lifecycle effects still require read-only TEST inventory and migration classification. No source code, runtime schema, database, binding or deployment was changed.

## 6. Audit log writer-to-UI consumer reconciliation — 2026-12-14

Static source review reconciled the manifest, `Security.gs` audit writer, `Code.gs` dashboard reader and both HTML audit-tab renderers.

- The manifest defines the ten canonical `Audit_Logs` fields: `Audit_ID`, `Timestamp`, `User_Email`, `User_Name`, `Action`, `Module_Name`, `Record_ID`, `Previous_Value`, `Updated_Value`, and `Reason_For_Change`.
- `writeAuditLog_()` writes `Module_Name` and `Reason_For_Change` as the canonical module/entity and human-readable reason fields. It also writes the actor snapshots, action, contextual Record_ID and optional JSON before/after images.
- `apiGetExecutiveDashboardData()` returns the latest 100 audit rows only when `ctx.isAdmin === true`; both `index.html` and `Presentation.html` render the returned rows.
- Both renderers currently look for `Entity` / `Table_Name` / `Module` rather than `Module_Name`, and `Summary` / `Details` / `Notes` rather than `Reason_For_Change`. The canonical writer-generated rows therefore display a dash in the Module / Entity and Summary columns even though those values are stored. Timestamp, actor, action and Record_ID are mapped.
- The reader uses `safePhase11Records_()`, which converts missing/read errors to an empty array. This remains within the existing PMS-REP-006 read-state issue; no duplicate finding was added.
- `Audit_Logs` still has no Project_ID field. Record_ID remains contextual and must be interpreted with Module_Name and Action, as already recorded under PMS-SCH-028. No universal FK interpretation is introduced.

**Disposition:** Added PMS-REP-010 / DEP-099 / XWP-050 / TST-REP-009. This is a consumer mapping defect, not an audit-row data defect. The source fields and historical rows are not to be rewritten; both UI renderers should prefer canonical field names and may retain explicit legacy fallbacks only where justified.

No historical Audit_Logs rows were read. No endpoint, live spreadsheet, permission, Script Property, TEST environment or production resource was accessed or changed. No code or data was modified.


## 7. Live assignee identity versus historical actor snapshots — 2026-12-14

The current actor/identity source review distinguishes `Change_Approvals.Assigned_To` from historical actor fields. `Assigned_To` is a live email-based authorization reference; `apiUpdateUser` changes `Users.Email` and Project_Assignment email snapshots but does not update pending approval assignees. `apiRecordChangeApproval` requires the pending assignee email to resolve to an active same-Project User and equal the current caller email. This is PMS-GOV-011 / DEP-113. By contrast, completed `Decision_By`, `Delegated_From`, `Audit_Logs.User_Email`, `API_Request_Ledger.Actor_ID`, `Change_Set_Journal.Actor_ID`, `Progress_Updates.Submitted_By_Email` and other event-time actor values are historical attribution snapshots and must not be silently rewritten on User email change or deletion.

The current active Administrator UI is `index.html`; `Presentation.html` was removed on 2026-12-14. Historical references to that template in earlier audit text describe the pre-cleanup source state. `ClientDeck.html` remains the public deck viewer and is not an Administrator identity/permission surface.

## 8. Actor snapshot and identity-consumer cross-check — 2026-12-14

| Field/domain | Current semantics | Consumer/guard | Target treatment |
|---|---|---|---|
| Project_Assignments.User_ID + User_Email | Live identity pair; email remains an independent OR-match in current auth resolver (PMS-SEC-005). | buildAuthenticatedUserContext_(), assignment synchronization, deactivation and permission scoping. | Stable User_ID is canonical; email must match when present; mismatches deny rather than OR-match. |
| Tasks.Assigned_To_User_ID + Assigned_To_Email | Optional unvalidated internal-user candidate plus free-text email; active UI submits email only and clears omitted User_ID (PMS-GOV-004/PMS-SCH-027). | WBS reader/UI, schedule export, user deletion guard. | Explicit internal/external identity type; stable User_ID and email pair validated; preserve on omitted edit. |
| Change_Approvals.Assigned_To | Live pending assignee email reference; no stable User_ID; email change can orphan pending stage (PMS-GOV-011). | apiRecordChangeApproval(), delegation and pending-approval deletion guard. | Stable Assigned_To_User_ID; rebind pending assignment or block email change; preserve completed snapshots. |
| Change_Approvals.Delegated_From, Decision_By | Previous assignee and decision actor email snapshots. | Approval history and audit. | Immutable event-time snapshots. |
| Audit_Logs.User_Email, User_Name | Event-time actor identity/display labels; User_Email may be username:<name> under password login, not always an email. | Audit log reader/UI; current Module_Name/Reason_For_Change renderer mismatch is PMS-REP-010. | Preserve historical labels; do not join as mandatory Users FK. |
| API_Request_Ledger.Actor_ID | User_ID when available, otherwise normalized email; polymorphic idempotency actor scope key. | Idempotency scope and replay ledger. | Keep explicit actor type in target schema; not a User FK. |
| Change_Set_Journal.Actor_ID | Normalized authenticated email snapshot. | Change Set journal/reconciliation. | Preserve as historical actor snapshot. |
| Tasks.Created_By/Updated_By, Quality/Calendar/Change Set actor fields | Authenticated event-time actor label/email snapshots. | Audit, row provenance and immutable history. | Preserve even after User email change/deactivation/deletion. |

writeAuditLog_ stores User_Email from user.email, ctx.email, active-user email or fallback; password-login context may use username labels. dispatchIdempotentMutationV2_ stores User_ID when present, otherwise normalized email in API_Request_Ledger.Actor_ID. These fields are intentionally different semantics and must not be collapsed into one generic User FK. Historical actor values are not live assignee references.

The active UI is index.html; Presentation.html was removed. ClientDeck.html is a public presentation viewer and does not consume administrative actor fields.

## 9. Audit Log and idempotency-ledger reader/retention cross-check — 2026-12-14

### Audit_Logs

- Database.gs writeAuditLog_ stores Audit_ID, Timestamp, User_Email, User_Name, Action, Module_Name, Record_ID, Previous_Value, Updated_Value and Reason_For_Change. It prefers user.email, then ctx.email, then active-user email, then a fallback; password-login context can therefore store a username:<name> actor label. User_Email/User_Name are historical snapshots, not Users foreign keys. No User_ID or Project_ID is written in the current schema.
- Code.gs apiGetExecutiveDashboardData reads Audit_Logs through safePhase11Records_ and returns auditLogs only when ctx.isAdmin === true; non-Administrator callers receive an empty list. This is the trusted-Administrator read boundary. The active index.html Audit Log tab consumes the returned rows; there is no standard CSV export for Audit_Logs.
- The renderer maps Timestamp, Action, Record_ID and actor label correctly, but looks for Entity/Table_Name/Module and Summary/Details/Notes. The writer stores Module_Name and Reason_For_Change, so those two display fields are lost. This is PMS-REP-010 / TST-REP-009. Presentation.html was removed; only active index.html remains a current consumer. Historical test/audit references to Presentation.html are pre-cleanup.
- Audit_Logs does not carry Project_ID; the current executive reader returns rows only to trusted global Administrators. Do not infer Project ownership from Record_ID or use a User_Email join to filter historical actor rows.

### API_Request_Ledger

- Security.gs dispatchIdempotentMutationV2_ reserves IN_PROGRESS, binds Actor_ID/Endpoint/Project_ID/Idempotency_Key into Scope_Key and binds the payload through Payload_Fingerprint. On success it stores COMPLETED plus Response_JSON. Ambiguous post-mutation errors or an oversized response store INDETERMINATE and block same-key replay. Completed replay currently returns Response_JSON before endpoint resource/action and Project-assignment reauthorization (PMS-SEC-013 / DEP-098); stored Scope_Key identity fields are not recomputed/compared on replay (DEP-058); apiArchiveExecutionRecord positional Project_ID mapping is missing (PMS-API-008 / DEP-105).
- Retention is 90 days with cleanup batches of 20. pruneExpiredIdempotencyLedgerRows_ deletes only expired COMPLETED and RESET_INVALIDATED rows. IN_PROGRESS and INDETERMINATE are not pruned. invalidateCompletedIdempotencyReplays_ invalidates only COMPLETED rows after import/Start Fresh; the ledger is preserved rather than imported/replaced. No dedicated apiReconcileIdempotencyLedger/apiResetIdempotencyLedger function or Administrator UI was found.
- The ledger has no UI reader and is not part of the scoped CSV export. It is consumed internally by apiDispatchV2_/dispatchIdempotentMutationV2_; database transfer paths preserve it. Actor_ID is polymorphic: User_ID when present, otherwise normalized email. It is an idempotency actor-scope key, not a single-type Users FK.
- Added DEP-115 for explicit audited recovery of stale IN_PROGRESS/INDETERMINATE reservations. Do not automatically delete these states or retry them: inspect business after-state and Audit_Logs first, then record a trusted-Administrator resolution with evidence. No ledger row was accessed or modified.

### Active-template correction

PMS-REP-010 and TST-REP-009 now refer to active index.html only. TST-SEC-001 likewise tests the active application template; ClientDeck.html remains a separate public bearer-token viewer, not an administrative role/permission UI. No source file was restored.

## 10. Meeting chair and participant actor semantics — 2026-12-14

Meetings.Chair_Email is validated at creation against one active same-Project User, but is stored as an email-only event-time chair snapshot; no User_ID is persisted and meeting lifecycle transitions do not update it. It is not a live authorization or deletion reference. User deletion is blocked through Project_Assignments history, not through the meeting row. Meetings.Attendees_JSON is a bounded list of free-text participant labels and may include external attendees; it is not a Users FK list. Preserve both as meeting-time history.

## 11. Project Control responsible-person labels are not User identities — 2026-12-14

Issues.Responsible_Person, Risks.Risk_Owner, Permits.Responsible_Person, Milestones.Responsible_Person and Deliverables.Responsible_Person are optional free-text string labels. The shared Project Control writer does not resolve them to active Users or Project assignments. Do not join these fields to Users or use them as deletion/authorization references. This is distinct from Unified_Actions.Owner_User_ID/Owner_Email, which is a validated stable user relationship. Five unclassified dictionary fields remain untouched.

## 12. Remaining hierarchy, progress and idempotency field type/source verification — 2026-12-14

- Main_WBS.WBS_Level is integer constant 1 and WBS_Type is string constant Module; neither is caller-controlled. Parent_WBS_ID is always written blank and has no active self-FK consumer under Project→Module→Activity→Task→Sub-Task. Responsible_Team_Lead is optional free text, not a User FK. Created_By/Updated_By are ctx.email event snapshots.
- Activities_Schedule Created_By_Email/Updated_By_Email, Sub_Activities Created_By/Updated_By and Schedule_Dependencies Created_By/Updated_By are string actor labels stamped from ctx.email. They may contain username:<name> for password-login contexts; do not treat as mandatory email or Users FK. Activity/Sub-Activity Responsible_Person are optional free-text labels.
- Change_Requests.Requested_By/Decision_By and Unified_Actions.Created_By/Updated_By/Closed_By are authenticated event-time actor labels, not live User references. Preserve them across email changes and account deletion.
- API_Request_Ledger.Request_ID is a generated UUID string; Scope_Key is a SHA-256 digest; Idempotency_Key is a bounded caller token. They are ledger identifiers, not business/user FKs.
- Progress_Updates.Submitted_By and Submitted_By_Email are server-stamped for Team Members but caller-supplied for other roles (PMS-SEC-007). Approved_By is server-stamped only when status is Approved; on non-Approved statuses the writer accepts payload.Approved_By, which can create misleading approver attribution. PMS-SEC-007 acceptance criteria expanded; no new finding.
- Risks.Updated_By is stamped by saveRecordAndAuditUnderLock_ from ctx.email.
- Updated field dictionary types/requiredness and actor semantics. Five UNCLASSIFIED fields remain unchanged.

## 13. Activities_Schedule Change Set actor field closure — 2026-12-14

Activities_Schedule.Updated_By is confirmed as a string actor identity snapshot. ChangeSet.gs changeSetCleanPayload_ always assigns the authenticated Change Set actor to Updated_By and the apply envelope carries the same value; it is system-generated and not caller-editable. The last non-UNCLASSIFIED UNCONFIRMED field type/requiredness in the 771-field dictionary is now closed. The five intentionally UNCLASSIFIED fields remain unchanged.


## 14. Task/Sub-Task actor snapshots, timestamps and lifecycle references — 2026-12-15

The Task and Sub-Task writers stamp `Created_By` and `Updated_By` from the authenticated request context's `ctx.email`. Under password-login contexts this value may be the username-style identity label rather than an email address. It is an event-time actor label, not a stable Users.User_ID FK. `Created_By` and `Created_At` are set only on creation and are preserved on ordinary updates. `Updated_By` and `Updated_At` are refreshed on ordinary save and Archive/Restore. `getNowTimestamp_` emits a spreadsheet-timezone formatted timestamp string (`yyyy-MM-dd HH:mm:ss`).

This matches the existing Task/Sub-Task dictionary classifications for both logical entities: Created_By/Updated_By are `ACTOR_IDENTITY_LABEL_SNAPSHOT` strings; Created_At/Updated_At are `TIMESTAMP` fields. Do not promote any of these fields to live User foreign keys, rewrite them after a User email/username change, or use them as User-deletion blockers.

The generic Audit_Logs event separately stores User_Email/User_Name actor snapshots, Action, Module_Name, Record_ID, before/after values and Reason_For_Change. It does not store a stable User_ID or Project_ID in the current ten-field contract. Interpret Record_ID together with Module_Name and Action; do not treat it as a universal FK. These semantics remain governed by PMS-SCH-028 and the existing Audit_Logs reader mapping finding PMS-REP-010.

The Sub-Task assignee pair is different: Assigned_To_User_ID/Assigned_To_Email is a live governed assignment candidate, not historical actor attribution. Existing PMS-GOV-004 / PMS-SCH-027 govern validation, stable identity preservation and User deletion safety. The User deletion guard checks this assignee pair and Project_Assignment history; it correctly does not block deletion merely because a historical Created_By/Updated_By snapshot mentions that actor.


## 9. Audit writer Module_Name to canonical Resource_Key reconciliation — 2026-12-17

Static review of active writers in `Code.gs`, `Database.gs`, `Governance.gs`, `ChangeSet.gs`, `EVM.gs` and `Security.gs` confirms `Security.gs writeAuditLog_()` writes its `Module_Name` argument verbatim. The field is a source module/context label, not a foreign key and not a guaranteed canonical target resource.

| Source writer label / context | Recommended canonical treatment | Evidence / qualification |
|---|---|---|
| `Projects`, `Users_Admin`, `Progress`, `Weekly_Reports`, `Team_Workload`, `Change_Management`, `Approvals`, `Action_Register`, `Document_Control`, `Quality_Management`, `Milestones`, `Deliverables`, `Permits`, `Risks`, `Issues`, `Repository` | Preserve the same canonical Resource_Key | Active writer/config keys already match the approved namespace. |
| `Meetings` | `Meeting_Management` | `unifiedActionSourceModuleForRecord_()` returns Meetings for the Meetings table. |
| `Project_Calendars` | `Project_Schedule` | Project calendar version and assignment events are schedule-wide capabilities. |
| `EVM`, `Financials` | `Financial_Monitoring` | EVM wrapper and export path use source aliases; target resource is Financial_Monitoring. |
| `Procurement` | `Procurement_Logistics` | Export path uses Procurement alias; save/delete tab resolves to Procurement_Logistics. |
| `WBS_Structure`, `WBS_Schedule` | Writer/table/action-specific mapping; never a blanket alias | Main_WBS→Modules; Activities_Schedule→Activities; Sub_Activities→Tasks; Tasks→Sub_Tasks; Schedule_Dependencies→Schedule_Dependencies; baselines/calendars/roll-up/schedule export→Project_Schedule. Archive/delete of WBS records must inspect the exact record type. |
| `Activities` | `Activities` | Gantt quick-update writes an Activity row; the canonical namespace audit requires Activities.edit. |
| `Project_Schedule` | `Project_Schedule` | Already canonical for weighted progress roll-up. |
| `Authentication` | Non-resource authentication event; no Resource_Key | LOGIN writes an Auth_Sessions row; Auth_Sessions is not in the approved Audit_Logs Entity_Key allowlist. Action_Key=create, Reason=AUTHENTICATION_LOGIN_PASSWORD or AUTHENTICATION_LOGIN_GOOGLE_OAUTH; no Resource_Key; Auth_Sessions remains the session record. |
| `Database` | By action: import/export/template export are candidates for `Excel_Import_Export`; DATABASE_START_FRESH remains a non-resource global event | These are trusted-Administrator global operations. Database import/export/template export use Excel_Import_Export with import/export; DATABASE_START_FRESH is a non-resource Action_Key=delete event with Reason=DATABASE_START_FRESH. |
| `PMO_Snapshots` | Excluded from active writer map | `apiCapturePmoSnapshot` throws immediately under DEC-019; the later write code is unreachable. |

The approved Audit_Logs design requires a canonical Resource_Key for resource events, typed Entity_Key/Entity_ID only where the exact entity is proven, and Project_ID only from validated scope. Non-resource authentication/global events use blank Resource_Key and Entity fields, one of the nine approved Action_Key values, and bounded machine-readable Reason codes as defined in subsection 9.1; no `SYSTEM` resource key is introduced. The source Action values are not silently treated as the nine permission actions.

The source-to-target mapping must be keyed by exact writer, source table/ID column, action and canonical entity. A simple dictionary from `Module_Name` text to `Resource_Key` is insufficient because WBS_Schedule/WBS_Structure are reused for different entity types. Historical Audit_Logs rows were not inspected; preserve unresolved values as migration exceptions and do not infer Entity_ID or Project_ID from Record_ID alone. No code, physical schema, source row or runtime was changed.


### 9.1. DEC-018 non-resource event disposition

The non-resource event rule is now defined without adding a table, field, resource key or permission action:

| Source event | Resource_Key | Action_Key | Reason code | Entity_Key / Entity_ID / Project_ID |
|---|---|---|---|---|
| Password login | blank | `create` | `AUTHENTICATION_LOGIN_PASSWORD` | blank; the session remains in Auth_Sessions, which is not an Audit_Logs entity type |
| Google OAuth login | blank | `create` | `AUTHENTICATION_LOGIN_GOOGLE_OAUTH` | blank; the session remains in Auth_Sessions |
| Database Start Fresh | blank | `delete` | `DATABASE_START_FRESH` | blank; global operation |
| Database import | `Excel_Import_Export` | `import` | `DATABASE_IMPORT` | blank; global operation |
| Database backup export | `Excel_Import_Export` | `export` | `DATABASE_EXPORT` | blank; global operation |
| Database template export | `Excel_Import_Export` | `export` | `DATABASE_TEMPLATE_EXPORT` | blank; global operation |

All Action_Key values above are already among the nine approved action tokens. Resource_Key remains mandatory for resource events and is blank only for the explicitly classified non-resource events. Actor_User_ID is the exact authenticated User_ID where available, with an immutable identity snapshot. Reason is a bounded machine-readable event code. No source-era `Authentication` or `Database` Resource_Key is created; no `SYSTEM` key is introduced. The PMO_Snapshots capture path remains excluded because DEC-019 blocks it before any write.


### 9.2. DEC-019-aligned writer/action refinements — 2026-12-17

The following refinements use only the existing 28-resource namespace and nine Action_Key values:

| Exact source event / source table | Canonical Resource_Key | Action_Key | Typed entity and Project treatment |
|---|---|---|---|
| `CREATE_BASELINE` / Project_Baselines.Baseline_ID | `Project_Schedule` | `approve` | Baseline is not in the approved Entity_Key allowlist; leave Entity_Key/Entity_ID blank and use the exact validated Project_ID from the baseline. The source endpoint already requires the schedule approval capability. |
| `CREATE_EXECUTION_DEPENDENCY` / Schedule_Dependencies.Dependency_ID | `Schedule_Dependencies` | `create` | No unsupported entity type; Project_ID from the validated dependency row. |
| `UPDATE_EXECUTION_DEPENDENCY` / Schedule_Dependencies.Dependency_ID | `Schedule_Dependencies` | `edit` | Same typed-scope rule. |
| `ARCHIVE_EXECUTION_DEPENDENCY` / Schedule_Dependencies.Dependency_ID | `Schedule_Dependencies` | `delete` | DEC-019 defines logical removal from the active graph as conditional delete; Schedule_Dependencies.archive is not applicable. Preserve the historical edge row. |
| `CREATE_PROGRESS_LOG`, `UPDATE_PROGRESS_LOG`, `REVIEW_PROGRESS_LOG` / Progress_Updates.Log_ID | `Progress` | `create`, `edit`, `approve` respectively | Log_ID is not an approved typed Entity_Key; use only validated Project_ID. When review applies progress to an Activity, the target must separately account for the linked Activity/schedule mutation under the exact Activity identity and Project_Schedule edit boundary; the current source emits only the Progress audit event for that combined path. |
| `CREATE_PROJECT_CALENDAR_VERSION` / Project_Calendars.Calendar_Version_ID | `Project_Schedule` | `edit` | Global trusted-Administrator calendar catalog change; Project_ID and Entity fields blank. Project_Schedule.create is not an applicable target action. |
| `ASSIGN_PROJECT_CALENDAR` / Project_Calendar_Assignments.Calendar_Assignment_ID | `Project_Schedule` | `edit` | Entity_Key=`Projects`, Entity_ID=Project_ID and Project_ID are populated only from the exact validated Project assignment. |
| EVM cost-baseline/evidence/actual-cost/period-control submissions and period calculation | `Financial_Monitoring` | `create` | Financial/EVM source IDs are not in the approved Audit_Logs Entity_Key allowlist; use exact validated Project_ID. |
| EVM baseline approval, earned-value evidence review, actual-cost review and period-control approval | `Financial_Monitoring` | `approve` | Same typed-scope rule. |
| Digest trigger disable | blank | `edit` | Global trusted-Administrator-only non-resource event; Reason=`PMO_DIGEST_TRIGGER_DISABLED`; Entity and Project fields blank. The legacy Record_ID is contextual only. Current source provides no before-image; target must preserve verified before/after configuration evidence. |

For composite Schedule CSV export, preflight the complete eight-resource Export union (Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Project_Schedule, Milestones and Deliverables). On success, write one `export` audit event per included canonical resource, sharing the same Request_ID and validated Project_ID; Entity_Key/Entity_ID remain blank because the export is an aggregate, not a single entity mutation.

DEC-019 exclusions remain binding: Escalations, PMO Snapshot capture, manual digest dispatch and Client Presentation generation/publication are blocked/deferred and do not receive target resource/action mappings. Client Presentation metadata reads use the exact underlying source View union and create no independent resource. Digest trigger configuration is trusted-Administrator-only; only disable is permitted.

**Still open:** map the mixed-operation Change Set audit envelope to exact resource/action events without collapsing create/edit/delete operations into one guessed action; finish endpoint-level action mapping for any remaining active writer; prove secondary schedule mutations and before/after evidence. Keep PMS-SCH-028 and DEP-058 OPEN until these contracts and their acceptance coverage are complete. No runtime or historical Audit_Logs rows were changed or accessed.


### 9.3. Governance and quality writer action crosswalk — 2026-12-17

Static review of `Governance.gs` establishes the following action mappings from the actual permission checks and source writer behavior:

| Source writer | Canonical Resource_Key | Action_Key mapping | Scope / limitation |
|---|---|---|---|
| Meeting create | `Meeting_Management` | `create` | Project-scoped; Meeting_ID is not an approved Audit_Logs Entity_Key. |
| Meeting transition | `Meeting_Management` | `edit` for Held/Cancelled; `approve` for Closed | Project-scoped; exact transition status determines the action. |
| Change Request create | `Change_Management` | `create` | Project-scoped; Change_Request_ID is not an approved Entity_Key. |
| Change Request transition | `Change_Management` for non-decision transitions; `Approvals` for Approved/Rejected decisions | `edit` for non-decision transitions; `approve` for Approved/Rejected | Resource_Key follows the exact permission boundary: the source checks Approvals.approve for decisions even though the legacy audit label is Change_Management. Change_Request_ID is not an approved Entity_Key; use validated Project_ID and leave Entity fields blank. |
| Change Approval stage | `Approvals` | `edit` for Pending assignment/delegation; `approve` for Approved/Rejected/Skipped decisions; `create` only for initial stage creation without a decision | Project-scoped; Change_Approval_ID is not an approved Entity_Key. Preserve immutable completed decisions. |
| Unified Action create/update | `Action_Register` | `create` / `edit` | Project-scoped; Action_ID is not an approved Entity_Key. |
| Unified Action transition | `Action_Register` | `edit` | Status transition is an edit under the current source permission contract. |
| Quality Inspection create | `Quality_Management` | `create` | Project-scoped; Inspection_ID is not an approved Entity_Key. |
| Quality Inspection result | `Quality_Management` | `approve` | Source endpoint requires Quality_Management.approve. |
| Quality NCR / Quality Action create | `Quality_Management` | `create` | Project-scoped. |
| Quality Action transition | `Quality_Management` | `edit` | Source endpoint requires Quality_Management.edit. |
| Quality Action verification / Quality Acceptance | `Quality_Management` | `approve` | Source endpoints require Quality_Management.approve. |
| Quality NCR transition | `Quality_Management` | `edit` except Closed, which requires `approve` | Exact target status determines the action. |

The source audit module labels for these writers already match canonical resource names, except where the action boundary above remains explicitly open. The target Entity_Key allowlist does not include Meetings, Change_Requests, Change_Approvals, Unified_Actions or Quality records; do not invent typed entity names. Use only validated Project_ID and the appropriate canonical Resource_Key/Action_Key.

Document Control source writers also exist in Governance.gs, but their advanced target physical schema and runtime remain proposal-only/deferred under DEC-026 and the Document Control gate controls. Their source actions (create, edit/submit/receipt, approve/reject) are not authorization to implement them in the core baseline; do not let this deferred scope block PPCS core completion.

The remaining audit-design blocker is the mixed Change Set envelope in ChangeSet.gs. It can contain multiple target operations with different canonical resources and create/edit/delete actions. Target attribution must preserve each exact operation's resource/action and entity identity, while separately correlating the Change_Management approval/apply/reconciliation event; do not collapse the entire Change Set into one guessed Action_Key. Also reconcile the Change Request approval resource ambiguity above. No runtime, physical schema or historical audit data was changed or accessed.


### 9.4. Change Set mixed-operation audit attribution — 2026-12-17

The Change Set adapter provides an exact domain-to-resource map and accepts only `update` and `delete` in the current baseline; generic `create` is explicitly rejected. The target audit recommendation is:

| Change Set domain | Canonical Resource_Key | Operation action → Action_Key | Entity_Key / Entity_ID |
|---|---|---|---|
| `scope` | `Modules` | update→`edit`; delete→`delete` | `Modules` + exact Module_ID |
| `schedule` | `Activities` | update→`edit`; delete→`delete` | `Activities` + exact Activity_ID |
| `cost` | `Financial_Monitoring` | update→`edit`; delete→`delete` | blank; source financial IDs are not in the approved Entity_Key allowlist |
| `resources` | `Team_Workload` | update→`edit`; delete→`delete` | blank; assignment IDs are not in the approved Entity_Key allowlist |
| `risk` | `Risks` | update→`edit`; delete→`delete` | blank; risk IDs are not in the approved Entity_Key allowlist |
| `quality` | `Quality_Management` | update→`edit`; delete is blocked by the current adapter | blank; quality IDs are not in the approved Entity_Key allowlist |
| `documents` | `Document_Control` | update→`edit`; delete is blocked by the current adapter | blank; deferred/proposal-only under DEC-026 until its separate gate |

For each applied operation, write one target Audit_Logs event with its exact canonical Resource_Key/Action_Key, validated Project_ID and, only for the two approved hierarchy entity types, exact typed Entity_Key/Entity_ID. All operation events share the originating Request_ID. Leave Operation_ID blank: Change Set operations are not Core Execution Operation_Journal records, and Change_Set_ID is not an approved Entity_Key. Preserve before/after evidence through the approved evidence-chunk owner contract; a delete has a before-image and no after-image.

Separately retain one Change Set transaction-envelope event under Resource_Key=`Change_Management`, Action_Key=`edit`, with blank Entity fields, validated Project_ID, the same Request_ID and a bounded reason code for `CHANGE_SET_PREPARED`, `CHANGE_SET_APPLY_ATTEMPT` or `CHANGE_SET_RECONCILIATION`. This envelope describes the Change Set journal state, not a substitute for the per-operation audit events. It must preserve the existing append-only attempt/reconciliation history.

This is the recommended logical mapping derived from the current adapter's exact domain/resource/action checks and DEC-018/019. It does not authorize source/runtime changes, Document Control implementation, or TEST/Production mutation. The Change Request Approved/Rejected transition's `Approvals` versus `Change_Management` Resource_Key remains separately open.


**Change Request approval attribution resolution (2026-12-17):** the target Resource_Key follows the resource/action authorization boundary, not the legacy Module_Name label. Therefore Approved/Rejected Change Request transitions use `Approvals` + `approve`; Submitted/Withdrawn and other non-decision transitions use `Change_Management` + `edit`. The Change_Request_ID remains an untyped source identifier (no Entity_Key/Entity_ID); Project_ID is populated only from the validated project scope. No new resource/action is introduced.

**Progress-review secondary schedule mutation (2026-12-17):** when `apiReviewProgressLog` applies an accepted/rejected progress decision to its linked Activity, the source preflights `Progress.approve` and `Project_Schedule.edit`, then writes the Activity row and recalculates derived progress. The target must emit (1) the Progress approval event under `Progress.approve` and (2) a correlated secondary schedule event under `Project_Schedule.edit`, with `Entity_Key=Activities`, exact `Activity_ID`, validated `Project_ID`, the same `Request_ID`, and separate before/after evidence. Derived roll-up effects must be included in the evidence/operation record; do not misattribute the secondary write as an independent user `Activities.edit` grant.


### 9.5. Stable actor and request provenance — 2026-12-17

Current source evidence establishes these identity/correlation semantics:

- `buildAuthenticatedUserContext_` constructs `ctx.user.userId` from the exact `Users.User_ID` row after unique-ID and active-account validation. This is the authoritative stable actor identity available at the authenticated mutation boundary. The target `Actor_User_ID` must use this exact ID; the immutable `Actor_Identity_Snapshot` may retain the event-time email/name. Never derive a historical User_ID by joining a legacy email or username.
- `Security.gs writeAuditLog_()` currently writes only `User_Email` and `User_Name` snapshots, plus legacy Action/Module_Name/Record_ID/before/after/Reason. It does not write stable User_ID, canonical Resource/Entity/Action fields, Project_ID, Request_ID or Operation_ID. This is a source-to-target contract gap, not evidence that the target fields are optional for Core Execution.
- `dispatchIdempotentMutationV2_()` writes `API_Request_Ledger.Actor_ID` as `ctx.user.userId` when present, falling back to email. Because authenticated context construction already requires a unique User_ID, the target must require stable User_ID and remove the email fallback. `Scope_Key` is a SHA-256 digest of actor + endpoint + Project_ID + idempotency key; it is a uniqueness/scope digest, not a User, Project, Entity or Request foreign key.
- The idempotent mutation wrapper generates its durable `API_Request_Ledger.Request_ID` internally, but does not currently propagate that value to endpoint writers or `writeAuditLog_()`. `apiDispatchV2` separately generates/accepts a response-correlation Request_ID that is not persisted in the ledger and is not the canonical Audit_Logs.Request_ID FK. Never substitute that ephemeral wrapper value for a durable request reference.
- ChangeSet.gs currently passes the actor email into the Change Set adapter. Preserve Change_Set_Journal.Actor_ID as the existing event-time email snapshot; it is not a Users FK and must never be converted by email lookup. Each target Change Set Audit_Logs event instead carries the exact authenticated Actor_User_ID and immutable Actor_Identity_Snapshot from its request context. Do not add the unapproved Change_Set_Attempts child table or a new actor field to the journal.
- For target Core Execution mutations, propagate the exact durable `API_Request_Ledger.Request_ID` into the audit/operation transaction context. `Operation_ID` is populated only from the exact committed Core Execution Operation_Journal record; it is never synthesized from Request_ID, Change_Set_ID or Record_ID. Change Set operations use Request_ID correlation and leave Operation_ID blank.
- Every user-initiated audited RPC action—including resource mutations, cross-domain mutations and aggregate exports—must reserve one durable API_Request_Ledger row before its first business write or Audit_Logs append. Request_ID is the generated ledger primary key and is the only permitted Audit_Logs.Request_ID source. For idempotent endpoints, Idempotency_Key is caller-supplied and nonblank. For non-idempotent endpoints, Idempotency_Key remains blank while the ledger row still receives a unique durable Request_ID; the schema's conditional (Scope_Key, Idempotency_Key) uniqueness applies only when the key is nonblank, so each non-idempotent invocation is distinct and has no replay/deduplication promise. Do not manufacture a fake idempotency key and never use the ephemeral apiDispatchV2 response Request_ID.

**Target propagation requirement:** the request context must be established once after authentication and before the domain write, then passed unchanged to the service, operation journal, evidence writer and audit writer. The same Request_ID, Actor_User_ID, identity snapshot and validated Project_ID must be read-back verified across linked records. A failed or ambiguous audit append must prevent commit or force the existing reconciliation state; never fall back to email-based identity or unpersisted request tokens.


### 9.6. Durable request context and non-idempotent request semantics — 2026-12-17

**One immutable request context per audited RPC action.** After authentication and request validation, establish one server-side context containing the exact `Actor_User_ID`, immutable `Actor_Identity_Snapshot`, canonical endpoint, validated `Project_ID`, durable `Request_ID` and idempotency metadata. Verify its `API_Request_Ledger` row before the first business-data write or audit append. Pass the same context unchanged through authorization-under-lock, service, repository/adapter, operation journal, evidence writer and Audit_Logs. No downstream layer may mint or substitute a Request_ID.

**Request key behavior is determined by endpoint policy:**

| Request class | Idempotency_Key | Scope_Key | Replay behavior |
|---|---|---|---|
| Idempotency-eligible endpoint invoked with a client key | Required nonblank client key | Deterministic digest of exact Actor_User_ID + canonical endpoint + validated Project_ID + normalized key | Same payload may replay only a verified COMPLETED response after current authorization is rechecked; changed payload at the same scope conflicts; IN_PROGRESS/INDETERMINATE is blocked |
| Non-idempotent endpoint, or an eligible endpoint invoked without a key where its existing contract permits this | Blank | Unique request-specific digest including the newly generated Request_ID | New Request_ID per intent; never automatically replayed |

The existing physical schema already defines uniqueness for `Scope_Key` + nonblank `Idempotency_Key`; it does not require non-idempotent requests to invent a client key. Keep Scope_Key nonblank/unique for ledger integrity, but never treat it as an FK. `Payload_Fingerprint` is retained for both request classes. An expired idempotency key is not reused; `Expires_At` controls replay eligibility only. Request rows are never automatically deleted, pruned or reused, because downstream audit/operation/event/evidence records may retain Request_ID FKs.

**Correlation and ownership:**
- `API_Request_Ledger` is the sole durable owner of Request_ID. Create/read-back it before business mutation. The request row and its initial identity/scope fields are immutable; permitted status/response fields are updated only under the request state machine, with one append-only `API_Request_Events` row per transition.
- A Core Execution request can contain multiple operation attempts. Each attempt has a new Operation_ID and exact sequence/attempt number, but all attempts and resulting Audit_Logs rows retain the same Request_ID. A committed Core Execution audit event carries both Request_ID and Operation_ID.
- Change Set and other approved non-Core Execution mutation/export events carry Request_ID and leave Operation_ID blank. A multi-event aggregate (such as composite export or Progress approval plus linked Activity synchronization) shares one Request_ID; each actual Core Execution operation still receives its own Operation_ID where applicable.
- Project_ID is derived from the validated entity/parent chain, never trusted from the client. For Project creation, allocate and validate the new immutable Project_ID before reserving the request and persist it in the request row. Blank Project_ID is reserved for genuinely global requests.
- Authentication/session and trusted system events that are not mutation/export requests may leave Request_ID blank. The ephemeral Request_ID generated by `apiDispatchV2` is response correlation only and is never persisted as a foreign key.

**Implementation gap:** the repository contains two distinct injected-port coordinators. `CoreExecutionPhysicalPortAdapter.gs` is the stronger target-aligned prototype: it resolves a stable actor plus snapshot, requires the authorization port to return a validated Project_ID, creates/read-back verifies the target-format request row, appends/read-back verifies API_Request_Events, stores operation/evidence/audit records and handles ambiguous writes/reconciliation. It is not yet integrated into the RPC dispatcher/service path, still requires a nonblank `requestKey`, generates a new Request_ID inside each `executeMutation`, and creates only one operation per request rather than consuming a shared multi-operation request context. `CoreExecutionSheetsAdapter.gs` is an older prototype that still writes source-shaped Actor_ID fields and has no request-event writer; do not treat it as the physical target adapter.

`pmsCorePhysicalBuildRequestRow` also requires a nonblank idempotency key. `Security.gs getIdempotencyLedgerSheet_` still validates the legacy 13-column API_Request_Ledger header, while the approved target contract has 15 columns including Actor_User_ID, Actor_Identity_Snapshot and Response_Evidence_ID. `dispatchIdempotentMutationV2_` remains a separate wrapper: it does not propagate its durable Request_ID into endpoint writers; `idempotencyProjectScope_` extracts Project_ID from endpoint arguments/payload before full entity/parent-chain validation; actor scope is lowercased and falls back to email; and `pruneExpiredIdempotencyLedgerRows_` physically deletes expired completed/reset-invalidated rows and may overwrite/reuse an expired matching row. These dispatcher behaviors conflict with the target stable identity, validated scope and no-pruning/no-reuse contracts. Security.gs and the legacy SheetsAdapter do not append the approved API_Request_Events history; the PhysicalPortAdapter does, but only inside its isolated Core Execution flow. The target must integrate one request-context owner across all audited mutation endpoints and reuse the PhysicalPortAdapter's verified event/evidence/compensation patterns.

Implementation alignment must coordinate `DatabaseSchemaManifest.gs`, `Security.gs`, `CoreExecutionPhysicalContract.gs`, `CoreExecutionPhysicalPortAdapter.gs`, `CoreExecutionService.gs`, `CoreExecutionPortRepository.gs`, the legacy `CoreExecutionSheetsAdapter.gs` disposition, the shared audit writer and all linked synthetic tests. Endpoint-specific replay policies must remain intact. Permit blank Idempotency_Key only for non-idempotent invocations; enforce endpoint eligibility/requiredness server-side; generate request-specific Scope_Key for blank-key calls; and do not mint a second request ID downstream.

This closes the target interpretation using the already approved fields and no new table. It does not authorize runtime/test changes, physical initialization, live storage access, TEST/Production mutation, migration or deployment.

### Request-context contract and acceptance scenarios — 2026-12-17

The approved target contract reuses the existing API_Request_Ledger; it adds no table or field:

- Resolve Actor_User_ID from authenticated ctx.user.userId, the exact Users.User_ID. It is required for user-initiated target mutations. Actor_Identity_Snapshot is a separate immutable event-time snapshot containing email and display name. For a trusted system actor it identifies the approved system actor code/component. The snapshot is descriptive and is never an authorization source.
- Establish validated Project_ID once after authentication and authorization, then pass the same value to the request ledger, operation journal, evidence owner and every linked audit event. It is blank only for an explicitly allowlisted global operation. Never infer it from Record_ID.
- Every target mutation reserves a durable API_Request_Ledger row before its domain write. Idempotent endpoints require a caller Idempotency_Key; non-idempotent endpoints leave Idempotency_Key blank but still receive a unique durable Request_ID. A blank key means a new request each invocation, not replay protection. The existing conditional unique constraint on (Scope_Key, Idempotency_Key) does not prohibit multiple blank-key requests.
- For idempotent requests, compute Scope_Key as the SHA-256 digest over exact stable Actor_User_ID, canonical endpoint, validated Project_ID and normalized nonblank Idempotency_Key. For non-idempotent requests, include the newly generated Request_ID in the digest so each invocation receives a distinct Scope_Key even when actor, endpoint, Project_ID and payload are identical. Scope_Key is not a foreign key. Recompute it from the persisted fields and fail closed on mismatch; revalidate current authorization independently of the digest.
- Audit_Logs.Request_ID references the exact durable ledger row. Operation_ID is populated only from the exact committed Core_Execution_Operation_Journal record; it remains blank for Change Set and all other non-Core-Execution events. The ephemeral apiDispatchV2 response token is never persisted as a foreign key.
- Change Set audit events use the same durable Request_ID, Actor_User_ID, immutable actor snapshot and validated Project_ID. Change_Set_Journal.Actor_ID remains a preserved email snapshot; stable identity is carried by the request/audit context. No Change_Set_Attempts child or new journal actor field is approved.

Acceptance scenarios to add to existing WP-03 test traceability (tests remain NOT_STARTED until implementation):

1. Idempotent replay with the same Actor_User_ID, endpoint, Project_ID and Idempotency_Key returns the same Request_ID and does not duplicate the mutation or audit rows.
2. The same key used by a different actor, endpoint or Project_ID produces a different idempotency scope and cannot replay another request; the same exact scope with a different payload is rejected as a conflict. Current permission/assignment checks still run on replay.
3. A non-idempotent request persists a blank Idempotency_Key, a unique Request_ID and a Scope_Key digest that includes that Request_ID; a second invocation with the same actor, endpoint, Project_ID and payload receives a different Request_ID and different Scope_Key and is not treated as a replay.
4. A tampered or stale idempotent Scope_Key (actor/endpoint/Project/key) or non-idempotent Scope_Key (actor/endpoint/Project/Request_ID) is recomputed from stored fields and rejected before replay or mutation.
5. Actor_User_ID equals the exact authenticated Users.User_ID; an email-only fallback is rejected. The immutable snapshot is stored once and is unchanged across all correlated rows.
6. The same validated Project_ID is propagated across request, operation, evidence and audit records; approved global operations remain blank.
6a. A caller-supplied Project_ID that conflicts with the exact stored entity/parent chain is rejected before request reservation or mutation; the request Scope_Key and ledger Project_ID use only the server-validated value.
7. Audit_Logs.Request_ID resolves only to the exact API_Request_Ledger row; no ephemeral dispatcher token is accepted.
8. Operation_ID resolves only to a committed Core Execution operation. Change Set and other non-Core events keep Operation_ID blank.
9. Change Set audit events carry stable Actor_User_ID/snapshot and Request_ID; Change_Set_Journal.Actor_ID remains an email snapshot, with no email-to-User_ID inference or unapproved child table.
10. Historical email-only actors and rows without Request_ID/Operation_ID/validated Project_ID remain unchanged; no synthetic IDs or guessed links are created.
11. Every permitted request status transition appends exactly one API_Request_Events row with the same Request_ID, stable Actor_User_ID and immutable snapshot; ambiguous/missing event append blocks terminal transition or enters reconciliation.
12. The target 15-column API_Request_Ledger headers validate exactly; the legacy 13-column source validator cannot silently accept the target schema or vice versa.
13. Expired request rows remain intact and are never reused or deleted; a new idempotent intent after expiry requires a new Idempotency_Key and new Request_ID. The current prune/reuse behavior is rejected by target tests.
14. CoreExecutionPhysicalPortAdapter consumes the shared request context without generating a second Request_ID and supports multiple operation attempts under one request; a second operation retains the same Request_ID and receives a distinct Operation_ID/sequence/attempt.
15. The legacy CoreExecutionSheetsAdapter cannot be wired as the target physical adapter unless its source-shaped Actor_ID/request handling is removed or it is explicitly retired from the execution path; both coordinators must not implement conflicting request contracts.

### 9.7. Coordinated implementation sequence and existing test coverage — 2026-12-17

This is a file-level implementation plan, not authorization to change runtime or physical storage. Build on the existing `CoreExecutionPhysicalPortAdapter.gs` and its verified failure/reconciliation patterns; do not fork a third request coordinator or add a request table.

| Sequence | Existing file(s) | Required coordinated change |
|---|---|---|
| 1 — physical schema authority | `DatabaseSchemaManifest.gs`; `Database.gs`; `Security.gs getIdempotencyLedgerSheet_()`; `CoreExecutionPhysicalContract.gs` | Align target `API_Request_Ledger` to its exact 15 ordered headers. Keep the legacy 13-column source schema explicitly identified as migration source only. Make the physical row builder permit blank `Idempotency_Key` for non-idempotent requests while preserving all other required fields; enforce endpoint key policy in the trusted request coordinator, not in browser data. Preserve `API_Request_Events` headers and typed Request_ID/Actor_User_ID relationships. |
| 2 — one request coordinator at each RPC transaction boundary | `Security.gs` (`apiDispatchV2`, `dispatchIdempotentMutationV2_`, `idempotencyProjectScope_`, `getIdempotencyLedgerSheet_`, `pruneExpiredIdempotencyLedgerRows_`, `writeAuditLog_`) | Unify keyed and unkeyed mutation reservation so every audited mutation has one durable request row before business writes. Use exact case-preserved authenticated User_ID and immutable snapshot. Resolve Project_ID from server-side endpoint/entity/parent validation, not argument/payload extraction. Keyed requests use deterministic actor/endpoint/Project/key scope; unkeyed requests include newly generated Request_ID in Scope_Key and are never replayed. Remove email fallback/lowercasing, expired-row deletion/reuse, and ephemeral response-ID FK use. Append/read-back one API_Request_Events event for each permitted state transition. Preserve every endpoint-specific completed-replay policy and current authorization recheck. |
| 3 — Core Execution service/context pass-through | `CoreExecutionService.gs`; `CoreExecutionPortRepository.gs`; `CoreExecutionPhysicalPortAdapter.gs` | Pass one server-established immutable request context (Request_ID, Actor_User_ID, snapshot, validated Project_ID, endpoint, key mode, reason) through service and repository. Extend the PhysicalPortAdapter to consume that context without minting a second Request_ID; keep its under-lock authorization recheck and exact validated Project_ID. Support multiple operation attempts under one Request_ID with distinct Operation_ID/sequence/attempt. Preserve request-event, operation-event, evidence, audit read-back and guarded compensation/reconciliation behavior already present. |
| 4 — legacy prototype disposition | `CoreExecutionSheetsAdapter.gs`; `CoreExecutionPortRepository.gs`; related integration tests | Do not allow the older source-shaped SheetsAdapter to remain a second production transaction path. Either align it to the same canonical request context/physical DTO contract or retire it from the target execution path after confirming no caller depends on it. Keep only one authoritative request/audit transaction behavior. |
| 5 — cross-domain writer propagation | `Code.gs`; `Governance.gs`; `ChangeSet.gs`; `EVM.gs`; `Database.gs`; `Security.gs` shared audit writer | Propagate the same durable request context to all active audited mutation writers. Each non-Core Execution event references Request_ID and leaves Operation_ID blank; each Core Execution event references its exact committed Operation_ID. Preserve the approved per-resource/action mappings, endpoint-specific authorization, existing Change Set Journal email snapshot, and blocked/deferred DEC-019 endpoints. Multi-event operations share one Request_ID. |
| 6 — synthetic regression coverage | `tests/core_execution_physical_contract.test.js`; `tests/core_execution_physical_port_adapter.test.js`; `tests/core_execution_service.test.js`; `tests/core_execution_service_port_integration.test.js`; `tests/core_execution_sheets_adapter.test.js`; `tests/security_rpc_ingress_contract.test.js`; `tests/security_rpc_target_controls.test.js`; `tests/security_evm_replay.test.js`; `tests/security_governance_replay.test.js`; `tests/core_execution_schema_spec.test.js` | Extend existing tests rather than creating duplicate IDs/files: blank-key non-idempotent calls, distinct Request_ID/Scope_Key for identical successive intents, exact keyed replay/conflict, expired-key no-prune/no-reuse, validated Project scope, exact actor casing/no email fallback, request-event append/read-back and ambiguous-write behavior, one Request_ID across multiple operations/events, distinct Operation_ID/attempts, exact API_Request_Ledger 15-header parity, and preservation of endpoint-specific replay/authorization policies. Decide whether the legacy SheetsAdapter tests remain compatibility tests or are removed only after the adapter is explicitly retired. |
| 7 — validation boundary | Existing Node test suite and GitHub Actions offline regression; separately authorized isolated Apps Script/Sheets test | Run the complete offline suite after each coordinated code change. Then, only when the environment gate and explicit authorization permit, verify physical header parity, lock/concurrency, exact read-back, request-event append failure, partial writes, compensation, reconciliation, quota/capacity and backup/restore in disposable TEST. Node tests alone never close platform acceptance. |

**Existing positive implementation evidence:** `CoreExecutionPhysicalPortAdapter.gs` already has server actor resolution, validated Project scope from its authorization port, canonical physical request/operation/audit DTOs, request/operation event append/read-back, request/operation-owned evidence chunks, ambiguous-write handling and post-audit reconciliation. Its existing tests in `core_execution_physical_port_adapter.test.js` cover these controls. Preserve and extend this work; the key remaining Core Execution changes are optional idempotency key semantics, shared request-context ownership/multi-operation support and RPC integration.

**No implementation order may bypass these invariants:** authorize under the shared lock before reserving the request; read-back verify the request row and initial event before the first business write; never compensate after the verified audit commit; never replay IN_PROGRESS/INDETERMINATE; never delete/reuse request rows; never infer actor or Project scope; and never weaken endpoint-specific replay policy. This sequence adds no module, table, feature, paid service or Production action.


### 9.8. Request state-machine and event-contract reconciliation — 2026-12-17

The current prototypes expose an unresolved status/event mismatch. The recommended request states are `IN_PROGRESS`, `COMPLETED`, `FAILED`, `INDETERMINATE`, `RECONCILIATION_REQUIRED` and `RESET_INVALIDATED`. `FAILED` distinguishes a proven no-write/verified rollback from an uncertain outcome; it is terminal and never automatically replayed. `INDETERMINATE` means the final outcome cannot be established. `RECONCILIATION_REQUIRED` means commit/compensation/journal inconsistency or post-commit finalization needs trusted-Administrator action. Both block replay. `RESET_INVALIDATED` means a completed response is no longer replayable after an authorized reset/import; it does not delete business or request history.

The detailed allowed-transition matrix and event payload contracts are in CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md §3.5.2. The important invariants are:
- Initial `IN_PROGRESS` projection and `REQUEST_RESERVED` event are both read-back verified before the business write.
- `COMPLETED` requires all operations, audit references, response representation and terminal event verified.
- `FAILED` requires exact proof of no write or verified compensation and no audit commit.
- `INDETERMINATE`/ `RECONCILIATION_REQUIRED` never replay automatically; trusted Admin resolution must prove COMPLETED or FAILED, or explicitly resume under the same Request_ID with a new Operation_ID/Attempt_Number and a `RECONCILIATION_RESUMED` event.
- `RESET_INVALIDATED` is appended by the trusted Administrator performing reset/import; request identity and original actor remain unchanged.
- If an event append/read-back is ambiguous, never append a later event from a stale Prior_Status.

**Schema/package status:** `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` now registers the complete proposed request state set, allowed transition matrix and bounded request event types/details, including `POST_COMMIT_FINAL_FLUSH_FAILURE`, `RESET_INVALIDATED`, `RECONCILIATION_RESOLVED` and `RECONCILIATION_RESUMED`. `tests/core_execution_schema_spec.test.js` and its validator now enforce this contract; GitHub Actions run 50042776586 passed 197/197 offline tests. This closes the schema-level request lifecycle design. Runtime remains unimplemented: the physical adapter does not yet expose trusted-Administrator reconciliation/resume, the legacy Security dispatcher still resets replay state without appending a request event, and the legacy SheetsAdapter remains a non-target prototype. Do not infer runtime acceptance from schema validation.


### 9.9. Active RPC mutation endpoint, request-context and lock-boundary census — 2026-12-17

**Review baseline:** live `modernization/control-baseline` HEAD `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`. Read-only review of the current endpoint bodies in `Code.gs`, `Security.gs`, `Governance.gs`, `ChangeSet.gs`, `EVM.gs` and the helper writers in `Database.gs`. No runtime or physical schema was changed.

#### A. RPC entry and current request-context break

| Boundary | Current source behavior | Target consequence |
|---|---|---|
| `apiDispatchV2` | Validates the request, creates a response `requestId`, and only enters `dispatchIdempotentMutationV2_` when a client key is supplied for an endpoint in the finite allowlist. Otherwise it calls `apiDispatch` directly. | The response `requestId` is not persisted and is never a Request FK. A blank-key mutation currently bypasses the durable request ledger entirely. |
| `apiDispatch` | Sets the authenticated token context, authenticates non-login endpoints, validates arguments and invokes the allowlisted endpoint. | Keep the allowlist and authentication boundary. Endpoint-specific authorization and Project ancestry checks must remain authoritative; dispatcher authentication is not permission to mutate. |
| `dispatchIdempotentMutationV2_` | Acquires ScriptLock, rebuilds authenticated context, derives actor with a User_ID-to-email fallback, obtains Project scope from the raw argument helper, computes a scope digest, prunes expired rows, writes an IN_PROGRESS row, calls the endpoint under the same lock, then writes COMPLETED or INDETERMINATE. | Conflicts with the approved target: require stable User_ID with no email fallback; resolve Project_ID from the endpoint's server-validated entity/parent ancestry, not raw payload; never prune, overwrite or reuse request rows; support blank-key non-idempotent requests with a new Request_ID and request-specific Scope_Key. |
| Endpoint-specific replay | Completed-response replay calls endpoint-specific authorization/replay policies before returning stored JSON; unsupported replay policies fail closed. | Preserve these policies. Never return a cached response solely because Scope_Key and payload match. |
| Request propagation | The durable ledger Request_ID is local to the wrapper and is not passed to endpoint writers, `writeAuditLog_()`, Change Set or EVM helpers. The wrapper's Request_ID is distinct from the response metadata ID. | Establish one immutable request context and pass the exact durable Request_ID, Actor_User_ID, identity snapshot and validated Project_ID through all linked writes and read-backs. |

The source ledger validator currently requires the legacy 13-column layout; the approved target proposal is the existing 15-field ledger contract. The wrapper also calls `pruneExpiredIdempotencyLedgerRows_()` and can reuse an expired completed/reset-invalidated row. Both behaviors are prohibited by the target retention and FK-preservation rules. `idempotencyProjectScope_()` is a preflight hint based on endpoint/argument shapes, not proof of Project ownership or ancestry.

#### B. Endpoint and lock-boundary map

The following map distinguishes the endpoint's own lock from a helper-owned lock. Most ordinary endpoints use `hasLock()` and acquire/release only when the current execution does not already hold ScriptLock; this is the existing mechanism that allows the keyed dispatcher wrapper to call them without a second wait. It is not yet a unified request transaction contract.

| Source family | RPC endpoints / writers | Current authorization and scope boundary | Current lock and request treatment |
|---|---|---|---|
| User administration (`Code.gs`) | `apiCreateUser`, `apiUpdateUser`, `apiAdminResetPassword`, `apiAdminDeleteUser`, `apiToggleUserStatus` | Trusted Administrator or exact `Users_Admin` permission; user creation/update may validate multiple Project Assignments. No single Project_ID represents the whole user-administration request. | Each endpoint acquires ScriptLock before authorization, performs multi-row user/credential/session/assignment writes and emits audit. These endpoints are not in the idempotency allowlist. Target request scope is global/blank Project_ID; stable actor and one durable Request_ID must cover the entire multi-row operation. |
| Project master (`Code.gs`) | `apiCreateProject`, `apiUpdateProject`, `apiArchiveProject` | `Projects.create/edit`; update/archive validate the exact Project record. Create allocates or accepts the new Project_ID inside the endpoint. | Each uses ownership-aware ScriptLock; all are idempotency-eligible. For create, allocate and validate the exact new Project_ID before request reservation; never trust the raw payload Project_ID as already validated. |
| Hierarchy and schedule (`Code.gs`) | `apiSetWbsRecordArchived`, `apiDeleteWbsRecord`, `apiSaveMainWbs`, `apiSaveActivity`, `apiSaveExecutionDependency`, `apiSaveSubActivity`, `apiSaveTask`, `apiArchiveExecutionRecord`, `apiCreateProjectBaseline`, `apiRecalculateWeightedProgress`, `apiQuickUpdateGanttActivity` | Endpoint-specific WBS/schedule/dependency permission checks plus exact same-Project parent/record validation. Some endpoints perform multiple dependent writes, progress recalculation and compensation. | Each uses ownership-aware ScriptLock and is in the idempotency allowlist. Project_ID must be resolved from the exact record/parent chain and compared with any submitted value before reservation. One Request_ID must correlate all dependency, roll-up and secondary schedule writes. |
| Project controls and progress (`Code.gs`) | `apiSaveProjectControlRecord`, `apiDeleteProjectControlRecord`, `apiSaveProgressLog`, `apiReviewProgressLog` | Exact registry or Progress permission; validates Project ownership and linked hierarchy. Progress review may also update a linked Activity and recalculate derived roll-ups. | Each uses ownership-aware ScriptLock and is idempotency-eligible. Progress review must use one Request_ID for both Progress.approve and the correlated Project_Schedule.edit secondary event, with separate evidence. |
| Weekly reporting, workload, procurement and financials (`Code.gs`) | `apiSaveWeeklyReport`, `apiDeleteWeeklyReport`, `apiSaveTeamWorkloadAssignment`, `apiDeleteTeamWorkloadAssignment`, `apiSaveProcurementItem`, `apiDeleteProcurementItem`, `apiSaveFinancialItem`, `apiDeleteFinancialItem` | Exact resource/action permission and Project/record ownership checks; optional Module or source references are checked against the same Project. | Each uses ownership-aware ScriptLock and is idempotency-eligible. Project scope must come from validated record/parent ancestry, not the argument-only digest helper. |
| Project calendar (`Code.gs` + `Database.gs`) | `apiCreateProjectCalendarVersion` → `createProjectCalendarVersion_()`; `apiAssignProjectCalendar` → `assignProjectCalendarToProject_()` | Calendar catalog creation requires trusted Administrator. Assignment requires `WBS_Schedule.edit`, active Project and exact calendar/version/hash/assignment history. | RPC wrappers do not acquire a lock themselves. The Database.gs helpers acquire ScriptLock with `hasLock()` ownership checks and revalidate authorization after lock acquisition. Both endpoints are idempotency-eligible. Preserve helper-owned locking; do not add an unconditional dispatcher lock without refactoring. |
| Aggregate export (`Code.gs`) | `apiExportScopedDatasetCsv` | Performs exact Export permission checks for the selected dataset; composite Schedule export reads nine source tables that map to the eight approved canonical resource keys. | No ScriptLock; appends an Audit_Logs event after reading/export assembly; not in the idempotency allowlist. It is an audited RPC request and needs a durable Request_ID, atomic permission preflight and one correlated event per included canonical resource. It has no Core Execution Operation_ID. |
| PMO digest export (`Code.gs`) | `apiExportUnifiedPmoDigest` | Read-only digest construction after preflighting the complete Export permission union. | No business mutation and no audit append in this endpoint; do not classify it as a mutation merely because it returns an export-like payload. |
| Digest safeguard (`Code.gs`) | `apiSaveDigestTriggerConfig` | Trusted Administrator only; enabling is rejected under DEC-019; only disabling is currently allowed. | Ownership-aware ScriptLock; currently listed as idempotency-eligible. Target is a global non-resource edit event with blank Project/entity scope, bounded reason and verified before/after trigger/property evidence. |
| Deferred PMO/Client Presentation endpoints (`Code.gs`) | `apiUpsertEscalationItem`, `apiCapturePmoSnapshot`, `apiDispatchPmoDigestEmail`, `apiGenerateClientPresentation`; escalation read is also deferred | Each blocked endpoint throws immediately under DEC-019 before its legacy writer body. | Do not include their unreachable legacy writes in the active request-writer map, do not assign resource keys, and do not create request/audit rows for rejected calls. |
| Database transfer/reset (`Code.gs`) | `apiStartFreshDatabase`, `apiCreateDatabaseBackupCopy`, `apiCreateDatabaseTemplateCopy`, `apiImportDatabaseFromGoogleSheet` | Trusted Administrator checks occur inside the transfer/reset critical section. Operations affect global database state; there is no single Project_ID. | Each takes ScriptLock with an unconditional `waitLock()` in the current endpoint. These endpoints are not in the idempotency allowlist. Start Fresh/import also snapshot or invalidate completed ledger responses. Target scope is global/blank Project_ID; request context must be integrated without deleting/reusing ledger history. |
| Meetings and governance (`Governance.gs`) | `apiSaveMeetingRecord`, `apiTransitionMeetingRecord`, `apiSaveChangeRequest`, `apiRecordChangeApproval`, `apiTransitionChangeRequest`, `apiUpsertUnifiedAction`, `apiTransitionUnifiedAction` | Most perform permission and Project Assignment preflight before lock, then repeat authorization/assignment checks under lock before reading/writing the target. Governance-specific participant/decision checks remain additional requirements. | Ownership-aware ScriptLock; all are in the idempotency allowlist. Preserve the second authorization check under lock and use the same validated Project_ID in the request context. |
| Document Control source writers (`Governance.gs`) | `apiCreateDocumentRevision`, `apiSubmitDocumentRevisionForReview`, `apiAcknowledgeDocumentTransmittal`, `apiRejectDocumentRevision`, `apiApproveDocumentRevision` | Permission and Project Assignment preflight is repeated under lock; revision/receipt/approval rules are endpoint-specific. | Ownership-aware ScriptLock and idempotency-eligible in legacy source, but Document Control remains proposal-only/deferred under DEC-026 and its separate gate. Do not include it in the PPCS core runtime tranche until that gate authorizes it. |
| Quality (`Governance.gs`) | `apiSaveQualityInspection`, `apiRecordQualityInspectionResult`, `apiCreateQualityNcr`, `apiCreateQualityAction`, `apiTransitionQualityAction`, `apiVerifyQualityAction`, `apiRecordQualityAcceptance`, `apiTransitionQualityNcr` | Permission and Project Assignment preflight is repeated under lock; immutable accepted records and inspection/NCR/action workflow constraints are endpoint-specific. | Ownership-aware ScriptLock and idempotency-eligible. Keep all workflow checks and linked evidence validations inside the same critical section. |
| Change Set apply (`ChangeSet.gs`) | `apiApplyApprovedChangeSet` → `executeApprovedChangeSetAppsScript_()` / adapter | Initial `Approvals.approve` and active Project check occur before adapter lock; adapter `withLock` repeats auth, Project Assignment, Project state and actor-email checks, then preflights every operation's exact resource/action before writes. | Not in the idempotency allowlist. Adapter `withLock` unconditionally waits/releases ScriptLock. Journal fingerprint/Change_Set_ID is a transaction identity, not API Request_ID. Current actor is email; target requires stable User_ID/snapshot and durable Request_ID. Preserve per-operation compensation and journal reconciliation. |
| Change Set reconciliation (`ChangeSet.gs`) | `apiReconcileChangeSetJournal` | Acquires lock first, then requires trusted Administrator/Approvals.approve and independently verifies journal, Change Request, approvals, baselines, before-images and business after-images. | Unconditional ScriptLock; not in idempotency allowlist. It is a separate trusted reconciliation request, correlated to its own durable Request_ID while preserving the original Change Set request identity and attempt history. |
| EVM (`EVM.gs`) | `apiCreateEvmCostBaseline`, `apiApproveEvmCostBaseline`, `apiCreateEvmEarnedValueEvidence`, `apiReviewEvmEarnedValueEvidence`, `apiCreateEvmActualCost`, `apiReviewEvmActualCost`, `apiSubmitEvmPeriodControl`, `apiApproveEvmPeriodControl`, `apiCalculateEvmPeriod` | Each endpoint acquires ScriptLock, then `evmRequireProject_()` revalidates Financials permission and active Project; EVM-specific baseline, evidence, period and separation-of-duties rules follow. | Ownership-aware ScriptLock; all are idempotency-eligible. `evmRequireActor_()` currently requires email; target must use the authenticated stable User_ID plus snapshot. EVM helper compensation can delete a newly appended failed audit row; reconcile this with the target append-only event contract before implementation. |
| Authentication/session (`Security.gs`) | `apiLoginWithPassword`, `apiLoginWithGoogleCredential`, `apiLogout` | Login validates credentials/Google claims and exact active User identity; Google token verification is outside the lock, session creation is inside. Logout revokes the token's exact session. | Login/session helpers use ownership-aware ScriptLock. Authentication LOGIN is an approved non-resource event and may leave Request_ID blank under its separate event contract; it is not a Core Execution mutation request. Logout currently writes no Audit_Logs event. |

`Database.gs` contains no public `api*` endpoint in this census; its calendar writers are called by Code.gs, while the progress engine is a helper whose callers own the mutation critical section. `apiSaveProjectWbsDepth` is a compatibility no-op returning fixed depth 2; it does not write or audit and is not a mutation request.

#### C. Lock composition and required target coordinator

1. **One lock owner per request.** The target request coordinator owns the single ScriptLock from request-scope validation/reservation through business writes, operation/evidence/audit appends, exact read-back, terminal request event/state and final Spreadsheet flush. Endpoint/service methods receive the already-established context and do not independently wait on a second lock.
2. **Refactor unconditional lock users before enabling a universal coordinator.** At minimum, `createAppsScriptChangeSetAdapter_().withLock`, `apiReconcileChangeSetJournal`, `apiStartFreshDatabase`, `apiCreateDatabaseBackupCopy`, `apiCreateDatabaseTemplateCopy` and `apiImportDatabaseFromGoogleSheet` currently call `waitLock()` unconditionally. Convert them to an explicit lock-owner contract or keep them as top-level coordinators that create their own request context. Never call them beneath a held dispatcher lock in their current form.
3. **Preserve authorization order.** Endpoint-specific permission, trusted Administrator, Project Assignment, record ownership, active Project, workflow and replay checks must execute before the first business write and inside the lock. A generic authenticated dispatcher context cannot replace these checks. For completed idempotent replay, retain current endpoint-specific replay authorization before returning the stored response.
4. **Reserve only after exact scope is known.** The endpoint preflight must return the canonical endpoint, exact stable Actor_User_ID/snapshot and validated Project_ID from server-side entity/parent ancestry. Project creation must allocate/validate its Project_ID first. Global user administration, database transfer/reset and digest-trigger configuration use blank Project_ID. Do not reserve from `idempotencyProjectScope_()` raw argument extraction alone.
5. **Avoid duplicate preflight and TOCTOU.** Split each endpoint into a read/authorize/validate preflight and a writer callback, or use one endpoint-owned transaction wrapper that performs authorization/scope resolution then request reservation before writes. Do not release the lock between preflight, request reservation and mutation.
6. **Immutable context propagation.** Pass one frozen context object (Request_ID, stable Actor_User_ID, identity snapshot, canonical endpoint, validated Project_ID, idempotency policy/key and request fingerprint) through service, adapter, operation journal, evidence and audit writers. Do not re-read actor/scope independently downstream or substitute `Scope_Key`, Change_Set_ID, Record_ID or the ephemeral RPC response ID.
7. **Terminal outcome and failures.** Business success is not returned until all business rows, operation records, evidence chunks, audit rows, request events/state and response evidence are exact-read-back verified. A write-then-throw is resolved by read-back; uncertain outcomes become INDETERMINATE/RECONCILIATION_REQUIRED and are never automatically replayed. Preserve attempt/event history; no request-row cleanup or reuse.
8. **Non-idempotent requests.** The coordinator creates a fresh Request_ID for every invocation, leaves Idempotency_Key blank, and includes that Request_ID in the request-specific Scope_Key. No automatic replay or deduplication is permitted. The current dispatcher does not implement this path.
9. **Separate event classes.** Authentication/session events keep their approved non-resource handling. Audited exports and global database/digest-trigger mutations are durable user requests but have no Core Execution Operation_ID. Change Set remains a separately journaled multi-operation transaction with one request context and per-operation audit attribution.

#### D. Closure status

This census closes the source discovery portion of the request-context/lock map, not implementation readiness. The target coordinator must still be designed against the endpoint preflight boundaries above, and the current legacy writer integration remains unresolved. No runtime code, physical header, live data, TEST/Production environment or deployment was changed. Keep `PMS-SCH-028` and `DEP-058` OPEN until the shared coordinator, lock composition, request propagation and failure/replay acceptance are implemented and verified.


### 9.9. RPC request-context and ScriptLock boundary map — 2026-12-17

A request coordinator must not blindly wrap every `apiDispatchV2` call in a new ScriptLock. The current code has mixed lock ownership and nested helpers:

| Source area | Existing lock owner / writer pattern | Request-context integration rule |
|---|---|---|
| `Security.gs apiDispatchV2` | Unkeyed calls dispatch directly without an outer lock. The keyed `dispatchIdempotentMutationV2_()` acquires ScriptLock, reserves its current ledger row and calls `apiDispatch`. | Keep the ephemeral response-correlation ID separate. The keyed path may pass its already-reserved context into the endpoint; do not create a second row. Unkeyed endpoints establish their durable context inside their existing lock boundary. Do not add a second global lock around all endpoints. |
| `Code.gs` user/admin endpoints | `apiCreateUser`, `apiUpdateUser`, `apiAdminResetPassword`, `apiAdminDeleteUser` and `apiToggleUserStatus` acquire ScriptLock directly. Many Project/WBS/Progress/Report/Team/Procurement/Financial handlers use an `ownsLock = !lock.hasLock()` pattern. | Preserve endpoint authorization and existing lock ownership. Reserve request after authentication/validation under the held lock and before the first row write. |
| `Code.gs` common transaction helpers | `saveRecordAndAuditUnderLock_()` and `deleteRecordWithAuditRollbackUnderLock_()` require the ScriptLock to already be held. `insertRecord_()`, `updateRecordById_()` and delete helpers acquire only when the current execution does not already hold it. | The request reservation helper called by these transactions must require/recognize the existing lock; it must not reacquire a held lock. Reservation must occur before the first helper business write, not inside `writeAuditLog_()` after the write. Direct-write endpoints must explicitly reserve before their first write. |
| `Governance.gs` | Meeting, Change Request, Approval, Action and Quality endpoints acquire ScriptLock, then repeat permission/assignment/project checks inside the lock; they use common save/audit helpers or direct writes. | Establish one request context after the under-lock authorization and project validation, then pass it to all audit writes in that endpoint. Do not weaken segregation-of-duties checks. |
| `ChangeSet.gs` | `createAppsScriptChangeSetAdapter_().withLock()` owns ScriptLock and rechecks Approvals permission, assignment, active Project and actor identity. The apply path can write multiple domain operations and audit events. Reconciliation endpoint has its own ScriptLock. | Reserve one request context inside the existing `withLock` transaction before journal/domain writes. All per-operation events and the Change_Management envelope share it. Preserve the existing Change_Set_Journal email snapshot and do not add a second lock. |
| `EVM.gs` | Each public EVM endpoint acquires ScriptLock; `evmPersistNewRecordAndAuditUnderLock_()` and update helper assume the caller's lock. | Reserve request once inside the endpoint lock after current Financials/Project/SoD validation; pass it through `evmWriteAudit_()` and persistence helpers. |
| `Database.gs` | Calendar version/assignment endpoints acquire ScriptLock; generic insert/update/delete helpers detect an already-held lock. | Calendar catalog change is global (blank Project_ID); assignment is Project-scoped. Reserve after trusted Administrator/Project validation under the existing lock. Do not let generic helpers create duplicate request contexts. |
| `Security.gs` authentication/session | Login, credential and session endpoints have their own ScriptLock and emit approved non-resource auth/session events. | Keep LOGIN/LOGOUT/session events under the approved non-resource classification; they are not resource-mutation/export request rows unless a later explicit contract says otherwise. |

**Audited export exception (important):** `Code.gs apiExportScopedDatasetCsv()` is read-only with respect to business records but writes an `EXPORT_CSV` Audit_Logs event. It does not acquire a business mutation lock and is not in the durable idempotency allowlist. Target behavior must still reserve one non-idempotent durable Request_ID (blank Idempotency_Key, request-specific Scope_Key) before export/audit; complete with `REQUEST_COMPLETED` (endpoint, rowCount, canonical resource set and optional Response_Evidence_ID), leave Operation_ID blank, and correlate each included canonical-resource Export audit row to the same Request_ID. Portfolio export is global (blank Project_ID); scoped export uses the exact validated Project_ID. Oversized CSV response data belongs in evidence chunks, not inline Response_JSON.

**Project creation sequencing:** current `apiCreateProject()` generates its ID as part of the first Project insert. Target flow must allocate and validate the immutable Project_ID under the existing ScriptLock before reserving the request, then insert the Project and creator assignment with that provided ID. Never use an unvalidated client Project_ID as the request scope.

**Blocked/deferred allowlist warning:** `PMS_IDEMPOTENT_MUTATION_ENDPOINTS_` currently includes Escalation, PMO Snapshot and Document Control endpoint names even though DEC-019/DEC-026 block/defer them. The target request coordinator must consult the authoritative endpoint disposition before reservation and must not activate or create request rows for blocked/deferred calls. Digest trigger configuration remains trusted-Administrator-only and disable-only.

**Lock safety acceptance:** prove that a keyed request already holding ScriptLock does not deadlock in lock-aware endpoints; unkeyed requests reserve inside their endpoint's existing lock; unconditional-lock endpoints are not called under a second outer lock; shared helpers reject calls without the required lock; Change Set and EVM multi-event transactions preserve one Request_ID; and read-only export reserves/completes its own request without wrapping the entire read in a business mutation lock. Apps Script lock behavior must ultimately be tested in isolated TEST; offline mocks are not proof of platform lock semantics.


### 9.10. Core Execution prototype and shared audit-writer integration — 2026-12-17

Review of `CoreExecutionService.gs`, `CoreExecutionPortRepository.gs`, `CoreExecutionSheetsAdapter.gs`, `CoreExecutionPhysicalPortAdapter.gs` and `CoreExecutionPhysicalContract.gs` confirms that the current code is an offline prototype, not an integrated PPCS request coordinator or shared Audit_Logs writer.

#### A. Prototype boundary findings

| Component | Current behavior | Gap against approved target |
|---|---|---|
| CoreExecutionService | Pure five-entity facade; resolves actor and checks action applicability, assignment and grants before calling repository. | Resolves actor outside the physical adapter lock; actor shape has User_ID/email/admin flag but no immutable identity snapshot or durable Request_ID. |
| CoreExecutionPortRepository | Maps five hierarchy entity operations to the coordinator. | Requires actorId and nonblank requestKey; creates synthetic CoreExecution.* endpoint names; passes actorId but physical adapter resolves actor independently. |
| CoreExecutionSheetsAdapter | Earlier injected-port prototype. | Uses legacy 13-field request row/Actor_ID, requires key, has no request/operation event tables or evidence chunks, and appends a source-shaped audit event. Not the approved physical target. |
| CoreExecutionPhysicalPortAdapter | Stronger injected-port prototype: resolves actor/authorization under lock; reserves request and event; writes one operation and event; chunks evidence; verifies read-backs; flushes before release; reconciles uncertain outcomes. | Owns its lock and Request_ID creation; requires nonblank key; supports exactly one operation (sequence 1, attempt 1); cannot act as a general multi-domain request coordinator. |
| CoreExecutionPhysicalContract | Defines 15-field request row, request/operation events, hierarchy operation journal, evidence chunks and 14-field Audit_Logs builders. | Builders and enums are intentionally restricted to the hierarchy-operation slice, not the full canonical Audit_Logs event space. |

#### B. Physical builder limits confirmed in source

1. `PMS_CORE_PHYSICAL_ENUMS.Entity_Key` contains only Projects, Modules, Activities, Tasks and Sub_Tasks; `Action_Key` contains only create/edit/archive/restore. These are the Core Execution operation-journal values, not the full 28-resource/nine-action Audit_Logs namespace.
2. `pmsCorePhysicalBuildAuditRow()` requires nonblank Resource_Key, Entity_Key, Entity_ID, Action_Key, Reason, Request_ID and Operation_ID, and requires Resource_Key=Entity_Key. The approved shared audit contract also needs global events with blank Resource/Entity fields, aggregate exports with blank Entity fields, non-hierarchy typed Entity_Key values, optional Operation_ID, and approved cases where Resource_Key differs from Entity_Key (e.g. Progress review's Project_Schedule event against Activities).
3. `pmsCorePhysicalAppendUniqueAudit()` uses Operation_ID for uniqueness/replay. This is appropriate for one audit row per Core Execution operation, but not for Change Set, EVM, Governance, global safeguard or export events where Operation_ID is blank.
4. `pmsCorePhysicalBuildRequestRow()` and `CoreExecutionPhysicalPortAdapter.requireInput()` require a nonblank Idempotency_Key. The adapter does not implement the approved blank-key non-idempotent request path or request-specific Scope_Key.
5. The physical adapter resolves actor and creates Request_ID internally, while CoreExecutionService independently resolves actor before repository invocation. They do not share one immutable request-context object.
6. The physical adapter emits one operation per request with Operation_Sequence=1 and Attempt_Number=1. It cannot represent multi-operation requests or one request that includes both a hierarchy operation and separately attributed Progress/Governance events.
7. Project creation currently authorizes with blank Project scope in the service/repository path. The target request contract requires the new Project_ID to be allocated and validated before reservation. Keep global Projects.create authorization scope distinct from the resulting Project_ID stored in request context.
8. The physical adapter acquires/releases its own ScriptLock. It must not run beneath an unconditional dispatcher/endpoint lock; if a shared coordinator owns the lock, the operation writer must execute in an already-locked mode.

#### C. Required PPCS composition — no new physical table or field approved

**1. Shared Mutation Request Coordinator**

- Owns one ScriptLock and one immutable request context for the complete RPC mutation.
- Resolves stable authenticated User_ID and immutable identity snapshot once under lock.
- Runs the endpoint-specific preflight policy: exact permission/action, trusted Administrator identity, Project Assignment, record ownership, active Project, workflow checks, exact entity/parent ancestry and canonical Project_ID.
- Separates authorization scope from request Project_ID where needed, especially Project creation.
- Applies endpoint idempotency policy: nonblank key only for eligible keyed endpoints; blank key plus a new Request_ID and request-specific Scope_Key for every non-idempotent intent.
- Reserves and exact-read-back verifies API_Request_Ledger plus the append-only API_Request_Events reservation before the first business write.
- Passes the same immutable context to domain writer, hierarchy operation writer, canonical audit writer, evidence owner and response finalizer.
- Holds the lock through exact business/evidence/audit/journal/request read-back, terminal request state/event, response persistence and final Spreadsheet flush.

**2. Specialized Core Execution Operation Writer**

- Consumes the coordinator's existing request context; it does not resolve actor again, create a second Request_ID, reserve a second request row or acquire another lock.
- Remains restricted to Project/Module/Activity/Task/Sub-Task and their approved create/edit/archive/restore operations.
- Writes one operation-journal row per actual hierarchy mutation, with ordered Operation_Sequence and per-attempt Attempt_Number; multiple operations may share one Request_ID.
- Owns hierarchy before/after evidence, operation events, expected-version checks, exact read-back and guarded compensation/reconciliation.
- Supplies exact committed Operation_ID and intended Audit_ID to the shared audit writer. Non-hierarchy events never receive a synthetic Operation_ID.

**3. Shared Canonical Audit Writer**

- Replaces legacy `writeAuditLog_()` behavior at the target storage boundary. Accepts immutable request context plus a validated event descriptor: Resource_Key, Action_Key, optional typed Entity_Key/Entity_ID, optional Project_ID, before/after evidence references, bounded Reason and optional Operation_ID.
- Uses the complete 28-resource/nine-action applicability map and approved typed Entity_Key allowlist, not the five-value Core Execution enum.
- Supports blank Resource_Key/Entity fields for approved global events; blank Entity fields for aggregate exports; and Resource_Key/Entity_Key differences only where the approved writer crosswalk requires them.
- Requires exact durable Request_ID for every audited user RPC request. Operation_ID is populated only from an exact committed Core Execution operation.
- Generates Audit_ID before append, collision-checks, appends, flushes and exact-read-back verifies by Audit_ID. Core Execution additionally verifies Operation_ID uniqueness. For non-Core events with blank Operation_ID, define/test an append-recovery intent using already-approved request/operation event details so ambiguous appends are resolved without blind duplicate append; do not add an unapproved column/table or delete audit rows.
- Never destructively compensates audit history. Uncertain outcomes preserve all request/operation/audit attempts and enter INDETERMINATE or RECONCILIATION_REQUIRED.

#### D. Legacy writer boundary

- Legacy `Security.gs writeAuditLog_()` writes Timestamp/User_Email/User_Name/Action/Module_Name/Record_ID/Previous_Value/Updated_Value/Reason_For_Change. It lacks stable Actor_User_ID, canonical Resource/Entity/Action, Project_ID, Request_ID, Operation_ID and evidence references; it cannot be carried forward unchanged.
- Existing save/delete rollback helpers and EVM compensation paths are source transaction helpers, not the target append-only audit contract. Refactor them so a later failure never deletes an already-appended audit event to simulate rollback.
- Preserve historical source Audit_Logs rows exactly. The canonical writer applies only to new target writes after controlled schema cutover; no guessed historical backfill or in-place rewrite.
- Keep both prototype adapters out of the live RPC path until one approved coordinator, one canonical audit writer and the real Apps Script/Sheets port are integrated and isolated TEST acceptance passes.

#### E. Required acceptance

1. One actor resolver call per request; exact User_ID/snapshot propagate unchanged through request, events, operations, evidence and audit.
2. Keyed and blank-key requests both reserve exactly one durable Request_ID; keyed replay reauthorizes; blank-key requests always receive a new Request_ID/Scope_Key.
3. Project create stores its preallocated Project_ID while separately applying global Projects.create authorization.
4. One request supports multiple ordered hierarchy operations plus multiple non-operation audit events; only hierarchy operations have Operation_ID.
5. Shared audit writer supports all canonical resources/actions, global/aggregate events, optional Operation_ID and permitted Resource_Key/Entity_Key distinctions.
6. Ambiguous audit append resolves by exact intended Audit_ID/read-back or enters reconciliation; no blind retry and no audit-row deletion.
7. One lock owner across coordinator/endpoints/adapters; no nested wait/deadlock, premature release or missing final flush.
8. Change Set, EVM, Governance, database transfer/reset, calendar helpers, digest trigger, progress secondary writes and audited exports share the same request context without being forced into the hierarchy operation journal.
9. Offline prototype tests remain prototype evidence only; concrete Sheets port, header parity, concurrency, partial-failure, quota/capacity and TEST acceptance remain separate gates.

**Closure:** The adapter boundaries and required coordinator / specialized operation writer / shared audit writer composition are documented. This is design closure evidence only, not implementation authorization. Keep `PMS-SCH-028` and `DEP-058` OPEN until the coordinator, generic audit append-recovery and multi-operation semantics are approved and acceptance-tested.
