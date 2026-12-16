# PMS-VRY Canonical Schema Migration Plan

**Status:** DESIGN IN PROGRESS — no migration authorized or executed.

## 1. Preconditions

Do not write migration code or alter runtime schema until:
- canonical JSON schema and data dictionary are complete and approved;
- every legacy table, header, ID, foreign key, status, enum, configuration and consumer is inventoried;
- collision handling and row-level reconciliation rules are defined;
- backup, verification, rollback and TEST acceptance procedures are documented.

## 2. Known legacy-to-canonical entity mapping

| Legacy physical tab | Legacy ID | Canonical entity | Canonical physical tab | Canonical ID |
|---|---|---|---|---|
| Projects | Project_ID | Project | Projects | Project_ID |
| Main_WBS | Main_WBS_ID | Module | Modules | Module_ID |
| Activities_Schedule | Activity_ID | Activity | Activities | Activity_ID |
| Sub_Activities | Sub_Activity_ID | Task | Tasks | Task_ID |
| Tasks | Task_ID | Sub-Task | Sub_Tasks | Sub_Task_ID |

This five-row map remains entity-level only; it is not a complete field/FK or row-level migration map. The first Core Project Execution slice now has a 14-table physical planning baseline approved under DEC-017/018, and the target resource/action design is binding under DEC-019. That bounded design does not constitute the complete physical schema for all 47 inventoried source tables or authorize initialization. The 124-row typed-reference register, 771-row field dictionary, 828-row canonical schema closure matrix and WP03 acceptance crosswalk are the current evidence inputs. All 67 PARTIAL_EVIDENCE and five UNCLASSIFIED source fields are represented in the closure matrix; the remaining source-reviewed fields are retained as verified source evidence rather than duplicated. Full application field/FK mapping, non-Core target contracts, source-row reconciliation and migration exceptions remain open.

## 3. Critical physical collision

The existing legacy `Tasks` tab stores logical Sub-Task rows. The target canonical `Tasks` tab must store legacy `Sub_Activities` rows (logical Task). Therefore, direct rename of `Sub_Activities` to `Tasks` or reuse of the existing `Tasks` name without staging is unsafe.

A collision-safe design must preserve the original source tabs and IDs, copy/transform into isolated canonical staging targets, verify row counts/IDs/typed foreign keys and reconciliation outcomes, and only then perform an approved controlled switch. **Proposed staging topology:** keep the legacy source workbook unchanged and build canonical target tabs in a separate, disposable target workbook during TEST rehearsal. This avoids any same-workbook collision between the legacy `Tasks` Sub-Task source and canonical `Tasks` Task target. Do not rename, overwrite or delete the source `Tasks` tab. The separate-workbook topology is a design recommendation only; provisioning and binding require separate explicit authorization.

## 4. Required migration phases

1. Read-only inventory and baseline snapshot.
2. Canonical schema and field mapping approval.
3. Isolated staging schema creation.
4. Deterministic transformation with source-to-target traceability.
5. Referential integrity and duplicate/ambiguous ID checks.
6. Row counts, key-set comparisons, hashes and business-rule reconciliation.
7. Exception register for invalid or ambiguous legacy records; no silent correction.
8. TEST application binding and end-to-end workflow validation.
9. Rollback rehearsal and sign-off.
10. Separate production authorization and controlled execution plan.

## 5. Prohibited actions

- No production mutation during audit/design.
- No direct in-place table rename where names collide.
- No ID regeneration unless explicitly approved and all references are mapped.
- No global find/replace.
- No automatic status normalization.
- No silent orphan repair or inferred parent reassignment.
- No paid migration service or external paid dependency.

## 6. Required evidence before production

- Approved canonical manifest and field dictionary.
- Source and target row counts by entity.
- ID/key preservation report.
- Foreign-key reconciliation report.
- Exception and manual-review register.
- Workflow and regression test results.
- Backup and rollback evidence.
- Explicit user authorization for production.


## 7. Row-level migration exception register contract — 2026-12-15

