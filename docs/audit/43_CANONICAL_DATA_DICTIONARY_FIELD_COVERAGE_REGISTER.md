# 43 — Canonical Data Dictionary Field-Coverage Register and Completion Plan

## 1. Purpose and status

This document converts the 47-table runtime manifest inventory into a controlled completion register for the canonical data dictionary. It is a coverage plan, not a claim that every field has already been semantically validated.

- **Canonical hierarchy:** Project → Module → Activity → Task → Sub-Task.
- **Source:** `DatabaseSchemaManifest.gs` on `audit/repository-review`.
- **Manifest coverage:** 47 tables, 771 declared headers.
- **Current storage:** unchanged legacy tabs and IDs.
- **Approval status:** draft; no schema, validation, or migration approval.
- **Method limitation:** a manifest header establishes a field's existence and spelling, not its meaning, type, nullability, constraints, units, writer/reader behavior, or security classification. Each field still requires source and business evidence.

## 2. Completion states

Every field in the dictionary must eventually carry:
1. Table and entity owner.
2. Exact current storage key and canonical target key (or explicit decision to retain).
3. Business definition and source-of-truth owner.
4. Semantic type and API wire type.
5. Required/optional, nullable, omitted, blank, zero, and default behavior.
6. Range, precision, scale, unit, currency, timezone, or enum domain where applicable.
7. Primary/foreign/polymorphic relationship, expected target entity, project ownership, and ancestry.
8. Writers, readers, UI forms, reports, exports, integrations, and trigger references.
9. Permission and data-sensitivity classification.
10. Legacy aliases, compatibility mapping, migration rule, and acceptance tests.

Use these status labels:
- **Inventoried:** header is present in the manifest.
- **Partially profiled:** field family or some business rules are documented, but per-field evidence is incomplete.
- **Decision required:** business semantics cannot be inferred safely.
- **Ready for TEST contract:** complete enough to implement and test in an isolated TEST copy; not production approval.
- **Approved:** explicit business/technical approval recorded for the named version.

No field is marked Approved by this document.

## 3. Table coverage register


### Identity and security

| Current table | Manifest key | Fields | Initial coverage / evidence still required |
|---|---|---:|---|
| `Users` | `USERS` | 11 | Partially profiled: identity/RBAC/session safeguards; finish field-level sensitivity, lifecycle, uniqueness, and retention. |
| `Auth_Credentials` | `AUTH_CREDENTIALS` | 10 | Partially profiled: identity/RBAC/session safeguards; finish field-level sensitivity, lifecycle, uniqueness, and retention. |
| `Auth_Sessions` | `AUTH_SESSIONS` | 9 | Partially profiled: identity/RBAC/session safeguards; finish field-level sensitivity, lifecycle, uniqueness, and retention. |
| `Role_Permissions` | `ROLE_PERMISSIONS` | 10 | Partially profiled: identity/RBAC/session safeguards; finish field-level sensitivity, lifecycle, uniqueness, and retention. |
| `Project_Assignments` | `PROJECT_ASSIGNMENTS` | 12 | Partially profiled: identity/RBAC/session safeguards; finish field-level sensitivity, lifecycle, uniqueness, and retention. |
| `Audit_Logs` | `AUDIT_LOGS` | 10 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `System_Settings` | `SYSTEM_SETTINGS` | 2 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |

### Project and execution hierarchy

