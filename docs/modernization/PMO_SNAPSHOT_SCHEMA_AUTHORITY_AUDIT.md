# PMO Snapshot Schema Authority Audit

**Date:** 2026-12-13  
**Branch:** `modernization/control-baseline`  
**Scope:** Source-backed audit of the PMO_Snapshots auxiliary table header contract and its initializer, runtime writer, import, template and readiness consumers.  
**Status:** AUDIT RECORDED — NO RUNTIME CHANGE AUTHORIZED

## 1. Evidence inspected

- `DatabaseSchemaManifest.gs` — current 47-table manifest definition, including `PMO_SNAPSHOTS` / `PMO_Snapshots` and its ordered 13-header array.
- `FreshDatabaseInitializer.gs` — fresh-database validation requires 47 manifest tables, checks each table's header uniqueness/format, and explicitly expects `PMO_SNAPSHOTS|PMO_Snapshots` among three auxiliary tabs outside the 44 `DB_CONFIG.TABS` keys.
- `Code.gs` — `PHASE19_HEADERS_` independently repeats the same ordered 13 headers; `ensurePhase19Sheet_` uses that array only when creating a missing sheet or initializing a sheet with zero rows.
- `Code.gs` — `apiCapturePmoSnapshot` reads whatever header row currently exists and maps the record by those names. It checks that `Snapshot_ID` exists but does not verify exact header count, order, duplicates or full parity before append.
- `Code.gs` — readiness reporting checks whether the PMO snapshot tab exists, not whether its headers match the manifest.
- `Code.gs` — database template generation separately uses `PHASE19_HEADERS_` for the PMO_Snapshots header-only sheet.
- `Code.gs` — generic import coverage/planning includes the PMO auxiliary tab through the established auxiliary-table contract; the import audit remains governed by PMS-MIG-002 for row-level preflight gaps.

## 2. Verified findings

1. `PMO_SNAPSHOTS` is already included in the 47-table manifest and schema inventory as `MANIFEST_AUXILIARY`; it is not a missing manifest table and is not one of the 44 `DB_CONFIG.TABS` entries.
2. Fresh initialization explicitly recognizes it as one of three auxiliary tabs and validates the manifest header array structurally.
3. The ordered header definition is duplicated between `DatabaseSchemaManifest.gs` and `PHASE19_HEADERS_` in `Code.gs`. Current source shows the two arrays contain the same 13 names in the same order; this is duplicate authority even though no present mismatch was observed.
4. Existing populated PMO snapshot sheets are not checked for exact header parity before snapshot append/read. A reordered, extra, missing or duplicate header can therefore produce malformed row mapping or incomplete reads without being rejected by the current PMO writer.
5. Template generation consumes the duplicate runtime array rather than deriving its headers from the manifest. Readiness checks presence only.

## 3. Canonical design disposition

- Keep `PMO_SNAPSHOTS` as an explicit manifest auxiliary table. Do not add it to `DB_CONFIG.TABS` merely to remove the auxiliary distinction.
- Once the canonical schema is approved, the manifest table definition must be the sole ordered-header authority. Runtime consumers should resolve the PMO table definition by its stable table key and obtain its sheet name and headers from that definition.
- Remove the independent `PHASE19_HEADERS_` authority only as part of an approved implementation change; do not make a partial runtime edit during this audit.
- Introduce a read-only exact-header validator that compares the existing sheet's complete header row to the approved manifest order and reports missing sheet, empty sheet, exact match, and mismatch as distinct states.
- Before any write, fail closed on a populated-sheet mismatch. Do not rewrite, reorder, append missing columns, or otherwise repair a populated historical sheet automatically.
- Fresh initialization, template generation, import coverage/planning, readiness checks, PMO snapshot writer/reader and reset routines must consume the same manifest-derived table contract.
- Preserve all existing snapshot rows and IDs. Any legacy mismatch must be reported as a review exception and resolved only through an explicitly approved, auditable migration in TEST.

## 4. Acceptance mapping

This audit refines the existing `XWP-027` and `DEP-076`; it does not create a duplicate finding. Existing `TST-REP-004` already covers manifest/initializer/import/template/reset parity and empty/missing/inaccessible/read-failure distinctions. Extend its evidence checklist at implementation planning to include:
- exact 13-column ordered-header comparison on populated PMO_Snapshots sheets;
- mismatch rejection before append/import;
- template and initializer headers derived from the same manifest entry;
- read-only verification that existing snapshot rows and IDs remain unchanged;
- reset behavior that does not silently erase historical snapshots.

No additional finding or relationship is required from this source pass.

## 5. Limitations

No live spreadsheet, TEST database, production database, historical PMO snapshot row or actual populated-sheet header was inspected. This is a source-contract audit only. It does not establish whether any deployed database currently has a header mismatch.

## 6. Safety statement

No application source, runtime manifest, spreadsheet, database binding, TEST data or production data was modified. No migration, deployment, paid service or external API was used. All implementation remains blocked by the existing audit/design gates.
