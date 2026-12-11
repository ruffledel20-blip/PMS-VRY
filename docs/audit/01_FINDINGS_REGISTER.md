# PMS-VRY Findings Register

**Status:** Preliminary; requires test-environment verification  
**Reviewed source ref:** `main`

This register separates observed source patterns from confirmed runtime defects. Do not treat a static finding as proof of a live failure until the relevant workflow is reproduced safely.

## PMS-APP-001 — Presentation routes depend on active spreadsheet context

- **Severity:** High (preliminary)
- **Area:** Backend / presentation generation
- **Location:** `Code.gs`, helper `readSheetObjectsSafe_()`, and presentation-related API call paths.
- **Observation:** The helper obtains a spreadsheet through `SpreadsheetApp.getActiveSpreadsheet()`. The database layer contains an explicit warning that web-app execution may not have an active spreadsheet context. Inspected presentation generation, options, and public viewer routes call this helper.
- **Potential impact:** A web-app request may fail to obtain the expected spreadsheet and return incomplete data or an error.
- **Proposed remediation:** Trace every caller. Where the operation is database-backed, obtain the spreadsheet using the existing configured database accessor. Preserve existing timezone, authorization, and error-handling behavior.
- **Verification:** Test each affected route in a separate test Apps Script deployment with a non-production spreadsheet. Test authorized and unauthorized access, empty sheets, missing sheets, and error paths.
- **Status:** Open; not yet reproduced in runtime.

## PMS-DB-001 — Read-only schema audit is coupled to fresh-initialization approval

- **Severity:** High (preliminary)
- **Area:** Database governance
- **Location:** `DatabaseSchemaAudit.gs`, `auditPmsDatabaseSchemaReadOnly_()`; `FreshDatabaseInitializer.gs`, `validateFreshDatabaseManifest_()`.
- **Observation:** The read-only audit invokes the fresh-initialization manifest validator. The current manifest is deliberately marked non-authoritative and storage alignment is pending, so the validator rejects it.
- **Potential impact:** The diagnostic audit may be unable to report the actual schema gaps while approval is pending.
- **Proposed remediation:** Separate read-only diagnostic validation from authorization to initialize a fresh database. Diagnostics must report mismatches and never authorize destructive initialization.
- **Verification:** Run the read-only audit against an isolated spreadsheet with correct, missing, extra, and mismatched tabs. Confirm it reports results without creating, clearing, or renaming sheets.
- **Status:** Open; source path inspected, runtime not tested.

## PMS-DB-002 — Hierarchy schema mapping is not fully aligned

- **Severity:** High (preliminary)
- **Area:** Database schema / WBS
- **Location:** `DatabaseSchemaManifest.gs`, `FreshDatabaseInitializer.gs`, and database configuration.
- **Observation:** The intended hierarchy is Project → Module → Activity → Task → Sub-Task. The intended dedicated storage tables are named `Modules`, `Activities`, `Tasks`, and `Sub_Tasks`, while the current internal mapping/table configuration includes legacy names such as `Main_WBS`, `Activities_Schedule`, `Sub_Activities`, and `Tasks`.
- **Potential impact:** Initialization or application code could interpret the hierarchy differently from the approved data model.
- **Proposed remediation:** Create a single canonical schema contract. Validate table names, primary IDs, foreign keys, hierarchy levels, and DB configuration against the same contract. Plan a reversible migration only after existing data and all callers are mapped.
- **Verification:** Automated manifest-to-configuration comparison; test migration on a disposable copy; verify parent-child relationships and record counts before and after.
- **Status:** Open; do not enable fresh initialization or migrate production data.



## PMS-DB-003 — Read-only hierarchy audit can miss duplicate or missing execution-node IDs

**Severity:** Medium  
**Status:** Confirmed static diagnostic weakness; runtime execution remains blocked by the manifest approval gate.

### Evidence

In `DatabaseSchemaAudit.gs`, the hierarchy audit builds `Map` indexes for Modules, Activities, and Tasks using `Main_WBS_ID`, `Activity_ID`, and `Sub_Activity_ID`. These map constructions silently overwrite earlier rows with duplicate keys. The subsequent relationship checks validate parent existence and project ownership, but do not independently reject blank or duplicate IDs in each hierarchy table.

The progress calculation path in `ExecutionHierarchyProgress.gs` does perform explicit nonblank/duplicate ID checks through `assertUnique()`. The read-only schema audit does not currently apply equivalent checks.

### Impact

Once the manifest gate is corrected, the read-only audit could report hierarchy data as matching even when duplicate or blank execution-node IDs exist. This weakens its usefulness as a pre-migration diagnostic and could conceal ambiguous parent references.

### Recommended correction

Add explicit uniqueness and nonblank-ID validation for:
- Modules: `Main_WBS_ID`
- Activities: `Activity_ID`
- Tasks: `Sub_Activity_ID`
- Sub-Tasks: `Task_ID`

Also verify that every hierarchy row references an existing Project, and report all duplicate IDs and missing IDs as diagnostics rather than stopping at the first issue. Keep this diagnostic strictly read-only; it must not authorize initialization or migration.

**Acceptance tests:** duplicate each ID type, blank each ID type, create a missing Project reference, create a cross-project parent reference, and confirm the audit reports each defect without modifying any spreadsheet.

## PMS-DATA-001 — Fresh database reset lacks a test-environment-only guard

- **Severity:** High (preliminary)
- **Area:** Data safety / administration
- **Location:** `Code.gs`, `apiStartFreshDatabase()`.
- **Observation:** The routine clears operational project records and project assignments in the configured spreadsheet. It has Administrator authorization, a confirmation phrase, and a backup step, but the inspected function does not establish that the configured target is a test database.
- **Potential impact:** A valid administrator action could reset production if the function is exposed in a production deployment and the production spreadsheet is configured.
- **Proposed remediation:** Default the operation to disabled. Require an explicit environment value equal to TEST and independently reject the known production spreadsheet ID. Do not rely only on a user-entered confirmation phrase.
- **Verification:** Prove the routine is blocked against production configuration and works only on a disposable test spreadsheet. Test missing/incorrect environment properties and missing target IDs.
- **Status:** Open; do not invoke the routine.

## PMS-DATA-002 — Database replacement/import requires environment isolation

- **Severity:** High (preliminary)
- **Area:** Data safety / database transfer
- **Location:** Database import/replace API in `Code.gs`.
- **Observation:** The inspected transfer workflow can replace matching tabs in the configured database and includes backup/rollback behavior. The current source review did not establish a hard TEST-only target restriction.
- **Potential impact:** An import intended for testing could overwrite production tables if configuration points to production.
- **Proposed remediation:** Require TEST environment, validate the destination spreadsheet identity, reject production IDs, produce a dry-run plan, and require a separate explicit confirmation before any replacement.
- **Verification:** Use disposable spreadsheets only. Prove production target IDs are rejected before any write occurs.
- **Status:** Open; do not execute an import against production.

## PMS-SETUP-001 — Duplicate global setup function name

- **Severity:** Medium
- **Area:** Initialization / maintainability
- **Location:** `InitialSetup.gs` and `FreshDatabaseAdminBootstrap.gs`.
- **Observation:** Both files declare a global function named `initializeFirstAdministrator`, with different signatures and setup purposes.
- **Potential impact:** Apps Script global function resolution can be ambiguous and the wrong setup routine may be invoked from the editor or another caller.
- **Proposed remediation:** Give each operation a unique, descriptive name; search all direct and indirect callers; update instructions; add a non-destructive setup preflight.
- **Verification:** Confirm unique global declarations and test each setup flow against a disposable test project.
- **Status:** Open; no rename applied.

## PMS-DOC-001 — Canonical schema document is absent from inspected tree

- **Severity:** Medium
- **Area:** Documentation / governance
- **Location:** `DatabaseSchemaManifest.gs` references a canonical schema JSON document under `docs/modernization/`.
- **Observation:** The referenced document and directory were not present in the inspected repository tree.
- **Potential impact:** The source manifest and human-readable schema contract can drift.
- **Proposed remediation:** Add the canonical schema document and define a verification process that compares it with the Apps Script manifest and DB configuration.
- **Verification:** Documentation exists, has a version, and matches automated schema checks.
- **Status:** Open.

## PMS-UI-001 — Large frontend files and duplicated frontend functions

- **Severity:** Medium
- **Area:** UI maintainability
- **Location:** `index.html` and `Presentation.html`.
- **Observation:** Both files are large and a static scan found substantial overlap in declared function names. The inspected entry point uses `index`; `Presentation.html` was not identified as the active `doGet` template.
- **Potential impact:** Fixes may need to be duplicated, and stale UI behavior may remain in a separate file.
- **Proposed remediation:** Map template loading, links, public presentation routes, and all function callers. Extract shared logic incrementally only after identifying the authoritative UI implementation.
- **Verification:** Compare UI workflows and all references before and after changes; regression-test presentation creation, preview, publishing, and viewing.
- **Status:** Open; no files marked safe for deletion yet.

## PMS-UI-002 — Missing responsive/accessibility metadata

- **Severity:** Medium
- **Area:** UI / accessibility
- **Location:** `index.html`.
- **Observation:** The inspected HTML did not contain a viewport meta tag or a document language declaration.
- **Potential impact:** Mobile layout and assistive technology behavior may be less reliable.
- **Proposed remediation:** Confirm the actual rendered document structure, then add suitable viewport and language metadata and test common screen sizes.
- **Verification:** Test desktop, tablet, mobile widths, keyboard navigation, and screen-reader language behavior.
- **Status:** Open.

## PMS-CLEAN-001 — Diagnostic and legacy files need dependency verification

- **Severity:** Medium
- **Area:** Repository cleanup
- **Location:** `WbsDiagnostic.gs`, `Presentation.html`, and other possible legacy assets.
- **Observation:** The WBS diagnostic contains a hardcoded project identifier and sample logging. The presentation HTML was not identified as the active entry template. Static searches cannot rule out menu, trigger, library, or indirect references.
- **Potential impact:** Stale diagnostic behavior, unnecessary maintenance, or accidental exposure of sample data.
- **Proposed remediation:** Inventory callers, menus, triggers, templates, published links, and deployment behavior. Redact or parameterize diagnostics first. Archive before deleting any confirmed-unused item.
- **Verification:** Dependency map and runtime regression tests; preserve a recoverable copy.
- **Status:** Open; no deletion approved.

## Finding closure checklist

- [ ] Root cause reproduced or otherwise confirmed.
- [ ] Affected callers and data dependencies identified.
- [ ] Fix reviewed for zero-cost compliance.
- [ ] Test-environment backup or disposable test copy prepared.
- [ ] Regression test added or documented.
- [ ] Test passes in isolated Apps Script deployment.
- [ ] Production impact assessed.
- [ ] User approval obtained before production release.
- [ ] Evidence and final status recorded.


## PMS-EVM-001 — EVM numeric parsers can coerce blank or non-numeric input to zero

- **Severity:** Medium
- **Area:** Financial data validation / EVM
- **Location:** `EVM.gs`, `evmMoney_()`, and `apiSubmitEvmPeriodControl()`.
- **Observation:** `evmMoney_()` rejects empty string/null/undefined but then calls `Number(value)`; whitespace-only text converts to zero and booleans can convert to numeric values. Period-control counts are also converted with `Number(...)`, so whitespace-only values can become integer zero and pass the non-negative-integer check.
- **Potential impact:** Blank or malformed financial amounts and reconciliation counts may be interpreted as legitimate zero values.
- **Proposed remediation:** Implement strict boundary parsers that reject whitespace-only values, booleans, arrays, objects, NaN, and infinities. Permit numeric strings only where explicitly required by the UI/API contract. Count fields must be explicit non-negative integers.
- **Verification:** Test missing, null, empty, whitespace, boolean, numeric string, decimal, negative, NaN/infinity-like, and valid zero/positive inputs in an isolated TEST project.
- **Status:** Confirmed static validation weakness; actual UI payload behavior and runtime impact not yet tested.