| Current table | Manifest key | Fields | Initial coverage / evidence still required |
|---|---|---:|---|
| `Projects` | `PROJECTS` | 27 | Partially profiled: hierarchy IDs, ancestry, progress, dates, numeric coercion, and legacy mappings; finish per-field type/scale/null and caller map. |
| `Main_WBS` | `MAIN_WBS` | 31 | Partially profiled: hierarchy IDs, ancestry, progress, dates, numeric coercion, and legacy mappings; finish per-field type/scale/null and caller map. |
| `Activities_Schedule` | `ACTIVITIES` | 35 | Partially profiled: hierarchy IDs, ancestry, progress, dates, numeric coercion, and legacy mappings; finish per-field type/scale/null and caller map. |
| `Sub_Activities` | `SUB_ACTIVITIES` | 30 | Partially profiled: hierarchy IDs, ancestry, progress, dates, numeric coercion, and legacy mappings; finish per-field type/scale/null and caller map. |
| `Tasks` | `TASKS` | 34 | Partially profiled: hierarchy IDs, ancestry, progress, dates, numeric coercion, and legacy mappings; finish per-field type/scale/null and caller map. |
| `Schedule_Dependencies` | `DEPENDENCIES` | 12 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Project_Baselines` | `BASELINES` | 8 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Project_Calendars` | `PROJECT_CALENDARS` | 8 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Project_Calendar_Assignments` | `PROJECT_CALENDAR_ASSIGNMENTS` | 11 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |

### Governance and document control

| Current table | Manifest key | Fields | Initial coverage / evidence still required |
|---|---|---:|---|
| `Change_Requests` | `CHANGE_REQUESTS` | 19 | Partially profiled: workflow/identity relationships; finish per-field permissions, revision/transition rules, retention, attachments, and source-key adapters. |
| `Change_Approvals` | `CHANGE_APPROVALS` | 15 | Partially profiled: workflow/identity relationships; finish per-field permissions, revision/transition rules, retention, attachments, and source-key adapters. |
| `Unified_Actions` | `UNIFIED_ACTIONS` | 20 | Partially profiled: workflow/identity relationships; finish per-field permissions, revision/transition rules, retention, attachments, and source-key adapters. |
| `Meetings` | `MEETINGS` | 20 | Partially profiled: workflow/identity relationships; finish per-field permissions, revision/transition rules, retention, attachments, and source-key adapters. |
| `Document_Register` | `DOCUMENT_REGISTER` | 26 | Partially profiled: workflow/identity relationships; finish per-field permissions, revision/transition rules, retention, attachments, and source-key adapters. |
| `Approvals` | `APPROVALS` | 14 | Partially profiled: workflow/identity relationships; finish per-field permissions, revision/transition rules, retention, attachments, and source-key adapters. |

### Quality and earned value

| Current table | Manifest key | Fields | Initial coverage / evidence still required |
|---|---|---:|---|
| `Quality_Inspections` | `QUALITY_INSPECTIONS` | 14 | Partially profiled: hierarchy/evidence links and status families; finish exact enums, cross-link ancestry, quantity/unit, and evidence ownership. |
| `Quality_NCR` | `QUALITY_NCR` | 16 | Partially profiled: hierarchy/evidence links and status families; finish exact enums, cross-link ancestry, quantity/unit, and evidence ownership. |
| `Quality_Actions` | `QUALITY_ACTIONS` | 13 | Partially profiled: hierarchy/evidence links and status families; finish exact enums, cross-link ancestry, quantity/unit, and evidence ownership. |
| `Quality_Acceptance` | `QUALITY_ACCEPTANCE` | 15 | Partially profiled: hierarchy/evidence links and status families; finish exact enums, cross-link ancestry, quantity/unit, and evidence ownership. |
| `EVM_Cost_Baselines` | `EVM_COST_BASELINES` | 16 | Partially profiled: baseline/evidence/cost/reconciliation contracts; finish per-field precision, blank policy, currency, and complete API/read/export map. |
| `EVM_Earned_Value_Evidence` | `EVM_EARNED_VALUE_EVIDENCE` | 21 | Partially profiled: baseline/evidence/cost/reconciliation contracts; finish per-field precision, blank policy, currency, and complete API/read/export map. |
| `EVM_Actual_Costs` | `EVM_ACTUAL_COSTS` | 18 | Partially profiled: baseline/evidence/cost/reconciliation contracts; finish per-field precision, blank policy, currency, and complete API/read/export map. |
| `EVM_Period_Snapshots` | `EVM_PERIOD_SNAPSHOTS` | 28 | Partially profiled: baseline/evidence/cost/reconciliation contracts; finish per-field precision, blank policy, currency, and complete API/read/export map. |
| `EVM_Period_Controls` | `EVM_PERIOD_CONTROLS` | 22 | Partially profiled: baseline/evidence/cost/reconciliation contracts; finish per-field precision, blank policy, currency, and complete API/read/export map. |

### Operational project controls

| Current table | Manifest key | Fields | Initial coverage / evidence still required |
|---|---|---:|---|
| `Progress_Updates` | `PROGRESS_UPDATES` | 12 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Milestones` | `MILESTONES` | 11 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Deliverables` | `DELIVERABLES` | 13 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Permits` | `PERMITS` | 16 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Risks` | `RISKS` | 20 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Issues` | `ISSUES` | 14 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Repository_Links` | `REPOSITORY` | 10 | Partially profiled: security/data exposure and external references; finish field-level classification, URL/token/currency/enum rules. |
| `Weekly_Reports` | `WEEKLY_REPORTS` | 25 | Partially profiled; PMS-WKR-001: period key/date range, uniqueness scope, and original-submission attribution require owner decision. |
| `Team_Workload` | `TEAM_WORKLOAD` | 19 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Procurement_Logistics` | `PROCUREMENT` | 12 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |
| `Financial_Monitoring` | `FINANCIAL` | 15 | Inventoried only; complete field definitions, writers/readers, constraints, permissions, and tests. |

### PMO and presentation

| Current table | Manifest key | Fields | Initial coverage / evidence still required |
|---|---|---:|---|
| `PMO_Snapshots` | `PMO_SNAPSHOTS` | 13 | Partially profiled: security/data exposure and external references; finish field-level classification, URL/token/currency/enum rules. |
| `Client_Presentations` | `CLIENT_PRESENTATIONS` | 13 | Partially profiled: security/data exposure and external references; finish field-level classification, URL/token/currency/enum rules. |
| `Escalations` | `ESCALATIONS` | 11 | Partially profiled: security/data exposure and external references; finish field-level classification, URL/token/currency/enum rules. |

### Technical control ledgers

