# Register Integrity Reconciliation Audit

**Date:** 2026-12-14  
**Branch:** modernization/control-baseline  
**Scope:** Structural validation of authoritative CSV control registers.  
**Status:** OPEN — malformed existing rows identified; no automatic row repair performed.

## 1. Purpose

The master audit and dependency registers are authoritative programme-control artifacts. Their CSV records must parse consistently with their header schemas so that finding IDs, evidence, statuses, dependencies and acceptance criteria cannot shift between columns or be misread by downstream review.

## 2. Expected schemas

| Register | Expected columns |
|---|---:|
| MASTER_AUDIT_REGISTER.csv | 11 |
| DEPENDENCY_REGISTER.csv | 7 |
| TEST_AND_ACCEPTANCE_REGISTER.csv | 6 |
| CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv | 11 |
| WP03_ACCEPTANCE_TRACEABILITY.csv | 16 |

## 3. Verified structural exceptions

A quote-aware CSV parse of the current modernization branch found:

### MASTER_AUDIT_REGISTER.csv

19 existing finding rows do not parse to the required 11 columns:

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

19 existing dependency rows do not parse to the required 7 columns:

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

This was read-only structural validation. No register row was changed as part of the validation itself, and no application source, runtime, spreadsheet, TEST or Production resource was accessed or modified.