# 81 — Schedule, Baseline and Governance Field Dictionary — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — canonical field-level dictionary  
**Review type:** Read-only manifest, source and decision reconciliation  
**Status:** Draft semantic profile; not approved for schema change, data repair, migration or production use.

## 1. Scope

This pass profiles:
- Schedule_Dependencies (12 fields)
- Project_Baselines (8 fields)
- Project_Calendars (8 fields)
- Project_Calendar_Assignments (11 fields)
- Change_Requests (19 fields)
- Change_Approvals (15 fields)
- Unified_Actions (20 fields)
- Approvals (14 fields)

Sources: DatabaseSchemaManifest.gs, Database.gs, Code.gs, Governance.gs, ChangeSet.gs, EVM.gs, Documents 39, 54–57, 69, 74–76.

No live rows, calendar definitions, trigger properties, Project approvals or change records were inspected. No Apps Script function was executed. No source or data was changed.

## 2. Schedule_Dependencies — 12 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Dependency_ID | Opaque dependency identity string | Nonblank, unique, immutable. |
| Project_ID | FK to Projects.Project_ID | Required; all endpoints must belong to same Project. |
| Predecessor_ID | Polymorphic execution-node reference | Current table has no explicit predecessor entity-type column. Resolver must identify exactly one matching Activity/Task/Sub-Task in the Project; ambiguous cross-level IDs fail closed. Future canonical contract should include typed node reference. |
| Successor_ID | Polymorphic execution-node reference | Same typed-reference requirement as predecessor. |
| Dependency_Type | Controlled relationship enum | FS, SS, FF, SF; exact keys retained. |
| Lag_Or_Lead_Days | Signed whole-number day offset | Current validator requires integer; source calls this working days. Define sign convention and supported range. |
| Is_Active | Boolean lifecycle flag | Actual Boolean at API boundary; legacy Sheet encoding explicit. |
| Created_By, Updated_By | Actor identity snapshot/reference | Resolve User_ID versus email/display representation. |
| Created_At, Updated_At | Timestamp instants | Define UTC/API boundary and display timezone. |
| Remarks | Descriptive text | Define length and sensitivity. |

**Observed controls:** project-scoped endpoint resolution, no self-links/cycles, duplicate active relationship rejection, lock, audit and compensation. Primary editor-managed links and separately managed dependency workflows must remain distinct.

## 3. Project_Baselines — 8 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Baseline_ID | Opaque schedule baseline identity | Nonblank, unique, immutable. |
| Project_ID | FK to Project | Required; baseline belongs to one Project. |
| Revision_Number | Positive integer, sequential per Project | Current create path allocates next revision under lock; missing/duplicate/out-of-order history must fail closed. |
| Baseline_Name | Descriptive label | Define requiredness and uniqueness; not a revision key. |
| Approved_By | Approver identity snapshot | Current schedule baseline creation is approval-permission gated and writes approver identity at capture; define stable User_ID representation. |
| Approved_Date | Approval/capture timestamp candidate | Confirm exact storage/timezone semantics; do not assume date-only from field name. |
| Snapshot_JSON | Versioned immutable snapshot object | Contains Project hierarchy, dependencies and calendar basis; define schema version, field coverage, size, hash and archived-row policy. |
| Remarks | Descriptive text | Define length/sensitivity. |

**Observed controls:** snapshot captured under lock, generated ID readback, audit, guarded compensation, blocks creation while approved Change Request remains unapplied. Schedule baseline and EVM cost baseline are distinct revision families.

**Policy still unresolved:** current snapshot includes Project-owned hierarchy rows even when archived, while dependency capture filters active rows. Define intended historical snapshot scope and test it.

## 4. Project_Calendars — 8 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Calendar_Version_ID | Opaque immutable calendar-version record ID | Nonblank, unique. |
| Calendar_ID | Stable logical calendar identity | Required; groups versions of one calendar. |
| Version | Positive integer per Calendar_ID | Sequential; later version must reference valid prior version. |
| Definition_JSON | Versioned calendar definition JSON | Contains timezone, weekdays, hours/day, holidays and exceptions; canonical normalized serialization. |
| Definition_Hash | SHA-256 digest string | Must equal hash of normalized definition; immutable integrity check. |
| Created_By | Actor identity snapshot/reference | Stable User_ID recommended in future schema; current representation must be preserved. |
| Created_At | Timestamp instant | Calendar version creation time. |
| Change_Reason | Required bounded text for version creation | Explain why a new immutable version is required. |

