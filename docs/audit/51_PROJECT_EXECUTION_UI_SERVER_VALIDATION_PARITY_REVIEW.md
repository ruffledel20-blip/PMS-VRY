# Document 51 — Project and Execution UI-to-Server Validation Parity Review

**Status:** Static source review only; no browser, Apps Script runtime, or spreadsheet tests performed.  
**Reviewed source ref:** `audit/repository-review` (application source unchanged).  
**Purpose:** Compare visible Project/Module/Activity/Task/Sub-Task form controls with the server API request schemas and save-path validation already reviewed. This document extends PMS-DATA-014 through PMS-DATA-018; it does not authorize implementation or data migration.

## Scope and method

Inspected the main `index.html` project and execution hierarchy forms, the corresponding `API_V2_OBJECT_SCHEMAS_` entries in `Security.gs`, and the previously reviewed save paths in `Code.gs`. The API object schema describes allowed field names and broad primitive types; it is not a complete business-rule contract. Browser attributes such as `required`, `min`, `max`, and `step` are client-side assistance and can be bypassed by direct API calls.

The separate `Presentation.html` template also contains execution hierarchy workflows and remains in scope for eventual caller parity. This review did not establish which of its forms are currently reachable in a deployed app.

## UI and API observations

### Project

- The Project form visibly marks Project Name and Client as required; Project ID is optional/auto-generated.
- Currency is a free-text input with a displayed default of `USD`, not a constrained select.
- Contract Value and Approved Budget are numeric inputs with `step=0.01`; no visible `min` attribute is present in the inspected markup.
- Contract Start/Completion, Actual Start/Completion, and Forecast Completion are date inputs. The UI does not itself establish a strict server-side real-date contract or date-ordering policy.
- Progress Method is a select with five options: Approved Activity Weights, Quantity-Based Accomplishment, Accepted Quantity-Based Accomplishment, Duration-Based Weighting, and Manually Approved WBS Weights.
- Project Status is a select with Planning, Active, On Hold, Delayed, and Completed. The server save path has a corresponding explicit Project_Status allowlist (positive control).
- The previously reviewed server path checks project progress percentages within 0–100. The UI shows 0–100 and step 0.01 for Planned/Actual Progress.

### Module (legacy API: `apiSaveMainWbs`)

- The visible Module form requires Module Name. Weight is numeric with step 0.01 but no visible minimum/maximum.
- Baseline Start and Finish are date inputs.
- Status choices shown are Not Started, In Progress, Completed, and Delayed.
- The API object schema permits Sequence and WBS_Weight as broad numbers, date fields as strings, and Status as a string. It does not encode integer-only Sequence, date-only format, numeric ranges/precision, or the UI status list.
- The reviewed save path converts Sequence using `Number(payload.Sequence) || 0`, which can accept fractions and silently default invalid/falsy values. This is already tracked as PMS-DATA-017.

### Activity (legacy API: `apiSaveActivity`)

- The visible form requires a Module parent and Activity Name.
- Activity Weight and Target Quantity are numeric with step 0.01; no visible minimum/maximum is specified.
- Baseline Start, Baseline Finish, and Forecast Finish are date inputs.
- Lag/Lead Days is a number input without an explicit integer step or range in the inspected markup.
- Dependency Type is selected from FS, SS, FF, and SF.
- Status choices shown are Not Started, In Progress, Completed, and Delayed.
- The API object schema permits Activity_Weight, Target_Quantity, Actual_Quantity, Baseline_Duration, Planned_Progress, Actual_Progress, and Lag_Or_Lead_Days as broad numbers; date and status fields are broad strings. The schema does not express the UI options or field-specific semantic constraints.
- Server-side dependency logic separately validates dependency type and whole-number lag/lead; that stronger domain validation must be preserved. Do not infer that every Activity numeric field is equivalently validated.

### Task and Sub-Task

