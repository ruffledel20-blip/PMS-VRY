# 41 — Repository Links, PMO Snapshots, Escalations, and Client Presentation Review

## Scope and method

Read-only static trace across the shared Project Controls registry, PMO snapshot endpoints, escalation endpoints, client presentation endpoints, and browser callers.

Files inspected: Code.gs, DatabaseSchemaManifest.gs, index.html, and Security.gs. No live records, Script Properties, share tokens, external cloud folders, or Apps Script runtime were accessed. No API was executed and no application code or data was changed.

## 1. Repository Links

### Data and relationship profile

Repository_Links fields:
- Repository_ID: opaque record ID.
- Project_ID: required project owner.
- Related_Main_WBS_ID: optional Module reference (legacy field name).
- Repository_Name, Cloud_Storage_Provider, Access_Classification, Repository_URL, Responsible_Person, Description, Remarks.

The shared registry endpoint requires the module's view/create/edit/delete permissions. Reads are project-filtered and reject duplicate or blank visible record IDs. Writes check active project, project ownership for updates, and Module reference validity; writes/deletes use lock/audit/rollback helpers. Deletion checks governed references.

The UI escapes ordinary text and only renders a link when the URL begins with HTTP(S), using target=_blank and rel=noopener noreferrer. The server save path only adds https:// when the supplied value lacks an HTTP(S) scheme; it does not visibly perform full URL parsing/host validation. The UI rendering gate prevents common script-scheme links from becoming clickable, but server-side URL validation should still be strengthened to one canonical URL parser/validator and reject malformed values.

### Classification semantics require owner decision

The UI offers Internal Team, Client Shared, Confidential / Restricted, and Public / Reference. The registry read endpoint returns every Repository_Links row for the project to users with the Repository module's view permission; it does not filter records by Access_Classification.

This is not automatically a confirmed access-control defect: the classification may be descriptive metadata rather than a permission policy. The product owner must decide whether it is a label only, with actual access controlled by project/module RBAC and the destination cloud provider, or an enforceable application-level classification requiring row/field visibility and/or action restrictions.

Until decided, do not present the field as a security boundary. The application cannot enforce access permissions inside Drive, SharePoint, OneDrive, Dropbox, or other linked systems merely by storing a URL and label.

### Canonical dictionary mapping

- Related_Main_WBS_ID maps to canonical Module_ID (legacy alias).
- Repository_URL is a URI/URL string, not arbitrary free text.
- Cloud_Storage_Provider is a controlled provider vocabulary; preserve Other for extensibility.
- Access_Classification is a controlled classification vocabulary, but enforcement semantics are unresolved.
- Repository records describe external locations; they do not establish that the user has access to the destination.

## 2. PMO Snapshots

PMO_Snapshots stores point-in-time aggregates: Snapshot_ID, Project_ID, Label, Captured_By, Captured_At, Total_Budget, Total_Committed, Total_Actual, Budget_Variance, Open_Escalations, Overdue_Items, High_Alerts, and Notes.

Capture requires a privileged management role and Projects edit permission, uses ScriptLock, computes current metrics, creates a unique ID, writes an audit record, and attempts compensating rollback if persistence/audit/response construction fails.

The read endpoint builds visible assigned project IDs, but its saved-row filter explicitly includes rows with blank Project_ID or PORTFOLIO without requiring ctx.isGlobalViewer. This is the existing PMS-SEC-001 finding. Such a snapshot may contain portfolio-wide financial and operational aggregates. Preserve the finding; do not duplicate it.

Additional contract notes:
- Snapshot metrics are immutable historical observations by convention; no update endpoint was found in the traced UI/API path.
- Captured_At is an ISO timestamp; its display timezone policy should be documented separately from date-only fields.
- Money fields are stored as numeric aggregates but the snapshot schema has no currency field. Portfolio or multi-project aggregation across currencies must not be interpreted as a single comparable currency unless upstream normalization is proven. This review did not establish whether all project budgets share a common currency.
- Open_Escalations, Overdue_Items, and High_Alerts are counts and should be strict non-negative integers in the canonical dictionary.

## 3. Escalations

Escalations fields: Escalation_ID, Project_ID, Source_Type, Severity, Title, Owner_Email, Status, Notes, Created_By, Created_At, Updated_At.

The read endpoint requires a privileged management role plus Projects view permission, builds visible project IDs, and returns project-scoped rows. A blank Project_ID legacy row is visible only to a global viewer. It also synthesizes suggested candidates from live alerts and schedule risk; suggested candidates are not persisted escalations.

The write endpoint requires privileged management role and Projects edit permission, prevents changing an existing record's project owner, detects duplicate ID matches and refuses ambiguous updates, creates IDs under ScriptLock, records actor/timestamps and audit events, and attempts rollback of the record and audit entry on failure.

PMS-ESC-001 remains the existing finding: Source_Type, Severity, and Status are uppercased/trimmed but not server-enforced against the UI's allowed values. The UI currently offers Source_Type MANUAL, BUDGET, SCHEDULE, RESOURCE, PROCUREMENT; Severity CRITICAL, HIGH, MEDIUM; Status OPEN, ACKNOWLEDGED, IN_ESCALATION, RESOLVED. Unknown Status values are counted as open because only RESOLVED is excluded. Enforce this as its own state machine, with transition rules and explicit legacy aliases.

## 4. Client Presentations

### Protected generation and storage

