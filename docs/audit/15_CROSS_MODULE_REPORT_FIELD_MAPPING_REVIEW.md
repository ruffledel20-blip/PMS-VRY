# PMS-VRY Cross-Module Reporting and Schedule-Risk Field Mapping Review

**Status:** Confirmed static field-name mismatch; runtime impact not reproduced against a live TEST spreadsheet.  
**Reviewed branch:** `audit/repository-review`  
**Source files:** `Code.gs` (functions `apiGetScheduleRiskData()` and `apiGetCrossModuleWorkData()`), `DatabaseSchemaManifest.gs`.

## 1. Summary

Two central cross-module reporting endpoints use field names that do not match the manifest's declared headers for Milestones, Deliverables, and Permits:

- `apiGetScheduleRiskData()` builds schedule/deadline risk items.
- `apiGetCrossModuleWorkData()` builds the cross-module work dashboard.

The functions look up generic field names such as `Status`, `Due_Date`, `Target_Date`, `Owner`, and `Completion_Pct`. The manifest declares entity-specific fields such as `Milestone_Status`, `Forecast_Date`, `Responsible_Person`, `General_Status`, `Internal_Submission_Date`, `Expected_Approval_Date`, `Permit_Status`, and `Expiration_Date`.

This is a confirmed static contract mismatch. It is likely to cause missing dates, missing owner/progress/status details, and records being classified as data-unavailable or defaulting to `In Progress`. The exact user-visible effect depends on deployed spreadsheet headers and records and must be reproduced in TEST.

## 2. Field mapping comparison

| Entity | Function expects | Manifest declares | Static assessment |
|---|---|---|---|
| Milestone title | `Milestone_Name` | `Milestone_Name` | Match |
| Milestone start | `Baseline_Date`, `Start_Date` | `Baseline_Date` | First field matches |
| Milestone due/risk date | `Target_Date`, `Due_Date`, `Planned_Date`, `Milestone_Date` | `Forecast_Date`, `Actual_Date` (plus `Baseline_Date`) | No expected end-date field matches the forecast/actual fields |
| Milestone owner | `Owner`, `Lead`, `Assigned_To` | `Responsible_Person` | Mismatch |
| Milestone progress | `Completion_Pct`, `Progress_Pct` | No progress percentage field declared | No matching field |
| Milestone status | `Status` | `Milestone_Status` | Mismatch |
| Deliverable title | `Deliverable_Name` | `Deliverable_Description` | Mismatch; generic fallback may show a generic title |
| Deliverable date | `Due_Date`, `Target_Date`, `Submission_Date`, `End_Date` | `Internal_Submission_Date`, `Client_Submission_Date`, `Actual_Submission_Date` | No expected field matches |
| Deliverable owner | `Owner`, `Assignee`, `Lead` | `Responsible_Person` | Mismatch |
| Deliverable progress | `Completion_Pct`, `Progress_Pct` | No progress percentage field declared | No matching field |
| Deliverable status | `Status` / fallback `Approval_Status` | `Approval_Status`, `General_Status` | Partial match through fallback only; general lifecycle status omitted |
| Permit title | `Permit_Name` | `Permit_Name` | Match |
| Permit date | `Target_Date`, `Expiry_Date`, `Due_Date`, `Application_Deadline` | `Submission_Date`, `Expected_Approval_Date`, `Actual_Approval_Date`, `Validity_Start_Date`, `Expiration_Date` | No expected field matches |
| Permit owner | `Owner`, `Lead`, `Assigned_To` | `Responsible_Person` | Mismatch |
| Permit progress | `Completion_Pct` | No progress percentage field declared | No matching field |
| Permit status | `Status` / fallback `Approval_Status` | `Permit_Status` | Mismatch |

## 3. Affected behavior

### Schedule-risk endpoint

The endpoint reads the declared source rows but searches only its configured `dateFields`. When none is present/parseable, it increments `dataUnavailableCount` and skips the record. Because the configured fields do not match the manifest's date fields for these entities, the schedule-risk digest may report records as having missing/invalid target dates and omit them from overdue/due-soon results.

The endpoint also reads `Status` or `Approval_Status`. It does not read `Milestone_Status`, `General_Status`, or `Permit_Status`. This can prevent correct completion filtering.

### Cross-module work endpoint

The endpoint reads the same mismatched dates and also attempts generic owner/progress fields. Missing values can lead to blank owners, unavailable progress, generic status fallback (`In Progress`), and `DATA_UNAVAILABLE` risk state when no recognized end date exists.

### Data integrity

The mismatch is in the reporting adapters, not evidence that the underlying stored records are invalid. Do not rename database headers to fit the adapter. The adapter should map canonical business concepts to the actual entity-specific storage fields, or a separately approved schema migration should change both storage and all consumers.

## 4. Recommended remediation (not implemented)

1. Define canonical report-adapter mappings per entity:
   - Milestone: status `Milestone_Status`; responsible person `Responsible_Person`; date selection must be explicitly decided between `Forecast_Date` and `Baseline_Date`, depending on the report's meaning.
   - Deliverable: title `Deliverable_Description`; status semantics must distinguish `General_Status` from `Approval_Status`; date selection must distinguish internal, client, and actual submission dates.
   - Permit: status `Permit_Status`; owner `Responsible_Person`; date selection must distinguish expected approval from expiry.
2. Do not silently treat actual completion/submission dates as future due dates. Define a per-entity reporting-date policy and completed/closed exclusion rules.
3. Add contract tests that compare each adapter field against the manifest and test records with planned, forecast, actual, completed, overdue, and missing-date conditions.
4. Preserve permission checks, project visibility filters, and restricted-module reporting behavior.
5. Reproduce in TEST with representative rows before changing code. No live data normalization is required.

## 5. Safety boundary

Static source review only. No report endpoint was executed, no live spreadsheet data was read, and no source code or database header was changed.
