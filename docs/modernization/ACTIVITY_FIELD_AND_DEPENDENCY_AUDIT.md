# Activity Field and Schedule-Dependency Audit

**Scope:** `apiSaveActivity`, `normalizeScheduleDependencyInput_`, Activity readers in `Code.gs`, `index.html` and `Presentation.html`.  
**Status:** source-level findings; not a final schema approval.  
**Safety:** read-only source inspection; no runtime or database changes.

## Confirmed Activity contract

- Storage is currently `Activities_Schedule`, primary identifier `Activity_ID`; canonical parent candidate is `Module_ID` replacing legacy `Main_WBS_ID`.
- `Project_ID`, `Activity_Name` and an active same-project Module reference are required on save.
- Activity is directly beneath Module. Reparenting invokes execution reparent-safety checks.
- Predecessor, when supplied, must resolve to an active Activity in the same Project. Updates reject self-dependency and a dependency that would create a cycle.
- The Activity save contract accepts optional non-negative `Activity_Weight`, `Target_Quantity`, `Actual_Quantity` and `Baseline_Duration`.
- Planned and actual progress accept blank or values from 0 through 100. For an existing Activity with initialized progress inputs, omitted progress inputs are taken from `Reported_Planned_Progress` and `Reported_Actual_Progress`, rather than blindly reusing derived roll-up values.
- Baseline duration is calculated when omitted and both baseline dates are present. Forecast start/finish default to the corresponding baseline dates.
- `Dependency_Type` defaults to FS and accepts FS, SS, FF or SF. `Lag_Or_Lead_Days` defaults to 0 and must be an integer; negative values are accepted, consistent with lead semantics.
- Status defaults to Not Started but is otherwise passed through as a trimmed string.
- `Is_Critical` is written as TRUE/FALSE using JavaScript truthiness of the submitted value.
- `Schedule_Variance_Days` is derived from baseline finish and actual finish (if present), otherwise forecast finish.

## Dependency representation and workflow

The Activity row retains a legacy single-predecessor representation (`Predecessor_ID`, `Dependency_Type`, `Lag_Or_Lead_Days`). The dedicated `Dependencies` table supports active predecessor/successor relationships and is also consumed by separate CPM workflows. Activity save synchronizes only the legacy form-managed relationship; it deliberately preserves additional relationships managed elsewhere and retains removed links as inactive history.

This distinction must survive canonicalization. Do not collapse all CPM dependencies into the Activity row, and do not treat predecessor/successor IDs as execution-parent foreign keys. They are Activity-to-Activity schedule relationships.

## Findings requiring disposition

1. **PMS-SCH-015 — Dual schedule-dependency representation.** Activity fields and the Dependencies table represent overlapping but not identical ownership scopes. Canonical design must define the Activity form's legacy single-predecessor adapter, dedicated CPM dependency ownership, inactive history, duplicate prevention and reporting precedence.
2. **PMS-SCH-016 — Activity input validation is incomplete.** Date fields are trimmed and stored without an explicit strict date validation in this endpoint; Status is not checked against a declared domain; `Is_Critical` uses truthiness, so a literal string `"FALSE"` would be treated as true. The dependency lag is integer-validated but has no explicit magnitude bound. Define canonical input types and validation centrally, while preserving historical status domains and valid negative leads.
3. **PMS-SCH-017 — Activity weight semantics remain unbounded.** Activity_Weight accepts non-negative numbers without an upper bound. This matches the shared child normalizer's current behavior but does not establish whether weight is a percentage, relative weight or method-specific coefficient. Do not impose a 0–100 limit without progress-method evidence.

## Cross-work-package impacts

- **WP-01:** preserve Activity as the CPM node; schedule predecessor/successor edges must remain separate from Module→Activity→Task execution ancestry. Ensure Activity save, dependency workflows, cycle checks, progress roll-up and reparent safeguards agree.
- **WP-02:** Activity create/edit permission uses `Schedule_Activities` and dependency mutation uses `Dependencies`; these resource keys need explicit mapping to the configurable permission matrix, not inferred from the canonical storage table name.
- **WP-03:** dictionary must distinguish user inputs, derived values, audit metadata and legacy compatibility fields. Date strings in API payloads do not by themselves prove physical storage type.
- **WP-05/WP-06:** reporting and CPM calculations must identify the authoritative active dependency rows and avoid double-counting the legacy Activity fields.

## Shared Dependencies table: additional structural finding

The current Dependencies storage table is shared by at least two workflows:

- Activity/CPM links, marked by `Remarks = Linked via WBS & Schedule` or managed through the CPM workflow.
- Execution hierarchy schedule links, marked by `Remarks = Linked via Execution Hierarchy`.

Both use `Predecessor_ID` and `Successor_ID` without explicit predecessor/successor node-type columns. `findExecutionScheduleNode_()` resolves a node by searching Activity, Task and Sub-Task tables and rejects an ID that appears in more than one table. The common cycle checker reads all active dependency rows in the Project, regardless of relationship class. This is workable only while IDs are globally unambiguous and relationship ownership remains reliably distinguishable. The `Remarks` discriminator is descriptive text, not a robust typed relationship contract.

**PMS-SCH-018 — Shared polymorphic Dependencies table.** Canonical schema should add explicit relationship class and endpoint node types (or separate typed relationship entities), define permitted endpoint combinations, and scope cycle detection to the appropriate dependency graph. Migration must classify existing rows using verified ownership evidence; do not infer relationship class solely from arbitrary Remarks text where records conflict or are blank.

## Remaining checks

- Trace every Activity field through all imports, Change Set operations, CPM calculators, reports/exports and UI forms.
- Verify whether date validation is performed by upstream UI/other mutation paths and whether imported records use the same constraints.
- Confirm status domains by workflow and project configuration.
- Inspect historical `Predecessor_ID` rows against active/inactive Dependencies records before choosing a canonical migration rule.
