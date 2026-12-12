# 130 — WP-01 Project Controls and Module-Level Registry Field Contract Pass 1

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Source:** Current 47-table / 771-header runtime manifest and static writer review  
**Related documents:** 108, 110, 114–120, 129  
**Status:** Module-level dependent-field draft; not approved for schema generation or migration  
**Safety:** Static source review only. No spreadsheet rows, Apps Script runtime, TEST or Production environment accessed.

## 1. Purpose and boundary

Document 115 established that several operational registries refer to a Module, not to a generic execution node. This pass classifies every current field in ten such tables so that the five-level hierarchy migration does not accidentally reinterpret Module references as Activity/Task/Sub Task references.

The canonical rule remains:
- `Main_WBS_ID` becomes `Module_ID` in the canonical target.
- `Related_Main_WBS_ID` becomes `Related_Module_ID`.
- These fields must resolve to exactly one Module in the same Project.
- Archived Modules are rejected for new operational links; historical records retain their original reference and snapshot.
- No execution-node type is inferred from descriptive text.

## 2. Milestones — 11 fields

| Current field | Target type and contract |
|---|---|
| Milestone_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Main_WBS_ID | Optional/conditional Module FK; target `Module_ID`; same Project, active Module for new links. |
| Milestone_Name | Required bounded text. |
| Responsible_Person | Descriptive text; not an account identity or permission grant. |
| Milestone_Status | Controlled milestone workflow/status catalogue, separate from execution Status. |
| Baseline_Date | Date-only; immutable after approved baseline except governed change. |
| Forecast_Date | Date-only; governed forecast update. |
| Actual_Date | Date-only; set by authorized milestone completion workflow. |
| Description / Remarks | Optional bounded text. |

Milestones remain Module-level unless a distinct typed execution-node milestone requirement is approved.

## 3. Deliverables — 13 fields

| Current field | Target type and contract |
|---|---|
| Deliverable_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Main_WBS_ID | Module FK; canonical `Module_ID`, same Project. |
| Deliverable_Description | Required bounded text. |
| Responsible_Person | Descriptive text; not authorization identity. |
| Revision_Number | Positive integer or controlled revision string; exact current convention must be inventoried before migration. |
| Internal_Submission_Date / Client_Submission_Date / Actual_Submission_Date | Date-only; preserve distinct submission events. |
| Approval_Status | Controlled approval workflow state; only approved deliverables may be used where acceptance/EVM policy requires. |
| General_Status | Separate controlled operational status; do not conflate with Approval_Status. |
| Priority | Controlled priority key; preserve historical values for mapping. |
| Remarks | Optional bounded text. |

A deliverable is not automatically a Quality Acceptance record. If accepted quantity contributes to progress/EVM, use the typed Quality_Acceptance contract and preserve the explicit link.

## 4. Permits — 16 fields

| Current field | Target type and contract |
|---|---|
| Permit_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Related_Main_WBS_ID | Optional Module FK; canonical `Related_Module_ID`; same Project. |
| Permit_Name | Required bounded text. |
| Permit_Category | Controlled category catalogue; preserve unknown historical values for reconciliation. |
| Government_Agency | Descriptive organization text or controlled agency reference if separately approved. |
| Responsible_Person | Descriptive text, not a permission grant. |
| Permit_Status | Controlled permit lifecycle state; not execution Status. |
| Submission_Date / Expected_Approval_Date / Actual_Approval_Date / Validity_Start_Date / Expiration_Date | Strict date-only; enforce chronology and validity period rules. |
| Required_Documents / Pending_Requirements | Structured text/list contract; if document IDs are stored, use typed same-Project Document_Record_ID references, not names alone. |
| Remarks | Optional bounded text. |

Permit references remain Module-level. Permit validity is a separate operational control; a linked Module does not make the permit a schedule execution node.

## 5. Risks — 20 fields

| Current field | Target type and contract |
|---|---|
| Risk_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Related_Main_WBS_ID | Optional Module FK; canonical `Related_Module_ID`, same Project. |
| Risk_Description / Risk_Cause / Potential_Impact | Required/optional bounded text according to risk workflow; preserve narrative. |
| Probability / Impact_Level | Controlled integer scale 1–5; reject unknown values instead of defaulting to 3. |
| Risk_Rating | Server-derived score and band from Probability × Impact; client cannot set authoritative value. |
| Risk_Owner | Descriptive text unless converted through a separately approved User_ID assignment workflow. |
| Target_Resolution_Date | Strict date-only. |
| Current_Status | Controlled risk lifecycle state; separate from execution Status. |
| Mitigation_Plan / Contingency_Plan / Remarks | Bounded text; preserve revision/audit history. |
| Record_Revision | Positive integer optimistic-concurrency revision. |
| Change_Set_ID / Change_Request_ID | Nullable typed provenance references; only governed Change Set/Change Request application may set. |
| Updated_By / Updated_At | Stable actor User_ID plus email snapshot; server timestamp. |

