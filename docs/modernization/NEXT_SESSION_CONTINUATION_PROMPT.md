# LATEST USER-DIRECTED OVERRIDE — TARGET-FIRST MODERNIZATION — 2026-12-16

This section supersedes any earlier instruction that treats independent TEST/DEVELOP exports as the next prerequisite for target architecture or core application development.

- The user confirms there is no TEST or DEVELOP data available.
- Do not ask the user to create or provide TEST/DEVELOP exports merely to continue target-state design or application development.
- Follow binding DEC-015 in DECISION_LOG.md and the target-state blueprint at docs/modernization/TARGET_STATE_PRODUCT_BLUEPRINT.md.
- Design the application from approved business capabilities, the canonical Project → Module → Activity → Task → Sub-Task hierarchy, recognized project-management/project-controls practices and verified source-code/business-consumer contracts. The legacy workbook is migration evidence, not the target product specification.
- Use clearly synthetic, isolated fixtures and deterministic offline tests for target behavior. Synthetic data is not actual TEST/DEVELOP/Production data and must never be seeded into Production.
- Missing environment snapshots remain a blocker only for environment-specific row-level migration reconciliation and legacy Assignment-specific permission migration. They do not block domain design, authorization-model design, offline application development or tests.
- TEST validation before Production and explicit authorization for every Production change remain binding.
- Do not audit/recreate every legacy column by default. Include target fields because a workflow, control, report, integration, historical-evidence requirement or approved migration need justifies them.
- First bounded development increment: Core Project Execution Vertical Slice. The repository now contains CORE_EXECUTION_VERTICAL_SLICE_CONTRACT.md, CORE_EXECUTION_PHYSICAL_CONTRACT.md, CORE_EXECUTION_PERSISTENCE_ADAPTER.md, CORE_EXECUTION_SERVICE_CONTRACT.md, the pure CoreExecutionDomain.gs kernel, the isolated CoreExecutionRepository.gs in-memory reference adapter, the pure CoreExecutionService.gs facade and three synthetic test files. The committed domain, repository and service suites passed 17/17, 10/10 and 13/13 respectively in isolated V8 harnesses with test/assert shims; these are not native Node, Apps Script, Google Sheets or registered acceptance tests. The physical schema remains a proposal; neither the in-memory adapter nor service facade is connected to Apps Script, live authentication or storage. The service requires server-only actor, assignment, grant and resource/action applicability providers; it ignores caller-supplied actor IDs and enforces explicit Assignment_ID grants. Exact current source consumers are mapped in the adapter design. Next close DEC-012 request/idempotency/write-journal mapping against the existing API Request Ledger and Change Set Journal, then design/test a Google Sheets adapter against an injected fake Sheets port only. Preserve DEC-008/009/012/013/014/015; do not retain role-ceiling authorization, auto-create assignments/grants from role labels, dual-write or expose source-era hierarchy names in target APIs/UI. Keep Google Apps Script + Sheets as the zero-cost candidate; no live sheet, source endpoint, permission resolver or UI changes until physical field decisions and request/journal integration are approved. No Production changes or platform switch without explicit approval.
- Latest verified handoff before this prompt refresh: `fa708e2af2f6988c394c643a3cadd28a8ee758a8` on `modernization/control-baseline`. Re-verify the live branch head before continuing; do not rely on this SHA if newer commits exist. WP-03 remains AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN.\n- Do not claim Gates, tests, migrations or deployments complete without evidence. Existing gate statuses remain unchanged until assessed.

---

# PMS-VRY — Next ChatGPT Conversation Continuation Prompt

Continue the **PMS-VRY Comprehensive Modernization Programme** in the GitHub repository:

https://github.com/ruffledel20-blip/PMS-VRY

## 0. Latest live checkpoint override — 2026-12-16

This section supersedes the historical reset-era counts in sections 3 and 5 below. Always verify the live branch again before acting.

