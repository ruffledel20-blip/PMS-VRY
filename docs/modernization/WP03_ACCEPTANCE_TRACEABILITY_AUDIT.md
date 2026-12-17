# WP-03 Field and Relationship Acceptance Traceability Audit

**Branch:** `modernization/control-baseline`  
**Date:** 2026-12-14  
**Scope:** Static documentation reconciliation only.

## Source inventory

- Field dictionary: 771 rows across 47 canonical table keys.
- Relationship register: 122 rows.
- Acceptance register: 66 unique scenario IDs; every scenario remains `NOT_STARTED`.
- The acceptance register was repaired for CSV structure only: the malformed `TST-SEC-001` row was given its missing field terminator/status, `TST-REF-009` was correctly quoted as six columns, and a trailing stray quote was removed. Scenario wording and expected behavior were preserved. All 66 scenarios now parse as six columns.
- The relationship register was repaired for CSV structure only: three rows with 9/13 columns were normalized to the declared eight-column schema by consolidating comma-separated prose into the existing evidence fields. The 122 relationship entries and their substantive text were retained.

## Literal candidate-matching results

The new `WP03_ACCEPTANCE_TRACEABILITY.csv` contains one row for every field and every relationship (893 rows). Matching is deliberately conservative and is a candidate index, not proof that a scenario fully tests a field or relationship.

### Field dictionary

| Classification | Rows | Meaning |
|---|---:|---|
| Direct candidate | 25 | Acceptance text contains both the dictionary table key/sheet name and the exact field name |
| Ambiguous candidate | 189 | Exact field name appears, but the table context is not explicit |
| Not explicitly mapped | 557 | No exact field-name match appears in acceptance text |

### Relationships

| Classification | Rows | Meaning |
|---|---:|---|
| Direct candidate | 2 | Acceptance text contains source table, source field and target table/key |
| Review ambiguous | 40 | Only part of the relationship identity appears in acceptance text |
| Not explicitly mapped | 80 | No literal source-field match appears |

Manual review removed one false positive: `Projects.Client` was initially matched because the words `Projects` and `Client` occur in Client Presentation permission scenarios; those scenarios do not test the Project Client field. It is now classified as not explicitly mapped. These matches do not infer that an unmentioned field is untested. Broad scenario text may cover several fields; however, the current acceptance register does not explicitly bind every field and relationship to its intended evidence. A reviewer must confirm each candidate and add or refine scenarios where needed. Do not automatically assign generic names such as `Status`, `Project_ID`, or `Created_At` to a table without explicit context.

## Metadata status preservation

The 771-field dictionary remains at 616 `VERIFIED_SOURCE_REVIEW`, 150 `PARTIAL_EVIDENCE`, and 5 `UNCLASSIFIED`. The five unclassified fields remain unchanged. This audit does not promote metadata status based on acceptance text.

## Required closure

1. Review all direct and ambiguous candidate links against the actual expected result and evidence required.
2. Assign explicit acceptance IDs to every field/relationship that requires validation, or document why a field is not independently testable.
3. Add scenarios for material uncovered contracts; retain existing IDs and history.
4. Keep every scenario `NOT_STARTED` until its required offline/TEST evidence is actually produced and reviewed.
5. Reconcile the final crosswalk against the 66 scenarios, 771 dictionary rows and 122 relationship rows before Gate 1 closure.

No application source, schema, dictionary classification, permission grant, live spreadsheet row, TEST resource or Production resource was changed or accessed. No test was executed.


## Direct-candidate spot review — 2026-12-14

The initial direct-candidate set was manually checked against scenario context. The `Projects.Client` match was a substring/context false positive (the scenarios refer to Client Presentation, not the Projects.Client field) and was removed. The remaining 25 direct field candidates and two direct relationship candidates explicitly identify the relevant table/resource and field/key in their scenario text, but still require test-owner confirmation that the expected result and evidence exercise the full field contract.


## Direct-candidate semantic review — 2026-12-14 (first adjudication pass)

The 27 direct-candidate rows comprise **25 field candidates and 2 relationship candidates**, grouped under seven existing scenarios:

- **TST-REF-007:** canonical actor identity, API_Request_Ledger scope-key components, and Audit_Logs Record_ID interpretation with Module_Name/Action. This does not establish coverage for every Project_ID or User_ID field in the dictionary.
- **TST-SEC-010:** Role_Permissions Permission_ID, Role_Name and Module_Name; the scenario covers malformed/duplicate identity, role/resource registry and fail-closed preflight behavior.
- **TST-REP-009:** Audit_Logs Timestamp, User_Email, Action, Module_Name, Record_ID and Reason_For_Change. Its template scope has been corrected to active index.html only; Presentation.html is removed.
- **TST-REP-007:** Project_ID membership for the Project/Financial_Monitoring/Team_Workload/Milestones/Deliverables/Permits/Escalations contributor set. This is portfolio metric population coverage, not proof of each table's writer-side FK or same-Project validation.
- **TST-WKR-001:** Team_Workload Employee_ID and Employee_Name identity/display semantics.
- **TST-API-005:** Team_Workload Assignment_Status within the workflow-specific status-enum contract.
- **TST-REP-008:** Escalations Escalation_ID and Project_ID scope/completeness.

