# Quality Evidence JSON Field and Consumer Audit

**Review date:** 2026-12-13  
**Scope:** Evidence JSON contracts for Quality_Inspections, Quality_NCR, Quality_Actions and Quality_Acceptance.  
**Evidence:** `Governance.gs` — `assertGovernanceDocumentEvidence_`, `apiSaveQualityInspection`, `apiRecordQualityInspectionResult`, `apiCreateQualityNcr`, `apiTransitionQualityNcr`, `apiCreateQualityAction`, `apiVerifyQualityAction`, `apiRecordQualityAcceptance`, `apiGetGovernanceData`; `Code.gs` — `assertDocumentRecordDeleteSafe_` and controlled deletion safeguards; schema headers in `DatabaseSchemaManifest.gs`.  
**Environment boundary:** No spreadsheet rows, TEST database or production data were accessed. No runtime code or schema was changed.

## Source-backed field contracts

| Table.Field | Create / update contract | Evidence requirements |
|---|---|---|
| Quality_Inspections.Evidence_Document_IDs_JSON | Create accepts an optional array and stores JSON serialization; result recording replaces it with the validated result evidence array. | Optional at request; required on result. |
| Quality_NCR.Closure_Evidence_JSON | Initialized to literal `[]`; written only when transitioning to Closed. | Required on closure; closure also requires `verificationPassed === true`. |
| Quality_Actions.Evidence_Document_IDs_JSON | Initialized to literal `[]`; written when transitioning to Verified. | Required on verification; verification also requires `verificationPassed === true`. |
| Quality_Acceptance.Evidence_Document_IDs_JSON | Required and serialized on acceptance creation; acceptance is an immutable progress-evidence record. | Required on creation. |

The shared `assertGovernanceDocumentEvidence_` validator requires an array, converts every member to nonblank trimmed text, rejects duplicate IDs, and requires every ID to resolve to exactly one Document_Register row. Each referenced document must belong to the same Project and have Status exactly `Approved`. It returns the validated ID array; callers serialize it with JSON.stringify.

## Consumer, lifecycle and deletion controls

- `apiGetGovernanceData` returns Project-filtered inspection, NCR, quality-action and acceptance rows under Quality_Management view permission. It checks unique/nonblank record IDs in the visible Project slice, but does not parse or validate each historical evidence JSON member during this read.
- The document deletion guard recursively scans all four evidence JSON fields before allowing a referenced Document_Record_ID to be deleted. Quality Acceptance records cannot be permanently deleted. Accepted inspection records have additional immutability protection.
- Quality NCR closure and Quality Action verification are gated by their respective workflow state, approved evidence and a positive verification result. Inspection result recording accepts only Pass, Fail or Conditional and requires approved evidence.
- Quality Acceptance is required evidence for the accepted-quantity progress method; it is created with accepted quantity, execution-node identity, actor and timestamp, then immediately triggers project progress recalculation. If recalculation fails, the mutation path attempts a controlled rollback.
- These writer controls do not prove that existing historical JSON strings are parseable, unique, correctly scoped, still approved, or free of references to deleted/archived documents. Historical rows were not inspected.

## Audit disposition

Four previously UNCLASSIFIED field rows are now source-reviewed in `FIELD_DICTIONARY_BASELINE.csv`. The classification records API/domain contracts, not native spreadsheet cell types or stored-value conformance. No new finding was created; the source evidence refines the existing evidence and document-reference integrity dependencies.

No live data, TEST or production resources were accessed. No runtime code, schema or database binding was changed.

## Quality lifecycle, identity and timestamp continuation — 2026-12-13

**Source scope:** `Governance.gs` quality inspection, NCR, corrective/preventive action and acceptance writers/transitions; `DatabaseSchemaManifest.gs` table headers; `Code.gs` deletion safeguards and shared record-ID generation. This is source/API-contract review only.

### Additional source-backed contracts

- **Quality Inspections:** `Inspection_ID` is the record key used by create/result/read paths. Creation stamps `Requested_By` from the authenticated actor and `Requested_At` from `getNowTimestamp_()`. `ITP_Reference` and `Checklist_Revision` are optional trimmed text labels; no catalog or revision lookup was found. `Inspection_Date` is optional at request creation but must be a real `YYYY-MM-DD` date when recording a result. `Result` is blank on request and accepts only `Pass`, `Fail` or `Conditional` on result recording; the record then becomes `Completed`. Result recording is permitted only from `Requested` or `Scheduled`. No schedule-transition writer was found in the reviewed Governance.gs quality paths, so the origin and completeness of historical `Scheduled` states remain unverified.
- **Quality NCR:** `NCR_ID` is used as the record key. Creation initializes `Status=Open`, `Containment_Status=Required`, blank `Root_Cause`, `Disposition`, `Verified_By` and `Verified_At`, and stamps `Raised_By`/`Raised_At`. The status path is `Open → Containment → CorrectiveAction → Verification`, with Verification able to return to CorrectiveAction or proceed to Closed. Closing requires `verificationPassed === true` and at least one valid approved same-Project evidence document; it stamps `Verified_By` and `Verified_At`. The reviewed transition writer updates `Updated_At`, but does not update `Containment_Status`, `Root_Cause` or `Disposition`; their full writer contracts remain unestablished and those fields stay unclassified.
- **Quality Actions:** `Quality_Action_ID` is generated with the `QACT` prefix. Creation requires one same-Project NCR, an active same-Project owner, a valid due date, action type, description and verification method; it initializes `Status=Open`, blank verification actor/time and empty evidence JSON. Lifecycle is `Open → InProgress → ReadyForVerification`; ReadyForVerification may return to InProgress. Verification requires ReadyForVerification, a positive result and approved same-Project evidence, then stamps `Verified_By`/`Verified_At` and sets `Status=Verified`. The ordinary transition writer changes status only and does not set a general Updated_At field (none is present in the manifest headers).
- **Quality Acceptance:** `Acceptance_ID` is generated with the `QACC` prefix. The writer records `Status=Accepted`, authenticated `Accepted_By`, `Accepted_At`, a positive finite accepted quantity, one selected execution node and required approved same-Project evidence. The record is immutable progress evidence, triggers progress recalculation and has controlled compensation if recalculation fails. Permanent deletion is blocked. Legacy execution-node field/type semantics and the direct-parent hierarchy issue remain governed by existing PMS-HIE-003/PMS-HIE-007 and are not re-opened here.

### Dictionary disposition

Ten additional fields were classified from table-specific writer evidence in `FIELD_DICTIONARY_BASELINE.csv`: inspection ITP reference, checklist revision, request timestamp, inspection date and result; NCR raised and verified timestamps; Quality Action ID and verification timestamp; and Quality Acceptance ID. The dictionary remains 771 rows; unclassified fields reduce from 24 to 14. The classifications describe API/domain semantics, not native spreadsheet cell types, historical stored-value conformance or table-wide uniqueness proof.

### Existing findings and exclusions

No duplicate finding was created. Existing PMS-GOV-001, PMS-GOV-002, PMS-GOV-003, PMS-HIE-003, PMS-HIE-007, PMS-SCH-011 and PMS-SCH-024 remain the applicable controls for ancestry consistency, typed hierarchy, cross-ledger relationships and acceptance node mapping. No new status or workflow enum was inferred from historical data. No live spreadsheet rows, TEST or production data were accessed; no runtime code, schema, database binding or application data was changed.
