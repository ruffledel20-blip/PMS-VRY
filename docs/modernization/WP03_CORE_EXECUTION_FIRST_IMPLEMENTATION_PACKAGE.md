# WP-03 First Bounded Implementation Package — Core Project Execution Schema Contract

**Package ID:** WP03-PKG-001  
**Status:** DESIGN PACKAGE AND OFFLINE VALIDATOR IMPLEMENTED — USER TEST EXECUTION PENDING  
**Date:** 2026-12-17  
**Authoritative branch:** `modernization/control-baseline`  
**Schema artifact:** `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json`  
**Authority:** DEC-016, DEC-017, DEC-018, DEC-019

## 1. Objective

Establish one versioned, machine-readable physical schema contract for the first Core Project Execution vertical slice, covering the five-level hierarchy and the supporting Assignment, permission, request, operation, evidence and audit tables. This package converts the already-approved logical and physical design baselines into an inspectable artifact; it does not initialize or mutate runtime storage.

This is a bounded first package, not a claim that the entire PMS-VRY target schema is closed. Other application domains remain subject to the existing closure matrix and their own evidence-backed contracts.

## 2. Included scope

- The 14 physical tables in `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json`, with exact ordered headers, keys, typed references and immutable/append-only policies.
- Project → Module → Activity → Task → Sub-Task immediate-parent and persisted Project-scope invariants.
- Assignment_ID-scoped grants and DEC-019 resource/action applicability.
- API request, operation, event, evidence-chunk and canonical Audit_Logs contracts.
- Application-enforced uniqueness/FK rules required when Google Sheets is used.
- Offline schema-spec validation and deterministic contract tests, using synthetic fixtures only.

## 3. Excluded scope

- No change to `DatabaseSchemaManifest.gs`, `DB_CONFIG.TABS`, initializer, runtime headers or existing database tabs in this package.
- No SpreadsheetApp/LockService adapter execution, live spreadsheet access, storage binding, provisioning or TEST/DEVELOP/Production mutation.
- No permission seeding, Role_Permissions rewrite, grant fan-out or migration.
- No source data correction, ID regeneration, parent inference, status normalization or historical Audit_ID rewrite.
- No deployment, publication, trigger, email or Production action.
- No paid service, subscription, API or additional operating cost.

## 4. Required offline deliverables

1. A validator that checks the schema specification parses, has exactly 14 unique table names, exact ordered headers, unique primary/alternate keys, valid internal references, valid typed-owner definitions and no duplicate column names.
2. Contract tests for the five-level typed hierarchy, Assignment_ID scope, the 28×9 DEC-019 applicability matrix, request/operation event ownership, evidence chunk ownership and Audit_Logs uniqueness semantics.
3. Complete the closure registers from the current field dictionary, schema inventory, relationship register, entity map and acceptance crosswalk. The matrix now contains 1,206 rows and covers all 771 source fields, all 108 target fields, all 72 PARTIAL_EVIDENCE/UNCLASSIFIED dictionary fields, 124 typed-reference records, 151 relationship-register rows and 28 canonical target relationship records. The source inventory has 47 tables and the hierarchy entity map has five rows.
4. A deterministic report that lists any schema-spec inconsistency without changing source data or auto-correcting the specification.
5. A traceability report linking the package to the existing acceptance scenarios listed in the schema specification. Their statuses remain NOT_STARTED until executed under the approved conditions.

## 5. Exit criteria for offline package completion

- The validator and all package-specific deterministic tests are authored; user execution is pending. The new schema-spec test file contains 11 deterministic tests.
- Static cross-check confirms 14 tables, 133 ordered columns, primary/unique/FK contracts, typed entity IDs, typed evidence owners, 28×9 applicability cells, 14 PMO dispositions and complete source/target field coverage. The user-run Node test result is still required before recording the validator as passing.
- Every assignment grant is an explicit Assignment_ID + Resource_Key + Action_Key decision; absent rows deny.
- No N/A, trusted-Administrator-only or system-only applicability cell becomes an ordinary assignment grant.
- Event and evidence ownership is exact and all terminal evidence is reconstructable and hash-verifiable.
- The output identifies all remaining platform, TEST, migration and whole-application schema gaps; it does not promote acceptance or programme gates.