**Observed controls:** IANA timezone validation, unique weekdays 0–6, hours/day greater than zero and no more than 24, real unique holiday/exception dates, actual Boolean exception flags, deterministic sorting/hash, immutable versions and exact retry idempotency.

**Known validation weakness:** numeric values use Number coercion; covered by PMS-DATA-008. Do not duplicate.

## 5. Project_Calendar_Assignments — 11 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Calendar_Assignment_ID | Opaque assignment-history identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Calendar_ID | FK/logical reference to Project_Calendars.Calendar_ID | Must resolve with requested version. |
| Calendar_Version | Positive integer | Must resolve to exact immutable definition/hash. |
| Assignment_Version | Positive integer sequence per Project | Sequential; compare-and-set against expected current version. |
| Status | Calendar-assignment lifecycle enum | Active/superseded behavior must be documented; separate from Project and other workflow statuses. |
| Effective_From, Effective_To | Date-only values | Effective_From is currently date-only using script timezone. Effective_To blank/null semantics and inclusive/exclusive boundary need definition. |
| Assigned_By | Actor identity snapshot/reference | Stable actor identity recommended; preserve legacy value. |
| Assigned_At | Timestamp instant | Assignment event timestamp. |
| Supersedes_Assignment_ID | Self-FK to prior assignment | Must resolve within same Project and preserve sequential history. |

**Open business/timezone policy:** Effective_From is stored using Session.getScriptTimeZone(), while the calendar definition stores an IANA timezone. Recommend Project/assigned-calendar timezone as the interpretation basis, but confirm existing business expectations before implementation. No live history inspected.

## 6. Change_Requests — 19 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Change_Request_ID | Opaque change identity | Nonblank, unique, immutable. |
| Project_ID | FK to Project | Required; all linked approvals, baselines, evidence and operations same-Project. |
| Title | Required short text | Required at submission; define length. |
| Description | Descriptive text | Define length and requiredness. |
| Rationale | Required justification text | Required at submission; define length. |
| Status | Change Request state-machine key | Draft → Submitted → InReview → Approved/Rejected; controlled Withdrawn transition; terminal states do not reopen through current map. |
| Requested_By | Requester principal identity | Current representation email-oriented; canonical User_ID required for self-approval controls. |
| Requested_At | Timestamp instant | Immutable submission/request time. |
| Impact_Assessment_JSON | Versioned structured JSON | Covers scope, schedule, cost, resources, risk, documents and quality; completeness required before submission. Define per-category schema and operation impact mapping. |
| Supporting_Document_IDs_JSON | JSON array of Document_Record_ID references | Same-Project, approved-document validation; deduplicate and reject invalid/foreign references. |
| Source_Baseline_ID | FK to Project_Baselines.Baseline_ID | Exact approved source schedule baseline; same Project. |
| Source_Baseline_Revision | Positive integer | Must match source baseline record. |
| Approved_Baseline_ID | FK to Project_Baselines.Baseline_ID | Populated only after final approval against a new immutable baseline. |
| Approved_Baseline_Revision | Positive integer | Must be exactly one revision after source under current final approval rule. |
| Decision | Bounded decision/reason text | Rejection requires reason; exact approved decision semantics and length require contract. |
| Decision_By | Decision actor identity snapshot | Stable User_ID recommended; must be independent of requester for approval. |
| Decision_At | Timestamp instant | Final decision time. |
| Created_At | Timestamp instant | Record creation. |
| Updated_At | Timestamp instant | Latest change; separate from Requested_At and Decision_At. |

**Observed controls:** project scope, lock, explicit state transitions, impact completeness, approved document evidence, latest approved source baseline, ordered approval stages, requester final-decision restriction, and approved target baseline provenance.

