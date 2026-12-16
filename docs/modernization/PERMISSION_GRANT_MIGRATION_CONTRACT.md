# Permission Grant Migration Contract — Design Baseline

**Status:** DESIGN BASELINE — NO GRANT MIGRATION AUTHORIZED  
**Authority:** DEC-008, DEC-009, DEC-013, DEC-014, DEC-016, DEC-017, DEC-019  
**Applicability evidence:** `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` §57  
**Canonical matrix:** `CANONICAL_RESOURCE_ACTION_APPLICABILITY_MATRIX.csv`

## 1. Purpose and boundary

This contract separates (a) whether an action is applicable to a canonical resource from (b) whether a particular Project Assignment is granted that action. The 28-resource × nine-action applicability matrix contains 252 explicit cells and is binding target authorization design under DEC-019. The 14-row PMO endpoint disposition is also binding under DEC-019. These decisions define applicability and endpoint mapping only: no matrix cell or PMO disposition row grants a user access or creates a Permission_Grants row.

The target grant identity is the approved logical triple `Assignment_ID + Resource_Key + Action_Key`. A grant is effective only through one exact, active Project Assignment whose User_ID matches the authenticated principal and whose Project_ID matches the requested active Project. Role labels and role snapshots are descriptive only. Trusted Administrator global authority remains identity-derived and outside assignment grants.

## 2. Applicability semantics

- `S`: source-supported action, eligible for an explicit Assignment-scoped grant, subject to Project scope and all independent record safeguards.
- `C`: conditionally eligible; the exact record type/state and operation semantics must be validated before grant evaluation.
- `A`: trusted-Administrator-only; never represented as an ordinary Project Assignment grant.
- `SYS`: system-generated operation only; never represented as an ordinary user grant.
- `N`: unsupported; deny by default. No implicit applicability from the global action vocabulary.

Only `S` and `C` cells can be candidates for explicit assignment grants. A candidate is not an entitlement. `A`, `SYS` and `N` are non-grantable in the assignment grant model.

Conditional safeguards:
- Schedule dependency Delete means soft deactivation from the active graph; preserve the historical edge and audit event.
- Deliverables Approve is required for approval outcomes.
- Approvals Delete is limited to eligible Project Approval registry records and never deletes Change Approval workflow stages.
- Document Control Delete excludes approved revisions and is subject to Change Set per-operation preauthorization.
- Quality Management Delete excludes accepted inspections and Quality Acceptance evidence; it does not authorize deleting NCR, Quality Action or Acceptance records.
- Project Schedule Approve applies to baseline capture; no separate Create action is evidenced.
- Gantt quick updates are Activity Edit because they mutate Activity records.

## 3. Fail-closed grant resolution

1. Resolve the authenticated stable User_ID from the trusted session.
2. Resolve exactly one Project Assignment matching User_ID and requested Project_ID; require Assignment_Status = ACTIVE and all independent User/Project lifecycle checks.
3. Resolve exactly one grant for the exact Assignment_ID, Resource_Key and Action_Key.
4. Require the resource/action cell to be S or C and the operation to satisfy all C conditions.
5. Require an explicit Boolean `Is_Allowed = true`; missing, false, malformed, duplicate or unknown values deny.
6. Enforce record ownership, Project ancestry, active/archived state, approval segregation, reference integrity, trusted system safeguards and source-resource preauthorization independently.
7. A grant on one Project Assignment never implies a grant on another. Role changes do not alter grants. A new assignment begins with no grants.

Duplicate assignment/resource/action identities are integrity failures and deny the affected grant; never use first-row-wins or last-row-wins. No role ceiling, missing-row inheritance, alias fallback, broad resource fan-out or Edit-to-Archive/Restore translation is allowed.

## 4. Source permission evidence and migration classification

The uploaded sample workbook contains 189 source permission rows (seven roles × 27 source resource labels), with unique source Permission_ID and role/resource pairs and strict 0/1 values. It contains only one active Administrator Project Assignment. It does not establish assignment-level grants for non-Administrator users and is not proof that its contents are identical to any live environment snapshot.

The prior read-only comparison of 22 exact-name source resource rows for the six non-Administrator roles classified 324 S candidate cells, 147 N unsupported cells, six A trusted-Administrator-only cells and 12 C conditional cells. These are action-applicability classifications, not target grants. Every S candidate still requires exact Assignment_ID and Project scope evidence. The five source-only resource rows contain 35 role/resource combinations and remain unresolved at endpoint/action level.