- Authoritative branch: `modernization/control-baseline`; current HEAD at this checkpoint: `76799e254e51d50bdbd1465cb2ab3e7867509646`.
- Other branch heads at this checkpoint: `main` `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; `audit/repository-review` `280f04197e8967b16d51897aeeeeeab2e3944c8d`.
- The uploaded `Sample Legacy Google Sheet Database.xlsx` has been read-only inventoried: 47/47 worksheets and ordered headers match `SCHEMA_INVENTORY.csv`; all 771 workbook header pairs match the 771 unique `FIELD_DICTIONARY_BASELINE.csv` pairs. It contains 195 data rows across six sheets; 41 sheets are header-only. The four hierarchy sheets are empty in this sample, so no execution hierarchy row/ID/FK migration can be validated from it.
- `Role_Permissions` contains 189 rows (seven roles × 27 source resource names), with unique contiguous IDs PRM-0001–PRM-0189 and strict 0/1 action values. The workbook contains one active Administrator assignment only; it does not establish non-Administrator assignment grants or prove cell-for-cell identity with the earlier pasted Production data.
- The 22 exact-name source resource rows were compared with the binding 28-resource × nine-action target applicability matrix: 324 S candidate cells, 147 N unsupported cells, six A trusted-Administrator-only cells and 12 C conditional cells. The five source-era resource rows have been inventoried; `WBS_Schedule` remains a multi-resource endpoint decomposition. No target grants are approved or seeded.
- Current field dictionary: 771 rows — 699 VERIFIED_SOURCE_REVIEW, 67 PARTIAL_EVIDENCE, five UNCLASSIFIED. The canonical schema closure matrix already exists with 755 records and 20 columns; do not rebuild it. It is not an approved physical schema and field/FK contracts remain open.
- Current status: WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 cross-work-package dependency groups OPEN.
- The reset plan remains valid for programme sequencing, but its original matrix-building next action is superseded by the current `SESSION_HANDOFF.md`. The exact next action is to obtain and reconcile independent read-only TEST and DEVELOP permission snapshots (`Role_Permissions`, `Project_Assignments`, `Users`, `Projects`), then continue field/FK migration exceptions, collision-safe staging, reconciliation and rollback design.
- Do not ask the user to resupply the previously supplied Production data. Treat the uploaded workbook as sample legacy evidence unless exact environment identity is established.
- No application source, runtime schema, live spreadsheet, database, Script Property, trigger, TEST or Production resource has been changed or accessed. No tests, migration, import/export or deployment has been executed.

## 1. Mandatory first action: recover the live repository checkpoint

Do not assume the branch or commit below is still current. Before doing any work:

1. Inspect all repository branches and identify the current head of:
   - `modernization/control-baseline`
   - `audit/repository-review`
   - `main`
2. Use `modernization/control-baseline` as the authoritative programme branch unless newer repository evidence or a user instruction explicitly changes that authority.
3. Verify the branch HEAD and inspect the latest commit(s). Check for changes since the checkpoint below. Do not merge branches or switch branches without a reason and explicit approval.
4. Read these files from the authoritative branch:
   - `docs/modernization/MASTER_CONTROL.md`
   - `docs/modernization/DECISION_LOG.md`
   - `docs/modernization/WORK_PACKAGE_STATUS.md`
   - `docs/modernization/SESSION_HANDOFF.md`
   - `docs/modernization/MASTER_AUDIT_REGISTER.csv`
   - `docs/modernization/DEPENDENCY_REGISTER.csv`
   - `docs/modernization/EXECUTION_RESET_AND_IMPLEMENTATION_ENTRY_PLAN.md`
   - `docs/modernization/REGISTER_INTEGRITY_RECONCILIATION_AUDIT.md)
5. Read supporting audits only when needed for the exact next action. Do not repeat completed source audits.

If the live repository differs from the recorded checkpoint, reconcile the difference first and report the actual state. Never rely on a prior chat summary instead of current repository evidence.

