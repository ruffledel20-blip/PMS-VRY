## Authorization design update — PMO endpoint disposition prepared — 2026-12-16

A 14-row `PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv` and §10 of `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` now reconcile PMO endpoints against DEC-014's fixed 28-resource × nine-action namespace. Derived PMO reads map to source-module View grants; unified digest clipboard output requires the exact nine-source Export union; all Project/source checks remain mandatory. No PMO key is added. Digest dispatch is blocked because `dispatch` is not an approved action. Escalations, PMO Snapshots, Client Presentation publication and bearer-token management are deferred; trigger configuration, System Readiness and Audit history remain trusted-Administrator-only.

This is a recommendation pending user approval. The 252-cell matrix remains unapproved; no grants, endpoints or runtime behavior changed. All 89 acceptance scenarios and all programme gates retain their prior statuses.

**Next:** obtain approval/amendments to the complete authorization proposal and prepare the isolated Apps Script/Sheets integration/failure-recovery plan.