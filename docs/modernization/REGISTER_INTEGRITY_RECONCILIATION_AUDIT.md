# Register Integrity Reconciliation Audit

**Date:** 2026-12-14  
**Branch:** modernization/control-baseline  
**Scope:** Structural validation of authoritative CSV control registers.  
**Status:** OPEN — structural row-width repair completed; missing classifications and semantic validation remain unresolved.

## 1. Purpose

The master audit and dependency registers are authoritative programme-control artifacts. Their CSV records must parse consistently with their header schemas so that finding IDs, evidence, statuses, dependencies and acceptance criteria cannot shift between columns or be misread by downstream review.

## 2. Expected schemas

| Register | Expected columns |
|---|---:|
| CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv | 11 |
| DEPENDENCY_REGISTER.csv | 7 |
| FIELD_DICTIONARY_BASELINE.csv | 11 |
| HIERARCHY_FIELD_REFERENCE_MAP.csv | 9 |
| LEGACY_TO_CANONICAL_MAPPING.csv | 9 |
| MASTER_AUDIT_REGISTER.csv | 11 |
| RELATIONSHIP_REGISTER.csv | 8 |
| SCHEMA_INVENTORY.csv | 7 |
| SOURCE_INVENTORY.csv | 12 |
| TEST_AND_ACCEPTANCE_REGISTER.csv | 6 |
| WP03_ACCEPTANCE_TRACEABILITY.csv | 16 |

## 3. Verified structural exceptions

A quote-aware CSV parse of the current modernization branch found:

### MASTER_AUDIT_REGISTER.csv

Initial scan identified 19 finding rows that did not parse to the required 11 columns. All 19 have since been realigned:

- PMS-SCH-006
- PMS-SCH-009
- PMS-SCH-010
- PMS-SCH-011
- PMS-SCH-013
- PMS-SCH-014
- PMS-SCH-027
- PMS-SCH-031
- PMS-SEC-008
- PMS-SEC-010
- PMS-REP-004
- PMS-REP-005
- PMS-REP-006
- PMS-REP-007
- PMS-REP-008
- PMS-REP-009
- PMS-API-004
- PMS-GOV-010
- PMS-SEC-013

The affected rows include extra fields caused by unescaped commas, missing fields and column-alignment ambiguity. Empty quoted placeholder rows are also present.

### DEPENDENCY_REGISTER.csv

Initial scan identified 19 dependency rows that did not parse to the required 7 columns. All 19 have since been realigned:

- DEP-055
- DEP-058
- DEP-060
- DEP-065
- DEP-066
- DEP-069
- DEP-070
- DEP-071
- DEP-072
- DEP-073
- DEP-074
- DEP-075
- DEP-076
- DEP-077
- DEP-080
- DEP-097
- DEP-098
- DEP-102
- DEP-117

The affected rows include extra or missing fields, including unescaped commas and inconsistent row shapes. Empty quoted placeholder rows are also present.

The new records added in this session (PMS-ACT-002, PMS-ESC-001, PMS-DOC-002, PMS-AUD-002; DEP-121 through DEP-124; and the linked test/XWP rows) were individually checked and parse to their expected column counts. The TEST and cross-work-package registers also parse to their expected widths.

## 4. Required reconciliation

Do not shift fields, infer missing statuses, or bulk-rewrite these records. Reconcile each affected row against its original source audit, supporting document and current evidence. For every row:

1. Determine the intended value for every header column.
2. Preserve the finding/dependency ID, evidence, status and acceptance criteria unless a source-backed correction is required.
3. Quote fields containing commas or quotes using valid CSV escaping.
4. Restore missing columns only when the intended value is evidenced; otherwise preserve an explicit unresolved/blank value with a note.
5. Remove empty placeholder records only after confirming they contain no intended content.
6. Re-parse the complete register and verify exact header-width parity, unique IDs, valid statuses and linked acceptance references.

## 5. Finding and acceptance mapping

**PMS-AUD-002 (HIGH / OPEN):** Authoritative audit and dependency registers contain malformed CSV rows, creating a risk of column misalignment and unreliable programme-control interpretation.

- DEP-124 records the register structure dependency.
- TST-AUD-002 validates all register schemas, row widths, unique IDs, status domains and cross-register references.
- XWP-060 links the correction to programme-wide audit, migration, implementation and verification control.