| Current table | Manifest key | Fields | Initial coverage / evidence still required |
|---|---|---:|---|
| `Change_Set_Journal` | `CHANGE_SET_JOURNAL` | 17 | Partially profiled: technical replay/reconciliation state; finish lifecycle invariants, retention/expiry, payload fingerprint, and recovery tests. |
| `API_Request_Ledger` | `API_REQUEST_LEDGER` | 13 | Partially profiled: technical replay/reconciliation state; finish lifecycle invariants, retention/expiry, payload fingerprint, and recovery tests. |

## 4. Field families requiring explicit contracts

| Field family | Required per-field decisions | Known project-specific constraints / related records |
|---|---|---|
| IDs and foreign keys | Opaque string format, uniqueness scope, nullability, expected entity, same-Project rule, ancestry, archive behavior, deletion behavior | Hierarchy ID collision mapping in docs 30/36; do not globally rename `Main_WBS_ID`, `Sub_Activity_ID`, `Task_ID`, or `WBS_ID`. |
| Dates and timestamps | Date-only versus instant, accepted API format, storage conversion, project/script timezone, blank/default, chronology | Progress Log `Log_Date` finding PMS-DATA-013; Weekly Report period PMS-WKR-001; calendar effective-date timezone decision. |
| Integers and sequences | Whole-number rule, min/max, zero/one-based, uniqueness scope, overflow, blank semantics | EVM declared counts must be strict nonnegative integers; revisions/stage order/version need scoped uniqueness. |
| Decimal quantities and weights | Unit, scale, precision, rounding, range, fractional support, aggregation basis | Progress quantity unit inheritance unresolved; procurement quantity/cost; hierarchy weights and duration semantics need owner decisions. |
| Money | Currency source, supported currency codes, minor-unit scale, rounding, negative/zero/blank semantics, totals reconciliation | EVM currency allowlist and strict parsing; Project, Finance, Procurement, PMO snapshot currency basis unresolved. |
| Percentages | 0–100 versus 0–1 storage, scale, fractional support, bounds, aggregation | Team Workload UI allows 0–200; hierarchy progress uses 0–100 checks in inspected paths. |
| Enums and state machines | Stored keys, display labels, aliases, transition graph, terminal states, actor permission | Keep Project, Change Request, Change Approval, Meeting, Document, Quality, EVM, Escalation, and operational statuses separate. |
| Booleans and flags | Actual Boolean API value, legacy Sheet encoding, missing/default behavior | Translate TRUE/FALSE legacy storage at adapters; reject Boolean-to-number coercion. |
| JSON structures | Object/array shape, schema version, required keys, size limits, unknown keys, empty/null semantics, reference validation | Calendar, baseline, change impact, attendee/agenda/decision, evidence-ID, deck, and request/response JSON each need separate schemas. |
| External identifiers and URLs | Provider, owner, access scope, URI parsing, credential/token sensitivity, expiry/revocation | Drive_File_ID is not Document_Record_ID; Repository_URL requires strict HTTP(S) validation; Share_Token is a bearer secret. |
| Audit and attribution | Actor identity source, immutable versus last-updated fields, timestamp semantics, retention | Weekly Report update overwrites Submitted_By/Submission_Date; distinguish created/submitted/updated/reviewed/approved actors. |
| Sensitive/security fields | Confidentiality class, access policy, masking, retention, never-return-to-client rule | Password hashes/salts, session token hashes, bearer share tokens, audit values, client deck data. |

## 5. Business decisions blocking final contract approval

The following are explicit decision gates, not assumptions to be filled by code:

1. Weekly Reports: canonical week/year key; validated date range; uniqueness scope (Project or Project + Module); overlapping period policy; whether edits preserve original submission attribution or create a revision.
2. Team Workload: whether 0–200 is intentional; integer versus fractional allocation; over-allocation policy; identity mapping Employee_ID versus User_ID.
3. Procurement: quantity unit/fractional support; Unit_Cost and Total_Cost precision; whether totals include tax/freight/discount.
4. Financial Monitoring and PMO snapshots: Project base currency versus mixed currency; portfolio aggregation normalization.
5. Project money: supported ISO currency codes and decimal-scale/rounding policy.
6. Hierarchy weights: units, normalization, child-to-parent sum constraints.
7. Duration: working days versus calendar days; integer versus fractional durations.
8. Progress: stored scale for every table; relationship between calculated and reported progress.
9. Calendar assignments: whether Effective_From is interpreted in script timezone or the calendar's IANA timezone.
10. Meeting: attendee names/emails as descriptive text or registered project users; whether time-of-day, duration, and timezone are required.
11. Document Control: correction/resubmission route for rejected revisions; Drive file ownership and recipient-access policy.
12. Repository Access_Classification: descriptive metadata or enforceable visibility boundary.
13. Operational status vocabularies: exact allowed keys and transition rules for Milestones, Deliverables, Permits, Risks, Issues, Procurement, Finance, and Team Workload.
14. Empty/null semantics: distinguish omitted, null, empty string, zero, false, and empty JSON object/array per field.

## 6. Evidence collection sequence

