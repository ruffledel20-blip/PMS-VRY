# WP-03 Field and Relationship Acceptance Traceability Audit

**Branch:** `modernization/control-baseline`  
**Date:** 2026-12-14  
**Scope:** Static documentation reconciliation only.

## Source inventory

- Field dictionary: 771 rows across 47 canonical table keys.
- Relationship register: 122 rows.
- Acceptance register: 66 unique scenario IDs; every scenario remains `NOT_STARTED`.
- The acceptance register was repaired for CSV structure only: the malformed `TST-SEC-001` row was given its missing field terminator/status, `TST-REF-009` was correctly quoted as six columns, and a trailing stray quote was removed. Scenario wording and expected behavior were preserved. All 66 scenarios now parse as six columns.
- The relationship register was repaired for CSV structure only: three rows with 9/13 columns were normalized to the declared eight-column schema by consolidating comma-separated prose into the existing evidence fields. The 122 relationship entries and their substantive text were retained.

## Literal candidate-matching results

The new `WP03_ACCEPTANCE_TRACEABILITY.csv` contains one row for every field and every relationship (893 rows). Matching is deliberately conservative and is a candidate index, not proof that a scenario fully tests a field or relationship.

### Field dictionary

| Classification | Rows | Meaning |
|---|---:|---|
| Direct candidate | 25 | Acceptance text contains both the dictionary table key/sheet name and the exact field name |
| Ambiguous candidate | 189 | Exact field name appears, but the table context is not explicit |
| Not explicitly mapped | 557 | No exact field-name match appears in acceptance text |

### Relationships

| Classification | Rows | Meaning |
|---|---:|---|
| Direct candidate | 2 | Acceptance text contains source table, source field and target table/key |
| Review ambiguous | 40 | Only part of the relationship identity appears in acceptance text |
| Not explicitly mapped | 80 | No literal source-field match appears |

Manual review removed one false positive: `Projects.Client` was initially matched because the words `Projects` and `Client` occur in Client Presentation permission scenarios; those scenarios do not test the Project Client field. It is now classified as not explicitly mapped. These matches do not infer that an unmentioned field is untested. Broad scenario text may cover several fields; however, the current acceptance register does not explicitly bind every field and relationship to its intended evidence. A reviewer must confirm each candidate and add or refine scenarios where needed. Do not automatically assign generic names such as `Status`, `Project_ID`, or `Created_At` to a table without explicit context.

## Metadata status preservation

The 771-field dictionary remains at 616 `VERIFIED_SOURCE_REVIEW`, 150 `PARTIAL_EVIDENCE`, and 5 `UNCLASSIFIED`. The five unclassified fields remain unchanged. This audit does not promote metadata status based on acceptance text.

## Required closure

1. Review all direct and ambiguous candidate links against the actual expected result and evidence required.
2. Assign explicit acceptance IDs to every field/relationship that requires validation, or document why a field is not independently testable.
3. Add scenarios for material uncovered contracts; retain existing IDs and history.
4. Keep every scenario `NOT_STARTED` until its required offline/TEST evidence is actually produced and reviewed.
5. Reconcile the final crosswalk against the 66 scenarios, 771 dictionary rows and 122 relationship rows before Gate 1 closure.

No application source, schema, dictionary classification, permission grant, live spreadsheet row, TEST resource or Production resource was changed or accessed. No test was executed.


## Direct-candidate spot review — 2026-12-14

The initial direct-candidate set was manually checked against scenario context. The `Projects.Client` match was a substring/context false positive (the scenarios refer to Client Presentation, not the Projects.Client field) and was removed. The remaining 25 direct field candidates and two direct relationship candidates explicitly identify the relevant table/resource and field/key in their scenario text, but still require test-owner confirmation that the expected result and evidence exercise the full field contract.


## Direct-candidate semantic review — 2026-12-14 (first adjudication pass)

The 27 direct-candidate rows comprise **25 field candidates and 2 relationship candidates**, grouped under seven existing scenarios:

- **TST-REF-007:** canonical actor identity, API_Request_Ledger scope-key components, and Audit_Logs Record_ID interpretation with Module_Name/Action. This does not establish coverage for every Project_ID or User_ID field in the dictionary.
- **TST-SEC-010:** Role_Permissions Permission_ID, Role_Name and Module_Name; the scenario covers malformed/duplicate identity, role/resource registry and fail-closed preflight behavior.
- **TST-REP-009:** Audit_Logs Timestamp, User_Email, Action, Module_Name, Record_ID and Reason_For_Change. Its template scope has been corrected to active index.html only; Presentation.html is removed.
- **TST-REP-007:** Project_ID membership for the Project/Financial_Monitoring/Team_Workload/Milestones/Deliverables/Permits/Escalations contributor set. This is portfolio metric population coverage, not proof of each table's writer-side FK or same-Project validation.
- **TST-WKR-001:** Team_Workload Employee_ID and Employee_Name identity/display semantics.
- **TST-API-005:** Team_Workload Assignment_Status within the workflow-specific status-enum contract.
- **TST-REP-008:** Escalations Escalation_ID and Project_ID scope/completeness.

The two direct relationship candidates are Role_Permissions.Role_Name to the required system-role set (well aligned with TST-SEC-010), and API_Request_Ledger.Project_ID to Projects.Project_ID (only partially covered by TST-REF-007's scope-key recomputation; exact-one Project resolution/ownership evidence must be checked separately, with global-mutation optionality preserved).

These are semantic candidate adjudications, not completed acceptance evidence. All 66 scenarios remain NOT_STARTED. No test was run.

## Ambiguous-candidate review — initial false-positive patterns

The 189 field-name-only candidates are not safe to bulk-assign. Initial review identifies broad-token collisions: TST-REP-002's generic Status/Description/Remarks terms, TST-REF-012's Project_ID occurrences outside the EVM source-array domains, TST-REF-007's Project_ID occurrences outside its API ledger scope, TST-REP-007/008's Project_ID occurrences outside the PMO source domains, and TST-API-005's generic Status occurrences outside Procurement, Financial_Monitoring and Team_Workload. Each row must be adjudicated against the scenario's named source tables, writer/validator/reader contract and required evidence; otherwise mark it not covered by that scenario.

The 40 relationship candidates also remain unadjudicated. The 557 fields and 80 relationships without literal matches are not automatically N/A; each requires a suitable scenario or a documented reason why independent acceptance is not applicable.

## Cross-work-package traceability

The current cross-work-package register contains 53 unique XWP IDs. Only XWP-051 and XWP-052 currently name acceptance scenario IDs explicitly; the other groups require a reviewed scenario mapping or documented N/A. XWP-050 has been corrected to active index.html only and reuses PMS-REP-010; no duplicate finding is created.

**Current source census:** 102 unique findings, 112 unique dependencies, 53 unique XWP groups, 122 relationships, 66 acceptance scenarios and 771 dictionary fields. Five dictionary fields remain UNCLASSIFIED. Gate 1 remains OPEN.