- The legacy API split remains: `apiSaveSubActivity` saves a Task, and `apiSaveTask` saves a Sub-Task.
- Their API object schemas use broad numeric types for Sequence, quantities, weights, durations, and progress, and broad strings for dates and Status. The server normalization path has the coercion behavior already recorded in PMS-DATA-014.
- The UI contains separate Task and Sub-Task workflows, but this pass did not complete a field-by-field inventory of every dynamically rendered control and every edit-mode population path. Therefore no claim is made that all their UI constraints have been enumerated.
- Parent type/ID and ancestry checks are separate, important server-side safeguards; canonical naming work must preserve them.

## Validation parity conclusions

1. **Client-side form constraints are not the authoritative contract.** A select option list or HTML numeric/date input does not constrain direct calls to the Apps Script API. Server-side allowlists and strict semantic parsers are required for every persisted field.
2. **Broad API schema types are insufficient.** `number` does not distinguish integer from decimal, non-negative from signed, percentage from count, or quantity from currency. `string` does not distinguish date-only from timestamp, identifier from free text, or enum from description.
3. **UI and server status parity is incomplete for hierarchy entities.** The Module and Activity UI show the same four status labels; the API schema accepts generic Status text, and the reviewed save paths do not show equivalent entity-specific allowlist enforcement. Task and Sub-Task require their own confirmed options and readers inventory before defining enums. Project status is a positive example of server validation.
4. **Date controls do not replace server date validation.** Date inputs submit strings. The server must reject impossible calendar dates and enforce the agreed `YYYY-MM-DD` date-only contract without silently converting timestamps or locale strings.
5. **Numeric controls do not define business semantics.** Step 0.01 in the UI does not establish permitted precision, scale, units, non-negativity, or upper bounds. Lag/lead and Sequence require integer semantics where intended; quantities, weights, durations, and progress require separate profiles and owner decisions.
6. **No new independent finding is opened here.** The gaps are covered by PMS-DATA-014 (numeric coercion), PMS-DATA-015 (hierarchy status allowlists), PMS-DATA-016 (date-only validation), PMS-DATA-017 (Module Sequence integer), and PMS-DATA-018 (Project configuration validation). The document supplies UI evidence and implementation acceptance direction for those findings.

## Required implementation acceptance tests (future TEST environment)

- Direct API calls reject booleans, whitespace-only strings, malformed numeric strings, NaN/Infinity, and fractional values for integer fields.
- Each decimal field enforces its approved range, precision, scale, and unit; blank, null, omitted, and zero remain distinct according to the approved field dictionary.
- Every entity-specific Status accepts only its versioned stored keys; display labels and legacy aliases are normalized explicitly, and invalid transitions are rejected where a state machine applies.
- Date-only fields accept real calendar dates in exact `YYYY-MM-DD` form and reject impossible dates, timestamps, locale formats, and whitespace-only values.
- UI option values and server allowlists are generated from or statically checked against the same approved vocabulary source.
- Project/Module/Activity/Task/Sub-Task create and edit flows preserve parent ownership, ancestry, authorization, locking, audit, rollback, and progress recalculation.
- Both `index.html` and any reachable `Presentation.html` hierarchy callers are tested, including direct API negative cases.

## Next work

1. Complete the Task/Sub-Task dynamic form and edit-mode field inventory in both HTML templates.
2. Trace every Project and hierarchy Status reader (progress, Gantt, reports, exports, archive/restore, dashboard badges) before proposing stored-key changes.
3. Complete the canonical per-field type and enum dictionary, recording unresolved business decisions instead of guessing.
4. Convert the agreed static acceptance checks into a dependency-free offline test specification; do not add paid services or a third-party dependency.
5. Verify a separate TEST Apps Script project and spreadsheet before any runtime test or source implementation.

**Safety:** No application source, spreadsheet, Script Properties, trigger, or deployment was changed or invoked. No production action was taken.
