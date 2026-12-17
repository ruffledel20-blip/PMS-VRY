# LATEST VERIFIED CHECKPOINT — 2026-12-17 — WBS/REGISTRY REVIEW COMPLETE; EVM REPLAY CLOSURE NEXT

**Authoritative branch:** `modernization/control-baseline`  
**Verified branch HEAD before this documentation update:** `1cd832321c906893b834431781faa7897371243d`  
**Documentation checkpoint HEAD after the control-record updates:** `dfc07a713a549f463dc4660f9825a3450e926a0d`  
**Default branch:** `main` — HEAD `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; it is not the programme authority. The complete remote branch search found only `main` and `modernization/control-baseline`.  
**Latest source/test checkpoint:** `54e751b1068ef1f5852c2f3d690e67a2a0640e78`; GitHub Actions run [49950449234](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49950449234) passed **158/158** Node.js 24 offline tests. The pre-update branch HEAD `1cd832321c906893b834431781faa7897371243d` had a successful push workflow [49950562497](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49950562497). No workflow result is claimed for the subsequent documentation-only checkpoint commits. Offline tests are not Apps Script/Sheets integration or TEST acceptance.

## Completed bounded source review

- **WBS lifecycle:** `apiSetWbsRecordArchived` and `apiArchiveExecutionRecord` still authorize both archive and restore through `assertPrivilegedWbsRole_(..., 'edit')`. This is already tracked by **PMS-SEC-022 / DEC-013**; do not create a duplicate. The source retains Project/record ownership, active-Project, ancestry, child/reference/dependency, audit, lock and rollback safeguards. Target actions remain separate entity-specific Archive and Restore grants.
- **WBS deletion:** `apiDeleteWbsRecord` uses the source `WBS_Structure.delete` gate for both Module and Activity records, with Project ownership and cross-module dependency/reference preflight. Target decomposition is `Modules.delete` or `Activities.delete`; this is recorded under **PMS-SEC-023 / DEC-014**, not a new finding.
- **Dynamic Project Controls deletion:** `apiDeleteProjectControlRecord` resolves the fixed registry configuration, checks `cfg.module.delete`, active Project, exact record Project ownership, and applicable Document/Quality/governance, Risk/Issue and Unified Action reference safeguards. `Approvals.delete` remains conditional and must not be treated as an unconditional grant. The generic delete helper writes an Audit_ID but returns only `{success:true}`; it does not persist a unique request-to-audit-event correlation.
- **Deletion replay:** WBS and dynamic-registry deletion replay remain fail-closed. Record ID/action matching cannot distinguish repeated delete/recreate/delete lifecycles. Do not infer an audit-event identity or enable a replay policy without durable exact correlation.
- The fixed registry is read by property lookup; downstream permission validation currently rejects unresolved/inherited keys, so no bypass was established. Add explicit own-key validation consistently as hardening when the bounded registry correction is authorized; do not describe this as an exploited vulnerability.

## EVM source review

- The nine idempotent EVM endpoints in the crosswalk have **no endpoint-specific replay policies** and correctly remain fail-closed.
- `evmRequireProject_` applies Project assignment and active-Project checks through the current Financials permission alias; the target resource is `Financial_Monitoring`.
- Source segregation-of-duties checks are present: baseline creator cannot approve the baseline; EV evidence submitter cannot approve that evidence; Actual Cost submitter cannot approve that transaction; period-control submitter cannot approve that reconciliation.
- Approval paths recheck record ownership, current approved baseline/revision and relevant period/reference conditions. Existing design findings remain open: **PMS-SCH-024** covers baseline/supersession and acceptance uniqueness plus period-control evidence documents not being revalidated at approval; **PMS-NUM-001** covers finite-result protection for cumulative EVM AC; **PMS-SCH-022** covers snapshot source-ID provenance validation. Do not duplicate these findings or mark them closed.

## Programme boundary

The replay crosswalk remains **21 implemented / 39 fail-closed** of 60 idempotent endpoints. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. No runtime, live Sheets, TEST/DEVELOP/Production resource, grants, historical records, migration or deployment was accessed or changed. Zero additional operating cost and all preservation/authorization constraints remain binding.

**Next exact action:** close the bounded EVM replay design and implementation tranche. For each of the nine EVM endpoints, specify current source action, Project assignment, record ownership, exact response-to-current-record matching, same-actor and segregation-of-duties conditions, baseline/period lifecycle and evidence-reference checks. Start with read-only policies and deterministic tests; keep any endpoint fail-closed until its exact policy and regression pass. Do not weaken response disclosure checks or reopen approved architecture.
---

# CURRENT CHECKPOINT — FINAL LOCK-RELEASE FLUSH RECOVERY — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Package:** `WP03-PKG-001` — Core Project Execution Schema Contract  
**Phase:** offline implementation and deterministic verification only.

## User-executed regression evidence

The user ran `node.exe --test` from the fresh branch ZIP after adding the final-flush test:
- 123 tests; 122 passed; 1 failed.
- The sole failure was `final lock-release flush failure after commit requires request reconciliation`.
- Observed error: `FINAL_FLUSH_FAILED` escaped from the coordinator's `finally` block.
- The remaining 122 tests passed.

## Narrow correction committed; verification pending

Production coordinator correction commit: `5a9904e31a8f6a05791397b1b98844b1b5a3919d`.

The finalizer now catches a final flush failure after the audit commit point, preserves the committed entity/audit and operation, appends a verified request transition to `RECONCILIATION_REQUIRED` when the request event chain is verified, updates the request projection, reports a reconciliation-required outcome, and releases the lock in a nested `finally`. It does not compensate after audit commit. If request evidence is already unverified, it does not fabricate a transition.

**Not yet verified.** No claim is made that the correction passes tests. User must download a fresh ZIP of the authoritative branch and run from its `tests` directory:
```powershell
node.exe --test core_execution_physical_port_adapter.test.js
node.exe --test
```
Expected counts remain 44 focused / 123 full-suite tests; actual results are pending.

No concrete SpreadsheetApp/LockService port, runtime integration, TEST/DEVELOP/Production access, data migration, or deployment is authorized. The correction changes only the offline coordinator finalization path.

---

# PMS-VRY Execution Reset and Implementation Entry Plan

**Date:** 2026-12-15  
**Repository:** https://github.com/ruffledel20-blip/PMS-VRY  
**Authoritative branch:** `modernization/control-baseline`  
**Verified pre-reset HEAD:** `6095eb822815b2acc6aa2fe09a5e0f1e595f5fe8`  
**Status:** EXECUTION RESET / DESIGN CLOSURE — NOT YET IMPLEMENTATION-READY

 
## Latest verification checkpoint — 2026-12-17

The user ran the complete offline Node.js suite from a fresh ZIP of `modernization/control-baseline`: **122/122 passed; 0 failures, 0 cancelled, 0 skipped, 0 todo**. This includes all 43 physical-port adapter tests. The separate schema-focused suite passed **11/11**. Test-only correction commit: `0f0ac62f348b7bc18964af06ddaaad2705cc95fe`.

This evidence does not establish live Apps Script/Sheets behavior, TEST acceptance, migration readiness or Production readiness. The ZIP's exact commit SHA was not printed, so the result is attributed to the downloaded branch snapshot rather than a pinned commit.

**Next bounded action:** user-run the newly added final lock-release flush failure test and complete offline regression suite; review any evidenced failure before changing implementation. No runtime adapter execution, environment mutation, migration or deployment is authorized.

## New bounded recovery test — user execution pending — 2026-12-17

Review identified an uncovered interruption point: the coordinator calls `flush()` once before returning success and again in `finally` before releasing the lock. Existing testing covers failure of the first flush, not the final lock-release flush. The physical recovery contract requires a flush before lock release and requires post-audit-commit flush failure to preserve the entity/audit, avoid compensation, and require request reconciliation through verified request evidence.

Test-only commit: `6f4e409654b4c1861842b4e8e04dc477163b6f8a`; new case: `final lock-release flush failure after commit requires request reconciliation`. No production implementation code changed.

**Pending verification:** 44 physical adapter tests and 123 total tests are expected, not yet verified. Run both commands from a fresh branch ZIP's `tests` directory:
```powershell
node.exe --test core_execution_physical_port_adapter.test.js
node.exe --test
```
Review the actual result before changing implementation. No runtime integration or environment mutation is authorized.




## 1. Purpose

This plan corrects the programme's delivery-control approach. The repository has substantial source audits and architecture decisions, but no implemented canonical target schema, modernized runtime foundation, migration rehearsal or executed acceptance tests. Continuing to expand audits without converting the evidence into approved implementation contracts would prolong preparation without delivering the application.

The reset does **not** reduce scope, abandon audit evidence, change the approved architecture, reopen binding decisions or authorize production work. It establishes a bounded transition from evidence to design closure, implementation readiness and controlled delivery.

## 2. Binding architecture and constraints

The target hierarchy remains **Project → Module → Activity → Task → Sub-Task**. The target physical hierarchy storage remains Projects/Project_ID, Modules/Module_ID, Activities/Activity_ID, Tasks/Task_ID and Sub_Tasks/Sub_Task_ID.

- The complete application remains in scope: database, IDs/FKs, backend, security, permissions, workflows, reporting, integrations, UI, migration, documentation and tests.
- Target names, tabs, headers, identifiers, tags, UI labels and code structures must align to the approved target architecture. Legacy-oriented names are migration-source identifiers only.
- Zero-cost policy remains binding; do not add paid services, subscriptions, licenses or paid APIs.
- Preserve historical records and IDs wherever possible. No silent correction, inferred reassignment, status normalization or unsupported default.
- TEST validation precedes Production. Production remains untouched until explicit user authorization.
- Trusted Administrator safeguards, Project assignment scoping, permission/action separation and Archive/Restore separation under the binding decisions remain intact.
- No architecture change or reopening of binding decisions without contradictory evidence.

## 3. Verified repository baseline

| Artifact | Current verified state |
|---|---:|
| Master audit findings | 117 |
| Component dependencies | 127 |
| Relationship records | 124 |
| Cross-work-package dependencies | 64 (all OPEN) |
| Acceptance scenarios | 89 (all NOT_STARTED) |
| Schema inventory | 47 table definitions |
| Entity-level hierarchy mapping | 5 rows |
| Field dictionary | 771 rows: 677 verified, 89 partial, 5 unclassified |
| Task/Sub-Task dictionary subset | 64 rows: 17 verified, 47 partial |

The counts are records, not completion percentages. An OPEN finding is not a fix; a mapped scenario is not a passed test; a source-reviewed field is not automatically an approved target field.

The current source/runtime manifest is not an approved target schema. The five-row entity mapping is not a complete field/FK mapping. The existing generic whole-tab import utility is not the canonical modernization migration process.

### Control-record integrity

All current rows parse to their declared widths, but semantic defects remain:
- 15 master-finding statuses are blank and one has leading whitespace before AUDITING.
- Ten dependency types are blank; DEP-072 has a blank status.
- DEP-100 and DEP-124 have prose in the status column despite valid row widths.
- All 64 XWP rows remain OPEN; all 89 acceptance scenarios remain NOT_STARTED.

These defects must be reconciled against source evidence. No guessed values or silent repairs are allowed. See `REGISTER_INTEGRITY_RECONCILIATION_AUDIT.md`.

## 4. Why the programme is not yet executing

The blocking issue is not a lack of audit volume. The evidence has not yet been converted into a complete, approved, machine-readable target contract and a bounded implementation package.

The principal design gaps are:

1. **Canonical schema:** complete target tables, fields, types, nullability, defaults, keys, typed relationships, validation, lifecycle and consumer contracts are not yet approved.
2. **Permission contract:** the binding permission decisions exist, but endpoint/action applicability, effective permission resolution, role/grant mapping, UI parity and PMO candidate treatment still require bounded contract closure.
3. **Migration specification:** entity mapping exists, but complete field/FK mapping, collision-safe transformation, exception policy, read-back reconciliation and rollback evidence are not complete.
4. **Acceptance linkage:** 89 scenarios are recorded but not executed. The exact initial implementation package must have linked offline and TEST acceptance coverage.
5. **Operational entry:** the Develop/TEST/Production environments exist as separately created Apps Script projects and Sheets, but this review did not inspect or modify them. No test or migration operation was performed.

## 5. Gate interpretation and bounded exit criteria

### Gate 1 — Audit completeness: inventory and evidence coverage

Gate 1 is not a requirement to resolve every defect before implementation planning. It may close when:
- all in-scope runtime components, data surfaces, writers, readers, validators, UI/report/export consumers and external integrations are inventoried;
- every known issue is traceable to an existing finding/dependency and a relevant acceptance scenario, or explicitly marked as an evidence gap/N/A with rationale;
- cross-work-package effects and ownership/closure conditions are visible;
- unresolved facts that affect schema, authorization, preservation, migration safety or test expectations are isolated as design blockers;
- no unrecorded critical/high-risk surface remains in the defined scope.

Findings may remain OPEN for scheduled implementation after Gate 1. Gate 1 remains OPEN until the inventory/evidence conditions above are demonstrated. This interpretation does not waive evidence or promote any current status.

### Gate 2 — Architecture and design closure

Required outputs:
- approved canonical schema specification and complete field/relationship contracts;
- target identity and typed-reference contract, including cross-entity collision policy;
- binding permission/resource/action contract aligned to DEC-008/009/013/014;
- canonical API/read/write/derived-output/report/export DTO contracts;
- complete field/FK migration mapping and exception classification;
- explicit data-preservation, staging, reconciliation and rollback design;
- acceptance scenarios linked to each initial implementation requirement.

### Gate 3 — Implementation readiness

Required outputs for the first package:
- bounded scope, dependencies and non-goals;
- exact source files/interfaces and canonical schema version;
- deterministic offline fixtures and expected results;
- TEST deployment/binding procedure and test evidence template;
- rollback/recovery procedure;
- no unresolved design question that could cause destructive or ambiguous data changes;
- explicit authorization for any TEST mutation.

Gates 2 and 3 may be assessed per coherent implementation package only if the governing programme controls allow that scope and cross-package dependencies are satisfied. They do not authorize Production.

## 6. Bounded work sequence

### ER-01 — Control stabilization

**Purpose:** make the control plane reliable without restarting audits.

- Keep one concise current checkpoint at the top of SESSION_HANDOFF.md.
- Maintain one current work-package/gate summary.
- Reconcile DEP-100 and DEP-124 semantic column alignment from source evidence; retain unresolved values where evidence is absent.
- Preserve the 15 blank master statuses and ten blank dependency types until evidenced; normalize formatting only through an auditable change.
- Rerun structural/status/uniqueness/cross-reference validation after corrections.
- Keep historical audit entries as evidence, not as competing next-action instructions.

**Exit:** control records parse correctly, status semantics are trustworthy or explicitly unresolved, and current checkpoint is concise.

### ER-02 — Canonical schema closure

**Purpose:** convert existing schema evidence into one approved target contract.

Use, do not recreate:
- FIELD_DICTIONARY_BASELINE.csv (771 rows);
- SCHEMA_INVENTORY.csv (47 table definitions);
- RELATIONSHIP_REGISTER.csv (124 relationships);
- LEGACY_TO_CANONICAL_MAPPING.csv (five entity mappings);
- WP03_ACCEPTANCE_TRACEABILITY.csv and its audit;
- completed source-consumer audits.

Focus only on the 89 PARTIAL_EVIDENCE and five UNCLASSIFIED dictionary fields, the 385 FIELD crosswalk rows currently marked SCHEMA_HEADER_PARITY_ONLY, and unresolved target type/requiredness/nullability/default/key/FK/validation/consumer decisions. Reference verified rows without repeating their audits. For every source field, explicitly classify whether it becomes a target persisted field, transformed field, derived output, snapshot/evidence field, actor/time snapshot, lifecycle field, or is retired as source-only. Retired/source-only disposition requires evidence and migration traceability; it is not a silent deletion.

**Deliverable:** canonical schema closure matrix and, only after closure, the approved canonical schema JSON/manifest. No runtime manifest or initializer change before approval.

### ER-03 — Permission/action contract closure

Use binding DEC-008/009/013/014 and existing role/resource/action audits. Complete:
- endpoint-to-canonical-resource/action mapping;
- independent Project assignment and object ownership checks;
- trusted-Administrator-only safeguards;
- Archive/Restore as distinct actions;
- UI/page/report/export parity;
- role/grant migration mapping without invented grants;
- PMO candidate disposition under the binding resource namespace.

Do not create new permission keys or role grants merely because an audit proposes them. Record the exact evidence and approval requirement.

### ER-04 — Migration and acceptance closure

- Complete field-level and typed FK migration mappings.
- Specify the legacy Tasks / canonical Tasks name collision staging approach.
- Define duplicate, orphan, cross-Project, ambiguous and invalid-record exceptions.
- Define row counts, key-set checks, checksums, relationship reconciliation, read-back and rollback.
- Link each initial implementation requirement to existing acceptance IDs; add scenarios only where a real coverage gap exists.
- Keep all tests NOT_STARTED until they are actually executed in an authorized environment.

### ER-05 — First implementation package and controlled delivery

After relevant Gate 2 and Gate 3 criteria are satisfied, prepare the first bounded package. Recommended entry order:
1. canonical schema contract and versioned schema representation;
2. schema registry/initializer/diagnostics parity;
3. typed identity and reference validation foundation;
4. permission resolver and trusted Administrator/Project assignment boundaries;
5. entity writers/readers and derived-output contracts;
6. UI workflows and reporting/integration adapters;
7. migration tooling, TEST rehearsal and end-to-end acceptance.

This order is a delivery sequence, not permission to implement before its prerequisites. The first package must be explicitly scoped and testable. Implement in the authorized development workflow, then validate in TEST before any Production activity.

## 7. Work not to repeat

Do not repeat completed source audits absent contradictory changes, including:
- EVM immutable source-array census;
- Activity predecessor mirror/backfill review;
- typed Schedule_Dependencies endpoint/consumer source review;
- WP03 semantic adjudication of the 25 direct field and two direct relationship candidates;
- disposition of the 189 ambiguous field and 40 ambiguous relationship candidates;
- completed Task/Sub-Task identity/parent and scalar source passes already recorded in sections 27–31 of TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md.

Do not reopen WP-01/WP-02 binding architecture or permission decisions without new contradictory evidence. Do not retain source-era hierarchy names or structures in the target.

## 8. Explicit non-actions in this reset

- No application source code changed.
- No canonical schema JSON was fabricated or approved.
- No spreadsheet, Apps Script project, database or Script Properties were accessed or modified.
- No tests were executed.
- No migration, import, export, deployment or Production operation was performed.
- No finding, dependency, dictionary status, XWP item or acceptance scenario was promoted/closed.
- No branch merge or branch switch occurred.

## 9. Historical exact next action at reset (superseded 2026-12-17)

Build the canonical schema closure matrix from existing artifacts, beginning with the 89 partial and five unclassified dictionary rows and the 385 header-parity-only FIELD crosswalk rows. Do not restart source discovery or repeat completed semantic adjudication. For each unresolved field/relationship, identify the exact missing evidence or approval, the target disposition and the affected acceptance/migration contract. Produce a finite unresolved-decision list. Once that matrix is complete, close the permission/action contract and migration acceptance prerequisites, then publish the canonical schema specification and assess Gates 1–3.


## 10. Current exact next action — 2026-12-17

The ER-02 canonical schema closure tranche is complete for the current evidence baseline. `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` contains 1,206 records and covers 771 source fields, 108 target fields, all 72 partial/unclassified dictionary fields, 124 typed-reference records and the 151 relationship-register records. The bounded `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` defines the first Core Project Execution slice: 14 tables and 133 ordered columns. DEC-016/017/018/019 remain binding design approvals only; they do not authorize runtime initialization or environment mutation.

The user has executed and verified 11/11 schema-focused tests and 120/120 tests in the full offline Node.js suite on the prior downloaded source snapshot. These results do not include the subsequently added operation-projection recovery tests.

A post-audit-commit operation-projection recovery gap was identified, approved by the user, and corrected in the offline injected-port coordinator. Recovery is read-back-first and permits one guarded update only from the exact verified APPLIED projection to the expected COMMITTED projection. A changed/unreadable projection is preserved for trusted reconciliation; no post-audit compensation is permitted. The deterministic tests and physical recovery contract are committed on `modernization/control-baseline`.

**Next action:** download a fresh ZIP from the authoritative branch, extract it, and run these commands from its `tests` directory:

```powershell
node.exe --test core_execution_physical_port_adapter.test.js
node.exe --test
```

The physical-port suite currently contains 43 tests; the expected complete-suite count is 122. Both counts are pending actual execution and must not be reported as passing until the user supplies the complete outputs. Fix only evidenced failures.

After offline verification, continue only with the next bounded package work and update control records with actual evidence. Full-application field/FK/consumer closure, Assignment_ID-specific permission migration mapping, historical Audit_ID preflight and isolated TEST integration/acceptance remain open prerequisites. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. No runtime schema initialization, concrete Sheets adapter, spreadsheet access, environment provisioning, migration, deployment or Production action is authorized by this plan.
