# PMS-VRY Database Schema and Contract Inventory (Read-Only Audit)

**Status:** Preliminary source inventory; not an approved migration specification.  
**Reviewed branch:** `audit/repository-review`  
**Reviewed source files:** `DatabaseSchemaManifest.gs`, `Database.gs`, `Security.gs`, `DatabaseSchemaAudit.gs`, `ExecutionHierarchyProgress.gs`.

## 1. Scope and limitations

This document records the repository's declared table/header contract and compares it with the runtime database table-name configuration. It does not inspect a live Google Sheet, Script Properties, deployed Apps Script, or runtime records. A header declaration is not proof that every deployment has that exact physical schema.

The manifest is a source-level schema inventory. It does not yet provide a complete field-by-field contract for semantic data type, required/optional status, null/blank behavior, default, allowed enum values, precision, units, validation, or foreign-key constraints.

## 2. Table inventory

The manifest declares 47 tables. `Database.gs` declares 44 entries in `DB_CONFIG.TABS`.

| Table key | Declared sheet | Header count | First-column ID candidate |
|---|---|---:|---|
| `USERS` | `Users` | 11 | `User_ID` |
| `AUTH_CREDENTIALS` | `Auth_Credentials` | 10 | `Credential_ID` |
| `AUTH_SESSIONS` | `Auth_Sessions` | 9 | `Session_ID` |
| `ROLE_PERMISSIONS` | `Role_Permissions` | 10 | `Permission_ID` |
| `PROJECT_ASSIGNMENTS` | `Project_Assignments` | 12 | `Assignment_ID` |
| `AUDIT_LOGS` | `Audit_Logs` | 10 | `Audit_ID` |
| `SYSTEM_SETTINGS` | `System_Settings` | 2 | `Setting_Key` |
| `PROJECTS` | `Projects` | 27 | `Project_ID` |
| `MAIN_WBS` | `Main_WBS` | 31 | `Main_WBS_ID` |
| `ACTIVITIES` | `Activities_Schedule` | 35 | `Activity_ID` |
| `SUB_ACTIVITIES` | `Sub_Activities` | 30 | `Sub_Activity_ID` |
| `TASKS` | `Tasks` | 34 | `Task_ID` |
| `DEPENDENCIES` | `Schedule_Dependencies` | 12 | `Dependency_ID` |
| `BASELINES` | `Project_Baselines` | 8 | `Baseline_ID` |
| `PROJECT_CALENDARS` | `Project_Calendars` | 8 | `Calendar_Version_ID` |
| `PROJECT_CALENDAR_ASSIGNMENTS` | `Project_Calendar_Assignments` | 11 | `Calendar_Assignment_ID` |
| `CHANGE_REQUESTS` | `Change_Requests` | 19 | `Change_Request_ID` |
| `CHANGE_APPROVALS` | `Change_Approvals` | 15 | `Change_Approval_ID` |
| `UNIFIED_ACTIONS` | `Unified_Actions` | 20 | `Action_ID` |
| `MEETINGS` | `Meetings` | 20 | `Meeting_ID` |
| `DOCUMENT_REGISTER` | `Document_Register` | 26 | `Document_Record_ID` |
| `QUALITY_INSPECTIONS` | `Quality_Inspections` | 14 | `Inspection_ID` |
| `QUALITY_NCR` | `Quality_NCR` | 16 | `NCR_ID` |
| `QUALITY_ACTIONS` | `Quality_Actions` | 13 | `Quality_Action_ID` |
| `QUALITY_ACCEPTANCE` | `Quality_Acceptance` | 15 | `Acceptance_ID` |
| `EVM_COST_BASELINES` | `EVM_Cost_Baselines` | 16 | `Cost_Baseline_ID` |
| `EVM_EARNED_VALUE_EVIDENCE` | `EVM_Earned_Value_Evidence` | 21 | `EV_Evidence_ID` |
| `EVM_ACTUAL_COSTS` | `EVM_Actual_Costs` | 18 | `Actual_Cost_ID` |
| `EVM_PERIOD_SNAPSHOTS` | `EVM_Period_Snapshots` | 28 | `EVM_Period_ID` |
| `EVM_PERIOD_CONTROLS` | `EVM_Period_Controls` | 22 | `EVM_Control_ID` |
| `CHANGE_SET_JOURNAL` | `Change_Set_Journal` | 17 | `Change_Set_ID` |
| `API_REQUEST_LEDGER` | `API_Request_Ledger` | 13 | `Request_ID` |
| `PROGRESS_UPDATES` | `Progress_Updates` | 12 | `Log_ID` |
| `MILESTONES` | `Milestones` | 11 | `Milestone_ID` |
| `DELIVERABLES` | `Deliverables` | 13 | `Deliverable_ID` |
| `PERMITS` | `Permits` | 16 | `Permit_ID` |
| `RISKS` | `Risks` | 20 | `Risk_ID` |
| `ISSUES` | `Issues` | 14 | `Issue_ID` |
| `REPOSITORY` | `Repository_Links` | 10 | `Repository_ID` |
| `WEEKLY_REPORTS` | `Weekly_Reports` | 25 | `Report_ID` |
| `TEAM_WORKLOAD` | `Team_Workload` | 19 | `Assignment_ID` |
| `APPROVALS` | `Approvals` | 14 | `Approval_ID` |
| `PROCUREMENT` | `Procurement_Logistics` | 12 | `Procurement_ID` |
| `FINANCIAL` | `Financial_Monitoring` | 15 | `Financial_ID` |
| `PMO_SNAPSHOTS` | `PMO_Snapshots` | 13 | `Snapshot_ID` |
| `CLIENT_PRESENTATIONS` | `Client_Presentations` | 13 | `Deck_ID` |
| `ESCALATIONS` | `Escalations` | 11 | `Escalation_ID` |

