# 69 — Canonical Schema Authority Decision and Dictionary Reconciliation Checkpoint

**Branch:** `audit/repository-review`  
**Decision authority:** Delegated project-management / technical decision authority under Document 68  
**Review type:** Read-only architecture decision and documentation reconciliation  
**Status:** Technical architecture selected; implementation not started or authorized.

## 1. Executive decision

Select **one version-controlled JSON canonical schema and data-dictionary source, with a deterministic generated Google Apps Script runtime projection**.

This resolves the technical architecture choice left open in Document 66. The choice is made under the user's standing delegation in Document 68; it does not require a separate owner choice because it is a technical source-of-truth decision, not a business-policy decision.

The JSON source will be authoritative. The generated Apps Script file will be a build artifact and runtime projection only. It must never be manually edited as a second authority.

## 2. Rationale

This approach is preferred because it:

- Provides one reviewable, machine-readable source for all 47 tables, 771 currently declared headers, field semantics, relationships, aliases and validation metadata.
- Can be checked and generated offline using the free Node.js runtime and built-in modules only.
- Allows deterministic parity checks between the JSON source and Apps Script projection without paid CI, npm dependencies, Google API access or Apps Script execution.
- Keeps the deployed Apps Script runtime compatible with the existing project while making schema review and migration planning easier.
- Supports explicit versioning, migration aliases, deprecation periods and rollback planning.
- Prevents drift caused by manually maintaining both JSON and JavaScript schema definitions.

## 3. Source and generated artifact responsibilities

**Canonical source (authoritative):**
- Versioned JSON schema/data dictionary.
- Includes manifest version, current physical storage names, canonical target names, table keys, ordered headers, field definitions, semantic types, required/nullable/default rules, validation, enum/state references, parent/foreign-key relationships, reader/writer/API ownership, sensitivity classification, legacy aliases and test identifiers.
- Explicitly records unknown or unverified values as unresolved; no guessed enum, range, currency, unit, precision or null policy.
- Separates current physical storage from future canonical target names.

**Generated runtime projection (non-authoritative):**
- A generated Apps Script `.gs` file containing the runtime object needed by existing Apps Script code.
- Includes a generated-file banner, source version/hash and generator version.
- Must be reproducible byte-for-byte from the canonical JSON and generator.
- Any manual edit to the generated file is overwritten by generation and rejected by parity tests.

**Offline generator and tests:**
- Node.js built-in modules only (`node:fs`, `node:path`, `node:crypto`, `node:test`, `node:assert/strict`).
- No npm packages, external network, paid CI or Google services.
- Tests verify JSON validity, unique table keys, unique table names, unique/nonblank ordered headers, field-to-header coverage, valid relationship targets, explicit unresolved values, generated projection parity and unchanged source hash.
- The generator must not write to Google Sheets, Script Properties, Apps Script deployments or production configuration.

## 4. Fresh initialization and migration safety

Selecting JSON as the canonical source does **not** make the current manifest authoritative for fresh initialization.

The following remain mandatory:
1. Current storage mapping stays explicitly separate from target hierarchy naming.
2. Storage alignment remains PENDING until the complete table/field/reader/writer and compatibility inventory is reconciled and a migration plan is approved.
3. Fresh initialization remains blocked until the separately reviewed release gate is satisfied.
4. Read-only diagnostics must be designed to inspect draft/non-authoritative schema safely and must never authorize writes or initialization.
5. Any eventual migration requires a verified isolated TEST Apps Script project and TEST spreadsheet, backup/restore evidence, preserved IDs, compatibility adapters, regression tests and explicit approval before mutation.
6. No production deployment, database reset, import, schema mutation or Script Properties change is authorized by this document.

## 5. Field-contract defaults for the dictionary (technical recommendations)

Apply these as default contract patterns only where source evidence and field purpose support them; record exceptions explicitly.

