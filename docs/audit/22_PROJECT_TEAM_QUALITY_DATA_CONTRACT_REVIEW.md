# Project Identity, Team Assignment, Weekly Reporting, and Quality Data Contracts

**Status:** Static source review; TEST/runtime verification pending  
**Branch:** `audit/repository-review`  
**Scope:** Projects, Users, Project Assignments, Team Workload, Weekly Reports, Quality Inspections, NCRs, Quality Actions, and Quality Acceptance.

## 1. Project and user identity

The project register uses `Project_ID` as its primary identity. The user register uses `User_ID`; email is a login/contact identity and is normalized case-insensitively in several identity-resolution paths. The authentication tables separately store credential and session identities; those IDs must not be conflated with User_ID or Project_ID.

The project assignment table is the relationship between a user and a project. Governance helper `assertGovernanceProjectUser_()` resolves exactly one active user by email, requires a nonblank User_ID, and then requires exactly one active assignment for that User_ID + Project_ID. A legacy fallback can match User_Email only when the assignment row has no User_ID. Duplicate active users or assignments are rejected.

**Canonical model:** User and Project are independent entities; project membership is a many-to-many relationship represented by Project_Assignments. Do not treat an email address, display name, or role name as a primary key. Keep User_ID as the stable identity and preserve the email alias for authentication/contact purposes.

## 2. Team Workload has a distinct project-link field

The Team_Workload table uses `Assignment_ID` as its row ID and `Assigned_Project_ID` as the project link (rather than `Project_ID`). It also has optional `Employee_ID`, employee display/name fields, `Main_WBS_ID`, date range, allocation percentage, and assignment status.

The save path writes `Assigned_Project_ID`, validates an optional Module reference against the requested project and rejects archived Modules. The read path scopes workload rows using `Assigned_Project_ID` and aggregates utilization across projects visible to the current user. The shared project-ownership helper explicitly accepts either `Project_ID` or `Assigned_Project_ID`.

**Migration requirement:** retain the semantic distinction between a workload assignment's project and the employee's identity. The future canonical interface may expose `Project_ID` consistently, but the physical legacy field `Assigned_Project_ID` must be mapped explicitly and migrated only after every reader, writer, export, import, and ownership check is covered.

## 3. Weekly Reports are project records with optional Module scope

Weekly_Reports uses `Report_ID` as the primary ID and `Project_ID` as its owning project. `Main_WBS_ID` is an optional Module reference. The save function validates the project, rejects archived projects, and when a Module is supplied checks that it belongs to the same project and is not archived.

The report contains two overlapping groups of narrative/reporting fields (for example, Ongoing_Activities/Accomplishments/Pending_Activities and Activities_Completed/Key_Accomplishments/Planned_Activities), along with planned/actual progress percentages, reporting period fields, and submission metadata. These fields should not be deduplicated simply because their names sound similar: UI, export, and historical data usage must be traced first.

Progress percentages are parsed to the 0–100 range in the save path. Reporting_Week and Reporting_Period are both available, but at least one is required. The canonical dictionary must specify whether each is a week label, date, or period descriptor; do not infer date semantics from the field name alone.

## 4. Quality records have different relationship shapes

| Table | Primary ID | Parent/source relationships | Evidence |
|---|---|---|---|
| Quality_Inspections | Inspection_ID | Project_ID; optional Activity_ID and WBS_ID (legacy Module reference) | Evidence_Document_IDs_JSON |
| Quality_NCR | NCR_ID | Project_ID; optional Inspection_ID, Activity_ID, WBS_ID | Closure_Evidence_JSON |
| Quality_Actions | Quality_Action_ID | Project_ID; required NCR_ID; Owner_User_ID + Owner_Email | Evidence_Document_IDs_JSON |
| Quality_Acceptance | Acceptance_ID | Project_ID; Activity_ID / Sub_Activity_ID / Task_ID legacy execution references; Execution_Node_Type + Execution_Node_ID; WBS_ID | Evidence_Document_IDs_JSON |

Quality Action ownership is resolved from an active project user. The supplied Owner_User_ID, when present, must match the resolved user. A Quality Action requires a same-project NCR parent. Status transitions are controlled separately from the other quality workflows.