## 2. Binding programme architecture and constraints

The complete application must be modernized under the approved hierarchy:

**Project → Module → Activity → Task → Sub-Task**

The target storage entities/IDs are:
- Projects / Project_ID
- Modules / Module_ID
- Activities / Activity_ID
- Tasks / Task_ID
- Sub_Tasks / Sub_Task_ID

This is a whole-application modernization: database, tabs/headers/IDs/FKs, backend, validation, permissions, business workflows, migration, reporting, integrations, UI, documentation and testing.

Mandatory constraints:
- Do not retain legacy-oriented hierarchy names, labels, tabs, headers, IDs, code structures, UI strings or target conventions. Legacy identifiers may appear only to identify/map migration-source data.
- Do not reopen binding architecture or permission decisions without contradictory evidence or a material new constraint.
- Zero-cost policy: no paid services, subscriptions, licenses, paid APIs or additional operating costs.
- Preserve historical data and IDs wherever possible.
- Never silently correct, normalize, reparent, remap, infer defaults or discard ambiguous records.
- TEST validation before Production.
- No Production modifications, migrations, binding changes or deployment without explicit user authorization.
- Distinguish audit evidence, approved design, implementation, test execution and deployment. Never claim one as another.

## 3. Current reset checkpoint (must verify against live repository)

Recorded pre-reset branch:
`modernization/control-baseline`

Recorded pre-reset HEAD:
`6095eb822815b2acc6aa2fe09a5e0f1e595f5fe8`

Execution Reset documentation commit:
`7c1068530a8270311c24fbaec4a435f6578d06f3`

Recorded control baseline:
- 117 master audit findings.
- 127 component dependencies.
- 124 relationship records.
- 64 cross-work-package dependencies; all 64 OPEN.
- 89 acceptance scenarios; all 89 NOT_STARTED.
- 47 schema table definitions.
- Five entity-level hierarchy mapping rows; full field/FK mapping not closed.
- 771 field dictionary rows: 677 VERIFIED_SOURCE_REVIEW, 89 PARTIAL_EVIDENCE, five UNCLASSIFIED.
- Separate Task/Sub-Task dictionary subset: 64 rows, 17 VERIFIED_SOURCE_REVIEW and 47 PARTIAL_EVIDENCE.
- WP-01, WP-02, WP-03, WP-05 and WP-06 AUDITING; WP-04 and WP-08 NOT_STARTED; WP-07 AUDITING.
- Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- No canonical target schema JSON approved; no modernization runtime implementation, test execution or migration completed.

Control-register exceptions recorded at reset:
- 15 blank master finding statuses and one whitespace-prefixed AUDITING status.
- Ten blank dependency types.
- DEP-072 blank status.
- DEP-100 and DEP-124 have prose in the status column despite correct CSV row widths.
- Do not infer or silently repair these values. Reconcile only from original source evidence and preserve unresolved values.

These are recorded facts from the reset checkpoint, not assumptions about the current live branch. Recount before relying on them.

## 4. Execution Reset approach — do not return to endless audits

The programme is in **EXECUTION RESET / DESIGN CLOSURE**, not yet implementation-ready.

Gate 1 is an inventory-and-evidence-completeness gate, not a requirement to fix every defect before implementation planning. Findings may remain OPEN for scheduled implementation once their scope, evidence, dependencies and acceptance coverage are traceable. Gate 1 remains OPEN until inventory/evidence coverage is demonstrated.

Do not keep expanding audits as an end in itself. Convert existing evidence into approved, implementable contracts and a bounded implementation package. Audit only a specific unresolved issue that blocks target schema, authorization, migration safety or acceptance behavior.

## 5. Exact next action

