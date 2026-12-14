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
