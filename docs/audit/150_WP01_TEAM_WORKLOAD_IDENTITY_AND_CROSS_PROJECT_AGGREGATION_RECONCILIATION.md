# 150 — WP-01 Team Workload Identity and Cross-Project Aggregation Reconciliation

**Branch:** audit/repository-review  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Review type:** Read-only workload writer, directory, resource roll-up, dashboard, PMO and UI parity review  
**Related documents:** 83, 91, 95, 96, 102, 131, 137, 139, 149  
**Status:** Static source review; no implementation, schema approval, migration or runtime execution  
**Safety:** No live workload records, user identities, spreadsheets, Apps Script projects, Script Properties, triggers, deployments, TEST or Production resources were accessed or changed.

## 1. Purpose and sources

This pass examines Team_Workload because its identity and cross-Project allocation roll-ups influence resource capacity, portfolio dashboards and PMO alerts. The existing field dictionary correctly distinguishes Employee_ID from Employee_Name and Project_Assignments membership, but the source consumers require closer reconciliation.

Sources inspected:
- DatabaseSchemaManifest.gs — Team_Workload field declaration (19 fields).
- Code.gs — apiGetProjectReferenceNames, apiGetProjectEmployeeDirectory, apiGetTeamWorkloadData, apiSaveTeamWorkloadAssignment, apiDeleteTeamWorkloadAssignment, apiGetExecutiveDashboardData, PMO threshold digest, module report export.
- index.html and Presentation.html — matching Team Workload form and edit payload.
- Existing contract Documents 83, 91, 96, 102 and 137.

Source blob SHAs:
- DatabaseSchemaManifest.gs: 39c38170a057ff4df22b498095b140a82f4f58dd
- Code.gs: 0531ce3706fa77fa894a5bec81caea1532874b84
- index.html: 99db8255043f6a05628e4c6732a2efb227a7a30f
- Presentation.html: 532129a64ec145e9335c2243fecc9a6356a529ba

## 2. Current workload writer and record contract

The save endpoint:
- Requires Team_Workload create/edit permission for the supplied Project.
- Requires an active Project.
- On update, resolves Assignment_ID and checks Assigned_Project_ID ownership.
- Requires Employee_Name, but Employee_ID is optional and accepted as trimmed free text.
- Accepts Workload_Allocation_Pct as any nonnegative number; blank is retained as blank.
- Stores Position, Department_Or_Team and scope descriptions as free text.
- Stores Assigned_Project_ID from the server-supplied Project context.
- Validates an optional Main_WBS_ID against the same Project and rejects an archived Module.
- Defaults Assignment_Status to Active but does not enforce a workload-specific status catalogue or transition state machine in this writer.
- Uses ScriptLock and the audited save helper.

The form in both HTML templates submits Employee_ID and Employee_Name independently. No stable User_ID is sent or resolved by this workflow. This is consistent with the unresolved Employee_ID semantics in Document 83 and must not be silently mapped to Users.User_ID during migration.

## 3. New finding

### PMS-WKR-002 — Workload aggregation uses Employee_Name as an identity fallback

**Priority:** P2  
**Status:** New source-confirmed aggregation integrity defect.

The source contains multiple identity-key strategies:
- Project employee directory groups rows by lowercased Employee_Name and keeps the first Employee_ID/Position encountered for that name.
- Team Workload resource roll-up uses (Employee_ID || Employee_Name).toLowerCase() as the employee aggregation key.
- Executive Dashboard resource aggregation uses the same Employee_ID-or-Employee_Name fallback.
- PMO threshold digest also uses the same fallback.

When Employee_ID is blank, two different people with the same display name are treated as one person. Their allocations may be added together, creating false over-allocation alerts. Conversely, inconsistent Employee_ID values for the same real person can split that person's workload and understate total allocation. The employee directory can also collapse distinct same-name people into one entry and retain whichever ID appears first.

**Impact:**
- Resource utilization and capacity reporting can be materially inaccurate.
- Over-allocation alerts may be false positives or false negatives.
- Project employee selectors may hide distinct people with identical names.
- The result is not deterministic as a person identity contract when source row order changes.

**Recommended target rule:**
1. Define one authoritative internal Employee/User identity key. If workload resources are always application users, use stable Users.User_ID. If external resources are permitted, introduce a separately governed external resource identity with an immutable ID and explicit resource type.
2. Employee_Name remains a display snapshot only and must never be an aggregation key.
3. Do not infer that legacy Employee_ID equals Users.User_ID without an explicit source reconciliation and collision analysis.
4. Classify legacy rows with blank, duplicate, conflicting or unresolved Employee_ID as incomplete/ambiguous; suppress person-level totals and over-allocation conclusions for affected identities rather than merging by name.
5. Update the directory, project roll-up, Executive Dashboard and PMO digest to use the same canonical identity resolver.
6. Add offline tests for same-name distinct people, one person with inconsistent IDs, blank IDs, case/whitespace normalization, external resources, and incomplete allocation rows.

