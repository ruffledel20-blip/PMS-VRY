# 147 — WP-01 Escalation, PMO Snapshot and Client Presentation Contract Reconciliation

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Review type:** Read-only manifest, writer/reader, public endpoint and configuration-guard review  
**Status:** Static source review; no schema approval, implementation, migration or runtime execution  
**Related documents:** 03, 78, 122–126, 139, 144, 146  
**Safety:** No live spreadsheet rows, Apps Script project, Script Properties, trigger, deployment, TEST or Production resource was accessed or changed.

## 1. Purpose and source coverage

This pass reviews the remaining operational records most closely connected to portfolio health and external disclosure:
- `Escalations`;
- `PMO_Snapshots`; and
- `Client_Presentations`.

Sources inspected on `audit/repository-review`:
- `DatabaseSchemaManifest.gs`;
- `Code.gs` — Phase 18 escalation read/write, Phase 19 snapshot calculation/capture/read, client presentation generation/list/public-token retrieval, deterministic local deck builder and Gemini external-call guard;
- `ClientDeck.html` — public bearer-link renderer;
- `Governance.gs` — existing escalation-level field context.

Source blob SHAs:
- `DatabaseSchemaManifest.gs`: `39c38170a057ff4df22b498095b140a82f4f58dd`
- `Code.gs`: `0531ce3706fa77fa894a5bec81caea1532874b84`
- `ClientDeck.html`: `85165fdd7d520b4ec7723a6ffcd23a0f8ba49ccb`
- `Governance.gs`: `08079a638eb55b398ee9de947de6360ba09b8cbf`

## 2. Escalations — current field and writer contract

Current fields:
`Escalation_ID`, `Project_ID`, `Source_Type`, `Severity`, `Title`, `Owner_Email`, `Status`, `Notes`, `Created_By`, `Created_At`, `Updated_At`.

`apiGetEscalationsData`:
- Uses the existing privileged-management role gate and Projects view permission.
- Filters stored escalation rows to visible assigned Projects (or portfolio rows for a global viewer).
- Builds suggested, non-persisted candidate exceptions from budget/resource alerts and schedule-overdue data.
- Counts open and high/critical records from stored values.
- Returns stored escalations separately from suggestions; suggestions are not automatically persisted.

`apiUpsertEscalationItem`:
- Uses the privileged-management role gate and Projects edit permission under ScriptLock.
- Prevents changing Project ownership when updating an existing record.
- Rejects duplicate Escalation_ID matches.
- Generates an ID for new rows, stamps Created_By/Created_At and Updated_At, writes an audit entry and attempts compensating rollback if persistence/audit/response construction fails.
- Does not use a dedicated escalation state machine.
- Does not enforce enumerated values for Source_Type, Severity or Status.
- Does not resolve Owner_Email to an active Project user or stable User_ID.
- Does not apply explicit maximum lengths to Title, Owner_Email or Notes in the reviewed writer.

The source currently treats any status other than RESOLVED as open and any severity HIGH or CRITICAL as high/critical. A typo or unsupported status/severity can therefore distort PMO counts without being rejected.

### Finding PMS-ESC-001 — Escalation catalogue values and owner identity are not governed

**Priority:** P2  
**Status:** New source-confirmed data-contract gap.

The escalation writer accepts arbitrary uppercased Source_Type, Severity and Status values and arbitrary Owner_Email text. Downstream portfolio metrics interpret only a small subset of these values, so unsupported strings can be stored and then counted inconsistently.

**Required remediation:**
1. Define canonical Source_Type, Severity and Status catalogues and an explicit lifecycle.
2. Resolve internal owners to one active User_ID and active Project Assignment; allow a separately typed external owner only when explicitly supported.
3. Define title, notes and owner length limits.
4. Keep suggested candidates distinct from persisted escalation records.
5. Add negative tests for unknown enum values, inactive/ambiguous owners, malformed Project IDs, duplicate IDs and unsupported lifecycle transitions.
6. Preserve existing Project scope, lock, audit and rollback controls.

## 3. PMO_Snapshots — immutable point-in-time reporting record

Current fields:
`Snapshot_ID`, `Project_ID`, `Label`, `Captured_By`, `Captured_At`, `Total_Budget`, `Total_Committed`, `Total_Actual`, `Budget_Variance`, `Open_Escalations`, `Overdue_Items`, `High_Alerts`, `Notes`.

