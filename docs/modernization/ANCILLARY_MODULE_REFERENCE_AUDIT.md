# Ancillary Module-Reference Audit

**Scope:** Module references on progress, milestones, deliverables, weekly reports, risks, issues, permits, repository links, approvals, financial monitoring, procurement, workload, Quality and EVM records.  
**Status:** Source-backed relationship review; not final canonical schema approval.  
**Safety:** Read-only repository inspection. No runtime code, database or binding changes.

## Canonical interpretation

The logical relationship target is `Modules.Module_ID`. Current runtime source still stores the legacy `Main_WBS` table and `Main_WBS_ID` field. `Related_Main_WBS_ID` is a related-record association, not a parent or ownership key. `WBS_ID` is used by Quality/EVM records as a Module ancestry reference.

A Module reference must not be made universally mandatory across ancillary records. Several workflows explicitly support project-wide records with no Module association.

## Table-by-table findings

| Current table | Current field | Scope and validation evidence |
|---|---|---|
| `Progress_Updates` | `Main_WBS_ID` | Optional. Blank Module and Activity permits project-level log; supplied Module must belong to the Project and be active. |
| `Progress_Updates` | `Activity_ID` | Optional. If supplied, Module is also required and must equal the Activity's Module; Activity must be active and same-Project. |
| `Milestones` | `Main_WBS_ID` | Optional. Generic Project Controls writer validates supplied Module as active and same-Project. |
| `Deliverables` | `Main_WBS_ID` | Optional. Generic Project Controls writer validates supplied Module as active and same-Project. |
| `Weekly_Reports` | `Main_WBS_ID` | Optional. Project-wide report when blank; supplied Module is validated as active and same-Project. |
| `Risks`, `Issues`, `Permits`, `Repository_Links`, `Approvals` | `Related_Main_WBS_ID` | Optional related Module association. Project_ID remains the record owner; supplied related Module is validated as active and same-Project. |
| `Financial_Monitoring` | `Main_WBS_ID` | Optional allocation scope. Project-level item when blank; supplied Module is validated as active and same-Project. |
| `Procurement_Logistics` | `Main_WBS_ID` | Optional allocation scope. Project-level item when blank; supplied Module is validated as active and same-Project. |
| `Team_Workload` | `Main_WBS_ID` | Optional Module allocation. The assignment's owner is `Assigned_Project_ID`; supplied Module must be active and belong to that assigned Project. |
| `Quality_Inspections` | `Activity_ID`, `WBS_ID` | Both optional in the manifest/API. Each is validated independently; current writer does not compare WBS_ID with the Module derived from Activity_ID. See PMS-GOV-001. |
| `Quality_NCR` | `Inspection_ID`, `Activity_ID`, `WBS_ID` | All optional. Project ownership of linked Inspection and individual Activity/Module references is checked, but the three references are not reconciled against one another. See PMS-GOV-003. |
| `Quality_Acceptance` | `WBS_ID` plus execution-node fields | Optional Module ancestry; selected Activity/Task/Sub-Task identity must resolve consistently. See PMS-GOV-002 and hierarchy findings. |
| `EVM_Earned_Value_Evidence` | `WBS_ID` plus execution-node fields | Optional Module ancestry; validator compares supplied Module with the selected execution node's derived ancestry. |

## Confirmed writer contracts

- `apiSaveProgressLog()` writes both Module and Activity fields. Activity selection requires a Module match; Module-only and project-wide logs are supported. Scope is immutable after creation.
- `apiSaveWeeklyReport()` accepts an optional Module and validates it when supplied.
- `apiSaveProjectControlRecord()` is the shared writer for Milestones, Deliverables, Permits, Risks, Issues, Repository and Approvals. It stamps Project_ID from the authorized endpoint and validates any supplied `Main_WBS_ID` or `Related_Main_WBS_ID` before writing.
- `apiSaveTeamWorkloadAssignment()` stamps `Assigned_Project_ID` from the authorized endpoint; Module allocation is optional and validated against that project.
- `apiSaveProcurementItem()` and `apiSaveFinancialItem()` accept optional Module allocation and reject dangling, cross-project or archived Module references.
- Manifest table headers confirm the ancillary fields but do not themselves establish requiredness; the writer/UI evidence above is the basis for the optionality findings.

