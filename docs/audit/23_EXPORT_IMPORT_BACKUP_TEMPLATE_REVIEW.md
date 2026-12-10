# Export, Import, Backup, and Template Transfer Review

**Review branch:** `audit/repository-review`  
**Review type:** Read-only static source inspection  
**Application changes:** None  
**Runtime verification:** Not performed; no live spreadsheet or Apps Script deployment was accessed.

## Scope inspected

- `Code.gs`: `apiExportScopedDatasetCsv()`, `convertRecordsToCsv_()`, `apiCreateDatabaseBackupCopy()`, `apiCreateDatabaseTemplateCopy()`, `assertDatabaseImportCoverage_()`, `sanitizeImportedSheetRows_()`, and `apiImportDatabaseFromGoogleSheet()`.
- `Security.gs`: API allowlist, request schemas, response contracts, role permission ceilings, effective permission construction, and `assertPermission_()`.
- `index.html` and `Presentation.html`: database transfer modal, import confirmation, and CSV download caller paths.

## Confirmed positive controls

1. **API exposure is allowlisted.** Database backup, template, import, and CSV export functions appear in the server API allowlist and have request/response contracts.
2. **Database transfer is Administrator-gated.** Backup, template creation, and import call `assertDatabaseTransferAdmin_()`; import checks authorization before opening the supplied Drive spreadsheet and re-authorizes inside the mutation lock.
3. **CSV export is permission- and project-scoped.** Dataset-specific exports require module export permission and a project ID. Project rows are filtered to assigned projects unless the caller is a global viewer. Workload uses `Assigned_Project_ID`; procurement and financial exports use `Project_ID`.
4. **CSV formula injection mitigation exists.** String cell values beginning with whitespace/control characters followed by `=`, `+`, `-`, or `@` are prefixed with an apostrophe before CSV quoting. Numeric values are not converted to strings for this check, so legitimate negative numeric values remain numeric text.
5. **Export records an audit event.** Successful scoped CSV export writes an `EXPORT_CSV` audit record with row count and dataset/module context.
6. **Missing export tabs are disclosed.** The API returns `missingTabs`; both frontend templates warn that the CSV contains only available records rather than silently presenting it as complete.
7. **Database backup is a full Google Sheets file copy.** It uses Drive `makeCopy()` and records a `DATABASE_EXPORT` audit event. If audit recording fails, the newly created copy is trashed as compensation.
8. **Blank template is header-only.** The template builder copies headers from the current database tables and includes the phase-specific Escalations, PMO_Snapshots, and Client_Presentations tables. It does not intentionally copy project records.
9. **Import requires schema alignment.** It checks source/target database coverage and exact header count, names, and order for each matching table before applying writes.
10. **Import captures rollback state.** It snapshots destination values and formulas, creates a full pre-import backup, applies the planned rows, invalidates table caches and completed idempotency replay responses, writes an audit record, and attempts rollback on failure.
11. **Imported formula-like strings are neutralized.** String cells beginning with whitespace followed by `=`, `+`, `-`, or `@` are prefixed with an apostrophe. Typed numbers, booleans, dates, and nulls remain unchanged.
12. **Source consistency is checked.** Import compares the source spreadsheet's last-updated timestamp before and after reading the plan and rejects a source that changed during planning.

## Important limitations and unresolved risks

### 1. Import is a live-database replacement workflow, not a dry-run workflow

The UI confirmation clearly warns that matching live database tabs will be replaced. The server then applies the import directly after creating a backup. There is no separate user-visible dry-run report that lists every tab, row count, schema difference, or the exact source/target identity for final approval.

**Recommendation:** Before any production use, add a read-only import preview and an explicit second confirmation showing source spreadsheet ID/name, target environment/database ID, per-tab row counts, and the fact that target rows will be replaced. This is separate from the existing authorization and backup safeguards.

### 2. Import is not independently restricted to a verified TEST destination

The import function uses the configured master spreadsheet as its target and does not visibly require an explicit TEST environment marker, compare the target ID to an independently configured TEST spreadsheet ID, or reject a known production ID. Administrator authorization and a backup do not establish that the destination is safe for testing.

**Disposition:** This repeats the existing finding **PMS-DATA-002**. No import was executed. Do not run this workflow against production.

### 3. Import does not establish a typed, semantic schema contract

Exact header names and order prove only structural column alignment. They do not prove that the source rows have valid IDs, unique primary keys, valid foreign keys, allowed workflow statuses, correct numeric types, valid dates, or consistent Project → Module → Activity → Task → Sub-Task ancestry.

