## LATEST SESSION CHECKPOINT — Document Control source-contract refinement — 2026-12-17

Read `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` sections 9–10. The latest read-only review covers Governance.gs, Security.gs, DatabaseSchemaManifest.gs, index.html, authorization crosswalk and related registers.

Confirmed source contract:
- Current permission map: revision create = Document_Control.create; submit = Document_Control.edit; approve/reject = Document_Control.approve; receipt = Document_Control.edit.
- Permission and Project assignment are rechecked under lock; central authorization rejects writes to archived Projects.
- Existing PMS-GOV-005 / DEP-064: approve/reject do not compare reviewer to Submitted_By. Require independent reviewer for every initial/reopened attempt.
- Existing PMS-DOC-001 / DEP-063: Drive_File_ID is nonblank-only; file existence/access is not checked.
- Existing PMS-DOC-003 / DEP-132: recipient assignment is absent; transmittal issue is currently coupled to review submission; current UI/read API lack recipient assignment and revision/receipt history.

Tracking refined: PMS-GOV-005, PMS-DOC-001, PMS-DOC-003; DEP-064/063/132; TST-DOC-002/003; XWP-059/065. No duplicate findings. All findings/dependencies remain OPEN and tests NOT_STARTED.

Do not assume multiple recipients: cardinality remains unapproved. External verification channel and final physical schema remain open. No source code, schema, live data, TEST/DEVELOP/Production mutation, migration, email or deployment is authorized.

Latest offline CI for the prior documentation head: run 49966260259, **175 passed / 0 failed / 0 skipped**. This is not TEST acceptance.

**Next:** continue non-dependent target design: map the proposed endpoint/use-case inventory to the approved resource/action matrix, assess a zero-cost external verification design against the actual platform constraints, and reconcile logical relationships with canonical schema candidates. Then continue whole-application design closure. Preserve Project → Module → Activity → Task → Sub-Task, zero additional cost, TEST-before-Production and explicit Production authorization.