## PMS-EVM-002 — Currency validation checks three-letter shape but not ISO 4217 membership

- **Severity:** Medium
- **Area:** Financial data validation / EVM
- **Location:** `EVM.gs`, `evmCurrency_()`.
- **Observation:** The validator accepts any three uppercase letters using a regular expression. It does not check membership in an assigned/supported ISO 4217 code list, although its error message says the value must be an ISO currency code.
- **Potential impact:** Unassigned or unsupported currency identifiers can enter EVM baseline, evidence, and cost records.
- **Proposed remediation:** Use a versioned local allowlist of supported ISO 4217 currency codes; document its source and update process. Do not add a paid API or runtime network dependency.
- **Verification:** Test supported codes, known unsupported/unassigned three-letter strings, lowercase input, malformed input, and compatibility with existing records in TEST.
- **Status:** Confirmed static validation gap; no production records examined.

## PMS-NAME-001 — Legacy hierarchy names collide across cross-module fields

- **Severity:** High (migration risk)
- **Area:** Canonical data model / cross-module naming
- **Location:** `DatabaseSchemaManifest.gs`, `EVM.gs`, Quality Acceptance and related schema fields.
- **Observation:** The same legacy field names do not consistently represent the same canonical hierarchy entity. In particular, `Sub_Activity_ID` identifies a Task, while `Task_ID` identifies a Sub-Task in current execution storage; EVM and Quality Acceptance also carry these legacy fields and `WBS_ID`/ `Main_WBS_ID` for Module references.
- **Potential impact:** A naive global rename could silently point records to the wrong hierarchy level, corrupt foreign-key relationships, or break financial/quality traceability.
- **Proposed remediation:** Build a table-specific semantic field map and complete reader/writer/API/UI/report/formula dependency inventory. Migrate each field by business meaning, not by text replacement. Preserve existing IDs and use explicit compatibility mapping until TEST migration is verified.
- **Verification:** TEST fixtures must include linked Project/Module/Activity/Task/Sub-Task, Quality Acceptance, EV evidence, and related records. Compare all IDs, parent links, counts, and cross-module references before and after migration.
- **Status:** Confirmed static naming collision; no migration performed.


## PMS-NAME-002 — Server API names and record-type tokens do not match the entity they operate on

- **Severity:** High (migration risk)
- **Area:** API contract / hierarchy naming
- **Location:** `Code.gs`, hierarchy save and archive functions.
- **Observation:** `apiSaveMainWbs()` creates a Module; `apiSaveSubActivity()` creates a Task; and `apiSaveTask()` creates a Sub-Task. Likewise, `apiArchiveExecutionRecord()` maps the legacy type token `SUB_ACTIVITY` to Task storage and `TASK` to Sub-Task storage.
- **Potential impact:** Developers, UI callers, tests, and integrations can confuse entity levels. A careless rename or argument mapping can write a child record to the wrong table or break existing callers.
- **Proposed remediation:** Introduce canonical API names and canonical entity-type values (Project, Module, Activity, Task, Sub-Task) with an explicit compatibility adapter for old names during migration. Update all client callers, server routes, menus, tests, and documentation in a staged sequence. Do not remove legacy endpoints until all callers are migrated and verified.
- **Verification:** Automated caller inventory; tests that prove each canonical endpoint writes only to its intended table, generates the correct ID field, enforces the immediate parent, and returns the correct entity key.
- **Status:** Confirmed static naming inconsistency; no API names or code changed.


## PMS-DATA-003 — Hierarchy API schema does not enforce execution Status enum values

- **Severity:** Medium
- **Area:** Data validation / execution hierarchy
- **Location:** `Security.gs` API V2 object schemas for `apiSaveMainWbs`, `apiSaveActivity`, `apiSaveSubActivity`, and `apiSaveTask`.
- **Observation:** The hierarchy `Status` fields are declared as strings with optional empty values. The contract does not enumerate allowed values or map stable stored keys to display labels. UI select options exist, but UI options alone are not a server-side validation boundary.
- **Potential impact:** Direct API requests or future clients may submit inconsistent status strings unless deeper business logic rejects them. Exact runtime acceptance must be verified.
- **Proposed remediation:** Define an execution-status enum catalogue and enforce it server-side at the API/business boundary. Keep workflow-specific statuses separate from Change, Meeting, Quality, and Approval statuses. Use canonical stored keys with explicit UI labels and legacy-value mappings.
- **Verification:** Test every allowed value and invalid casing/spelling/value against every hierarchy save endpoint in TEST; confirm historical legacy values remain readable.
- **Status:** Confirmed schema-contract gap; deeper validation and runtime behavior not fully verified.

## PMS-DATA-004 — API field schemas do not fully express semantic type constraints

- **Severity:** Medium
- **Area:** Data integrity / API contracts
- **Location:** `Security.gs` API V2 object schemas; multiple date, numeric, currency, percentage, and identifier fields.
- **Observation:** Many fields are declared only as broad primitive types (for example `number` or `string`). The contracts do not consistently express integer versus decimal, range, precision, unit, date-only versus timestamp, timezone, supported currency codes, or enum membership. Some deeper functions perform additional checks, so this is not proof that every field currently accepts invalid data.
- **Potential impact:** Validation rules can differ across endpoints and storage paths; clients may send inconsistent units/formats, and future maintainers cannot infer the full data contract from the schema.
- **Proposed remediation:** Build a canonical typed data dictionary and reusable strict parsers/validators. Define semantic types and constraints for every field; validate at API boundaries and preserve deeper business-rule validation.
- **Verification:** Contract tests for each semantic type, including null/blank behavior, boundaries, invalid formats, precision, timezone, and legacy sheet encodings.
- **Status:** Confirmed documentation/API-contract completeness gap; field-by-field runtime acceptance still to be tested.

## PMS-DATA-005 — Workflow status vocabularies are distributed and require per-workflow canonical catalogues

- **Severity:** Medium
- **Area:** Controlled vocabulary / workflow consistency
- **Location:** `Governance.gs`, `EVM.gs`, `Code.gs`, `index.html`, `Presentation.html`.
- **Observation:** Multiple independent workflows use distinct status sets. Some are explicitly validated state machines; execution hierarchy API schemas currently expose status as a generic string. UI display labels and stored keys also differ in forms such as `In Progress` versus `InProgress`.
- **Potential impact:** Inconsistent spelling/casing, invalid state transitions, filter/report mismatches, and incompatibility when new clients or integrations are introduced.
- **Proposed remediation:** Define a separate canonical enum catalogue and transition matrix for each workflow. Separate stored enum keys from display labels and provide explicit mappings for legacy values. Never collapse distinct workflow state machines into one global list.
- **Verification:** Compare every UI option and server-side status write/read/transition; test valid and invalid transitions and historical data compatibility in TEST.
- **Status:** Confirmed distributed vocabulary and schema inconsistency; complete value inventory remains in progress.


## PMS-LIFE-001 — Archive/restore API contracts use inconsistent hierarchy tokens

- **Severity:** Medium (migration risk)
- **Area:** Lifecycle API / hierarchy naming
- **Location:** `Code.gs`, `apiSetWbsRecordArchived()`, `apiArchiveExecutionRecord()`, and `apiDeleteWbsRecord()`.
- **Observation:** Project, Module, Activity, Task, and Sub-Task lifecycle operations are exposed through different endpoint families and type-token conventions. The execution endpoint currently uses `SUB_ACTIVITY` for Task and `TASK` for Sub-Task. Hard-delete endpoint covers Module and Activity; Task and Sub-Task use archive/restore in the reviewed code.
- **Potential impact:** UI callers, integrations, and future refactors can confuse entity levels or accidentally bypass/omit lifecycle checks when consolidating endpoints.
- **Proposed remediation:** Define canonical entity keys and one documented lifecycle contract with legacy adapters. Preserve entity-specific child/reference checks, project ownership, parent ancestry, locking, audit history, progress recalculation, and compensation/rollback. Do not expand hard-delete scope merely for symmetry.
- **Verification:** Per-entity tests for archive, restore, delete policy, parent/child constraints, cross-module references, authorization, audit records, progress roll-up, and rollback in TEST.
- **Status:** Confirmed API naming inconsistency; no access-control bypass established; no lifecycle operation executed.


## PMS-DB-004 — Three manifest tables use dedicated phase-specific resolvers rather than DB_CONFIG

- **Severity:** Low (documentation/registry consistency)
- **Area:** Database schema / table registry
- **Location:** `DatabaseSchemaManifest.gs`, `Database.gs`, and phase-specific helpers in `Code.gs`.
- **Observation:** The manifest declares 47 tables and `DB_CONFIG.TABS` declares 44. `PMO_Snapshots`, `Client_Presentations`, and `Escalations` are not in the central registry. Follow-up tracing found dedicated phase-specific resolvers, explicit header definitions, lazy sheet creation/read paths, and explicit inclusion in the blank-template builder.
- **Potential impact:** A future maintainer may assume all manifest tables are accessed through `DB_CONFIG.TABS`; generic registry-driven utilities may not automatically include these phase-specific tables.
- **Proposed remediation:** Document these as explicit registry exceptions or consolidate them only after confirming equivalent behavior for reads, writes, audit, backup/import/export, schema checks, and template creation.
- **Verification:** TEST contract tests for all three tables and parity checks that distinguish central-registry tables from dedicated phase-specific tables.
- **Status:** Explained static difference; no orphaned-table defect established.
## PMS-DATA-006 — Database manifest is a header inventory, not a complete typed data dictionary

- **Severity:** Medium
- **Area:** Data contract / validation
- **Location:** `DatabaseSchemaManifest.gs` and `Security.gs`, `API_V2_OBJECT_SCHEMAS_`.
- **Observation:** The manifest defines table keys, sheet names, ordered headers, hierarchy metadata, and seed policy, but does not define field-level semantic types, required/nullable/default behavior, ranges, precision, units, date/time semantics, enum catalogues, or foreign-key constraints. API object schemas cover selected payloads but not every table field, and some hierarchy status fields are generic strings with empty values allowed.
- **Potential impact:** Validation and interpretation can vary between APIs, storage helpers, UI forms, reports, and future integrations. A maintainer cannot reliably infer whether a number is a count, percentage, duration, quantity, or money, or whether a string is a date, timestamp, enum, or opaque ID.
- **Proposed remediation:** Build a canonical field-level data dictionary and controlled-vocabulary catalogue. Keep stored keys separate from display labels, define strict semantic parsers and relationship constraints, and preserve deeper business rules.
- **Verification:** Contract tests for every field and enum, including required/null/blank behavior, boundaries, decimal precision, units, date/timezone formats, foreign-key ownership, and legacy compatibility.
- **Status:** Confirmed documentation/contract completeness gap; field-by-field runtime acceptance remains unverified.


## PMS-DATA-007 — Workflow status values are distributed across separate state machines

- **Severity:** Medium
- **Area:** Controlled vocabulary / workflow validation
- **Location:** `Governance.gs`, `EVM.gs`, `Code.gs`, and hierarchy API schemas in `Security.gs`.
- **Observation:** Static inspection confirms distinct project, change request, change approval, meeting, unified action, Quality Action, Quality NCR, document, and EVM status vocabularies. Some have explicit transition maps; others have create/review writes but need more complete transition tracing. Hierarchy API schemas currently accept generic string `Status` values.
- **Potential impact:** A global status rename or shared enum could break valid transitions, historical reporting, filters, or integrations. Display labels may differ from stored keys.
- **Proposed remediation:** Maintain a separate canonical enum and transition contract per workflow. Record stable stored keys, display labels, defaults, legacy aliases, terminal states, and actor/evidence requirements. Keep read compatibility separate from write acceptance.
- **Verification:** Exhaustive writer/reader/UI/report inventory and per-workflow transition tests on TEST data.
- **Status:** Confirmed distributed vocabularies and partial server-side state machines; exhaustive enum inventory remains in progress.