Presentation scope options require a privileged management role and Projects view permission. Deck generation requires privileged role plus Projects edit permission and rechecks permission/project assignment before persistence. The generator validates focus scope and limits selected Module IDs/custom prompt length; constructs a project-scoped fact packet; uses a deterministic local slide builder unless both Script Properties PMS_ENABLE_GEMINI_PRESENTATION_GENERATION and PMS_ALLOW_BILLABLE_GEMINI_USAGE equal the exact string true; only then attempts Gemini, requiring a Script Property API key; stores full deck JSON, including internal raw metrics/speaker notes, in Client_Presentations; generates a 32-character UUID-derived share token; and writes an audit event under ScriptLock with rollback on failure.

The two explicit Gemini gates are a positive cost-control design. Keep them unset/false under the zero-cost rule. No billable service was called or enabled in this review.

### Public bearer link

The public route accepts a 32-hex-character bearer token, requires exactly one matching row, and requires PUBLISHED status. It returns only presentation-ready slide fields; it omits rawMetrics and speaker notes. This is a positive minimization control. The token is effectively a bearer credential: anyone possessing it can access the published client-facing deck.

### New finding: PMS-SEC-002 — Client presentation bearer tokens are returned by a view-level options endpoint

- Severity: Low–Medium (least-privilege / share-link confidentiality).
- Area: Client presentation access control.
- Evidence: apiGetPresentationScopeOptions() requires a privileged management role and Projects:view, then includes shareToken and shareUrl for every non-archived deck in the project. Deck generation itself requires Projects:edit.
- Potential impact: A privileged user who can view the project but does not have presentation-publish/edit authority can retrieve bearer tokens and redistribute public deck links. This may be intended for all project managers, but it is broader than necessary if view and publish rights are meant to differ.
- Recommendation: Confirm the intended share-link management policy. Prefer returning deck metadata to view-only users and returning share tokens/URLs only to users with explicit presentation-management or project-edit permission. Consider a separate revoke/rotate action and audit it if link revocation is required.
- Verification: In TEST, compare Project view-only and edit/publish users; verify which fields each receives. Verify archived decks never expose active links, tokens are unique, and a revoked/rotated token stops resolving.
- Status: Confirmed static response-field exposure; whether this violates intended role policy requires owner decision.

### Existing dependency note

Presentation data readers use readSheetObjectsSafe_(), which depends on active spreadsheet context. This is already tracked as PMS-APP-001 and remains a runtime-reproduction task; this review does not create a duplicate finding.

## 5. Canonical data dictionary additions

| Field group | Canonical contract |
|---|---|
| Repository_ID / Snapshot_ID / Escalation_ID / Deck_ID | Opaque unique string IDs; preserve history |
| Project_ID | Project foreign key; explicit portfolio sentinel only where allowed |
| Related_Main_WBS_ID | Legacy Module foreign key |
| Repository_URL | Validated HTTP(S) URI; not arbitrary text |
| Access_Classification | Versioned enum; enforcement policy unresolved |
| Captured_At / Created_At / Updated_At | Timestamp with UTC storage and documented display timezone |
| Total_Budget / Total_Committed / Total_Actual / Budget_Variance | Decimal money; currency basis must be explicit before cross-project aggregation |
| Open_Escalations / Overdue_Items / High_Alerts | Non-negative integer counts |
| Escalation Source_Type / Severity / Status | Separate controlled vocabulary/state machine |
| Deck Share_Token | Secret bearer token; never log in plaintext or expose beyond share-management permission |
| Deck_JSON / Selected_WBS_JSON | Versioned JSON contracts with strict parse/shape validation and documented compatibility |

## 6. TEST acceptance checklist

1. Repository registry permissions: view/create/edit/delete per role and project; cross-project IDs; duplicate/blank IDs; archived project.
2. Repository Module reference: valid, mismatched, archived, omitted, and legacy aliases.
3. URL validation: HTTP, HTTPS, no scheme, malformed URL, whitespace, control characters, javascript/data/file schemes, internationalized hostnames, and very long values. Verify browser rendering only allows validated HTTP(S).
4. Classification: confirm descriptive-vs-enforced policy; test each classification for each role and project if enforced.
5. PMO snapshot visibility: global viewer, A-only manager, A+B manager; project snapshots, PORTFOLIO snapshots, blank legacy Project_ID rows.
6. Snapshot integrity: duplicate IDs, timestamp semantics, numeric money precision/currency, count integer semantics, immutable historical records, failed audit/rollback.
7. Escalation enums: valid and invalid source/severity/status; state transitions; unknown status counts; project ownership; duplicate IDs; rollback.
8. Presentation permissions: view-only vs edit/publish; share token exposure; archived deck handling; token rotation/revocation.
9. Public deck minimization: verify rawMetrics, speaker notes, internal-only fields, and project financial detail not included unless explicitly approved in client-facing slide content.
10. Gemini cost gate: default/unset flags use deterministic builder; only explicit dual opt-in permits external AI. Verify no key is required or called in default path.
11. API response: malformed Deck_JSON, duplicate tokens, duplicate Deck_IDs, archived token, invalid token shape, missing sheet, and active-spreadsheet context in TEST.
12. Confirm all UI and API aliases remain mapped during canonical naming migration.

## 7. Conclusion

Repository Links have project/Module scoping, permission checks, audited writes, and governed deletion. Their access classification is not currently an access-control mechanism. PMO snapshots retain the known portfolio visibility gap. Escalations retain the known enum validation gap. Client Presentations have good public payload minimization and a dual-gate billable AI control, but share tokens are returned to view-level management callers; owner policy should determine whether that is sufficiently restricted.

No application code, database schema, live records, Script Properties, external folders, share tokens, or deployment was changed.