The snapshot calculation:
- Reads current execution/financial summary, budget/resource alerts, schedule-risk data and escalation counts.
- Stores calculated summary metrics, not a complete source-row replica.
- Uses Project scope or portfolio scope.
- Stamps capture actor and time.
- Generates a snapshot ID and appends a new record under ScriptLock.
- Writes an audit event and has compensating cleanup for a failed capture/audit/readback path.
- Read API returns recent stored snapshots separately from current metrics.

Target contract:
- Preserve snapshots as immutable historical observations. Do not recalculate old snapshot values after hierarchy or formula changes.
- Add stable Captured_By_User_ID while retaining Captured_By as a historical email snapshot.
- Define currency and numeric precision for Total_Budget, Total_Committed, Total_Actual and Budget_Variance.
- Define whether counts include all projects or only active/nonarchived records and preserve the exact capture scope.
- Record calculation/schema version and source freshness/provenance so historical metrics remain interpretable after formulas change.
- Keep Project and portfolio snapshots distinguishable; do not treat the literal PORTFOLIO key as an ordinary Project foreign key.

No duplicate PMO snapshot finding is raised.

## 4. Client_Presentations — private generation and public share lifecycle

Current fields:
`Deck_ID`, `Project_ID`, `Deck_Title`, `Focus_Scope`, `Selected_WBS_JSON`, `Audience_Tone`, `Custom_Prompt`, `Deck_JSON`, `Share_Token`, `Created_By`, `Created_At`, `Updated_At`, `Status`.

### 4.1 Generation and stored snapshot

`apiGenerateClientPresentation`:
- Requires a selected Project, supported focus scope, privileged-management gate and Projects edit permission.
- Limits custom prompt to 4,000 characters and deck title to 200 characters.
- Limits selected WBS IDs to 200 and validates each selected Module belongs to the Project.
- Gathers scoped Project, WBS, schedule, permits, milestones, deliverables, risks and issues data.
- Rechecks authorization before generation and before persistence.
- Generates a random UUID-derived 32-hex share token.
- Stores a snapshot in `Deck_JSON`, selected WBS IDs in `Selected_WBS_JSON`, actor/time, and `Status = PUBLISHED`.
- Uses ScriptLock and audit with compensating cleanup if persistence or audit fails.

The deterministic local deck builder exists and can build a presentation without an external AI service.

### 4.2 Zero-cost policy conflict in the optional Gemini path

`generateAiSlideDeckWithGemini_` checks two Script Properties:
- `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION`;
- `PMS_ALLOW_BILLABLE_GEMINI_USAGE`.

If either is not exactly `true`, it returns the deterministic local deck. If both are `true`, it reads `GEMINI_API_KEY` and makes an external Gemini API request.

The project owner has established a mandatory zero-cost policy. The owner also confirmed the three newly created Apps Script projects currently have no Script Properties. Therefore this static review does not establish that the paid path is currently active. It does establish that the source contains a configuration path capable of activating billable usage if both properties are later set.

### Finding PMS-COST-001 — Client presentation generator can opt into billable Gemini usage

**Priority:** P1  
**Status:** New source-confirmed conflict with the owner-approved zero-cost policy.

The code explicitly allows the external Gemini API path when a billable-usage property is enabled. This conflicts with the mandatory zero-cost constraint, even though the current empty Script Properties prevent this path in the newly created projects at present.

**Required remediation:**
1. Remove the billable opt-in path from the approved product configuration or make external paid generation permanently fail closed.
2. Retain deterministic local generation as the supported zero-cost behavior.
3. Do not set `PMS_ALLOW_BILLABLE_GEMINI_USAGE`, add a Gemini API key, or make any external API call.
4. Add an offline test proving that no configuration combination can invoke a paid service under the zero-cost policy.
5. Review any other optional/billable integration flags against the same project-wide policy before release.

No API call was made and no Script Property was read or changed in a live Apps Script project during this review.

### 4.3 Public bearer-token retrieval

`apiGetPublishedClientDeckByToken`:
- Requires a 32-character hexadecimal token.
- Requires exactly one matching token row.
- Returns no deck when status is not PUBLISHED.
- Parses the stored Deck_JSON and returns a deliberately restricted public projection: title, subtitle, focus scope, generation time, executive summary and slide number/layout/title/takeaway/metrics/bullets.
- Does not return rawMetrics or speaker notes.
- `ClientDeck.html` renders untrusted text using textContent/createElement rather than inserting slide text as HTML.

These are positive disclosure and rendering controls and must be preserved.

However, the reviewed application source has no client-presentation archive, revoke, unpublish, expire or token-rotation endpoint. The only write path creates a PUBLISHED record; the public reader continues serving any matching PUBLISHED token. The current owner-facing listing exposes each published token and share URL, but no in-app revocation action was found.