## PMS-REPORT-001 — Cross-module work and schedule-risk adapters do not match declared table headers

- **Severity:** High (reporting accuracy; preliminary impact rating)
- **Area:** Cross-module reporting / schedule risk / data contracts
- **Location:** `Code.gs`, `apiGetScheduleRiskData()` and `apiGetCrossModuleWorkData()`; `DatabaseSchemaManifest.gs`, Milestones, Deliverables, and Permits headers.
- **Observation:** Both reporting endpoints look for generic fields that are absent from the declared tables. Examples: Milestones uses `Forecast_Date`, `Responsible_Person`, and `Milestone_Status`, while the adapters look for `Target_Date`/other generic dates, `Owner`/etc., and `Status`. Deliverables uses `Deliverable_Description`, internal/client/actual submission dates, `General_Status`, and `Approval_Status`; adapters use `Deliverable_Name`, generic due dates, and `Status`. Permits uses `Expected_Approval_Date`, `Expiration_Date`, `Responsible_Person`, and `Permit_Status`; adapters use different generic fields.
- **Potential impact:** Records may be omitted from overdue/due-soon results, counted as having unavailable dates, displayed with generic titles/statuses, or have owner/progress information missing. The exact deployed impact has not been runtime-reproduced.
- **Proposed remediation:** Define entity-specific adapter mappings and date/status semantics. Do not rename storage headers to fit generic adapter assumptions. Distinguish forecast, planned, submission, approval, expiry, and actual dates.
- **Verification:** TEST fixtures for each entity and status/date combination; compare endpoint results with known source rows; preserve permission/project-scope behavior.
- **Status:** Confirmed static mismatch; runtime impact pending TEST verification.


## PMS-DATA-008 — Numeric API validation relies on JavaScript coercion

- **Severity:** Medium (data integrity; runtime scope not fully tested)
- **Area:** Input validation / semantic data types
- **Location:** `Security.gs`, `validateApiV2Request_()`; `Code.gs`, `nullableNonNegativeNumber_()` and `normalizeExecutionChildPayload_()`.
- **Observation:** Numeric validation uses `Number(value)` / `Number.isFinite(Number(value))`. JavaScript converts booleans to numbers (true→1, false→0), so the numeric type check can accept a boolean as a number. Several execution fields also use generic non-negative numeric checks even where the business meaning may require integers (e.g. sequence/count/day-duration fields).
- **Potential impact:** Unexpected values may be silently stored or calculated as 0/1; fractional values may be accepted for fields that should be whole-number quantities. End-to-end impact depends on route and deeper validation.
- **Proposed remediation:** Define semantic numeric types per field and use explicit parsers. Preserve numeric-string compatibility only where required by form inputs; reject booleans and invalid lexical forms. Enforce integer/range/precision/unit rules per field.
- **Verification:** TEST contract tests for numeric primitives, numeric strings, booleans, blank/whitespace, fractional values, negative values, upper bounds, and decimal precision.
- **Status:** Coercive validator behavior confirmed statically; end-to-end acceptance and data impact not yet runtime-tested.


## PMS-NAME-003 — Quality Acceptance and EVM use legacy hierarchy fields with shifted entity meanings

- **Severity:** Medium (cross-module migration and data-contract risk)
- **Area:** Quality Acceptance / EVM / execution hierarchy naming
- **Location:** `DatabaseSchemaManifest.gs`, `QUALITY_ACCEPTANCE` and `EVM_EARNED_VALUE_EVIDENCE`; `EVM.gs`, `evmValidateEvidenceReferences_()` and EV Evidence save/review paths.
- **Observation:** Both tables persist `Activity_ID`, `Sub_Activity_ID`, `Task_ID`, and `WBS_ID`. In the current storage model, `Sub_Activity_ID` identifies a Task, `Task_ID` identifies a Sub-Task, and `WBS_ID` identifies a Module through `Main_WBS_ID`. The names therefore do not match the canonical Project → Module → Activity → Task → Sub-Task vocabulary.
- **Positive control observed:** EVM validation resolves these references against the appropriate tables and checks project ownership, archived state, ancestry consistency, and (where available) the execution-parent resolver. Source Quality Acceptance references are revalidated during EV Evidence submission and approval.
- **Potential impact:** A global rename or broad search-and-replace could silently redirect evidence to the wrong hierarchy level, break Quality Acceptance links, or corrupt EVM source attribution.
- **Proposed remediation:** Use a table-specific field mapping and explicit legacy adapters. Canonical interface fields should be `Module_ID`, `Activity_ID`, `Task_ID`, and `Sub_Task_ID`; map them to existing stored fields without changing historical data until a TEST migration is verified. Preserve all existing ownership, ancestry, archive, and approval checks.
- **Verification:** TEST records at each hierarchy level; accepted Quality Acceptance linked to EV Evidence; negative tests for wrong project, mismatched ancestry, archived nodes, and invalid source acceptance; EVM calculation parity and migration rollback.
- **Status:** Static field mapping and EVM validation behavior confirmed; live spreadsheet and runtime behavior not tested. No code or data changed.


## PMS-REL-001 — Cross-module references require table-specific and polymorphic relationship contracts

- **Severity:** High (migration risk)
- **Area:** Canonical data model / cross-module integrity
- **Location:** `DatabaseSchemaManifest.gs`, Project Controls tables; `Code.gs`, shared registry save/delete logic and `assertUnifiedActionSource_()`; `Governance.gs`, Unified Action and Change Request workflows.
- **Observation:** Risks, Issues, and Permits use `Related_Main_WBS_ID` for an optional Module reference; Milestones and Deliverables use `Main_WBS_ID`. These are Module-level references despite the legacy WBS naming. Unified Actions use the polymorphic pair `Source_Module` + `Source_Record_ID`; the server resolves the pair to supported source tables, requires exactly one matching record, checks project ownership, rejects archived sources, and applies an additional active-execution check for Activity sources. Change Requests, Approvals, Documents, and EVM/Quality evidence also maintain explicit ID relationships, including JSON-encoded document ID arrays and document supersession.
- **Positive controls observed:** Shared registry writes validate supplied hierarchy references; delete paths preserve Risk/Issue-to-Action links, other source-to-Action links, document evidence references, Change Request approvals/baseline references, and document revision lineage.
- **Potential impact:** A global rename or conversion of these fields into one generic foreign-key field could break Module attribution, Unified Action source resolution, evidence traceability, document lineage, or deletion safeguards.
- **Proposed remediation:** Define canonical `Module_ID` API/data-dictionary fields with table-specific legacy aliases. Preserve `Source_Module` + `Source_Record_ID` as an atomic polymorphic reference with a versioned source-key mapping. Treat JSON ID arrays as typed relationships and migrate their contents explicitly. Keep all ownership, lifecycle, approval, and delete checks.
- **Verification:** TEST fixtures for each supported source domain; missing/duplicate/archived/wrong-project source cases; Change Request → Approval → Baseline chain; document evidence arrays and supersession chain; archive/delete reference blockers; before/after count and ID reconciliation.
- **Status:** Confirmed static relationship patterns and positive controls; live spreadsheet data and runtime behavior not tested. No code or data changed.


## PMS-REL-002 — Issue and Permit Module references may bypass save-time ownership validation

- **Severity:** Medium (data integrity; runtime scope unverified)
- **Area:** Project Controls / foreign-key validation
- **Location:** `Code.gs`, `apiSaveProjectControlRecord()`; `ChangeSet.gs`, `changeSetValidateProjectReferences_()`.
- **Observation:** The shared registry save path calls `changeSetValidateProjectReferences_('risk', pid, cleanRecord)` for all Project Controls registry records containing either `Main_WBS_ID` or `Related_Main_WBS_ID`. The validator checks `Related_Main_WBS_ID` only when its domain is exactly `risk`. The shared registry includes Risks, Issues, and Permits, all of which use `Related_Main_WBS_ID` as an optional Module reference. The inspected save path therefore applies the explicit Module existence/project-ownership check to Risks, but not equivalently to Issues or Permits. Milestones and Deliverables use `Main_WBS_ID`, which is checked by the common path.
- **Potential impact:** An Issue or Permit may be saved with a missing or cross-project Module reference unless another path rejects it. No runtime test or live database inspection has been performed; no corrupt records are known from this finding.
- **Proposed remediation:** Make Module-reference validation table/entity-aware. Validate `Related_Main_WBS_ID` for Risks, Issues, and Permits, and `Main_WBS_ID` for Milestones and Deliverables, against the Module primary ID and same-project ownership. Preserve optional blank-reference behavior and all existing authorization/audit/locking behavior.
- **Verification:** In TEST, test valid same-project, missing, cross-project, and blank optional Module references for each affected registry. Confirm invalid requests fail before writes and audit/database state remains unchanged.
- **Status:** Confirmed static call-path gap; runtime behavior and any existing data impact unverified. No code or data changed.

## PMS-REL-003 — Unified Action “Approvals” source key is ambiguous

- **Severity:** Medium (data-contract / migration risk; not a confirmed runtime defect).
- **Evidence:** `Governance.gs` maps `assertUnifiedActionSource_()` source key `Approvals` to `Change_Approvals / Change_Approval_ID`. Separately, `CONTROLS_REGISTRY_CONFIG` exposes a general `Approvals` register backed by the `Approvals` sheet and `Approval_ID`.
- **Impact:** A UI label or future canonical rename that treats both approval concepts as one may misroute Unified Action source references, break historical links, or confuse reporting.
- **Recommendation:** Introduce distinct canonical source keys (for example, `CHANGE_APPROVAL_STAGE` and `PROJECT_APPROVAL_RECORD`) with explicit legacy mapping. Preserve existing `Approvals` semantics for historical Unified Actions until all stored rows and callers are migrated.
- **Verification:** Create one record in each approval table and confirm the source selector, source resolver, ownership checks, and reporting distinguish them; confirm legacy `Approvals` source rows still resolve to Change_Approvals.
- **Status:** Static source finding; TEST verification pending.


## PMS-REL-004 — Quality Inspection and NCR Activity/Module ancestry is not cross-checked

- **Severity:** Medium (data-integrity risk; not a confirmed incident).
- **Evidence:** `apiSaveQualityInspection()` and `apiCreateQualityNcr()` validate optional Activity_ID using `assertGovernanceActiveExecutionReference_()` and optional WBS_ID using `assertGovernanceWbsReference_()` independently. The Activity helper validates its own Module ancestry but does not compare that Module ID with the separately supplied WBS_ID. NCR can also carry an optional Inspection_ID without visibly deriving and enforcing Activity/Module consistency from the Inspection.
- **Potential impact:** A record may refer to an Activity under one Module and a WBS_ID for another Module in the same Project, weakening cross-module traceability and report correctness.
- **Recommendation:** Resolve Activity ancestry and require any supplied WBS_ID to match. Define and enforce whether NCR execution references must match its linked Inspection.
- **Verification:** In TEST, create two Modules in one Project and attempt mismatched Activity/Module combinations for Inspection and NCR. Confirm rejection; test valid and partial-reference cases.
- **Status:** Static source finding; TEST verification pending.


## PMS-DATA-009 — Team Workload server validation does not enforce the UI's allocation bounds or enum options