## Import path found

`apiImportDatabaseFromGoogleSheet()` is a full database spreadsheet import, not a narrow record-level import. It is Administrator-gated, checks required tab coverage and exact header equality, captures a backup and rollback snapshots, and guards against source changes during planning. It then replaces rows across matching database tabs.

The preflight does **not** validate row-level primary-key uniqueness, Project ownership, foreign keys, hierarchy ancestry, Module reference consistency or typed dependency graph integrity before target rows are replaced. This is recorded as **PMS-MIG-002**. The existing backup, rollback, source-stability and Administrator controls are valuable and must be preserved; add a read-only integrity preflight before writes.

## Additional governance finding

`apiCreateQualityNcr()` validates a supplied Inspection_ID belongs to the Project and separately validates optional Activity_ID and WBS_ID. It does not compare those references with the linked Inspection or with each other. This is recorded as **PMS-GOV-003**. The canonical contract should define whether an NCR may be standalone; when linked to an Inspection, its Activity and Module ancestry must agree with that Inspection.

## Design rules carried forward

1. Keep `Project_ID` (or `Assigned_Project_ID` for workload) as the record ownership/scope field.
2. Preserve optional Module association for the ancillary tables identified above; do not convert it into a mandatory parent relationship.
3. Canonicalize `Main_WBS_ID` to `Module_ID` and `Related_Main_WBS_ID` to `Related_Module_ID` only where the field retains its current meaning.
4. For progress logs, preserve the conditional rule: Activity implies an explicit matching Module.
5. For Quality, resolve one authoritative execution ancestry and compare every separately supplied Activity/Module reference against it.
6. For spreadsheet imports, run complete row-level integrity validation before replacing any target rows. Ambiguous historical data must be reported for reconciliation, not silently repaired.
7. Reconfirm all these contracts against TEST data and actual UI payloads before final schema approval.


## Change Set versus database import boundary

A source review of `ChangeSet.gs` confirms that Change Sets are a constrained transactional workflow, not a general hierarchy or database importer:

- Domain operations use fixed table/ID/project mappings and per-domain editable-field allowlists.
- Generic Activity updates are limited to descriptive fields; predecessor and dependency fields are explicitly blocked.
- Quality updates cannot set Activity/Module ancestry or evidence-document JSON through the generic path; those remain with dedicated quality workflows.
- Risk updates may include the optional `Related_Main_WBS_ID`, and `changeSetValidateProjectReferences_()` validates that supplied Module belongs to the same Project and is active.
- Before-images, revision checks, audit events, read-after-write verification and rollback journal controls are part of the transactional Change Set contract and must be preserved.

Accordingly, the bulk Google Sheets import remains the relevant whole-database import path for row-level schema and referential-integrity preflight. Do not broaden Change Set into a generic FK editor as part of this audit.


## Reader, report, presentation and export consumer census

The following read paths were traced in current source. These observations establish how optional Module scope is consumed; they do not convert the fields into mandatory relationships.