Build the **canonical schema closure matrix** using existing artifacts. Start from:
- `FIELD_DICTIONARY_BASELINE.csv` (771 rows);
- `SCHEMA_INVENTORY.csv` (47 definitions);
- `RELATIONSHIP_REGISTER.csv` (124 relationships);
- `LEGACY_TO_CANONICAL_MAPPING.csv` (five entity mappings);
- `WP03_ACCEPTANCE_TRACEABILITY.csv` and its audit;
- completed source/consumer audits.

Focus only on:
- 89 PARTIAL_EVIDENCE dictionary fields;
- five UNCLASSIFIED dictionary fields;
- 385 crosswalk FIELD rows marked SCHEMA_HEADER_PARITY_ONLY (verify the current count);
- unresolved target type, requiredness, nullability, default, key/FK, validation, lifecycle, consumer and migration decisions.

For each field, record its canonical target disposition: persisted, transformed, derived output, snapshot/evidence, actor/time snapshot, lifecycle, or source-only/retired with evidence. Identify the exact missing evidence or approval and its affected migration and acceptance contract. Reference verified rows rather than repeating their audits. Preserve all dictionary statuses until their evidence requirements are met.

Do not repeat completed work:
- EVM immutable source-array census;
- Activity predecessor mirror/backfill review;
- typed Schedule_Dependencies endpoint/consumer source review;
- WP03 semantic adjudication of 25 direct field and two direct relationship candidates;
- disposition of 189 ambiguous field and 40 ambiguous relationship candidates;
- Task/Sub-Task source reviews already recorded in sections 27–31 of TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md.

After the schema closure matrix:
1. Close the remaining permission/action contract using binding DEC-008/009/013/014. Do not invent role grants or new permission keys from proposals.
2. Complete field/FK migration mapping, collision-safe staging, exception, reconciliation and rollback design.
3. Link the first implementation package to existing acceptance scenarios; add tests only for genuine coverage gaps.
4. Produce the approved canonical schema JSON/manifest only when evidence and approvals support it.
5. Define the first bounded implementation package, offline tests, TEST entry procedure and rollback.
6. Assess Gate 1, Gate 2 and Gate 3 against explicit evidence. Do not mark them closed prematurely.
7. Begin implementation only when the applicable design/readiness prerequisites are satisfied and the environment action is authorized. TEST must precede Production.

## 6. Repository update requirements

After every substantive work tranche:
- Update `SESSION_HANDOFF.md` with exact completed work, evidence, unresolved issues and one exact next action.
- Update `WORK_PACKAGE_STATUS.md` when work-package or gate status changes.
- Update `MASTER_CONTROL.md` only when programme-level status, scope or gate interpretation changes.
- Update `DECISION_LOG.md` only when an actual binding decision changes; do not create decisions for commentary.
- Update relevant existing rows in `MASTER_AUDIT_REGISTER.csv`, `DEPENDENCY_REGISTER.csv`, `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` and `TEST_AND_ACCEPTANCE_REGISTER.csv` only when new evidence justifies it. Reuse IDs; avoid duplicates.
- Update supporting audit documents only where they carry necessary evidence.
- Preserve the historical audit trail, but keep the current checkpoint concise and authoritative.
- Inspect all proposed changes, verify CSV structure/status domains/unique IDs/cross-register references, and read back every changed file.
- Record the exact resulting commit SHA, files changed, test evidence, environments affected and what was not done.

## 7. Safety and authorization

Do not modify Production. Do not run migration/import/export, change Script Properties, alter spreadsheet bindings or mutate TEST without explicit authorization for that operation. Static source inspection and repository documentation updates do not authorize runtime or data changes. Keep all work zero-cost.

## 8. Required response at the start of the new conversation

First report:
1. actual authoritative branch and current HEAD;
2. any commits or branch differences since the recorded checkpoint;
3. current WP and Gate status from the repository;
4. exact next action from the latest handoff;
5. whether the recorded reset plan remains valid.

Then continue the exact next action. Do not ask the user to repeat information already present in the repository. Do not restart the programme or produce another broad audit summary unless new evidence makes that necessary.
