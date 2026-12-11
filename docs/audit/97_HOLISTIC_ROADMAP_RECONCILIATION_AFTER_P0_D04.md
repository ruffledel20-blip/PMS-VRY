# 97 — Holistic Roadmap Reconciliation After P0-D-04

**Branch:** `audit/repository-review`  
**Checkpoint:** 11 December 2026  
**Review type:** Holistic roadmap, decision, dependency, risk and branch reconciliation  
**Status:** Audit/design phase remains in progress; implementation gates are not satisfied.

## 1. Executive checkpoint

The owner has approved a material change to the target authorization architecture:
- Only trusted Administrator has a Global Role.
- Ordinary users receive individually configured module/action permissions for each Project assignment.
- Project_Role remains descriptive only.
- Fixed role packages and legacy Assigned_Role are not the target authorization source for ordinary users.
- Document 95 is the authoritative target design; Document 94 is marked superseded.

Document 96 completed a first static pass of authorization guards and consumers. It confirms that substantial role-based and direct permission-map behavior remains in Security.gs, Code.gs, Governance.gs and both main HTML templates. This is an architecture change requiring a broad caller migration, not a small permission-screen change.

## 2. Project objective and governing constraints — unchanged

The overall objective remains to modernize PMS-VRY into a secure, reliable, understandable, maintainable and user-friendly Project Management System while preserving existing business workflows and data.

All standing controls remain active:
- Zero-cost tooling and dependencies; no paid services, trials, billable APIs or external billable AI without explicit approval.
- Main branch and production remain protected from unapproved changes.
- No destructive operation, schema/data migration, Script Properties mutation or production deployment without explicit approval.
- Preserve existing features and business rules; trace dependencies before cleanup.
- Use focused changes, tests, evidence and rollback.
- User guidance must remain beginner-friendly, exact and actionable.
- Routine technical/project-management decisions remain delegated to the assistant, but business policy, costs, irreversible actions and production changes retain their approval gates.
- Holistic review must recur at major milestones and long conversations.

## 3. Current workstream status

| Workstream | Current status | Next gate |
|---|---|---|
| Repository/static audit | Broad first-pass review and caller matrices completed for many core domains; exhaustive indirect call graph still incomplete | Continue exact caller/field dependency mapping |
| Authorization redesign | P0-D-04 approved; target architecture documented in 95; first-pass census in 96 | Complete endpoint/page/API/trigger/public route census |
| Identity/security | Documents 71 and 93 profile identity, credentials, sessions, assignments, permissions and audit | Resolve PMS-SEC-003 identity matching; duplicate diagnostics for PMS-SEC-007; audit attribution |
| Data dictionary | 47 manifest tables / 771 declared headers inventoried and first-pass profiled | Complete field semantics, relationships, security, callers and tests; add new permission table only after contract completion |
| Hierarchy alignment | Project → Module → Activity → Task → Sub-Task target approved; current storage mapping remains legacy | Complete exhaustive compatibility map; no tab/ID rename or migration yet |
| Schedule/CPM | Document 74 identifies PMS-SCH-001 parent/descendant CPM modelling risk | Define leaf/summary schedule contract and acceptance tests |
| Progress/Quality | H-DEC-11 and H-DEC-12 approved; PMS-REL-006 and ancestry gaps remain | Complete child-node API/data contract and regression design |
| EVM/Governance/Change Sets | Strong controls identified; remaining field/caller gaps documented | Preserve approval, evidence, ledger, idempotency and reconciliation invariants |
| Frontend/UI | index.html and Presentation.html have parallel role/page consumers; ClientDeck has separate public token model | Map both templates and public routes; do not delete or merge templates yet |
| TEST/deployment | Separate TEST Apps Script project/spreadsheet and environment safeguards are NOT VERIFIED | Verify Script ID, spreadsheet ID, isolation, backup and restore before runtime or migration work |
| Cleanup/release | No source cleanup, TEST migration, merge or deployment authorized | Only after dependency map, tests and explicit gates |

## 4. Confirmed branch/repository boundary

Latest comparison after Document 96 and roadmap reconciliation:
- `audit/repository-review` is ahead of `main` by 325 commits and behind by 0.
- 97 changed files are reported by the comparison; all are under `docs/audit/`.
- No application source files are changed on the review branch.
- `main` remains unchanged.
- No Apps Script source, live spreadsheet, permission record, Script Property, trigger or deployment was changed or executed.

This is a static source/documentation review, not a completed runtime or live-data audit.

## 5. Authorization work remaining

Document 95 is the target authority. Document 96 is only pass 1. Before source edits:
1. Map every callable server function and API allowlist/schema entry.
2. Map all direct permission-map/page-map reads and custom role checks.
3. Map every Project-less, portfolio, composite, global Administrator and public/share-token route.
4. Map report/export/import/backup/restore, trigger, menu and editor paths.
5. Identify exact Project_ID resolution and table filters for every read/write.
6. Map both HTML templates and their page/tab/module/action visibility.
7. Define which current role-specific behavior is an authorization grant versus an independent ownership/workflow rule.
8. Resolve PMS-SEC-003 and PMS-SEC-007 safely.
9. Complete the canonical field contract for Project_Assignment_Permissions and all audit fields.
10. Add offline tests, then verify isolated TEST before any Apps Script runtime changes.

Do not begin with a permission UI. Backend enforcement and endpoint scope must be designed first; otherwise the UI would only conceal buttons while leaving bypass paths.

## 6. Other unresolved high-impact items