For each table, use this order:
1. Read manifest headers and database accessor/table resolver.
2. Find every server writer and identify normalization/validation.
3. Find every server reader, report aggregation, export, backup/import/template use, and delete/reference guard.
4. Trace UI forms and client payload construction.
5. Inspect request/response schemas and permission module/action.
6. Identify triggers, scheduled jobs, public routes, editor-only functions, and external integrations.
7. Reconcile existing stored-value compatibility and blank/Date object behavior without reading or modifying production data.
8. Write semantic type and relationship contract, unresolved decisions, and field-specific acceptance tests.
9. Cross-check the canonical hierarchy and all approved naming conventions.
10. Mark Ready for TEST contract only after evidence is complete.

## 7. Prioritized completion order

1. **P0 — Identity, authorization, and technical control:** Users, Auth_Credentials, Auth_Sessions, Role_Permissions, Project_Assignments, Audit_Logs, System_Settings, API_Request_Ledger, Change_Set_Journal. Reason: these contracts protect every other module and retries.
2. **P0 — Core hierarchy and schedule:** Projects, Main_WBS, Activities_Schedule, Sub_Activities, Tasks, Schedule_Dependencies, Project_Baselines, Project_Calendars, Project_Calendar_Assignments. Reason: canonical hierarchy and migration keys.
3. **P1 — Governance and documents:** Change_Requests, Change_Approvals, Approvals, Unified_Actions, Meetings, Document_Register. Reason: approvals, audit evidence, and cross-module references.
4. **P1 — Quality and EVM:** Quality tables and all EVM tables. Reason: acceptance evidence, financial integrity, and calculations.
5. **P2 — Operational project controls:** Progress_Updates, Weekly_Reports, Milestones, Deliverables, Permits, Risks, Issues, Repository_Links, Team_Workload, Procurement_Logistics, Financial_Monitoring. Reason: report and financial semantics.
6. **P2 — PMO and client-facing:** PMO_Snapshots, Client_Presentations, Escalations. Reason: portfolio aggregation, bearer-token security, and presentation data minimization.

## 8. Acceptance and completion gates

The dictionary is not complete until:
- All 771 declared headers have one field-level entry or an explicit documented exclusion/alias decision.
- Every primary and foreign key has a table-aware entity mapping.
- Every date, timestamp, numeric, money, percentage, enum, Boolean, JSON, URL, and external ID has a semantic type and blank/null rule.
- Every mutating field has a writer and authorization map; every derived/report field has reader and aggregation map.
- Every legacy field/key has a compatibility alias or a documented retirement plan.
- Every unresolved business decision is recorded and approved by the owner.
- A separate TEST spreadsheet and Apps Script project are verified, backed up, and isolated before any contract implementation.
- No production migration, source deployment, destructive reset/import, or paid service is used without explicit approval; zero-cost remains mandatory.

**Safety:** This document is a read-only planning artifact. It does not authorize application changes, tab/header renaming, data migration, Script Property edits, triggers, deployment, or production access.


## 9. P0 identity and assignment contract additions (document 45)

The following identity semantics must be added to the field-level dictionary before the P0 contract can be marked ready:

| Table / fields | Required canonical meaning | Observed compatibility / risk | Acceptance evidence |
|---|---|---|---|
| `Users.User_ID` | Canonical stable principal identifier; opaque string; unique and nonblank for every authenticated user | Authentication already requires unique User_ID and email match in the inspected paths | Duplicate/missing User_ID rejection; account update and login tests |
| `Users.Email` | Normalized Google identity email where present; unique among registered accounts; password-only non-Administrator users may use blank email subject to account rules | Legacy assignment rows may use email-only identity | Case/whitespace normalization, duplicate email, email change, Google identity binding |
| `Auth_Credentials.User_ID` | One optional password credential per User_ID; FK to Users | Username and User_ID uniqueness are checked in creation/login paths | Duplicate credential rows, inactive credential, reset, lockout and user deletion tests |
| `Auth_Sessions.User_ID`, `Token_Hash`, `Session_ID` | Session belongs to one User_ID; opaque session ID; token hash only, never raw bearer token | Session lookup rejects duplicate token hash/session ID and checks expiry/revocation | Duplicate identity, expiry, revocation, account deactivation and reset tests |
| `Project_Assignments.User_ID`, `User_Email`, `Project_ID` | User_ID is authoritative principal FK; Project_ID references Projects; email is a legacy/display alias, not a second independent principal | Current resolver uses User_ID OR email; PMS-SEC-003 | Matching, blank-ID legacy fallback, mismatched ID/email fail-closed and no cross-account inheritance |
| `Project_Assignments.Assignment_Status`, `Is_Active` | Separate lifecycle key and operational flag; define allowed transition set and blank legacy behavior | Blank status is treated as active for compatibility; unknown statuses fail closed | Active/inactive/legacy/unknown and reactivation-without-auto-restore tests |
| `Role_Permissions.Role_Name`, `Module_Name` | Composite configuration identity; one row per normalized role/module pair | Runtime builder overwrites duplicate pairs by row order; initializer validates duplicates | Duplicate pair rejection and role-ceiling matrix tests |
| `Project_Assignments.Assigned_By`, `Assigned_At`, `Last_Updated` | Original assigner/time must be distinct from later transition actor/time | No Updated_By field or per-assignment transition event was visible; PMS-AUDIT-002 | Actor-attributed add/change/revoke event, rollback and audit export tests |
| `Audit_Logs.Previous_Value`, `Updated_Value`, `Reason_For_Change` | Durable before/after and reason with sensitive-field redaction and bounded size | User-level audit events do not include assignment row snapshots; logout audit policy unresolved | Assignment history reconstruction, redaction, retention and export tests |

