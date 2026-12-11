# 98 — API Dispatcher, Allowlist and Request/Response Contract Census — Pass 1

**Branch:** `audit/repository-review`  
**Related decision:** P0-D-04, Document 95  
**Related findings:** PMS-API-002, PMS-SEC-008, PMS-SEC-003, PMS-SEC-007  
**Review type:** Static source and frontend dispatcher contract review  
**Status:** First-pass reconciliation completed; per-endpoint authorization and data-scope mapping remains open.  
**Safety:** No source, spreadsheet, permission record, Script Property, trigger or deployment was changed or executed.

## 1. Scope

Reviewed:
- `Security.gs` central API allowlist, request schemas, object schemas, response schemas, request/response validators, dispatcher and authentication wrappers.
- `index.html` frontend RPC proxy and API call sites.
- `Presentation.html` frontend RPC proxy and API call sites.
- `ClientDeck.html` remains a separate public tokenized endpoint/surface per prior review.

This is static inspection. It does not prove deployment configuration, runtime reachability, Google Apps Script behavior, or that every indirect editor/trigger/integration caller has been found.

## 2. Central RPC surface — observed facts

### 2.1 Allowlist and authentication dispatch

- `PMS_API_ALLOWLIST_` contains **107** named private dashboard endpoints.
- `apiDispatch()` permits those allowlisted names plus explicit exceptions `apiLoginWithPassword`, `apiLoginWithGoogleCredential` and `apiLogout`.
- `apiDispatch()` rejects names outside that set and rejects recursive `apiDispatch`.
- Before dispatching any endpoint other than the two login endpoints and logout, it resolves the authenticated context and requires authentication.
- It sets `AUTH_CALL_TOKEN_` and clears `AUTH_CALL_TOKEN_` and `AUTH_CONTEXT_CACHE_` in a `finally` block.
- `installApiAuthenticationGuards_()` wraps every allowlisted endpoint except `apiLoginWithGoogleCredential`; each wrapper requires an authenticated context. The explicit login/logout exceptions are not in that wrapping loop.
- The source comment describes the dispatcher as the only RPC surface used by the dashboard frontend, and both inspected templates route API calls through `apiDispatchV2`.

This is a useful central authentication/allowlist boundary. It is **not yet a complete centralized authorization boundary**: individual endpoints still perform their own role/module/Project checks, direct `ctx.permissions` reads and custom role gates. The new permission resolver must be integrated without bypassing existing authentication, idempotency, request/response validation or endpoint-specific business controls.

### 2.2 Request schemas

Exact first-pass counts from `Security.gs`:
- 107 allowlisted endpoint names.
- 109 request schema entries.
- All 107 allowlisted endpoints have request schema entries.
- The two additional request schema entries are `apiLoginWithPassword` and `apiLogout`, which are explicit dispatcher exceptions rather than members of the private allowlist.
- `apiLoginWithGoogleCredential` is allowlisted and has a request schema.

Request schema coverage is therefore complete by endpoint name in the inspected source. This does not establish that each schema's argument semantics, nested object fields or domain constraints are complete; endpoint-specific schema depth requires a separate field-level review.

### 2.3 Response schemas and PMS-API-002

Exact first-pass counts:
- 100 response schema entries.
- One response schema entry is for `apiGetPublishedClientDeckByToken`, a separate public tokenized endpoint not in the private dashboard allowlist.
- Eight private allowlisted endpoints have no response schema entry:

| Endpoint | Review requirement |
|---|---|
| `apiAdminResetPassword` | Define success/failure response contract; ensure no credential or reset secret leaks. |
| `apiReconcileChangeSetJournal` | Define reconciliation result, status, evidence and conflict response contract. |
| `apiDeleteFinancialItem` | Define deletion confirmation, record identity and audit/result contract. |
| `apiDeleteProcurementItem` | Define deletion confirmation, record identity and audit/result contract. |
| `apiDeleteProjectControlRecord` | Define registry/record identity and deletion result contract. |
| `apiDeleteTeamWorkloadAssignment` | Define assignment identity and deletion result contract. |
| `apiDeleteWeeklyReport` | Define report identity and deletion result contract. |
| `apiLoginWithGoogleCredential` | Define authentication/session response contract without exposing credential or token material. |

The current `validateApiV2Response_()` explicitly returns `true` when an endpoint has no response schema. Thus a missing schema is treated as “no endpoint-specific validation”, not as an error. This confirms the existing PMS-API-002 gap. It is not proof that these endpoints return malformed data; it is a missing contract/validation control.

The two login flows should be intentionally specified as authentication contracts, not forced into ordinary Project module response semantics. `apiLogout` is also a direct dispatcher exception with no response schema; it is not in the private allowlist and is not among the eight missing allowlisted endpoints. Its response policy should be explicitly documented (for example, an intentionally minimal success result) rather than silently assumed.

## 3. Frontend API caller reconciliation