### Finding PMS-DECK-001 — Public presentation bearer links have no application revocation lifecycle

**Priority:** P1  
**Status:** New source-confirmed disclosure-control gap.

A published client deck is retrievable by bearer token. The application checks PUBLISHED status but the reviewed code has no supported operation to revoke/archive a deck, rotate a compromised token, or set/validate an expiry. A link that has been shared externally therefore has no documented in-app emergency revocation path.

**Required remediation:**
1. Add a Project-scoped, permission-checked archive/revoke operation with reason, actor User_ID, timestamp, audit and read-back.
2. Support token rotation without altering the immutable deck snapshot; invalidate the previous token immediately.
3. Define optional expiry and status semantics; public retrieval must fail closed for archived, revoked, expired, duplicated or malformed records.
4. Add a UI control showing publication status and a clear confirmation for revocation/rotation.
5. Test public retrieval before/after revocation, token collisions, expiry boundaries, archived records and project ownership.
6. Preserve the existing restricted public response projection; never expose rawMetrics, speaker notes, prompts or internal source rows.

## 5. Environment-target selection refinement

The client presentation write path uses `getMasterSpreadsheet_()` through its sheet creation and persistence helpers. The shared `readSheetObjectsSafe_(sheetName)` helper, used by the project presentation options and public token retrieval paths, instead reads `SpreadsheetApp.getActiveSpreadsheet()` directly.

This is a direct active-container read that bypasses the shared configured database resolver. It can cause read/write target divergence if the active container and configured database target differ. This is a concrete additional consumer of the already-recorded WBS-R-027 environment-target enforcement issue; no duplicate finding is raised.

Required remediation is to route all database reads through the single fail-closed environment resolver and verify the active-container ID against the immutable expected environment ID before any fallback. The public deck endpoint must resolve the same approved environment store as its writer.

## 6. Cross-module and migration requirements

1. Preserve PMO snapshots as immutable historical metrics; record calculation version/provenance for future snapshots.
2. Treat `Deck_JSON` and `Selected_WBS_JSON` as versioned nested contracts, not unvalidated opaque strings.
3. Keep public deck projection allowlisted and separate from private stored snapshot fields.
4. Preserve bearer-token uniqueness and exact single-row resolution; add revocation and expiry semantics before external release.
5. Apply the zero-cost policy to all AI/API/service integrations, not only the Gemini presentation path.
6. Use stable User_ID actor/owner fields in target schema while retaining historical email snapshots.
7. Migrate Escalation and PMO Project_ID references and portfolio-scope markers explicitly; do not infer portfolio records as Project rows.
8. Preserve lock, audit, readback and compensating rollback safeguards in any future changes.

## 7. Findings disposition

New findings:
- PMS-ESC-001 P2 — escalation catalogue values and owner identity are not governed.
- PMS-COST-001 P1 — client presentation generator can opt into billable Gemini usage, conflicting with the zero-cost policy.
- PMS-DECK-001 P1 — public presentation bearer links have no application revocation lifecycle.

Existing finding scope refined:
- WBS-R-027 — active-spreadsheet reads in `readSheetObjectsSafe_` bypass the shared database resolver and can diverge from writer target selection.
- WBS-R-010 / PMS-SEC-008 — role-derived authorization remains in privileged-management and Project gates.
- PMS-DATA-008 — numeric semantic validation applies to PMO snapshot totals/counts.
- PMS-DATA-021 — legacy role metadata synchronization is not a target permission source.

## 8. WP-01 readiness

WP-01 remains OPEN. This pass adds three dependent-table contracts and expands the WBS-R-027 consumer scope, but does not close:
- the complete dependent-table field dictionary;
- nested JSON contracts for all operational and snapshot fields;
- the complete repository symbol/call-site census;
- canonical JSON schema and deterministic runtime manifest generator;
- independent TEST project/spreadsheet/deployment/trigger verification;
- offline migration/regression tests;
- authorized TEST migration/rollback rehearsal; or
- formal WP-01 exit review.

Recommended next pass: continue through the remaining operational tables (including procurement/financial and presentation/snapshot nested structures), then reconcile every server symbol, RPC caller, UI template, report, export, trigger and maintenance consumer against the canonical field dictionary.

**Safety confirmation:** Static repository inspection only. No application source, runtime manifest, spreadsheet data, Script Properties, Apps Script project, trigger, deployment, TEST or Production resource was modified or executed. No Gemini/API call was made.
