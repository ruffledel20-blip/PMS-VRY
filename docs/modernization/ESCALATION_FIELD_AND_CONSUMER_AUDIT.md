# Escalations Field and Consumer Audit

**Review date:** 2026-12-13  
**Scope:** Source-only review of the Phase 18 Escalations table and its direct reader/writer.  
**Evidence:** `Code.gs` — `PHASE18_HEADERS_`, `ensurePhase18Sheet_`, `readPhase18RowsSafe_`, `apiGetEscalationsData`, and `apiUpsertEscalationItem`.  
**Environment boundary:** No spreadsheet rows, TEST database, or production data were accessed. No runtime code or schema was changed.

## Field contract findings

| Field | Source-backed contract |
|---|---|
| Escalation_ID | Generated as `ESC-yyyyMMdd-HHmmss-random3` under ScriptLock. A new ID is checked against existing IDs before insert. An update rejects more than one row matching the requested ID. This is not proof that unrelated historical IDs are globally unique. |
| Project_ID | Payload Project_ID, else active Project_ID, else `PORTFOLIO`. Existing record ownership cannot be changed. Authorization is checked for the target Project context. |
| Source_Type | Optional, trimmed and uppercased; defaults to `MANUAL`. No closed enum is enforced. |
| Severity | Optional, trimmed and uppercased; defaults to `HIGH`. No closed enum is enforced. Reader classifies only `CRITICAL` and `HIGH` as critical/high. |
| Title | Required nonblank trimmed text. |
| Owner_Email | Optional trimmed caller value; defaults to actor email. No syntax validation or same-Project User resolution; not a Users FK. |
| Status | Optional, trimmed and uppercased; defaults to `OPEN`. No transition matrix or closed domain is enforced in this writer. Reader treats only `RESOLVED` as closed. |
| Notes | Optional trimmed free text; no length or structured-content validation established. |
| Created_By | Actor email snapshot; preserved on update. Historical attribution, not a Users FK. |
| Created_At | ISO-8601 UTC timestamp on create; retained on update unless blank, in which case current timestamp is supplied. |
| Updated_At | ISO-8601 UTC timestamp refreshed on create/update. |

## Consumer and control observations

- `readPhase18RowsSafe_` returns an empty array when the table is absent, has no data rows, or any read throws. These conditions are not distinguished at this reader boundary; reconcile this with the existing typed source-read-state/completeness contract before using it as a reporting source.
- `apiGetEscalationsData` filters nonblank Project_ID rows to the caller's visible Project set. Blank Project_ID rows are included for a trusted global viewer only.
- The reader treats every status other than `RESOLVED` as open, including unknown or blank status values. It does not validate severity/source-type domains.
- The upsert path checks duplicate matches for the requested update ID and checks generated IDs against the existing ID list, but does not run a full-table uniqueness audit on every operation.
- New and updated records are written with an audit-log before/after event; on failure, the code attempts to roll back both the escalation row and the newly created audit event.

## Audit disposition

All 11 Escalations fields are now classified in `FIELD_DICTIONARY_BASELINE.csv` as source-reviewed contracts. This is not native spreadsheet cell-type verification, stored-value verification, table-wide ID uniqueness evidence, or proof of all historical rows' conformance.

No new finding was created in this tranche. The reader's empty-on-error behavior must be reconciled with the existing PMS-REP-006 typed source-read-state contract; the existing blank-Project_ID escalation contamination finding PMS-REP-009 remains applicable.