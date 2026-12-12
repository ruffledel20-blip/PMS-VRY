# 149 — WP-01 Project Master Record and Lifecycle Source Contract Reconciliation

**Branch:** audit/repository-review  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Review type:** Read-only Project master writer, lifecycle, form and canonical field-contract reconciliation  
**Related documents:** 80, 95, 99, 114, 118, 131, 139, 148  
**Status:** Static source review; no implementation, schema approval, migration or runtime execution  
**Safety:** No live spreadsheet rows, Apps Script project, Script Properties, trigger, deployment, TEST or Production resource was accessed or changed.

## 1. Purpose and source coverage

This pass reconciles the root Project record because every execution hierarchy record and Project-scoped permission depends on its identity, lifecycle and core financial/schedule metadata.

Sources inspected on audit/repository-review:
- DatabaseSchemaManifest.gs — Projects table, 27 declared fields.
- Code.gs — normalizeProjectStatus_, apiCreateProject, apiUpdateProject, getProjectStatusBeforeArchive_, apiArchiveProject, and Project-scoped schedule reader.
- index.html and Presentation.html — Project Register form, edit payload, archive/restore caller.

Source blob SHAs:
- DatabaseSchemaManifest.gs: 39c38170a057ff4df22b498095b140a82f4f58dd
- Code.gs: 0531ce3706fa77fa894a5bec81caea1532874b84
- index.html: 99db8255043f6a05628e4c6732a2efb227a7a30f
- Presentation.html: 532129a64ec145e9335c2243fecc9a6356a529ba

## 2. Project identity and lifecycle

### 2.1 Identity

- Project_ID is the Project primary key.
- Create accepts a caller-supplied nonblank ID after duplicate check, otherwise generates a server ID.
- Update does not permit changing Project_ID.
- Child records and cross-module records are expected to resolve this ID and preserve same-Project ownership.
- The Project Register UI disables the ID field during edit, consistent with the server immutability rule.

Migration must preserve all existing Project_ID values exactly and must not regenerate identifiers.

### 2.2 Status and archive lifecycle

The server allowlist for ordinary Project_Status values is:
- Planning
- Active
- On Hold
- Delayed
- Completed

Archive is represented separately through Is_Archived and the special status Archived. The dedicated archive endpoint stores the previous operational status in the audit before-image and restores it when possible. For older records without a usable archive audit entry, the restore helper defaults to Active.

The Project archive/restore endpoint currently authorizes both operations through Projects.edit. This is already covered by the existing archive/restore capability finding and Document 118 lifecycle mapping; it is not a new finding in this pass. Target authorization must use distinct archive and restore capabilities, not ordinary edit.

The target lifecycle contract still needs explicit rules for permitted transitions among Planning, Active, On Hold, Delayed and Completed, including whether reopening Completed is permitted, who may transition, required reasons and downstream effects. Do not infer those transitions from the UI select options.

## 3. Project create behavior and owner-approved permission architecture

The current apiCreateProject path:
1. Uses the legacy assertPermission_('Projects', 'create', null) gate.
2. Creates the Project record.
3. Automatically creates a Project_Assignments row for the creator.
4. Copies the current role label into both Project_Role and Assigned_Role.
5. Writes a Project creation audit entry.
6. Attempts rollback of the Project, creator assignment and audit entry if creation fails.

This differs from the owner-approved target in Document 95:
- Project creation is trusted Administrator-only.
- Project membership is established explicitly after Project creation.
- A Project Assignment grants membership only, not module access.
- New assignments receive complete deny-by-default permission rows.
- Project_Role is descriptive and Assigned_Role is deprecated; neither is an authorization source.
- No grant may be inferred from a global role, title, Project role, Assigned_Role or client payload.

**Target migration/implementation requirement:** Replace the current create-and-auto-assign behavior with a trusted Administrator-only Project creation flow, then a separately authorized explicit assignment and permission-configuration flow. If a creator is to become a Project member, that membership must be an explicit assignment operation; it must not silently create grants. Do not copy global role labels into Assigned_Role as a permission shortcut.

This is an exact source-path confirmation and scope refinement of the already-recorded authorization/identity findings and owner-approved design, not a duplicate finding.

## 4. Project field contract reconciliation

| Field family | Current source behavior | Required canonical contract |
|---|---|---|
| Project_ID | Caller-supplied or generated; duplicate checked; immutable on update | Immutable opaque Project key; preserve all legacy values |
| Project_Name | Required nonblank text | Required bounded text; length and normalization still to define |
| Client, Project_Description, Project_Category, Project_Team, Project_Location, Remarks | Trimmed text; Category defaults General | Field-specific bounds, null/clear behavior, catalogue decision for Category |
| Project_Manager | Defaults to creator email; free-text field | Descriptive only, not membership or authorization; resolve whether future User_ID FK plus display snapshot is needed |
| Contract_Value, Approved_Budget | Optional nonnegative numbers | Decimal precision/scale, currency binding, blank versus zero and rounding policy |
| Currency | Defaults to USD; no ISO catalogue enforcement in reviewed writer | Controlled ISO 4217 code; no silent default for historical blanks; immutable/controlled change rules where financial records exist |
| Contract_Start_Date, Contract_Completion_Date, Actual_Start_Date, Forecast_Completion_Date, Actual_Completion_Date | Trimmed strings; create defaults Forecast to Contract Completion if omitted | Strict real YYYY-MM-DD date-only values, timezone-independent date semantics, blank/clear behavior and chronology validation |
| Progress_Method | Defaults to display label Approved Activity Weights; not validated against one shared canonical registry in reviewed create/update | Controlled stable key; define method switch, recalculation and historical interpretation |
| WBS_Hierarchy_Depth | Create converts with Number, defaults to 2, clamps to 1–3; not exposed in Project Register form | Legacy compatibility only; target fixed five-level business hierarchy with no configurable depth. Reject use as a hierarchy-authority field |
| Overall_Planned_Progress, Overall_Actual_Progress | Optional values constrained to 0–100 | Clarify whether these are server-derived, imported historical snapshots or separately governed overrides; prevent conflicting independent values |
| Project_Status | Server allowlist described above | Versioned catalogue and explicit transition rules |
| Project_Health | Defaults to On Track; free-form in reviewed writer | Governed catalogue or explicitly calculated status; define derivation and manual override authority |
| Priority | Defaults to Medium; free-form in reviewed writer | Governed catalogue, ordering and reporting semantics |
| Is_Archived | Server writes TRUE/FALSE strings in dedicated lifecycle path | Strict Boolean logical type with one canonical storage representation; archive state independent from operational status |
| Created_At, Updated_At | Created_At is date-only at create; Updated_At is timestamp | Normalize server timestamp/date semantics; preserve legacy Created_At as historical evidence during migration |