- `apiGetProjectOverviewData()` aggregates deliverables, risks and issues at Project scope. Its weekly narrative panel selects the latest report per Module using `Main_WBS_ID`; a project-wide weekly report with a blank Module is deliberately not duplicated beneath every Module.
- `apiGetProgressAndWeeklyReports()` reads progress logs and weekly reports by `Project_ID`. Team Member visibility is additionally restricted to the submitting user. It returns the Module and Activity references as stored; it is not a repair or FK-validation path.
- `apiGetProjectControlRegistry()` returns Project-owned control records and a separate list of active same-Project Modules for optional association.
- `apiGetTeamWorkloadData()` scopes assignments by `Assigned_Project_ID`; it returns optional `Main_WBS_ID` as allocation scope. It does not redefine the assignment owner as the Module.
- `apiGetProcurementFinancialData()` scopes financial and procurement records by `Project_ID` and supplies active Module choices. Project-wide rows remain valid when the Module field is blank.
- `apiGetProjectModuleReportData()` selects a functional dataset and filters records by Project owner (or `Assigned_Project_ID` for workload). The `moduleKey` parameter identifies the report dataset, not a WBS Module filter; records retain their optional Module association in the exported payload.
- `apiExportScopedDatasetCsv()` exports the selected dataset by Project owner. Schedule export includes Modules, Activities, Tasks, Sub-Tasks, Schedule_Dependencies, baselines, calendar assignments, milestones and deliverables. Progress, weekly, quality and EVM exports retain all rows belonging to the Project, including optional Module/Activity references. These are scoped data exports, not row-level FK preflight.
- `apiGetProjectReferenceNames()` checks uniqueness of Project, Module and Activity IDs before constructing name maps. It does not make those read paths a substitute for complete import-time table-local uniqueness validation.
- Client presentation generation validates every selected Module ID against the requested Project before writing `Selected_WBS_JSON`. WBS-focused content filters Activity, deliverable, milestone and related-risk records by the selected Module; overall content remains Project-wide. The generated `Deck_JSON` is a historical presentation snapshot.

Across these paths, Project ownership remains the primary record scope and Module fields remain optional associations where the writer contract allows them. Readers generally project the stored relationship; they do not validate every FK on every read. The canonical import preflight and dedicated write validators must therefore remain the integrity gates.


## Cross-ledger relationship reconciliation

A further source-backed pass traced cross-module references that are not Module-scope fields. The following active relationships are now represented in the relationship register and field dictionary:

- EVM earned-value evidence and actual-cost transactions reference the approved EVM cost baseline and revision.
- EVM earned-value evidence may reference a Quality Acceptance record; when supplied, the source acceptance and execution ancestry are validated, and duplicate non-rejected links are prevented within a baseline revision.
- EVM Actual Cost may reference a Financial Monitoring item; the item must belong to the same Project and have a matching Cost_Category. Duplicate non-rejected source links are prevented per baseline revision. Category changes and deletion are blocked while linked.
- Revised EVM cost baselines reference an approved cost-impacting Change Request and supersede the immediately previous approved baseline. The initial baseline is the explicit exception.
- EVM period controls and calculated snapshots are tied to a cost baseline and revision.
- Change Requests retain source and approved Project_Baselines references; Change Approval stages belong to a Change Request.
- Quality Actions require an NCR from the same Project.
- Document revisions form a same-Project, same-document-number supersession chain; deletion checks the self-reference.

These are source-level contracts. Their target canonical field names, exact storage types and migration behavior still require final schema approval and TEST validation.

## Report, export and import consumer review

- apiGetProjectModuleReportData filters report rows by Project_ID, or Assigned_Project_ID for Team Workload, and returns the stored fields without _rowIndex. It does not apply a Module filter; the report contract is project-level and optional Module associations remain attributes for downstream presentation/filtering.
- apiExportScopedDatasetCsv exports project-scoped Schedule, Progress, Weekly Reports, Quality and EVM rows; Team Workload uses Assigned_Project_ID. It preserves JSON-valued columns as their stored serialized values rather than parsing or rewriting historical payloads. Export authorization and audit logging are present.
- apiImportDatabaseFromGoogleSheet copies matching tables after tab/header checks and source-stability validation, with Administrator authorization, backup and rollback. It does not validate the newly mapped cross-ledger references or JSON arrays row-by-row before replacing target rows. This remains within PMS-MIG-002 and XWP-008/XWP-011; no import was run.


## Endpoint-specific API schema reconciliation