The first-column field is shown only as an ID candidate based on its name and position; this inventory does not independently prove uniqueness or primary-key enforcement.

## 3. Manifest versus runtime configuration

Three manifest tables do not have matching `DB_CONFIG.TABS` entries: `PMO_Snapshots`, `Client_Presentations`, and `Escalations`. Follow-up tracing found that these are intentionally handled by dedicated phase-specific code paths in `Code.gs`, with literal fallback sheet names, dedicated headers, lazy sheet-creation/read helpers, and explicit inclusion in the blank-template builder. They are therefore not currently proven to be orphaned or unreachable.

This remains a registry design distinction: 44 tables use the central `DB_CONFIG.TABS` registry, while these 3 use dedicated phase-specific resolvers. Keep this as an explicit exception in the canonical schema contract, or consolidate the registry only after proving behavior parity. Do not add them blindly or classify them as unused.

No DB_CONFIG key was absent from the manifest in the inspected comparison.

## 4. Execution hierarchy storage mapping

The declared business hierarchy is:

**Project → Module → Activity → Task → Sub-Task**

The manifest explicitly records storage alignment as `PENDING`.

| Business entity | Intended canonical table / ID | Current internal table / ID |
|---|---|---|
| Project | `Projects / Project_ID` | `Projects / Project_ID` |
| Module | `Modules / Module_ID` | `Main_WBS / Main_WBS_ID` |
| Activity | `Activities / Activity_ID` | `Activities_Schedule / Activity_ID` |
| Task | `Tasks / Task_ID` | `Sub_Activities / Sub_Activity_ID` |
| Sub-Task | `Sub_Tasks / Sub_Task_ID` | `Tasks / Task_ID` |

The canonical names above are the intended model, not a completed or approved database migration. Preserve existing IDs and relationships during any future migration. Do not perform global text replacements: the current `Task_ID` identifies a Sub-Task in the execution table, while `Sub_Activity_ID` identifies a Task.

## 5. Existing API validation coverage

`Security.gs` defines API argument schemas and object-field schemas. The inspected object schemas cover selected write payloads (including hierarchy, EVM, quality acceptance, governance, and operational records), but do not constitute a complete schema for every manifest field or every table.

Examples of declared primitive types include `string`, `number`, `integer`, `boolean`, `array`, and `object`. Several hierarchy fields are declared only as broad strings or numbers. For example, hierarchy `Status` is accepted as a string with empty values allowed; the schema does not enumerate allowed states there. Date fields are generally represented as strings without a common date-only/timestamp format declaration at this layer.

The repository may enforce additional rules in deeper business functions. This inventory therefore identifies missing centralized contract detail, not a claim that all values currently pass validation.

