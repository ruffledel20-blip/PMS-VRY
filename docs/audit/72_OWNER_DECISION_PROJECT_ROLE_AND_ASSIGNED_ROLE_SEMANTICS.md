# 72 — Owner Decision: Project_Role and Assigned_Role Semantic Separation

**Decision ID:** P0-D-03  
**Decision status:** RESOLVED — owner-confirmed  
**Decision authority:** Project owner  
**Recorded on:** 2026-12-11  
**Scope:** Project_Assignments, identity/authorization contracts, user administration, project team views, access-control readers and writers.

## 1. Owner-confirmed definitions

The project owner has clarified:

- **Assigned_Role** refers to the role permission used to determine access to application modules and their functions.
- **Project_Role** refers to the person's role within the Project.

These fields represent different dimensions and must remain distinct.

## 2. Canonical interpretation

### Assigned_Role — application access role

Assigned_Role is an authorization attribute. It participates in determining which application modules and operations the assigned user may access, subject to the application's server-side permission rules and role-permission ceilings.

It must not be treated as the person's job title, discipline, responsibility or position within the Project.

The canonical dictionary must map its stored values to the existing controlled application access-role vocabulary and the relevant Role_Permissions contract. Do not invent new access roles or change the existing role ceilings during this documentation decision.

### Project_Role — project team role

Project_Role describes the person's function or position in the context of a particular Project. Examples might include Project Manager, Site Engineer, Planner or Quantity Surveyor, but the allowed list must be inventoried from existing source/UI/data evidence before it is standardized.

It is project-scoped descriptive/operational information. It must not independently grant application module permissions.

## 3. Required implementation and data-contract consequences

1. Preserve both fields in Project_Assignments and in all compatible APIs and exports.
2. Define separate semantic types, validation rules and controlled vocabularies for the two fields.
3. Assigned_Role must resolve through the application authorization role model; do not use Project_Role as a fallback for authorization.
4. Project_Role must be read and displayed as the user's project function; do not use it as a fallback for module access.
5. Changing Assigned_Role must not silently change Project_Role. Changing Project_Role must not silently change Assigned_Role.
6. User administration and project assignment workflows must make the two meanings clear in labels, help text and validation.
7. Existing rows must be inventoried before any normalization. Preserve historical values and use explicit mappings; do not mass-rewrite either field based on assumptions.
8. Authorization readers must use the authoritative access-role source consistently. The current code path that writes both fields from the user's global role must be reviewed and corrected in a TEST-only implementation plan; this decision does not authorize code or data changes.
9. Add tests proving that project-function changes cannot grant module access and access-role changes cannot rewrite project-function data.
10. Audit logs should capture changes to both fields independently and identify which field changed.

## 4. Relationship to existing findings

- **PMS-SEC-003:** remains OPEN. The User_ID OR email matching defect is separate from this role-definition decision and still requires User_ID-authoritative resolution.
- **PMS-SEC-007:** remains OPEN. Duplicate Role_Name/Module_Name permission rows still require deterministic validation.
- **PMS-AUDIT-002 / PMS-AUDIT-003:** remain OPEN. Audit identity completeness and central redaction/size controls are unaffected.
- **P0-D-03:** closed by this owner clarification. The previous unresolved question is no longer an owner decision blocker.

## 5. Change boundary

This is a semantic decision and documentation update only. It does not authorize:
- Updating Project_Assignments rows;
- Changing Role_Permissions or role ceilings;
- Changing user roles or project functions;
- Changing API authorization logic or UI labels;
- Running migrations, imports, resets, setup functions or deployments.

Any implementation must follow the established isolated TEST, backup/restore, regression and explicit approval gates.

## 6. Acceptance criteria for future implementation

- The data dictionary defines Assigned_Role and Project_Role separately.
- Every authorization decision is traceable to Assigned_Role (or the explicitly approved authoritative access-role source), never Project_Role.
- Project team displays and reports use Project_Role for the person's project function.
- Assignment create/update/read/export/import paths preserve both values independently.
- No cross-field fallback or synchronization silently overwrites one with the other.
- Tests cover independent updates, authorization outcomes and legacy compatibility.

**Disposition:** P0-D-03 RESOLVED. Proceed with the remaining Project Register and execution hierarchy review using these definitions.
