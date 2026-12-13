# Database Import Preflight Source Audit

**Date:** 2026-12-13  
**Branch:** `modernization/control-baseline`  
**Source:** `Code.gs` — `assertDatabaseImportCoverage_`, `sanitizeImportedSheetRows_`, `apiImportDatabaseFromGoogleSheet`; `DatabaseSchemaManifest.gs`; existing PMS-MIG-002 / PMS-MIG-003, DEP-050 / DEP-062, XWP-008 and TST-REF-003.  
**Evidence boundary:** Static repository source review only. No spreadsheet was opened, no import was run, and no TEST or production data was read or modified.

## 1. Existing import sequence established from source

1. `apiImportDatabaseFromGoogleSheet` authorizes an Administrator before opening the supplied source spreadsheet and re-authorizes inside a ScriptLock.
2. It resolves the target through `getMasterSpreadsheet_()`; this is the currently bound master database, not a separately supplied TEST target.
3. `assertDatabaseImportCoverage_` compares source/target presence of populated database tabs and rejects certain missing-populated-tab combinations. It does not require exact coverage of every registered manifest table when both sides are absent/empty or when a matching sheet is skipped later.
4. For each source/target tab pair present, import planning checks exact source/target header text and captures source rows plus target values/formulas for rollback.
5. Imported text beginning with formula/control characters is escaped by `sanitizeImportedSheetRows_`.
6. The source file's last-updated timestamp is checked before and after plan capture to detect source changes during planning.
7. A backup copy of the bound master is made, then each planned target tab is cleared and replaced with source rows. The API request ledger is not imported; completed replay responses in the target ledger are invalidated.
8. On a write/audit exception, captured target snapshots are restored. Successful completion returns updated tab/row counts and backup reference.

## 2. Pre-write integrity controls not present in this path

The reviewed import plan does not perform a read-only row-level preflight for:

- Required/nonblank and table-wide unique primary-key values for each registered table.
- Duplicate IDs in one table that make existing first-match consumers ambiguous.
- Typed foreign-key existence, exact-one cardinality, Project ownership and cross-table collision semantics.
- Project → Module → Activity → Task → Sub-Task immediate-parent and denormalized ancestry consistency.
- Typed polymorphic schedule endpoints, relationship classes, duplicate active edges and cycle constraints.
- Project calendar catalog-version/hash resolution and complete historical assignment-chain integrity.
- Active JSON reference lists, immutable snapshot structure/provenance and Change Set journal/request/actor links.
- User_ID/User_Email consistency and internal assignee same-Project identity.
- Manifest version / full 47-table inventory parity as a single exact gate.

The import path also does not perform successful-write read-back reconciliation of row counts, primary-key sets, hashes and referential integrity. Existing backup and rollback code are valuable safeguards but do not replace preflight or prove a successful import is semantically valid.

## 3. Existing control records — no duplicate finding

This evidence supports the existing records and does not create a new finding:

- **PMS-MIG-002 / DEP-050 / XWP-008:** row-level import integrity and preflight gap.
- **PMS-MIG-003 / DEP-062:** destination is the bound master and lacks a separate mandatory TEST-target gate.
- **PMS-SCH-023 / DEP-053:** duplicate table-local endpoint IDs can be resolved by first-match logic.
- **PMS-SCH-026:** global calendar-assignment identity and historical catalog resolution gaps.
- **PMS-SEC-005:** Project assignment User_ID/User_Email mismatch semantics.
- **PMS-SCH-029:** incomplete/foreign-Project baseline snapshot validation.

TST-REF-003 has been expanded to cover the full registered 47-table inventory, table-wide primary-key validation, typed references, hierarchy, polymorphic edges, calendar history, JSON and journal integrity, successful read-back reconciliation and rollback evidence. It remains **NOT_STARTED**.

## 4. Required target import contract

Before any target row is replaced, a future import service must:

1. Require a separately configured TEST target and prove it differs from the bound WebApp/production database; reject absent or invalid TEST binding.
2. Validate the full approved table inventory, including auxiliary tables, manifest/version and exact headers.
3. Build a complete read-only preflight over every source table, reporting missing/duplicate keys and every typed relationship, ancestry, ownership, JSON, snapshot, calendar and journal exception.
4. Reject invalid or ambiguous rows before the first target write; never silently repair or discard legacy history.
5. Capture complete target before-images, perform the TEST import, then read back and reconcile row counts, key sets, hashes and relationships.
6. Rehearse failure/rollback and verify the restored target against its pre-import snapshot.
7. Keep production ineligible unless a separate explicit production authorization is granted under the binding programme controls.

## 5. Status

This is a source-backed design/preflight audit only. No code, manifest, database binding, spreadsheet, TEST data, production data or deployment was changed. Zero-cost and historical-preservation decisions remain binding.