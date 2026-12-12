# 146 — WP-01 Meeting Record Nested Data and Lifecycle Contract Reconciliation

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Review type:** Read-only manifest, server writer, API reader, UI and reference-consumer review  
**Status:** Static source review; no schema approval, implementation, migration or runtime execution  
**Related documents:** 95, 114, 116, 134, 139, 144  
**Safety:** No live spreadsheet rows, Apps Script project, Script Properties, trigger, deployment, TEST or Production resource was accessed or changed.

## 1. Purpose and source coverage

This pass reviews the Meetings table as a dependent Project record, focusing on its nested JSON fields, lifecycle, actor attribution, UI payloads, read projections and cross-module references.

Sources inspected on `audit/repository-review`:
- `DatabaseSchemaManifest.gs` — Meetings table declaration.
- `Governance.gs` — governance data reader, meeting create and transition writers, shared date/object/user helpers.
- `Code.gs` — WBS archive/reference guards and Unified Action source resolution.
- `index.html` — meeting list projection, create/transition forms and RPC payloads.
- `Presentation.html` — no separate Meetings editor was found in the reviewed symbol search.

Source blob SHAs:
- `DatabaseSchemaManifest.gs`: `39c38170a057ff4df22b498095b140a82f4f58dd`
- `Governance.gs`: `08079a638eb55b398ee9de947de6360ba09b8cbf`
- `Code.gs`: `0531ce3706fa77fa894a5bec81caea1532874b84`
- `index.html`: `99db8255043f6a05628e4c6732a2efb227a7a30f`
- `Presentation.html`: `532129a64ec145e9335c2243fecc9a6356a529ba`

## 2. Current physical field inventory

The current `Meetings` table declares 20 fields:

`Meeting_ID`, `Project_ID`, `Meeting_Type`, `Title`, `Meeting_Date`, `Chair_Email`, `Attendees_JSON`, `Agenda_JSON`, `Minutes`, `Decisions_JSON`, `Status`, `Cancellation_Reason`, `Created_By`, `Created_At`, `Updated_By`, `Updated_At`, `Held_By`, `Held_At`, `Closed_By`, `Closed_At`.

## 3. Server create contract

`apiSaveMeetingRecord(projectId, payload)`:
- Requires `Meeting_Management.create` and Project Assignment, then rechecks authorization under ScriptLock.
- Requires an active Project and existing Project record.
- Requires nonblank Meeting_Type and Title.
- Validates Meeting_Date as a real `YYYY-MM-DD` date using the shared strict date-only helper.
- If Chair_Email is supplied, resolves exactly one active PMS user with a verified User_ID and one explicitly active Project Assignment in the same Project.
- Accepts at most 100 attendee strings, each trimmed and nonblank; the attendee values are not resolved to user identities and can represent names or external participants.
- Accepts Agenda_JSON and Decisions_JSON as generic JSON objects (or object-valued RPC inputs); arrays and primitives are rejected.
- Creates the record in Scheduled status and stamps Created_By/Created_At and Updated_By/Updated_At from the authenticated context.
- Uses the existing audited persistence helper under ScriptLock.

The current UI supplies attendee names/emails as a comma-separated list and sends Agenda_JSON as a JSON text field. It does not send a structured attendee identity object or User_ID.

## 4. Server transition contract

`apiTransitionMeetingRecord(projectId, meetingId, nextStatus, payload)`:
- Requires `Meeting_Management.edit` for Held/Cancelled and `Meeting_Management.approve` for Closed; authorization is rechecked under ScriptLock.
- Resolves the meeting by ID and verifies same-Project ownership.
- Implements the lifecycle:
  - Scheduled → Held or Cancelled.
  - Held → Closed.
  - Cancelled and Closed are terminal.
- Cancellation requires a nonblank Cancellation_Reason.
- Held and Closed require nonblank Minutes.
- Decisions_JSON may be replaced only when the transition payload supplies it.
- Held_By/Held_At and Closed_By/Closed_At are server-stamped at the corresponding transition.
- Updated_By/Updated_At are server-stamped for every transition.
- Persists through the audited update helper.

No generic Meeting update, reschedule, attendee correction, chair correction, agenda correction or reopening endpoint was found in the reviewed server and UI call sites. The current UI supports creation and status transition only. Whether this is intended immutability or a missing controlled edit workflow remains a product-policy item; no assumption is made that a meeting can be edited after creation.

## 5. Nested JSON and field-level semantic gaps

### 5.1 Attendees_JSON

The writer guarantees an array of trimmed nonblank strings and a maximum array count of 100. It does not define:
- whether each string is a person name, email, organization, or external attendee;
- a maximum length per attendee string;
- normalization or duplicate detection;
- whether a participant is internal, external, optional or required;
- stable User_ID and email snapshot fields for internal participants; or
- a versioned object schema for future attendance/RSVP/attendance status.

Preserve the current ability to record external attendees. If internal accountability, invitations or attendance tracking are later required, add typed participant objects through a versioned contract rather than guessing identity from arbitrary text.

### 5.2 Agenda_JSON and Decisions_JSON