**Source observation:** Risk score is recomputed by `computeRiskRatingLabel_()`, but its current mapper falls back to score level 3 for unrecognized inputs. The target validator must reject invalid Probability/Impact rather than silently substitute Medium. Existing Risk-to-Unified-Action references and deletion guards must be preserved.

## 6. Issues — 14 fields

| Current field | Target type and contract |
|---|---|
| Issue_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Related_Main_WBS_ID | Optional Module FK; canonical `Related_Module_ID`, same Project. |
| Issue_Subject | Required bounded text. |
| Issue_Description | Required bounded text. |
| Impact | Controlled impact scale or bounded narrative; current allowed values must be inventoried before selecting the canonical enum. |
| Responsible_Person | Descriptive text unless an explicit User_ID assignment workflow is approved. |
| Priority | Controlled priority key. |
| Due_Date / Resolution_Date | Strict date-only; resolution cannot precede issue date if issue date is added to the target contract. |
| Issue_Status | Controlled issue lifecycle state. |
| Course_Of_Action / Corrective_Action / Remarks | Bounded text with audit attribution. |

Issues remain Project/Module operational records. If an Issue needs to target an Activity/Task/Sub Task, add a typed execution-node reference in a separate versioned design; do not overload Related_Module_ID.

## 7. Repository_Links — 10 fields

| Current field | Target type and contract |
|---|---|
| Repository_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Related_Main_WBS_ID | Optional Module FK; canonical `Related_Module_ID`, same Project. |
| Repository_Name | Required bounded text. |
| Cloud_Storage_Provider | Controlled provider key or descriptive value; catalogue required before enforcement. |
| Access_Classification | Controlled security classification; must drive access checks and export/public disclosure rules. |
| Repository_URL | Validated HTTPS URL; URL validation does not replace repository permission checks. |
| Responsible_Person | Descriptive text, not account authorization. |
| Description / Remarks | Optional bounded text. |

The Module association is descriptive scope. Repository access classification and file permissions remain separate controls.

## 8. Team_Workload — 19 fields

| Current field | Target type and contract |
|---|---|
| Assignment_ID | Current primary ID; canonical target should be `Workload_Assignment_ID` to distinguish it from Project_Assignments.Assignment_ID and Assignment_Permissions business keys. Preserve legacy ID unchanged through migration. |
| Employee_ID | Workforce/personnel identity; do not assume it equals Users.User_ID. Any crosswalk must be explicit and unique. |
| Employee_Name / Position / Department_Or_Team | Historical/display snapshots; not authorization identity. |
| Main_Scope_Of_Responsibility / Supporting_Scope | Descriptive text; not execution-node references. |
| Assigned_Project_ID | Required Project FK; canonical `Project_ID`. |
| Main_WBS_ID | Optional Module FK; canonical `Module_ID`, same Project and active Module for new assignments. |
| Assignment_Start_Date / Assignment_End_Date | Strict date-only; start must be on/before end when both supplied. |
| Workload_Allocation_Pct | Decimal percentage with explicit range and allocation policy; zero is distinct from blank. |
| Assignment_Status | Controlled workload assignment state; separate from Project Assignment active status. |
| Project_Manager_Remarks | Optional bounded text. |
| Record_Revision | Positive integer for optimistic concurrency. |
| Change_Set_ID / Change_Request_ID | Nullable governed provenance references. |
| Updated_By / Updated_At | Stable actor User_ID plus email snapshot; server timestamp. |

**Source observation:** `apiSaveTeamWorkloadAssignment` validates Employee_Name, nonnegative allocation, Project ownership of Module and rejects archived Modules. It does not establish that Employee_ID maps to a User_ID; do not invent that mapping. Range, date chronology and allocation policy remain part of the full field contract.

## 9. Approvals — 14 fields

| Current field | Target type and contract |
|---|---|
| Approval_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Related_Main_WBS_ID | Optional Module FK; canonical `Related_Module_ID`, same Project. |
| Approval_Category | Controlled approval category. |
| Approval_Description | Required bounded text. |
| Requesting_Person | Stable User_ID plus email snapshot only if the requester is an application account; otherwise preserve descriptive identity. |
| Approving_Person_Or_Authority | Descriptive authority label or stable User_ID if a specific account is assigned; do not infer from role/title. |
| Submission_Date / Required_Approval_Date / Actual_Approval_Date | Date-only; preserve distinct lifecycle events. |
| Approval_Status | Controlled workflow state. |
| Priority | Controlled priority key. |
| Pending_Requirements / Remarks | Bounded text or versioned structured requirements; if evidence IDs are present, use typed Document_Record_ID references. |

