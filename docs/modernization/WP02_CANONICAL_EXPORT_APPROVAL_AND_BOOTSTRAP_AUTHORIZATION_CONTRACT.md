# WP-02 Canonical Export, Approval and Bootstrap Authorization Contract

**Date:** 2026-12-19  
**Status:** WP-02 design contract for downstream implementation; not runtime approval or acceptance  
**Authority:** DEC-014, DEC-019, DEC-027, DEC-028 and DEC-029, together with the approved WP-01 logical architecture.

## 1. Purpose and boundary

This contract closes the WP-02 security-policy definition for three current-source gaps that cross into WP-03/WP-05/WP-06/WP-07:

- PMS-SEC-016 — composite schedule export must preflight every canonical source Export grant atomically.
- PMS-SEC-020 — Deliverables and Approvals decision transitions must not be writable through a generic Create/Edit endpoint.
- PMS-SEC-018/019 — permission and first-Administrator bootstrap entry points must be unambiguous and restricted to a trusted setup boundary.

It defines receiving interfaces and denial invariants. It does not authorize live permission-row access, physical schema changes, deployment, migration, TEST invocation, new permission resources, or new user-facing capabilities. Existing acceptance IDs and register statuses remain unchanged.

## 2. Composite schedule export authorization (PMS-SEC-016)

### 2.1 Canonical source manifest

The current schedule CSV comprises nine physical/source groups. They map to eight canonical target permission resources:

| Source group | Canonical target resource | Required action |
|---|---|---|
| MAIN_WBS / Main_WBS | Modules | export |
| ACTIVITIES / Activity | Activities | export |
| SUB_ACTIVITIES / Sub_Activity (source-era label only) | Tasks | export |
| TASKS / Sub-Task (source-era label only) | Sub_Tasks | export |
| DEPENDENCIES / Dependency | Schedule_Dependencies | export |
| BASELINES / Schedule_Baseline | Project_Schedule | export |
| PROJECT_CALENDAR_ASSIGNMENTS / Project_Calendar_Assignment | Project_Schedule | export |
| MILESTONES / Milestone | Milestones | export |
| DELIVERABLES / Deliverable | Deliverables | export |

The physical/source names in this table are inventory evidence, not target API, schema, permission or UI naming conventions. In particular, do not introduce Sub_Activity or WBS_Schedule as a target permission resource. Project_Schedule is the canonical schedule resource under DEC-014.

### 2.2 Required authorization sequence

1. Authenticate the exact actor and resolve trusted Administrator authority from identity, not role labels.
2. Validate a nonblank Project_ID and current active Project Assignment / Project scope for non-Administrators.
3. Resolve the immutable source manifest for the requested composite export.
4. Preflight **all eight distinct canonical resource Export grants** for the same Project_ID. Project_Schedule is checked once even though it supplies two source groups.
5. Complete the entire preflight before reading any business source table, building a partial row collection, or constructing CSV output.
6. If any grant is missing, false, ambiguous, duplicated, unknown, or cannot be resolved, deny the complete export. Do not read any source table and do not return partial rows, CSV, filenames implying success, or source metadata.
7. Only after successful preflight, read and validate the complete manifest, apply same-Project filtering, preserve source record identity, and produce the single composite result.
8. Record one auditable composite Export event that identifies the validated Project and the canonical source-resource set. Do not create separate success audit events for a denied preflight.

The policy is all-or-nothing. A grant to one source does not imply a grant to another. Administrator bypass is permitted only where the trusted Administrator identity check succeeds; it must not be inferred from role text, email domain, or client input.

### 2.3 Receiving interfaces

- **WP-03:** canonical resource identifiers and grant-store schema must represent the eight resources exactly; no legacy alias, fallback, or dual grant.
- **WP-05:** expose a server-only authorization operation equivalent to `requireAllProjectResourceActions(actor, projectId, [{resource, action}...])`. It must validate all entries before any source reader is called and return no client-controlled authorization context.
- **WP-06:** own the immutable composite export manifest, source projection, completeness rules, and CSV serialization. The manifest must declare source table, canonical resource, Project scope field, record type, and output projection. It cannot grant access.
- **WP-07:** expose the export control only when the same complete source-grant set is effective; UI visibility is advisory and never replaces backend preflight.
- **WP-08:** prove denial for each independently missing one of the eight grants, including zero source-reader calls and no partial output; prove success only when all eight grants pass.

**Current-source interim control (2026-12-20):** because the legacy runtime cannot independently resolve the eight canonical resource grants, the composite schedule export endpoint now denies before permission lookup or source reads and the UI control is disabled. Do not re-enable it until WP-03/WP-05 deliver the canonical grant store/resolver and WP-08 proves the full positive/negative matrix.

## 3. Deliverables and Approvals decision authorization (PMS-SEC-020)

### 3.1 Separate data maintenance from decisions

