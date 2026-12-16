## Authorization design update — PMO endpoint disposition prepared — 2026-12-16

A 14-row `PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv` and §10 of `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` now reconcile PMO endpoints against DEC-014's fixed 28-resource × nine-action namespace. Derived PMO reads map to source-module View grants; unified digest clipboard output requires the exact nine-source Export union; all Project/source checks remain mandatory. No PMO key is added. Digest dispatch is blocked because `dispatch` is not an approved action. Escalations, PMO Snapshots, Client Presentation publication and bearer-token management are deferred; trigger configuration, System Readiness and Audit history remain trusted-Administrator-only.

This is a recommendation pending user approval. The 252-cell matrix remains unapproved; no grants, endpoints or runtime behavior changed. All 89 acceptance scenarios and all programme gates retain their prior statuses.

**Next:** obtain approval/amendments to the complete authorization proposal and prepare the isolated Apps Script/Sheets integration/failure-recovery plan.

## Isolated Apps Script/Sheets integration plan prepared — 2026-12-16

Created `CORE_EXECUTION_APPS_SCRIPT_SHEETS_INTEGRATION_TEST_PLAN.md` with 14 test groups covering schema parity, hierarchy/FKs, Assignment_ID authorization, concurrency, idempotency, operation/audit uniqueness, evidence chunks, injected failures, lock behavior, out-of-band writes, backup/restore, quotas/capacity, reconciliation and diagnostics.

**Readiness blockers:** the current port coordinator is synthetic, not a SpreadsheetApp adapter; request/operation/audit DTOs still use `Actor_ID` and inline before/after JSON rather than the approved DEC-016/018 actor snapshots and evidence references; append-only event/chunk operations are not implemented; and the current rollback path may attempt multiple Audit_Logs rows with one Operation_ID, conflicting with DEC-018 uniqueness. Resolve these before integration execution.

No isolated Apps Script project or disposable spreadsheet has been provisioned. The plan requires explicit authorization before that setup. No registered scenario or gate is promoted.


## DEC-019 update — authorization design approved — 2026-12-16

The full 28-resource × 9-action applicability matrix (252 cells) and 14-row PMO endpoint disposition are now binding target authorization design under DEC-019. All rows in both registers are marked binding. This is design approval only: no permission grants were seeded, no source permission rows changed, and no runtime endpoints, tests or environments were changed. Gate and acceptance statuses remain unchanged.

Next: resolve the documented Core Execution adapter-to-physical-contract blockers and prepare the bounded implementation increment. Integration testing still requires an explicitly authorized isolated Apps Script/Sheets test environment; TEST validation remains mandatory before Production.