This generic Approvals registry is distinct from Change_Approvals. Do not merge their lifecycle or identity contracts.

## 10. Procurement_Logistics — 12 fields

| Current field | Target type and contract |
|---|---|
| Procurement_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Main_WBS_ID | Optional Module FK; canonical `Module_ID`, same Project. |
| PO_Or_Reference | External procurement reference; bounded text and uniqueness policy to be defined. |
| Item_Description | Required bounded text. |
| Vendor_Or_Carrier | Descriptive supplier/carrier identity; controlled Vendor_ID only if a vendor master is approved. |
| Quantity | Nonnegative decimal with explicit UOM; blank means unknown, zero is explicit. |
| Unit_Cost / Total_Cost | Nonnegative money decimals with currency precision. If currency is inherited from Project, persist the currency code used at transaction creation so later Project currency changes do not reinterpret historical costs. |
| Expected_Delivery_Date | Strict date-only. |
| Delivery_Status | Controlled procurement/delivery state. |
| Remarks | Optional bounded text. |

**Source observation:** `apiSaveProcurementItem` validates nonnegative Quantity, Unit_Cost and Total_Cost; derives Total_Cost from Quantity × Unit_Cost when omitted; and validates Module references. The current table has no Currency_Code or Unit_Of_Measure field. Add explicit UOM and currency snapshot fields in the canonical target rather than assuming a quantity unit or retroactively applying a changed Project currency.

## 11. Financial_Monitoring — 15 fields

| Current field | Target type and contract |
|---|---|
| Financial_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Main_WBS_ID | Optional Module FK; canonical `Module_ID`, same Project. |
| Cost_Category | Required controlled cost category. |
| Line_Item_Description | Bounded descriptive text. |
| Budget_Amount / Committed_Amount / Actual_Spend | Nonnegative money decimals with explicit currency precision; blank means unknown, zero explicit. |
| Financial_Status | Controlled financial monitoring state. |
| Remarks | Optional bounded text. |
| Record_Revision | Positive integer optimistic-concurrency revision. |
| Change_Set_ID / Change_Request_ID | Nullable governed provenance references. |
| Updated_By / Updated_At | Stable actor User_ID plus email snapshot; server timestamp. |

**Source observation:** `apiSaveFinancialItem` validates nonnegative amounts, validates Module references and prevents changing Cost_Category while non-rejected EVM Actual Cost rows reference the Financial_ID. The table currently has no Currency_Code. Add currency snapshot semantics to the canonical target; do not assume historical values remain in the current Project currency.

## 12. Cross-module safeguards and migration implications

1. Every Module FK is resolved by the shared strict resolver or a dedicated Module FK helper that applies the same unique-ID, same-Project and active-state rules.
2. Existing cross-project reference checks remain in place. No record may be silently reassigned to another Project during hierarchy migration.
3. Module-level references are preserved as Module references. Only a separately designed typed execution-node reference can link a record to Activity/Task/Sub Task.
4. Risk/Issue/Change Request/Change Approval/Document/Quality/Meeting/Weekly Report source references in Unified_Actions retain their exact source module and record identity. The initial WBS_Schedule Unified_Action source remains Activity-only; no Task/Sub Task scope expansion is implied.
5. Change_Set_ID and Change_Request_ID are provenance references, not user-editable metadata. Preserve all existing journals and audit history.
6. Add explicit Currency_Code and Unit_Of_Measure semantics for procurement/financial amounts before migration. Historical blanks/ambiguous units must be reported and quarantined or reconciled; do not guess.
7. No target field is considered ready until its requiredness, nullability, default, allowed values, mutability, uniqueness, FK, precision, sensitivity, retention and export visibility are recorded.

## 13. Findings and status

This pass does not create a duplicate finding. It refines the full field-contract backlog and confirms existing issues:
- H-DEC-08: descriptive person fields remain distinct from account assignment.
- PMS-EVM-001/002: strict numeric, currency and financial validation remain open.
- PMS-NAME-001/002: table-aware legacy field names and identifier collisions require canonical mapping.
- WBS-R-010: module/action permission source remains unresolved in application code.
- WBS-R-026: all execution-node consumers still require one strict parent resolver.

The `Progress_Method` type correction is recorded in Document 129.

## 14. Readiness and safety

The ten Module-level registry tables are now classified at field level for their principal Project/Module scope, dates, numeric values, status, identity and provenance fields. This is not completion of the entire 771-field dictionary: the remaining Users/Auth/Assignments/Settings, all other module tables, and field-level sensitivity/retention/export contracts remain outstanding.

WP-01 remains OPEN. No source edit, schema generation, spreadsheet read/write, Apps Script execution, migration, deployment, merge or Production action was performed or authorized.