Quality Acceptance is not a generic free-form reference. It requires exactly one execution target among Activity_ID, Sub_Activity_ID (legacy Task), or Task_ID (legacy Sub-Task), checks project ownership and ancestry, rejects archived nodes, and handles quantity-based progress separately. The legacy ID meanings must be interpreted by table and hierarchy context, not by the English words in their names.

Quality Inspection and NCR creation each validate an optional Activity reference and optional WBS/Module reference against the same project. The inspected save paths perform these checks independently; they do not visibly compare the selected Activity's Module ancestry with the separately supplied WBS_ID.

## 5. PMS-REL-004 — Quality Inspection/NCR Activity and Module references are not cross-checked for ancestry consistency

- **Severity:** Medium (data-integrity risk; not a confirmed incident).
- **Evidence:** `apiSaveQualityInspection()` and `apiCreateQualityNcr()` call `assertGovernanceActiveExecutionReference_()` for Activity_ID and `assertGovernanceWbsReference_()` for WBS_ID independently. The helper validates the Activity's Module ancestry but returns the Activity without comparing its `Main_WBS_ID` to the separately supplied WBS_ID. NCR can also inherit the two references independently of its optional Inspection_ID.
- **Potential impact:** A Quality Inspection or NCR could carry an Activity_ID from one Module and WBS_ID from another Module within the same Project, creating inconsistent filtering, reporting, or traceability.
- **Recommendation:** Before save, resolve the Activity's actual Module and require any supplied WBS_ID to match it. For NCRs linked to an Inspection, define whether Activity_ID/WBS_ID must be inherited from and match the Inspection; enforce that rule consistently.
- **Verification:** In TEST, create two Modules in one Project, an Activity under each, then attempt to save an Inspection/NCR with Activity from Module A and WBS_ID from Module B. The request should be rejected. Also test valid matching pairs and records with only one optional reference.
- **Status:** Static source finding; runtime verification pending.

## 6. Canonical field mapping rules

- `Project_ID`: opaque string FK to Projects.Project_ID.
- `User_ID`: opaque string FK to Users.User_ID.
- `Assignment_ID`: opaque string PK for a workload assignment; not the project-membership assignment ID.
- `Assigned_Project_ID`: legacy workload FK to Projects.Project_ID; canonical adapter alias may be Project_ID.
- `Employee_ID`: employee/business identity; do not assume it equals User_ID without a verified mapping.
- `Owner_User_ID`: FK to Users.User_ID; `Owner_Email` is a verified contact/login alias.
- `Main_WBS_ID` and `WBS_ID`: legacy Module references in the reviewed Quality and reporting contexts; map to canonical Module_ID only within the specific table contract.
- `Activity_ID`: Activity FK.
- `Sub_Activity_ID`: legacy Task FK in execution/Quality Acceptance contexts.
- `Task_ID`: legacy Sub-Task FK in execution/Quality Acceptance contexts.
- `Workload_Allocation_Pct`, `Overall_Planned_Progress`, `Overall_Actual_Progress`: percentages (0–100); numeric semantic type, not arbitrary numbers.
- `Assignment_Start_Date`, `Assignment_End_Date`, `Due_Date`, `Inspection_Date`, and reporting date fields: define as date-only or period-label explicitly; timestamps such as Created_At/Updated_At remain timestamps.
- Evidence JSON fields: JSON arrays of Document_Record_ID references; validate same-project approved documents according to each workflow's rule.

## 7. TEST verification plan

1. Confirm duplicate active user emails and duplicate active project assignments are rejected by governance identity resolution.
2. Confirm inactive users or inactive project assignments cannot own/receive governed work.
3. Confirm a Quality Action's Owner_User_ID and Owner_Email resolve to the same active project user.
4. Confirm workload rows use Assigned_Project_ID consistently in save, read, roll-up, export, and ownership validation.
5. Confirm optional workload Module links must belong to the assigned project and be active.
6. Confirm Weekly Report Module links must belong to the report project; test archived Module and archived Project rejection.
7. Confirm valid Quality Inspection/NCR Activity+Module combinations are accepted and mismatched ancestry is rejected.
8. Confirm NCR Inspection references belong to the same project and that the chosen inheritance rule is enforced.
9. Confirm Quality Acceptance can reference exactly one execution node at each supported level and rejects mismatched ancestry.
10. Confirm quality evidence JSON preserves Document_Record_ID references and rejects invalid or unapproved evidence as required by each workflow.

No application source code, spreadsheet data, production settings, or deployments were changed during this review.