These are field-contract requirements, not approved schema changes. Preserve the existing sheet headers and values until TEST mapping and migration decisions are approved.


### Hierarchy ID and relationship contract refinement (document 47)

The canonical dictionary must keep identity and foreign-key meanings table-aware:

- `Main_WBS.Main_WBS_ID` is the current Module primary key; `Main_WBS_ID` in other tables is a Module foreign key.
- `Sub_Activities.Sub_Activity_ID` is the current Task primary key; `Sub_Activity_ID` in `Tasks`, Quality, Quality Acceptance, EVM, and other tables may be a Task foreign key.
- `Tasks.Task_ID` is the current Sub-Task primary key; `Task_ID` in other modules may be a Sub-Task foreign key.
- Sub-Task requires one immediate Task parent, represented by legacy `Parent_Type=SUB_ACTIVITY` and `Parent_ID=Sub_Activity_ID`, plus consistent Module and Activity ancestry.
- Every hierarchy record must have a nonblank Project_ID referencing an existing Project. Every primary ID must be nonblank and unique within its table, including archived rows.
- The pure progress calculator's checks apply to the rows supplied for one Project; the whole-database schema audit must independently inspect all hierarchy rows and report every violation.

These refinements are requirements for the dictionary and diagnostic acceptance tests, not permission to rename current headers or migrate stored IDs.


## 9. P0 identity/security and technical ledger field profile — Document 54

Document 54 advances the first P0 group beyond table-level inventory. It profiles principal identity, credentials, sessions, role permissions, project assignments, audit evidence, system settings, API idempotency, and Change Set transaction journal semantics. It records observed behavior separately from required invariants and unresolved owner policy.

Key contracts carried forward:
- User_ID is authoritative when populated; email fallback is permitted only for a genuinely blank legacy User_ID and a uniquely resolved active user. Conflicts fail closed.
- Password salts/hashes, session token hashes, and bearer tokens are sensitive and must not leak into client payloads, logs, or generic audit values.
- Role/module permission rows require composite uniqueness and remain bounded by the server authorization ceiling.
- Assignment lifecycle status and Is_Active remain distinct; original assignment attribution is not overwritten by later changes.
- API_Request_Ledger retains lock, scoped idempotency, payload fingerprint, persisted reservation/completion checks, and IN_PROGRESS/indeterminate replay blocking.
- Change_Set_Journal retains approval provenance, before-image checks, persisted after-image verification, and independent Administrator reconciliation.

Document 54 is still a partial profile. Exact Change_Set_Journal field mapping, complete settings inventory, exact ledger state-transition census, all readers/writers, and TEST acceptance evidence remain open. No fields are Approved or Ready for TEST contract by that document.


## 10. P0 core hierarchy field contract — Document 55

Document 55 profiles the Project → Module → Activity → Task → Sub-Task identity and ancestry fields, descriptive/assignment fields, schedule/dependency fields, quantities/weights/progress, date-only fields, and separate status vocabularies. It consolidates owner decisions for Sequence, weights, quantities/units, duration, progress method, statuses (including historical Activity Closed), dates, responsible-person identity, Module nesting, and blank/null semantics. These remain decisions, not approved field definitions. The document preserves the current table-aware ID collisions and the requirement to keep legacy adapters until all callers are migrated.


## 11. Exact technical-ledger mapping — Document 56

Document 56 completes the source-backed field/state mapping for API_Request_Ledger (13 ordered fields) and Change_Set_Journal (17 ordered fields). It confirms API ledger states IN_PROGRESS, COMPLETED, RESET_INVALIDATED, INDETERMINATE; 90-day retention; 40,000-character response cap; cleanup batch 20; only expired COMPLETED/RESET_INVALIDATED rows are pruned. Change Set execution states are Prepared, Committed, Rolled_Back, Rollback_Failed; separate Administrator outcomes are CONFIRM_COMMITTED and CONFIRM_ROLLED_BACK.

A static schema-validation asymmetry is now registered as PMS-LEDGER-001 candidate: API ledger requires exact ordered headers; Change Set journal checks required-header presence only. It may be an intentional compatibility choice; generic record mapping, initializer/migration, import/backup/restore and legacy extra-column expectations must be traced before any correction. No live database schema was inspected.


## 12. Latest holistic reconciliation — Document 57

