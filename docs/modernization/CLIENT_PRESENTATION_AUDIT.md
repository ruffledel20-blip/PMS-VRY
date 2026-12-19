# PMO Snapshot and Client Presentation Audit

**Date:** 2026-12-13  
**Branch:** `modernization/control-baseline`  
**Scope:** Read-only field/lifecycle review of PMO_Snapshots and Client_Presentations, including database binding, public sharing, retention and zero-cost controls.  
**Result:** Two confirmed findings; no runtime or data changes.

## 1. PMO snapshot contract

- `Snapshot_ID` is generated under ScriptLock as `SNP-yyyyMMdd-HHmmss-{random6}`; existing IDs are checked before append.
- `Project_ID` is either a real Project ID or the literal `PORTFOLIO` for a portfolio-wide snapshot. Project capture requires privileged management role and Projects.edit permission; portfolio capture requires global context.
- `Label` is caller text or defaults to `Snapshot yyyy-MM-dd HH:mm`. `Captured_By` is the authenticated email, safe active-user email fallback or literal `system`; `Captured_At` is ISO 8601.
- Budget, committed, actual and variance are point-in-time numeric metrics and may be null when unavailable; variance may be negative. Open_Escalations, Overdue_Items and High_Alerts are numeric counts. Notes are optional free text.
- Capture appends a row and an audit record; failed capture compensates the snapshot row and any newly written audit row. No normal update/delete/archive endpoint was found. These are historical snapshots and must not be recalculated in place.
- `computePhase19CurrentMetrics_` consumes executive dashboard, alert, schedule-risk and escalation reports. Its Overdue_Items count therefore inherits the current Milestone/Deliverable/Permit field mismatch in PMS-REP-003. Historical snapshots remain unchanged after report correction.

## 2. Client presentation contract

- `Deck_ID` is generated as `DECK-yyyyMMdd-HHmmss` with a numeric collision suffix under ScriptLock. Project_ID is required and generation requires Projects.edit, a privileged management role and active Project assignment.
- `Deck_Title` is limited to 200 characters and defaults to the generated title/Project title when blank. `Focus_Scope` is one of OVERALL, WBS, PERMITTING, MILESTONES_DELIVERABLES or CUSTOM.
- `Selected_WBS_JSON` is an optional JSON array of up to 200 selected Main_WBS IDs, each validated against the selected Project. `Audience_Tone` defaults to Executive Steering Committee. `Custom_Prompt` is optional and limited to 4,000 characters.
- `Deck_JSON` stores the full generated presentation snapshot, including internal rawMetrics and speaker notes. The public token endpoint returns only a sanitized projection of slide title, headline, metric labels/values and bullets; it omits rawMetrics and speaker notes.
- `Share_Token` is a UUID-derived 32-hex bearer token. Status is PUBLISHED on creation. The public endpoint requires exactly one matching token and Status=PUBLISHED. The UI recognizes ARCHIVED, but no application writer changes a deck to ARCHIVED or revokes/rotates/expires a token.
- Created_By is an authenticated email snapshot; Created_At and Updated_At are ISO timestamps (both initially equal). No normal update/delete/archive endpoint was found; the only delete is failed-create compensation.

## 3. Configured database binding mismatch — PMS-SCH-031

`ensureClientPresentationsSheet_` and deck insertion use `getMasterSpreadsheet_()`, which honors `PM_DATABASE_SPREADSHEET_ID` and fails closed if the configured database cannot be opened. However, `readSheetObjectsSafe_` uses `SpreadsheetApp.getActiveSpreadsheet()`. The application database helper explicitly states that the active spreadsheet is not exposed to Web Apps and that a configured target always takes precedence.

The read helper is used by `apiGetPresentationScopeOptions`, `apiGenerateClientPresentation` (Projects/WBS/Activities/Permits/Milestones/Deliverables/Risks/Issues source data) and `apiGetPublishedClientDeckByToken`. Therefore deck reads and writes can target different spreadsheets, or Web App reads can fail when there is no active container spreadsheet.

Required design: route every Client Presentation read through `getMasterSpreadsheet_()`/the canonical table reader. Do not add an active-spreadsheet fallback when a database ID is configured.

## 4. Bearer-token revocation gap — PMS-SEC-008