- **Severity:** Medium (data-contract consistency; runtime impact not yet tested).
- **Area:** Team Workload / numeric and controlled-vocabulary validation.
- **Location:** `Code.gs`, `apiSaveTeamWorkloadAssignment()`; `index.html` and `Presentation.html`, Team Workload form.
- **Observation:** Both UI templates define Workload Allocation as a whole-number input with `min=0`, `max=200`, and display an over-allocation metric above 100%. The server save path uses a generic non-negative numeric parser and does not visibly enforce integer-only input or the UI maximum of 200. The server also trims `Assignment_Status` without visibly restricting it to the UI values `Active`, `Planned`, `On Hold`, and `Completed`.
- **Potential impact:** Requests that bypass the browser can persist fractional allocations, values above 200, or unrecognized assignment statuses, creating inconsistent utilization and filtering/report behavior. This is a contract gap, not evidence that invalid records currently exist.
- **Recommendation:** Preserve the intentional over-allocation capability. Confirm whether the approved rule is integer 0–200; if so, enforce that rule server-side. Validate Assignment_Status against a dedicated enum and define legacy-value handling. Keep the over-allocation rollup behavior.
- **Verification:** In TEST, submit values 0, 100, 200, 201, fractional values, booleans, blanks, and unknown status strings through the API; confirm the accepted/rejected results and utilization rollups.
- **Status:** UI/server contract mismatch confirmed statically; TEST verification and historical data profiling pending.


## PMS-DOC-002 — Rejected document revision has no visible correction/resubmission path

- **Severity:** Medium (workflow continuity; business policy confirmation required).
- **Area:** Document Control / revision lifecycle.
- **Location:** `Governance.gs`, `apiCreateDocumentRevision()`, `apiSubmitDocumentRevisionForReview()`, `apiRejectDocumentRevision()`; `index.html`, Document Control form/actions.
- **Observation:** A new revision can be created only when the latest existing revision is Approved. A rejected revision remains the latest revision, so the next sequential revision cannot be created. The inspected server endpoints and main UI expose create, submit, approve, and reject operations, but no edit/resubmit action for an existing rejected revision.
- **Potential impact:** If the intended business process is to correct and resubmit rejected content, the document number may become stuck in the normal UI workflow after rejection. This may instead be intentional policy requiring a controlled Administrator intervention; business intent is not yet confirmed.
- **Recommendation:** Ask the Document Control owner to define the rejected-revision path. Possible policies are controlled editing/resubmission of the same revision, or allowing the next sequential revision to supersede a rejected revision while preserving the latest approved predecessor. Do not change the rule until approved; retain all revision and transmittal audit history.
- **Verification:** In TEST, create, submit, reject, and attempt the next revision using only supported UI actions. Confirm the approved business policy and verify that document evidence continues to reference only Approved revisions.
- **Status:** Static server/UI workflow gap confirmed; business policy and TEST verification pending.


## PMS-API-001 — Duplicate API object-schema keys silently override supported request fields

- **Severity:** Medium (versioned API compatibility and contract maintainability).
- **Area:** API gateway / request validation.
- **Location:** `Security.gs`, `API_V2_OBJECT_SCHEMAS_`.
- **Observation:** The object literal declares `apiSaveChangeRequest` twice and `apiRecordChangeApproval` twice. JavaScript silently retains only the later property. The effective later `apiRecordChangeApproval` schema omits the lowercase `status` alias declared by the earlier schema, although the endpoint implementation accepts both `Status` and `status`. The current main UI sends uppercase `Status`, so current UI breakage has not been established.
- **Potential impact:** Versioned API callers using the documented/previously declared lowercase alias can be rejected before the endpoint runs. Duplicate definitions also make future schema edits prone to silent loss of fields.
- **Recommendation:** Consolidate each endpoint into one schema definition containing all intended fields and aliases. Add a zero-cost static test that rejects duplicate top-level keys in request, object, and response schema objects.
- **Verification:** In TEST, dispatch Change Approval with uppercase `Status` and lowercase `status`; verify both supported forms behave consistently after schema consolidation. Test Change Request supporting-document aliases and ensure response contracts remain unchanged.
- **Status:** Duplicate keys and effective alias loss confirmed statically; TEST verification pending.



## PMS-SEC-001 — Portfolio-wide PMO snapshots are not restricted to global viewers

- **Severity:** Medium (cross-project confidentiality; static access-control concern).
- **Area:** PMO snapshots / project authorization.
- **Location:** `Code.gs`, `apiGetSnapshotsAndTemplatesData()`, saved-row filter around lines 8515–8517.
- **Observation:** The endpoint builds a set of assigned Project IDs, but includes any saved snapshot with a blank Project_ID or `PORTFOLIO` unconditionally. The privileged-role gate includes Project Directors, Project Managers, and Assistant Project Managers as well as Administrators; the portfolio-snapshot exception does not require `ctx.isGlobalViewer`.
- **Potential impact:** A privileged user assigned only to selected projects may receive portfolio-wide aggregate budget, committed cost, actual cost, variance, escalation, overdue, and alert metrics. No live snapshot data was accessed and no runtime exposure was reproduced.
- **Recommendation:** Require global portfolio-view authority for `PORTFOLIO` snapshots. Hide or reject blank Project_ID rows unless a documented legacy rule requires otherwise. Project-scoped users should receive only snapshots for Projects in their authorized set.
- **Verification:** In TEST, create portfolio snapshots and Project A/B snapshots. Verify global viewer, A-only manager, and A+B manager each receive only authorized rows.
- **Status:** Confirmed static authorization-filter gap; runtime verification pending.

## PMS-ESC-001 — Escalation enums are not enforced server-side

- **Severity:** Medium (workflow/data consistency).
- **Area:** Escalation controlled vocabulary.
- **Location:** `Code.gs`, `apiUpsertEscalationItem()`; `index.html`, Escalation form.
- **Observation:** The UI offers fixed Source_Type values `MANUAL | BUDGET | SCHEDULE | RESOURCE | PROCUREMENT`, Severity values `CRITICAL | HIGH | MEDIUM`, and Status values `OPEN | ACKNOWLEDGED | IN_ESCALATION | RESOLVED`. The server uppercases/trims values but does not visibly enforce these sets. Any unknown status is counted as open because only RESOLVED is excluded.
- **Potential impact:** Direct API requests can persist unrecognized values, causing inconsistent counts, filters, and reporting. No invalid live records have been established.
- **Recommendation:** Define and enforce an Escalation-specific enum/state machine. Keep it separate from other workflow status vocabularies.
- **Verification:** TEST every allowed value plus blank/unknown values through the API; verify state counts and rejection behavior.
- **Status:** Confirmed static validation gap; TEST verification pending.

## PMS-DATA-010 — Digest trigger configuration silently coerces invalid fields

- **Severity:** Medium (configuration correctness / API contract).
- **Area:** Scheduled PMO digest.
- **Location:** `Code.gs`, `readPhase17Config_()` and `apiSaveDigestTriggerConfig()`; `Security.gs`, request schema.
- **Observation:** The save path uses `Boolean(p.enabled)`, defaults every frequency other than exact `DAILY` to `WEEKLY`, and converts/clamps `hourOfDay` with `Number()`. The gateway schema accepts a generic object and does not declare nested field types or frequency enum. For example, a non-empty string `"false"` is truthy.
- **Potential impact:** Malformed direct API values can unexpectedly enable or alter a scheduled trigger. No incorrect installed trigger has been established.
- **Recommendation:** Define strict nested fields: boolean enabled, `DAILY | WEEKLY`, integer hour 0–23, validated recipient list, and explicit portfolio/project scope. Reject invalid values; preserve current lock, trigger protection, and rollback.
- **Verification:** TEST boolean/string boolean, invalid frequency, hours -1/0/23/24/fractional, malformed recipients, and unauthorized project scope. Confirm rejected requests do not change properties or triggers.
- **Status:** Confirmed static contract weakness; TEST verification pending.

## PMS-OPS-001 — Scheduled digest dispatch is not visibly recorded in audit history

- **Severity:** Low to Medium (governance traceability).
- **Area:** Scheduled PMO digest.
- **Location:** `Code.gs`, `runScheduledPmoDigestTrigger_()` and `getPhase17History_()`.
- **Observation:** Manual `apiDispatchPmoDigestEmail()` writes a `SEND_PMO_DIGEST` audit event. The scheduled path calls `MailApp.sendEmail()` directly and does not visibly write a matching dispatch event, while the history reader searches the audit log for `SEND_PMO_DIGEST`.
- **Potential impact:** Scheduled sends may not appear in digest history or the governance audit trail.
- **Recommendation:** Record a distinct scheduled-send event with trigger identity, scope, recipients, timestamp, outcome, and error; do not store the digest body.
- **Verification:** TEST successful and failed scheduled sends and confirm one auditable event per attempt without duplicate sends on retry.
- **Status:** Confirmed static traceability gap; TEST verification pending.


## PMS-SETUP-002 — Fresh-database bootstrap changes the executing script project's trusted-admin allowlist

- **Severity:** High (administrative access boundary / environment isolation).
- **Area:** Fresh database Administrator bootstrap.
- **Location:** `FreshDatabaseAdminBootstrap.gs`, `initializeFirstAdministratorForSpreadsheet_()`; `Security.gs`, `setTrustedAdminEmails_()`.
- **Observation:** Successful fresh-database bootstrap appends the initial administrator emails to the allowlist returned by `getTrustedAdminEmails_()` and writes it through `PropertiesService.getScriptProperties()`. Script Properties belong to the executing Apps Script project, not the target spreadsheet.
- **Potential impact:** If the helper is run from an existing production Apps Script project while targeting a separate fresh spreadsheet, it can also grant the new administrators trusted-admin status in the executing production project. No bootstrap was executed and no live allowlist was inspected.
- **Recommendation:** Use a dedicated new/TEST Apps Script project or an explicit Script ID/environment guard; separate target database bootstrap identity from the existing app's trusted-admin property. Reject production Script IDs before writes and require explicit confirmation of both Script ID and spreadsheet ID.
- **Verification:** In isolated TEST projects, compare pre/post allowlists and prove only the intended TEST project's property changes; verify production Script ID is rejected. Test rollback.
- **Status:** Confirmed static cross-resource side effect; no live state changed.

## PMS-SETUP-003 — TEST initializer lacks an independent production spreadsheet deny-list

- **Severity:** Medium to High (destructive initialization target selection; currently masked).
- **Area:** Fresh database initialization.
- **Location:** `FreshDatabaseInitializer.gs`, `initializeConfiguredBlankTestDatabase()`.
- **Observation:** The function checks the TEST spreadsheet property, owner, blank-sheet state, and refuses only when the target equals the currently bound database ID. It does not independently compare against a configured production spreadsheet ID or require an explicit TEST environment marker / expected TEST Script ID.
- **Current mitigating control:** The checked-in schema manifest is currently non-authoritative and has pending storage alignment, so `validateFreshDatabaseManifest_()` blocks the initializer before it can proceed.
- **Potential impact:** If manifest authority is later approved, a misconfigured TEST property could point to a production spreadsheet not equal to the current binding property and pass the target-selection checks if the target is blank.
- **Recommendation:** Fail closed unless explicit TEST environment, TEST Script ID, TEST spreadsheet ID, and independent production spreadsheet deny-list all agree. Apply equivalent safeguards to bootstrap, import, and reset.
- **Verification:** TEST missing/wrong environment, Script ID mismatch, TEST ID equal to production ID, missing production ID, and bound-ID mismatch; confirm no writes occur.
- **Status:** Confirmed static guard gap; currently blocked by manifest authority.

## PMS-DIAG-001 — Legacy WBS diagnostic hard-codes a Project ID and logs a full sample record