Document 57 resolves the earlier schema-order question: Change Set Journal's presence-based validator is consistent with the additive migration helper, which appends missing columns and preserves legacy physical order. Do not force exact ordered headers for that legacy table without an approved migration. The refined PMS-LEDGER-001 is a confirmed source-level duplicate-header validation gap: generic table reading overwrites duplicate object properties while ID lookup selects the first physical occurrence. No live duplicate or runtime corruption was observed.

Document 57 also maps reset/import treatment: reset snapshots and clears Change Set Journal with operational tables and restores on failure; API Request Ledger is separately preserved with completed responses invalidated. Import excludes API Request Ledger but includes Change Set Journal in the ordinary configured-table import loop. Whether that transaction journal should be imported with associated business and approval records remains unresolved.

### Updated phase status
- Technical ledgers: Documents 54, 56, 57; exact source contracts and migration/read/write behavior documented.
- PMS-LEDGER-001: refined to duplicate physical header validation gap; source-level only, no live corruption reproduced.
- Core hierarchy: Document 55; full source-line writer/reader trace remains next.
- Canonical schema authority: unresolved; manifest still non-authoritative and references absent JSON source.
- Static tests: specification only; runner not implemented and tests not run.
- TEST environment: separate Apps Script project and spreadsheet remain unverified.
- Scope: documentation-only; no source, live spreadsheet, Script Properties, triggers, deployment, or production settings changed.

### Next sequence
1. Continue P0 hierarchy save-path, reader, parent validation, status and progress synchronization tracing.
2. Inventory all hierarchy import/export/backup/restore/archive/delete paths and both HTML templates.
3. Complete canonical schema authority review and missing JSON artifact decision.
4. Decide Change Set Journal import policy after mapping associated record coverage.
5. Implement dependency-free offline tests after source contracts stabilize; verify TEST environment before any runtime mutation.

No user action is required. Keep main and production untouched.


## 13. P0 hierarchy save API and ancestry source trace — Document 58

Document 58 maps the four execution save APIs to their current physical tables and IDs: apiSaveMainWbs → Module / Main_WBS / Main_WBS_ID; apiSaveActivity → Activity / Activities_Schedule / Activity_ID; apiSaveSubActivity → Task / Sub_Activities / Sub_Activity_ID; apiSaveTask → Sub-Task / Tasks / Task_ID. It records immediate-parent checks, denormalized ancestry, archive/reparent restrictions, dependency handling, and save/rollback boundaries. Existing legacy endpoint and field names must remain behind explicit adapters; no global rename is safe.

The trace strengthens existing naming, numeric, status and date findings but opens no new independent defect. Next source work is UI caller tracing in both HTML templates and progress-engine readers/writers.


## 14. UI caller and progress-engine trace — Document 59

Document 59 compares both HTML templates and maps UI calls to the Project WBS/schedule endpoint, Module/Activity save APIs, Task/Sub-Task save APIs, archive API, and execution dependency API. Most compared helper bodies are identical; Presentation.html has one additional onActivityMainWbsChange call during Activity edit mode. The shared child form saves the record first and the dependency separately, and warns on partial success. It sends Sequence as blank and sends Assigned_To_Email but not Assigned_To_User_ID. The pure progress calculator and persistence engine are traced, including five methods, Reported_* preservation, leaf/parent calculations, and the legacy Activity-only fallback.

Open decisions: Assigned_To_User_ID UI behavior, planned-progress input visibility, accepted-quantity UI display at execution leaves, the one template edit-mode difference, and Sequence semantics. These are not classified as defects without owner policy and browser/TEST evidence.


## 15. Project Register and timestamp contract — Document 60

Document 60 maps Project Register UI fields and create/update APIs, confirms Project_Status server allowlist and creator Project_Assignment behavior, and records PMS-DATA-019. The Project creation path writes date-only values into Project.Created_At, Project_Assignments.Assigned_At and Assignment_Date, unlike other assignment writers/migration that use timestamps. Database.gs explicitly treats Assignment_Date as timestamp. The dictionary must classify these fields as timestamp-semantic while preserving the unresolved question of whether Assigned_At and Assignment_Date are distinct concepts.


## 16. Project reader/archive/export trace — Document 61

Document 61 maps Project Register, Portfolio, Overview, WBS/schedule, client-deck summary, portfolio CSV, module report and scoped CSV readers. It records Project archive as an Is_Archived flag plus an Archived Project_Status overlay, with restore status recovered from the prior archive audit or legacy Active fallback. Project_Manager remains descriptive; assignment identity uses Project_Assignments User_ID/email. The Project Register UI shows Edit for archived rows when privileged users include them, and apiUpdateProject does not visibly reject archived records. This is an owner policy decision, not a confirmed defect. Preserve client-deck allowlist and broader permission-gated Project Register/CSV exposure as separate contracts.


## 17. Gantt and Daily Progress Log hierarchy contract — Document 62

Document 62 maps Gantt and Progress Log APIs and both UI callers. Gantt quick-update remains Activity-only. Progress Logs accept Module_ID/Activity_ID scope only, Team Member submissions are own-log only, and applying an approved log to schedule requires a leaf Activity. Active Tasks or direct Sub-Tasks block Activity synchronization. Task/Sub-Task mutation paths require privileged WBS roles, so the current workflow does not provide a direct Team Member progress submission path for child execution records. This is an owner policy decision, not a confirmed defect. Potential designs are recorded in Document 62; do not broaden permissions or alter the Progress Log schema without approval.