All test evidence remains planned and NOT_STARTED. No row repair is claimed by this audit.

## 6. Safety

The initial inspection was read-only. Subsequent documentation-only repair realigned the 38 malformed rows and removed confirmed empty quoted placeholders; no non-empty finding/dependency/test record was removed or semantically reclassified without evidence. No application source, runtime, spreadsheet, TEST or Production resource was accessed or modified.

## 7. Structural repair completed; unresolved classifications retained — 2026-12-14

The 38 previously malformed records were realigned to their declared register schemas using quote-aware, row-specific reconstruction:

- **MASTER_AUDIT_REGISTER.csv:** all 110 records now parse to exactly 11 columns. Comma-separated fragments were rejoined only where sentence/acceptance text was a clear continuation. Fifteen records still have a blank `status` because the original row omitted that value and no source-backed status was established: PMS-SCH-009, PMS-SCH-010, PMS-SCH-011, PMS-SCH-031, PMS-SEC-008, PMS-SEC-010, PMS-REP-004, PMS-REP-005, PMS-REP-006, PMS-REP-007, PMS-REP-008, PMS-REP-009, PMS-API-004, PMS-GOV-010 and PMS-SEC-013.
- **DEPENDENCY_REGISTER.csv:** all 120 records now parse to exactly 7 columns. Where a dependency type was absent, the column is explicitly blank rather than inferred. Ten rows remain without a source-backed `dependency_type`: DEP-065, DEP-069, DEP-070, DEP-071, DEP-072, DEP-074, DEP-075, DEP-076, DEP-077 and DEP-080. DEP-072 also has a blank `status`; its source row did not provide one. Where legacy rows contained separate impact and recommended-action text but the current schema has one impact field, both were preserved in that field with explicit labels rather than discarded.
- **Validation:** All 11 CSV files under docs/modernization were validated: CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER (60 data rows × 11), DEPENDENCY_REGISTER (120 × 7), FIELD_DICTIONARY_BASELINE (771 × 11), HIERARCHY_FIELD_REFERENCE_MAP (49 × 9), LEGACY_TO_CANONICAL_MAPPING (5 × 9), MASTER_AUDIT_REGISTER (110 × 11), RELATIONSHIP_REGISTER (124 × 8), SCHEMA_INVENTORY (47 × 7), SOURCE_INVENTORY (16 × 12), TEST_AND_ACCEPTANCE_REGISTER (84 × 6) and WP03_ACCEPTANCE_TRACEABILITY (895 × 16). Every file has exact header-width parity, balanced quoting and no empty quoted placeholder records. No duplicate finding/dependency/test/XWP IDs were detected. Repeated FIELD/RELATIONSHIP row-type labels in the traceability crosswalk are intentional, not primary-key duplicates.

This closes the CSV column-width defect but does not close PMS-AUD-002. The unresolved blank classifications must be traced to original supporting audit evidence or remain explicitly unresolved with an owner decision; no status or dependency type is to be guessed. All 84 acceptance scenarios remain NOT_STARTED.


### Empty placeholder disposition

The four exact `""` placeholder records in each of MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv and TEST_AND_ACCEPTANCE_REGISTER.csv were confirmed to contain no ID or field content and removed. Blank separator lines remain as formatting only and are ignored by CSV parsers. No non-empty finding, dependency or acceptance scenario was removed.


## 8. Canonical target-column verification — 2026-12-14

The register integrity pass was extended beyond CSV syntax to inspect columns explicitly labelled as canonical targets. Fifteen stale hierarchy target labels in FIELD_DICTIONARY_BASELINE.csv and the corresponding fifteen WP03_ACCEPTANCE_TRACEABILITY.csv target entities were corrected. Three candidate canonical field names for Permits, Repository and Approvals were also changed from Related_Main_WBS_ID to Related_Module_ID. All mappings were checked against LEGACY_TO_CANONICAL_MAPPING.csv.

A fresh scan across all 11 modernization CSV files now finds no legacy hierarchy labels in canonical target columns. DEP-103.target_component was changed to the canonical description 'Canonical Module reference-data and schedule-view authorization contract'; its impact_of_refactor field retains WBS_Schedule.view and MAIN_WBS solely as current-source evidence. Source table names, source field names and explanatory audit notes continue to identify migration inputs as permitted source evidence.