## 6. Canonical data dictionary requirements

For each field, the future approved dictionary should record:

1. Canonical field key and user-facing label (kept separate).
2. Owning table/entity and business definition.
3. Semantic type: opaque ID, text, enum, integer count, decimal quantity, money, percentage, date-only, timestamp, boolean, JSON object/array, URL, email, or other explicit type.
4. Required/optional; nullable; blank-string policy; default.
5. Format, range, precision, scale, unit, currency, timezone, and date semantics where applicable.
6. Allowed enum keys and display labels, plus the owning workflow/state machine.
7. Primary-key and foreign-key relationships, including project ownership and hierarchy ancestry.
8. Read/write ownership, API payload/response names, report/export aliases, and UI label.
9. Legacy aliases and explicit migration mapping.
10. Validation rules and automated acceptance tests.

Use opaque string IDs for entity references. Do not parse IDs as numbers or regenerate them during migration. Keep date-only values distinct from timestamps. Define decimal precision and units for quantities, percentages, money, and durations. Treat each workflow's status as its own controlled vocabulary; do not merge unrelated state machines into one global enum.

## 7. Relationship contract to complete

The hierarchy contract should explicitly define and test:
- Module → Project.
- Activity → Module and Project.
- Task → Activity, Module, and Project.
- Sub-Task → exactly one immediate Task parent, plus consistent Activity/Module/Project ancestry.
- Schedule dependencies → predecessor/successor node identity, node type, same-project scope, dependency type, and cycle/lag rules.
- Cross-module records → owning Project plus optional execution-node reference, with explicit rules for archived/missing nodes.

Every referenced ID must resolve to the correct entity type and the same Project. Duplicate and blank IDs must be reported. A foreign key must not silently resolve to a different hierarchy level just because the string happens to match.

## 8. Recommended next audit steps (still read-only)

1. Trace every manifest table to all read/write call sites, including literal sheet-name access and setup/repair routines.
2. Build a field-level dictionary from actual write payloads, calculations, API validators, UI forms, reports, and exports.
3. Inventory all enum values and transitions by workflow; distinguish stored keys from display labels.
4. Inventory IDs and relationships across Quality, EVM, schedule, workload, risks, issues, procurement, finance, and governance.
5. Define compatibility aliases and a reversible migration plan only after TEST environment and backup/restore capability are independently verified.

## 9. Safety boundary

No source application code, live spreadsheet, Script Properties, deployment, trigger, or production data was changed or accessed as part of this static inventory. No table was renamed, created, deleted, or migrated.


### Progress_Updates follow-up

Document [40 — Daily Progress Log Data and Approval Contract Review](40_DAILY_PROGRESS_LOG_DATA_AND_APPROVAL_REVIEW.md) traces the Progress Log write/review path. It confirms project and hierarchy ownership, immutable Module/Activity scope, submitter restrictions, reviewer-controlled schedule synchronization, audit/read-back/rollback controls, and identifies PMS-DATA-013 for missing strict server-side date-only validation. Quantity unit inheritance remains unresolved.


### Repository, PMO snapshot, escalation, and client presentation follow-up

Document [41 — Repository Links, PMO Snapshots, Escalations, and Client Presentation Review](41_REPOSITORY_PMO_SNAPSHOT_ESCALATION_PRESENTATION_REVIEW.md) records field semantics and caller/permission traces. It confirms the known PMO portfolio snapshot visibility and escalation enum findings, adds PMS-SEC-002 for share-token exposure from a view-level options endpoint, and identifies owner decisions for Repository Access_Classification semantics and snapshot currency basis. No runtime or live-data verification was performed.


## Weekly Reports, Meetings, Project Approvals, and Document Control follow-up

Document [42 — Weekly Reports, Meetings, Project Approvals, and Document Control Review](42_WEEKLY_REPORTS_MEETINGS_APPROVALS_DOCUMENT_CONTROL_REVIEW.md) records the Weekly Reports period/attribution finding PMS-WKR-001, the Meeting date-only and attendee/JSON contracts, the separate general Project Approval and Change Approval Stage identities, and the Document Control rejection dead-end already tracked as PMS-DOC-002. It also records the need to verify external Drive permissions separately from stored Drive_File_ID values. No runtime or live-data verification was performed.