The shared `apiSaveProjectControlRecord` Create/Edit path must not be able to approve, reject, or otherwise change a governed decision outcome merely because the caller has Create or Edit.

For the Deliverables and Approvals registry records:

- Generic Create/Edit may maintain only non-decision fields allowed by the entity's field contract.
- Generic Create/Edit must reject client-supplied decision-field changes, including `Approval_Status`, decision actor, decision timestamp, and any equivalent outcome field identified by the canonical schema.
- A caller cannot gain approval authority by submitting a payload containing an Approved/Rejected status, by creating a record already in a terminal decision state, or by changing an unrelated field alongside a decision field.
- Do not treat display labels such as Approving_Person_Or_Authority as authenticated actor identity.
- Do not infer that Edit implies Approve, or that a role label implies either grant.

### 3.2 Dedicated transition contract

A dedicated server-side decision transition must:

1. Resolve the exact canonical resource (Deliverables or Approvals), record ID and Project_ID from the stored record; reject client/stored scope mismatch.
2. Revalidate authentication, active Project Assignment, Project lifecycle, record ownership and current state under the one mutation lock.
3. Require the exact resource's `approve` action. The generic `create` or `edit` grant is insufficient.
4. Accept only the decision command and narrowly defined decision metadata; reject arbitrary record payloads and attempts to change unrelated business fields.
5. Enforce an explicit per-resource transition map and immutable terminal-state rules. Do not invent a shared status vocabulary or globally normalize the distinct historical Deliverables and Approvals status values.
6. Derive decision actor and timestamp from the authenticated server context and server clock. Never trust client-supplied Approved_By, Decision_By, Approved_At or equivalent values.
7. Enforce any required separation-of-duties, assigned-approver, evidence, reason, and predecessor-state rules that are part of the entity's approved workflow.
8. Persist the decision and its audit record under the same lock with exact read-back and existing rollback/reconciliation safeguards. A denied or invalid transition must have no business-row or audit side effect.

The exact allowed status transitions and any mandatory reason/evidence fields remain entity-specific and must be reconciled with existing workflow definitions before implementation. This contract does not authorize a new approval stage or change existing status semantics. The current generic Deliverables/Approvals registry UI is a fail-closed interim surface: it exposes only non-final submission statuses and clearly states that final decisions are unavailable in the generic Create/Edit form. No dedicated Approve transition or new user-facing decision capability is implemented by this mitigation.

### 3.3 Receiving interfaces

- **WP-03:** define decision fields, immutable actor/time fields, and entity-specific transition values in the canonical data dictionary/schema.
- **WP-05:** own dedicated decision commands and server enforcement; generic registry save is not a decision endpoint.
- **WP-07:** show Approve/Reject or other decision controls only when the exact resource Approve grant and workflow preconditions are satisfied. Keep Create/Edit controls independent.
- **WP-08:** test Create-only, Edit-only, Approve-only and no-grant combinations, direct endpoint denial, actor spoofing, invalid transitions, stale state, cross-Project records, duplicate/replayed requests, audit/read-back and zero side effects on denial.

## 4. Trusted bootstrap boundary (PMS-SEC-018/019)

### 4.1 Entry-point identity and exposure

- The Role_Permissions initializer and first-Administrator initializer must have distinct, stable, descriptive global function names. There must be exactly one intended entry point for each operation; duplicate public Apps Script global declarations are prohibited.
- Neither bootstrap function is a browser/RPC endpoint. Neither may appear in the private API allowlist, dispatch registry, client UI, or ordinary user workflow.
- Current source retains the documented public names only as fail-closed stubs that throw before Script Properties or spreadsheet access. The underscore-suffixed private helpers (`initializeFirstAdministrator_` and `initializeConfiguredTestAdministrator_`) are not exposed through `google.script.run` and are not directly selectable as Apps Script editor Run targets. No approved editor-only invocation path currently exists; bootstrap is therefore unavailable. Do not claim or instruct that the private helpers can be run directly from the editor. WP-05 must define a supported editor-only invocation mechanism before any bootstrap execution.
- Bootstrap must be an explicit setup/maintenance action, never an automatic side effect of login, page load, API dispatch, or ordinary database initialization.
- Google Apps Script runtime session email values do not, by themselves, prove that the caller is the project owner: the effective identity can reflect deployment execution mode, and an editor may execute editor-only functions. Therefore the security boundary must be the Apps Script project access-control roster: only the designated trusted owner may retain editor/owner access during bootstrap. The setup procedure must verify that roster out-of-band before execution; runtime active/effective email comparison is only a consistency check, never the sole authority. If owner/editor control cannot be independently established, bootstrap is blocked. Do not claim the script can reliably discover its own owner from ordinary runtime APIs.
- No bootstrap may rely on role name, Administrator display label, email domain, or client-provided identity as proof of the trusted owner.

### 4.2 Permission seed safety