The API V2 object schemas are endpoint-specific. The following optional-reference declarations were verified directly against `Security.gs` and the corresponding writer functions:

- `apiSaveProgressLog`: `Main_WBS_ID` and `Activity_ID` allow empty values. The writer supports Project-wide and Module-only logs; when Activity_ID is supplied, a matching Module is conditionally required.
- `apiSaveWeeklyReport`, `apiSaveTeamWorkloadAssignment`, `apiSaveProcurementItem` and `apiSaveFinancialItem`: `Main_WBS_ID` allows empty values and is validated only when supplied.
- `apiSaveQualityInspection`: Activity_ID and WBS_ID allow empty values and are independently validated when supplied.
- `apiCreateQualityNcr`: Inspection_ID, Activity_ID and WBS_ID allow empty values; standalone NCR creation is currently accepted.

The first-pass field dictionary used same-named API schema declarations as provisional matches. This can misattribute a `required: true` declaration from one endpoint to a same-named field used by another endpoint. Selected entries in `FIELD_DICTIONARY_BASELINE.csv` have now been corrected to the actual endpoint-specific `allowEmpty` declarations and writer conditions. For shared Project Controls fields with no endpoint-specific object schema, API schema requiredness remains UNCONFIRMED even where writer-level optionality is verified.

This is recorded separately as **PMS-SCH-025**. Continue binding every API type/requiredness declaration to its actual endpoint and keep conditional requiredness in the semantic rule rather than flattening it into a global field-name match.


## User identity and project-calendar reference audit

### User identity relationships

- Auth_Credentials.User_ID references Users.User_ID. Password credentials are optional at the user level for Google-only accounts, but each credential row belongs to exactly one user and the writer prevents more than one credential per user.
- Auth_Sessions.User_ID is the account identity used by password-session handling; user role/email changes revoke sessions by User_ID.
- Project_Assignments.User_ID references Users.User_ID. New assignment rows carry both User_ID and User_Email; legacy rows may have a blank User_ID and use User_Email fallback. The writer enforces at most one active assignment per user and Project.
- Unified_Actions.Owner_User_ID and Quality_Actions.Owner_User_ID are derived from Owner_Email after exactly one active user and one active assignment to the same Project are verified.
- Tasks.Assigned_To_User_ID is an optional User reference on the logical Sub-Task table. apiSaveTask currently persists the supplied User_ID/Email without same-Project active-user validation. User deletion later blocks while the record references the account. This write-time gap is recorded as PMS-GOV-004; preserve unassigned records and historical assignees pending controlled reconciliation.
- Team_Workload.Employee_ID is a separate workload employee identifier sourced from the workload directory, not a Users.User_ID. Do not merge the two identity domains without a documented crosswalk.
- Users.Role_ID mirrors the canonical role name; the manifest has no separate Roles table. It is not currently a foreign key to a role entity.

### Project calendar relationships

- Project_Calendar_Assignments.Calendar_ID + Calendar_Version is a composite reference to Project_Calendars.Calendar_ID + Version. The assignment does not store Calendar_Version_ID. The writer requires exactly one matching immutable catalog version and verifies the definition hash.
- Project_Calendar_Assignments.Supersedes_Assignment_ID is a self-reference to Calendar_Assignment_ID. The first assignment has no predecessor; each subsequent assignment must supersede the immediately previous same-Project assignment with consecutive Assignment_Version.
- Calendar definitions and assignment history are immutable/versioned records. Preserve both chains during canonical migration; do not replace the composite reference with a guessed Calendar_Version_ID mapping.

### Evidence boundary

These relationships are verified from source writers/readers and validation helpers. The Sub-Task assignee validation gap remains open. No live user or calendar data was inspected, and no records were changed.


## User, role, assignment and meeting identity references