- **Severity:** Low to Medium (diagnostic hygiene / potential exposure in execution logs).
- **Area:** Legacy diagnostics.
- **Location:** `WbsDiagnostic.gs`, `diagnoseWbsData()`.
- **Observation:** The editor function hard-codes `PRJ-BSCS`, reads the configured database, and logs a full JSON sample row or available Project IDs. The diagnostic function names have no textual references elsewhere in the inspected source files; manual editor/runbook use remains possible.
- **Potential impact:** Accidental execution against the configured database can place full row data and Project identifiers in Apps Script execution logs. The fixed Project ID may be stale or unrelated to TEST.
- **Recommendation:** Parameterize and TEST-gate the utility; log only approved non-sensitive fields and aggregate counts. Classify as a diagnostic candidate, not safe-to-delete, until editor instructions and operator runbooks are checked.
- **Verification:** Run only against a disposable TEST copy; prove invalid/missing Project IDs fail closed and logs contain only approved summary fields.
- **Status:** Confirmed static behavior; no diagnostic executed.


## PMS-API-002 — Eight allowlisted endpoints have no declared response schema

- **Severity:** Medium (API contract consistency and regression detection).
- **Area:** Versioned API gateway response validation.
- **Location:** `Security.gs`, `API_V2_RESPONSE_SCHEMAS_` and `validateApiV2Response_()`.
- **Observation:** The validator returns true when no endpoint response schema exists. Static comparison found eight private allowlisted endpoints without a declared response schema: `apiAdminResetPassword`, `apiReconcileChangeSetJournal`, `apiDeleteFinancialItem`, `apiDeleteProcurementItem`, `apiDeleteProjectControlRecord`, `apiDeleteTeamWorkloadAssignment`, `apiDeleteWeeklyReport`, and `apiLoginWithGoogleCredential`.
- **Potential impact:** These endpoints receive generic gateway wrapping but lack endpoint-specific success-payload shape/type validation.
- **Recommendation:** Add response contracts or explicit reviewed exemptions with reasons. Keep authentication secrets and tokens out of responses.
- **Verification:** Static test that every allowlisted endpoint has a response contract or exemption; unit tests for missing fields and incorrect types.
- **Status:** Confirmed static coverage gap; runtime impact not tested.


## PMS-API-003 — Response validation can intercept legacy failure envelopes before normalization

- **Severity:** Medium (conditional compatibility and retry-state risk)
- **Area:** API response contract / durable idempotency
- **Location:** `Security.gs`, `validateApiV2Response_()`, `apiDispatchV2()`, and `dispatchIdempotentMutationV2_()`.
- **Observation:** For endpoints with response schemas, `validateApiV2Response_()` requires `success === true` and throws for a returned failure object. The non-idempotent gateway calls this validator before the later branch that explicitly normalizes legacy `success === false` results. The durable idempotency path also validates the returned result inside its mutation try/catch; a validation exception can be handled as an uncertain mutation outcome and move the ledger entry to `INDETERMINATE`.
- **Potential impact:** If a schema-covered endpoint returns a legacy failure object instead of throwing, the gateway may replace the intended business error with a malformed-success error. For keyed mutations, a known business rejection may be treated as an indeterminate outcome and automatic replay blocked. This is a conditional static risk; current endpoint return-shape frequency and runtime impact have not been established.
- **Proposed remediation:** Validate success payloads only for successful results; separately validate and preserve the common failure envelope. In the idempotency path, distinguish known pre-mutation business rejection from exceptions where the mutation outcome is genuinely uncertain. Preserve indeterminate blocking for uncertain outcomes.
- **Verification:** Inventory return shapes for all schema-covered endpoints. Test valid success, returned legacy failure, thrown error, malformed response, and keyed mutation replay/reconciliation in an isolated TEST project. Confirm original controlled error codes/messages reach the client.
- **Status:** Confirmed static control-flow mismatch; affected endpoint frequency and runtime impact not yet established. See [34 — API Failure Envelope and Idempotency Boundary Review](34_API_FAILURE_ENVELOPE_AND_IDEMPOTENCY_BOUNDARY_REVIEW.md).


## PMS-API-004 — PMO digest email dispatch has no visible duplicate-send protection

- **Severity:** Medium (operational side-effect / retry risk).
- **Area:** API reliability / PMO digest dispatch.
- **Location:** `Code.gs`, `apiDispatchPmoDigestEmail()`.
- **Observation:** The endpoint sends the email through MailApp/GmailApp before writing the audit event. If audit persistence fails, it still returns success with an audit warning. No durable dispatch request ID, content fingerprint, or send-state journal is visible in the function.
- **Potential impact:** If the email provider accepts a message but the Apps Script execution or client response is lost, a caller retry can send a duplicate digest. Audit logging occurs after sending and does not prevent duplicate delivery.
- **Proposed remediation:** Define a dispatch identity and durable Prepared/Sent/Failed/Unknown lifecycle before implementing retry protection. Scope it to actor, recipients, project/portfolio, digest period, and content fingerprint. An ambiguous provider outcome must require reconciliation rather than automatic resend. Do not promise exactly-once email delivery.
- **Verification:** Use a controlled TEST recipient or mail sink. Simulate failure before send, after provider acceptance, and during audit persistence; verify same dispatch ID cannot silently send twice.
- **Status:** Confirmed static absence of visible duplicate-send protection; runtime retry behavior not tested.

## PMS-API-005 — Mutation exception inventory contains endpoints that are not unprotected mutations

- **Severity:** Low (audit classification correction).
- **Area:** API contract / idempotency inventory.
- **Observation:** Follow-up inspection established that `apiApplyApprovedChangeSet()` has domain-level replay protection through a locked, fingerprinted Change Set Journal; `apiToggleUserStatus()` accepts an explicit Boolean `setActive` target rather than flipping state; and `apiSaveProjectWbsDepth()` currently returns a fixed-depth compatibility response without a visible write.
- **Potential impact:** Treating these endpoints as ordinary non-idempotent mutations could lead to unnecessary or behavior-changing refactors.
- **Proposed remediation:** Classify by actual behavior, not endpoint name. Preserve the Change Set Journal. Treat user status as an explicit set-state command and retain compatibility until callers are migrated. Treat project WBS depth as a compatibility/no-op endpoint until callers are retired.
- **Verification:** TEST repeat calls and inspect audit/timestamp side effects; trace all frontend and indirect callers before any rename or removal.
- **Status:** Confirmed static classification correction; runtime behavior and caller retries not tested.


## PMS-API-005 — Mutation exception inventory needs behavior-based classification

- **Severity:** Low (audit classification correction).
- **Area:** API contract / idempotency inventory.
- **Observation:** Follow-up inspection established that `apiApplyApprovedChangeSet()` has domain-level replay protection through a locked, fingerprinted Change Set Journal; `apiToggleUserStatus()` accepts an explicit Boolean `setActive` target rather than flipping state; and `apiSaveProjectWbsDepth()` currently returns a fixed-depth compatibility response without a visible write.
- **Potential impact:** Treating these endpoints as ordinary non-idempotent mutations could lead to unnecessary or behavior-changing refactors.
- **Proposed remediation:** Classify by actual behavior, not endpoint name. Preserve the Change Set Journal. Treat user status as an explicit set-state command and retain compatibility until callers are migrated. Treat project WBS depth as a compatibility/no-op endpoint until callers are retired.
- **Verification:** TEST repeat calls and inspect audit/timestamp side effects; trace all frontend and indirect callers before any rename or removal.
- **Status:** Confirmed static classification correction; runtime behavior and caller retries not tested.


## PMS-DATA-011 — Project Controls status dropdowns are not visibly enforced by server-side per-field enum contracts

- **Severity:** Medium (data consistency and reporting reliability).
- **Area:** Project Controls registries and operational records.
- **Observation:** The UI declares per-field dropdown options for Milestones, Deliverables, Permits, Risks, Issues, and general Approvals. The shared Project Controls save path stores generic field strings without visibly validating each status against the matching registry's allowed set. Operational save paths also trim/default fields such as Delivery_Status, Financial_Status, and Team Workload Assignment_Status without a complete per-field enum contract in the inspected functions.
- **Potential impact:** API callers may persist values outside the UI lists. Dashboards/reports use differing exact, case-normalized, and alias comparisons, so unknown values may be omitted or misclassified.
- **Proposed remediation:** Define a versioned, table-specific server enum registry; preserve explicit legacy aliases; keep display labels separate; and update reporting/filter normalization together. Do not combine separate workflows or the two distinct Assignment_Status meanings.
- **Verification:** TEST valid/invalid direct API and UI submissions, historical aliases, dashboards, filters, and reports. No invalid payload was submitted during this audit.
- **Status:** Confirmed static absence of visible per-field enum enforcement in inspected save paths; end-to-end acceptance not tested.
## PMS-DATA-012 — Quality NCR severity is not visibly enforced server-side

- **Severity:** Medium (data-contract consistency risk).
- **Area:** Quality Management / controlled vocabulary / API validation.
- **Evidence:** The Quality NCR form in `index.html` offers `Minor`, `Major`, and `Critical`. Its submit handler passes the selected value to `apiCreateQualityNcr()`. In `Governance.gs`, the server normalizes `input.Severity` as generic required text and does not visibly enforce the three UI values.
- **Potential impact:** Direct API callers or integrations may persist unsupported severity values; dashboards, filters, escalation logic, and reports may omit or misclassify NCRs.
- **Recommendation:** Confirm the approved vocabulary, inventory historical values and readers, then enforce a server-side allowlist and API schema while preserving verified aliases. Do not infer an enum for the free-text `Inspection_Type` or `Action_Type` fields from their placeholders.
- **Verification:** In TEST, test all allowed values and invalid direct API values, then inspect historical compatibility and every severity consumer. No invalid value was submitted during this audit.
- **Status:** Confirmed static absence of visible per-field enum enforcement in the inspected save function; runtime and historical-data verification pending.



## PMS-DATA-013 — Progress Log date is not visibly validated as a real date-only value

- **Severity:** Medium (data integrity and reporting risk).
- **Area:** Progress / date semantic contract / API validation.
- **Evidence:** The Daily Progress Log UI uses a required HTML date input, but `apiSaveProgressLog()` accepts `payload.Log_Date` through generic string normalization and does not visibly parse and validate a real `YYYY-MM-DD` date.
- **Potential impact:** Direct API callers or future integrations may store malformed or impossible dates, affecting chronology, reporting, and Activity actual-date synchronization.
- **Recommendation:** Define `Log_Date` as a strict date-only value and validate real `YYYY-MM-DD` dates server-side. Preserve default-to-today only when the field is genuinely omitted if that behavior is confirmed. Do not impose future/past restrictions without business approval.
- **Verification:** In TEST, validate leap days, impossible dates, malformed strings, timestamps, blank/omitted values, and downstream report/synchronization behavior.
- **Status:** Confirmed static absence of visible strict date validation; runtime and historical data not inspected.



## PMS-SEC-002 — Client presentation bearer tokens are returned by a view-level options endpoint

- **Severity:** Low–Medium (least-privilege / share-link confidentiality).
- **Area:** Client presentation access control.
- **Evidence:** `apiGetPresentationScopeOptions()` requires a privileged management role and `Projects:view`, then returns `shareToken` and `shareUrl` for every non-archived deck in the project. Deck generation itself requires `Projects:edit`.
- **Potential impact:** A privileged user who can view the project but lacks presentation-publish/edit authority can retrieve bearer tokens and redistribute public deck links. Whether this is an authorization defect depends on intended project-manager policy.
- **Recommendation:** Confirm intended share-link management policy. Prefer returning deck metadata to view-only users and returning tokens/URLs only to users with explicit presentation-management or project-edit permission. Consider audited revoke/rotate behavior if required.
- **Verification:** In TEST, compare view-only and edit/publish users; verify returned fields, archived deck handling, token uniqueness, and revocation behavior.
- **Status:** Confirmed static response-field exposure; policy decision and runtime verification pending.


## PMS-WKR-001 — Weekly Report period and submission attribution are not consistently enforced

