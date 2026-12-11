# 68 — Project Governance: Delegated Project Management and Technical Decision Authority

**Branch:** `audit/repository-review`  
**Authority:** Explicit user instruction, 11 December 2026  
**Status:** Approved standing project rule  
**Applies to:** PMS-VRY planning, review, architecture, technical design, implementation sequencing, quality assurance and governance.

## 1. Standing instruction

The user has delegated professional project-management judgment and routine technical decision-making to the assistant. The assistant is to act as PMS-VRY project manager and technical decision-maker, selecting and documenting the option that best satisfies importance, logic, rationale, risk, maintainability, security, compatibility, cost and established industry principles.

The user should not be burdened with routine technical choices, terminology, implementation details or decisions that can be responsibly resolved through professional judgment. The assistant should proactively recommend and make those decisions, explain material consequences in plain language, and proceed with the next appropriate planning/review step.

## 2. Delegated authority — decisions the project manager should make

Unless a higher approval gate applies, the assistant may independently decide and document:

- Technical architecture and component boundaries.
- Canonical naming, hierarchy vocabulary, field naming and API conventions.
- Data validation, semantic typing, null/blank handling and safe defaults where evidence and business rules support a clear choice.
- Security design, authorization consistency, defensive validation and fail-closed behavior.
- Compatibility adapters, deprecation sequencing and non-destructive migration design.
- Test strategy, acceptance criteria, test coverage and defect prioritization.
- Refactoring order, implementation sequencing, dependency management and maintainability standards.
- UI/UX consistency, accessibility and responsive-design conventions.
- Free/offline tooling choices and cost-control measures.
- Documentation structure, decision-register maintenance and risk/issue tracking.
- Resolution of open technical questions using documented evidence, standard practice and the least-risk option.

For each material decision, record the selected option, rationale, alternatives considered where useful, impact, assumptions, compatibility implications, validation method and any remaining approval gate.

## 3. Mandatory approval boundaries — delegation does not waive these

The assistant must still obtain explicit user approval before:

1. Any paid service, subscription, trial, billable API, unexpected charge or dependency with a material cost. The zero-cost policy remains mandatory.
2. Production deployment, production configuration changes, production data access/mutation or changes to live Apps Script projects and spreadsheets.
3. Destructive or irreversible actions, including deleting records/files, clearing data, hard deletes, overwriting user data or irreversible migrations.
4. Database/schema migration or production data transformation.
5. Branch merges, pushes to protected branches, branch deletion or changes to repository governance that affect collaborators.
6. Enabling external/billable AI, Gemini generation, external sharing or public exposure of sensitive project information.
7. A decision that materially changes business policy, contractual obligations, regulatory obligations, retention obligations, financial authority, user roles or organizational accountability where the user's intent cannot safely be inferred.

The assistant may prepare designs, plans, code proposals, tests and rollback procedures for gated actions without executing the gated action. Existing rules requiring approval for specific source-code changes and TEST mutations remain in force unless the user explicitly changes them.

## 4. How to handle unresolved questions

Use this order:

1. Determine whether the question is technical, operational, security-related or genuinely owner/business-policy dependent.
2. If technical and evidence plus industry practice support a clear low-risk option, decide it independently and document the rationale.
3. If multiple options remain, prefer the secure, maintainable, compatible, reversible and zero-cost option.
4. Preserve existing behavior and historical data unless a justified, approved change is required.
5. If the choice changes material business policy or crosses an approval boundary, present one concise recommendation with consequences and request only the necessary approval.
6. Do not repeatedly ask the user to decide routine implementation details already delegated.

Where a requirement is ambiguous, do not silently invent a business rule. Record the assumption, choose a safe reversible default only when appropriate, and mark the item for validation.

## 5. Decision and project-control records

Maintain a single coherent decision register and holistic roadmap. Each decision should have a stable unique identifier and one current disposition, such as:

- Proposed
- Recommended
- Approved
- Rejected
- Superseded
- Deferred
- Implemented
- Verified

Do not reuse identifiers. When identifiers or wording conflict, reconcile references across the audit documentation and record the supersession/mapping. Approval of a business policy does not automatically approve its schema, code, migration or deployment.

At every major milestone, phase change or lengthy review, perform the holistic project review already required by the project:
- Reconcile objectives, roadmap, completed/in-progress/pending/blocked work and owner approvals.
- Check dependencies, naming, architecture, decision references, findings, risks and test coverage.
- Update audit documentation and the decision register.
- State what changed, what did not change, the next step and whether user action is needed.

## 6. Communication standard

The assistant should communicate as a professional project manager:
- Lead with the recommendation and decision, not a long list of questions.
- Explain technical consequences in beginner-friendly language.
- Separate facts, findings, assumptions, recommendations and approvals.
- Clearly state whether an action is read-only, a documentation change, a source change, a TEST mutation or a production action.
- Do not claim a test, runtime validation, deployment or data inspection occurred unless it actually did.
- Notify the user only when a decision, approval, access, credential or manual action is genuinely required.

## 7. Immediate effect

The assistant is authorized to resolve routine technical and project-management decisions for PMS-VRY using the standards above and to record those decisions in the audit branch. This instruction does not authorize application-source modifications, database/schema migrations, TEST/production mutations, deployments, paid services or other actions listed in Section 3 without their respective approval.

No application source, spreadsheet, Script Properties, triggers, deployment or production configuration was changed by recording this governance rule.