- `Auth_Credentials.User_ID` is a required one-to-one account link; credential creation prevents a second credential for the same User. `Auth_Sessions.User_ID` is a required one-to-many link created only after the account is resolved; role/email changes revoke sessions and permanent user deletion removes session and credential rows under rollback.
- There is no Roles table. `Users.Role_Name`, `Users.Role_ID` and `Role_Permissions.Role_Name` use the controlled `REQUIRED_SYSTEM_ROLES` vocabulary. User writers store Role_Name and Role_ID as the same canonical role string; Role_ID is not an independent entity key. `Project_Role` and `Assigned_Role` on Project_Assignments are role snapshots synchronized for active assignments.
- `Project_Assignments.Project_ID` is checked against Projects. New assignments carry User_ID and, where available, User_Email. However, `getUserAssignedProjectIds_()`, `syncUserProjectAssignments_()` and `buildAuthenticatedUserContext_()` match User_ID **or** User_Email. A row whose ID identifies User A while its email identifies User B can therefore grant the same Project to both accounts. This is **PMS-SEC-005**; canonical authorization must use User_ID and reject mismatched pairs, retaining email-only fallback solely for uniquely resolved legacy rows.
- `Tasks.Assigned_To_User_ID` and `Assigned_To_Email` are optional assignee candidates. The backend copies them without resolving a User or checking Project assignment; the current UI captures free-text email only. The deletion guard treats both as user references. Internal versus external assignee semantics must be made explicit before imposing a migration rule; see **PMS-GOV-004** and **PMS-SCH-027**.
- Unified Action and Quality Action owners are stronger references: their writers resolve an active same-Project User from Owner_Email and verify Owner_User_ID consistency. Change Approval assignees and optional Meeting Chair_Email also resolve to one active project user. Pending approval assignments and Project_Assignments history protect user deletion. Meeting Attendees_JSON is a list of free-text strings and is not a user FK.
- API_Request_Ledger.Actor_ID stores User_ID when available and email otherwise; Change_Set_Journal.Actor_ID stores the authenticated email. These are historical actor identity snapshots, not direct User foreign keys. Preserve them as audit evidence and do not infer a User_ID join without an identity type.

## Project calendar catalog and assignment history

- Project_Calendars uses Calendar_Version_ID as the row key and Calendar_ID plus Version as its immutable composite natural key. Version creation requires a valid definition, hash, and immediate previous version for revisions.
- Project_Calendar_Assignments is owned by Project_ID and references a catalog version by the composite Calendar_ID plus Calendar_Version. Assignment history is append-only: Assignment_Version starts at one and each subsequent row supersedes the immediately previous same-Project Calendar_Assignment_ID.
- The assignment writer currently filters assignment rows to the active Project before calling the history validator, so its global Calendar_Assignment_ID uniqueness check is limited to that Project. The read path passes all rows and checks global ID uniqueness, but resolves the catalog pair and definition hash only for the latest assignment, not every historical row. This is **PMS-SCH-026**. Canonical preflight and history validation must check every row and every composite catalog reference.
- Project calendar definitions and their versions are immutable; schedule baseline schemaVersion 3 snapshots preserve the exact calendar assignment used. Do not rewrite historical snapshots or calendar definitions.



## Progress Log submitter ownership and actor identity

- `Progress_Updates.Submitted_By` is a display value. Team Member writes stamp Full_Name plus email; the non-Team-Member path accepts caller-supplied display text. Team Member edit authorization parses an email from this display value when `Submitted_By_Email` is blank.
- `Progress_Updates.Submitted_By_Email` is used as the Team Member edit-ownership key. Team Member writes stamp the authenticated email, but non-Team-Member writes may supply a value without resolving an active same-Project User or an explicit delegation. The UI also exposes the `Submitted_By` display field.
- This is **PMS-SEC-007**. Canonical design must separate authenticated author, submitter User_ID and display snapshot. Default to the authenticated actor; if delegated submission is supported, require an explicit permission and validate the delegatee as an active same-Project User. Preserve historical strings and do not infer User_IDs from them.
- Other actor-like fields remain table-specific: EVM and most workflow `*_By` values are event-time email snapshots; Weekly Reports and Project Baselines use Full_Name plus email display strings; Audit_Logs.User_Email may contain a `username:<name>` marker. Responsible_Person/Risk_Owner fields are free-text labels, Escalations.Owner_Email is contact metadata, and Team_Workload.Employee_ID is distinct from Users.User_ID.


