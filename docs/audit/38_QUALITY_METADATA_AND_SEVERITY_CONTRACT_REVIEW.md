# 38 — Quality Metadata and Severity Contract Review

## Scope and method

Read-only static inspection of the repository source on `audit/repository-review`, focused on Quality Management form fields and server-side write validation. No application code, spreadsheet, Script Properties, trigger, or deployment was changed. No API request was executed and no TEST runtime behavior was verified.

Files inspected:
- `index.html` — Quality Management form markup and submission payload.
- `Governance.gs` — `apiCreateQualityNcr()`, `apiSaveQualityInspection()`, and `apiCreateQualityAction()`.
- Existing findings and data dictionary — to avoid duplicating previously recorded hierarchy and status findings.

## Confirmed observations

### NCR Severity

The Quality NCR form presents the following values for `Severity`:
- `Minor`
- `Major`
- `Critical`

The client submits the selected value as `Severity` to `apiCreateQualityNcr()`. The server currently normalizes it with `governanceText_(...)` and stores the resulting text. The inspected function does not visibly enforce the three UI values as a server-side allowlist.

Consequently, a direct API caller can potentially submit another non-empty string, even though the ordinary UI does not offer that value. This is a confirmed static validation gap; no invalid value was actually submitted.

### Inspection type and Quality Action type

- Inspection type is a required free-text input and is stored through `governanceText_()`. No controlled list is presented in the inspected form.
- Quality Action type is also a required free-text input (placeholder: Corrective / Preventive) and is stored through `governanceText_()`. The placeholder is guidance, not an enforced enum.

These two fields should not be treated as controlled vocabularies unless the business owner confirms that the values are intended to be restricted. If they remain free text, document that explicitly and define length/normalization rules.

### Existing workflow validation remains distinct

The inspected Quality workflow endpoints do enforce separate state transitions for NCRs and Quality Actions, and the inspection result endpoint restricts results to `Pass`, `Fail`, or `Conditional`. This review does not propose replacing those workflow state machines or merging their vocabularies.

## New finding

### PMS-DATA-012 — Quality NCR severity is not visibly enforced server-side

- **Severity:** Medium (data-contract consistency risk).
- **Area:** Quality Management / controlled vocabulary / API validation.
- **Evidence:** `index.html` offers `Minor`, `Major`, and `Critical` for `gov-ncr-severity`. `submitGovernanceForm_()` submits the selected value to `apiCreateQualityNcr()`. In `Governance.gs`, the server applies generic required-text normalization to `input.Severity` but does not visibly reject values outside the three UI options.
- **Potential impact:** Direct API callers or future integrations may persist unrecognized severity values. Filters, dashboards, escalation rules, and reports may then omit or misclassify NCRs.
- **Recommendation:** If the three values are the approved business vocabulary, enforce them in the server-side field contract and API schema, while preserving any verified historical aliases. Keep display labels separate from stable stored keys if the project adopts a key/label registry. If additional severity values are valid, confirm and document the complete list before enforcement.
- **Verification:** In TEST, submit all three allowed values through the UI and direct API; submit blank, case variants, whitespace, and an unsupported value; confirm invalid values are rejected without creating records. Check historical data and every report/filter that consumes NCR Severity.
- **Status:** Confirmed static absence of visible per-field enum enforcement in the inspected save function; runtime and historical-data verification pending.

## Data dictionary updates required

For `Quality_NCR.Severity`, record:
- semantic type: controlled string vocabulary (provisional, pending business confirmation);
- observed UI values: `Minor`, `Major`, `Critical`;
- server validation: generic non-empty text only in inspected path;
- proposed rule: server allowlist only after business confirmation and historical-value inventory;
- readers: Quality dashboards, NCR filters, escalation/reporting consumers (full consumer inventory remains pending).

For `Quality_Inspections.Inspection_Type` and `Quality_Actions.Action_Type`, record them as required free text unless a business decision establishes a controlled vocabulary. Do not infer an enum from a placeholder.

## Relationship to prior findings

- Complements, but does not duplicate, **PMS-DATA-003** (generic hierarchy Status contracts) and **PMS-DATA-011** (Project Controls status values not visibly enforced server-side).
- Does not replace **PMS-REL-004** (Quality Inspection/NCR Activity-to-Module ancestry consistency).
- Existing inspection-result, NCR-status, and Quality Action state machines remain separate and must be preserved.

## Required next steps

1. Confirm whether NCR Severity is exactly the three UI values or whether a broader vocabulary is intended.
2. Inventory historical NCR Severity values and all readers before enforcing.
3. Add server-side and API-schema validation in a future TEST-only implementation phase, with regression tests.
4. Keep Inspection_Type and Action_Type free text unless their owners approve controlled lists.
