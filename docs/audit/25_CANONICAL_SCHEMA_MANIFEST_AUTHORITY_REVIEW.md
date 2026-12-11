# Canonical Schema Manifest Authority and Source-File Gap

**Review branch:** `audit/repository-review`  
**Review type:** Read-only static repository inspection  
**Application changes:** None  
**Runtime verification:** Not performed.

## 1. What the repository currently declares

`DatabaseSchemaManifest.gs` describes itself as the runtime projection of:

`docs/modernization/PHASE1_5_DATABASE_SCHEMA_MANIFEST.json`

It also says the two representations must remain in exact parity and that tests enforce the match.

The runtime manifest currently declares:

- `manifestVersion`: `2026-12-10-hierarchy-storage-alignment-pending`
- `authoritativeForFreshInitialization`: `false`
- Business hierarchy: Project → Module → Activity → Task → Sub-Task
- Required canonical storage mapping:
  - Project: `Projects / Project_ID`
  - Module: `Modules / Module_ID`
  - Activity: `Activities / Activity_ID`
  - Task: `Tasks / Task_ID`
  - Sub-Task: `Sub_Tasks / Sub_Task_ID`
- Current internal storage mapping:
  - Project: `Projects / Project_ID`
  - Module: `Main_WBS / Main_WBS_ID`
  - Activity: `Activities_Schedule / Activity_ID`
  - Task: `Sub_Activities / Sub_Activity_ID`
  - Sub-Task: `Tasks / Task_ID`
- `storageAlignmentStatus`: `PENDING`

This is an explicit declaration of the desired hierarchy and storage direction. It is not evidence that the spreadsheet tabs, source code, API contracts, or deployed database have already been migrated.

## 2. Verified missing source artifact

The referenced JSON path was requested from the review branch and returned GitHub `404 Not Found`. The expected `docs/modernization/README.md` path was also not found.

Therefore, the runtime JavaScript manifest references a canonical JSON source file that is absent from the inspected branch. The comment's claimed source-of-truth and parity-test relationship cannot be independently verified from the checked-in files.

This does not prove that no external copy exists or that no uninspected private/local test exists. It establishes only that the expected file is not present at the declared repository path in the reviewed branch.

## 3. Why this matters

There are currently three different concepts that must not be conflated:

1. **Business target model:** Project → Module → Activity → Task → Sub-Task.
2. **Declared desired storage mapping:** canonical sheet names and IDs in the runtime manifest.
3. **Current internal storage mapping:** legacy tabs and ID fields used by the application.

The runtime manifest explicitly marks the storage alignment pending and is not authoritative for fresh initialization. It must not be used to authorize database creation, tab renaming, or live-data migration.

Without a checked-in canonical source artifact and verified parity mechanism, future edits could cause the runtime manifest, schema documentation, Apps Script code, and test expectations to diverge.

## 4. Recommended resolution sequence

1. Confirm the intended canonical business hierarchy and target tab/ID names against the user's stated requirement.
2. Inventory every existing table, header, reader, writer, API request/response, UI caller, report, export, formula, trigger, and external integration.
3. Create a versioned canonical schema source under `docs/modernization/` containing the full field-level dictionary, relationship map, enum catalogue, type/format rules, and explicit legacy aliases.
4. Define whether the JSON file or a generated artifact is authoritative; avoid maintaining two manually edited sources.
5. Add a free, local/static parity check that compares the authoritative source with the Apps Script runtime projection and reports differences without accessing or modifying any spreadsheet.
6. Keep the fresh-initialization authority flag false until a separately reviewed schema version, isolated TEST initialization, and restore/regression evidence are approved.
7. Produce an explicit migration plan with preflight, backup, dry-run, compatibility adapters, ID preservation, row reconciliation, rollback, and production approval gates.

## 5. Safety constraints

- Do not rename tabs or columns as part of resolving this documentation gap.
- Do not regenerate IDs or rewrite historical foreign keys.
- Do not treat the desired target mapping as an already-approved live schema.
- Do not run fresh-database initialization or import as a shortcut.
- Keep production untouched and perform runtime verification only against an independently identified TEST project and spreadsheet after access and approval.

## Conclusion

The repository already records the user's requested canonical hierarchy and desired target tab/ID names, but it explicitly marks storage alignment pending and fresh-initialization authority false. The JSON file named as the canonical source is absent at the declared path in the reviewed branch. The next schema-design step is to establish one checked-in, versioned source of truth and a free parity check, while preserving all current storage and production data until the migration is separately approved.


## 4. Latest source-authority verification — Document 66

The repository tree contains no JSON files, and the path referenced by DatabaseSchemaManifest.gs (docs/modernization/PHASE1_5_DATABASE_SCHEMA_MANIFEST.json) is absent. The runtime manifest is explicitly non-authoritative and storage alignment is pending. Fresh initialization is blocked; DatabaseSchemaAudit also calls the fresh-init validator, so read-only diagnostics are blocked. This refines the existing authority and diagnostic coupling findings. No source change is made here.
