# 66 — Canonical Schema Authority, Manifest Parity, and Diagnostic Safety Gate

**Branch:** `audit/repository-review`  
**Source files:** `DatabaseSchemaManifest.gs`, `FreshDatabaseInitializer.gs`, `DatabaseSchemaAudit.gs`, `Database.gs`, repository tree  
**Related documents:** 13, 25, 30–32, 43, 48–49, 54–65  
**Review type:** Read-only source/artifact inventory  
**Status:** Authority decision required; no manifest, initializer, diagnostic or schema changes made.

## 1. Executive result

The repository does not currently contain an authoritative, executable canonical schema source:
- `DatabaseSchemaManifest.gs` describes itself as a runtime projection of `docs/modernization/PHASE1_5_DATABASE_SCHEMA_MANIFEST.json`.
- The referenced JSON file and the `docs/modernization` path are absent from the current branch tree. No JSON files are present in the repository tree.
- The runtime manifest sets `authoritativeForFreshInitialization: false`.
- Its version is `2026-12-10-hierarchy-storage-alignment-pending`.
- Its execution hierarchy target mapping is Projects/Project_ID → Modules/Module_ID → Activities/Activity_ID → Tasks/Task_ID → Sub_Tasks/Sub_Task_ID, while its internal storage mapping remains Projects → Main_WBS → Activities_Schedule → Sub_Activities → Tasks.
- `FreshDatabaseInitializer.gs` blocks fresh initialization until the manifest is authoritative and storage alignment is ALIGNED.
- `DatabaseSchemaAudit.gs` calls the same fresh-initialization validator before performing its read-only audit, so the read-only diagnostic is also blocked while the manifest remains non-authoritative.

This is the existing PMS-DB-001 diagnostic/initializer coupling and PMS-DOC-001 missing canonical schema artifact. The repository has no offline test runner/package manifest; prior tests exist only as a written specification.

## 2. Runtime manifest facts

`PMS_DATABASE_SCHEMA_MANIFEST_`:
- Contains 47 table definitions.
- Represents 771 declared headers.
- Has 44 keys corresponding to `DB_CONFIG.TABS` plus three auxiliary tables: Client_Presentations, Escalations, PMO_Snapshots.
- Requires no optional compatibility tabs.
- Declares the strict Project → Module → Activity → Task → Sub-Task hierarchy.
- Marks storage alignment PENDING and fresh initialization authority false.
- Lists ordered headers but does not itself define full semantic field types, null/blank behavior, ranges, precision, units, enum/state transitions, security classification, reader/writer ownership or migration aliases.

A header manifest is not yet a complete canonical data dictionary. Documents 30, 36, 43–65 supply the field-level semantic and reader/writer profile work still required.

## 3. Fresh initializer authority gate

`validateFreshDatabaseManifest_(schemaManifest)` validates:
- authoritativeForFreshInitialization is true;
- exact hierarchy names and prohibited parent relationships;
- storageAlignmentStatus is ALIGNED and required storage mapping equals target tabs/IDs;
- exactly 47 required tabs;
- no optional compatibility tabs;
- unique table keys/sheet names and unique trimmed headers;
- exact DB_CONFIG.TABS key/name parity for 44 configured keys;
- exactly three auxiliary tables.

The validator is used by:
- `initializeFreshDatabaseSpreadsheet_`;
- `createFreshDatabaseSpreadsheet_`;
- `auditPmsDatabaseSchemaReadOnly_` through DatabaseSchemaAudit.gs.

Fresh initialization is appropriately blocked while storage alignment is pending. The read-only audit, however, should be able to report the current non-authoritative state and actual target differences without implying or authorizing initialization.

## 4. Diagnostic/authorization boundary — PMS-DB-001

**Observed:** `auditPmsDatabaseSchemaReadOnly_` invokes `validateFreshDatabaseManifest_`, which throws immediately when authoritativeForFreshInitialization is false or storage alignment is pending. It therefore cannot report missing tabs, header mismatches or hierarchy row defects while the manifest is pending.