- **Severity:** Medium (reporting integrity; static finding).
- **Area:** Weekly Reports / period data contract / audit attribution.
- **Evidence:** `apiSaveWeeklyReport()` requires only one of `Reporting_Week` or `Reporting_Period` to be nonblank and stores both as strings. The UI uses free-text inputs. The inspected server path does not visibly validate the period syntax, reconcile week/year with the date range, reject duplicate/overlapping periods, or define one-report-per-project/Module/week uniqueness. Every update also replaces `Submitted_By` with the current editor and resets `Submission_Date`.
- **Potential impact:** Inconsistent weekly grouping, duplicate reports, unreliable dashboards/exports, and loss of original submission attribution after edits.
- **Recommendation:** Define the canonical week key and validated date-only period, decide whether uniqueness is scoped by Project alone or Project + Module, and distinguish original submission identity/time from last-updated identity/time. Preserve the existing report narrative fields and legacy Module mapping.
- **Verification:** TEST valid/invalid week labels, date ranges, ISO week-year boundaries, duplicates/overlaps, project-wide versus Module-scoped reports, edits by a different authorized user, and dashboard/export behavior.
- **Status:** Confirmed static validation/attribution behavior; business policy, runtime, and historical-data verification pending.


## PMS-SEC-003 — Project assignment identity uses an ambiguous User_ID-or-email match

- **Severity:** High (potential cross-account project-scope inheritance; affected stored rows not inspected).
- **Area:** Authentication / Project_Assignments / authorization.
- **Evidence:** `buildAuthenticatedUserContext_()` in `Security.gs` includes an assignment when either `User_Email` matches the authenticated user's email or a nonblank `User_ID` matches the user ID. `getUserAssignedProjectIds_()` and `syncUserProjectAssignments_()` in `Code.gs` use the same OR-style identity match. The central permission check trusts the resulting assigned project ID list.
- **Potential impact:** A conflicting row whose nonblank `User_ID` belongs to one account but whose `User_Email` matches another account can be treated as an assignment for both identities. Email-based synchronization can also select/update an active row whose populated `User_ID` points to a different account. This is conditional on such a row existing; live assignment data was not inspected.
- **Recommendation:** Treat `User_ID` as authoritative whenever populated. Permit email fallback only for legacy rows with genuinely blank `User_ID`, and only when the email resolves to exactly one active user. If populated identity fields disagree, fail closed and surface a data-repair conflict; do not silently adopt or rewrite the row. Use one shared resolver across authentication, synchronization, administration, migration, and reporting.
- **Verification:** TEST matching ID/email, blank-ID legacy email-only rows, mismatched populated ID/email, duplicate emails/IDs, duplicate active user/project rows, email changes, deactivation/reactivation, and assignment-history preservation. Confirm no mismatched row grants access or is rewritten.
- **Status:** Confirmed static identity-resolution ambiguity; actual data exposure and runtime impact remain unverified. See [45 — P0 Identity, Authorization, Project Assignment, and Audit Contract Review](45_P0_IDENTITY_AUTHORIZATION_ASSIGNMENT_AUDIT_REVIEW.md).

## PMS-AUDIT-002 — User administration audit events do not capture the assignment changes they describe

- **Severity:** Medium (auditability / access-history reconstruction).
- **Area:** User administration / Project_Assignments / Audit_Logs.
- **Evidence:** User creation, update, and deactivation write user-level audit events whose before/after values are user profiles. Update/deactivation reasons mention project assignment changes, but the event payload does not contain exact assignment IDs and before/after states. `Project_Assignments` has `Assigned_By`, `Assigned_At`, and `Last_Updated`, but no `Updated_By`; the inspected assignment lifecycle updates do not create a separate actor-attributed event for each changed Assignment_ID.
- **Potential impact:** The audit proves a user-administration operation occurred but cannot reliably reconstruct which Project_ID assignments were added or revoked, their previous states, or the actor responsible for each transition.
- **Recommendation:** Define an append-only assignment event/audit contract keyed by `Assignment_ID`, with actor, timestamp, action, Project_ID, prior/new lifecycle state, reason, and operation correlation. Preserve `Assigned_By` as original creator rather than overwriting it.
- **Verification:** In TEST, create a user with multiple projects, add/remove assignments, change email/role, deactivate/reactivate, and force rollback. Verify committed transitions are attributable and rolled-back transitions leave no false committed event.
- **Status:** Confirmed static gap between assignment mutations and user-level audit payloads; runtime audit completeness and retention policy remain unverified. See [45 — P0 Identity, Authorization, Project Assignment, and Audit Contract Review](45_P0_IDENTITY_AUTHORIZATION_ASSIGNMENT_AUDIT_REVIEW.md).


## PMS-SEC-004 — Public schema-migration wrapper is outside the authenticated API guard

- **Severity:** High (potential unauthenticated maintenance execution; deployment access determines exposure).
- **Area:** Apps Script RPC surface / database migration / authorization.
- **Evidence:** `Database.gs` exposes public `runPMSecurityMigration()`, which directly calls `runPMSecurityMigration_()`. The implementation creates a Drive backup and performs additive schema changes, legacy assignment backfill, and permission seeding against the configured master spreadsheet. `Security.gs` installs authentication wrappers only for functions in `PMS_API_ALLOWLIST_`; `runPMSecurityMigration` is not in that allowlist and has no editor-identity, trusted-Administrator, TEST environment, TEST Script ID, or TEST spreadsheet target check.
- **Potential impact:** Public Apps Script functions may be callable from a browser through `google.script.run` unless private (trailing underscore) or otherwise protected. If the deployed web app exposes this project to a caller and executes as an identity with database/Drive write access, a caller may invoke the migration outside its intended editor-only workflow. The migration is additive rather than a database reset, but it can create a backup, add sheets/columns, backfill project assignments, and seed permission rows in the configured database. Actual deployment access and execution identity were not inspected; exploitation is not established.
- **Recommendation:** Remove the public browser-callable wrapper or enforce an editor-only active/effective identity check and independently verified TEST Script ID + TEST spreadsheet ID + production deny-list. Keep the implementation private. Inventory every public maintenance/configuration function; comments and naming are not access controls.
- **Verification:** In a separate TEST project, inventory all public functions and test direct `google.script.run` access as unauthenticated, ordinary user, project manager, and trusted Administrator. Confirm maintenance functions are unreachable from browser RPC and editor-only functions reject non-owner identities. Verify migration target identity before any test execution. Do not invoke this function in the current or production project.
- **Status:** Confirmed static absence of authentication/TEST guard and exclusion from the API allowlist; browser reachability and impact depend on deployment settings and remain unverified. See [46 — P0 Maintenance Entry Points, System Settings, and Technical Ledger Review](46_P0_MAINTENANCE_ENTRYPOINTS_AND_TECHNICAL_LEDGER_REVIEW.md).


### PMS-DB-003 follow-up evidence — Project foreign-key and Sub-Task ID coverage

The focused hierarchy review also confirmed that `DatabaseSchemaAudit.gs` does not load the Projects table while checking hierarchy ancestry. It therefore does not independently prove that every Module has a nonblank `Project_ID` referencing an existing Project. The Sub-Task check validates its Task parent and ancestry but does not independently reject a blank/duplicate Sub-Task primary `Task_ID`. Keep these within PMS-DB-003 rather than creating duplicate findings. The progress calculator's uniqueness checks apply only to the project-scoped rows passed to it and do not replace a whole-database diagnostic. See [47 — Core Execution Hierarchy ID and Parent Contract Review](47_CORE_EXECUTION_HIERARCHY_ID_AND_PARENT_CONTRACT_REVIEW.md).

## PMS-DATA-014 — Execution child numeric normalizer accepts coercible booleans and whitespace

- **Severity:** Medium
- **Area:** Hierarchy data validation
- **Location:** `Code.gs`, `normalizeExecutionChildPayload_()`, used by current Task and Sub-Task save paths.
- **Observation:** Numeric fields are converted with `Number(value)`; the optional-field skip checks only `undefined` and the exact empty string. Boolean values therefore convert to 0/1 and whitespace-only strings convert to 0. Sequence is also treated as a generic nonnegative number rather than a strict integer.
- **Potential impact:** Invalid API payload types may be persisted as legitimate numeric values; integer semantics can be violated.
- **Proposed remediation:** Use field-specific strict integer/decimal parsers. Reject booleans, whitespace-only values, fractions for integer fields, NaN/Infinity, and out-of-range values. Do not set quantity precision or weight limits without owner decisions.
- **Verification:** TEST negative cases for booleans, whitespace, fractions, boundaries, and valid zero/positive values.
- **Status:** Confirmed static validation weakness; no runtime or live data test.

## PMS-DATA-015 — Module, Activity, Task, and Sub-Task status fields lack save-path enum enforcement

- **Severity:** Medium
- **Area:** Hierarchy workflow validation
- **Location:** `Code.gs`, `apiSaveMainWbs()`, `apiSaveActivity()`, `apiSaveSubActivity()`, `apiSaveTask()`.
- **Observation:** These save paths store trimmed caller-supplied Status text with a default. The reviewed functions do not invoke entity-specific allowed-value validators. Project_Status is separately validated.
- **Potential impact:** Direct API callers can potentially store status values not offered by the current UI; downstream workflow/report behavior may be inconsistent.
- **Proposed remediation:** Define separate versioned status vocabularies and transition rules for each entity. Preserve legacy aliases and historical readability. Do not merge unrelated workflow state machines.
- **Verification:** TEST each allowed key, legacy alias, unknown key, casing variation, and transition.
- **Status:** Confirmed static save-path gap; runtime acceptance not tested.

## PMS-DATA-016 — Project and hierarchy date-only values are not consistently validated at save boundaries

- **Severity:** Medium
- **Area:** Data integrity / schedule
- **Location:** Project and hierarchy create/update save paths in `Code.gs`.
- **Observation:** The reviewed paths commonly trim and store date fields as strings. A shared strict real `YYYY-MM-DD` validator is not consistently applied to all persisted date-only fields.
- **Potential impact:** Malformed, impossible, locale-formatted, or timestamp values may enter date-only columns and be interpreted inconsistently by scheduling and reports.
- **Proposed remediation:** Use one strict date-only parser and keep timestamps separate. Confirm date ordering, blank semantics, and timezone policy before adding cross-field constraints.
- **Verification:** TEST leap days, impossible dates, malformed strings, timestamps, blanks, and valid dates.
- **Status:** Confirmed static validation gap; no live data examined.

## PMS-DATA-017 — Module Sequence accepts permissive numeric fallback

- **Severity:** Medium
- **Area:** Hierarchy ordering
- **Location:** `Code.gs`, `apiSaveMainWbs()`, `Sequence: Number(payload.Sequence) || 0`.
- **Observation:** Sequence is not parsed as a strict nonnegative integer. Coercible values and fractions can be accepted; invalid/falsy values collapse to zero.
- **Potential impact:** Ambiguous or duplicate ordering values can be stored.
- **Proposed remediation:** Define integer range, blank/default policy, and uniqueness scope, then validate at the server boundary while preserving historical values.
- **Verification:** TEST booleans, whitespace, fractions, negative values, blank, duplicate sequence, and valid integers.
- **Status:** Confirmed static validation weakness.

## PMS-DATA-018 — Project configuration and descriptive fields have incomplete semantic validation

- **Severity:** Medium
- **Area:** Project data contract
- **Location:** `Code.gs`, `apiCreateProject()` and `apiUpdateProject()`.
- **Observation:** Project creation coerces/clamps WBS_Hierarchy_Depth rather than requiring a strict integer; Currency is stored as trimmed text with default USD; Progress_Method, Project_Health, and Priority are not all checked against field-specific enumerations in the reviewed save paths. Monetary fields are nonnegative but field-specific precision/rounding is not established there.
- **Potential impact:** Unsupported currency identifiers, unrecognized configuration values, and inconsistent numeric representations may be stored.
- **Proposed remediation:** Add strict integer parsing, a versioned local currency allowlist, separate approved catalogues for each controlled field, and explicit money precision/rounding rules. No network or paid dependency.
- **Verification:** TEST supported/unsupported values, numeric boundaries, blank/default behavior, and historical compatibility.
- **Status:** Confirmed static contract gaps; business decisions remain open.



