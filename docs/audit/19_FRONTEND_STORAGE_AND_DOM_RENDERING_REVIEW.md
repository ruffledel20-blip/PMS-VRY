# 19 — Frontend browser storage and DOM rendering review

**Review type:** Static inspection of `index.html`  
**Branch:** `audit/repository-review`  
**Scope:** Browser storage, authentication token handling, idempotency keys, logout cleanup, and a targeted DOM HTML-sink sample  
**Runtime status:** Not tested in a browser or deployed Apps Script web app

## 1. Browser storage inventory

The main UI uses browser storage for three purposes:

| Key / mechanism | Storage | Purpose | Static assessment |
|---|---|---|---|
| `pmo_auth_token` | `sessionStorage` | Authenticated API session token | Tab/session-scoped; not written to `localStorage` in the inspected main UI |
| `pmo_explicit_signout` | `sessionStorage` | Preserve signed-out state across page reloads in the tab | UI state flag, not a credential |
| `pmo-idempotency:v1:...` | `localStorage`, fallback `sessionStorage` | Preserve mutation idempotency key across uncertain/retried requests | Non-secret request key; key is removed after a conclusive response, retained for unresolved idempotency outcomes |
| `pmo-dashboard-theme` | `localStorage` | Theme preference | Presentation preference only |
| `pmo-tools-visible` | `localStorage` | PMO tools visibility preference | Presentation preference only |

## 2. Authentication token behavior observed

- Password login stores the returned token in `sessionStorage`.
- The RPC adapter reads the token from `sessionStorage` for non-login API calls.
- Logout calls the server-side `apiLogout()` when a token exists, then removes `pmo_auth_token`, sets the explicit-signout flag, stops background refresh timers, clears the in-memory context/project selection, and shows the login panel.
- The Google identity retry path removes the stored token and explicit-signout flag before reinitializing.
- The inspected main UI does not write the authentication token to `localStorage`.

This is a positive storage choice compared with persistent local storage. It does not make the token immune to same-origin script execution or XSS; browser storage remains readable by scripts running in the page origin.

## 3. Durable idempotency behavior observed

The client stores idempotency keys under a key composed from the selected project, API endpoint, and caller intent identifier. It attempts `localStorage` first and falls back to `sessionStorage`. The key is removed after a conclusive response, except for explicitly unresolved outcomes such as in-progress, indeterminate, replay-unavailable, or oversized-response conditions.

Server-side inspection found that the durable idempotency scope digest includes authenticated actor, endpoint, project, and normalized key. The server also fingerprints the request payload and rejects reuse of the same key with a different payload. Completed requests can be replayed; unresolved requests block automatic re-execution pending reconciliation.

Consequently, the browser key is not an authentication credential, and the server-side actor scope prevents a different user from sharing the same browser key namespace and receiving another actor's replay. The client does not explicitly clear pending idempotency keys during logout; retaining an unresolved key may support safe reconciliation when the same actor returns. This behavior should be tested and documented rather than casually removed.

## 4. DOM HTML-sink scan

A targeted static scan found 137 textual `.innerHTML =`, `.innerHTML +=`, or `insertAdjacentHTML` occurrences in `index.html`.

The first reviewed samples include:
- Static loading and empty-state HTML.
- Error messages escaped with `escapeHtmlSafe_()`.
- Server-returned Project, Module, Activity, dependency, and KPI fields inserted into generated HTML after calls to `escapeHtmlSafe_()`.
- Some values rendered through `textContent`, which avoids HTML interpretation.

This sample is not a complete XSS audit. It does not establish that every dynamic value is safely encoded for its exact HTML context. HTML text, quoted attributes, URL attributes, CSS, and JavaScript-string contexts require different validation/encoding rules. Event-handler attributes embedded in generated markup also need special review.

## 5. Recommended next checks

1. Complete a source-to-sink inventory for all 137 HTML sinks in `index.html` and corresponding sinks in `Presentation.html`.
2. Classify each interpolation as text node, attribute, URL, CSS, or JavaScript/event-handler context.
3. Prefer DOM creation plus `textContent` and property assignment for dynamic content; avoid constructing inline event handlers from data.
4. Verify URL scheme allowlists for dynamic links and image sources.
5. Confirm all auth flows and logout/revocation behavior in TEST; inspect whether any other page/template writes or exposes the token.
6. Test idempotency-key lifecycle for success, network failure, unresolved outcome, logout, user switch, and project switch.
7. Preserve durable idempotency behavior and server actor/payload scoping during any UI refactor.

## 6. Limitations

Static inspection only. No browser runtime, deployed web app, browser storage contents, network trace, or live user session was inspected. No application source code or user data was changed. No XSS vulnerability is confirmed by this review.