## 6. Readiness gates after offline completion

Offline completion can establish design-artifact consistency only. Before runtime schema initialization, the programme still requires isolated Apps Script/Sheets integration evidence for locking, ambiguous writes, partial failures, concurrency, quotas, backup/restore and measured capacity; complete generator/manifest/diagnostic/consumer parity; and explicit authorization for any TEST environment setup or mutation. TEST validation remains mandatory before Production.

Permission migration remains separately blocked on exact Assignment_ID/User_ID/Project_ID mapping and reviewed endpoint/resource/action mappings. The previously supplied Production permission/identity snapshot was limited to one active Administrator assignment (ASG-0001 → USR-001 → PRJ-BSCS); it does not support non-Administrator role fan-out. The sample legacy workbook is migration evidence, not the target schema.

## 7. Current closure baseline and first next action

The canonical schema closure matrix is now complete for the current evidence baseline: 1,206 records, with 771/771 source-field crosswalk coverage, 108/108 target-field coverage, all 72 partial/unclassified source fields, 124 typed-reference records, 151 relationship-register rows and 28 canonical target relationship records. The 14-table Core Execution schema JSON has 133 ordered columns. DEC-019's 252 resource/action cells and 14 PMO endpoint dispositions are binding design inputs.

The four previously open event-field contracts are now resolved from `CoreExecutionPhysicalContract.gs`, `CoreExecutionPhysicalPortAdapter.gs` and the existing offline test definitions: initial `Prior_Status` is the non-null empty-string sentinel; `Event_Details` is non-null canonical JSON or a typed `EVENT_DETAILS` Evidence_ID reference; exact request/operation event payload keys are enumerated in the JSON and physical adapter contract.

The Node-only offline validator and 11 new deterministic tests are committed under `tests/`. Static contract checks have been performed against the live repository artifacts; the new tests have not yet been executed by the user. The 109/109 user-verified suite remains evidence for the earlier tested snapshot only.

**Next:** from the extracted authoritative branch's `tests` directory run `node.exe --test core_execution_schema_spec.test.js`, then `node.exe --test`. Paste both complete outputs. Expected results are 11/11 focused and 120/120 full, pending actual execution. Do not initialize schema, access spreadsheets, create an Apps Script/Sheets adapter or mutate any environment.
Historical tranche note: the 35 DEC-017 physical fields and nine supporting typed relationships described in earlier handoffs are now incorporated in the current 108-field target dictionary, 151-row relationship register, 1,206-row closure matrix and 14-table schema JSON. The offline validator is implemented; follow the test commands above. No acceptance status is promoted.


## 8. Latest verification and DEC-026 scope reconciliation — 2026-12-17

GitHub Actions run [49999582730](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49999582730) completed successfully on commit `62262666f6e2d35708b228d211d3cb02ef99652e`: full Node.js offline regression **177/177 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo**. The schema-spec validator and 11 schema-specific tests are included. This updates the earlier "user execution pending" note above. It is still synthetic/offline evidence only; no Apps Script/Sheets integration, TEST acceptance or migration has occurred.

DEC-026 confirms that the current source feature set is to be reused, not expanded. The 14-table schema remains a first Core Execution vertical slice; it is not a full 47-table target manifest. Existing schedule/calendar/dependency/Gantt/baseline, progress/EVM, milestones/deliverables, risk/issue, workload, procurement/financial and reporting structures must be reconciled to the canonical hierarchy and authorization model without introducing parallel feature models.

**Conformance issue exposed by source review:** `CoreExecutionDomain.gs` currently allows email-only Assignment matching if the server actor has no User_ID; an offline test explicitly expects this. DEC-016 requires exact stable User_ID matching and defines email as non-authorizing. This is recorded under PMS-SEC-005 and remains OPEN. The 177/177 pass is not sufficient to close it because the test currently encodes the conflicting behavior. The implementation tranche must remove the email fallback and update the regression test before design/implementation acceptance.

**Next:** complete the existing source-to-target crosswalk for retained feature domains, reconcile all 47 source inventory tables against the canonical hierarchy and the 14-table Core Execution support package, then implement the already-approved contracts and correct the exact User_ID defect. No additional feature scope is authorized.