**Recommendation:** Build a read-only pre-import validator using the canonical data dictionary. It should check primary-key uniqueness/nonblank rules, foreign-key existence and project ownership, hierarchy ancestry, status enums, semantic numeric/date/currency constraints, and required system records. Report errors before any write.

### 4. Export field sets are entire row objects

Dataset exports copy all fields returned for each row, rather than selecting a documented field allowlist per dataset. The current module-level export permission and project assignment checks are positive controls, but the exported column contract is not separately documented as a disclosure boundary.

**Recommendation:** Define a versioned export field list per dataset. Explicitly classify internal, security-sensitive, operational, and client-shareable fields. Keep the existing module permission and project scoping checks; do not silently remove columns until current consumers and user expectations are mapped.

### 5. Partial exports can still be downloaded

If a configured tab is missing, the API returns the rows from available tabs and lists missing tabs. The UI displays a warning and proceeds with the download. This is transparent behavior, but downstream consumers may still mistake a partial CSV for a complete dataset if they ignore the warning.

**Recommendation:** Include a completeness marker and schema/version metadata in the export contract, or make incomplete export require explicit confirmation. Preserve the missing-tab list.

### 6. CSV output has no explicit schema version or stable column order contract

Columns are formed from the first-seen union of object keys across returned rows. When no rows exist, the function returns `No_Records` instead of the dataset's header row. This is workable for ad hoc downloads but weak for repeatable machine-to-machine exchange.

**Recommendation:** Define dataset-specific ordered headers and an export schema version. Keep human-readable CSV download compatibility while offering a separately versioned interchange format if needed.

### 7. A second report-export endpoint has a separate dataset contract

`apiGetProjectModuleReportData()` is a distinct export path used for project-module reports. It has an explicit module-key map, requires the corresponding module's `export` permission, filters records by the module's project ownership field, and removes the internal `_rowIndex` property. Team Workload correctly uses `Assigned_Project_ID`; the other mapped report datasets use `Project_ID`. Project Progress has an additional submitter filter for Project Team Members.

This endpoint returns the remaining row fields without a dataset-specific field allowlist. It also has a different response shape and module coverage from `apiExportScopedDatasetCsv()`. The two paths should be documented as separate consumers of one canonical export contract, not assumed to be interchangeable.

**Recommendation:** Consolidate export metadata (dataset key, permission module, project key, canonical entity, ordered fields, sensitivity classification, schema version) into a shared read-only registry. Migrate callers only after parity tests prove that existing reports and downloads retain their expected fields and access rules.

## Canonical hierarchy implications

The schedule export uses legacy storage table names and export record types such as `MAIN_WBS`, `ACTIVITIES`, `SUB_ACTIVITIES`, and `TASKS`. Those are legacy storage/API labels, not the canonical entity names. The canonical export contract should identify the entities as:

- Project
- Module
- Activity
- Task
- Sub-Task

The export must preserve the original stored identifiers and relationships through explicit table-specific adapters. In particular, current execution storage uses `Main_WBS_ID` for Module, `Sub_Activity_ID` for Task, and `Task_ID` for Sub-Task. Do not globally rename or reinterpret these fields in historical exports.

## Required TEST verification before any transfer workflow is approved

- Confirm the actual TEST and production spreadsheet IDs and environment configuration without exposing credentials.
- Confirm the import target is the independently configured TEST spreadsheet and cannot resolve to production.
- Run import preview only; verify no rows or formulas change.
- Test matching and mismatched headers, missing populated tabs, empty optional tabs, and source changes during planning.
- Test duplicate/blank IDs, invalid foreign keys, cross-project references, invalid hierarchy ancestry, unknown status values, booleans in numeric fields, malformed dates, and invalid currency codes.
- Confirm formula-like text is stored literally and negative numeric values remain numeric.
- Simulate a controlled failure after one table write and verify all tables and the idempotency ledger are restored.
- Verify the backup exists and can be opened/restored in a separate TEST copy.
- Verify export permission denial for each role, assigned-project scoping, global-viewer behavior, and no cross-project leakage.
- Verify export field allowlists, stable column order, empty datasets, and incomplete-schema behavior.
- Verify the audit log records actor, source/target identity, affected tables, row counts, and backup reference.

## Conclusion

The transfer workflows contain meaningful authorization, audit, backup, schema-alignment, formula-injection, and rollback controls. They are not yet safe to use as a migration mechanism for the canonical hierarchy because the import is live-targeted, has no semantic data validation or preview, and lacks an independently enforced TEST destination. Treat these workflows as Administrator-only utilities and do not use import or start-fresh against production. No application code or spreadsheet data was changed during this review.
