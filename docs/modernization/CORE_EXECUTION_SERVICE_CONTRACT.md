# Core Execution Vertical Slice — Service Authorization Contract

**Status:** ISOLATED PURE SERVICE FACADE — NOT CONNECTED TO LIVE AUTHENTICATION, SHEETS OR RPC ENDPOINTS  
**Date:** 2026-12-16  
**Scope:** Five hierarchy entities; Assignment_ID-scoped authorization; repository boundary.

## 1. Purpose

`CoreExecutionService.gs` composes the pure domain kernel and repository interface. It is a testable service boundary, not an Apps Script endpoint and not an authorization deployment. Its dependencies must be supplied by trusted server-side code during a future integration.

## 2. Server-only dependencies

The factory requires:
- `resolveActor()`: resolves an authenticated stable User_ID, email and trusted-Administrator flag from the server's authenticated session and trusted-identity configuration. It must never read these authority fields from browser payloads.
- `listAssignments(userId, projectId)`: returns all assignment evidence relevant to that actor and Project, including duplicates/inactive rows needed to detect ambiguity. It must not silently deduplicate.
- `listGrants(assignmentIds, resource, action)`: returns every matching grant row, including duplicates. Missing grant is deny.
- `isActionApplicable(resource, action)`: consults the governed resource/action applicability registry. Missing policy or a non-applicable pair must fail closed. The service does not invent applicability from the role or from the action whitelist.
- `repository`: implementation of the domain-facing repository interface.

The service requires `authenticated === true` and a nonblank server-resolved User_ID on every operation. The trusted-Administrator flag is copied only from `resolveActor()`. Browser-provided `actorId`, role, assignment, grant or Administrator fields are ignored.

## 3. Authorization sequence

For every operation:
1. Resolve the current authenticated actor anew; do not reuse browser identity or a cached role grant.
2. Resolve the record's Project scope from stored data for reads/updates/archive/restore. For child creation, use the requested Project scope and let the repository validate the typed parent chain before commit.
3. Check the resource/action pair against the governed applicability registry. Unknown or non-applicable pairs fail closed.
4. For trusted Administrator, apply the binding global authority and system-administration safeguards.
5. Otherwise resolve active Assignment_ID evidence for the exact authenticated User_ID and Project_ID. Require exactly one.
6. Resolve explicit grants for that Assignment_ID, canonical Resource_Key and Action_Key. Require exactly one row with strict `Is_Allowed === true`.
7. Only then call the repository. The repository independently revalidates typed identity, Project ancestry, lifecycle and expected version.

The role label is never consulted. No permission is inferred from Project_Role, Assigned_Role or a role-ceiling table.

## 4. Operation mapping

| Service operation | Resource/action | Required checks |
|---|---|---|
| `get(entity, id)` | Entity resource / view | Authenticate first; resolve stored Project scope; applicability; Assignment/grant or trusted Administrator |
| `listByProject(entity, projectId)` | Entity resource / view | Authenticate; Project must exist; applicability; Assignment/grant or trusted Administrator |
| `create(Project)` | Projects / create | Trusted Administrator only; no automatic Project Assignment or grant creation |
| `create(child)` | Child resource / create | Exact Project Assignment grant; repository validates active Project and immediate parent |
| `update(entity)` | Entity resource / edit | Resolve stored Project scope; grant; immutable ID/Project/parent; expected version |
| `archive(entity)` | Entity resource / archive | Separate archive grant; active-child and expected-version checks |
| `restore(entity)` | Entity resource / restore | Separate restore grant; active-parent and expected-version checks |

There is no physical Delete operation in this first slice.

## 5. Idempotency and actor evidence

The service deliberately overwrites the repository request actor with the server-resolved User_ID. A browser-supplied actor ID cannot influence the audit record. A request key is forwarded as a correlation/idempotency key; the repository rejects reuse with a different payload and returns the prior result for an identical completed retry.

Authorization is performed before repository replay. A previously authorized request does not bypass a later revoked grant or inactive assignment.

## 6. Test boundary

`tests/core_execution_service.test.js` uses synthetic server resolvers, assignments, grants and an in-memory repository. It covers explicit grant allow/deny, duplicate/ambiguous evidence, non-Administrator Project-create denial, trusted-Administrator Project creation without assignment fan-out, view/edit/archive/restore checks, cross-Project denial, identity re-resolution, action-applicability fail-closed behavior and idempotent retries.

**Evidence:** 13/13 committed service tests passed in an isolated V8 harness with test/assert shims. The 10 repository and 17 domain tests also passed in isolated V8 harnesses. These are not native Node, Apps Script, Google Sheets, UI, migration or registered programme acceptance tests.

## 7. Integration is still blocked

Before connecting this facade to Apps Script:
- approve the physical field/relationship contract and version strategy;
- implement a real Sheets repository with lock-time re-read, write-ahead journal, exact postcondition checks and guarded compensation;
- map existing API Request Ledger / Change Set Journal fields and state transitions under DEC-012;
- implement trusted server-side identity, Assignment and grant providers using the approved physical contract;
- supply the governed resource/action applicability registry;
- replace existing permission resolver and Project create side effect without dual-write;
- integrate the canonical UI and validate the complete vertical slice in TEST before Production.

No source endpoint, authorization helper, UI, sheet, live data or deployment was changed by this service-facade tranche.
