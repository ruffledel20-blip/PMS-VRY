# API Gateway Response Contracts and Idempotency Exception Review

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Reviewed ref:** `audit/repository-review`  
**Review type:** Read-only static contract inventory  
**Status:** Preliminary; runtime API calls were not made.

## 1. Scope and method

Reviewed the API allowlist, request schemas, object-field schemas, response schemas, and durable idempotency endpoint list in `Security.gs`. Counts below are static source counts from the reviewed branch, not runtime endpoint invocation counts.

## 2. Contract coverage snapshot

| Contract inventory | Static count |
|---|---:|
| Private API allowlist | 107 |
| Request schema keys | 109 |
| Response schema keys | 100 |
| Durable idempotency endpoint keys | 60 |
| Allowlisted endpoints with a request schema | 107 of 107 |
| Allowlisted endpoints without a response schema | 8 |
| Response schema keys outside private allowlist | 1 |

The one response-schema key outside the private allowlist is `apiGetPublishedClientDeckByToken`, which is intentionally a public tokenized route handled outside the private dashboard API namespace. It should be documented as a separate public contract rather than counted as a private allowlist endpoint.

The request-schema count includes authentication/session schema entries in addition to the private allowlist.

## 3. PMS-API-002 — Eight allowlisted endpoints have no declared response schema

- **Severity:** Medium (API contract consistency and regression detection).
- **Location:** `Security.gs`, `API_V2_RESPONSE_SCHEMAS_` and `validateApiV2Response_()`.
- **Observation:** The response validator returns `true` when an endpoint has no response schema. Static comparison found these allowlisted endpoints without a declared response schema:
  - `apiAdminResetPassword`
  - `apiReconcileChangeSetJournal`
  - `apiDeleteFinancialItem`
  - `apiDeleteProcurementItem`
  - `apiDeleteProjectControlRecord`
  - `apiDeleteTeamWorkloadAssignment`
  - `apiDeleteWeeklyReport`
  - `apiLoginWithGoogleCredential`
- **Potential impact:** These endpoints can return a legacy success payload without endpoint-specific shape validation. The gateway still performs general success/failure wrapping, but cannot detect endpoint-specific missing or mistyped fields for these responses.
- **Recommendation:** For each endpoint, define a response contract or explicitly classify it as a no-payload/legacy response with a documented reason. Deletion endpoints should specify the success marker and deleted record identity (where returned); journal reconciliation should specify replay/reconciliation result fields; password reset should specify only non-secret outcome fields; Google login should specify the expected session/context result without exposing credentials or tokens.
- **Verification:** Add static coverage test: every private allowlisted endpoint must have a response contract or an explicit reviewed exemption. Add unit tests for missing fields and wrong field types. Do not log or return passwords, bearer tokens, credential payloads, or raw authentication secrets.
- **Status:** Confirmed static contract-coverage gap; runtime impact not tested.

## 4. Durable idempotency coverage and exceptions

The gateway declares 60 durable-idempotency endpoints. The remaining mutation-shaped endpoints need explicit classification rather than automatic inclusion. The static difference includes:

| Endpoint | Initial classification question |
|---|---|
| `apiApplyApprovedChangeSet` | Does its internal change-set journal already guarantee replay safety for the same approved change set? Confirm duplicate execution and partial-recovery behavior. |
| `apiCreateDatabaseBackupCopy` | Copy creation is naturally non-idempotent unless keyed request replay returns the original backup. Decide whether retries may create multiple copies. |
| `apiCreateDatabaseTemplateCopy` | Same duplicate-copy question; document intentional behavior or add a safe request key. |
| `apiCreateUser` | Check unique identity constraints and whether retry returns the existing user or creates a duplicate. |
| `apiDispatchPmoDigestEmail` | Sending email is an external side effect; retry protection must prevent duplicate messages after ambiguous outcomes. |
| `apiImportDatabaseFromGoogleSheet` | Destructive/bulk mutation; require a dry-run and explicit TEST-only destination guard. Idempotency alone does not make an unsafe destination safe. |
| `apiSaveProjectWbsDepth` | Likely a configuration set operation; determine whether same-value retries are safe and whether concurrent changes need a version check. |
| `apiToggleUserStatus` | A toggle is inherently non-idempotent; consider replacing with an explicit set-active-state command, but preserve compatibility until all callers are migrated. |
| `apiUpdateUser` | Confirm update semantics, version/concurrency protection, and safe retry behavior. |