## 18. Quality/EVM execution-node contract — Document 63

Document 63 maps Quality Inspection/NCR, Quality Action, Quality Acceptance and EVM Earned Value Evidence to the canonical execution hierarchy. Quality Inspection/NCR remain Activity/Module-scoped; Quality Acceptance supports Activity, Task (legacy Sub_Activity_ID) and Sub-Task (legacy Task_ID) with leaf-only enforcement for Accepted Quantity mode; EVM Evidence supports the same node types and revalidates ancestry at submission and review.

New finding PMS-REL-005: Quality Acceptance validates an optional WBS_ID as a same-Project Module but does not compare it with the target execution node's resolved Module ancestry. EVM later enforces this parity when the acceptance is used as a source, so a stored acceptance can feed progress rollup but fail EVM linking. Source-level only; no live mismatch observed. Existing PMS-REL-004 remains for Inspection/NCR ancestry. Owner decision H-DEC-12 concerns whether Inspection/NCR should support Task/Sub-Task directly.


## 19. Project assignment lifecycle and identity trace — Document 64

Document 64 maps Project_Assignments readers, lifecycle writers, legacy backfill, and audit attribution. It confirms that assignments are treated as lifecycle history: removed assignments are deactivated, user reactivation requires explicit reassignment, and permanent user deletion is blocked while assignment history exists. It expands PMS-SEC-003: Security authentication context, getUserAssignedProjectIds_, syncUserProjectAssignments_, apiUpdateUser and apiDeactivateUser use User_ID OR email matching, while Governance owner resolution treats populated User_ID as authoritative and uses email only when User_ID is blank. Conflicting populated identity fields can therefore be attributed to multiple users in some paths. No live mismatched row was inspected.

Document 64 also reinforces PMS-AUDIT-002: assignment audit events do not reliably preserve every exact Assignment_ID and before/after lifecycle state with stable actor identity. Project_Role vs Assigned_Role semantics remain unresolved; do not merge them.


## 20. Hierarchy archive/delete and database transfer contract — Document 65

Document 65 maps Module/Activity/Task/Sub-Task archive, restore and delete guards; Start Fresh reset; backup and import coverage; and technical ledger preservation/invalidation. It records PMS-DATA-020: apiArchiveProject, apiSetWbsRecordArchived and apiArchiveExecutionRecord rely on JavaScript truthiness for archiveFlag instead of requiring Boolean. UI callers currently pass Boolean values; malformed string "false" would still archive. This is a confirmed source-level validation gap, not a runtime reproduction. Strict Boolean boundary tests are required.

Document 65 confirms Change_Set_Journal is cleared by Start Fresh and imported through ordinary configured-table import, while API_Request_Ledger is separately preserved and completed replay responses invalidated. TEST-only guards for reset/import remain open under PMS-DATA-001/002.


## 21. Canonical schema authority and diagnostic safety — Document 66

Document 66 confirms the referenced canonical JSON manifest is absent and the runtime manifest remains explicitly non-authoritative with storage alignment PENDING. Fresh initialization is blocked as intended. The read-only schema audit also invokes the fresh-initialization validator and is therefore blocked, reinforcing PMS-DB-001. The repository has no JSON files, package.json or offline test runner. Select one canonical source, separate structural diagnostics from fresh-init authorization, and only then implement Node built-in static tests. No source or runtime change.


## Owner decision disposition — Document 67

H-DEC-11 and H-DEC-12 are APPROVED at the business-policy level. The dictionary must now profile child-level progress references and Quality Inspection/NCR execution-node references, including canonical node type/ID, Project and parent ancestry, null/legacy behavior, status, quantity/unit, reporting date, evidence and actor/reviewer fields. The data dictionary must not invent a progress formula; it must reference the Project's configured progress method and approved weight/quantity semantics. Existing Activity-level records and legacy ID aliases remain supported. Exact schema/API and migration remain pending separate design approval. See Document 67.


## 10. First-pass field profile reconciliation — Documents 79–84

The first semantic profile has now been drafted for all 47 manifest tables and 771 declared headers. The profile documents are working drafts, not approved contracts or migration instructions.