The shared helper guarantees only that each value parses as a non-array object. No field-level schema, version discriminator, allowed keys, item count, nesting depth, string-size limit or total serialized byte limit is enforced by the meeting writer.

The UI exposes these fields as raw JSON text areas. There is no dedicated agenda-item or decision-item view model in the reviewed editor.

Target requirement:
- Define versioned JSON schemas for agenda and decisions.
- Define required/optional keys, item identity, ordering, bounded text, date/time semantics, responsible person identity and evidence references where applicable.
- Set explicit maximum item counts, nesting depth and serialized payload size.
- Reject unknown or malformed structures on every server writer and migration/import path.
- Keep historical JSON readable through versioned adapters; do not rewrite old meeting records without an approved migration.

### 5.3 Minutes and narrative fields

Minutes, Meeting_Type, Title and Cancellation_Reason are trimmed text, but the reviewed writer does not enforce explicit maximum lengths or a canonical rich-text/formatting contract. Their storage and export treatment should be included in the field dictionary, including HTML/script-safe rendering and audit redaction/size limits.

### 5.4 Actor attribution

Created_By, Updated_By, Held_By and Closed_By are email snapshots only. The target contract should add stable actor User_ID attribution while retaining the email snapshot for historical display. Preserve server-side stamping; callers must not be able to set lifecycle actor or timestamp fields through ordinary payloads.

## 6. Cross-module references and history

- Unified Action source resolution supports Meetings through `Source_Module = Meetings` and `Source_Record_ID = Meeting_ID`; the source record must resolve uniquely and belong to the same Project.
- The WBS archive/re-parent reference guards inspected do not treat Meetings as an execution-node reference, which is consistent with the current Meeting schema having no Activity/Module foreign key.
- The current Meetings list projection displays ID, type, title, date, chair email, status, held actor and closed actor; nested agenda, attendees, minutes and decisions are not surfaced in that summary table.
- The meeting record has no explicit Revision_Number or immutable meeting snapshot history. Lifecycle changes are audited through Audit_Logs, but the meeting row itself is updated in place for status, minutes and decisions. The target data dictionary must distinguish mutable current state from immutable audit history.

Do not add an execution-node link to a meeting by inference. If future requirements need meetings linked to a Module, Activity, Task or Sub Task, introduce an explicit typed Project-scoped reference and include it in ancestry, archive, deletion and migration guards.

## 7. Finding

### PMS-MTG-001 — Meeting nested JSON and narrative payloads lack bounded versioned schemas

**Priority:** P2  
**Status:** New source-confirmed design/data-contract gap; remediation deferred to canonical schema and API contract work.

The server validates Agenda_JSON and Decisions_JSON only as generic objects and validates Attendees_JSON only as up to 100 nonblank strings. It does not enforce stable nested schemas, per-item/string limits, nesting limits or a total serialized payload bound. Minutes and other narrative fields likewise have no explicit maximum length in the reviewed writer. This allows structurally arbitrary and potentially oversized meeting payloads to enter the operational table and makes future consumers dependent on undocumented shapes.

**Required remediation:**
1. Define versioned Agenda, Decision and Attendee contracts in the canonical schema.
2. Define bounded field lengths, item counts, nesting depth and total payload bytes.
3. Define internal-versus-external participant identity without preventing external attendees.
4. Validate every write/import path server-side; never rely on the UI JSON text area.
5. Add migration diagnostics for malformed historical JSON; quarantine rather than silently coercing.
6. Add tests for malformed JSON, arrays/primitives, unknown keys, oversized payloads, duplicate attendees, missing actor identity, external participants and legacy-version reads.

This finding does not imply that the current Meeting lifecycle transition checks or audit/lock behavior are absent; those controls were confirmed and should be preserved.

## 8. Existing architecture and authorization findings retained

No duplicate authorization or workflow finding is created. Existing requirements remain:
- WBS-R-010 / PMS-SEC-008 — replace role-derived permission checks with the approved Project Assignment + per-Project action grants.
- SEC-R-027 — stable session/User identity integrity.
- SEC-R-028 — trusted Administrator allowlist/profile reconciliation.
- PMS-DATA-021 — legacy Project_Role/global-role synchronization must not become target authorization.
- WBS-R-027 — environment-specific database target guard.
- PMS-ACT-002 — Unified Action source provenance must be immutable after creation or changed through a dedicated reasoned operation.

## 9. WP-01 readiness

WP-01 remains OPEN. This pass completes a bounded Meeting field/writer/reader/reference review but does not close:
- the full dependent-table field dictionary;
- nested JSON schemas across all tables;
- the full repository source-tree symbol/call-site census;
- canonical JSON schema and deterministic manifest generator;
- independent TEST project/spreadsheet/deployment/trigger verification;
- offline migration/regression tests;
- authorized TEST migration and rollback rehearsal; or
- formal WP-01 exit review.

Recommended next pass: continue with remaining dependent operational tables and their nested JSON/actor/reference contracts, then reconcile every server symbol, RPC caller, UI template, report, export, trigger and maintenance consumer against the field dictionary.

**Safety confirmation:** Static repository inspection only. No application source, runtime manifest, spreadsheet data, Script Properties, Apps Script project, trigger, deployment, TEST or Production resource was modified or executed.
