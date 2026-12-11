# Document 53 — Task/Sub-Task Dynamic Form Inventory and Offline Static-Test Specification

**Status:** Design specification; no test harness or application code added.  
**Reviewed source ref:** `audit/repository-review`.  
**Scope:** Dynamic Task/Sub-Task form and edit workflows in `index.html` and `Presentation.html`; proposal for a zero-cost, dependency-free offline static-test suite.

## 1. Task and Sub-Task form inventory

Both HTML templates contain the same shared dynamic execution-child form and corresponding functions. This is evidence of duplicated caller implementations, not proof that either template is unused.

### Shared form controls

- Hidden record ID and entity-kind controls.
- Parent type and parent selectors (required).
- Optional predecessor selector.
- Dependency type selector: FS, SS, FF, SF.
- Lag/lead input: number, step 1, default 0.
- Optional Code and Description.
- Name: required.
- Owner field: Responsible Person for Task; Assignee Email for Sub-Task.
- Weight: nonnegative number input, step 0.01.
- Target Quantity and Actual Quantity: nonnegative number inputs, step 0.01.
- Unit: free text.
- Baseline Start and Finish: date inputs.
- Actual Progress: number input with 0–100 range and decimal step.
- Status: dynamically rendered select; exact option list must be read from its markup/source definition and confirmed against approved business vocabulary.

### Parent mapping

- When creating a Task, `setExecutionChildKind_('SUB_ACTIVITY')` sets the only parent type to `ACTIVITY`; the parent list is built from Activity_ID / Activity_Name.
- When creating a Sub-Task, `setExecutionChildKind_('TASK')` sets the only parent type to legacy `SUB_ACTIVITY`; the parent list is built from Sub_Activity_ID / Sub_Activity_Name (the current Task entity).
- Server-side Sub-Task save independently rejects parent types other than legacy `SUB_ACTIVITY` and resolves the parent ancestry. This protection must remain.
- The predecessor selector lists Activity, Task, and Sub-Task records, excludes the current record ID, and labels each option with the displayed entity type.

### Edit-mode behavior

- The same edit function handles Task and Sub-Task by branching on the legacy entity-kind token.
- It resolves the current record from the appropriate data collection, repopulates parent, code, name, owner, weight, quantities, unit, dates, progress, status, description, and managed predecessor.
- Existing Sub-Task parent inference contains compatibility fallbacks for legacy parent fields. Do not remove those fallbacks until the historical data contract is understood.
- The exact same dynamic form and corresponding helper function names are present in both `index.html` and `Presentation.html`. Any future change must keep both callers in parity until runtime reachability analysis proves a template is not used.

### Sequence field — decision required

- The form does not expose a Sequence control.
- Its save handler explicitly sends `Sequence: ''` for both Task and Sub-Task.
- Server normalization preserves blank when the field is an empty string; new records can therefore be stored with blank Sequence through this UI path.
- This is recorded as a data-dictionary/business decision, not automatically classified as a defect. The owner must decide whether Sequence is optional, system-generated, derived from row order, or user-managed. If user-managed, define integer rules, uniqueness scope, defaulting, reordering behavior, and UI requirements before implementation.

### Validation limitations

- HTML min/max/step/required constraints are client-side assistance only.
- The server normalizer for Task/Sub-Task uses `Number(value)` for numeric fields. It rejects negative and non-finite values but accepts coercible booleans and whitespace-only numeric strings as 0; Sequence is not required to be an integer. This remains PMS-DATA-014.
- Planned/Actual Progress is range-checked 0–100, but numeric coercion remains relevant.
- Dates are passed as strings; strict real date-only validation remains PMS-DATA-016.
- Status is passed from a select but the server path does not show a per-entity enum allowlist; remains PMS-DATA-015.
- The UI save path saves the record first and then updates its managed predecessor dependency. A failure in the second call can leave the record saved while dependency update fails; the UI displays a specific warning. Preserve this partial-success communication and add tests for it; do not imply both writes are one atomic transaction.

## 2. Dependency-free static-test specification

### Goals

Create a small local test suite that runs without paid services, external APIs, third-party packages, cloud CI, or a Google Apps Script runtime. It should detect accidental source/document drift early. It must not claim to prove runtime behavior, spreadsheet state, authorization in a deployed web app, or successful migration.

### Proposed tooling

- Node.js built-in modules only: `node:assert/strict`, `node:fs`, `node:path`, and `node:test`.
- A small script under a future test directory (proposed `tests/static/`) reads repository source files as text.
- Run locally from a downloaded repository checkout with one documented command such as `node --test tests/static/*.test.js`.
- No package installation, paid account, workflow, external service, or generated code is required.
- Before implementation, verify the available Node.js version on the user's computer and provide beginner-friendly setup instructions. Do not ask the user to install Node until the test files and exact instructions are ready.