## UI-to-server parity evidence — Document 51

Document 51, `51_PROJECT_EXECUTION_UI_SERVER_VALIDATION_PARITY_REVIEW.md`, compares the visible Project, Module, and Activity form controls with the API object schemas and previously reviewed save paths. It adds UI evidence and acceptance direction to existing findings; it does **not** open a duplicate finding:

- **PMS-DATA-014:** Task/Sub-Task and hierarchy numeric coercion remains a server-side concern; HTML number inputs and their step settings are not a substitute for strict field parsers.
- **PMS-DATA-015:** Module and Activity forms expose Not Started, In Progress, Completed, and Delayed, while their API schema Status fields remain generic strings. Task and Sub-Task options still require complete dynamic-form inventory and owner confirmation.
- **PMS-DATA-016:** Project and hierarchy date inputs submit strings; strict real date-only validation must be enforced server-side.
- **PMS-DATA-017:** Module Sequence is represented in the API schema as a broad number; server coercion/default behavior remains insufficient for an integer contract.
- **PMS-DATA-018:** Project Currency is free text in the UI, while project configuration needs an approved supported-code and semantic validation contract.

The HTML `required`, `step`, `min`, `max`, and select-option constraints are client-side only. Direct API calls must be tested independently. No runtime defect was reproduced and no source code was changed.


## Hierarchy status reader trace — Document 52

Document 52, `52_PROJECT_EXECUTION_STATUS_VOCABULARY_AND_READER_TRACE.md`, extends PMS-DATA-015 with downstream compatibility evidence:

- Project status has an explicit server allowlist; keep this distinct from execution-node statuses.
- Module and Activity forms offer `Not Started`, `In Progress`, `Completed`, and `Delayed`, while reviewed save paths normalize/default text without equivalent entity-specific allowlist enforcement.
- Task and Sub-Task use a shared dynamically rendered status control; its full option and edit-mode inventory remains pending.
- Daily Progress Log eligibility permits Activity `Not Started` or `In Progress` and excludes `Completed` and `Closed`.
- Progress synchronization can set Activity status to `Completed` at 100% or `In Progress` above zero. This system-generated transition must be preserved.
- One reader treats `Closed` as ineligible for Activity selection even though the visible Activity form does not offer `Closed`; prevalence in historical data is unknown.

No new independent finding is opened. Runtime data was not inspected and no source code was changed.


## Task/Sub-Task form and test-design evidence — Document 53

Document 53, `53_TASK_SUBTASK_FORM_INVENTORY_AND_STATIC_TEST_SPECIFICATION.md`, completes the initial dynamic form inventory in both HTML templates and defines a proposed Node.js built-in-only offline static test suite. It records the shared Task/Sub-Task controls, parent mapping, edit-mode population, legacy compatibility behavior, and the record-save-then-dependency-update partial-success boundary.

**Open data-contract decision:** The shared form sends `Sequence: ''` for both Task and Sub-Task and exposes no Sequence input. This is not classified as a defect until the owner decides whether Sequence is optional, system-generated, derived, or user-managed. If user-managed, its integer and ordering semantics must be specified first.

The static test suite is a specification only: no test runner was added, no tests were executed, and no passing result is claimed. This adds evidence and an open decision to the data dictionary; it does not create a new confirmed finding.


## Technical ledger schema-validation candidate — PMS-LEDGER-001

**Title:** Change Set Journal header validation is presence-based while API Request Ledger validation is exact-order based.

**Evidence:** Document 56 maps the source in ChangeSet.gs and Security.gs. Change Set Journal schema assertion requires all 17 named headers to appear, but does not enforce exact order or reject extra/duplicate names. API Request Ledger validation requires exactly 13 headers in exact order. The runtime manifest declares exact ordered headers for both tables.

**Potential impact:** A reordered, duplicated, or extended Change Set Journal header row may pass the Change Set schema assertion even though object mapping and writer behavior may depend on the shared table reader. This could create ambiguity or silently mis-map fields, but no live sheet or runtime failure was observed.

**Classification:** Static contract inconsistency / candidate; not yet a confirmed runtime defect.

**Required next evidence:** Trace generic record-object mapping, initializer/migration, backup/export/import/restore and any intentional extension-column compatibility. Then decide whether both technical ledgers must enforce exact ordered parity and add offline negative tests. Do not change schema or source before that review and TEST approval.
undefined

## PMS-LEDGER-001 superseding clarification — Documents 57–58

This section supersedes the earlier candidate wording immediately above that suggested exact-order Change Set Journal validation should be adopted. Document 57 shows that the presence-based check is consistent with an additive migration helper that appends missing fields while preserving legacy column order. Exact-order enforcement is not recommended without a versioned migration and compatibility review.

The refined PMS-LEDGER-001 concerns duplicate physical header names: the additive helper does not reject duplicates; getTableRecords_ maps later duplicates over earlier object properties; ID lookup uses the first physical occurrence. This is a confirmed source-level validation gap but not evidence of live duplicate headers or runtime corruption. Document 57 records reset/import treatment. Document 58 adds no new independent hierarchy defect and strengthens existing naming/data-contract findings.


## UI/progress reader checkpoint — Document 59

Document 59 records the static caller comparison for index.html and Presentation.html, the child form's record-then-dependency save boundary, the missing Assigned_To_User_ID payload despite server/schema support, the Activity edit-mode template difference, and the progress engine's five methods and compatibility path. These remain owner-decision/test items, not confirmed defects. No source code was changed and no browser/runtime test was run.


## PMS-DATA-019 — Project creation timestamp precision inconsistency

**Title:** Project creation writes date-only strings into timestamp-semantic creation/assignment fields.

**Evidence:** Code.gs apiCreateProject computes date-only nowDate and timestamp nowTs. It writes Project.Created_At, creator Project_Assignments.Assigned_At and Assignment_Date using nowDate; Updated_At and Last_Updated use nowTs. Other Project_Assignments writers and legacy migration use getNowTimestamp_() for Assigned_At/Assignment_Date. Database.gs formatDatabaseCellValue_ classifies headers ending _At as timestamps and explicitly classifies Assignment_Date as a timestamp.

**Impact:** Project creation loses time-of-day precision for creation/assignment attribution and creates inconsistent field representations across assignment creation paths. Sorting, elapsed-time reporting and audit chronology may be less precise.

**Classification:** Confirmed source-level type inconsistency; no live rows inspected and no runtime failure reproduced.

**Required action:** Confirm timestamp semantics and whether Assigned_At/Assignment_Date are distinct fields. Correct only after TEST validation and explicit approval. Preserve historical date-only rows without inventing a time.


## Project reader and archive policy checkpoint — Document 61

Document 61 records Project reader/export scope and archive behavior. The Project Register Edit action remains available for archived rows shown to privileged users, and apiUpdateProject has no visible archived-state guard. This is an unresolved lifecycle policy decision, not a confirmed defect. Client-deck summary is explicitly allowlisted; portfolio CSV export is broader but permission-gated and audited. No source or runtime changes were made.


## Progress reporting policy checkpoint — Document 62

Document 62 records the current Activity-only Daily Progress Log model and the leaf-Activity synchronization guard. Team Members can submit logs but cannot apply them; child Tasks/Sub-Tasks are edited through privileged WBS APIs. H-DEC-11 requires owner direction on whether Team Members should report progress against child execution nodes. This is not yet classified as a defect because the intended operating policy is unknown.


## PMS-REL-005 — Quality Acceptance WBS reference may not match execution-node ancestry

**Title:** Quality Acceptance independently validates WBS_ID and execution node but does not compare their Module ancestry.

**Evidence:** Governance.gs `apiRecordQualityAcceptance` resolves Activity/Task/Sub-Task ownership and ancestry, and separately calls `assertGovernanceWbsReference_` for a supplied WBS_ID. The reviewed writer does not compare the supplied WBS_ID to the resolved execution node's Main_WBS_ID. EVM.gs `evmValidateEvidenceReferences_` later requires WBS_ID to match execution node Module ancestry when the acceptance is used as an EVM source.

**Impact:** A Quality Acceptance can be stored and consumed by Accepted Quantity-Based Accomplishment progress rollup with an inconsistent WBS_ID, but later fail EVM source-acceptance validation. This creates inconsistent cross-module relationships and a latent reconciliation failure.

**Classification:** Confirmed source-level validation gap; no live mismatched acceptance or runtime failure observed.

**Required action:** Add a parity assertion in the Quality Acceptance contract when WBS_ID is supplied, after confirming legacy data expectations. Add negative tests for Activity, Task and Sub-Task each paired with a different same-Project Module. No source change until TEST and explicit approval.


## Project assignment identity/lifecycle expansion — Document 64

Document 64 expands PMS-SEC-003 across Security.gs and Code.gs: buildAuthenticatedUserContext_, getUserAssignedProjectIds_, syncUserProjectAssignments_, apiUpdateUser and apiDeactivateUser use User_ID OR email matching; Governance owner resolution uses populated User_ID as authoritative and email fallback only when blank. This inconsistency can attribute or mutate an assignment across principals when fields conflict. No live mismatched record was observed.

Document 64 also reinforces PMS-AUDIT-002: assignment changes lack durable per-row before/after evidence keyed by Assignment_ID and stable actor User_ID. Assignment lifecycle itself preserves history and blocks hard deletion when assignment history exists.


## PMS-DATA-020 — Archive endpoints do not enforce Boolean archiveFlag

**Title:** Project, WBS and execution archive APIs rely on JavaScript truthiness rather than a strict Boolean contract.

**Evidence:** Code.gs apiArchiveProject, apiSetWbsRecordArchived and apiArchiveExecutionRecord branch on archiveFlag without checking typeof archiveFlag === 'boolean'. A nonempty string such as "false" is truthy and selects archive behavior rather than restore. Reviewed UI callers pass Boolean values, but server RPC input is not strictly typed.

**Impact:** A malformed/legacy caller can archive a record when it intended to restore, affecting visibility and subsequent workflow. No runtime call or record mutation was performed.

**Classification:** Confirmed source-level input validation gap.

**Required action:** Require Boolean true/false and reject strings, numbers, null and undefined at all three server boundaries. Add offline tests. No code change until TEST and explicit approval.


## Canonical manifest source authority clarification — Document 66

Document 66 verifies that the runtime comment references docs/modernization/PHASE1_5_DATABASE_SCHEMA_MANIFEST.json, but the referenced path and all JSON files are absent from the current branch tree. DatabaseSchemaManifest.gs is explicitly non-authoritative for fresh initialization and has hierarchy storageAlignmentStatus=PENDING. FreshDatabaseInitializer correctly blocks fresh initialization, but DatabaseSchemaAudit also calls the same validator and therefore cannot run its read-only comparison while the manifest is pending. This refines existing PMS-DOC-001 (missing source artifact) and PMS-DB-001 (diagnostic/initializer coupling). The required fix is to separate structural diagnostic validation from fresh-initialization authorization; diagnostics must never authorize writes.

Document 66 recommends one source of truth (prefer versioned JSON plus generated runtime projection, pending owner approval), no dual manual authority, and no offline test runner until source authority is chosen. No source or runtime changes were made.


## Owner decision disposition — H-DEC-11 and H-DEC-12 (Document 67)