## Remaining actor fields: PMO snapshots, Change Requests and Quality Acceptance

- `PMO_Snapshots.Captured_By` is populated from the authenticated user email when available, otherwise the safe active-user email or the literal `system`. It is an event identity snapshot, not a live User FK.
- `Change_Requests.Requested_By` and `Decision_By` are stamped from the authenticated actor email at creation and transition. They are historical requester/decision attribution; they must not cascade on account deletion.
- `Quality_Acceptance.Accepted_By` is stamped from the authenticated actor email at acceptance. Preserve it as immutable event attribution.
- `Activities.Created_By_Email` is stamped from the authenticated email and preserved on update. The Team Member schedule edit guard checks it first as the creator/owner identity; `Updated_By_Email` is the last-editor snapshot. Legacy fallback fields `Owner_Email`, `Assigned_To_Email` and `Created_By` are not in the current canonical Activity header inventory and must not be silently reintroduced as canonical fields.
- These distinctions are now reflected in the field dictionary and relationship register. Stable User_ID, event-time email snapshot, display name/email string and free-text person label remain separate categories.

## 12. Current source/consumer cross-check — 2026-12-14

- Issues, Permits and Repository_Links optional Related_Main_WBS_ID fields are validated by apiSaveProjectControlRecord against an exact same-Project Main_WBS row when supplied. Milestones and Deliverables Main_WBS_ID use the same Project-owned reference contract; Change Set validation independently checks supported source rows. Main_WBS deletion safety and Unified_Actions polymorphic source guards preserve referenced records. Registry required-field/status/date validation remains PMS-GOV-007.
- Milestones/Deliverables schedule-risk and cross-work projections remain stale against the current manifest (PMS-REP-003); only active index.html and PMO digest consume these APIs after Presentation.html removal. The schedule CSV includes Milestones/Deliverables without separate Export grants (PMS-SEC-016). Issues/Permits/Repository_Links are not in the schedule CSV bundle; no dedicated registry export is assumed.
- Unified_Actions source mapping and deletion guard remain aligned across the nine allowlisted Source_Module values; Source_Record_ID visibility/export gap remains PMS-GOV-009. No new finding is added.
- Meetings.Chair_Email is validated against one active same-Project User at creation but is then an immutable event-time chair identity snapshot; it has no stored User_ID and is not used for authorization or deletion checks. User deletion remains blocked by Project_Assignments history. Attendees_JSON is a bounded list of free-text labels and may include external attendees; it is not a User FK list.
- The active UI is index.html; ClientDeck.html remains a public deck viewer. Presentation.html is removed and is historical only.
- No live Project Control, Meeting, Unified Action, Issue, Permit, Repository, Milestone or Deliverable row was accessed or changed. No export, TEST or Production resource was used.

## 13. External locator and scalar Project Control reference classification — 2026-12-14

- Issues, Risks, Permits and Repository_Links use optional scalar Related_Main_WBS_ID references; when supplied, apiSaveProjectControlRecord validates an exact same-Project Main_WBS row. Milestones and Deliverables use scalar Main_WBS_ID. These are not JSON arrays. Their UI/read/report/delete consumers are recorded in RELATIONSHIP_REGISTER.
- Repository_Links.Repository_URL is an external HTTP(S) locator, not a relational key. The writer prefixes https:// when the value is not already HTTP(S), but does not verify syntax, destination existence or access. Backend requiredness/format validation remains PMS-GOV-007. No security finding was added from this check.
- Permits.Required_Documents and Pending_Requirements are free-text descriptions, not Document_Register ID arrays. They must not be treated as deletion-blocking document references or converted to JSON without an approved data contract.
- No separate Issues/Risks source-array contract was found in the current schema. Their Unified_Actions source relationship remains the existing polymorphic Source_Module/Source_Record_ID contract and is covered by UNIFIED_ACTION_SOURCE_RELATIONSHIP_AUDIT.md.
- No new finding/dependency was added. Five unclassified fields remain unchanged.

