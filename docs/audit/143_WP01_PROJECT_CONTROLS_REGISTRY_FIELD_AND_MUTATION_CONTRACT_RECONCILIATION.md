# WP-01 Project Controls Registry Field and Mutation Contract Reconciliation

**Status:** Static source review completed for the four Project Controls registries in scope. WP-01 remains OPEN.  
**Scope:** `Milestones`, `Deliverables`, `Risks`, and `Issues`; their manifest fields, shared registry writer/deleter, Project Controls reader, and UI form schemas.  
**Review branch:** `audit/repository-review`  
**Method:** Read-only inspection of `DatabaseSchemaManifest.gs`, `Code.gs`, and `index.html`. No application source, spreadsheet, Apps Script project, Script Properties, deployment, trigger, or live data was changed or executed.

## 1. Source inventory and registry contracts

The runtime manifest declares the following exact physical schemas.

### Milestones — 11 fields

| Field | Current observed contract | Required semantic decision before canonical schema |
|---|---|---|
| `Milestone_ID` | Server-generated `MIL-` identifier through shared registry save helper | Immutable primary key; uniqueness and migration crosswalk |
| `Project_ID` | Writer overwrites payload with requested Project ID; reader filters by Project | Required immutable Project FK; active Project check |
| `Main_WBS_ID` | Optional UI Module selector; shared writer validates supplied WBS references | Optional typed Module FK; same-Project and active-parent rule |
| `Milestone_Name` | UI-required text | Required bounded text; maximum length and normalization |
| `Responsible_Person` | Free text | Decide whether person identity is a User_ID FK or display-only legacy snapshot |
| `Milestone_Status` | UI options: Pending, In Progress, Completed, Delayed, Missed | Server-owned enum and permitted transitions; historical mapping |
| `Baseline_Date` | UI date input | Date-only semantics, baseline provenance and immutability |
| `Forecast_Date` | UI date input | Date-only semantics; forecast revision/last-updated provenance |
| `Actual_Date` | UI date input | Actual completion/achievement semantics; consistency with status |
| `Description` | Optional free text | Length, safe rendering and retention |
| `Remarks` | Optional free text | Length, safe rendering, redaction and history |

### Deliverables — 13 fields

| Field | Current observed contract | Required semantic decision before canonical schema |
|---|---|---|
| `Deliverable_ID` | Server-generated `DEL-` identifier | Immutable primary key and migration crosswalk |
| `Project_ID` | Writer overwrites payload with requested Project ID | Required immutable Project FK |
| `Main_WBS_ID` | Optional UI Module selector; shared WBS reference validation | Optional typed Module FK and same-Project/active-parent rule |
| `Deliverable_Description` | UI-required text | Required bounded description; title/name distinction |
| `Responsible_Person` | Free text | Stable User_ID or explicitly display-only owner |
| `Revision_Number` | UI text field with placeholder `Rev 0` | Normalize revision syntax; ordering, uniqueness and supersession chain |
| `Internal_Submission_Date` | UI date input | Date-only semantics and lifecycle meaning |
| `Client_Submission_Date` | UI date input | Planned/target submission date, not proof of actual transmission |
| `Actual_Submission_Date` | UI date input | Actual event date with actor/evidence provenance |
| `Approval_Status` | UI options: Not Submitted, Under Internal Review, Submitted to Client, Approved, Approved with Comments, Rejected | Governed state machine, authorized decision actor, evidence and decision timestamp |
| `General_Status` | UI options: Not Started, In Progress, Submitted, Approved, Delayed, Closed | Separate operational lifecycle from approval lifecycle; define valid combinations |
| `Priority` | UI options: Low, Medium, High, Critical | Server-side enum |
| `Remarks` | Optional free text | Length, safe rendering, redaction and history |

### Risks — 20 fields

