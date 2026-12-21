<!--
Sync Impact Report
Version change: unversioned template → 1.0.0 (initial adoption)
Modified principles: no previous project rules. Replaced five template slots and added two.
I. Strict types and validated boundaries
II. Reproducible attempts and immutable revisions
III. Server authorization and privacy
IV. Source fidelity and human review
V. Bilingual and accessible interaction
VI. Evidence-based validation
VII. Free-tier-first operation
Added sections: Product Constraints, Development and Review.
Removed sections: none.
Deferred placeholders: none.
Follow-up: refresh the outdated Constitution Check in plan.md during the next planning pass.
-->

# Study Web Constitution

## Core Principles

### I. Strict types and validated boundaries

Application TypeScript MUST use strict checking. Parse external input as untrusted data and
validate it before use, including API requests, uploaded archives and AI output. A type cast
MUST NOT substitute for validation. Keep parsing and grading independent of rendering so
the same fixtures can verify behavior without a browser.

### II. Reproducible attempts and immutable revisions

Publication MUST create an immutable revision. Each attempt MUST retain its revision,
question and option order, shared context, selections, feedback state and any deadline.
Reject stale writes without discarding the learner's pending changes. Edits and retries MUST
preserve prior results. Score by exact sets of stable option identifiers. Shuffling MUST
preserve the meaning of references in choices and explanations. Keep dependent options in
source order if their references cannot be preserved.

Only Mock Exam may have a deadline. Use server time and finalize each attempt exactly once,
including concurrent submission and expiry. Practice MUST resume without a time limit.
These rules keep grades consistent across devices and revisions.

### III. Server authorization and privacy

The server MUST verify identity and effective permissions for every protected operation,
including asset access. Enforce separate rights to take, duplicate and edit the original.
Only the owner manages sharing. Revoking one grant MUST remove its rights without canceling
independent grants. A forwarded link MUST NOT transfer a named account's privileges.

Profiles, progress and scores MUST remain private to the learner. Never deliver answer keys,
explanations or answer metadata to a learner before feedback is allowed. Account linking
MUST require authentication of both identities and explicit confirmation. Keep secrets,
private uploads and personal data out of source control and logs.

### IV. Source fidelity and human review

Preserve readable source text, labels, formulas, images and shared context. AI instructions
MUST forbid invented questions and choices. Identify suggested answers and reconstructed
fragments separately from source material. Authors MUST resolve required flags before
publication. Missing optional explanations MUST NOT block an otherwise valid quiz.

Show pending issues first and allow full inspection. Keep shared material attached when
filtering or retrying. Compare extraction against source fixtures and report external AI
errors separately from importer errors. A valid file alone cannot establish source accuracy.

### V. Bilingual and accessible interaction

Project documentation and code identifiers MUST use English. The application MUST support
Vietnamese by default and English by choice, including validation and accessibility labels.
Keep Vietnamese prompts and learner fixtures in their original language. Changing locale
MUST preserve authored content, draft edits, review decisions, progress and time remaining.

Core journeys MUST work by keyboard and touch at 360 px and 1280 px without horizontal
page scrolling. Use visible focus and text labels for results and warnings so meaning
does not depend on color alone.

### VI. Evidence-based validation

Every behavior change MUST have a reproducible acceptance check linked to its requirement.
Write regression tests for defects and verify the failure before applying the fix where
reproducible. Cover grading and parsing with unit tests, permissions and persistence with
integration tests, and changed user journeys with browser tests. Document-only changes MUST
be checked for consistency and broken references.

Report executed checks, failures and omissions separately. A checked task or generated
fixture MUST NOT be presented as evidence of a successful user study or hosted run.

### VII. Free-tier-first operation

The pilot MUST prefer free services that meet the preceding principles. Before enabling a
paid dependency, document expected usage, alternatives and recurring cost and obtain owner
approval. Track database size, file storage and transfer separately. Bound archive expansion
and clean up abandoned uploads without removing referenced assets. Verify restoration of both
records and images before storing real learner data. Free services may pause, so recovery
MUST preserve saved work and enforce existing deadlines.

## Product Constraints

The active feature specification defines user behavior. The plan records technology choices
and measurable targets. Contracts define request, file and error formats. Keep these documents
consistent when behavior changes. Provider names and quotas belong in the plan and research
so a provider change does not require a constitutional amendment.

A retry of one submission MUST use only its incorrect responses, excluding blanks. A history
filter MUST retain earlier mistakes after later corrections. Shared contexts never count as
questions. These distinctions protect scoring and prevent unintended changes to quiz scope.

## Development and Review

1. Before planning and after design, record which principles apply, how the design satisfies
   them and any unresolved conflicts in the plan's Constitution Check.
2. Before implementation, map each affected requirement to tasks and an independent
   acceptance check. Schedule prerequisites before the first story that uses them.
3. Before merging, review the diff for changed permissions, persisted data, import behavior,
   localization and operational costs. Record evidence for applicable checks and explain
   exclusions. Resolve conflicting requirements before merging the affected work.
4. Follow AGENTS.md for repository conventions. Preserve unrelated local work and keep
   project documentation independent of machine-specific paths.

## Governance

This constitution governs project specifications, plans, tasks and reviews. When a lower-level
document conflicts with it, identify the conflict and revise that document through its own
workflow. A plan or checklist cannot silently waive a principle.

Propose amendments with the affected rule, rationale, compatibility impact, migration steps
and affected documents. The project owner MUST approve amendments before adoption. Record
the change in the Sync Impact Report, preserve the original ratification date, update the
amendment date and check dependent documents for drift.

Use semantic versioning. A major version removes or incompatibly redefines a rule. A minor
version adds a principle or materially expands guidance. A patch clarifies wording without
changing obligations. Reviewers MUST verify compliance for each affected change and record
unresolved issues before release.

**Version**: 1.0.0 | **Ratified**: 2026-12-21 | **Last Amended**: 2026-12-21