## 14. Current live-reference delete-safety matrix — 2026-12-14

### Main WBS deletion

Code.gs apiDeleteWbsRecord routes Module deletion through ChangeSet.gs changeSetValidateDeleteSafety_('scope'). The live scalar references checked are Activities, Progress_Updates, Weekly_Reports, Deliverables, Milestones, Sub_Activities, Tasks.Main_WBS_ID, Financial_Monitoring, Procurement_Logistics, Team_Workload, Risks.Related_Main_WBS_ID, Permits.Related_Main_WBS_ID, Issues.Related_Main_WBS_ID, Repository_Links.Related_Main_WBS_ID, Approvals.Related_Main_WBS_ID, Quality_Inspections.WBS_ID, Quality_Acceptance.WBS_ID, Quality_NCR.WBS_ID and EVM_Earned_Value_Evidence.WBS_ID. It separately checks Tasks.Parent_Type=MAIN_WBS/Parent_ID and Unified_Actions Source_Module=WBS_Structure. All direct live Main_WBS relationships in RELATIONSHIP_REGISTER are covered. changeSetHasProjectReference_ treats any matching ID as blocking, rejects an explicit different Project owner and blocks missing owner; it does not silently ignore ambiguous rows.

### Activity deletion

The schedule delete helper checks Dependencies.Predecessor_ID/Successor_ID (including inactive rows), Sub_Activities.Activity_ID, Tasks.Activity_ID, Progress_Updates.Activity_ID, EVM_Earned_Value_Evidence.Activity_ID, Quality_Inspections.Activity_ID, Quality_Acceptance.Activity_ID, Quality_NCR.Activity_ID, Tasks.Parent_Type=ACTIVITY/Parent_ID and Unified_Actions Source_Module=WBS_Schedule. Missing/inconsistent dependency Project ownership blocks deletion. Generic registry deletion of Main_WBS/Activities/Sub_Activities/Tasks is disabled; dedicated WBS lifecycle endpoints apply the helper. Sub-Activity/Task delete is not a generic action; lifecycle is controlled through archive/restore paths.

### Project Control registry deletion

- Risks and Issues: resource-specific delete grant, active Project and exact record Project ownership; linked Unified_Actions source references block deletion, including ambiguous ownership.
- Permits, Repository_Links, Milestones and Deliverables: resource-specific delete grant, active Project and exact record ownership. They have outgoing Main_WBS references but no current downstream FK consumer; Main_WBS deletion is blocked while they exist.
- Document_Register: delete is blocked by every current JSON evidence consumer (Change Requests, Unified Actions, Quality Inspection/NCR/Action/Acceptance, EVM Evidence/Actual Cost/Period Control) and by Supersedes_Document_Record_ID; malformed JSON and missing/inconsistent Project ownership fail closed; Approved revisions are immutable.
- Change_Requests: submitted/decided requests are immutable; deletion is blocked by Change_Approvals, EVM_Cost_Baselines.Source_Change_Request_ID and Change_Set_Journal.Change_Request_ID.
- Change_Approvals and Quality_Acceptance: permanent deletion disabled.
- Quality_Inspections: Accepted rows immutable; NCR references block deletion. Quality_NCR: Quality_Action.NCR_ID references block deletion.
- The five live Change Set provenance pointer domains remain mutable latest-transaction links; Document_Register/Quality_Inspections Change Set pointer schema gap is tracked separately as PMS-API-009 / DEP-114.

