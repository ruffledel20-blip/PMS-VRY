# 60 — Project Register UI, Save API, and Creation Timestamp Contract

**Branch:** `audit/repository-review`  
**Source files:** `index.html`, `Presentation.html`, `Code.gs`, `Database.gs`, `DatabaseSchemaManifest.gs`  
**Related documents:** 13, 16, 30, 36, 43, 51, 55, 59  
**Review type:** Read-only source trace  
**Status:** Static contract profile; no source or live project data changed.

## 1. Executive result

Both HTML templates contain the Project Register form and submit through the same server endpoints:
- Create: `apiCreateProject(payload)`
- Update: `apiUpdateProject(editingId, payload, reason)`
- Archive/restore: `apiArchiveProject(projectId, archiveFlag, reason)`

The UI forms expose the same Project business fields. Presentation.html adds a compatibility check in `startEditProject` to parse a JSON string if a serialized project record is passed; index.html expects an object. This difference should be preserved or reconciled only after confirming all callers.

A new source-level data contract issue is confirmed: `apiCreateProject` uses a date-only `nowDate` for Project.Created_At, Project_Assignments.Assigned_At, and Project_Assignments.Assignment_Date, while it uses a timestamp for Updated_At. Other assignment writers and legacy migration use `getNowTimestamp_()` for Assigned_At and Assignment_Date. Database.gs also explicitly classifies Assignment_Date as a timestamp when formatting Date values. This creates inconsistent creation-time precision and is registered as PMS-DATA-019.

## 2. Project Register UI fields

The form in both templates includes:
- Project_ID (optional; auto-generated if blank)
- Project_Name (required in HTML and server)
- Client (required in HTML; server stores trimmed text)
- Project_Category
- Project_Manager
- Project_Team
- Project_Location
- Currency (UI default USD)
- Contract_Value
- Approved_Budget
- Contract_Start_Date
- Contract_Completion_Date
- Actual_Start_Date
- Forecast_Completion_Date
- Actual_Completion_Date
- Progress_Method (five visible methods)
- Overall_Planned_Progress
- Overall_Actual_Progress
- Project_Status
- Project_Health
- Priority
- Project_Description
- Remarks

The UI uses number inputs with step 0.01 for Contract_Value and Approved_Budget, date inputs for project dates, and a text input for Currency. Client-side input types do not replace server validation.

## 3. Create path — apiCreateProject

Observed:
- ScriptLock is acquired.
- Requires Projects:create permission.
- Project_Name is required.
- Optional supplied Project_ID is checked for existing record; otherwise generated ID uses PRJ prefix.
- Money fields use nonnegative numeric validation.
- Project_Status uses explicit allowlist: Planning, Active, On Hold, Delayed, Completed.
- Progress_Method is trimmed/defaulted but not checked against the five-method registry at this endpoint.
- Currency is trimmed/defaulted to USD; no ISO 4217 membership validation.
- WBS_Hierarchy_Depth is Number-coerced and clamped to 1–3 with default 2; Project UI does not expose it.
- Project dates are trimmed strings; strict real YYYY-MM-DD validation is not applied in this endpoint.
- Project_Manager is a descriptive text field defaulting to creator email; it is not the authorization assignment.
- Creator is separately assigned in Project_Assignments using User_ID and email, role values, active status and audit attribution.
- Project, creator assignment and audit write are inside a compensation boundary; failure attempts to remove created assignment/project and newly appended audit evidence.

### 3.1 Creation timestamp inconsistency — PMS-DATA-019

`apiCreateProject` creates:
- `nowDate`: script-timezone `yyyy-MM-dd`
- `nowTs`: `getNowTimestamp_()`

It writes:
- `Projects.Created_At = nowDate` (date-only string)
- `Projects.Updated_At = nowTs` (timestamp)
- `Project_Assignments.Assigned_At = nowDate` (date-only string)
- `Project_Assignments.Assignment_Date = nowDate` (date-only string)
- `Project_Assignments.Last_Updated = nowTs` (timestamp)

By comparison:
- Project assignment synchronization in Code.gs uses one `assignmentUpdateTimestamp` for Assigned_At and Assignment_Date.
- New user assignment writers use timestamp values for Assigned_At and Assignment_Date.
- Legacy assignment migration uses getNowTimestamp_() for both.
- Database.gs `formatDatabaseCellValue_` classifies headers ending `_At` as timestamps and explicitly classifies `Assignment_Date` as a timestamp too.