- Initial role/resource rows may be created only from a separately reviewed, versioned seed manifest that uses canonical target resources and explicit action values.
- Never derive or silently fill an existing blank permission flag from a role ceiling during routine bootstrap. A blank, malformed or duplicate grant row is an unresolved configuration exception and must fail closed pending explicit review.
- Preserve all existing Permission_IDs, explicit TRUE/FALSE settings, unknown rows and historical provenance. No automatic overwrite, delete, normalize, or legacy alias insertion is permitted.
- Bootstrap must validate the entire proposed result before its first write; report exact planned additions/changes; stop on unexpected existing rows or schema mismatch; and verify exact persisted rows after writes.
- First-Administrator creation must be one-time, uniqueness-checked, and fail closed when any existing or ambiguous Administrator identity/assignment is detected. It must not silently promote an existing user or infer identity from email alone.

### 4.3 Receiving interfaces

- **WP-03:** approve canonical grant identities, physical fields, uniqueness constraints and seed-manifest versioning before implementation.
- **WP-04/WP-05:** keep the legacy security migration disabled; replace it only with a separately owner/editor-bound routine that requires an explicit isolated TEST target and rejects the currently bound/Production database before backup or spreadsheet access. Verify backup/rollback/read-back gates before any authorized migration. Keep first-Administrator bootstrap separate from routine role-permission initialization.
- **WP-08:** verify duplicate function-name absence, non-allowlist status, owner identity fail-closed cases, duplicate/ambiguous first Administrator, blank flags, unknown legacy resources, explicit grant preservation, and write/read-back failures using isolated synthetic fixtures.

## 5. Existing scenario and finding alignment

This contract supplies the policy/interface detail for existing scenarios; it creates no new IDs and does not mark any scenario accepted.

| Finding | Existing scenario | Required assertion emphasis |
|---|---|---|
| PMS-SEC-016 | TST-SEC-018 | Eight canonical Export grants; deny atomically before source reads; no partial CSV |
| PMS-SEC-018 | TST-SEC-020 | No browser/RPC bootstrap; trusted owner-only execution; blank-flag seeding blocked |
| PMS-SEC-019 | TST-SEC-021 | Unique, distinct bootstrap names and owner-bound contracts |
| PMS-SEC-020 | TST-SEC-022 | Deliverables/Approvals decision requires exact resource Approve; generic Create/Edit cannot decide |
| PMS-SEC-021 | TST-SEC-023 | Retain existing Project_Schedule.edit plus Progress approve dual authorization |
| Cross-cutting | TST-SEC-024 | Assignment/Sub-Task assignee identity lifecycle remains governed by existing exact User_ID/active-assignment contract |

TST-SEC-017–024 remain NOT_STARTED. PMS-SEC-016/018/019/020/021 remain OPEN pending implementation and their registered acceptance evidence. PMS-SEC-007 remains blocked by its policy conflict; PMS-SEC-008 remains deferred under DEC-019. No policy gap is silently resolved by this document.

### 5.1 Legacy Role_Permissions administration surface boundary

The current Role Permissions Matrix is a read-only reference, not a grant editor. The active index.html view displays Role_Name, Module_Name and every available Can_* action field without fixed column slicing and states that grant changes are unavailable. ClientDeck.html contains no role matrix; Presentation.html is absent from the current branch. No grant/revoke write endpoint is approved against the legacy Role_Permissions table.

Do not add write controls or infer canonical action semantics from legacy columns. A grant/revoke workflow may be implemented only after WP-03 approves the canonical Permission_Grants resource/action/Assignment scope, uniqueness and seed contract, and the write path has strict trusted-Administrator authorization, reason capture, audit, read-back and rollback behavior.

## 6. Explicit exclusions and evidence boundary

- No new permission resource, PMO capability, bearer-token lifecycle, delegation policy, approval stage, schema field, or feature is approved here.
- Do not add WBS_Schedule, Sub_Activity, Procurement, Financials, or other legacy aliases to the target permission namespace.
- Do not modify existing live permission rows, Users, Projects, Project_Assignments, TEST/DEVELOP/Production, Apps Script deployments, triggers, credentials, tokens, email or Drive.
- Do not claim source correction, scenario pass, finding closure, receiver acceptance, WP-02 exit, or gate promotion from this design contract.
- Keep the zero-additional-operating-cost constraint. All verification described here is offline/synthetic until separately authorized isolated TEST.

## 7. WP-02 disposition

This contract provides a canonical security receiving interface for composite export, decision transitions and bootstrap operations. WP-02 remains AUDITING until its full exit criteria are met: every finding has a verified disposition, every acceptance scenario has the required evidence, every XWP has an accepted receiving disposition or approved resolution, and the source/target authorization contracts are internally consistent. Downstream implementation remains sequenced under WP-03/WP-05/WP-06/WP-07; do not skip directly to live testing.