The above list is an exception-review queue, not a claim that all nine endpoints are defective. The existing idempotency mechanism is opt-in; legacy callers without a key continue through the legacy dispatch path. Some operations intentionally require bespoke replay or transaction handling.

### Required policy table

For every mutating endpoint, the canonical API contract should declare one of:

1. **Durable keyed idempotency** — same actor, endpoint, project, and key plus same payload returns the stored result; different payload with same key conflicts.
2. **Domain-level replay protection** — a specific immutable business identity/journal/fingerprint prevents duplicate application.
3. **Explicitly non-idempotent external side effect** — retry behavior, ambiguous outcome recovery, and operator reconciliation are documented.
4. **Read-only** — no mutation or external side effect.

Every exception must have an owner, rationale, retry behavior, and test.

## 5. Existing positive controls observed

- Request schemas exist for all 107 private allowlisted endpoints.
- The gateway validates request argument count and declared primitive types.
- Nested object schemas are used for many write APIs.
- Durable idempotency scopes by actor, endpoint, project, and normalized key, with a canonical payload fingerprint.
- Reusing the same key with a different payload is designed to conflict.
- Idempotency ledger rows have status, timestamps, expiry, and bounded cleanup.
- The gateway wraps legacy results in a versioned envelope and normalizes errors to a controlled set of codes.
- The endpoint allowlist prevents arbitrary global-function invocation through the dispatcher.
- Authentication guards are installed for allowlisted API functions, with login handling treated specially.

These are static design observations, not a successful runtime security test.

## 6. Required tests and next steps

1. Add a free static test for allowlist/request-schema parity.
2. Add response-schema parity or explicit exemption parity.
3. Add duplicate object-schema-key detection (the previously recorded `PMS-API-001`).
4. Add mutation-policy coverage for every mutating endpoint, including the nine exceptions above.
5. Test same-key/same-payload replay, same-key/different-payload conflict, actor separation, project separation, expired entries, failed operations, and ambiguous external side effects.
6. Verify no response schema or error details leak passwords, tokens, credentials, or private Script Property values.
7. Keep import/reset/backup endpoints TEST-only and separately guarded; idempotency is not a substitute for environment isolation.

**No API endpoint was invoked and no application code, spreadsheet, property, or deployment was changed.**


## 5. Focused follow-up classification

A focused read-only inspection of selected endpoint implementations is recorded in [35 — API Mutation Retry Semantics — Focused Follow-up](35_API_MUTATION_RETRY_SEMANTICS_REVIEW.md).

The earlier exception queue needs these corrections:
- `apiApplyApprovedChangeSet` has domain-level replay protection through a locked, fingerprinted Change Set Journal.
- `apiToggleUserStatus` takes an explicit Boolean `setActive` target; it does not flip the current state. Repeating the target does not invert the account state, although timestamp, audit, and revocation side effects require TEST verification.
- `apiSaveProjectWbsDepth` currently returns a fixed-depth compatibility response and has no visible write.
- `apiDispatchPmoDigestEmail` sends email before audit persistence and has no visible durable duplicate-send guard. This is tracked as **PMS-API-004**.
- `apiCreateUser` checks identity uniqueness and performs compensation, but a retry after an ambiguous successful response is not shown to replay the original success result.

These are source-level classifications only. No endpoint was invoked.


The focused review was extended to `apiCreateDatabaseTemplateCopy` and `apiUpdateUser`: template-copy creation is intentionally non-idempotent artifact creation; user update is a locked state update with rollback and identity checks, but original-response replay is not established. Raw references to selected endpoints occur in both `index.html` and `Presentation.html`; occurrence counts are not a completed caller trace. See document 35.


## 7. Contract parity and mutation retry follow-up

Document [44 — API Gateway Contract Parity and Mutation Retry Policy Census](44_API_GATEWAY_CONTRACT_PARITY_AND_MUTATION_RETRY_POLICY_CENSUS.md) reconciles the inspected gateway's request schema, response schema, and durable idempotency allowlist counts. It identifies the explicit login/logout response-schema policy question, retains PMS-API-002 as the owner of missing response contracts, and records free static parity tests. It also consolidates the nine bespoke mutation retry classifications from document 35. No endpoint was invoked and no code was changed.
