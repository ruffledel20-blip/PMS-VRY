# WP-03 First Bounded Implementation Package — Core Project Execution Schema Contract

**Package ID:** WP03-PKG-001  
**Status:** DESIGN PACKAGE DEFINED — OFFLINE CONTRACT VALIDATION ONLY  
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
3. Extend the closure registers with the DEC-017 physical fields and typed event/evidence relationships; the current tranche adds 35 physical field records and nine relationship records, linked to existing acceptance scenarios.
4. A deterministic report that lists any schema-spec inconsistency without changing source data or auto-correcting the specification.
5. A traceability report linking the package to the existing acceptance scenarios listed in the schema specification. Their statuses remain NOT_STARTED until executed under the approved conditions.

## 5. Exit criteria for offline package completion

- The validator and all package-specific deterministic tests pass.
- Every table/header/key/relationship in the JSON matches DEC-017/018 and the approved logical contract.
- Every assignment grant is an explicit Assignment_ID + Resource_Key + Action_Key decision; absent rows deny.
- No N/A, trusted-Administrator-only or system-only applicability cell becomes an ordinary assignment grant.
- Event and evidence ownership is exact and all terminal evidence is reconstructable and hash-verifiable.
- The output identifies all remaining platform, TEST, migration and whole-application schema gaps; it does not promote acceptance or programme gates.

## 6. Readiness gates after offline completion

Offline completion can establish design-artifact consistency only. Before runtime schema initialization, the programme still requires isolated Apps Script/Sheets integration evidence for locking, ambiguous writes, partial failures, concurrency, quotas, backup/restore and measured capacity; complete generator/manifest/diagnostic/consumer parity; and explicit authorization for any TEST environment setup or mutation. TEST validation remains mandatory before Production.

Permission migration remains separately blocked on exact Assignment_ID/User_ID/Project_ID mapping and reviewed endpoint/resource/action mappings. The previously supplied Production permission/identity snapshot was limited to one active Administrator assignment (ASG-0001 → USR-001 → PRJ-BSCS); it does not support non-Administrator role fan-out. The sample legacy workbook is migration evidence, not the target schema.

## 7. Current closure baseline and first next action

The closure tranche has now materialized the physical fields absent from the earlier target dictionary: 35 DEC-017 fields across `Permission_Grants`, `Permission_Grant_Events`, `API_Request_Events`, `Core_Execution_Operation_Events` and the operation sequence/attempt fields. Nine supporting typed relationships are added to the relationship register and closure matrix. The existing acceptance scenarios are cross-linked; no test status is promoted.

**Next:** implement the offline schema-spec validator and deterministic tests against `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json`. Do not modify runtime schema files or access any spreadsheet while doing so.