Before any transformation, create an immutable row-level exception inventory from independent, read-only source snapshots. The inventory is not populated in this design tranche because no TEST/DEVELOP/PRODUCTION source rows were accessed. Each exception record must contain:
- Environment and snapshot identity; source spreadsheet/tab; snapshot timestamp, header order, row count and cryptographic hash.
- Source table, source row number, source primary key and raw cell values/types for every affected field.
- Canonical source entity, candidate target entity/key, exact field/reference mapping ID (TR-### where applicable), related source/target identities and Project scope.
- Exception class, deterministic detection rule, severity/blocking scope, raw conflicting values and evidence reference.
- Proposed disposition, reviewer, decision reason, approval evidence, resolution status and eventual target read-back evidence.
- Migration batch/run ID and whether the row was excluded, staged, transformed, reconciled or applied. No row is marked applied without source-to-target key and relationship reconciliation.

Required exception classes include:

| Class | Detection examples | Required disposition |
|---|---|---|
| IDENTITY | Missing, duplicate, malformed, cross-entity collision, conflicting key or unproven generator mapping | Preserve source ID; block affected entity/reference set; never auto-renumber. |
| FOREIGN_KEY | Orphan, duplicate target, wrong entity type, cross-Project target, inactive/archived target where prohibited | Preserve raw reference; block dependent row; no guessed replacement. |
| ANCESTRY | Task/Activity/Module mismatch, Sub-Task/Task mismatch, broken parent chain, direct-parent source row | No auto-reparent; derive ancestry only from approved immediate parent chain; quarantine conflicts. |
| TYPED_REFERENCE | Ambiguous polymorphic ID, unsupported discriminator, raw-ID collision across entity types | Require exact type + ID resolution to one same-Project target. |
| JSON_REFERENCE | Malformed JSON, non-string/blank/duplicate member, dangling/cross-Project/unapproved document ID | Preserve raw JSON; block dependent row and referenced-record deletion until reviewed. |
| VERSION_HISTORY | Duplicate/nonconsecutive revision, missing predecessor, broken supersession chain, definition/hash mismatch | Preserve full history; block version-dependent migration/approval; no sequence repair. |
| ASSIGNMENT_IDENTITY | Missing/duplicate Assignment_ID, User_ID/email mismatch, inactive/cross-Project User, ambiguous email-only identity | No role fan-out; leave target grants denied; require explicit identity review. |
| ACTOR_SNAPSHOT | Historical email/username label cannot be proven to a stable User_ID | Preserve as event-time snapshot; do not invent User FK. |
| STATUS_DOMAIN | Unknown/contradictory workflow status, invalid transition or cross-workflow normalization | Preserve raw status; map only through approved workflow-specific rule. |
| SCOPE_SENTINEL | PORTFOLIO/global scope mixed with Project scope or missing contributor evidence | Preserve sentinel; require trusted global-scope validation; never coerce to blank/Project. |
| PROVENANCE | Missing/duplicate/mismatched Acceptance, Financial, Change Request, baseline or journal source | Preserve source link; block downstream approval/roll-up; exact-one provenance check. |

**Common rule:** no silent repair, coercion, reparenting, renumbering, defaulting, normalization, history deletion or inferred identity. A blocking exception prevents the affected row and its dependent reference set from being applied until reviewed. All exception resolution must be deterministic, auditable and replayable; the raw snapshot remains unchanged.

### 7.1 Current evidence boundary

The 124-row typed-reference register classifies reference semantics and proposes fail-closed handling, but it does not contain actual source row values. The 64 Task/Sub-Task field mappings and Quality/Calendar contracts similarly do not prove source data validity. Live permission source snapshots also remain unavailable because the Google Drive connector is disabled by organization policy in this workspace. No source spreadsheet, TEST, DEVELOP or Production data has been accessed in this tranche. Row-level exception counts are therefore intentionally **NOT YET MEASURED**, not zero.

### 7.2 Entry criteria for row-level inventory

1. Obtain authorized read-only snapshots for each environment independently; never merge environments or use Production as a write target.
2. Verify original headers, cell types, row counts, snapshot hashes and table-local primary-key sets.
3. Run deterministic identity/FK/ancestry/JSON/version/assignment/provenance preflight against the approved mapping version.
4. Emit all blocking and review exceptions before staging any target write.
5. Require reviewed dispositions and approved mapping evidence for every transformation; unresolved rows remain excluded/quarantined.