Continue tracking, without silently dropping them:
- PMS-APP-001 active-spreadsheet dependency in presentation routes.
- PMS-DB-001 read-only diagnostics coupled to fresh-initialization approval.
- PMS-DB-002/003 hierarchy storage alignment and duplicate/missing ID diagnostics.
- PMS-DATA-001/002 TEST-only reset/import guards.
- PMS-SETUP-001/002/003 duplicate bootstrap, production Script Properties risk and TEST initialization guards.
- PMS-SEC-001/002/003/004/005/006/007/008 and audit/settings findings.
- PMS-DATA-021 Project_Role/global-role synchronization.
- PMS-REL-004/005/006 Quality/progress ancestry and reporting gaps.
- PMS-SCH-001 CPM parent/descendant modelling.
- PMS-LEDGER-001 duplicate-header ambiguity.
- PMS-API-002 incomplete endpoint response schemas.
- PMS-EVM-001/002 strict numeric and currency validation.
- PMS-NAME-001/002 hierarchy field/API legacy collisions.
- Remaining report, export, import, backup, restore and trigger caller gaps.

## 7. Owner decisions and approval boundary

Approved business/architecture directions:
- P0-D-03: Assigned_Role and Project_Role are distinct; Project_Role is descriptive and not authorization.
- H-DEC-11: Team Member progress at lowest applicable Activity/Task/Sub-Task level with controlled parent roll-up.
- H-DEC-12: Quality Inspection/NCR may reference Activity/Task/Sub-Task with strict ancestry.
- P0-D-04: Administrator-only Global Role and individually configured Project module/action permissions.

Still not authorized:
- Source-code edits.
- Creation or migration of Project_Assignment_Permissions in any spreadsheet.
- Live assignment/permission updates.
- TEST data writes or deployment (until TEST identity and safeguards are verified and the specific action is approved).
- Production data/schema changes or deployment.
- Merge into main or automatic deployment.
- Paid services or dependencies.

## 8. Immediate next step

Continue WP-01 with the exhaustive endpoint-level authorization census: API allowlist and schemas, dynamic dispatch, exact function/source locations, Project scope, data readers/writers, report/export/trigger/editor paths and both HTML templates. Update the module/action map and canonical dictionary only from verified source evidence. No owner action is required unless a genuine business-policy decision or a gated TEST setup step is reached.

## 9. Safety statement

This checkpoint is a project-management and documentation reconciliation only. It authorizes no code or data mutation. The review branch remains documentation-only, `main` remains unchanged, production remains untouched, and runtime/live-data status remains NOT VERIFIED.


## 10. Additional authorization census checkpoint — Documents 98–99

Since this reconciliation was first written:
- Document 98 verified the private API dispatcher and schema inventory: 107 allowlisted endpoints; all 107 have request schema entries; eight allowlisted endpoints have no endpoint-specific response schema (PMS-API-002); both dashboard templates route scanned API calls through apiDispatchV2.
- Document 99 matched all 107 private allowlist names to source function definitions and traced shared authorization helpers for EVM, WBS, database transfer, calendar assignment and Change Set application/reconciliation.
- Document 95 now includes the endpoint-derived target rules: Project creation is trusted Administrator-only; portfolio access is derived per Project; composite data sections are authorized independently; browser bootstrap/session context is minimized; global administration and database transfer are Administrator-only.
- PMS-API-003 remains separate from PMS-API-002 and must retain its failure-envelope/idempotency analysis.

Latest comparison after Document 99 and roadmap updates:
- Review branch ahead of main by 333 commits, behind by 0.
- 100 changed files; all under docs/audit.
- No application source files changed; main remains unchanged.
- No live spreadsheet, permission row, Script Property, trigger or deployment changed or executed.

The endpoint census is not complete: exact per-endpoint table reads/writes and Project filters, dynamic registry paths, trigger/menu/editor routes, public share-token flows and page-to-module/action mapping remain open. Continue these before implementation. Runtime and live-data status remains NOT VERIFIED.


## 11. Role/module/page vocabulary checkpoint — Document 100

Document 100 completes the first exact vocabulary inventory for the legacy authorization model: 27 modules, seven generic actions, seven fixed role labels and 25 page-access keys. It confirms the page/module key sets differ, so the new UI requires an explicit canonical page-to-module/action map. Legacy role ceilings, role-derived permission maps, role-derived page maps and Role_Permissions seed/bootstrap functions must be migrated/retired deliberately, not globally replaced or executed.

Document 95 now references this vocabulary contract. Final action applicability, per-endpoint source/table mapping and page mapping remain open. No source code or live data changed.


## 12. Frontend page authorization checkpoint — Document 101

Document 101 maps the page/tab navigation in both HTML templates. index.html has 21 label/key mappings; Presentation.html has 16, omitting five governance/quality tab mappings. Both consume a global role-derived `APP_STATE.ctx.pageAccess` map for page visibility and Project tabs. The approved target requires a Project-specific permission summary and clearing stale permission/data context on Project switch. Template differences must be understood before any alignment or cleanup.

The overall permission design now has exact legacy vocabulary and a first-pass frontend page map, but endpoint-to-page-to-module/action parity and data-source filtering remain open. No source or runtime changes occurred.


## 13. Workspace endpoint/action mapping checkpoint — Document 102

Document 102 maps the main workspace tabs to their current loader and mutation endpoints and identifies UI permission state sources. It confirms that legacy global role/page maps remain in use, while registry, progress, workload and procurement/financial components also consume endpoint-returned permission objects. The target must replace all these with selected-Project grant projections.

Composite responses must be independently section-authorized; in particular Project Overview, Governance/Quality and Procurement/Financial cannot expose data based on one broad page/module permission. Export controls must reflect the exact module's export grant. Full form/button/endpoint parity remains open. No source changes were made.