**Required design separation:**
1. `validateManifestStructure_`: checks that the manifest object is internally well-formed (table count, unique names/headers, mapping shape, version).
2. `assertFreshInitializationAuthorized_`: checks owner approval, authoritative source, ALIGNED storage mapping, TEST-only target/script/environment guards, and fresh spreadsheet conditions.
3. `auditDatabaseAgainstManifestReadOnly_`: may compare a supplied target against a draft/non-authoritative manifest but must label results as diagnostic-only and must never call initialization, binding, reset, migration or write paths.

A diagnostic result must not be used as authorization to create or modify a database. Preserve the explicit separate-TEST requirement and production deny-list.

## 5. Canonical source artifact decision

The runtime comment expects a JSON source file but it is absent. The repository must adopt exactly one source of truth:
- Either restore a versioned canonical JSON manifest and generate the Apps Script runtime projection from it, with an offline parity test; or
- Explicitly declare the Apps Script manifest itself as the source of truth and remove the stale JSON projection claim, with a deterministic export/test format.

Do not maintain two manually edited authorities. No choice is approved by this document.

Recommended path is a versioned JSON manifest plus generated runtime projection because the current source comment and intended parity tests already describe that architecture. Before creating it, reconcile all 47 tables/771 headers with the field-level dictionary, the canonical hierarchy target, and explicit legacy storage adapters. The JSON must not silently authorize fresh initialization while storage remains PENDING.

## 6. Hierarchy target versus current storage

Current runtime storage remains:
- Project: Projects / Project_ID
- Module: Main_WBS / Main_WBS_ID
- Activity: Activities_Schedule / Activity_ID
- Task: Sub_Activities / Sub_Activity_ID
- Sub-Task: Tasks / Task_ID

Manifest target:
- Project: Projects / Project_ID
- Module: Modules / Module_ID
- Activity: Activities / Activity_ID
- Task: Tasks / Task_ID
- Sub-Task: Sub_Tasks / Sub_Task_ID

This target is consistent with the user's approved canonical vocabulary direction, but it is not a live schema. It requires a versioned migration blueprint, explicit compatibility readers/writers, ID/foreign-key preservation, backup/restore, TEST fixtures and owner approval. Do not rename tabs or IDs merely to make the runtime match the manifest.

## 7. Repository test readiness

Current repository inventory:
- No JSON source manifest file.
- No `package.json`, Node test runner, or test directory found in the inspected tree.
- No GitHub Actions workflow was found in prior audit.
- Documents 53 and 56–65 specify dependency-free Node tests but none have been implemented or executed.

Test implementation is blocked until:
1. canonical schema authority is selected;
2. manifest and data dictionary agree on exact field semantics;
3. current legacy storage compatibility is represented explicitly;
4. owner decisions that affect assertions are resolved or clearly marked as unresolved/non-asserting;
5. a local free Node.js runtime is available and version checked.

Use Node built-in `node:test`, `node:assert/strict`, `node:fs`, and `node:path` only. No npm packages, paid CI, Google API calls, Apps Script execution or live spreadsheet access.

## 8. Owner decisions and next gate

| Decision | Status |
|---|---|
| Canonical source authority: JSON + generated runtime projection vs JS manifest authority | Owner approval required |
| Target hierarchy storage names and ID migration | Blueprint exists; no schema approval/migration |
| Read-only diagnostic must work while manifest non-authoritative | Required safety design; implement only after review/TEST |
| Fresh initializer must remain blocked until aligned and TEST-only | Required guardrail |
| Offline static test suite authority and baseline | Pending canonical source decision |

## 9. Next work

1. Reconcile manifest fields and current DB_CONFIG.TABS/initializer/migration headers table-by-table.
2. Complete field dictionary coverage and cross-module reader/writer census.
3. Prepare one versioned source manifest and generated runtime parity plan for owner approval.
4. Separate diagnostic structural validation from fresh-initialization authorization.
5. Implement offline Node tests only after the authority decision; no cloud CI or paid tooling.
6. Verify a separate TEST Script ID and spreadsheet ID before runtime tests; explicit approval before any TEST mutation.

No user action is required now. No manifest/source file, initializer, diagnostic, spreadsheet, Script Properties, trigger, deployment or production setting changed.