Source-only resource decomposition:
- `WBS_Structure`: spans Modules, Activities, Tasks and Sub_Tasks. No blanket fan-out. Resolve the specific source endpoint/record type to its canonical target resource and separately evaluate each action.
- `Schedule_Activities`: candidate mapping to Activities; dependency-edge changes also require Schedule_Dependencies.
- `Dependencies`: candidate mapping to Schedule_Dependencies; Activity dependency edits also require Activities; Delete is conditional soft deactivation.
- `Gantt_Chart`: candidate mapping to Project_Schedule.
- `WBS_Schedule`: composite/multi-resource source gate, not a one-to-one target resource. Resolve every endpoint and included data source. Composite reads/exports require complete source-specific preauthorization; never translate it into one broad Project_Schedule grant.
- Other source aliases and display labels are migration evidence only; canonical target keys must be the DEC-014 resource keys.

## 5. Deterministic migration controls

Before any environment migration:
- Capture an immutable, timestamped source snapshot and cryptographic fingerprint of the exact source rows and headers.
- Parse only strict Boolean encodings explicitly permitted by the source contract; preserve raw values. Invalid/blank/unknown values become exceptions, not false/true guesses.
- Preserve source Permission_ID, source role/resource labels, all seven raw action values, source row position and provenance in migration evidence.
- Classify each source row as exact canonical candidate, decomposed source-only candidate, unsupported, Administrator-only, conditional, duplicate, malformed or unresolved.
- Require an explicit reviewed mapping from source evidence to one exact Project Assignment, canonical Resource_Key and applicable Action_Key. Role-name equality alone is never sufficient.
- Do not fan a role/resource row out to every user or Project Assignment with the same role. Do not seed non-Administrator grants from the current role matrix or from a single sample Administrator assignment.
- Keep unresolved rows in a quarantine/exception report with reason, evidence and resolution owner. No silent drops, inferred identities, guessed mappings or automatic grant expansion.
- Apply any future migration only to an isolated TEST snapshot after the mapping is approved; reconcile source-to-target counts, uniqueness, Project/User FK integrity, applicable-action coverage, explicit grant values and exception totals. Production requires separate explicit authorization after TEST acceptance.

## 6. Remaining permission migration prerequisites

The physical grant design is no longer an open decision: DEC-017 approves the first-slice `Permission_Grants` natural key `(Assignment_ID, Resource_Key, Action_Key)`, strict Boolean `Is_Allowed`, versioning and append-only `Permission_Grant_Events`. DEC-019 binds the 252 applicability cells and the 14-row PMO endpoint disposition. Do not reopen these contracts absent contradictory evidence.

The remaining migration prerequisites are:
- Complete endpoint-level source decomposition for the 35 source-only role/resource combinations and verify exact source-to-canonical resource/action mapping for the 22 exact-name source resources. DEC-019's target applicability matrix does not by itself prove how each legacy source row maps.
- Obtain independently identified, read-only source snapshots that contain exact `Assignment_ID`, `User_ID`, `Project_ID`, active assignment lifecycle and source permission rows. The sample workbook's single active Administrator assignment cannot establish non-Administrator grant identities.
- Map each eligible source permission cell to exactly one Assignment_ID, canonical Resource_Key and applicable Action_Key. No role-based fan-out, email-only matching, implicit default grant or inferred Assignment is allowed.
- Preserve source Permission_ID, raw role/resource labels, all seven raw action values, source row identity and snapshot fingerprint. Duplicate, malformed, unsupported, conditional or ambiguous values remain explicit migration exceptions.
- Reconcile grant event history and audit attribution in the migration batch; verify target grant uniqueness, Assignment/User/Project FKs, applicability and explicit Boolean values before any target grant is usable.
- Execute the linked security acceptance scenarios in an authorized isolated TEST environment before any Production migration. No Production change is authorized.

## 7. Evidence and status

This document records migration prerequisites under the binding DEC-008/009/013/014/016/017/019 design. It does not create role grants, authorize a migration, claim closure of assignment-specific source-mapping dependencies, promote any test, initialize a physical schema, connect a live spreadsheet or modify TEST/DEVELOP/Production. All registered acceptance scenarios remain NOT_STARTED.
