# PMS-VRY Controlled Vocabulary and Data-Type Review

**Reviewed ref:** `audit/repository-review`  
**Method:** Static inspection of `Security.gs`, `Governance.gs`, `EVM.gs`, `DatabaseSchemaManifest.gs`, `Code.gs`, `index.html`, and `Presentation.html`. No live database, deployment, or runtime was accessed.

## 1. Main observation

The application has multiple well-defined workflow state machines, but the schema manifest does not yet serve as a complete central catalogue of allowed values and field types. The API request contracts frequently validate only broad primitive types (string, number, integer, boolean, object, array). A `Status` field declared as a string is not thereby constrained to the valid statuses for its workflow.

The modernization must preserve each workflow's distinct state machine. Do not create one global status list and apply it to every module.

## 2. Workflow vocabularies observed

Examples from the inspected code include:

| Workflow | Observed values | Validation status |
|---|---|---|
| Approval stage | `Pending`, `Approved`, `Rejected`, `Skipped` | Explicit allowed-value checks and stage-order/decision rules in Governance |
| Change request | `Draft`, `Submitted`, `InReview`, `Approved`, `Rejected`, `Withdrawn` | Explicit transition logic |
| Meeting | `Scheduled`, `Held`, `Closed`, `Cancelled` | Explicit transition map |
| Unified action | `Open`, `InProgress`, `Blocked`, `Completed`, `Cancelled` | Explicit accepted-value check; transition path also exists |
| Quality action | `InProgress`, `ReadyForVerification` (and related terminal states in workflow) | Explicit transition workflow; UI currently exposes compact enum spellings |
| Quality inspection result | `Pass`, `Fail`, `Conditional` | UI options observed; server-side result validation must be verified end-to-end |
| NCR severity | `Minor`, `Major`, `Critical` | UI options observed; server-side validation must be verified end-to-end |
| Execution schedule status | `Not Started`, `In Progress`, `On Hold`, `Completed` appear in UI/source | The inspected hierarchy API object schema checks string type, not an enumerated allowed list |

These values are examples, not a final canonical enum list. Some values are specific to different business processes and must remain distinct. UI option lists must not be treated as the security boundary; server-side validation is required.

## 3. Specific consistency concerns

- UI uses readable labels such as `In Progress`, while Governance workflow values include `InProgress` and `ReadyForVerification`. The system should distinguish stable stored enum keys from user-facing labels, with one mapping table.
- The UI includes execution node type values `ACTIVITY`, `SUB_ACTIVITY`, and `TASK`, where the latter two currently represent Task and Sub-Task respectively. These legacy values need canonical entity keys and compatibility translation.
- Quality Acceptance and EVM payload schemas expose `Activity_ID`, `Sub_Activity_ID`, `Task_ID`, and `WBS_ID`. Their semantics must be migrated by table/workflow, not by global text replacement.
- Several API field schemas specify `type: 'number'` without declaring integer/decimal constraints, minimum/maximum, precision, or units. Validation may exist deeper in individual business functions, but the API contract alone does not express the full data rule.
- Date fields are commonly declared as strings. The canonical dictionary must distinguish date-only values from timestamps and define accepted formats and timezone handling.
- Currency values are strings but need a documented supported-code allowlist and amount precision/rounding policy.

## 4. Canonical contract design requirements

For each stored field and API property, define:

1. Canonical entity and field name.
2. Business meaning and owning module.
3. Primitive and semantic type (opaque ID, enum, date, timestamp, decimal amount, percentage, quantity, boolean, JSON object, etc.).
4. Required / optional / nullable / blank semantics.
5. Format, range, precision, unit, timezone, and normalization rules.
6. Allowed values and transition rules for enum fields.
7. Parent/foreign-key target and uniqueness constraints.
8. Canonical stored enum key and separate UI display label, where applicable.
9. Legacy aliases and compatibility conversion.
10. Server-side validation function and regression-test cases.

Recommended type policy:
- IDs and foreign keys: opaque strings; never parse or increment them as numbers unless the ID contract explicitly says otherwise.
- Counts, sequence values, and revision numbers: integers with explicit minimums and maximums.
- Amounts, quantities, weights, progress, ratios, and percentages: finite numeric values with field-specific range, unit, and precision rules.
- Currency: explicit supported ISO 4217 code set, separate from numeric amount.
- Date-only values: documented ISO `YYYY-MM-DD` semantics; timestamps: explicit timezone-aware format.
- Booleans: actual booleans in API contracts; legacy sheet text encodings mapped at the storage boundary.
- JSON: versioned object schema, validated before persistence and after parsing.
- Enums: exact stable keys, validated server-side, with labels handled separately.

## 5. Required follow-up

1. Extract every select/radio option, status comparison, status write, category, priority, severity, result, measurement method, dependency type, and archive/type token across all UI and server files.
2. Trace each value to its table/field and transition function.
3. Identify orphaned, conflicting, duplicate, misspelled, and free-text values.
4. Produce separate enum catalogues per business workflow, including legacy-to-canonical maps.
5. Compare every API object schema against deeper validation and actual stored field types.
6. Build a type dictionary for all manifest columns, then test each boundary in an isolated TEST environment.

**No source code, enum values, spreadsheet headers, stored data, or production configuration was modified.**