- **Identifiers:** opaque strings; no arithmetic or meaning inferred from the ID; primary IDs nonblank, unique and immutable; foreign keys resolve to the declared entity and same Project.
- **Hierarchy:** Project → Module → Activity → Task → Sub-Task; each child has exactly one immediate parent. Parent ancestry is derived and validated, not trusted from independently supplied redundant IDs.
- **Dates:** date-only fields use real calendar dates in `YYYY-MM-DD` form and are not timestamps.
- **Timestamps:** represent instants, use UTC at API/contract boundaries, and retain an explicit timezone for user-facing calendar interpretation. Do not silently convert date-only values to timestamps.
- **Numbers:** strict field-specific parsing; reject booleans, whitespace-only strings, NaN and Infinity. Distinguish integer, decimal, percentage, quantity, weight, duration, lag and money semantics.
- **Percentages:** use 0–100 at the API/domain boundary unless an existing, specifically documented field uses another scale. UI display formatting must not change stored semantics.
- **Money:** always paired with an explicit currency contract; define scale and rounding per currency/domain before implementation. Do not assume USD or silently combine unlike currencies.
- **Booleans:** accept actual Boolean values at API boundaries; translate legacy Sheet representations only in explicit storage adapters.
- **Enums:** stable stored keys, separate display labels, module-specific state machines and explicit legacy aliases. Never merge unrelated workflow statuses.
- **Blank/null/zero/false:** define per field. Omitted, null, empty string, whitespace, zero, false and empty JSON structures are not globally interchangeable.
- **JSON fields:** versioned shape, size limits, required keys, unknown-key policy and reference validation.
- **Security fields:** classify sensitivity and access at field level; bearer tokens and credential material must not be exposed in ordinary API responses or logs.

These are contract design defaults, not blanket permission to change historical data or runtime behavior.

## 6. Dictionary coverage reconciliation

Document 43 remains the completion register for the 47-table / 771-header inventory. The latest review confirms that it distinguishes:
- Partially profiled tables;
- Inventoried-only tables;
- Technical control ledgers;
- Cross-cutting field families requiring explicit contracts; and
- Business-policy matters that cannot be inferred from source code.

The next reconciliation pass will not treat a table as complete merely because its headers are listed. A field is complete only when its definition, semantic type, required/nullable/default behavior, validation, relationship, security classification, readers/writers, API/UI/report/export uses, legacy aliases and acceptance tests are evidenced or explicitly marked not applicable/unresolved.

Priority sequence:
1. Identity, authentication, authorization, assignment and audit.
2. Project and five-level execution hierarchy.
3. Schedule, dependency, calendar and baseline.
4. Quality, acceptance and EVM.
5. Governance, document control, approvals and actions.
6. Progress, workload, weekly reporting and operational controls.
7. Procurement, finance, PMO snapshots, presentations and escalations.
8. Technical ledgers, import/export, backup, reset and maintenance paths.

## 7. Decision-register identifier reconciliation

The historic source-review documents used H-DEC-11/H-DEC-12 for questions that have since been approved. The current canonical meanings are:
- **H-DEC-11:** Team Member progress reporting at the lowest applicable Activity/Task/Sub-Task level — APPROVED by Document 67.
- **H-DEC-12:** Quality Inspection and NCR direct Activity/Task/Sub-Task references — APPROVED by Document 67.
- **H-DEC-01:** Sequence semantics — still an open technical contract item from Document 55; it is not the approved Team Member progress decision.

Older documents that describe H-DEC-11/H-DEC-12 as pending are historical snapshots. Document 67 and this reconciliation checkpoint supersede their status. Update the central findings/decision register and roadmap references during the next documentation consolidation; do not rewrite historical evidence in a way that obscures what was known at the time.

## 8. Remaining work and gates

- Continue the 47-table field-by-field reader/writer and semantic reconciliation.
- Trace actual initializer headers and all DB_CONFIG.TABS/auxiliary table resolvers against the manifest; preserve the 44 configured keys plus three auxiliary-table distinction unless source evidence proves a change.
- Complete the canonical dictionary before creating the JSON authority; avoid copying a partial header-only manifest and calling it complete.
- Prepare the JSON schema structure and deterministic generator specification as a design artifact; implementation follows only after dictionary coverage is sufficiently complete.
- Reconcile central decision IDs and superseded historical references.
- Implement local free static tests after the schema source is ready.
- Verify the isolated TEST Script ID, spreadsheet ID, test users and environment guards before any runtime verification.

## 9. Safety statement

This document records a delegated technical architecture decision and planning recommendations only. It does not modify application source, live spreadsheets, Script Properties, triggers, deployment settings or production data. No migration, initialization, import, reset, deployment or paid service was invoked or authorized.

`main` remains untouched.