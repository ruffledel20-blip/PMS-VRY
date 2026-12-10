# API Failure Envelope and Idempotency Boundary Review

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Reviewed source ref:** `main`  
**Review branch:** `audit/repository-review`  
**Review type:** Read-only static control-flow review  
**Status:** Preliminary; runtime endpoint behavior was not exercised.

## 1. Scope

Reviewed the response-validation and dispatch sequence in `Security.gs`, including `validateApiV2Response_()`, `apiDispatchV2()`, `apiDispatch()`, and the keyed mutation path `dispatchIdempotentMutationV2_()`.

No API endpoint was invoked. No spreadsheet, Script Property, trigger, or deployment was accessed or changed.

## 2. PMS-API-003 — Endpoint response validation can intercept legacy failure payloads before gateway normalization

- **Severity:** Medium (conditional compatibility and retry-state risk).
- **Location:** `Security.gs`, `validateApiV2Response_()`, `apiDispatchV2()`, and `dispatchIdempotentMutationV2_()`.
- **Static observation:**
  1. `validateApiV2Response_()` requires a schema-covered response to be an object with `data.success === true`; otherwise it throws a `TypeError`.
  2. In `apiDispatchV2()`, endpoint response validation runs immediately after `apiDispatch()` returns and before the subsequent branch that explicitly recognizes and normalizes legacy objects with `success === false`.
  3. In `dispatchIdempotentMutationV2_()`, the endpoint response is validated after the business function returns. Any thrown validation error enters the same catch/recovery path used for uncertain mutation outcomes and can move the durable ledger row to `INDETERMINATE`.
- **Conditional impact:** If a schema-covered endpoint returns a legacy failure object such as `{ success: false, ... }` rather than throwing an exception, validation can replace the intended business error with a malformed-success error. For a keyed mutation, the request may then be recorded as `INDETERMINATE` and automatic replay blocked, even where the business function returned a known failure result. This risk is conditional because this static review did not establish which current endpoints actually return that legacy shape.
- **Recommended correction:** Make response validation explicitly distinguish success and failure envelopes. Validate the success payload against the endpoint schema only when success is true; validate failure payloads against the common error contract and preserve the original error code/message. In the idempotency path, distinguish a known, returned business failure from an uncertain exception after a mutation may have run. Do not mark a request indeterminate solely because a known failure envelope does not match a success schema.
- **Required tests:** For representative schema-covered read and mutation endpoints, test valid success, valid legacy failure return, thrown validation/business error, and malformed response. For keyed mutations, prove: (a) a known pre-mutation business rejection does not become an indeterminate completed mutation; (b) an exception after a possible write remains safely blocked pending reconciliation; (c) same-key replay behavior remains correct; and (d) the original controlled error code/message reaches the client.
- **Status:** Confirmed static control-flow mismatch; affected endpoint frequency and runtime impact not yet established.

## 3. Design notes

The existing gateway contains useful safeguards that should be retained: endpoint allowlisting, request validation, versioned response envelopes, controlled error codes, actor/endpoint/project/key idempotency scoping, payload fingerprints, ledger reservation verification, and explicit indeterminate handling for uncertain outcomes.

The correction should preserve the distinction between:
- a business rejection known to have occurred before mutation;
- an exception where mutation outcome is uncertain;
- a malformed response after a mutation may already have completed.

Do not weaken indeterminate handling for genuinely uncertain outcomes.

## 4. Next verification sequence

1. Inventory actual return shapes for every schema-covered endpoint.
2. Classify each business failure path as thrown exception or returned failure object.
3. Add a free local/static parity test for response schema coverage and failure-envelope compatibility.
4. Add isolated TEST Apps Script tests for keyed and non-keyed paths.
5. Update the API response contract and idempotency policy only after test evidence.

**Safety:** No application code was changed. This review does not authorize source changes, spreadsheet changes, production configuration changes, or deployment.
