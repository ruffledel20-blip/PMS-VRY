# 94 — Earlier PMS-SEC-008 Authorization Proposal (Superseded)

**Branch:** `audit/repository-review`  
**Historical status:** Earlier recommendation; superseded by owner-approved Document 95  
**Safety:** This document records the proposal that preceded the owner's clarification. No source, live records, Script Properties or deployment was changed.

## 1. Historical recommendation

The earlier proposal recommended a two-level role model:
- Global Users role as a permission ceiling.
- Project_Assignments.Assigned_Role as a Project-specific role.
- Project_Role as descriptive only.
- Effective Project permissions as the intersection of global-role and Assigned_Role permission policies.

This was a reasonable interim recommendation based on the then-known source architecture, but it is no longer the approved target.

## 2. Owner's subsequent direction

The owner clarified and approved that:
- Only Administrator has a Global Role.
- Ordinary users should not be assigned fixed permission roles as the source of their access.
- An Administrator should manually toggle each ordinary user's module access and available functions for each Project.
- Project_Role remains descriptive and does not grant access.

## 3. Superseding target

Document 95, **Owner-Approved Administrator-Managed Project Permission Matrix**, is authoritative. It specifies:
- Trusted Administrator-only global authority.
- Explicit Project_Assignment_Permissions rows per assignment and module.
- Independent View/Create/Edit/Delete/Approve/Import/Export grants.
- Default deny when a grant is absent or ambiguous.
- No implicit grants from legacy Users.Role_Name, Assigned_Role or Project_Role.
- Central backend enforcement, page/module mapping, audit, migration and TEST gates.

## 4. Continuing findings

PMS-SEC-008 remains a confirmed static authorization mismatch. The current code derives `ctx.permissions` from Users.Role_Name/Role_ID, checks assignment membership separately, and contains direct role-based gates. The new design requires a complete caller census and controlled migration; it is not implemented.

PMS-SEC-003 identity resolution, PMS-SEC-007 duplicate role/module permission rows, PMS-DATA-021 assignment role-field synchronization, and audit attribution remain separate prerequisites.

## 5. Safety

Document 95 changes the target architecture only. It does not authorize source edits, spreadsheet changes, Script Properties changes, TEST writes, merges, production deployment or paid services. The review branch remains documentation-only.