### 4.1 Correction to Document 114

Document 114's Project field matrix labels Progress_Method as a decimal percentage in one row. That is a documentation error. The correct type is a controlled Project progress-method key/catalogue. The percentage fields are Overall_Planned_Progress and Overall_Actual_Progress. Document 80 and the actual source behavior support this correction. The canonical dictionary must carry the corrected type; no runtime source change is implied.

## 5. Update contract and payload handling

The current update endpoint uses an explicit allowlist of editable Project fields and stamps Updated_At server-side. It silently drops unknown/protected payload keys rather than rejecting them. This prevents those keys from being persisted through this endpoint, but the canonical API contract should explicitly define whether unknown keys are rejected to expose stale clients and schema drift.

Create and update currently differ in defaults and normalization:
- Create applies defaults to Category, Manager, Currency, Progress Method, hierarchy depth, Project Status, Health and Priority.
- Update validates status, numeric budget/value and progress percentages only when those keys are present.
- Update does not run all create defaults, nor does it apply a common strict date/currency/catalogue validator.
- The form submits the same set of visible fields from both HTML templates; it does not submit WBS_Hierarchy_Depth.

The canonical API should use explicit create/update schemas and distinguish omitted, blank, null, zero and false. A blank value must not be accidentally interpreted as a request to restore a default or erase a value unless the field contract explicitly allows that behavior.

## 6. Project-level invariants and consumer requirements

1. Every Module and descendant execution node must resolve to exactly one active Project.
2. Every dependent module record must preserve Project_ID and same-Project ancestry.
3. Project currency is the financial context for contract/budget values; EVM cost baselines have their own explicit Currency_Code and must be reconciled to the Project currency under a governed conversion policy. Never sum mixed currencies.
4. Project date fields and schedule/calendar dates must share an explicit date-only/timezone contract; Project metadata dates are not automatically working-calendar dates.
5. Project archive must block ordinary writes and preserve all children, references, baselines, approvals, audit and snapshots; restore must revalidate the Project's operational dependencies and not silently reactivate revoked assignments.
6. Project status, health and priority must not be used as authorization grants.
7. Project_Manager and Project_Team display values must not be treated as Project_Assignments or User identity.
8. Project create, assignment creation, permission matrix creation and audit must have a deliberate transaction/compensation design with read-back and rollback.

## 7. Existing findings and decision references — no duplicate finding

This pass raises no new finding. It confirms or refines:
- P0-D-04 / Document 95: trusted Administrator-only Project creation and Administrator-managed Project-scoped permissions.
- WBS-R-010 / PMS-SEC-008: legacy authorization gate and Project lifecycle action mismatch.
- WBS-R-027: environment-safe database target selection.
- WBS-R-029: server-owned actor attribution and dedicated approval operation principles.
- WBS-R-030: explicit allowlists and protected server-owned fields as the common writer pattern.
- H-DEC-05: Progress_Method catalogue and method-switch policy.
- H-DEC-07: date and duration semantics.
- H-DEC-08: Project_Manager and Responsible_Person identity semantics.
- H-DEC-09: fixed hierarchy and legacy depth policy.
- H-DEC-10: omitted/blank/default/clear behavior.
- PMS-DATA-008 and related numeric semantic validation: money, percentage, precision and scale.
- Existing Project archive/restore permission finding and Document 118 lifecycle mapping.

## 8. WP-01 closure implications

Project master semantics are substantially profiled in Documents 80 and 114, but are not ready for canonical schema approval. Remaining closure requirements include:
- Finalize Project text bounds and controlled catalogues.
- Approve currency and money precision/rounding policy.
- Adopt strict date-only parsing and chronology checks.
- Resolve Project_Manager identity/display semantics.
- Finalize progress-method stable keys and method-switch behavior.
- Finalize Project lifecycle transitions and distinct archive/restore capabilities.
- Align Project creation and assignment flows with P0-D-04.
- Complete field-level source/reader/export/import and test traceability in the full dictionary.
- Preserve the fixed five-level hierarchy and classify WBS_Hierarchy_Depth as legacy compatibility only.

WP-01 remains OPEN. This pass does not authorize source edits, permission-table creation, data repair, migration, TEST writes or Production deployment.

**Safety confirmation:** Static repository inspection only. No application source, manifest, spreadsheet data, Script Properties, Apps Script project, trigger, deployment, TEST or Production resource was modified or executed.