The 15 relationship target corrections and three candidate field corrections are documented in ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md. TST-AUD-002 now includes canonical-target purity validation. No new application finding was created; underlying relationship behavior remains tracked by existing PMS-SCH/DEP records.

### Source-status/type lookup result

The supporting audit documents for Client Presentation, EVM/PMO, User Identity/Permissions, Project Controls/Baseline, Change Set Journal/Provenance and Document/Reporting were searched for the 15 blank master finding statuses, 10 blank dependency types and DEP-072 status. They establish the underlying behaviors but do not state the missing register values. Those cells therefore remain explicitly blank and unresolved; no status or dependency type is inferred.


### Canonical relationship-map parity check

The hierarchy map now contains 49 rows and covers all 25 hierarchy-reference fields identified in FIELD_DICTIONARY_BASELINE.csv (25/25, no missing map rows or canonical-field mismatches). RELATIONSHIP_REGISTER.csv and the 124 relationship records in WP03_ACCEPTANCE_TRACEABILITY.csv match exactly on source table/field and target table/key (124/124). These checks are now part of TST-AUD-002; it remains NOT_STARTED.


## 9. Execution-reset register validation — 2026-12-15

A fresh quote-aware read-back was performed against the current `modernization/control-baseline` branch. This validates structure and status semantics only; it does not close PMS-AUD-002 or any application finding.

| Register | Current records | Structural result | Current status/evidence result |
|---|---:|---|---|
| MASTER_AUDIT_REGISTER.csv | 117 | All rows parse to 11 columns; IDs unique | 15 blank finding statuses; the whitespace-only prefix on PMS-SCH-012 was normalized to `AUDITING` without changing its semantic status; no blank status inferred |
| DEPENDENCY_REGISTER.csv | 127 | All rows parse to 7 columns; IDs unique | Ten blank dependency types; DEP-072 has blank status; DEP-100 and DEP-124 have prose in the status column and require row-level source reconciliation |
| CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv | 64 | All rows parse to 11 columns; IDs unique | 64 OPEN |
| TEST_AND_ACCEPTANCE_REGISTER.csv | 89 | All rows parse to 6 columns; IDs unique | 89 NOT_STARTED |
| FIELD_DICTIONARY_BASELINE.csv | 771 | All rows parse to 11 columns | 677 VERIFIED_SOURCE_REVIEW; 89 PARTIAL_EVIDENCE; five UNCLASSIFIED |
| RELATIONSHIP_REGISTER.csv | 124 | All rows parse to 8 columns | Relationship evidence remains subject to its linked acceptance/design closure |
| SCHEMA_INVENTORY.csv | 47 | All rows parse to 7 columns | Inventory only; not an approved target schema |
| LEGACY_TO_CANONICAL_MAPPING.csv | 5 | All rows parse to 9 columns | Entity-level mapping only; field/FK mapping remains open |

### Semantic integrity exceptions

- The 15 blank master finding statuses remain exactly as listed in section 7. The leading whitespace on PMS-SCH-012 was normalized to `AUDITING` as a formatting-only correction; no status was promoted or inferred.
- The ten blank dependency types remain DEP-065, DEP-069, DEP-070, DEP-071, DEP-072, DEP-074, DEP-075, DEP-076, DEP-077 and DEP-080.
- DEP-072 has no status.
- DEP-100 has a long action/UI recommendation embedded in the status column. DEP-124 has a closure instruction embedded in the status column. Both rows are seven columns wide, so width-only validation does not detect the semantic column shift. Reconstruct each row only from the source audit and original evidence; do not infer the intended status or dependency type.
- The 64 cross-work-package records are all OPEN; the 89 acceptance scenarios are all NOT_STARTED. Their presence and mapping do not constitute completed work or passed tests.

### Control disposition

No finding, dependency, cross-work-package item, dictionary field or acceptance scenario was promoted or closed by this validation. Existing IDs were retained; no duplicate IDs were added. TST-AUD-002 remains NOT_STARTED and must eventually execute the schema, width, uniqueness, status-domain and cross-register checks as an acceptance test. This static read-back is not a substitute for that test.

This validation confirms why the execution reset must include control-record repair as a bounded activity, but must not delay target design for unrelated defect resolution. Only the semantic integrity defects that affect reliable traceability are to be reconciled before their affected records are used as implementation controls.