Static scan of the two HTML templates found:
- `index.html`: 96 API-like names, including the central `apiDispatchV2` transport; all actual endpoint names were either in the 107-name allowlist or the explicit `apiLoginWithPassword` / `apiLogout` dispatcher exceptions.
- `Presentation.html`: 60 API-like names, including `apiDispatchV2`; all actual endpoint names were either allowlisted or explicit dispatcher exceptions.
- No API-like frontend call was found that is outside the allowlist/dispatcher exceptions in this pass.
- Each template uses a JavaScript Proxy named `PMS_SERVER_RUN`. The Proxy intercepts property names beginning with `api`, obtains the session token (with login exceptions in index.html), and invokes `google.script.run.apiDispatchV2(endpoint, args, token, '', idempotencyKey)`.
- `index.html` handles password login/logout explicitly. `Presentation.html` uses the same generic token-bearing proxy; its visible call inventory differs because it contains a subset of workflows.

The endpoint names not directly called in a template are **not thereby unused**. They may be invoked by the other template, other Apps Script functions, menus, triggers, editor operations or integrations. No cleanup is justified by this comparison.

## 4. Important authorization-design consequences

1. The dispatcher allowlist is the inventory starting point for callable private API endpoints, but each endpoint still needs a Project/global/public scope classification.
2. A valid request schema only checks argument shape. It does not prove that the caller may access the requested Project, module, record, or action.
3. The dispatcher currently resolves authentication before the endpoint, but Project authorization is distributed across endpoint implementations. The target architecture must build a server-validated Project permission context and apply it before each protected read/write.
4. The current role-based permission map is part of the context consumed by existing endpoints. Replacing its meaning requires coordinated migration of direct consumers, not just changing `assertPermission_`.
5. Composite endpoints can call other API functions internally. A permission review must inspect both the outer endpoint and every underlying data reader; internal helper calls must not accidentally inherit a broader or unrelated Project context.
6. The idempotency wrapper calls `apiDispatch`, validates the endpoint response and records the durable result. Permission enforcement must occur within the dispatched business operation before mutation; the idempotency ledger must not be treated as authorization.
7. Public `apiGetPublishedClientDeckByToken` remains a separate token-projection route. It must not be added to Project_Assignment_Permissions or the private allowlist without a separate security design.

## 5. Endpoint groups requiring the next detailed pass

The allowlist contains a mix of:
- Authentication/session and bootstrap endpoints.
- Project Register and Project creation/update/archive endpoints.
- Five-level hierarchy, schedule, dependencies, calendar and baseline endpoints.
- Progress and weekly reporting.
- Team workload and employee directory.
- Procurement and financial operations.
- Governance, meetings, Change Requests, approvals, documents and Quality.
- EVM cost baseline, evidence, actual cost and period controls.
- Project controls, portfolio dashboards, cross-module summaries and risk views.
- Exports and Project module reports.
- PMO digest, email dispatch, digest triggers, escalations, snapshots and templates.
- Client presentation generation and presentation scope options.
- User administration.
- Database backup, template copy, import and Start Fresh operations.
- Change Set application and journal reconciliation.

Every endpoint must be assigned a target class:
1. Project-scoped configurable module/action.
2. Global Administrator-only.
3. Portfolio/cross-Project with per-Project/per-module filtering.
4. Public/share-token with separate projection rules.
5. Project-less/ambiguous, blocked for ordinary users until explicitly scoped.

Do not treat the generic module/action as sufficient for special operations. Approval separation, self-approval, record ownership, evidence validation, hierarchy ancestry, archive state, global security administration, backup/import/reset and trigger management remain additional controls.

## 6. Follow-up actions

1. Create an endpoint register for all 107 allowlisted endpoints with source location, caller, argument Project_ID source, target scope, module/action, table readers/writers, business constraints and tests.
2. Reconcile all internal API-to-API calls and helper wrappers, especially portfolio, PMO digest, alerts, schedule risk, cross-module work, Project Controls, EVM and presentation generation.
3. Define response schemas for the eight missing allowlisted endpoints and explicitly document login/logout response behavior. This is a separate API-contract work item; no source edits in this pass.
4. Review request schema depth for nested payloads and semantic validation.
5. Map all direct HTML template callers to the endpoint register and then reconcile menus, triggers, editor functions, public routes and integrations.
6. For each Project-scoped endpoint, prove that Project_ID is resolved from a trusted server-side source or validated payload and that every data read/write is filtered to that Project.
7. Update the canonical module/action/page matrix and Document 95 before implementation.
8. Preserve the existing idempotency, API request ledger, authentication wrappers and response envelope behavior during any future refactor.

## 7. Safety and current status

- This pass is source inspection only.
- No application source code or HTML was edited.
- No live permissions, spreadsheet rows, Script Properties, triggers or deployments were inspected or changed.
- No TEST runtime test was performed.
- P0-D-04 target authorization remains owner-approved but not implemented.
- PMS-API-002 remains open; the eight endpoint response-schema gaps above are now precisely identified.
- The next work remains the endpoint-by-endpoint scope and data-flow register.
