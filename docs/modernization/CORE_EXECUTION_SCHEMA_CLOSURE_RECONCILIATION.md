# Core Execution — Canonical Schema Closure Reconciliation

**Date:** 2026-12-16  
**Status:** READ-ONLY RECONCILIATION / TARGET CONTRACT GAPS IDENTIFIED  
**Authority:** DEC-001/002/003/005/006/008/009/012/013/014/015  
**No schema/register rows were changed by this review.**

## 1. Register baseline verified

The authoritative branch currently contains:
- `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`: 755 records, 20 columns.
- `FIELD_DICTIONARY_BASELINE.csv`: 771 records (699 VERIFIED_SOURCE_REVIEW, 67 PARTIAL_EVIDENCE, five UNCLASSIFIED).
- `RELATIONSHIP_REGISTER.csv`: 124 records.
- `WP03_ACCEPTANCE_TRACEABILITY.csv`: 895 records.
- `TEST_AND_ACCEPTANCE_REGISTER.csv`: 89 registered scenarios.

These are existing evidence/closure registers, not an approved target physical schema. Do not rebuild them or promote statuses based on the synthetic code tests.

## 2. Hierarchy field and relationship reconciliation

The current target-first domain contract's immediate-parent model aligns with the proposed target dispositions already present in the closure matrix:

| Target entity | Canonical identity | Immediate parent / scope | Existing closure-matrix evidence | Reconciliation |
|---|---|---|---|---|
| Project | Project_ID | Root; Project_ID is the Project identity | Projects.Project_ID is mapped as PRIMARY_KEY; Project_Name required | Aligned at logical level; full Project lifecycle and remaining Project fields remain open |
| Module | Module_ID | Project_ID → Projects.Project_ID | Source Main_WBS_ID → Module_ID; required Project_ID; Module_Name; source Is_Archived and Record_Revision candidates | Aligned on identity/scope; lifecycle and revision physical contract remain open |
| Activity | Activity_ID | Module_ID → Modules.Module_ID; Project_ID scope | Source Main_WBS_ID → Module_ID immediate parent; Project_ID typed FK | Aligned on immediate parent; lifecycle, identity/version and full field contract remain open |
| Task | Task_ID | Activity_ID → Activities.Activity_ID; Project_ID scope | Source Sub_Activity_ID → Task_ID; source Activity_ID → immediate parent; Main_WBS_ID derived; required Project_ID | Aligned; no duplicate Module_ID ancestry field in target |
| Sub-Task | Sub_Task_ID | Task_ID → Tasks.Task_ID; Project_ID scope | Source Task_ID → Sub_Task_ID; source Sub_Activity_ID → Task_ID; Parent_Type/Parent_ID replaced; Activity_ID and Module_ID derived; required Project_ID | Aligned; no polymorphic Parent_Type/Parent_ID or duplicate ancestor FKs in target |

The current relationship register also records the legacy immediate-parent/ancestry patterns. Migration must resolve the source references to exactly one typed parent in the same Project. Conflicts remain explicit exceptions; no auto-reparenting.

## 3. Contract gaps between the prototype and existing closure registers

### 3.1 Record_Version versus Record_Revision

- The domain kernel, in-memory repository, service and injected-port adapter currently use `Record_Version` as a generic optimistic concurrency token for all five entities.
- The existing closure matrix contains source `Record_Revision` evidence on the Module source table as a Change Set revision token. It does not establish `Record_Version` as an existing source field or prove that `Record_Revision` has the same semantics across all five entities.
- **Disposition:** treat `Record_Version` as a new target field candidate, not a source-mapped field. Keep it distinct from `Record_Revision` until the cross-work-package revision/baseline/Change Set contract proves whether a shared version mechanism is safe. Add the field to the closure matrix only after a target-field decision and evidence/acceptance trace are agreed.

### 3.2 Lifecycle_State versus Is_Archived / Project_Status

- The prototype uses `Lifecycle_State = ACTIVE | ARCHIVED` for all five hierarchy entities.
- Existing closure entries are inconsistent: Module source `Is_Archived` is currently described as a Boolean lifecycle field; Task/Sub-Task source `Is_Archived` is proposed to transform to `Lifecycle_State`; Activity lifecycle mapping is not fully closed in the current target relationship/field evidence. Project `Project_Status` is a workflow status and must not be silently repurposed as archive state.
- **Disposition:** retain `Lifecycle_State` as the preferred unified target candidate because DEC-013 requires distinct Archive/Restore actions, but reconcile and approve its use for Project, Module, Activity, Task and Sub-Task. Preserve business workflow status separately. Define explicit migration mapping from each source lifecycle representation and preserve conflicts as exceptions.

### 3.3 Project_ID persistence on descendants