### Test groups

**A. Canonical schema authority**
- Required canonical schema artifact exists at its approved path.
- Schema version and status are present and valid.
- Fresh-initialization authority remains disabled until explicit approval.
- No duplicate table keys or duplicate field keys within a table.
- Manifest projection and central table registry are reconciled, including the documented phase-specific table exceptions.

**B. Core hierarchy contract**
- Canonical entities are exactly Project, Module, Activity, Task, Sub-Task in that parent order.
- Canonical entity IDs and parent foreign keys map to the expected table-specific fields.
- Legacy aliases are explicit and table-scoped; tests prohibit broad unqualified global replacement maps.
- Existing stored ID values are not regenerated by a documentation-only or code-only contract change.

**C. Schema and data dictionary coverage**
- Every manifest table and header has a dictionary entry or a visible unresolved coverage status.
- Each field records semantic type, required/optional, null/blank/default policy, constraints, units/currency/timezone where relevant, enum authority, relationship, aliases, and test status.
- No unresolved business decision is silently marked Approved.

**D. API request/response contract parity**
- Every allowlisted API endpoint has an intentional request-schema disposition.
- Every endpoint has an endpoint-specific response schema or a documented common-contract exception.
- Nested object and array schemas are referenced by existing declared schema names.
- API schema field names match the corresponding server save/read contract inventory.
- Public bearer-token routes are explicitly identified and excluded from private-session assumptions where appropriate.

**E. Validation policy coverage**
- Required strict parser profiles exist for identifiers, date-only values, timestamps, booleans, integers, decimals, percentages, quantities, money, currency codes, and entity-specific enums.
- The suite checks that each known finding PMS-DATA-014 through PMS-DATA-018 has a linked remediation contract and acceptance tests.
- Static checks do not try to prove that a JavaScript helper is semantically correct solely from a matching function name or regex.

**F. Hierarchy UI caller parity**
- Both HTML templates contain the expected Task/Sub-Task form IDs and save/edit helper functions while both remain in scope.
- Task parent type remains Activity; Sub-Task parent type remains Task (legacy `SUB_ACTIVITY` adapter).
- UI payload keys are mapped to the correct legacy server endpoints and stored fields.
- Sequence remains explicitly marked as a decision until the owner approves its contract.
- Any intentional difference between the two templates must be documented.

**G. Safety and deployment guardrails**
- Static scan flags direct destructive initialization/import entrypoints for review and checks that approved environment guards are present once implemented.
- Test configuration cannot point at production spreadsheet IDs.
- Gemini/billable AI feature flags remain disabled by default and are not introduced by test configuration.
- No workflow or test command deploys Apps Script or pushes/merges branches.
- The suite never invokes Apps Script functions or external APIs.

**H. Documentation and finding traceability**
- Every finding ID is unique.
- Each finding has priority, evidence/source location, confidence/status, risk, recommendation, owner decision if applicable, and acceptance test.
- Roadmap references all open P0/P1 gates.
- Documentation counts are derived from repository files rather than manually assumed.

### Test output and limits

- A passing static suite means only that the defined repository consistency checks passed against the local checkout.
- It does not mean the app compiles, the Apps Script runtime succeeds, the UI works in a browser, permissions are secure in production, or the spreadsheet schema matches live data.
- Runtime tests, browser tests, backup/restore drills, and migration tests require a verified isolated TEST Apps Script project and TEST spreadsheet.
- Production deployments and live data operations remain explicitly outside this test suite.

## 3. Implementation order for the test suite

1. Approve the canonical schema artifact structure and its owner/authority.
2. Complete the P0 hierarchy dictionary and record unresolved business decisions.
3. Add the smallest read-only test runner using Node built-ins only.
4. Run it against a local repository checkout and review every test for false positives.
5. Add tests incrementally by contract group; do not turn incomplete inventories into false passing tests.
6. Document exact local setup and expected output for the user.
7. Only after this, consider optional free GitHub automation; verify current quotas, permissions, and zero-cost status before proposing it.

## 4. Open decisions and blockers

- Task/Sub-Task Sequence semantics and whether the user should control it.
- Complete approved Task and Sub-Task status options and transitions.
- Whether any historical Activity `Closed` values exist and how to preserve them.
- Canonical date-only, decimal precision, quantity units, duration units, and blank/null policies.
- Verification of isolated TEST Script ID, spreadsheet ID, and deployment separation.
- Runtime reachability of `Presentation.html`; it remains in scope until proven otherwise.

## 5. Safety

No application source code, test runner, spreadsheet, Script Properties, trigger, deployment, or production setting was changed or invoked. This document is a specification only. No test has been run and no test pass is claimed.