| Field | Current observed contract | Required semantic decision before canonical schema |
|---|---|---|
| `Risk_ID` | Server-generated `RSK-` identifier | Immutable primary key |
| `Project_ID` | Writer overwrites payload with requested Project ID | Required immutable Project FK |
| `Related_Main_WBS_ID` | Optional UI Module selector; shared WBS reference validation | Optional typed Module FK and same-Project/active-parent rule |
| `Risk_Description` | UI-required text | Required bounded risk event/condition statement |
| `Risk_Cause` | Optional text | Bounded causal description |
| `Potential_Impact` | Optional text | Bounded consequence description |
| `Probability` | UI options 1–5 with labels | Integer scale, catalogue version, server-side validation |
| `Impact_Level` | UI options 1–5 with labels | Integer scale, catalogue version, server-side validation |
| `Risk_Rating` | Server computes label from Probability × Impact_Level | Derived/read-only value; scoring matrix and version must be explicit |
| `Risk_Owner` | Free text | Stable User_ID, active Project Assignment and display snapshot |
| `Target_Resolution_Date` | UI date input | Date-only target semantics and overdue rule |
| `Current_Status` | UI options: Open, Mitigating, Monitoring, Escalated, Closed | Server-side lifecycle enum and transition authority |
| `Mitigation_Plan` | Optional text | Bounded plan, owner, due dates and action linkage |
| `Contingency_Plan` | Optional text | Bounded contingency plan and trigger |
| `Remarks` | Optional text | Length, redaction and history |
| `Record_Revision` | Manifest field; generic save accepts payload keys | Server-owned optimistic concurrency token; never client-set |
| `Change_Set_ID` | Manifest field; generic save accepts payload keys | Controlled Change Set provenance; never generic-editable |
| `Change_Request_ID` | Manifest field; generic save accepts payload keys | Controlled Change Request provenance; never generic-editable |
| `Updated_By` | Manifest field; generic save accepts payload keys | Server-stamped stable actor identity |
| `Updated_At` | Manifest field; generic save accepts payload keys | Server-stamped timestamp |

The current risk score helper parses numeric prefixes and maps several text labels, but returns a default score of 3 for unrecognized values. It then computes the product and Low/Medium/High/Critical band. The server writer recalculates `Risk_Rating`, but does not reject invalid `Probability` or `Impact_Level` values before scoring. A malformed value can therefore be converted into a plausible mid-scale rating rather than rejected. The scale and score band must be validated and versioned on the server; malformed and out-of-range values must fail closed.

### Issues — 14 fields

| Field | Current observed contract | Required semantic decision before canonical schema |
|---|---|---|
| `Issue_ID` | Server-generated `ISS-` identifier | Immutable primary key |
| `Project_ID` | Writer overwrites payload with requested Project ID | Required immutable Project FK |
| `Related_Main_WBS_ID` | Optional UI Module selector; shared WBS reference validation | Optional typed Module FK and same-Project/active-parent rule |
| `Issue_Subject` | UI-required text | Required bounded subject |
| `Issue_Description` | Optional text | Bounded narrative and safe rendering |
| `Impact` | Optional text | Decide structured impact classification vs narrative |
| `Responsible_Person` | Free text | Stable User_ID or display-only owner |
| `Priority` | UI options Low, Medium, High, Critical | Server-side enum |
| `Due_Date` | UI date input | Date-only due-date semantics |
| `Resolution_Date` | UI date input | Actual resolution event date and consistency with status |
| `Issue_Status` | UI options Open, In Progress, Escalated, Resolved, Closed | Server-side state machine, resolution/closure authority and reopen policy |
| `Course_Of_Action` | Optional text | Bounded response plan and ownership |
| `Corrective_Action` | Optional text | Bounded corrective action and verification/evidence requirements |
| `Remarks` | Optional text | Length, redaction and history |

## 2. Shared writer and reader behavior

### Writer

`apiSaveProjectControlRecord(projectId, registryKey, payload)`:

- Selects a fixed registry configuration and checks module-level create/edit permission for the requested Project.
- Checks that the Project is active.
- For updates, finds the record by its configured ID and verifies that the existing row belongs to the requested Project.
- Copies the entire caller-supplied payload into the record, removes only `_rowIndex`, then overwrites the configured record ID and `Project_ID`.
- For Risks, recalculates `Risk_Rating`.
- Validates supplied `Main_WBS_ID` / `Related_Main_WBS_ID` through the shared reference validator.
- Saves under ScriptLock using the shared audit/read-back/rollback helper.

The transaction helper provides meaningful protections: lock ownership, before-image capture, post-write read-back, audit logging and compensation on failure. Those controls should be preserved.

**New finding — WBS-R-030 (P1), generic Project Controls writer permits mass assignment of server-managed fields.** The shared endpoint copies arbitrary caller payload properties into the persisted record. In the Risk schema this includes `Record_Revision`, `Change_Set_ID`, `Change_Request_ID`, `Updated_By`, and `Updated_At`. The same generic pattern is used for the other configured registries and can accept fields not represented by their UI forms. Overwriting `Project_ID` and recalculating `Risk_Rating` does not make the remaining fields safe. An authorized create/edit caller can therefore submit protected or future-added schema fields unless the lower-level record writer independently strips them; no such allowlist is applied in this endpoint. This can undermine revision/concurrency checks, change provenance and actor attribution.