The public deck endpoint is intentionally unauthenticated and relies on possession of Share_Token. It checks Status=PUBLISHED and returns sanitized slide content. The management reader filters ARCHIVED rows, but the application has no archive/revoke/rotate/expiry writer or UI action. A leaked link remains usable until someone edits the spreadsheet directly, which is not an audited application workflow.

Required design: provide a permission-checked, audited archive/revoke/rotate operation; bind it to the owning Project and actor; immediately deny public access to revoked/archived tokens and decks whose owning Project is archived; preserve the deck snapshot and audit history.

## 5. Zero-cost policy check

The default client presentation builder is deterministic and local. The external Gemini path is entered only when both `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION=true` and `PMS_ALLOW_BILLABLE_GEMINI_USAGE=true`. DEC-007 and MASTER_CONTROL require `PMS_ALLOW_BILLABLE_GEMINI_USAGE` to remain disabled. No external AI call was made in this audit; do not enable the billable flag under the current binding policy.

## 6. Control status

PMS-SCH-031 / DEP-071 / XWP-022 / TST-SCH-006 and PMS-SEC-008 / DEP-072 / XWP-023 / TST-SEC-003 are audit/design items only. No application source, runtime manifest, database, spreadsheet, binding, TEST data or production data was modified. No migration, deployment or paid service was used.


## 7. Current-source revalidation and DEC-019 boundary — 2026-12-19

This revalidation is read-only and supersedes older descriptions wherever current source differs.

### 7.1 Generation and management readers

- `apiGenerateClientPresentation` now throws `Client Presentation generation and publication are deferred under DEC-019.` as its first executable statement. Its former generation/token-issuance body is unreachable; no new deck/token is issued by the application while the deferral remains binding.
- `apiGetPresentationScopeOptions` remains an authenticated management reader. It checks privileged management role plus Projects.view, Modules.view, Permits.view, Milestones.view, Deliverables.view and Risks.view. It filters ARCHIVED rows and returns deck metadata only; it does not return Share_Token/shareUrl.
- `security_rpc_target_controls.test.js` already covers the management metadata source View union, omission of bearer values, and DEC-019 blocking of publication and other deferred endpoints. Reuse this suite; do not duplicate its tests.

### 7.2 Public bearer reader

- `doGet` exposes the unauthenticated `page=deck&token=...` and `action=getDeck&token=...` routes through `apiGetPublishedClientDeckByToken`.
- The reader accepts a 32-hex Share_Token, requires exactly one matching row and Status=PUBLISHED, and returns a sanitized projection of title/subtitle/focus/generated time/summary and slide number/layout/title/headline/metric label/value/bullets. It does not return Deck_JSON.rawMetrics, speaker notes or the Share_Token.
- The physical Client_Presentations contract still stores Share_Token directly. No token hash, expiry, revoked timestamp, token version or application-level revoke/archive/rotate writer is present.
- The reader does not verify that the owning Project exists, remains active or is not archived. A published token row can therefore remain eligible even when its Project lifecycle changes.
- `readSheetObjectsSafe_` still uses `SpreadsheetApp.getActiveSpreadsheet()`, while Client_Presentations sheet creation uses `getMasterSpreadsheet_()`. Scope options and public deck reads therefore retain the configured-database mismatch recorded under PMS-SCH-031 / DEP-071. This is a separate cross-package database-binding issue; do not add an active-spreadsheet fallback.

### 7.3 Viewer rendering and test boundary

`ClientDeck.html` renders untrusted slide fields through DOM textContent rather than HTML interpolation. Existing offline coverage verifies management metadata redaction and deferred generation, but no test currently proves public token expiry/revocation, owning-Project archived-state denial or the configured spreadsheet binding. The public token lifecycle remains a real unresolved security boundary, not a completed feature.

DEC-019 continues to defer separate bearer-token issuance/retrieval/rotation/revocation capability. Therefore:
- Do not add token-management endpoints, change physical Client_Presentations schema, enable generation or create tokens under WP-02.
- Keep TST-SEC-003 NOT_STARTED and XWP-023 OPEN. The required lifecycle acceptance cannot be completed until a separate binding decision defines an approved lifecycle.
- Carry the configured-database reader mismatch to the owning schema/database work package; preserve the public reader's existing sanitization and exact-one-token behavior during any later change.
- No live Client_Presentations sheet, token, TEST/Production environment or external service was accessed.