**Open contract:** define whether a Change Request requires schedule baseline, EVM cost baseline, both or neither based on impact categories. Keep the two revision families independent.

## 7. Change_Approvals — 15 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Change_Approval_ID | Opaque approval-stage record ID | Nonblank, unique. |
| Project_ID | FK to Project | Required; matches parent Change Request. |
| Change_Request_ID | FK to Change_Requests.Change_Request_ID | Required; same Project. |
| Stage_Key | Stable approval-stage key | Required, unique within Change Request. |
| Stage_Order | Positive integer sequence | Unique within Change Request; earlier stages must complete before later stages. |
| Required_Role | Application authorization role key | Must use application role/permission vocabulary and ceilings; never Project_Role. |
| Assigned_To | Current assignee identity | Existing storage is email-oriented; future canonical contract should use User_ID plus email snapshot/compatibility alias. |
| Status | Approval-stage state key | Pending, Approved, Rejected, Skipped; separate from Change Request Status. |
| Decision | Decision text/key | Required meaning and allowed values depend on Status; preserve reason/comments. |
| Decision_By | Decision actor identity snapshot | Stable User_ID recommended; must resolve to assigned approver for normal decision. |
| Decision_At | Nullable timestamp instant | Blank until decision. |
| Comments | Bounded reviewer text | Define size and sensitivity. |
| Delegated_From | Original assignee identity snapshot | Preserve immutable delegation provenance; future User_ID preferred. |
| Due_At | Nullable timestamp instant | Define timezone and whether overdue is informational or blocking. |
| Skip_Reason | Required bounded text when Skipped | Administrator-only skip; never misrepresent as approval. |

**Observed controls:** project/request ownership, active assigned user, matching application role, ordered stages, duplicate stage key/order checks, assigned approver decision, administrator skip with reason, pending-stage delegation and immutable terminal decisions.

**PMS-GOV-001:** current code does not prevent the Change Request requester from being assigned as a stage approver or approving that stage. Require requester/approver stable User_ID separation at assignment and decision time.

## 8. Unified_Actions — 20 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Action_ID | Opaque action identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Source_Module | Controlled canonical source-entity key | Existing values and legacy aliases require full inventory. Do not use ambiguous module labels as entity type. |
| Source_Record_ID | Polymorphic source record ID | Must resolve to exact source entity and same Project; source key must define target entity and primary key. |
| Action_Type | Action category key/text | Exact vocabulary and whether controlled enum require inventory. |
| Title | Required short text | Define length. |
| Description | Descriptive text | Define length. |
| Owner_User_ID | FK to Users.User_ID | Required active Project user owner; authoritative identity. |
| Owner_Email | Email snapshot/compatibility | Must agree with Owner_User_ID; do not use to override populated ID. |
| Priority | Controlled priority key | Exact values/order and escalation mapping require inventory. |
| Due_Date | Date-only | Strict real date; timezone not applicable unless time is later introduced. |
| Status | Unified Action state machine | Open, InProgress, Blocked, Completed, Cancelled; keep distinct from Quality Action and NCR states. |
| Escalation_Level | Escalation level key | Exact values and relationship to Escalations.Severity require explicit contract. |
| Evidence_Document_IDs_JSON | JSON array of Document_Record_ID references | Same-Project approved-document evidence; deduplicate and validate. |
| Created_By, Updated_By | Actor identity snapshots/references | Stable User_ID preferred; current field representations require census. |
| Created_At, Updated_At | Timestamp instants | Creation and latest update. |
| Closed_By | Closing actor identity snapshot | Required for terminal completion/cancellation where applicable; stable User_ID preferred. |
| Closed_At | Nullable timestamp instant | Set on terminal close; define whether Cancelled shares close fields. |

**Observed controls:** valid source record, same-Project ownership, active Project user owner, owner email/User_ID agreement, evidence validation, explicit status transitions and source deletion protection.

**PMS-REL-003:** legacy source token Approvals maps to Change_Approvals.Change_Approval_ID. Future canonical source keys must distinguish PROJECT_APPROVAL_RECORD from CHANGE_APPROVAL_STAGE while retaining explicit legacy mapping.