This is a new finding distinct from the unresolved field semantics in Document 83: it identifies the concrete current consumer behavior and its impact.

## 4. Cross-Project authorization contract

The current apiGetTeamWorkloadData endpoint:
- Requires Team_Workload.view for the selected Project.
- Builds visibleProjectIds from active Project membership (assignedProjectIds), not from a per-Project Team_Workload.view decision.
- Builds the cross-Project resourceRollup from all workload rows whose Assigned_Project_ID is in that membership set.
- Returns each resource's assignments across those visible Projects.

This is a documented target-architecture requirement, not a new finding in this pass. Under owner-approved Document 95, Project membership alone is not a module grant. The target resolver must evaluate Team_Workload.view separately for every Project contributing to a cross-Project resource roll-up. A grant in Project A must not expose workload details from Project B merely because the user is assigned to both. Aggregate-only disclosure, if ever required, must be explicitly designed and approved rather than inferred.

The same per-Project grant rule must be applied to Executive Dashboard and PMO threshold consumers. The selected Project's module grant must not be reused as blanket authority for every other assigned Project.

## 5. Status, allocation and date contract

No new finding is raised for the following existing dictionary gaps, but the source review confirms they remain open:
- Workload Allocation currently accepts nonnegative decimals without a writer-side maximum; the UI's 0–200 range and over-100 alert semantics remain governed by PMS-DATA-009 / Document 83.
- Assignment_Status is stored as trimmed text/default Active; exact allowed values and transition rules need a shared server-side catalogue.
- Assignment_Start_Date and Assignment_End_Date are trimmed strings; strict date-only validation and end-before-start rules remain open.
- Main_WBS_ID is a legacy Module reference and must migrate to canonical Module_ID with same-Project ancestry.
- Record_Revision, Change_Set_ID and Change_Request_ID must remain protected server-owned Change Set fields; the generic workload writer's handling of these fields must be reconciled with the Change Set adapter contract.

## 6. UI and reporting parity

- index.html and Presentation.html submit the same visible Employee_ID, Employee_Name, allocation, dates, status, Project and Module values in the reviewed form functions.
- The Project employee directory is a separate read endpoint; it groups by display name, while the reference-name endpoint groups by Employee_ID. These two endpoints therefore do not currently share one identity key contract.
- Module report export requires Team_Workload export permission and filters by Assigned_Project_ID, then checks unique Assignment_ID values.
- Executive Dashboard and PMO digest calculate cross-Project resource utilization and over-allocation from Employee_ID-or-Employee_Name keys.
- Preserve incomplete-allocation semantics: missing allocation must suppress a definitive over-allocation conclusion rather than silently count as zero.

## 7. Migration and test requirements

- Preserve Assignment_ID, Assigned_Project_ID and Main_WBS_ID legacy values in the migration source.
- Resolve Employee_ID through an explicit crosswalk; never globally rename Employee_ID to User_ID.
- Preserve Employee_Name, Position and Department_Or_Team as historical snapshots even when a canonical resource identity is added.
- Reconcile duplicate and same-name records before person-level roll-ups.
- Ensure cross-Project aggregates use only Projects where the user has the corresponding module grant.
- Test same-name collision, conflicting employee IDs, membership without module grant, different module grants across Projects, missing allocation, >100% allocation and archived Projects.
- Preserve audit, lock, ownership, report-export and rollback controls.

## 8. Existing findings and WP-01 status

Existing findings retained without duplication:
- PMS-DATA-009 — workload allocation range/over-allocation semantics.
- PMS-SEC-008 / WBS-R-010 — target Project-scoped authorization resolver.
- WBS-R-027 — fail-closed environment database target.
- Existing workload identity contract in Document 83 and per-Project module filtering requirements in Documents 96, 102 and 137.

New finding: PMS-WKR-002 (P2).

WP-01 remains OPEN. This pass does not complete the remaining table-by-table dictionary, nested JSON contracts, complete source-tree caller census, canonical JSON schema/generator, TEST isolation verification, offline tests, authorized TEST migration/rollback rehearsal or formal WP-01 closure review.

**Safety confirmation:** Static repository inspection only. No source, manifest, spreadsheet data, Script Properties, Apps Script project, trigger, deployment, TEST or Production resource was modified or executed.