Historical JSON snapshots such as Project_Baselines.Snapshot_JSON, Change_Requests.Affected_Records_JSON and Change_Set_Journal.Operations_JSON are preserved as event/baseline history, not treated as live FK blockers. No direct live Main_WBS relationship was found outside the delete helper's list. No new finding/dependency was added.

## 15. Project Control person-label field type and identity classification — 2026-12-14

Issues.Responsible_Person, Risks.Risk_Owner, Permits.Responsible_Person, Milestones.Responsible_Person and Deliverables.Responsible_Person are optional string labels accepted by the shared Project Control writer. They are not resolved to Users, do not require an active same-Project assignment and are not foreign keys. Updated the field dictionary type/requiredness and explicitly preserved their free-text semantics. This does not close PMS-GOV-007's backend requiredness/enum/date validation gaps. No new finding/dependency; the five unclassified dictionary fields remain untouched.

## 16. Project Control Remarks/Description field type closure — 2026-12-14

Verified Issues.Remarks, Risks.Remarks, Permits.Remarks, Milestones.Description, Milestones.Remarks and Deliverables.Remarks as optional string/free-text fields. The shared apiSaveProjectControlRecord copies supplied values and does not enforce requiredness or structured semantics; the active index.html registry form presents these as optional text fields. Updated their field dictionary type/requiredness and source evidence. This does not close PMS-GOV-007 for required business fields, status enums or date validation. The five UNCLASSIFIED fields (System_Settings.Setting_Key/Setting_Value and Quality_NCR.Containment_Status/Root_Cause/Disposition) were not changed.


## 17. Canonical Module references and optional association semantics — 2026-12-14

The hierarchy naming target is binding: Main_WBS becomes Modules, and Main_WBS_ID becomes Module_ID. The source field is not retained under its legacy name in the target schema. This does not mean every current Main_WBS reference is a mandatory hierarchy-parent FK.

- Activity has a required Module parent.
- Task has a required Activity parent; its Module is derived ancestry and any denormalized Module_ID must agree.
- Sub-Task has a required immediate Task parent; Activity and Module are derived ancestry and must agree.
- Progress_Updates supports Project-wide and Module-only rows; when Activity_ID is supplied, its Module_ID must match derived ancestry.
- Milestones, Deliverables, Risks, Issues, Permits, Repository_Links, Weekly Reports, Financial, Procurement and Team Workload use optional Module associations where their current business contracts permit Project-wide records. Related Module links use Related_Module_ID.
- Quality and EVM fields require table-specific mapping: legacy Sub_Activity_ID points to canonical Task_ID; legacy Task_ID points to canonical Sub_Task_ID. A field named Task_ID in a legacy table is not interpreted without its source-table contract.
- Parent_Type and redundant Parent_ID are retired from the canonical Sub_Tasks model. Direct Module/Activity-parent historical records are review exceptions; no silent reassignment is permitted.

Every field must be reconciled against its actual writer, reader, validator, UI/report/export consumer and archive/delete/import guard. Optionality and Project-wide scope are preserved where evidenced; legacy naming is not. No live rows were accessed and no new finding/dependency is added by this classification.


## Hierarchy-reference map completeness — 2026-12-14

Compared all 25 source hierarchy-reference fields identified in FIELD_DICTIONARY_BASELINE.csv against HIERARCHY_FIELD_REFERENCE_MAP.csv and RELATIONSHIP_REGISTER.csv. Three source fields were present in the field dictionary and relationship register but absent from the hierarchy map: Permits.Related_Main_WBS_ID, Repository.Related_Main_WBS_ID and Approvals.Related_Main_WBS_ID. Added all three with canonical target Related_Module_ID → Modules, optional same-Project reference semantics and source evidence from apiSaveProjectControlRecord, changeSetValidateProjectReferences_ and the active registry UI.

The map now contains 49 rows and covers all 25 hierarchy-reference source fields identified in the dictionary. These are source-to-canonical mappings only; the canonical target field is Related_Module_ID and the source name is not an accepted target alias. No runtime or live data was changed.