The user approved H-DEC-11 and H-DEC-12 as business policies. H-DEC-11 establishes child-level progress reporting at the lowest applicable execution node with controlled parent roll-up and Activity-level legacy compatibility; the precise aggregation formula remains governed by configured progress method and field semantics. H-DEC-12 establishes direct Activity/Task/Sub-Task references for Quality Inspection and NCR with same-Project, full-ancestry and linked-record parity validation. This makes PMS-REL-004 ancestry parity an approved required remediation. Exact schema/API changes, data migration and source edits are still pending separate design and implementation approval. No code changed. See Document 67.


## PMS-DATA-021 — Project_Role is overwritten with application access role

**Severity:** Medium (project team role data integrity; may affect project accountability and reporting).  
**Area:** Project_Assignments / user administration / project team data.  
**Evidence:** The owner-confirmed definition in Document 72 states that Assigned_Role is the application module/function access role and Project_Role is the person's role within the Project. In Code.gs, apiCreateProject creates the creator assignment with both fields set from ctx.role. syncUserProjectAssignments_ derives one normalized global user role and writes it into both fields for new and existing active assignments. apiUpdateUser also synchronizes both fields from the user's global role for active assignments.  
**Impact:** Creating a Project or changing a user's global application role can populate or overwrite Project_Role with an application permission role. Project team roles can therefore be lost or misrepresented. No live assignment rows were inspected.  
**Required remediation:** Keep Assigned_Role tied to the approved application access-role vocabulary and Role_Permissions model. Capture and preserve Project_Role independently per Project. Do not infer it from global Role_Name/Role_ID. Existing rows require read-only inventory and explicit mappings; do not bulk-rewrite. Add independent field update, authorization, display and audit tests.  
**Status:** Confirmed source-level semantic conflict with owner-approved decision; no runtime data correction or code change made.

## PMS-REL-006 — Approved Task/Sub-Task Team Member progress reporting is not represented in the Progress Log contract

**Severity:** High (approved execution-progress workflow is incomplete for lower-level work).  
**Area:** Progress / execution hierarchy / Team Member workflow.  
**Evidence:** Document 67 approved H-DEC-11: Team Members report at the lowest applicable execution node (Sub-Task, otherwise Task, otherwise Activity), with controlled parent roll-up and Activity-level historical compatibility. The current Progress Log UI/API remains Activity-only: payloads include Module and Activity scope, no Task/Sub-Task node reference; Team Members may submit/edit their own logs but cannot apply them; Activity schedule application rejects an Activity with active lower-level children. Task/Sub-Task save endpoints require privileged WBS roles and do not provide the approved Team Member child-progress submission workflow.  
**Impact:** The current Team Member workflow cannot fulfill the approved policy for Activities broken down into Tasks/Sub-Tasks. Users are directed to update child records but lack a corresponding governed Team Member progress-submission path.  
**Required remediation:** Design a versioned execution-node progress contract with Activity/Task/Sub-Task node type and ID, full ancestry validation, lowest-applicable-node enforcement, assigned-user scope, approval/evidence separation, configured progress method and no-double-counting roll-up. Preserve legacy Activity logs. Do not invent an aggregation formula or change source/data until the field contract, TEST design and explicit approval are complete.  
**Status:** Confirmed implementation gap against approved owner policy; source and UI static only, no runtime test.

## Owner decision reconciliation — P0-D-03 (Document 72)

P0-D-03 is **RESOLVED** by the project owner's clarification: Assigned_Role is the application module/function access role; Project_Role is the person's role within the Project. The fields must be independently stored, validated, changed, displayed and audited. Project_Role must never grant application access; Assigned_Role must not be used as the person's Project function. See Documents 72 and 73. This semantic decision does not authorize data migration or source-code changes.


## PMS-SCH-001 — Execution CPM schedules parent and descendant nodes independently

**Severity:** High (schedule integrity; actual project impact not runtime-verified).  
**Area:** WBS Schedule / CPM / Gantt / baseline comparison.  
**Evidence:** The canonical manifest defines Activity, Task and Sub-Task as alternative executable leaf levels, with Task under Activity and Sub-Task under Task. Code.gs `buildAppsScriptExecutionCpmSummary_()` adds all active Activities, Tasks and Sub-Tasks to the CPM input as separate nodes. It resolves parent ancestry and stores parent type/ID as metadata, but does not create parent-child schedule constraints or derive summary parent dates/durations from descendants. `buildAppsScriptCpmSummary_()` calculates the network from explicit dependency records and legacy Activity predecessor fields only.  
**Impact:** When a parent has active lower-level children and both parent and child rows have durations, summary work and detailed work can be treated as independent parallel schedule nodes. This can distort project duration, critical path, float and Gantt date mapping. Actual data impact is unknown because no live schedule or runtime calculation was inspected.  
**Required remediation:** Define two layers: executable-leaf CPM graph and summary hierarchy roll-up. Activity is executable only when it has no active Tasks; Task only when it has no active Sub-Tasks; Sub-Task is the lowest executable level. Derive summary schedule outputs from children under explicit overlap/dependency rules. Define handling of dependencies that target summary nodes, preserve legacy Activity links through adapters, and use typed node references (entity type + ID + Project_ID). Reconcile Gantt, baseline comparison, project controls, reports and exports.  
**Verification:** TEST cases for each leaf level, mixed-depth hierarchies, sibling overlap, all dependency types, summary-node dependency handling, legacy links, calendar mapping and baseline comparison.  
**Status:** Confirmed source-level algorithm/contract gap; runtime impact and live schedule scope NOT VERIFIED.


## PMS-GOV-001 — Change Request requester can be assigned as a stage approver

**Severity:** High (governance independence / segregation of duties).  
**Area:** Change Management / Approvals / authorization.  
**Evidence:** Governance.gs `apiRecordChangeApproval()` validates the assigned user, role, Project assignment and authenticated decision actor, but does not compare `Assigned_To` with the parent Change Request's `Requested_By`. The assigned user can therefore record an approval-stage decision even when they are the requester. `governanceApprovalSummary_()` checks completion and decision attribution but not requester/approver independence. `apiTransitionChangeRequest()` prevents the requester from performing the final Approved/Rejected transition, but that does not prevent requester self-approval of a required stage followed by another person's final transition.  
**Impact:** A requester can approve their own change at the stage level, weakening segregation of duties even if another person performs the final transition.  
**Required remediation:** Compare stable requester and approver User_ID values when assigning and deciding stages; reject self-assignment and self-decision; preserve administrator skip-with-reason semantics; add tests for delegation, duplicate identities, wrong role and independent approvers. Keep Project_Role separate from application authorization.  
**Status:** Confirmed static source-level control gap; live records and runtime impact NOT VERIFIED. No code changed.


## PMS-QUAL-001 — Quality Action owner or NCR raiser is not excluded from verification/closure

**Severity:** High (quality assurance independence / segregation of duties).  
**Area:** Quality Management / corrective action / NCR closure.  
**Evidence:** Governance.gs `apiVerifyQualityAction()` checks Quality_Management approve permission, Project assignment, ReadyForVerification state, approved evidence and a passed verification result, but does not compare the authenticated verifier with the Quality Action Owner_User_ID/Owner_Email. `apiTransitionQualityNcr()` requires approve permission, passed verification and approved closure evidence, but does not compare the verifier with the NCR Raised_By. Both paths record the current actor as Verified_By. EVM review endpoints explicitly prevent submitter self-approval, while these quality verification paths do not show equivalent independence checks.  
**Impact:** A Quality Action owner may verify their own corrective work, or an NCR raiser may close their own NCR, weakening independent quality verification.  
**Required remediation:** Resolve owner/raiser and verifier to stable User_ID values; prevent self-verification/self-closure; define any Administrator exception with explicit reason and audit; add tests for same/different actor, delegation, changed email, duplicate identities and missing User_ID.  
**Status:** Confirmed static source-level control gap; live records and runtime impact NOT VERIFIED. No code changed.


## PMS-SEC-008 — Assigned_Role is not used by the authorization resolver

**Severity:** High (authorization contract mismatch).  
**Area:** Identity / Project assignment / RBAC.  
**Evidence:** Owner-approved Document 72 defines Project_Assignments.Assigned_Role as the application role used to determine module/function access. Security.gs buildAuthenticatedUserContext_ instead derives the effective permission map from Users.Role_Name/Role_ID; assertProjectAssignment_ checks Project membership only and does not evaluate the matching assignment's Assigned_Role. Code.gs syncUserProjectAssignments_ and apiUpdateUser write both Assigned_Role and Project_Role from the global Users role; Database.gs migration backfills both from Project_Role or Users.Role_Name. No consumer of Assigned_Role as an authorization input was found in the reviewed source/templates.  
**Impact:** Assignment-level access roles may not control module/function access as the owner defined. If Projects are intended to carry different application roles, the current resolver may apply one global role across all assigned Projects; editing Users.Role_Name may also overwrite both assignment fields. Live exposure is NOT VERIFIED.  
**Required remediation:** Resolve Project-scoped requests through the unique active assignment's Assigned_Role, then apply existing Role_Permissions and hard-coded role ceilings. Keep trusted Administrator as explicit global exception. Stop synchronizing Project_Role from Users.Role_Name. Enforce User_ID-authoritative identity and fail closed on missing/duplicate/unknown assignment or role. Inventory all authorization callers and test role isolation across Projects A/B.  
**Status:** Confirmed static mismatch with owner-approved semantics; no code/data changed.


## PMS-SEC-008 — revised owner-approved target (Document 95)

The owner has superseded the earlier role-intersection recommendation in Document 94. **Only Administrator has a Global Role.** Ordinary users receive no global application permission grant. Their module/action access is explicitly toggled by a trusted Administrator for each active Project assignment.

The target design introduces a draft `Project_Assignment_Permissions` table with one row per Assignment_ID + Module_Name and explicit View/Create/Edit/Delete/Approve/Import/Export Boolean grants. Missing/ambiguous grants deny access. `Project_Role` remains descriptive only. Legacy `Users.Role_Name`, `Assigned_Role` and `Role_Permissions` are not to grant ordinary-user access after controlled migration; preserve and inventory them during transition. Global administration, audit and platform settings remain Administrator-only. Portfolio/composite/public endpoints require explicit scope classification.

Static source review confirms that the current code is still role-driven: `buildAuthenticatedUserContext_`, `getEffectiveRolePermissions_`, `getRolePageAccess_`, `assertPageAccess_`, `assertPermission_`, direct `ctx.permissions` consumers and custom role gates must be reconciled. `syncUserProjectAssignments_` currently copies the global role into both assignment role fields. No implementation has occurred.

**Required remediation:** Follow Document 95. Complete exhaustive endpoint/page/direct-permission/custom-role caller census; classify Project-scoped, global, portfolio, composite, Project-less and public/share-token routes; resolve PMS-SEC-003 identity matching; diagnose PMS-SEC-007 duplicates; design and test the additive permission table; then migrate only in a verified TEST environment after explicit implementation approval. Production remains separately gated.

**Status:** Target architecture owner-approved; implementation and data migration not authorized. Actual live exposure remains NOT VERIFIED.


### PMS-API-002 — additional census evidence (Document 98)

Document 98 reconciles the central gateway and both dashboard templates. The inspected source contains 107 private allowlisted endpoint names and 109 request schema entries; every allowlisted endpoint has a request schema, with the two additional entries being the explicit dispatcher exceptions `apiLoginWithPassword` and `apiLogout`. There are 100 response schema entries, including the separate public `apiGetPublishedClientDeckByToken` contract. The same eight allowlisted endpoints listed above remain without endpoint-specific response schemas. The validator's no-schema branch returns true, confirming that missing coverage is silently treated as no endpoint-specific validation. Both `index.html` and `Presentation.html` route their scanned API calls through `apiDispatchV2`; all scanned endpoint names belong to the allowlist or explicit dispatcher exceptions. This confirms coverage facts only, not malformed runtime responses. PMS-API-003 remains a distinct related concern: failure-envelope validation order and idempotency outcome classification must be handled separately.
