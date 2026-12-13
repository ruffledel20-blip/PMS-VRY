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