| Profile group | Tables | Declared fields | Profile reference |
|---|---:|---:|---|
| Identity/security | 7 | 64 | [79 — Identity and Security Field Dictionary Pass 1](79_IDENTITY_AND_SECURITY_FIELD_DICTIONARY_RECONCILIATION_PASS_1.md) |
| Technical ledgers | 2 | 30 | [54 — P0 Identity, Authorization, Audit, and Technical Ledger Field Contract](54_P0_IDENTITY_SECURITY_AND_TECHNICAL_LEDGER_FIELD_CONTRACT.md); exact ledger details in Documents 56–57 |
| Project and execution hierarchy | 5 | 157 | [80 — Project and Execution Hierarchy Field Dictionary Pass 1](80_PROJECT_AND_EXECUTION_HIERARCHY_FIELD_DICTIONARY_PASS_1.md) |
| Schedule and governance | 8 | 107 | [81 — Schedule, Baseline and Governance Field Dictionary Pass 1](81_SCHEDULE_BASELINE_AND_GOVERNANCE_FIELD_DICTIONARY_PASS_1.md) |
| Quality and EVM | 9 | 163 | [82 — Quality and EVM Field Dictionary Pass 1](82_QUALITY_AND_EVM_FIELD_DICTIONARY_PASS_1.md) |
| Progress, workload, reports, meetings and documents | 5 | 102 | [83 — Progress, Workload, Reporting, Meetings and Document Field Dictionary Pass 1](83_PROGRESS_WORKLOAD_REPORTING_MEETINGS_AND_DOCUMENT_FIELD_DICTIONARY_PASS_1.md) |
| Project Controls, finance, procurement and PMO | 11 | 148 | [84 — Project Controls, Finance, Procurement and PMO Field Dictionary Pass 1](84_PROJECT_CONTROLS_FINANCE_PROCUREMENT_AND_PMO_FIELD_DICTIONARY_PASS_1.md) |
| **Total** | **47** | **771** | **Manifest inventory reconciled** |

### Coverage interpretation
- All declared manifest headers are accounted for in a first-pass semantic profile or referenced technical-ledger profile.
- The field profiles use candidate types, required invariants and explicit unresolved labels where source/business evidence is incomplete.
- This does **not** mean all fields are complete: writers/readers, UI callers, report/export/import paths, field sensitivity, retention, null/default rules and tests still require reconciliation.
- No field is marked Approved or Ready for TEST contract by Documents 79–84.
- The runtime manifest remains non-authoritative for fresh initialization; storage alignment remains PENDING.
- Document 72 supersedes the older unresolved P0-D-03 wording in Document 54. H-DEC-11/H-DEC-12 are approved per Document 67; historical snapshots are not rewritten.

### Next WP-01 activity
Build the table-by-table writer/reader/caller matrix across Database.gs, Code.gs, Governance.gs, EVM.gs, Security.gs, ChangeSet.gs, both HTML templates, triggers, reports, exports, imports and setup/maintenance functions. Resolve or explicitly defer every field's source of truth, API/UI representation, validation, sensitivity, relationship, compatibility adapter and acceptance test. Only after this matrix and unresolved decisions are complete should the canonical JSON source be drafted for review.


## 11. First-pass writer/reader/caller matrix reconciliation — Documents 86–91

A first-pass caller matrix is now documented across all 47 manifest tables and their principal source/UI/API paths:

| Matrix domain | Tables covered | Matrix document |
|---|---:|---|
| Identity/security | 7 | [86 — Identity and Security Caller Matrix](86_IDENTITY_SECURITY_WRITER_READER_AND_AUTHORIZATION_CALLER_MATRIX.md) |
| Project and five-level hierarchy | 5 | [87 — Project and Execution Hierarchy Caller Matrix](87_PROJECT_AND_EXECUTION_HIERARCHY_CALLER_MATRIX_PASS_1.md) |
| Schedule and governance | 8 | [88 — Schedule/Governance/Change Set Caller Matrix](88_SCHEDULE_GOVERNANCE_AND_CHANGE_SET_CALLER_MATRIX_PASS_1.md) |
| Progress, Quality and EVM | 10 | [89 — Quality/Progress/EVM Caller Matrix](89_QUALITY_PROGRESS_AND_EVM_CALLER_MATRIX_PASS_1.md) |
| Project Controls, reports, finance and PMO | 14 | [90 — Project Controls/Reporting/PMO Caller Matrix](90_PROJECT_CONTROLS_REPORTING_AND_PMO_CALLER_MATRIX_PASS_1.md) |
| Workload and technical ledgers | 3 | [91 — Workload/Idempotency/System Configuration Caller Matrix](91_WORKLOAD_IDEMPOTENCY_AND_SYSTEM_CONFIGURATION_CALLER_MATRIX.md) |
| **Total** | **47** | **First-pass matrix coverage** |

### Coverage limits
- These are principal caller maps, not a completed per-field, line-by-line call graph.
- Indirect HTML/template, trigger, menu, editor, import/export/backup/restore, formula, integration and report consumers still require exhaustive mapping.
- Every field still needs an exact source of truth, writer/reader, API/UI contract, permissions, validation, sensitivity/retention, compatibility mapping and test identifier.
- No field is Approved or Ready for TEST contract solely because a caller appears in these documents.
- Both HTML templates have overlapping but non-identical call paths; parity must be proven, not assumed.
- Live spreadsheet schema/data, Script Properties, triggers and deployed runtime remain NOT VERIFIED.

### WP-01 next step
Complete the exhaustive field-level dependency map and test matrix. Reconcile all writer/reader locations, indirect callers and API request/response schemas; then define strict semantic validation, legacy adapters and offline tests. Only after that review should the JSON source schema be drafted for approval. The generated runtime projection must remain a build artifact.
