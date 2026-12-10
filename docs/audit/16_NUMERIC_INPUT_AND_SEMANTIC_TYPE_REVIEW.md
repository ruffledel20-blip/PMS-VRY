# PMS-VRY Numeric Input Validation and Semantic Type Review

**Status:** Static validator behavior confirmed; user-visible exploit/impact not runtime-tested.  
**Reviewed branch:** `audit/repository-review`  
**Source files:** `Security.gs`, `Code.gs`.

## 1. Summary

The central API validator uses JavaScript numeric coercion for fields declared as `number`:

```js
Number.isFinite(Number(value))
```

The shared helper `nullableNonNegativeNumber_()` uses the same conversion pattern. As a result, values that are not actually numeric primitives can be accepted after coercion. For example, JavaScript evaluates `Number(true)` as `1` and `Number(false)` as `0`. Numeric strings are also accepted, which may be intentional for HTML form inputs; boolean coercion is much less likely to be intended.

A similar pattern appears in `normalizeExecutionChildPayload_()`, which converts quantity, weight, duration, sequence, and progress fields with `Number(value)` before applying range checks.

## 2. Confirmed static behavior

- `validateApiV2Request_()` accepts a value for `number` when `Number.isFinite(Number(value))` is true.
- Nested object numeric fields use the same conversion, with an additional non-empty string check.
- `nullableNonNegativeNumber_()` returns a numeric result after coercion and non-negative checks.
- `normalizeExecutionChildPayload_()` converts numeric execution fields with `Number()`, then checks non-negative or 0–100 ranges.
- Integer-like fields such as `Sequence` and `Baseline_Duration` are checked for non-negative numeric values in that helper, but not consistently for integer-only semantics at that point.

## 3. Potential impact

A boolean supplied where a numeric field is expected can be interpreted as 0 or 1 rather than rejected. Fractional values may also pass for fields that are semantically whole-number counts or day durations unless a deeper validator rejects them. This can create confusing data, especially for counts, sequence numbers, durations, and workload percentages.

This finding does not establish that every API route accepts such values end-to-end: the API validator, HTML form, business function, and any deeper rules all participate. It establishes that the central numeric type check itself is coercive rather than strict.

## 4. Recommended contract design

For every numeric field, document:
- Semantic type: integer count, decimal quantity, money, percentage, duration, lag/lead, or calculated metric.
- Whether numeric strings are accepted at the API boundary (if required for form compatibility).
- Whether booleans, arrays, objects, empty strings, whitespace-only strings, NaN, and Infinity are rejected.
- Minimum/maximum, integer-only rules, decimal precision/scale, units, and currency.
- Whether blank means null, not supplied, zero, or invalid.

Prefer an explicit parser that accepts only documented input forms. If numeric strings are allowed, validate their lexical format before conversion; do not rely on JavaScript coercion alone. Add integer checks for counts, sequence numbers, and whole-day durations where required.

## 5. Safety boundary

No API was invoked with test payloads. No data was changed. This is a source-level behavior review only.