- The prototype requires Project_ID on every non-Project entity to make scope checks explicit.
- Existing closure entries propose required Project_ID on Module, Task and Sub-Task; Activity has a typed Project_ID relationship entry. Same-Project ancestry is independently required.
- **Disposition:** retain Project_ID as the proposed scope anchor on every descendant, but close whether it is physically persisted or derived for each entity. If persisted, verify it equals the Project reached through the immediate-parent chain on every write/import. Do not accept mismatched redundant ancestry.

### 3.4 Assignment lifecycle and identity

The source dictionary classifies Project_Assignments fields:
- Assignment_ID: system-generated required unique identity.
- User_ID: required for new assignments; legacy blank only where a unique email resolution is independently evidenced.
- User_Email: optional identity-consistency value; when present it must match User_ID's User.
- Project_ID: required Project FK.
- Project_Role and Assigned_Role: role snapshots, descriptive only under DEC-008/009.
- Assignment_Status and Is_Active: both currently participate in source lifecycle handling; actor and timestamp fields are also present.

The current target service uses a normalized `active` Boolean in its in-memory authorization input. This is an adapter-level shape, not an approved physical field.

**Disposition:** target authorization must resolve one exact Assignment_ID linked to one authenticated User_ID and Project_ID. Define one authoritative target lifecycle state and deterministic legacy reconciliation for Assignment_Status/Is_Active disagreement. Do not derive grants from either role snapshot. Preserve actor/time snapshots.

### 3.5 Permission grant entity is new

- The closure matrix and dictionary inventory contain the source Role_Permissions table and Project_Assignments, but no approved target Permission_Grants entity/field set.
- DEC-008/009 clarification binds explicit Assignment_ID + canonical Resource_Key + Action_Key grants; role labels are descriptive only.
- The proposed grant key is `(Assignment_ID, Resource_Key, Action_Key)`, with strict Boolean `Is_Allowed`. Assignment_ID references the exact assignment; resource/action pairs must be in the approved applicability matrix.
- **Disposition:** this is a new target entity candidate. It requires new field, relationship, schema-closure and acceptance-trace entries after the physical field names, key, revocation/history and applicability contract are approved. Do not map or fan out Role_Permissions rows into grants automatically.

### 3.6 API Request Ledger actor and scope

The existing 13-field API Request Ledger is source-verified in the dictionary. Its `Actor_ID` is polymorphic: authenticated User_ID when resolved, otherwise normalized email. `Project_ID` is conditional endpoint scope, not an authorization FK. Scope_Key is derived from actor, endpoint, Project scope and idempotency key. Current retention is 90 days with expired completed/reset-invalidated cleanup/reuse.

The port prototype currently supplies its server actor ID in the `Actor_ID` slot and requires an expiry provider. This is a synthetic contract only; it does not prove the target actor-field design.

**Disposition:** preserve request scope/fingerprint/replay semantics. Decide whether the target schema separates `Actor_User_ID` from `Actor_Identity_Snapshot` and whether request attempts become immutable. Do not collapse Project scope into authorization. Reconcile retention and expired-row overwrite behavior with the target history requirement before runtime integration.

### 3.7 Operation journal is a new target candidate

No current table provides the generic single-record hierarchy mutation before/after journal required by the prototype. The API Request Ledger is request/replay evidence; Change_Set_Journal is approved Change Request transaction evidence. Neither should be repurposed.

**Disposition:** the proposed operation journal needs a separate logical/physical design with Request_ID link, typed entity identity, Project scope, action, actor snapshots, expected version, before/after images or durable references, hashes, state transitions, compensation and reconciliation evidence. It remains a new target entity candidate; no sheet/header is approved.

### 3.8 Change Set Journal remains separate

The closure matrix already records the current Change_Set_Journal parent and the proposed immutable attempt child transformation. Keep the approved Change Request, Project, baseline and approval relationships. The core CRUD operation journal must not replace it. DEP-069 and DEP-070 remain open; DEP-114 remains an existing source/manifest mismatch.

## 4. Existing acceptance coverage — all still NOT_STARTED

The closest registered scenarios are:
- TST-HIE-001 — hierarchy create/update/import/restore/progress/acceptance/EVM integrity.
- TST-AUD-001 — API Request Ledger and Change Set Journal write/read/replay authorization.
- TST-SEC-008 — current authorization before completed idempotent replay.
- TST-SEC-009 — Project Edit versus Archive/Restore.
- TST-SEC-013 — canonical resource namespace and per-entity lifecycle grants.
- TST-REF-015 — Project Assignment lifecycle, actor and timestamp integrity.
- TST-SCH-005 — immutable Change Set attempt history.
- TST-GOV-005 — Change Set reconciliation evidence retention.

All remain NOT_STARTED. The 56 isolated synthetic tests are supplemental unit/integration evidence, not completion of any registered acceptance scenario.

## 5. Recommended schema closure sequence

