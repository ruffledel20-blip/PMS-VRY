# PMS-VRY Modernization Roadmap

## Project objective

Modernize PMS-VRY into a secure, understandable, reliable, maintainable, and user-friendly application while preserving existing features and operational data.

The owner is a beginner programmer. Every task that requires user participation must include plain-language, click-by-click guidance, expected results, and recovery instructions.

## Non-negotiable project rules

1. Zero-cost: no paid plans, subscriptions, paid APIs, unexpected billing, or new recurring costs.
2. Beginner-friendly: explain technical terms and commands before asking the owner to use them.
3. Production protection: no destructive production action or deployment without explicit approval.
4. Feature preservation: do not remove useful workflows or business rules as a shortcut.
5. Safe cleanup: prove dependencies before removing files, functions, assets, or libraries.
6. Security preservation: never bypass or weaken authentication, authorization, validation, or audit controls.
7. Small changes: use focused, reviewable changes with regression checks.
8. Data integrity: back up and verify before schema or data changes.
9. Transparency: record findings, severity, evidence, remediation, and verification status.
10. No automatic production deployment.

## Workstreams and order

### Stage 1 — Safe foundation
- Keep `main` as the stable production baseline.
- Create a review branch and later establish a development/integration branch.
- Protect the default branch after checking available repository settings and permissions.
- Record current repository and deployment baseline.
- Establish a separate test Apps Script project and test spreadsheet.
- Verify that test credentials, spreadsheet IDs, and production identifiers are separate.
- Do not copy production secrets or personal data into test.

### Stage 2 — Audit and data safety
- Complete backend call-graph and API permission review.
- Inspect database configuration, schema, migration, backup, and rollback paths.
- Resolve the hierarchy contract: Project → Module → Activity → Task → Sub-Task.
- Correct read-only schema diagnostics so they can report a pending/mismatched schema without authorizing initialization.
- Guard reset and import/replace functions so they cannot target production.
- Resolve duplicate global setup function names.
- Document all findings and tests.

### Stage 3 — Test automation and deployment
- Determine the existing Apps Script deployment model and ownership.
- Evaluate Google's `clasp` tooling and GitHub Actions only after verifying free usage and required account setup.
- Add code validation and a manually triggered TEST-only deployment workflow.
- Keep production deployment separate and manually approved.
- Never put credentials or Script Properties in the repository.
- Confirm deployment does not change live spreadsheet bindings.

### Stage 4 — Backend simplification
- Map dependencies before moving functions.
- Reduce duplication and oversized modules incrementally.
- Standardize API validation, errors, logging, and authorization without changing business behavior.
- Add regression tests for critical project/WBS/schedule/permissions workflows.
- Preserve audit logs and idempotency protections.

### Stage 5 — UI/UX modernization
- Inventory pages, navigation, dashboards, forms, tables, dialogs, and role-specific views.
- Confirm the authoritative frontend and template-loading paths.
- Establish consistent typography, spacing, colors, components, and interaction patterns.
- Improve responsive layout, accessibility, loading feedback, and error states.
- Modernize one workflow at a time and compare with current behavior.
- Obtain owner approval for major visual or workflow changes.

### Stage 6 — Repository cleanup
- Classify each file as active, indirect dependency, legacy, diagnostic, generated, or candidate for removal.
- Trace HTML template references, Apps Script menus, triggers, API calls, libraries, and published links.
- Remove only verified-unused items, in small changes, with a recoverable copy.
- Pin external dependency versions where appropriate and review whether each external dependency is necessary and free.

### Stage 7 — Release readiness
- Run security, data-integrity, functional, UI, and regression tests.
- Verify quotas and all cost implications.
- Produce a release note and rollback instructions.
- Obtain explicit owner approval before production deployment.

## Branching strategy

- `main`: production-ready source only.
- `develop`: integration and test candidate branch.
- Short-lived `audit/*`, `feature/*`, `refactor/*`, `cleanup/*`, and `fix/*` branches.
- Optional `release/*` branch for stabilization.
- `hotfix/*` branch for urgent production corrections.

Use pull requests for review. Do not merge or deploy to production without approval. Avoid excessive permanent branches.

## Definition of done

A change is complete only when:
- The purpose and affected workflows are documented.
- Existing behavior is preserved or an approved change is documented.
- Tests pass in an isolated test environment.
- Security and permissions are unchanged or improved.
- Data safety and rollback are addressed.
- No paid service or recurring cost is introduced.
- The owner receives a plain-language explanation and verification result.
