# PMS-VRY Frontend and External Dependency Review

**Reviewed source:** `index.html` on `main`  
**Review method:** Static inspection and targeted search; no browser execution.

## 1. Frontend entry document

The current `doGet(e)` returns the `index` template for the main application. The inspected `index.html` includes the main application shell, navigation, project workspace, WBS/schedule UI, governance modules, and numerous client-side renderers.

The opening document currently includes:
- `<base target="_top">`
- UTF-8 charset
- A page title
- Tailwind CSS loaded from `https://cdn.tailwindcss.com`
- Chart.js loaded from `https://cdn.jsdelivr.net/npm/chart.js`

The inspected opening document did not declare `<meta name="viewport">` or `<html lang="...">`. Confirm the actual rendered page and browser behavior before applying a minimal accessibility/responsive fix.

## 2. Dynamic HTML rendering and XSS review

A targeted scan found many uses of `innerHTML` (137 textual occurrences in the current `index.html`). A sample of early renderers showed that many dynamic values are passed through `escapeHtmlSafe_()`, and several error states use `textContent`.

This is not evidence of a confirmed cross-site scripting vulnerability. It does mean a complete sink/source review is warranted:
- Trace every `innerHTML`, `outerHTML`, `insertAdjacentHTML`, and HTML template construction.
- Identify whether interpolated values originate from users, spreadsheet cells, public deck content, or trusted constants.
- Confirm escaping is context-appropriate for HTML text, quoted attributes, URLs, CSS, and JavaScript.
- Prefer DOM APIs and `textContent` for plain text.
- Treat inline event-handler attributes and URL-bearing attributes as separate contexts; HTML text escaping alone is not enough.
- Preserve the current feature behavior and do not mass-rewrite renderers without regression tests.

**Status:** Review candidate; no confirmed XSS finding from this sample.

## 3. External frontend dependencies

The current UI loads Tailwind from its CDN and Chart.js from jsDelivr without an explicit version in the inspected script URLs.

Potential concerns:
- A floating CDN version can change independently of the repository.
- External delivery introduces availability and supply-chain dependencies.
- Runtime availability depends on the user's network and browser policy.
- Any self-hosting or vendoring proposal must be checked for license compliance, repository size, maintenance burden, and zero-cost hosting/storage implications.

Proposed approach:
1. Identify which Tailwind and Chart.js features are actually used.
2. Record the exact compatible versions.
3. Evaluate version pinning first.
4. Consider local assets only if the Apps Script project and deployment model can serve them reliably without adding paid hosting or unnecessary complexity.
5. Test the complete UI before and after any dependency change.

No dependency was downloaded, changed, or removed.

## 4. Browser storage

The inspected UI uses `localStorage` for theme/preferences. This is not inherently unsafe, but any stored authentication/session token or sensitive project data requires separate review. Trace exactly what is written, its lifetime, and how logout/revocation clears it. Do not store passwords or privileged secrets in browser storage.

## 5. UI cleanup candidates

- `index.html` is a very large file and contains many inline handlers and render functions.
- `Presentation.html` is also very large and shares many function names with `index.html`, but the current `doGet` does not use it as the primary page template.
- `ClientDeck.html` is separately loaded for the public client-deck page and must be preserved while that route remains active.
- The public deck route is intentionally unauthenticated through a bearer token; only the limited published snapshot should be exposed.

Do not delete or split these files until all template loads, links, Apps Script RPC calls, editor functions, and public routes have been mapped.

## 6. Recommended next checks

- Full HTML sink/source audit, including all dynamic attributes and links.
- Review browser storage writes and logout cleanup.
- Compare `index.html` and `Presentation.html` behavior and dependencies.
- Test keyboard-only use, screen-reader labels, contrast, focus order, reduced motion, and mobile widths.
- Verify Tailwind and Chart.js dependency usage and select pinned versions only after compatibility testing.
- Verify public client-deck token handling and revocation in a separate test deployment.

No frontend code, external dependency, browser storage, or production deployment was changed during this review.