The two direct relationship candidates are Role_Permissions.Role_Name to the required system-role set (well aligned with TST-SEC-010), and API_Request_Ledger.Project_ID to Projects.Project_ID (only partially covered by TST-REF-007's scope-key recomputation; exact-one Project resolution/ownership evidence must be checked separately, with global-mutation optionality preserved).

These are semantic candidate adjudications, not completed acceptance evidence. All 66 scenarios remain NOT_STARTED. No test was run.

## Ambiguous-candidate review — initial false-positive patterns

The 189 field-name-only candidates are not safe to bulk-assign. Initial review identifies broad-token collisions: TST-REP-002's generic Status/Description/Remarks terms, TST-REF-012's Project_ID occurrences outside the EVM source-array domains, TST-REF-007's Project_ID occurrences outside its API ledger scope, TST-REP-007/008's Project_ID occurrences outside the PMO source domains, and TST-API-005's generic Status occurrences outside Procurement, Financial_Monitoring and Team_Workload. Each row must be adjudicated against the scenario's named source tables, writer/validator/reader contract and required evidence; otherwise mark it not covered by that scenario.

The 40 relationship candidates also remain unadjudicated. The 557 fields and 80 relationships without literal matches are not automatically N/A; each requires a suitable scenario or a documented reason why independent acceptance is not applicable.

## Cross-work-package traceability

The current cross-work-package register contains 53 unique XWP IDs. Only XWP-051 and XWP-052 currently name acceptance scenario IDs explicitly; the other groups require a reviewed scenario mapping or documented N/A. XWP-050 has been corrected to active index.html only and reuses PMS-REP-010; no duplicate finding is created.

**Current source census:** 102 unique findings, 112 unique dependencies, 53 unique XWP groups, 122 relationships, 66 acceptance scenarios and 771 dictionary fields. Five dictionary fields remain UNCLASSIFIED. Gate 1 remains OPEN.


## Ambiguous field semantic adjudication — tranche 2 — 2026-12-14

This pass examined the six priority scenarios against the actual dictionary fields, expected results and evidence requirements. The 189 field-name-only rows remain the raw candidate pool; the dispositions below are semantic review findings, not test execution or proof of acceptance. The generated crosswalk was not destructively rewritten in this pass.

### TST-REP-002 — milestone, deliverable and permit projection parity

**Relevant fields explicitly named in the evidence contract:**
- `Milestones.Milestone_Status`, `Milestones.Forecast_Date`
- `Deliverables.Deliverable_Description`, `Deliverables.Client_Submission_Date`, `Deliverables.General_Status`
- `Permits.Permit_Status`, `Permits.Expected_Approval_Date`, `Permits.Expiration_Date`

**Coverage gap despite the expected-result wording:** the expected result also promises title and owner projections, but the evidence list does not explicitly exercise `Milestones.Milestone_Name`, `Permits.Permit_Name`, or `Responsible_Person` for the three registries. The deliverable description is covered as its descriptive/title field. `Milestones.Description`, permit `Submission_Date`, and generic Description/Status/Responsible_Person matches in unrelated tables are not supported by the scenario evidence. Extend the fixture/evidence list before claiming title/owner parity is accepted.

### TST-REF-012 — EVM snapshot source-array provenance

The scenario's actual contract is much broader than generic Project_ID matches. Its field-level scope must include:
- Snapshot arrays: `EVM_Period_Snapshots.Earned_Value_Evidence_IDs_JSON` and `Actual_Cost_Record_IDs_JSON`.
- Source identity: `EVM_Earned_Value_Evidence.EV_Evidence_ID` and `EVM_Actual_Costs.Actual_Cost_ID`.
- Both source tables' `Project_ID`, `Cost_Baseline_ID`, `Baseline_Revision`, `Control_Period` and `Approval_Status`.
- Baseline context: `EVM_Cost_Baselines.Cost_Baseline_ID`, `Project_ID`, `Baseline_Revision` and its approval `Status`.
- Snapshot context: `EVM_Period_Snapshots.Project_ID`, `Cost_Baseline_ID`, `Baseline_Revision` and `Control_Period`.

The snapshot-array fields, source primary keys and source `Approval_Status` fields are currently not explicitly mapped to TST-REF-012 in the crosswalk. These are substantive traceability gaps because the scenario validates array members against the source records and their approval/scope context. The generic Project_ID candidates outside the EVM source/context tables are false positives for this scenario. Document_Register.Revision and unrelated baseline/Project fields are also outside this scenario's stated contract.

### TST-REF-007 — canonical actor identity and legacy Actor_ID reconciliation

The ambiguous candidates that align with the scenario's actor-identity contract are `Auth_Credentials.User_ID`, `Auth_Sessions.User_ID`, `Project_Assignments.User_ID` (including its documented legacy fallback), and `Change_Set_Journal.Actor_ID` (email actor snapshot). `PMO_Snapshots.Snapshot_ID` is relevant to the explicit after-image correlation requirement. The API_Request_Ledger scope-key fields and Audit_Logs contextual Record_ID/Module_Name/Action remain in the direct-candidate review.

The numerous Project_ID matches from unrelated tables are not actor-identity evidence and must not be assigned to TST-REF-007. Only the API_Request_Ledger.Project_ID component belongs to this scenario's scope-key recomputation.

### TST-REP-007 — PMO contributor population consistency

The scenario's source Project population is restricted by its evidence contract to `Financial_Monitoring.Project_ID`, `Team_Workload.Assigned_Project_ID`, `Milestones.Project_ID`, `Deliverables.Project_ID`, `Permits.Project_ID` and `Escalations.Project_ID`. The Financial_Monitoring and Escalations Project_ID fields already appear as direct candidates; Milestones, Deliverables and Permits are relevant members of the broader Project_ID candidate family.

**Missing semantic mapping:** `Team_Workload.Assigned_Project_ID` is the actual Team Workload project reference and currently has no explicit TST-REP-007 crosswalk mapping. It must be added to the acceptance traceability record. Project_ID fields from unrelated tables are false positives for this scenario. This scenario tests contributor-set parity, not every table's writer-side FK integrity.

### TST-REP-008 — PMO escalation scope and row completeness

The relevant contract is `Escalations.Escalation_ID`, `Escalations.Project_ID`, `Escalations.Status`, and the derived `PMO_Snapshots.Open_Escalations` count; `PMO_Snapshots.Project_ID` also carries the Project-versus-portfolio snapshot scope. Escalations.Escalation_ID and Project_ID are already direct candidates. Escalations.Status and PMO_Snapshots.Open_Escalations are valid semantic candidates despite generic field-name matching. Project_ID fields in unrelated tables are false positives for this scenario.

### TST-API-005 — workflow-specific status enum enforcement

The only three status fields in scope are `Procurement_Logistics.Delivery_Status`, `Financial_Monitoring.Financial_Status` and `Team_Workload.Assignment_Status`. Team_Workload.Assignment_Status is already a direct candidate; the Procurement and Financial fields are relevant field-name-only candidates.

`Project_Assignments.Assignment_Status` is a distinct assignment-lifecycle enum and is not covered by this scenario. Generic `Status` fields from WBS, approvals, quality, EVM, documents, meetings, escalation and other workflows are false positives. The historical-value preservation requirement applies only to the three named status contracts.

### Adjudication controls

1. Keep raw candidate-generation counts separate from semantically confirmed scenario links. Do not relabel a field as directly covered solely because it is mentioned in a scenario.
2. Add explicit semantic links for the missing fields above, especially the two EVM snapshot arrays and Team_Workload.Assigned_Project_ID.
3. Amend TST-REP-002's evidence requirement to exercise the title and owner fields promised by its expected result.
4. Preserve the distinction between workflow-specific status enums; never map all fields named Status to TST-API-005.
5. All acceptance scenarios remain NOT_STARTED until the specified offline/TEST evidence is produced and reviewed. No test or runtime operation was performed in this tranche.


## Ambiguous relationship semantic adjudication — first pass — 2026-12-14

Reviewed all 40 relationship rows classified as ambiguous against the scenario expected results and evidence. These rows are field/target-only or field-name-only candidates; they are not automatically acceptance coverage.

### Scenario links that are semantically supported

- **TST-GOV-006:** `Unified_Actions.Source_Module + Source_Record_ID` is the intended typed polymorphic source reference and should be explicitly linked to the source-pair resolution, same-Project, UI projection and source-deletion-guard scenario.
- **TST-REF-002 / TST-REF-003:** `EVM_Cost_Baselines.Source_Change_Request_ID`; `EVM_Earned_Value_Evidence.Source_Acceptance_ID`; `EVM_Actual_Costs.Source_Financial_ID`; `Change_Approvals.Change_Request_ID`; `Change_Set_Journal.Change_Request_ID`; and the business-row `Change_Request_ID` provenance references are relevant to cross-ledger validation. REF-002 covers the specific approval, ancestry, same-Project and uniqueness rules; REF-003 covers import preflight and no-write-on-failure.
- **TST-REF-012:** the four `Cost_Baseline_ID` relationships from EVM Earned Value Evidence, Actual Costs, Period Controls and Period Snapshots to EVM Cost Baselines are relevant to the baseline/snapshot provenance chain.
- **TST-REF-004 / TST-REF-013:** `Tasks.Assigned_To_User_ID` to Users is relevant to typed assignee identity; REF-013 must be added as a candidate because it explicitly tests stable-FK update preservation and explicit reassignment/unassignment.
- **TST-REF-007:** `API_Request_Ledger.Actor_ID`, `Change_Set_Journal.Actor_ID`, `Audit_Logs.User_Email`, contextual `Audit_Logs.Record_ID`, and `PMO_Snapshots.Snapshot_ID` after-image correlation are relevant. The `Auth_Credentials.User_ID`, `Auth_Sessions.User_ID` and `Project_Assignments.User_ID` relationships are relevant to stable identity resolution; REF-008 is the dedicated Project_Assignment User_ID/User_Email consistency scenario.
- **TST-REF-008:** `Project_Assignments.User_Email` to Users.Email is a missing explicit relationship candidate; its current association with TST-REP-009 is a false positive. `Project_Assignments.Project_ID` is part of the assignment's same-Project context and should be reviewed alongside the user identity pair.
- **TST-REF-009:** `Project_Calendar_Assignments.Supersedes_Assignment_ID` is the historical assignment-chain relationship.
- **TST-REF-011:** `Progress_Updates.Submitted_By` and `Submitted_By_Email` are relevant to submitter ownership/delegation. The email-to-Users relationship must be tested separately from the display-name snapshot.
- **TST-REP-009:** `Audit_Logs.User_Email` and contextual `Audit_Logs.Record_ID` are relevant to the active Audit Log renderer's actor and record-context display contract.
- **TST-REP-007 / TST-REP-008:** `PMO_Snapshots.Project_ID` is a conditional Project/portfolio-scope reference, not an unconditional ordinary FK. Keep the portfolio sentinel behavior explicit. REF-012 is not relevant to PMO scope.
- **TST-REF-012:** `EVM_Period_Snapshots.Project_ID` is relevant to the selected EVM snapshot's same-Project source-array validation.

### Candidate links that are false positives or need a different scenario

- Generic `Project_ID` candidates must not be assigned to actor identity (TST-REF-007), EVM source-array provenance (TST-REF-012), or PMO contributor metrics (TST-REP-007/008) unless the specific table is in that scenario's source domain.
- `Progress_Updates.Approved_By` is not covered by TST-GOV-002, which concerns Document revision approval segregation.
- `Weekly_Reports.Submitted_By` is not covered by TST-REF-011, which is specifically the Progress Log submitter contract.
- `Project_Baselines.Approved_By` is not covered by TST-GOV-002's Document revision approval scenario.
- `Change_Approvals.Assigned_To` is not the Sub-Task assignee relationship in TST-REF-004.
- `Project_Assignments.User_Email` is not an Audit Log renderer field; its relevant scenario is TST-REF-008, not TST-REP-009.
- `Modules.Project_ID`, `Meetings.Project_ID`, `Project_Calendar_Assignments.Project_ID`, `Client_Presentations.Project_ID` and other ordinary Project FKs are not covered by the actor/EVM/PMO scenarios merely because they share the field name.

### Important cross-cutting missing coverage

TST-REF-003 explicitly promises validation of **every typed FK**, Project ownership, hierarchy ancestry, polymorphic schedule endpoints, calendar history and Change Set/audit journal links during import preflight. The current candidate-generation links do not consistently associate this scenario with all typed relationship rows. This is a systematic traceability gap: the next controlled crosswalk revision should map each applicable relationship to TST-REF-003, while retaining table-specific scenarios for additional business rules. Do not treat the generic import-preflight scenario as a replacement for writer-time validation or scenario-specific approval/ownership tests.

The candidate pool also reveals gaps that need scenario-owner confirmation rather than guessed mapping: the exact-one Project and conditional portfolio-sentinel rules; actor display snapshots versus true user FKs; same-Project ownership for all EVM references; and the Change Request provenance fields on the Main WBS, Activities, Risks, Team Workload and Financial Monitoring records.

The 40 ambiguous relationship rows have now been semantically reviewed at first pass. The generated crosswalk has since been revised with separate semantic adjudication columns, preserving the original literal candidate IDs and match classifications while recording confirmed scenario links, false-positive associations, evidence gaps and unresolved cases. No relationship or field metadata was changed. All scenarios remain NOT_STARTED; no tests were run.


## Controlled semantic crosswalk revision — 2026-12-14

Updated `WP03_ACCEPTANCE_TRACEABILITY.csv` without changing its original 893 source rows, source dictionary metadata, original `candidate_test_ids`, `match_basis` or `traceability_status`. Added four explicit adjudication columns:

- `semantic_test_ids`
- `false_positive_test_ids`
- `semantic_review_status`
- `semantic_review_note`

This keeps mechanical/literal candidate generation distinct from semantic scenario adjudication. Read-back after the direct-candidate pass records **108 rows with semantic links: 70 field rows and 38 relationship rows**. The 70 field links comprise 25 direct-literal candidates reviewed (still pending test-owner confirmation), 27 ambiguous candidates confirmed as in-scope, 7 added semantic links, 5 evidence-gap links, and 6 partial-review rows that retain at least one valid link while also recording false-positive candidate associations. A further 71 field rows have false-positive-only dispositions. The 38 relationship links comprise 2 direct-literal candidates reviewed (still pending test-owner confirmation), 11 links to the general TST-REF-003 typed-FK import preflight, 23 scenario-specific links, 1 added semantic link and 1 relationship held pending hierarchy confirmation. Four additional relationship rows are false-positive-only; 17 other relationship rows retain both valid links and false-positive associations.

Important corrections preserved in the semantic columns:
- TST-REF-012 links to the three EVM source/snapshot `Cost_Baseline_ID` relationships only; EVM_Period_Controls baseline linkage is covered by TST-REF-003.
- TST-REF-013 is not yet attached to `Tasks.Assigned_To_User_ID`; that mapping is held pending confirmation of the legacy Tasks table's canonical Task/Sub-Task meaning.
- TST-REF-003 is linked to applicable typed-FK relationships in the 40-row ambiguous relationship tranche.
- Original raw candidate counts remain intact and must not be interpreted as the count of semantically confirmed links.

The updated file parses as **893 rows, 16 columns**, with unique row keys and no malformed-width records. Of the 771 field rows, 630 remain unreviewed in the semantic columns; of the 122 relationship rows, 80 remain unreviewed. All 25 direct field and 2 direct relationship candidates have a separate direct-literal review status. The 40 ambiguous relationship candidates received semantic dispositions. Original literal-candidate classifications remain unchanged. The five unclassified dictionary fields remain untouched. This is a documentation-only traceability update; no application code or test/runtime data was changed.


## Completion of ambiguous-candidate semantic pass — 2026-12-14

The remaining 82 ambiguous field rows were reviewed against their named scenario expected results/evidence. Combined with the earlier six-scenario pass, **all 189/189 field-name-only ambiguous candidates now have a semantic disposition**. This includes confirmed scope links, false-positive associations, evidence gaps and pending role/hierarchy confirmations. No raw `candidate_test_ids`, `match_basis` or original `traceability_status` values were overwritten.

The 40/40 ambiguous relationship candidates also have semantic dispositions. The broader import-preflight contract was then mapped across applicable table-local identity, typed FK, ancestry, polymorphic, calendar/version and active JSON-reference fields/relationships:
- TST-REF-003 now has semantic links on applicable key/reference fields and 102 relationship rows in the relationship register; this is import-preflight coverage only and does not replace writer-time validation.
- All **771/771 dictionary fields** now link to TST-SCH-002 for structural canonical header/runtime parity. Of 557 fields with no literal match, 93 have additional semantic links to TST-REF-003 or scenario-specific tests; **464 are header-parity-only** and still require a field-behavior scenario or documented N/A where independent behavior testing is not applicable. Header parity does not prove requiredness, value validation, writer/reader semantics or migration behavior.
- Of 80 relationships with no literal match, 74 now have semantic links (including 69 through TST-REF-003 plus scenario-specific identity/role/meeting links); **6 remain without a current scenario** and require a new acceptance scenario or documented N/A.
- Six relationship records are explicitly marked `NO_CURRENT_SCENARIO`; four relationship rows are false-positive-only for their original candidate tags. PMO_Snapshots.Captured_By is explicitly included in TST-REF-007; Meetings.Chair_Email and Meetings.Attendees_JSON are linked to TST-MTG-001. Other relationship rows preserve valid links while recording false-positive associations.
- One user-role mapping remains pending confirmation that TST-SEC-010 covers `Users.Role_Name;Role_ID`; one Task assignee mapping remains pending confirmation of the legacy `Tasks` table's canonical Task/Sub-Task meaning.

The controlled crosswalk now contains 893 rows and 16 columns, with 225 field rows and 110 relationship rows carrying semantic test links. This is traceability mapping, not test execution. All 66 acceptance scenarios remain NOT_STARTED; Gate 1 remains OPEN. Five UNCLASSIFIED fields remain unchanged.


## Cross-work-package acceptance traceability — first pass — 2026-12-14

Added `acceptance_scenario_ids`, `semantic_mapping_status` and `semantic_mapping_note` to `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv`. All **53/53 XWP groups** now have planned scenario mappings; XWP-053 is explicitly treated as a meta-crosswalk control and references all 66 acceptance scenario IDs. These are planned evidence links only; no scenario status was changed from NOT_STARTED.

- **XWP-009** is marked `PARTIAL_COVERAGE_GAP`: current scenarios provide general hierarchy/import coverage, but no expected-result/evidence explicitly tests writer-time Quality NCR Inspection-derived Activity/Module ancestry. A dedicated scenario is required.
- **XWP-015** had a malformed source row missing its originating work package. The CSV structure was repaired with `originating_work_package=UNRESOLVED`; no originating WP was inferred. The affected work-package list and substantive content were preserved.
- **XWP-017** had broken CSV quoting that split one required-reconciliation field into multiple columns; the field was rejoined without changing its intended wording. Blank records were removed. The register now parses as 53 unique eight-column records plus three semantic columns.
- XWP-018 and XWP-051 were updated to describe the active `index.html` administrative/reporting UI. `Presentation.html` remains removed; `ClientDeck.html` is a separate public viewer, not a replacement administrative dashboard. TST-SEC-001 evidence was aligned to the active `index.html` workflow.

Current unresolved crosswalk items: 464 fields with structural header parity only and no field-specific semantic link; 6 relationships without a current scenario; one user-role field/relationship scope confirmation; one legacy Tasks-to-Task/Sub-Task assignee mapping; TST-REP-002 title/owner evidence expansion; XWP-009 writer-time Quality NCR ancestry scenario. XWP-015's originating WP also remains unresolved.


## Structural field-header coverage — 2026-12-14

Mapped `TST-SCH-002` to all **771/771 dictionary fields** as structural header/runtime parity evidence. The crosswalk notes explicitly that this is only a header-presence/schema alignment check; it does not validate field requiredness, accepted values, business rules, writer/reader behavior or migration semantics.

Of the 557 rows that had no literal test-name match, 93 have additional semantic links to TST-REF-003 or scenario-specific acceptance contracts; the remaining 464 are currently covered only by TST-SCH-002 header parity. These 464 must still be reviewed for field-specific behavior or a documented N/A rationale. The original literal match basis and candidate IDs remain unchanged.


## Final actor-snapshot and role-alias coverage additions — 2026-12-14

Added two NOT_STARTED acceptance scenarios after reviewing the remaining relationship gaps:

- **TST-REF-014 — Event-time actor snapshot provenance and preservation:** covers Activity creator/updater snapshots, Change Request requester/decision snapshots, Quality Acceptance attribution, Project Baseline approver and Progress Log approver snapshots. These are historical email snapshots, not live User FKs; preserve them across User email changes, deactivation, deletion and migration.
- **TST-SEC-011 — Project assignment role snapshot and compatibility alias parity:** covers `Project_Assignments.Project_Role` and `Assigned_Role`, synchronization from canonical `Users.Role_Name` for active assignments, and preservation of inactive assignment history. These snapshots do not replace permission grants or Project-scope checks.

TST-REF-007 was extended to explicitly verify `PMO_Snapshots.Captured_By` as an authenticated actor or explicit system event-time snapshot. TST-WKR-002 now explicitly maps the weekly-report original submitter snapshot. TST-MTG-001 covers Meeting Chair_Email and Attendees_JSON.

`Escalations.Owner_Email` is explicitly documented as **NOT_APPLICABLE_RELATIONSHIP**: the relationship register defines it as optional contact metadata with no Users FK target. Do not enforce same-Project User resolution unless a future requirement changes its semantics.

Current relationship coverage is **121/122 rows linked to acceptance scenarios and 1/122 documented N/A**. All 771 fields link to TST-SCH-002 for structural header/runtime parity; 454 no-literal-match fields have only that structural link and still require field-specific behavior review or documented N/A. The 103 other no-literal-match fields have additional scenario-specific or import-preflight links.

The acceptance register now contains **68 scenarios**, all NOT_STARTED. The XWP-053 meta-control maps all 68. Gate 1 remains OPEN; no test was run.


## Field behavior review tranche 1 — identity, assignment and audit fields — 2026-12-14

Reviewed the first 454-field header-parity-only tranche against the source-backed identity, permission, assignment and audit consumer audits. Added 38 field-specific planned behavior links without changing the original candidate basis or removing TST-SCH-002:

- **TST-SEC-012 (new):** 22 fields across Users profile/lifecycle, Auth_Credentials and Auth_Sessions. Covers profile requiredness/alias parity, active-state lifecycle, credential uniqueness/format/secret handling/lockout, session identity/token digest/expiry/revocation and import identity checks.
- **TST-SEC-010 (expanded):** seven Role_Permissions Boolean action flags plus Users.Role_ID. The role-registry scope now explicitly includes Users.Role_Name/Role_ID parity against the seven required roles; a role label alone never establishes trusted global Administrator authority.
- **TST-REF-015 (new):** five Project_Assignments lifecycle/attribution fields: Is_Active, Assigned_By, Assigned_At, Assignment_Date and Last_Updated. Role snapshots remain covered separately by TST-SEC-011; canonical identity and email consistency remain covered by TST-REF-008.
- **TST-REP-009 (expanded):** User_Name actor display snapshot and Previous_Value/Updated_Value before/after payload preservation. Audit_ID is not included in a uniqueness assertion because its key contract remains unconfirmed.

The tranche covers 38 of the original 454 fields. **416 remain header-parity-only** for further review. The two System_Settings fields remain UNCLASSIFIED and are not marked N/A; Audit_Logs.Audit_ID also remains pending a separate key-contract review. The five UNCLASSIFIED dictionary fields were not changed. TST-SEC-010 role-registry scope is no longer an open mapping question; the new scenario coverage is explicit.

The acceptance register now contains 70 scenarios; all remain NOT_STARTED. XWP-012 now maps the two new identity/assignment scenarios, and XWP-053 maps all 70 scenarios. This is planned traceability only: no tests, runtime endpoints, accounts, credentials, assignment rows, audit rows, spreadsheets, TEST or Production resources were accessed or changed. WP-03 remains AUDITING and Gate 1 remains OPEN.


## Module quantity aggregation traceability update — 2026-12-14

Added `TST-SCH-008` for Quantity-Based and Accepted Quantity-Based progress aggregation through Module. The crosswalk now links 13 previously structural-only field rows (Project.Progress_Method and overall progress outputs; Module.WBS_Weight; Activity/Task/Sub-Task target quantity, actual quantity and unit fields) and three immediate-parent relationship rows to this scenario. The scenario is planned only and remains NOT_STARTED.

A direct read-back of the crosswalk at the start of this tranche found **445** field rows labelled `SCHEMA_HEADER_PARITY_ONLY`, not 416 as stated in the previous handoff/status narrative. After the 13 new field links, **432** remain labelled `SCHEMA_HEADER_PARITY_ONLY`. This count is taken from the crosswalk's `semantic_review_status` column; the previous 416 figure is not reproducible from that register and is corrected here. The five UNCLASSIFIED dictionary fields remain unchanged. No tests, runtime endpoints, live data, spreadsheets, TEST or Production resources were accessed.


## Project master-record semantic traceability update — 2026-12-14

Added **TST-SCH-009** and linked all 27 `PROJECTS / Projects` field rows to it. The scenario covers source-backed field behavior, defaults, requiredness, mutability, derived progress, readers, Project Register UI, reports and import boundary. The crosswalk retains all original candidate classifications and structural TST-SCH-002 links; the 23 Project fields previously marked `SCHEMA_HEADER_PARITY_ONLY` now have a planned semantic link. The other four Project fields retain their prior reviewed/mapped statuses and gain the new planned scenario link.

Project field source review identified PMS-SCH-034 (Project_Name can be cleared on update) and PMS-SCH-035 (ordinary create/update does not enforce the five supported Progress_Method values). Both findings are OPEN / VERIFIED_CURRENT_SOURCE; DEP-118 and DEP-119 record their dependencies. No test was executed; TST-SCH-009 remains NOT_STARTED. Crosswalk header-only field count reduces from 432 to 409. The five UNCLASSIFIED dictionary fields remain unchanged.


## 10. Canonical schema closure matrix — first evidence-bounded pass (2026-12-15)

Created `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` from the current field dictionary and WP-03 acceptance crosswalk. This is a work-control matrix, not an approved canonical schema and not permission to promote metadata statuses.

The matrix currently contains 519 records:
- 94 dictionary records: all 89 `PARTIAL_EVIDENCE` fields and five `UNCLASSIFIED` fields from the 771-row dictionary.
- 385 crosswalk records whose `semantic_review_status` is `SCHEMA_HEADER_PARITY_ONLY`. This is a semantic-review status, not the crosswalk `traceability_status`; a fresh read-back confirms 385 FIELD records.
- 40 explicit metadata-conflict records where the same source field has `VERIFIED_SOURCE_REVIEW` in `FIELD_DICTIONARY_BASELINE.csv` but `PARTIAL_EVIDENCE` in the crosswalk's `metadata_status`.

The 40 conflicts are all exact field-key matches, not count-only inference. They span Project and Module source fields. Both source artifacts are preserved unchanged; the matrix records the conflict and requires evidence-based reconciliation. Neither status is treated as authoritative over the other pending review.

Important read-back distinction:
- Field dictionary: 771 fields = 677 VERIFIED_SOURCE_REVIEW, 89 PARTIAL_EVIDENCE, five UNCLASSIFIED.
- Crosswalk FIELD metadata: 771 fields = 637 VERIFIED_SOURCE_REVIEW, 129 PARTIAL_EVIDENCE, five UNCLASSIFIED.
- Exact field-key comparison: 40 status disagreements; no missing FIELD key was found between the two 771-field populations.
- Crosswalk `SCHEMA_HEADER_PARITY_ONLY`: 385 FIELD rows under `semantic_review_status`, not `traceability_status`.

The matrix deliberately does not infer target type, requiredness, nullability, defaults, key/FK behavior, validation, lifecycle role, or persisted/derived/snapshot/source-only disposition from candidate names, API schema declarations, or header parity. It retains source evidence and specifies the closure action. The five UNCLASSIFIED fields remain unclassified.

### Next bounded action

Resolve the 40 dictionary/crosswalk metadata conflicts against their cited source evidence and supporting audits. Update both source artifacts only where the evidence rule is met; otherwise preserve the conflict with a named unresolved disposition. Then close the 94 incomplete dictionary contracts and 385 parity-only crosswalk fields by reference to existing source audits, recording only actual target decisions and remaining blockers. Do not repeat already-completed source discovery or semantic adjudication. Do not publish canonical schema JSON or alter runtime code until the complete target contract and required approvals are closed.


## Canonical schema closure — exact metadata-status reconciliation (2026-12-15)

Reconciled the 40 exact field-key metadata disagreements between `FIELD_DICTIONARY_BASELINE.csv` and the FIELD rows of `WP03_ACCEPTANCE_TRACEABILITY.csv`. The disagreement population was independently recomputed by matching the crosswalk's `source_table` key prefix and `source_field` to the dictionary's `table_key` and `field_name`; all 40 had dictionary status `VERIFIED_SOURCE_REVIEW` and crosswalk status `PARTIAL_EVIDENCE`.

Evidence basis: the existing `CORE_EXECUTION_FIELD_AUDIT.md` contains the source-contract review of all 27 Project fields and all 31 Module fields, including the affected Project master-record and Module writer/reader contracts. The crosswalk metadata status is a carried-forward snapshot; it did not reflect the already-recorded dictionary source-review completion. The 40 crosswalk `metadata_status` values were therefore synchronized to the exact matching dictionary status. No dictionary status was changed or promoted. The crosswalk's candidate, traceability, semantic-review and semantic-test fields were preserved unchanged.

The closure matrix retains all 40 reconciliation records and now records both the prior crosswalk status (`PARTIAL_EVIDENCE`) and current synchronized status (`VERIFIED_SOURCE_REVIEW`). This closes only the duplicated metadata-status inconsistency. It does **not** approve target field semantics, types, nullability, defaults, keys, relationships, lifecycle, persisted/derived/snapshot/source-only disposition, migration mapping or acceptance completion. The 89 acceptance scenarios remain `NOT_STARTED`; no test or runtime operation was performed.

Validation: 771 dictionary FIELD rows; 771 crosswalk FIELD rows; zero remaining exact-key metadata-status disagreements; dictionary and crosswalk status counts now agree at 677 `VERIFIED_SOURCE_REVIEW`, 89 `PARTIAL_EVIDENCE`, and five `UNCLASSIFIED`. Matrix remains 519 records (94 incomplete dictionary fields, 385 header-parity-only crosswalk fields, 40 retained reconciliation records). All matrix rows retain their original unique IDs and widths after the two new reconciliation columns were added.

Next action: close the 94 incomplete dictionary field contracts and 385 header-parity-only crosswalk FIELD contracts by referencing existing source/consumer audits; investigate only specific missing target-contract evidence. Preserve the five unclassified fields and do not publish the canonical schema or change runtime code until target contracts and required approvals are closed.


## Canonical schema closure — Project Calendar identity and history contract (2026-12-15)

Closed the target design contract for six existing dictionary fields and five registered relationships using the current `FIELD_DICTIONARY_BASELINE.csv`, `SCHEMA_INVENTORY.csv`, `RELATIONSHIP_REGISTER.csv`, `WP03_ACCEPTANCE_TRACEABILITY.csv`, the calendar writer/reader review in `USER_AND_CALENDAR_REFERENCE_AUDIT.md`, and existing acceptance scenarios. No new source audit or test ID was created.

### Target field contracts recorded

- `Project_Calendars.Calendar_Version_ID`: persisted generated string primary key for the immutable catalog-version row; distinct from the composite natural key `(Calendar_ID, Version)`.
- `Project_Calendar_Assignments.Calendar_Assignment_ID`: persisted generated globally unique string primary key. Global uniqueness must be checked across all Projects.
- `Project_Calendar_Assignments.Project_ID`: required typed FK to `Projects.Project_ID`; Project ownership and permission scope remain independent.
- `Project_Calendar_Assignments.Calendar_ID` + `Calendar_Version`: required composite FK to `Project_Calendars(Calendar_ID, Version)`; Calendar_Version is a positive integer and every historical reference must resolve to exactly one immutable definition with a matching hash.
- `Project_Calendar_Assignments.Supersedes_Assignment_ID`: append-only self-reference; blank only on the first assignment, otherwise points to the immediately previous same-Project assignment with consecutive Assignment_Version.

The matrix now records five relationship contracts: composite catalog natural key; composite catalog-version reference; assignment supersession chain; Project ownership FK; and the second relationship-register representation of the same catalog-version FK. The two source relationship entries for `Calendar_ID + Calendar_Version` and `Calendar_ID;Calendar_Version` are preserved as separate evidence records but must produce exactly one physical target FK, not duplicate constraints.

### Source defect and acceptance linkage

PMS-SCH-026 / DEP-059 remains OPEN. The writer's assignment-history precheck is Project-filtered, so global historical assignment-ID collisions may be missed; the reader checks global assignment-ID uniqueness but resolves catalog version/hash only for the latest assignment. The target contract therefore requires global identity checks and exact-one catalog/hash validation for every historical assignment. Invalid historical records must be classified; no renumbering, reparenting or silent repair is permitted.

Existing `TST-REF-005` and `TST-REF-009` are linked to the five relationship records and relevant field rows; `TST-REF-003` remains the generic typed-reference/import preflight. These are planned traceability links only. All 89 acceptance scenarios remain `NOT_STARTED`; no test was executed. The six dictionary metadata statuses remain unchanged (PARTIAL_EVIDENCE where recorded). No runtime schema, code, spreadsheet, TEST or Production resource was changed.

The closure matrix now contains 524 records: 94 incomplete dictionary fields, 385 parity-only crosswalk FIELD records, 40 retained metadata reconciliation records, and five relationship-register records. The five calendar relationship rows are fully specified as target contracts, with PMS-SCH-026 / DEP-059 and one duplicate relationship-register representation explicitly retained as design/implementation blockers.

Next action: continue the matrix with the remaining incomplete fields and parity-only crosswalk rows, starting with the typed Quality Inspection/NCR/Acceptance execution-node and ancestry contracts. Reuse existing Governance, EVM, hierarchy and ancillary consumer audits; preserve the five unclassified fields until direct evidence supports classification.


## 7. Additional cross-domain field contract reconciliation — 2026-12-15

Converted 24 existing partial-evidence field records into explicit target dispositions using their already-recorded writer/reader/consumer evidence. Updated all 24 WP-03 field crosswalk rows and their 24 dictionary/crosswalk closure-matrix records; 12 previously unrepresented crosswalk field records were added. The closure matrix now contains 739 unique records. No source dictionary metadata status was promoted. The two System_Settings fields remain UNCLASSIFIED.

### 7.1 Identity, audit and revision fields
- Project_Assignments.User_Email is a mutable identity-consistency/display value, not an authorization key. When User_ID is present it must match that User's current email; no OR-match fallback. Legacy blank User_ID rows require unique controlled review.
- Audit_Logs.Module_Name is a resource-attribution label, not a FK. Target candidate is canonical Resource_Key; every audit writer must map to the 28-resource namespace and system/non-resource events need explicit treatment. This target decision remains open.
- Main_WBS.Record_Revision and Risks.Record_Revision are positive integer Change Set concurrency tokens; increment once on committed Change Set and reject stale revisions. Their initial/default and non-ChangeSet writer behavior remains open. Updated_At is a server-generated timestamp; all writer ownership and UTC precision policy remain open.
- Schedule_Dependencies.Project_ID is required and must agree with both typed endpoint Projects.

### 7.2 Change Request, Approval and Document history
- Change_Requests.Title and Rationale are required nonblank text; Description is optional text; Decision is optional transition-reason text and is distinct from Status. Rejected transitions require a nonblank reason; no invented length limits or enums.
- Change_Approvals.Assigned_To is a source email lookup, not a stable identity. Target candidate is required Assigned_To_User_ID resolved to one active same-Project User with matching Required_Role; email is a mutable display/snapshot value. Pending email changes must rebind with audit or block; completed decision/delegation snapshots remain immutable. Decision and Comments are optional text, separate from the Status workflow enum.
- Document_Register.Supersedes_Document_Record_ID is a self-reference to the immediate preceding Approved revision with the same Project and Document_Number, consecutive Revision and no cycle. Full chain validation (gaps, duplicates, broken links) is required before extension/migration; preserve predecessor deletion protection.

### 7.3 API idempotency and Progress Log
- API_Request_Ledger.Actor_ID is a typed idempotency actor-scope value (stable User_ID when available, otherwise normalized event-time email), not a single-type User FK. Target needs explicit actor type/value; preserve source token and do not infer email-to-User mapping. Project_ID is required for Project-scoped endpoints and may be empty only for approved global mutations; it is a scope snapshot, not authorization. Status is a separate controlled ledger state: IN_PROGRESS, COMPLETED, RESET_INVALIDATED and INDETERMINATE; replays must reauthorize before returning stored responses.
- Progress_Updates.Project_ID is required. Source Main_WBS_ID maps to optional canonical Module_ID; if Activity_ID is supplied, Module_ID is required and must match the Activity parent. Activity_ID is optional, same-Project and active; applying to schedule has additional leaf/approval rules. Log_Date is a required persisted date-only value with a source server-date default; Project timezone policy remains open. Quantity_Accomplished is optional nullable finite non-negative; Reported_Progress_Pct is optional nullable finite 0–100. No minimum-one-field rule is invented.

### 7.4 Evidence and open boundary
Reused existing TST-REF-002/003/006/008/011/015, TST-SCH-003, TST-SEC-008/011/016, TST-REP-009, TST-GOV-002/007, TST-DOC-002 and TST-AUD-001 where relevant. All remain NOT_STARTED. No new test, finding or dependency ID was created. The closure matrix has 739 unique records and 20 columns; WP-03 retains 771 FIELD and 124 RELATIONSHIP records with 16 columns. The 24 dictionary statuses remain PARTIAL_EVIDENCE; System_Settings.Setting_Key and Setting_Value remain UNCLASSIFIED. No source code/runtime schema/data/TEST/Production resource changed.


## 8. Cross-domain semantic-status reconciliation — 2026-12-15

All 24 cross-domain field contracts from section 7 now have matching semantic-review classifications in WP03_ACCEPTANCE_TRACEABILITY.csv and the closure matrix. Twelve formerly SCHEMA_HEADER_PARITY_ONLY rows were advanced to CONFIRMED_SCOPE_CANDIDATE or REVIEWED_PARTIAL; the other twelve had already received semantic classifications and were aligned to the more detailed target/consumer contract. No dictionary metadata status or acceptance status changed. This is semantic review status, not completed acceptance evidence or physical schema approval.


## 9. EVM 62-field semantic crosswalk and target-contract reconciliation — 2026-12-15

Reused the existing EVM source review in EVM_AND_PMO_REPORTING_AUDIT.md sections 17–19 and the verified EVM field dictionary; no writer/reader census was repeated. Updated 62 field crosswalk rows across EVM_Cost_Baselines (10), EVM_Earned_Value_Evidence (9), EVM_Actual_Costs (8), EVM_Period_Snapshots (20) and EVM_Period_Controls (15). All 62 now have target field, role/type/requiredness, consumer evidence, migration/validation rule and existing test links. Two source-era hierarchy fields map to canonical target names: Sub_Activity_ID→Task_ID, Task_ID→Sub_Task_ID and WBS_ID→Module_ID. No EVM entity/table is renamed by this tranche.

### 9.1 Field and relationship contracts
The crosswalk distinguishes immutable IDs, required Project/baseline/revision references, typed execution associations, optional Acceptance/Financial provenance, document evidence arrays, Control_Period configuration references, currency/date/money fields, actor/time snapshots, workflow states, revision tokens and derived EVM outputs. EVM_Period_Snapshots.Earned_Value_Evidence_IDs_JSON and Actual_Cost_Record_IDs_JSON are immutable provenance arrays: every member must resolve exactly once to the correct same-Project/baseline/revision/cumulative period. The existing reader validates only EV array shape and does not validate the Actual Cost array; PMS-SCH-022/DEP-052 remain open. Source Acceptance and Financial links require exact-one same-Project/category/ancestry validation and revalidation at review. Document evidence requires same-Project Approved records and deletion protection.

### 9.2 Acceptance crosswalk correction
Removed false-positive candidate links TST-REF-011 (Progress Log submitter ownership) and TST-GOV-002 (Document revision approval segregation) from EVM field candidates where they did not test EVM behavior; preserved them as false-positive dispositions. Added only relevant existing scenarios TST-REF-001/002/003/012, TST-HIE-001, TST-SCH-004, TST-REP-003 and TST-NUM-001 as applicable by field/table. All remain NOT_STARTED.

### 9.3 Coverage effect and controls
This tranche advances 62 former SCHEMA_HEADER_PARITY_ONLY field rows to CONFIRMED_SCOPE_CANDIDATE or REVIEWED_PARTIAL; 0 remain explicitly partial because member-level provenance/source revalidation is incomplete, and 62 have source-verified candidate semantics. The remaining crosswalk count is 244 SCHEMA_HEADER_PARITY_ONLY fields. EVM dictionary metadata remains unchanged; no finding, dependency or test ID was created; PMS-SCH-022/DEP-052/XWP-010/XWP-011 remain open. No runtime code, schema, EVM data, TEST or Production resource changed; no test executed.


## 11. Change Set and Document field semantic crosswalk — 2026-12-15

Updated all 17 Change_Set_Journal and 26 Document_Register field crosswalks against existing source audits. The target proposal separates the stable Change Set parent from immutable attempt records to prevent retry overwrite; unavailable historical attempt payloads and discarded reconciliation notes remain explicit migration exceptions. Document Register transmittal fields, revision group key, event snapshots, comments and expiry date now have target dispositions; receipt recipient requires stable User_ID plus email snapshot.

Six previously unrepresented crosswalk fields were added to the closure matrix; 26 formerly SCHEMA_HEADER_PARITY_ONLY fields were semantically classified. Structural TST-SCH-002 remains a candidate parity test only and was removed from semantic test IDs. TST-REF-011 was removed as a false-positive candidate for Document submission actor. Relevant existing TST-REF-006/007/014, TST-SCH-005, TST-GOV-005, TST-DOC-001/002, TST-GOV-002 and TST-REF-002 were linked where applicable; all remain NOT_STARTED. No dictionary metadata or test status was promoted.


## 11. Change Set and Document field semantic crosswalk — 2026-12-15

Updated all 17 Change_Set_Journal and 26 Document_Register field crosswalks against existing source audits. The target proposal separates the stable Change Set parent from immutable attempt records to prevent retry overwrite; unavailable historical attempt payloads and discarded reconciliation notes remain explicit migration exceptions. Document Register transmittal fields, revision group key, event snapshots, comments and expiry date now have target dispositions; receipt recipient requires stable User_ID plus email snapshot.

Six Change Set and ten Document previously unrepresented crosswalk field records were added to the closure matrix; 26 formerly SCHEMA_HEADER_PARITY_ONLY fields were semantically classified. Structural TST-SCH-002 remains a candidate parity test only and was removed from semantic test IDs. TST-REF-011 was removed as a false-positive candidate for Document submission actor. Relevant existing TST-REF-006/007/014, TST-SCH-005, TST-GOV-005, TST-DOC-001/002, TST-GOV-002 and TST-REF-002 were linked where applicable; all remain NOT_STARTED. No dictionary metadata or test status was promoted.

## 12. Document Control actor traceability and whole-application source-consumer boundary — 2026-12-17

WP-03 now has 14 `TARGET_FIELD` records and four `TARGET_RELATIONSHIP` records for the §18 actor contract. These are target-proposal traceability rows, not source-dictionary records and not approved physical schema. Existing source FIELD (771), source RELATIONSHIP (124), target FIELD (108), typed-reference (124) and dictionary-baseline counts remain separate and unchanged. The new records explicitly distinguish proposal-only fields from historical source snapshots; no source-to-target User_ID mapping is presumed.

### 12.1 Verified current application consumers

- `Governance.gs`: `apiCreateDocumentRevision`, `apiSubmitDocumentRevisionForReview`, `apiRejectDocumentRevision`, `apiApproveDocumentRevision`, and `apiAcknowledgeDocumentTransmittal` currently read/write the single `Document_Register` record. Submission writes `Submitted_By/At`, transmittal issue snapshots, and status on the same row; approval/rejection overwrite current-row status/reviewer/approver fields; receipt writes one received-by/time/comments set. These are source implementation facts, not target entity conventions. The same file's governance read model reads `DOCUMENT_REGISTER` and returns `documents` to the UI.
- `Security.gs`: document RPC endpoints are in the API allowlist/request contracts and have Document Control permission/project-assignment checks. The receipt path additionally checks the authenticated recipient against the caller-supplied email and verifies project membership. Current replay/authorization guards inspect the current row and its recipient snapshot; they do not append or validate the proposed actor-event envelopes.
- `Database.gs` and `DatabaseSchemaManifest.gs`: only the current `DOCUMENT_REGISTER` sheet/header contract is declared for document revision/transmittal data. No runtime table/header manifest exists for the four proposed attempt/event entities.
- `index.html`: the Document Control view renders `data.documents`, exposes draft-revision and submit/approve/reject actions, and accepts a receipt email in the UI before the server compares it to the authenticated session. It has no attempt/event/assignment history read model or independent multi-recipient receipt projection.
- `ChangeSet.gs`: the document domain is included in Change Set handling, with current-row document workflow fields treated as system-controlled and document references protected by delete guards. Change Set integration must be reconciled with append-only event history so no generic update can rewrite event records.
- `Code.gs`: document references participate in shared reference/deletion validation and the application includes broad dataset export/import and backup surfaces. The exact target treatment of attempt/event history, actor snapshots, export authorization and import exception lineage must be included in the consumer closure before physical approval.
- Existing acceptance register rows `TST-DOC-002` and `TST-DOC-003` are detailed but remain `NOT_STARTED`; there is no evidence of runtime support for the new entities or execution of those scenarios.

### 12.2 Design/implementation gap

The four proposed entities are not present in current source headers or runtime writer/read paths. There is no current implementation evidence for per-parent event sequence allocation, append-only event persistence, immutable actor snapshots, explicit system actor allowlisting, review-attempt linkage, recipient-assignment history, or independent receipt state per assignment. The current UI and read model are row-centric. Do not describe these target entities as implemented, and do not retrofit by simply adding columns to the existing source sheet.

### 12.3 Required remaining consumer closure

Before physical schema approval, inventory and specify: all document read/write endpoints and wrappers; request validation and idempotent replay; Project scope/authorization and segregation-of-duties; UI detail/history/read projections; reporting/search/dashboard; CSV/export/import/backup/restore; Drive file and document-reference deletion guards; audit log and event correlation; Change Set exclusions/ownership; migration preflight and unresolved-actor exception reporting; concurrency/locking and append/read-back/rollback. Each consumer must either use the canonical event/attempt/assignment model or have a documented, evidence-backed N/A disposition.

No runtime, physical schema, manifest, data, TEST or Production change was made. All linked acceptance scenarios remain NOT_STARTED; no finding, dependency, XWP or gate was closed/promoted.

## 13. Shared export, import, backup, reset and deletion consumer census — 2026-12-17

The read-only source review now closes the following specific shared-consumer checks for the Document Control actor/event model:

1. **Scoped CSV export:** apiExportScopedDatasetCsv has no Document Control dataset mapping. The existing export allowlist covers other operational datasets and logs exports. Target Document Control export must be a separately authorized Project-scoped contract covering canonical revisions, attempts, events, transmittals, assignments and receipts; verification secrets are excluded.
2. **Backup/template:** apiCreateDatabaseBackupCopy makes a full spreadsheet copy; apiCreateDatabaseTemplateCopy builds header-only tabs from runtime table configuration. The full copy is the current workbook-level preservation path; proposed event tables are not yet runtime-configured and therefore cannot be claimed as present. Template inclusion follows only after physical schema approval.
3. **Start-fresh:** apiStartFreshDatabase backs up the workbook, then clears configured operational tabs, including the current document table. It does not know about the proposed event entities. Target reset/retention must not silently erase append-only review/transmittal/recipient history; any reset or archival disposition needs explicit authorization and lineage-preserving controls. No reset was run.
4. **Spreadsheet import:** assertDatabaseImportCoverage_ checks populated-tab coverage; apiImportDatabaseFromGoogleSheet checks exact ordered headers, takes a pre-import backup, then replaces configured table rows after formula-leading text sanitization. The inspected import loop does not perform complete row-level typed-FK, same-Project ancestry, event-sequence, actor-snapshot, attempt/event linkage or append-only migration validation. Target import must stage and validate all relationships and actor/event envelopes before writes, preserve source lineage, and classify unresolved history rather than fabricate it.
5. **Deletion:** assertDocumentRecordDeleteSafe_ checks nine current evidence/supersession reference groups across Change Requests, Unified Actions, Quality and EVM. It does not yet include the proposed attempts/events, transmittals, assignments or receipts. Target typed references and immutable event policy must protect the complete aggregate; event rows are never generic-delete eligible.
6. **Change Set:** source editable fields for the document domain remain limited to metadata (Title, Document_Type, Expiry_Date); lifecycle, revision, supersession and receipt fields are excluded and generic Document Control delete is denied. Preserve that separation; no event/attempt/assignment/receipt history may be changed by generic Change Set.
7. **UI/report projections:** the active UI exposes current-row document fields and basic lifecycle forms, but no review-attempt/event timeline, issue-time recipient assignment, or per-recipient receipt history. The receipt form's email input is caller-provided and is not proof of assignment. Add authorized server-side projections; no N/A is justified.

**Still open:** exhaustive search/dashboard/report and Drive permission/folder-lifecycle review; API wrapper and replay policy closure for every proposed endpoint; explicit event table backup/restore parity; migration staging and exception reporting; append-only exclusion from generic import/reset/delete; physical field/type/nullability/index/retention/locking decisions. This source review is not runtime implementation approval. No application source, schema, live data, backup, import, reset, Drive object, TEST or Production resource was changed.
## 14. Report/search, Drive, API-wrapper, replay and audit projection review — 2026-12-17

- **Reports and dashboards:** in the inspected Code.gs, current Document Control references occur in shared deletion/reference checks and the start-fresh reset list; no Document Control source was found in scoped CSV export, executive dashboard/report, PMO digest or project-module report paths. apiGetGovernanceData is the only dedicated read projection and returns Project-filtered current document rows under Document_Control View permission. This is current-source N/A for dashboard/report document content, not a target-state N/A for history/detail/export.
- **Drive:** apiCreateDocumentRevision validates Drive_File_ID only as nonblank text. No file existence/access or Project folder membership check was found in Document Control paths. DriveApp calls in Code.gs relate to spreadsheet backup/import/reset, not the referenced document. PMS-DOC-001 / DEP-063 remain OPEN; target must verify file existence/access before submission/approval and define any folder ownership policy explicitly.
- **API wrappers:** Security.gs allowlist, request schemas and response schemas cover only current create, submit, receipt acknowledgement, reject and approve endpoints. No current endpoint exists for review-attempt history, reopen/resubmit, explicit issue, recipient registration/assignment/reassignment, assignment history, per-recipient receipt history or event timeline.
- **Replay:** current document replay policies validate the current row, Project, status, permission and selected response fields. Receipt replay checks authenticated email and current row receipt fields but cannot bind to an assigned recipient. Target replay must verify immutable event/attempt/assignment IDs, actor identity and recipient assignment.
- **Audit:** current lifecycle mutations use shared save-and-audit logic, but no separate Document Control event writer, event sequence, attempt linkage or immutable User_ID/system actor snapshot exists. Shared Audit_Logs are not a substitute for domain event history.

All these findings are source review only. No Drive file was opened, copied, modified or deleted; no dashboard/report was run against live data; no runtime, schema, TEST or Production operation occurred.
## 15. Proposed physical encoding and actor-assignment provenance — 2026-12-17

Proposal §20 records the first physical-mapping recommendation for the four append-only attempt/event entities: immutable UUIDv4 text IDs; text FK IDs; positive integer parent-local sequences; UTC ISO-8601 timestamp text; controlled uppercase enums; immutable actor snapshot text aligned to DEC-016/018; canonical JSON event details; explicit prior/resulting state, reason and Request_ID/Operation_ID correlation. Google Sheets has no declarative secondary indexes, so the proposal uses bounded batch reads, request-scoped maps, ScriptLock sequence allocation and exact read-back rather than a paid database.

The recommendation adds `Submitted_By_Assignment_ID` / `Actor_Assignment_ID` to bind each USER event to the exact grant-bearing Project Assignment active at event time. This is a new proposed relationship, not yet in the canonical field dictionary or relationship register and not a binding decision. The initial SYSTEM actor allowlist is recommended to remain empty; no current autonomous Document Control event is required. `LEGACY_UNRESOLVED` remains migration-only and cannot repair missing event envelopes.

These recommendations do not close the full physical schema. The complete transmittal, assignment, receipt and external-verification field sets, exact actor snapshot encoding, correlation FK availability, retention, backup/restore, event-specific acceptance and migration exception register remain open. No physical schema or runtime change was made.

## 16. Complete Document Control field/relationship traceability and cross-domain audit blocker — 2026-12-17

This tranche completes the **candidate logical field-set traceability** for the Document Control aggregate. It does not approve physical headers, publish a canonical runtime schema, promote acceptance status or authorize implementation.

### 16.1 Field and relationship reconciliation

Added/reconciled the complete candidate field sets for:
- `Document_Revisions`;
- `Document_Revision_Review_Attempts` and `Document_Revision_Events`;
- `Document_Transmittals` and `Document_Transmittal_Events`;
- `External_Recipients`;
- `Transmittal_Recipient_Assignments` and `Transmittal_Recipient_Assignment_Events`;
- `Transmittal_Receipts`;
- `Transmittal_Recipient_Verification_Attempts`.

The canonical target field dictionary now has 254 records: 108 previously approved target fields plus 146 proposed Document Control logical fields. The closure matrix and WP-03 acceptance traceability each contain the same 146 proposed Document Control target fields. Candidate logical types, requiredness, FK targets and unresolved type/format limits are carried consistently; all 146 remain `PROPOSED_LOGICAL_CONTRACT_PHYSICAL_SPEC_OPEN` and are not physical-schema approval.

The closure matrix contains 1,406 records (20 columns), including 82 canonical target relationships. Fifty-four Document Control typed relationships are reconciled across the closure matrix, relationship register and WP-03 target relationship traceability. The relationship register contains 205 rows (8 columns). Two duplicate Project_Assignments relationship tuples already present before this tranche remain untouched; no historical evidence row was silently removed. WP-03 traceability contains 1,203 rows (16 columns). CSV widths and target-field/relationship cross-references were validated.

The field-set proposal records stable opaque IDs, typed text references, positive parent-local sequences and concurrency versions, UTC timestamp text, controlled codes, canonical JSON evidence, digest-only verification challenges, immutable actor/recipient snapshots, same-Project constraints, event/attempt immutability, recipient-set freeze at issue, and at-most-one accepted receipt per recipient assignment. External recipients are explicitly Project-scoped, consistent with the existing canonical relationship. The canonical verification-attempt entity name is `Transmittal_Recipient_Verification_Attempts`; no duplicate alternate target entity is introduced.

### 16.2 Request and operation/audit correlation reconciliation

A direct comparison with DEC-016/017/018 and `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` found that the approved `Core_Execution_Operation_Journal.Entity_Key` and `Audit_Logs.Entity_Key` typed-entity allowlists contain only `Projects`, `Modules`, `Activities`, `Tasks` and `Sub_Tasks`. The approved `Audit_Logs.Operation_ID` FK is tied to the hierarchy-only Core Execution operation journal. Document Control entities are not in those allowlists.

Accordingly, this tranche **removed all proposed Document Control Operation_ID → Core_Execution_Operation_Journal FKs** from the matrix, WP-03 target relationships and relationship register. The `Operation_ID` candidate fields remain marked with an unresolved target; no guessed journal relationship is recorded. `Request_ID` may reference the approved `API_Request_Ledger.Request_ID` primary key. The shared Audit_Logs entity relationship for Document Control remains unresolved.

The recommended minimal resolution, recorded in proposal §21.11 but **pending explicit approval**, is to retain the Core Execution journal as hierarchy-only, correlate RPC-originated Document Control events through Request_ID, extend the shared Audit_Logs.Entity_Key allowlist through a DEC-018 addendum to approved Document Control aggregate/event keys, and leave Audit_Logs.Operation_ID blank for non-Core Execution operations. A general application operation journal is an alternative only if designed and approved as a coherent contract. Neither path is binding today. DEP-123/132, XWP-065 and PMS-DOC-002/003 remain OPEN; no decision or gate was silently changed.

### 16.3 Acceptance and offline validator update

Existing `TST-DOC-002` and `TST-DOC-003` were extended to cover all proposed field/relationship links, immutable event/attempt/receipt rules, recipient identity binding, challenge replay/expiry, Request_ID correlation and the unresolved cross-domain operation/audit scope. Both scenarios remain `NOT_STARTED`; no acceptance scenario was executed.

The offline schema validator/test now checks:
- 254 canonical target dictionary rows, including 146 proposed Document Control fields;
- 1,406 closure matrix rows and 206 source/target relationship records;
- 205 relationship-register rows;
- 1,203 WP-03 traceability rows;
- 146 target fields and 54 target relationships across the appropriate registers;
- no Document Control Operation_ID FK to the hierarchy-only Core Execution journal.

Two intermediate GitHub Actions attempts exposed stale count/table-key assertions. The exact failures were inspected and corrected; no assertion was removed or weakened. GitHub Actions run [49982114662](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49982114662) then passed **175/175, 0 failed** on commit `ebae5d14574e886d43e7cf026cd6eeaacdaac6a7` (Node.js offline regression). Subsequent changes in this tranche are documentation-only. This is not Apps Script/Sheets integration or TEST acceptance.

### 16.4 Remaining closure and safety boundary

Still open: explicit approval of the cross-domain Audit_Logs entity-key extension or an alternative operation/audit design; exact physical encoding/nullability/default/index/retention; event/attempt/receipt append/read-back/atomicity and reconciliation; exact actor snapshot shape; system actor allowlist (currently empty); Drive file existence/access and any Project-folder ownership policy; zero-cost external verification feasibility; whole-application migration staging and unresolved historical actor/recipient exceptions; backup/restore/import/reset/export and reader/UI/report parity for the future event model.

No application runtime source, physical schema, runtime manifest, live data, Apps Script/Sheets resource, TEST/DEVELOP/Production environment, migration, backup/import/reset/export, Drive object, email or deployment was changed or accessed. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; WP-03 remains AUDITING/design closure; all 90 registered acceptance scenarios remain NOT_STARTED; all 65 XWP dependencies remain OPEN. No finding, dependency, XWP, test or gate was closed/promoted.


## 17. Final canonical-name read-back and full offline revalidation — 2026-12-17

A final cross-register read-back found one stale descriptive target reference to the superseded draft name `External_Receipt_Verification_Attempts` in the closure matrix's receipt-to-verification relationship description. It was corrected to the canonical `Transmittal_Recipient_Verification_Attempts` name. No IDs, row counts, relationship targets or statuses changed.

GitHub Actions [run 49982647246](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49982647246) then passed **175/175, 0 failed** on commit `911837ed95d873c6e8acebfa2a6802742631a1a9`. This is the latest full offline Node.js regression for the current source/test baseline. It is not Apps Script/Sheets integration or TEST acceptance. Subsequent work in this session is tracking-document-only.

Final read-back remains: target dictionary 254 rows (146 proposed); closure matrix 1,406 rows; WP-03 traceability 1,203 rows; relationship register 205 rows; test register 90 rows (all NOT_STARTED). Fifty-four Document Control relationships remain aligned across matrix, relationship register and WP-03. No Document Control Operation_ID FK to the hierarchy-only Core Execution journal exists. The two pre-existing Project_Assignments duplicate relationship tuples remain unchanged. No finding, dependency, XWP, test or gate was closed/promoted.

## 18. Approved DEC-018 Document Control audit entity extension — 2026-12-17

The user approved the minimal cross-domain audit resolution as a design-only DEC-018 addendum. `Audit_Logs.Entity_Key` now covers the five Core Execution hierarchy entities plus ten proposed Document Control entities, each mapped to its exact immutable `Entity_ID`: Document_Revisions/Document_Revision_ID; Document_Revision_Review_Attempts/Review_Attempt_ID; Document_Revision_Events/Revision_Event_ID; Document_Transmittals/Transmittal_ID; Document_Transmittal_Events/Transmittal_Event_ID; External_Recipients/External_Recipient_ID; Transmittal_Recipient_Assignments/Recipient_Assignment_ID; Transmittal_Recipient_Assignment_Events/Assignment_Event_ID; Transmittal_Receipts/Transmittal_Receipt_ID; and Transmittal_Recipient_Verification_Attempts/Verification_Attempt_ID.

`Core_Execution_Operation_Journal.Entity_Key` remains limited to the hierarchy. Current RPC-originated Document Control records correlate through `Request_ID` → `API_Request_Ledger.Request_ID`; six provisional Document Control `Operation_ID` fields were removed from the target dictionary, closure matrix and WP-03 traceability. `Audit_Logs.Operation_ID` remains blank for these non-Core Execution operations and keeps its existing typed Core Execution FK/conditional uniqueness rule. The Audit_Logs typed entity row in the relationship register and DEC-018 closure record were updated; no separate per-entity FK rows were invented.

Updated counts: target dictionary **248** (108 approved +140 proposed); closure matrix **1,400**; WP-03 traceability **1,197** (140 target fields /54 target relationships); relationship register **205**; acceptance register **90**, all `NOT_STARTED`. Existing findings/dependencies/XWPs remain OPEN; WP-03 remains AUDITING/design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED.

`TST-AUD-001` and `TST-DOC-002/003` now cover the exact 15-value Audit_Logs entity discriminator, Entity_ID mapping, Request_ID correlation and blank Document Control Operation_ID behavior. The offline schema validator and its existing test assertions were aligned to the ten explicit external logical target references and updated counts. These definitions were edited but **not executed**; the 175/175 run in §17 predates these validator/test-definition changes. No runtime source, physical Document Control schema, live data, Apps Script/Sheets resource, migration, TEST, Production or deployment was changed or accessed.

Still open: proposed actor Assignment_ID provenance; Document Control field-level physical contract/review; Drive file existence/access and Project-folder ownership; zero-cost external verification feasibility and privacy/retention; migration exceptions; backup/import/export/reset and consumer parity. This addendum does not approve those items or initialize the Document Control schemas.
## 19. Actor Project Assignment provenance reconciliation — 2026-12-17

The candidate Document Control fields that record a creator, submitter, preparer, issuer, recipient-assignment author, updater or USER event actor now share one proposed provenance rule aligned with DEC-016: persist the exact `Project_Assignments.Assignment_ID` that authorized the write, matching the authenticated actor `User_ID` and entity `Project_ID`, with `Assignment_Status = ACTIVE` at write time. The caller cannot select the ID. Later deactivation does not invalidate historical provenance.

Migration may populate a candidate actor Assignment_ID only when evidence identifies that exact assignment and proves active status at the source event time. Matching the actor and Project against a currently active assignment is not historical proof. Missing or ambiguous evidence remains an unresolved migration exception with source actor snapshot/lineage preserved; no guessed mapping is allowed.

The target dictionary, relationship register, schema closure matrix, WP-03 traceability and existing TST-DOC-002/003 acceptance evidence now express this rule. These fields remain proposed logical additions; no new binding decision or physical/runtime authorization is implied. TST-DOC-002/003 remain NOT_STARTED and were not executed in this tranche.

**Next exact action:** close the proposed Drive file existence/access validation contract, then present the unresolved Project-folder ownership rule as a bounded decision. Live Drive files remain untouched.

## 20. Drive file reference validation and folder ownership — 2026-12-17

The source consumer review remains the evidence base: the current Document Control writer validates only nonblank `Drive_File_ID`; no referenced file lookup, caller access, Project-folder membership, metadata/content identity, copy, move or sharing behavior occurs in the Document Control path. The DriveApp calls found in `Code.gs` support workbook backup/import/reset, not these document references. No live Drive file was accessed.

The candidate write contract now requires exact server-side resolution at revision creation and revalidation before review submission, approval and transmittal issue. Any missing, inaccessible, trashed, ambiguous or unavailable-service result fails closed without changing the ID or mutating the file. Successful `DriveApp.getFileById` lookup proves access only for the effective executing identity; Apps Script web apps may run as the deployer or accessing user. A deployer-context lookup alone cannot establish that the authenticated Project actor can access the file. Exact access behavior must be proven under the eventual authorized deployment identity and available without added cost.

Existence/access is separate from immutable content identity: the referenced Drive file could change after review. Exact reviewed/issued content binding remains a design gap. The user selected DEC-023: every Project requires an exact designated Drive folder and Document Control file membership must be verified. DEC-024 stores that mapping in required, unique, immutable `Projects.Drive_Folder_ID`; physical field representation and nested-folder/shortcut semantics remain open. PMS-DOC-001 / DEP-063 remain OPEN. Acceptance evidence was updated; TST-DOC-002/003 remain NOT_STARTED and were not run.

Google's current Drive documentation further shows that native Workspace revisions may be merged and revision listings may be incomplete; PDF export is available but `files.export` is limited to 10 MB. A revision ID or timestamp alone does not prove exact content identity. A repeatable, size-bounded, zero-cost content digest or immutable rendition must pass authorized TEST before a Document_Revision can claim exact reviewed/issued content. If it cannot be proven, keep transitions blocked. See [Drive revision history limitations](https://developers.google.com/workspace/drive/api/guides/manage-revisions) and [Drive export limits](https://developers.google.com/workspace/drive/api/guides/manage-downloads).

Google's current documentation: [DriveApp.getFileById](https://developers.google.com/apps-script/reference/drive/drive-app) throws if the file does not exist or the executing user lacks access; [Apps Script web app execution modes](https://developers.google.com/apps-script/guides/web) distinguish deployer and accessing-user identities; [Apps Script service quotas](https://developers.google.com/apps-script/guides/services/quotas) are account-specific and may change. No service activation, consent or live Drive access was attempted.

## 21. Zero-cost external receipt verification feasibility — 2026-12-17

The candidate remains existing Apps Script web-app access plus `MailApp`, with no paid third-party provider. Google's current web-app documentation lists anonymous access as a possible configuration, but repository account/domain eligibility and admin policy are unknown. Google's MailApp quota page currently lists 100 daily recipients for consumer accounts and 1,500 for Workspace; quotas are per user and can change. This does not establish the current deploying account's available quota, cost impact, or ability to deploy anonymously. MailApp sends but cannot read inboxes; a successful send call does not establish delivery or receipt. Only a valid one-time challenge consumed by the exact external assignment may produce an accepted receipt.

No deployment settings, authorization grants, account type, MailApp quota, deliverability or live recipient were inspected. Therefore zero-cost external verification remains **UNVERIFIED and disabled by default**. TST-DOC-003 already requires anonymous-access, challenge, expiry, replay, throttling, quota-exhaustion and no-paid-fallback evidence; it remains NOT_STARTED and no TEST was run. Recheck official documentation and actual account limits during the authorized TEST readiness step.

Sources checked 2026-12-17: [Apps Script web app permissions](https://developers.google.com/apps-script/guides/web), [MailApp](https://developers.google.com/apps-script/reference/mail/mail-app), [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas).

## 22. DEC-023 designated Project Drive folder — 2026-12-17

The user approved the rule that every Project must have a designated Drive folder and that referenced Document Control files must be verified as members of that exact folder. DEC-024 selects required `Projects.Drive_Folder_ID` as the logical mapping field. DEC-025 closes membership semantics: exact, unambiguous, cycle-free parent-ID ancestry to the designated folder qualifies, including nested descendants; Drive shortcuts and third-party shortcuts are rejected as content. Missing/ambiguous mapping, inaccessible ancestry or any access/membership failure is fail-closed. No folder was created, mapped, opened, moved, shared or otherwise changed. No physical schema, runtime, migration, TEST or Production authorization follows from these decisions.

PMS-DOC-001 / DEP-063 remain OPEN pending implementation design and evidence. TST-DOC-002/003 remain NOT_STARTED and require positive nested-descendant membership fixtures plus negative outside-folder, missing/inaccessible/cyclic ancestry and shortcut/third-party-shortcut fixtures. They also require content-digest repeatability, edit detection and backup/restore parity evidence before any transition gate can be enabled.

The content identity proposal binds a fixed-format exported representation to SHA-256 and rechecks it at submission, decision and issue. This candidate remains conditional: Google states that native Workspace revision history can be merged and `revisions.list` may omit older revisions, and Workspace export is limited to 10 MB. Export stability and recovery therefore need zero-cost proof in authorized isolated TEST; otherwise affected transitions remain blocked. Sources: [Drive revisions](https://developers.google.com/workspace/drive/api/guides/manage-revisions), [Drive downloads and exports](https://developers.google.com/workspace/drive/api/guides/manage-downloads), [Drive shortcuts](https://developers.google.com/workspace/drive/api/guides/shortcuts).

## 26. DEC-024 Project Drive folder mapping field — 2026-12-17

The user delegated the storage choice to the Project Manager/technical lead. Selected one required `Projects.Drive_Folder_ID` logical field, unique across Projects and immutable after assignment. This keeps the one-to-one external resource mapping with its owning Project and avoids a separate mapping table/relationship. `Project_Drive_Folder_Registry` was considered and rejected for this bounded design because it adds schema and lifecycle structure for a single Project-owned value. DEC-024 is a logical contract amendment only. The Core Execution physical 14-table JSON/header package remains unchanged; no runtime, migration or Drive access was authorized.

The target dictionary now contains 249 fields (109 approved logical fields, including 1 not yet physically represented; 140 proposed Document Control fields). The closure matrix is 1,402 rows; WP-03 traceability is 1,199 rows (141 target field traces and 55 target relationship traces); relationship register is 206 rows. TST-DOC-002/003 cover exact mapping requiredness, uniqueness/immutability, DEC-025 ancestry/shortcut membership, content identity gates and historical unmapped exceptions; both remain NOT_STARTED. PMS-DOC-001 / DEP-063 remain OPEN.

## 23. External-recipient privacy and retention — bounded design closure — 2026-12-17

The target proposal now requires Project-scoped external identities; no global email-keyed identity or registration-existence disclosure; minimum necessary contact data; access limited to authorized internal Project users; no challenge secret/digest in API, audit, export or logs; and no automatic pruning while retention policy is unapproved. The exact retention duration, legal-hold/deletion process, anonymization and responsible privacy/records approver are open. No jurisdiction-specific legal conclusion is made. External verification remains disabled pending zero-cost and isolated TEST evidence.

## 24. Migration exception and quarantine contract — 2026-12-17

The proposal now requires staged preflight with exact source locators/IDs and preserved evidence, explicit exception codes, no guessed mapping or correction, and quarantine for rows lacking identity, Project, Drive-folder membership or event lineage proof. `LEGACY_UNRESOLVED` remains restricted to complete historical events with actor-only ambiguity. Each exception requires reviewer, timestamp, evidence and approved disposition. The concrete register artifact and retention control remain open. No migration was performed.

## 25. Backup, restore, import and export parity — 2026-12-17

The proposal distinguishes workbook backup from the externally linked Drive document content/sharing. It requires isolated TEST restore/read-back evidence, schema/count/key/reference/hash manifests, staged import with full preflight, append-only history protection, failure preservation, Project-authorized all-or-nothing export and exclusion/redaction of challenge/email data. The exact manifest structure, backup retention and approved archive/deletion lifecycle remain open. No backup/import/reset/export/restore was run; runtime remains untouched.

TST-DOC-002/003 evidence was updated to cover the privacy, migration-exception and backup/restore controls; both scenarios remain NOT_STARTED and were not executed.


## DEC-025 and content-integrity acceptance reconciliation — 2026-12-17

The current authoritative branch records DEC-023/024/025 as binding logical design. This section reconciles their approved semantics with existing acceptance coverage; it does not authorize physical schema, Drive access, migration, TEST execution or Production changes.

- **Project-folder membership:** resolve the designated folder only through the exact Project_ID → Projects.Drive_Folder_ID mapping. A real file qualifies when its exact parent-ID chain reaches that folder. Direct children and nested descendants are accepted only when every ancestor lookup succeeds and the chain is unambiguous and cycle-free. Missing/inaccessible ancestors, duplicate or ambiguous mapping, cycles and cross-Project membership fail closed.
- **Shortcut handling:** reject Drive shortcut MIME types application/vnd.google-apps.shortcut and application/vnd.google-apps.drive-sdk as document content. Do not follow a shortcut target to inherit membership from the shortcut's location. Do not move, copy, rename or change sharing on any source object.
- **Content identity:** Drive_File_ID, Drive revision ID and modified timestamp do not prove immutable content. The current candidate is SHA-256 over a fixed, explicitly selected export representation, recomputed at submission, approval and issue. Repeatability for unchanged content, edit detection, export-size limits and digest preservation through backup/restore remain to be demonstrated in authorized isolated TEST. Until then the content-identity gate remains fail-closed.
- **Migration exceptions:** preserve exact source row locator, source ID/value evidence and integrity digest. Quarantine ambiguous Project/folder membership, unresolved actor/Assignment_ID, incomplete event envelope, invalid state/time, and ambiguous recipient/receipt records. No guessed folder, actor, assignment, recipient, generated ID, normalization or fabricated event is permitted.
- **Backup/restore parity:** a workbook copy alone does not prove external Drive content or sharing is backed up. The proposed manifest records source environment/workbook, commit/schema version, ordered-header digests, per-table counts, key/reference checks, content digests and backup object readability. Isolated TEST must prove restore row/header/hash parity before any authorized migration/import.
- **Privacy/retention:** Project-scope recipient identity; minimize contact data; keep email and challenge material out of anonymous APIs, general logs and broad exports; never retain challenge secrets. No retention duration or deletion schedule is inferred. An organization-designated privacy/records authority must approve retention, legal hold, anonymization and data-subject handling before any automatic deletion or archival policy is implemented.

**Acceptance mapping:** TST-DOC-002 now explicitly includes direct-child/nested-descendant ancestry validation and shortcut MIME rejection. Its existing content-identity and migration/backup fixtures remain acceptance requirements. TST-DOC-003 retains recipient privacy, challenge-secret redaction and backup/import/reset/export preservation checks. Both remain NOT_STARTED; no test execution or gate promotion is implied.

**Unresolved authority item:** the organization has not identified an authorized privacy/records owner or approved a retention schedule. Until that owner and schedule are approved, immutable event, receipt, audit and migration-exception evidence must not be automatically pruned. This is a governance dependency, not a reason to invent a retention period.