## 9. General Approvals — 14 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Approval_ID | Opaque general approval record identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Related_Main_WBS_ID | FK to Module | Legacy name; canonical target Module_ID; same Project. |
| Approval_Category | Approval category key/text | Exact vocabulary and source owners require inventory. |
| Approval_Description | Descriptive text | Define length and requiredness. |
| Requesting_Person | Requester identity/display snapshot | Determine whether User_ID, email, name or free text; do not infer. |
| Approving_Person_Or_Authority | Approver identity/authority snapshot | Define whether registered user, role/authority or free text. |
| Submission_Date | Date/timestamp candidate | Determine whether date-only or timestamp from all writers/readers. |
| Required_Approval_Date | Date-only candidate | Confirm date-only contract and blank behavior. |
| Actual_Approval_Date | Date/timestamp candidate | Confirm actual approval event semantics and timezone. |
| Approval_Status | General approval workflow key | Separate from Change_Approvals.Status and Change Request Status; inventory transitions and exact values. |
| Priority | Controlled priority key | Exact vocabulary and order require inventory. |
| Pending_Requirements | Text or structured requirement list | Determine scalar/list/JSON contract; define size. |
| Remarks | Descriptive text | Define length/sensitivity. |

**Identity distinction:** general Approvals and Change_Approvals are separate tables with separate primary keys and purposes. Do not merge or use one as a fallback for the other.

## 10. Cross-table integrity and versioning rules

1. Every foreign key resolves to exactly one row of the declared entity type and same Project.
2. Polymorphic references require an explicit entity-type discriminator or an ambiguity-rejecting resolver. An ID alone is not enough when IDs can overlap across entity tables.
3. Schedule dependencies must retain endpoint type information in the canonical contract, even if current storage uses untyped IDs.
4. Schedule baseline snapshots are immutable, versioned and linked to Project; EVM cost baselines remain a separate revision family.
5. Calendar definitions are immutable versions with content hashes; Project calendar assignments are sequential history with compare-and-set.
6. Change Request approval evidence is ordered, complete and independent of requester identity.
7. Unified Action source keys must identify exact entity type and ID; preserve legacy source adapters.
8. JSON fields require explicit schema version, allowed keys, size, null and reference policy.
9. All actor identity snapshots should be supplemented by stable User_ID in future versioned contracts without rewriting history.
10. Dates and timestamps must remain distinct. Define timezone at the domain boundary; do not infer from column names alone.

## 11. Open decisions and technical defaults

### Technical decisions under delegated authority
- Use opaque IDs and explicit typed polymorphic references.
- Use stable User_ID for actor/assignee/requester/approver identity; retain email/name as snapshots.
- Use positive integers for revision and stage order.
- Use date-only values for Due_Date and calendar Effective_From/To; timestamps for actor events and approval events.
- Use separate state machines for Change Request, Change Approval, Unified Action, General Approval and Calendar Assignment.
- Preserve immutable calendar/baseline snapshots and hashes.
- Keep schedule and EVM cost revision families independent.

### Business-policy questions still open
- Calendar Effective_From timezone basis and Effective_To inclusivity.
- Whether archived hierarchy rows belong in schedule baseline snapshots.
- Summary-node dependency behavior and summary schedule roll-up rules.
- General Approvals categories, required/actual date semantics and authority identity model.
- Unified Action Action_Type, Priority, Escalation_Level allowed values.
- Change Request impact-category to baseline-revision requirements.
- Retention/import behavior for Change_Set_Journal and approval history.

No user decision is required at this documentation pass; only escalate when a specific implementation depends on one of these choices.

## 12. Disposition

This pass profiles eight schedule/governance tables but does not complete every field's writer/reader inventory, UI/export mapping, sensitivity classification or TEST acceptance. No field is Approved or Ready for TEST contract. It does not authorize JSON generation, source edits, tab/header changes, migration or data repair.

No live records, calendar history, approvals, Project assignments, Script Properties, triggers or deployments were inspected or changed.