1. Confirm one canonical lifecycle field across all five entities, distinct from business workflow Status.
2. Confirm generic Record_Version semantics and its relationship (if any) to source Record_Revision and Change Set revision/baseline semantics.
3. Confirm Project_ID persistence/derivation for each descendant and its validation invariant.
4. Close Project_Assignment lifecycle authority and identity fields; role snapshots remain non-authorizing.
5. Approve the Permission_Grants logical entity, composite key, strict Boolean, revocation/history and applicability FK/enum strategy.
6. Approve the API Request Ledger actor/scope/retention target and operation-journal logical entity/attempt history.
7. Add only the approved new target fields/relationships to the existing closure, dictionary and relationship registers; map them to existing or new acceptance scenarios with evidence.
8. Re-run register integrity reconciliation and only then produce a canonical physical schema proposal/manifest diff for review.

**No physical schema, manifest, dictionary, relationship, acceptance or dependency register was changed by this read-only reconciliation. No gate/test status was promoted.**


## Recommended target decisions

`CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md` now records recommended decisions for the five-entity hierarchy, Project_ID scope, unified Lifecycle_State, Record_Version, Assignment_Status authority, Assignment_ID-scoped Permission_Grants, API Request Ledger actor identity and the separate operation journal. It is explicitly **RECOMMENDATION FOR APPROVAL**, not a binding decision or physical schema approval. No existing closure/dictionary/relationship/acceptance register row was changed to approved.


## DEC-016 approval update — 2026-12-16

The user approved the seven logical target-contract decision groups recorded in `CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md`. The proposal is now binding for logical schema closure. This resolves the approval dependency for Lifecycle_State, Record_Version, persisted Project_ID scope, Assignment_Status, Assignment_ID-scoped Permission_Grants, stable request/operation actor identity and the separate Core Execution operation journal.

This approval does **not** close physical representation, exact sheet/table names and column order beyond already binding hierarchy names, physical types/formatting, request-attempt retention/reuse, immutable operation-attempt structure, before/after evidence storage limits, grant-change event history, detailed source-to-target migration mapping or rollback. Those remain explicit physical-schema and migration design gaps. No acceptance scenario or programme gate is promoted by the approval or the 56 synthetic tests.


## DEC-018 — approved physical design extension and register materialization — 2026-12-16

The user approved the audit/evidence addendum as an extension of DEC-017. The combined Core Project Execution planning baseline is 14 tables (the original 13 plus canonical `Audit_Logs`); the existing `Core_Execution_Evidence_Chunks` table receives generalized OPERATION/REQUEST ownership, and `API_Request_Ledger` receives `Response_Evidence_ID`. DEC-018 is recorded in `DECISION_LOG.md`.

Materialized into existing registers without rebuilding prior records:
- `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`: +25 approved physical target-field records.
- `CANONICAL_TARGET_FIELD_DICTIONARY.csv`: +25 physical target-field entries.
- `RELATIONSHIP_REGISTER.csv`: +10 typed/conditional relationship and integrity entries.
- `WP03_ACCEPTANCE_TRACEABILITY.csv`: +25 physical field-to-existing-acceptance links.

These records describe an approved planning baseline only. The linked acceptance scenarios remain NOT_STARTED. Historical Audit_ID duplicate/blank preflight is mandatory before migration; no historical key regeneration or inferred actor/resource/entity/Project mapping is permitted. No physical headers, manifest, runtime writer, live storage, TEST/DEVELOP/Production resource, migration or deployment is authorized.


## 10. DEC-026 reuse-existing-source clarification and exact identity rule — 2026-12-17

The user directed the programme to reuse existing PMS-VRY source capabilities/parameters and finalize only essential design/implementation contracts, without adding complicated or optional features. DEC-026 records this as binding product scope. The approved 14-table Core Execution schema remains a first vertical slice only; it does not replace the existing calendar, schedule, baseline, progress/EVM, milestone/deliverable, risk/issue, workload, financial/procurement or reporting domains. Reconcile those existing source fields/tables and consumers; do not create parallel feature modules or tables. Advanced Document Control remains deferred/proposal-only.

**Authorization clarification already required by DEC-016:** Project Assignment identity is anchored by exact stable `User_ID`; `User_Email` is only a consistency/display snapshot. Read-only review found `pmsCoreExecutionAuthorize` in `CoreExecutionDomain.gs` still permits email-only matching when the server actor has no User_ID, and `tests/core_execution_domain.test.js` explicitly tests that fallback. This contradicts the approved target contract and PMS-SEC-005. The implementation must deny a non-Administrator actor without User_ID, match exactly Assignment.User_ID, and never use email as an authorization fallback. Legacy email-only rows remain unresolved migration exceptions until uniquely and explicitly mapped. This is a defect against an existing binding decision, not a new feature or a request for a new decision.

**Current evidence:** GitHub Actions run [49999582730](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49999582730) passed the complete offline suite 177/177 on commit `62262666f6e2d35708b228d211d3cb02ef99652e`. That suite currently passes because it encodes the email-only fallback; the pass does not establish conformance to DEC-016. Correct the contradictory test and helper during the authorized offline implementation tranche, then rerun the full suite. Do not close PMS-SEC-005 or TST-SEC-001 until this is corrected and covered.