**Required remediation:** define a server-owned writable-field allowlist per registry and operation; construct persisted records field-by-field; reject unknown/protected keys; stamp actor, timestamps, revision and Change Set/Request provenance only in their governed server workflows. Preserve existing Project ownership checks, WBS reference validation, lock, audit, read-back and rollback. Add tests for attempted protected-field injection on both create and update.

### Reader

`apiGetProjectControlsInputs(projectId)` requires Project view permission, confirms the Project exists and is not archived, and returns Milestones, Risks and Issues only when their respective module view grants are present. It filters records by the selected Project and excludes archived rows where the table supports that field. The endpoint returns the current rows as raw field objects (minus `_rowIndex`), rather than canonical typed view models. Deliverables are present in the registry configuration/UI but are not included in this particular Project Controls input response. Do not infer that absence from this endpoint means the Deliverables module is unused; trace its dedicated data-loading path separately.

The Project Controls input response declares `calendarApplied: false`; this reinforces the separate calendar/schedule contract finding already recorded in earlier schedule reviews.

## 3. Delete and cross-module reference behavior

The shared registry delete endpoint checks module delete permission, active Project, record existence and same-Project ownership. It invokes governed-delete checks, then preserves Risk/Issue references to Unified Actions through Change Set reference guards. Other supported registry records with Unified Action references are also protected by a generic source mapping. Deletion uses the shared audited rollback helper.

Preserve these checks and migrate the source-module discriminator/ID mappings alongside any canonical storage changes. A delete must not orphan a Unified Action or silently detach a Module reference. The current generic guard is not a complete semantic foreign-key catalogue; the canonical dictionary still needs an exhaustive reference inventory.

## 4. Canonical and migration decisions

1. Keep Milestone, Deliverable, Risk and Issue as distinct business entities; do not collapse their independent lifecycle and approval semantics into generic status fields.
2. Treat each `Project_ID` as immutable ownership. Optional Module references must be typed, unique, active and within the same Project.
3. Convert all free-text person fields to a documented identity model: stable User_ID when the field represents an accountable actor, plus email/name snapshots for historical display. Do not silently map ambiguous historical names to current users.
4. Define separate server-side status catalogues and transition rules for each entity. UI dropdown options are not an authorization or validation boundary.
5. Normalize all date fields to strict date-only values where they represent calendar dates; preserve historical raw values in staging and quarantine invalid dates rather than silently coercing them.
6. Define Deliverable revision chain, submission evidence, reviewer/approver identity, decision timestamps, and valid combinations of `Approval_Status` and `General_Status`.
7. Define Risk scoring scale and version; reject unknown, fractional, malformed or out-of-range probability/impact inputs. Store score as a derived value tied to the scoring version.
8. Define Issue resolution/closure rules and whether corrective action completion requires verification/evidence.
9. Implement field-level contracts in the canonical JSON schema: type, requiredness, nullability, default, enum, max length, mutability, ownership, FK, uniqueness, lifecycle, sensitivity, retention, reader/writer and migration policy.
10. During migration, stage source rows, retain source IDs in a typed crosswalk, validate Project/Module ownership, validate revisions and statuses, and quarantine conflicts. Never perform global string replacements on hierarchy field names.

## 5. Existing finding reconciliation

- WBS-R-030 is new and distinct: mass assignment of protected/server-owned fields by the generic Project Controls writer.
- Risk input validation and the fallback-to-3 scoring behavior should be tracked under the existing numeric semantic validation work (PMS-DATA-008) unless the central register confirms a separate dedicated Risk Matrix defect. Do not create a duplicate solely for the fallback.
- Existing permission, status-catalogue, typed-reference, and canonical field-dictionary findings remain open and are not duplicated here.
- This pass does not close the hierarchy, canonical schema, migration, TEST isolation, or WP-01 exit criteria.

## 6. Verification and limitations

- Source review only; no runtime behavior was exercised.
- No live spreadsheet rows, Drive objects, Apps Script properties, triggers, deployments, or Production resources were accessed.
- No application source or runtime manifest was modified.
- The source review covers these four registry schemas and shared functions; it is not a complete source-tree call-site census.
- WP-01 remains OPEN. The next pass should reconcile the remaining Project Controls registry tables (Permits, Repository, Approvals) and the Unified Actions source/owner/lifecycle contract, then continue the dependent-table and nested-JSON census before drafting the canonical JSON schema.