**Finding:** PMS-DATA-019 — Project creation writes date-only values into fields treated elsewhere as timestamps. This loses time-of-day precision and makes creator assignment timestamps inconsistent with other assignment paths.

**Classification:** Confirmed source-level type inconsistency; no live data inspected and no runtime behavior reproduced.

**Do not auto-correct existing rows:** A future migration must preserve the historical date where exact time is unavailable; do not invent midnight or a timestamp from an unrelated field. New writes should use the approved timestamp contract only after TEST and explicit approval.

## 4. Update path — apiUpdateProject

Observed:
- Requires Projects:edit permission and a Project_ID.
- Allows only an explicit field list; Project_ID and WBS_Hierarchy_Depth are not writable through this endpoint.
- Project_Status is normalized through the same allowlist.
- Contract_Value and Approved_Budget use nonnegative numeric validation.
- Overall_Planned_Progress and Overall_Actual_Progress use 0–100 validation.
- Updates Updated_At with getNowTimestamp_().
- Other text, date, Currency, Progress_Method, Project_Health and Priority values are copied from allowed fields without equivalent field-specific enum/date validation in this endpoint.
- Uses saveRecordAndAuditUnderLock_ and re-reads the updated Project.

No new Project_Status finding is opened; the server allowlist is confirmed. Existing PMS-DATA-016/018 and related UI/server parity findings are strengthened.

## 5. UI parity and compatibility

- Project form fields and submit payload are aligned between index.html and Presentation.html in the reviewed sections.
- Both create/update through the same endpoints with idempotency keys.
- Both use the same success/error behavior: re-enable button, reset form, refresh portfolio.
- Presentation.html `startEditProject` accepts either object or JSON string; index.html accepts object only.
- The form includes Project_Manager as free text. Do not treat it as a user identity key or replace it with User_ID without tracing every report and workflow consumer.
- UI exposes five Progress_Method labels, but server create/update does not enforce the same method allowlist; recalculation later rejects unsupported methods.

## 6. Owner decisions and open contracts

1. Confirm Project.Created_At must be a timestamp, consistent with its field suffix and other timestamp readers.
2. Confirm Project_Assignments.Assigned_At and Assignment_Date are both timestamps, as current formatDatabaseCellValue_ and most writers imply; determine whether they are distinct concepts or legacy duplicates.
3. Confirm Project_Manager remains a display/assignment label or should become a separate User_ID FK plus display snapshot.
4. Confirm Progress_Method method-switch behavior and whether all five UI values are the complete supported registry.
5. Define Currency code allowlist, money precision/rounding, and date-only parsing.
6. Decide whether Presentation.html JSON-string compatibility is still required and identify callers before removing it.

No long questionnaire is needed now; continue source evidence gathering before asking for decisions.

## 7. Offline test requirements

1. Assert Project create and update endpoint mappings and allowed field list.
2. Assert Project_Status allowlist matches UI.
3. Assert Progress_Method UI and backend registries match exactly.
4. Assert money fields reject malformed, negative, Boolean, and whitespace coercion after approved semantics are defined.
5. Assert date-only fields are not conflated with Created_At/Updated_At timestamps.
6. Assert Project create uses timestamp values for Created_At, Assigned_At and Assignment_Date after PMS-DATA-019 is approved for correction.
7. Assert creator Project_Assignment User_ID/email attribution and Project ownership remain intact.
8. Assert create rollback removes only the attempted Project/Assignment/audit rows.
9. Assert Presentation startEditProject compatibility behavior is covered.
10. No tests contact Apps Script or live Sheets.

## 8. Next work

1. Trace Project-level readers: portfolio, Project Register, reports, exports, archive/restore and cross-module references.
2. Trace assignment writers/readers and audit before/after identity fields to resolve Assignment_Date/Assigned_At semantics.
3. Continue hierarchy Gantt quick-update, Progress Log, Quality and EVM readers.
4. Reconcile the missing canonical JSON manifest and schema authority.
5. Implement offline static tests only after contracts stabilize; no TEST mutation until the separate TEST environment is verified and explicitly approved.

No user action is required. No application source, spreadsheet, Script Properties, triggers, deployments or production settings changed.
