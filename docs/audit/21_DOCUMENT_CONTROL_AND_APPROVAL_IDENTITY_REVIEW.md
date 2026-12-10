# Document Control, Approval Identity, and Workflow Contract Review

**Status:** Static source review; TEST/runtime verification pending  
**Source reviewed:** `audit/repository-review`  
**Scope:** Document Register lifecycle, approval record identity, document evidence references, and Unified Action source resolution.

## 1. Document Register identity and revision lineage

The manifest declares `Document_Register` with `Document_Record_ID` as its row identity, `Project_ID` as owner, `Document_Number` as the human-facing document identifier, `Revision` as a sequential revision number, and `Supersedes_Document_Record_ID` as the prior-revision relationship. `Drive_File_ID` identifies the associated Drive file and is not interchangeable with the document-record ID.

The server creates revisions through `apiCreateDocumentRevision()`:
- Requires Document Control create permission, project assignment, and an active project.
- Groups revisions by Project_ID + Document_Number.
- Requires the latest revision to be Approved before another revision can be created.
- Requires the next sequential integer revision.
- Sets the new record to Draft and points `Supersedes_Document_Record_ID` to the latest approved record.
- Writes through the audited save helper under a ScriptLock.

**Canonical mapping:** `Document_Record_ID` remains the record identity; `Document_Number` remains a business/document code; `Revision` remains a sequential integer; `Supersedes_Document_Record_ID` is a self-referencing foreign key. Do not merge these into one generic `Document_ID`.

## 2. Document lifecycle and evidence rules

Observed document transitions are:
- Draft → UnderReview through `apiSubmitDocumentRevisionForReview()`.
- UnderReview → Rejected through `apiRejectDocumentRevision()`.
- UnderReview → Approved through `apiApproveDocumentRevision()`.

Submission issues or confirms a transmittal number and records issuer/time. A duplicate transmittal number is rejected within the project. Receipt acknowledgement is recorded separately and is immutable after first acknowledgement; only the authenticated recipient may acknowledge it, and that recipient must be a project user.

Approval and rejection require Document Control approve permission and project assignment. Both record reviewer identity/time. The approved revision is treated as immutable by the document lifecycle and is referenced by governed evidence workflows.

`assertGovernanceDocumentEvidence_()` accepts arrays of `Document_Record_ID` values, rejects non-arrays, blank/duplicate IDs, missing or duplicate document rows, wrong-project ownership, and documents whose Status is not exactly `Approved`. Some governed workflows additionally require at least one document.

**Migration requirement:** preserve JSON document-ID arrays as typed foreign-key collections. Validate every referenced ID against exactly one record, project ownership, and Approved status. Preserve Drive file IDs separately from Document Record IDs. Do not convert JSON arrays to comma-separated text.

## 3. Two different approval concepts must remain distinct

The repository has two separate approval data models:

| Model | Table | Primary ID | Parent/owner | Purpose |
|---|---|---|---|---|
| Change workflow approval stage | `Change_Approvals` | `Change_Approval_ID` | `Change_Request_ID` + `Project_ID` | Ordered approval stages for a Change Request |
| Project Controls approval register | `Approvals` | `Approval_ID` | `Project_ID`, optional `Related_Main_WBS_ID` | General project approval register item |

The change workflow enforces unique stage keys/order, named project-user approvers, role matching, decision identity, ordered completion, and status values Pending/Approved/Rejected/Skipped. The Change Request itself has a separate lifecycle (Draft, Submitted, InReview, Approved, Rejected, Withdrawn).

The general Approvals register is configured as a Project Controls registry with its own `Approval_ID`, fields such as `Approval_Category`, `Approval_Description`, `Approving_Person_Or_Authority`, dates, and `Approval_Status`. It is not the same table or state machine as Change_Approvals.

**PMS-REL-003 — Unified Action source key “Approvals” resolves to Change_Approvals, not the general Approvals register.** The source resolver maps `Source_Module: "Approvals"` to `Change_Approvals / Change_Approval_ID`. The separately configured general register is `Approvals / Approval_ID`. This may be intentional, but the shared label is ambiguous and the resolver does not currently expose the general register as a separate source domain. UI labels, canonical source keys, API contracts, and migration mappings must make the distinction explicit. Do not change the existing key's meaning without a compatibility plan.

Suggested future stable source keys (subject to approval): `CHANGE_APPROVAL_STAGE` for Change_Approvals and `PROJECT_APPROVAL_RECORD` for Approvals. Retain `Approvals` as a legacy alias for the existing Change_Approvals mapping until all callers and stored Unified_Actions are migrated and verified.

## 4. Unified Actions and polymorphic source integrity

`Unified_Actions` stores `Source_Module` and `Source_Record_ID` as a paired polymorphic reference. The server requires exactly one match across the tables configured for that source key, verifies same-project ownership, rejects archived records, and applies an active-execution check to Activity sources.

The source catalogue is a controlled vocabulary, not a free-form module name. A migration must preserve the pair and must validate the pair against the exact source table and primary-ID column. A source key must not be renamed independently of its resolver, UI options, historical rows, and reporting filters.

## 5. Data dictionary implications

The canonical dictionary should separately define:
- `Document_Record_ID`: opaque string primary key.
- `Document_Number`: project-scoped business identifier; uniqueness and normalization policy to be formally specified.
- `Revision`: positive sequential integer within Project_ID + Document_Number.
- `Supersedes_Document_Record_ID`: nullable self-reference to a prior approved revision.
- `Drive_File_ID`: external Google Drive file identifier; distinct from all application IDs.
- `Status`: Document Register-specific enum with transition rules.
- `Transmittal_Issued_At`, `Transmittal_Received_At`, `Submitted_At`, `Reviewed_At`, `Approved_At`: timestamps, not date-only values.
- `Expiry_Date`: date-only YYYY-MM-DD.
- `Evidence_Document_IDs_JSON` and `Supporting_Document_IDs_JSON`: JSON arrays of Document_Record_ID foreign keys.
- `Change_Approval_ID` and `Approval_ID`: separate ID namespaces with different owning records and semantics.

## 6. Verification required in TEST

1. Create revisions 1, 2, and 3 for the same project/document number; ensure the next revision cannot be created until the latest is Approved.
2. Reject an invalid, duplicate, non-sequential, or cross-project revision link.
3. Confirm only Draft can be submitted and only UnderReview can be approved/rejected.
4. Confirm transmittal duplicate, wrong recipient, non-project recipient, and repeated acknowledgement are rejected.
5. Confirm evidence references reject blank, duplicate, missing, duplicate-row, wrong-project, and non-Approved document IDs.
6. Confirm all JSON evidence arrays round-trip through export/import without changing IDs or order.
7. Create a Change_Approvals stage and a general Approvals register record with distinct IDs; verify Unified Action source labels and resolution cannot confuse the two.
8. Verify legacy Unified_Actions rows using `Source_Module = "Approvals"` continue to resolve to Change_Approvals during any future migration.

No application source, spreadsheet records, production configuration, or deployment was changed during this review.
