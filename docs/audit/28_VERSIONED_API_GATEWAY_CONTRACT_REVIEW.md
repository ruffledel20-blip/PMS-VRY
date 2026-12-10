# Versioned API Gateway and Request/Response Contract Review

**Review branch:** `audit/repository-review`  
**Review type:** Read-only static source inspection  
**Application changes:** None  
**Runtime verification:** Not performed.

## 1. Gateway path and coverage

The main HTML client wraps `google.script.run` through `PMS_SERVER_RUN` and routes calls through `apiDispatchV2`. The dispatcher:

- Validates the endpoint's positional argument count and declared primitive types.
- Validates declared object fields, required fields, aliases, and selected cross-field rules.
- Routes eligible mutations through durable idempotency handling when a key is supplied.
- Calls the underlying endpoint through the legacy dispatch layer, which performs authentication/authorization handling.
- Validates declared response contracts and wraps results in a versioned envelope with request ID and structured error code.

Static comparison found 107 allowlisted API endpoints and request schemas for every allowlisted endpoint. The request schema table contains 109 entries, including non-allowlisted authentication/session endpoints. This is a useful coverage baseline; preserve the allowlist and keep it synchronized with endpoint contracts.

## 2. Duplicate object-schema keys

The `API_V2_OBJECT_SCHEMAS_` object literal declares two endpoint keys more than once:

- `apiSaveChangeRequest`: first at approximately line 1370, repeated at approximately line 1558.
- `apiRecordChangeApproval`: first at approximately line 1379, repeated at approximately line 1576.

JavaScript object literals retain only the last value for a duplicate property key. The earlier schema definitions are silently overwritten.

For `apiSaveChangeRequest`, the later definition includes Description and maps `Supporting_Document_IDs_JSON` to the `supportingDocumentIds` alias. The earlier definition includes the alias under the direct property name. The later definition appears to be the more complete contract, but duplicate declarations make the effective schema difficult to review.

For `apiRecordChangeApproval`, the earlier definition accepts `status` as a lowercase alias for Status. The later definition includes Decision, Comments, and Delegated_From but no longer declares the lowercase `status` alias. The server endpoint itself reads either `Status` or `status`. Since the later schema wins, a versioned API caller supplying only lowercase `status` is rejected by nested validation even though the server implementation supports it. The current main UI sends uppercase `Status`, so this is a compatibility inconsistency rather than proof that the current UI is broken.

**Finding:** PMS-API-001 — Duplicate API object-schema properties cause silent override and remove a supported lowercase Status alias from the effective Change Approval request contract.

## 3. Primitive type validation limitations

The gateway checks primitive types for strings, objects, arrays, and booleans. For `number`, it uses `Number.isFinite(Number(value))`; this accepts booleans and numeric strings. Nested object number validation similarly uses Number coercion and rejects only blank strings after conversion.

The object schemas also frequently declare broad types without semantic constraints:

- Hierarchy progress and weights are generic numbers.
- Sequence and duration fields are generic numbers in several object schemas, even where the business meaning may require whole integers.
- Dates are often declared as strings without a shared date-only/timestamp format at the gateway layer.
- Status fields are generic strings without endpoint-specific enum lists in the gateway schema.
- Monetary values are generic numbers without field-specific scale, precision, currency, or rounding metadata.

Some endpoint business functions perform deeper validation, so the gateway schema alone is not proof that every invalid value is persisted. It does mean the versioned API contract is not yet a complete semantic data dictionary.

**Recommendation:** Define a field-level contract catalogue and generate or statically verify gateway schemas from it. Use strict parsers for booleans/numeric strings, integer-only fields, date-only values, timestamps, percentages, quantities, currency amounts, and per-workflow enums. Retain business validation as defense in depth.

## 4. Response contract strengths and limitations

The response validator defines record keys and required fields for many high-value endpoints, including hierarchy saves, progress logs, weekly reports, workload assignments, financial/procurement records, governance, Quality, and EVM. It also validates selected top-level result shapes.

Keep response contracts versioned. When canonical API endpoints are introduced, define canonical response keys and fields and maintain explicit adapters for legacy callers until every UI template and integration has moved.

## 5. Recommended cleanup and tests

1. Consolidate duplicate `apiSaveChangeRequest` and `apiRecordChangeApproval` declarations into one definition each, retaining the union of intended supported fields and aliases.
2. Add a static test that extracts top-level keys from each schema object and fails on duplicates.
3. Add a static test that every allowlisted endpoint has a request schema and every mutating endpoint has a declared idempotency policy.
4. Add contract tests for both canonical and legacy field aliases, including lowercase `status` where the server explicitly supports it.
5. Add strict numeric and date parser tests for booleans, whitespace, numeric strings, fractional values, invalid dates, and timezone boundaries.
6. Add per-field enum/range/precision tests without collapsing separate workflow state machines.
7. Test response contracts against actual TEST endpoint responses before tightening required fields.

## Conclusion

The API gateway provides a valuable allowlist, request/response validation, idempotency integration, and versioned error envelopes. Static inspection found two duplicate object-schema keys, one of which removes a lowercase alias accepted by the endpoint implementation. Numeric coercion and broad primitive schemas are additional data-contract limitations already reflected in the wider findings. No source code or runtime configuration was changed during this review.
