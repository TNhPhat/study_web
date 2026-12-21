# Tasks — Study Web

Read [spec.md](spec.md), [plan.md](plan.md), [data model](data-model.md), [API](contracts/api.md), [import grammar](contracts/import.md), [research](research.md) and [quickstart](quickstart.md). Paths below are repository-relative. [Figma screens](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=2-2) illustrate key states. Use the specification for behavior. Keep Vietnamese prompts unchanged. Every story includes localized labels, keyboard navigation and mobile layouts.

See the [implementation audit](validation.md) for actual module locations, local evidence and outstanding validation. Tasks are tracked by behavior across consolidated files.

## Phase 1 — Setup

- [X] T001 Initialize Next.js App Router, React, strict TypeScript and Tailwind in place. Preserve specs/ and pin compatible dependencies from plan.md in package.json and package-lock.json.
- [X] T002 Configure lint, typecheck and build in eslint.config.mjs, tsconfig.json and package.json. Add ignore rules for local credentials and generated output in .gitignore.
- [X] T003 Configure Vitest, Playwright and isolated database fixtures in vitest.config.ts, playwright.config.ts and tests/fixtures/accounts.ts. Register the test and database commands in package.json.
- [X] T004 [P] Document server-only environment variables, callback URLs and test project isolation in .env.example and README.md.

## Phase 2 — Foundation

- [X] T005 Reuse one MongoClient per warm runtime in src/db/client.ts. Register db:setup in package.json for repeatable indexes and validators in src/db/setup.ts. Test against an isolated replica set. Implement disposable seed data in src/db/seed.ts.
- [X] T006 Set up Better Auth session verification and basic password identity in src/server/auth.ts and src/app/api/auth/[...all]/route.ts. Use mongodbAdapter with the shared client for transactions. Disable implicit linking and verify identity indexes in src/db/setup.ts.
- [X] T007 Implement reusable server permission checks, origin validation, request throttling and localized error codes in src/server/access.ts and src/server/http.ts. Start with owner-only access.
- [X] T008 [P] Create responsive navigation, typography, form controls and message catalog boundaries in src/app/layout.tsx, src/app/globals.css and src/i18n/index.ts.
- [X] T009 [P] Configure private Vercel Blob staging, scoped client uploads, authenticated streaming reads, validation and attachment references, atomic per-account and project byte reservations and safe expiry in src/server/assets.ts and src/db/assets.ts.
- [X] T010 Verify session isolation, missing credentials and private file access in tests/integration/foundation.test.ts before any story work.

**Gate** Start story work only after repeatable db:setup, transaction rollback and negative access tests pass. In each story add tests first, implement the model and service, connect routes and screens, then run the independent check. Review validators and indexes in src/db/setup.ts for each collection change. Test explicit backfills if stored data changes.

## Phase 3 — User Story 1 — Organize subjects (P1)

**Goal** Create and reopen independent subject libraries. FR-001–002. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=2-2).

**Requires** Foundation. **Independent check** With owner fixtures, create two subjects, reject normalized duplicates and reload counts.

- [X] T011 [P] [US1] Write failing contract tests for subjects covering valid input and denied or invalid requests in tests/integration/subjects.test.ts.
- [ ] T012 [P] [US1] Automate the independent check above with seeded prerequisites in tests/e2e/subjects.spec.ts.
- [X] T013 [US1] Add owner-scoped unique names and counts in src/db/subjects.ts.
- [X] T014 [US1] Implement GET and POST /subjects with normalization and isolation in src/server/subjects.ts.
- [X] T015 [US1] Wire subjects in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [X] T016 [US1] Build the library, empty state, add form and subject navigation in src/features/subjects/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/subjects/vi.json and en.json.

**Parallel example** T011 and T012 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 4 — User Story 2 — Draft quizzes (P1)

**Goal** Save drafts and publish valid quizzes. FR-002–005,047. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=3-103).

**Requires** US1. **Independent check** Save an incomplete quiz, correct its key, publish and verify the second draft remains private.

- [X] T017 [P] [US2] Write failing contract tests for subjects/[id]/quizzes, draft GET/PATCH and quizzes/[id]/publish covering valid input and denied or invalid requests in tests/integration/quizzes.test.ts.
- [ ] T018 [P] [US2] Automate the independent check above with seeded prerequisites in tests/e2e/quizzes.spec.ts.
- [X] T019 [US2] Model draft lock versions, base revision, per-item shuffle locks, revisions, ordered stems, contexts, choices, immutable keys and image references in src/db/quizzes.ts.
- [X] T020 [US2] Implement subject quiz listing, version-checked draft reads and updates, validation and atomic publication in src/server/quizzes.ts.
- [X] T021 [US2] Wire subjects/[id]/quizzes, GET/PATCH quizzes/[id]/draft and POST quizzes/[id]/publish in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [X] T022 [US2] Build manual entry for order locks, shared blocks, image options and multiple correct answers in src/features/quizzes/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/quizzes/vi.json and en.json.

**Parallel example** T017 and T018 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 5 — User Story 3 — Take and review a quiz (P1)

**Goal** Take and grade a quiz. FR-006–010,013,015,034,044–046,049–050. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=2-69).

**Requires** US2. **Independent check** Use a seeded mixed quiz and verify exact sets, blank confirmation, timed expiry and isolated feedback.

- [X] T023 [P] [US3] Write failing contract tests for attempt creation, GET/PATCH responses, checking and idempotent submission covering valid input and denied or invalid requests in tests/integration/player.test.ts.
- [ ] T024 [P] [US3] Automate the independent check above with seeded prerequisites in tests/e2e/player.spec.ts.
- [X] T025 [US3] Create attempts, ordered snapshots, responses and per-question history with active-slot constraints in src/db/player.ts.
- [X] T026 [US3] Implement sampling, context grouping, shuffle locks, stable display mappings, versioned answer writes, Practice checks and redaction in src/server/player.ts. Implement one server-time finalizer for manual submit and expiry using a conditional MongoDB transaction in src/server/finalize.ts.
- [X] T027 [US3] Wire POST attempts, GET/PATCH attempts/[id] and POST attempts/[id]/check and attempts/[id]/submit in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [X] T028 [US3] Build setup, context viewer, question navigator, answer controls, submission and review in src/features/player/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/player/vi.json and en.json.
- [X] T029 [US3] Cover the two setup modes and review in src/features/player/setup.tsx and src/features/player/results.tsx. Call the T026 finalizer on deadline, overdue reads and writes, including profile and attempt lists. Add a protected daily reconciliation route in src/app/api/cron/expiry/route.ts and schedule it in vercel.json. Verify overdue access and concurrent manual submit produce one result.

**Parallel example** T023 and T024 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 6 — User Story 4 — Manage an account (P1)

**Goal** Manage sign-in and private profiles. FR-011–012,024–025. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=3-259).

**Requires** Foundation. **Independent check** Register, cancel Google, link after reauthentication and sign in three ways with the same profile.

- [X] T030 [P] [US4] Write failing contract tests for auth and me covering valid input and denied or invalid requests in tests/integration/account.test.ts.
- [ ] T031 [P] [US4] Automate the independent check above with seeded prerequisites in tests/e2e/account.spec.ts.
- [X] T032 [US4] Extend auth records with unique usernames and private profile fields in src/db/account.ts.
- [X] T033 [US4] Implement Google callbacks, explicit linking, session termination and GET/PATCH /me in src/server/account.ts.
- [X] T034 [US4] Wire auth and me in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [ ] T035 [US4] Build sign-in, registration, linking and profile forms with error recovery in src/features/account/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/account/vi.json and en.json.

**Parallel example** T030 and T031 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 7 — User Story 5 — Resume study (P1)

**Goal** Resume across devices. FR-013–015. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=3-287).

**Requires** US3 and US4. **Independent check** Pause Practice for 24 hours and resume with identical state. Confirm a timed exam retains only remaining time.

- [X] T036 [P] [US5] Write failing contract tests for attempts/[id] and attempts/[id]/{action} covering valid input and denied or invalid requests in tests/integration/resume.test.ts.
- [ ] T037 [P] [US5] Automate the independent check above with seeded prerequisites in tests/e2e/resume.spec.ts.
- [X] T038 [US5] Define versioned progress, checked states and active position in src/features/resume/types.ts.
- [X] T039 [US5] Implement optimistic saves, conflict detection, pause, resume and idempotent retry in src/server/resume.ts.
- [X] T040 [US5] Extend the T027 routes with pause, resume and abandon actions and reconnect handling in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [X] T041 [US5] Show saved state, reconnect warnings, unfinished cards and device handoff in src/features/resume/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/resume/vi.json and en.json.

**Parallel example** T036 and T037 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 8 — User Story 6 — Extract a quiz (P1)

**Goal** Prepare external extraction. FR-016,020,032,037–038. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=3-55).

**Requires** Foundation. **Independent check** Compare four copied combinations to the Vietnamese prompt files, including manual copy fallback. Record extraction results separately from parser tests.

- [ ] T042 [P] [US6] Write failing contract tests for sample download and prompt assembly covering valid input and denied or invalid requests in tests/integration/prompts.test.ts.
- [X] T043 [P] [US6] Automate the independent check above with seeded prerequisites in tests/e2e/prompts.spec.ts.
- [ ] T044 [US6] Prepare reviewed PDF, PNG and JPEG inputs and expected transcripts in tests/fixtures/extraction/ for the quickstart protocol. Define typed switches and source-only options with both AI additions initially off in src/features/prompts/types.ts.
- [X] T045 [US6] Load and compose the three prompt files in stable order and serve the original sample in src/server/prompts.ts.
- [X] T046 [US6] Connect local sample and prompt actions in src/features/prompts/actions.ts. Validate inputs and handle failure without losing work.
- [X] T047 [US6] Build prompt options, attachment instructions, copy feedback and sample downloads in src/features/prompts/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/prompts/vi.json and en.json.

**Parallel example** T042 and T043 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 9 — User Story 7 — Import and review (P1)

**Goal** Import Markdown and ZIP safely. FR-017–023,039–043,048. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=3-2).

**Requires** US2 and US6. **Independent check** Load both sample archives, reject traversal and verify one repair resolves one shared warning affecting both questions.

- [ ] T048 [P] [US7] Write failing contract tests for assets/uploads, imports/validate and imports/[id]/confirm covering valid input and denied or invalid requests in tests/integration/imports.test.ts.
- [ ] T049 [P] [US7] Test grouped review in tests/e2e/imports.spec.ts and compare reviewed and raw Markdown with expected records in tests/unit/import-fidelity.test.ts per SC-020.
- [X] T050 [US7] Define parser types, review items and staged image metadata with expiry in src/db/imports.ts.
- [X] T051 [US7] Reuse T009 reservations and implement server validation, quota errors, image checks, conflict-safe confirmation and cleanup in src/server/imports.ts.
- [X] T052 [US7] Wire assets/uploads, imports/validate and imports/[id]/confirm in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [X] T053 [US7] Build bounded worker parsing, grouped issue review, fragment approval and expandable preview in src/features/imports/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/imports/vi.json and en.json.
- [X] T054 [US7] Parse order locks, flag positional dependencies and parse context blocks, AI suggestions and fragments in src/features/imports/parser.ts. Enforce archive, path and pixel limits in src/features/imports/archive.worker.ts.

**Parallel example** T048 and T049 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 10 — User Story 8 — Share learning material (P1)

**Goal** Share by link, QR or account. FR-026–029. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=3-168).

**Requires** US4 and US9. **Independent check** With three accounts revoke a link, preserve independent grants and prove copies and scores remain isolated.

- [X] T055 [P] [US8] Write failing contract tests for grants, shares/resolve, library and duplicates covering valid input and denied or invalid requests in tests/integration/sharing.test.ts.
- [ ] T056 [P] [US8] Automate the independent check above with seeded prerequisites in tests/e2e/sharing.spec.ts.
- [X] T057 [US8] Add token digests, grants, synchronized references and scope constraints in src/db/sharing.ts.
- [ ] T058 [US8] Union active subject and quiz permissions from direct and link grants, authorize all item reads and writes, resolve links and duplicate revisions with remapped contexts in src/server/sharing.ts.
- [X] T059 [US8] Wire grants, shares/resolve, library and duplicates in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [X] T060 [US8] Build QR, copy, named grants, permission management and shared library views in src/features/sharing/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/sharing/vi.json and en.json.
- [X] T061 [US8] Apply live access checks to existing subject, attempt, asset and edit routes through src/server/access.ts. Test the SC-015 staged revocations against real editor and player routes in tests/integration/sharing.test.ts.

**Parallel example** T055 and T056 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 11 — User Story 9 — Edit a question (P1)

**Goal** Edit published material safely. FR-030–031,047. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=3-103).

**Requires** US2 and US3. **Independent check** Publish a changed question and context while an old attempt stays open. Check both versions and cancel behavior.

- [X] T062 [P] [US9] Write failing contract tests for quizzes/[id]/draft and quizzes/[id]/publish covering valid input and denied or invalid requests in tests/integration/editor.test.ts.
- [ ] T063 [P] [US9] Automate the independent check above with seeded prerequisites in tests/e2e/editor.spec.ts.
- [X] T064 [US9] Define conflict payloads for baseRevision and lockVersion in src/features/editor/types.ts. Test simultaneous save and publish, local retention and explicit reapplication in tests/e2e/editor.spec.ts.
- [X] T065 [US9] Extend T020 with revision cloning, affected-question lookup and atomic compare-and-swap on both versions. Reject stale edits with 409 in src/server/editor.ts.
- [X] T066 [US9] Extend the T021 draft and publish routes with published-revision editing and conflict responses in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [X] T067 [US9] Build conflict comparison, reload and explicit reapply controls plus question and context editing, image replacement, reorder, key review and cancel in src/features/editor/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/editor/vi.json and en.json.

**Parallel example** T062 and T063 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 12 — User Story 10 — Understand an answer (P1)

**Goal** Review explanations and sources. FR-032–034. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=2-222).

**Requires** US3 and US7. **Independent check** Import missing, duplicate and reordered sections. Assert timing rules in Practice and Mock Exam.

- [ ] T068 [P] [US10] Write failing contract tests for explanation sections in imports/validate and authorized attempts/[id] feedback covering valid input and denied or invalid requests in tests/integration/explanations.test.ts.
- [ ] T069 [P] [US10] Automate the independent check above with seeded prerequisites in tests/e2e/explanations.spec.ts.
- [ ] T070 [US10] Define option-key reference spans and revision-bound explanations with optional provenance and warnings in src/db/explanations.ts.
- [X] T071 [US10] Match explanations by source number, remap references against saved display order, lock ambiguous items before publication and gate release on check or submission in src/server/explanations.ts.
- [X] T072 [US10] Wire explanation sections in imports/validate and authorized attempts/[id] feedback in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [X] T073 [US10] Add optional explanation preview, error recovery and source disclosure in src/features/explanations/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/explanations/vi.json and en.json.

**Parallel example** T068 and T069 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 13 — User Story 11 — Retry mistakes (P1)

**Goal** Retry only missed questions. FR-035–036. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=2-222).

**Requires** US3 and US5. **Independent check** Score 2/5, retry two incorrect items and then one. Keep blanks excluded and the original score unchanged.

- [ ] T074 [P] [US11] Write failing contract tests for sourceAttemptId in attempts and latest results in me covering valid input and denied or invalid requests in tests/integration/retry.test.ts.
- [ ] T075 [P] [US11] Automate the independent check above with seeded prerequisites in tests/e2e/retry.spec.ts.
- [X] T076 [US11] Constrain source attempt, revision and independent retry results in src/features/retry/types.ts.
- [X] T077 [US11] Select wrong keys only and retain required context without adding sibling questions in src/server/retry.ts.
- [X] T078 [US11] Wire sourceAttemptId in attempts and latest results in me in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [X] T079 [US11] Show retry count, empty outcome and separate retry results in src/features/retry/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/retry/vi.json and en.json.

**Parallel example** T074 and T075 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 14 — User Story 12 — Choose an interface language (P1)

**Goal** Switch language without losing work. FR-010,051–053. [Design](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=3-218).

**Requires** US3, US4 and US7. **Independent check** Switch twice mid-review and mid-exam, reload elsewhere and verify progress, timer and prompt bytes.

- [X] T080 [P] [US12] Write failing contract tests for interfaceLocale in me covering valid input and denied or invalid requests in tests/integration/locale.test.ts.
- [ ] T081 [P] [US12] Automate the independent check above with seeded prerequisites in tests/e2e/locale.spec.ts.
- [X] T082 [US12] Add vi/en profile preference and validate updates in src/db/profile.ts and src/features/locale/types.ts.
- [ ] T083 [US12] Resolve guest locale and account precedence, sync changes and map stable error codes in src/server/locale.ts.
- [X] T084 [US12] Wire interfaceLocale in me in src/app/api/ using the HTTP contract. Validate inputs and handle failure without losing work.
- [ ] T085 [US12] Build accessible selector, date and timer formatting and verify both catalogs in src/features/locale/view.tsx. Mount it from src/app/ and add matching strings to src/i18n/locale/vi.json and en.json.
- [ ] T086 [US12] Audit all routes for hard-coded strings and add catalog parity and live-switch regression checks in tests/e2e/locale-parity.spec.ts.

**Parallel example** T080 and T081 use separate test files. **Checkpoint** Run both suites with the fixtures above and verify the story in isolation.

## Phase 15 — Polish and cross-cutting checks

- [ ] T087 [P] Test the 360 px and 1280 px layouts, zoom, focus, long labels and locale switches across all journeys in tests/e2e/responsive.spec.ts.
- [X] T088 [P] Exercise competing saves, deadline races, token revocation and hidden feedback in tests/integration/concurrency.test.ts.
- [ ] T089 Test concurrent user and project quota boundaries and cleanup in tests/integration/quota.test.ts. Measure warm-save p95, preview latency, pilot usage and restore procedure in tests/performance/pilot.ts and docs/operations.md.
- [ ] T090 Run all 12 source comparisons per quickstart.md, the quickstart scripts and production build, then record SC-001 through SC-028 evidence in specs/001-practice-quizzes/validation.md. Separate participant studies from automated tests and mark unavailable checks explicitly.

## Additional Figma states

[Exam settings](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=2-175) · [Mobile exam](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=3-330) · [Subject details](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=6-2) · [Practice feedback](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=6-74) · [Mobile library](https://www.figma.com/design/DPzwtK2JKKOBOGViy2aW6B?node-id=6-132)

## Dependencies and delivery strategy

~~~text
Setup → Foundation → US1 → US2 → US3 → US9
                   ↘ US4
                   ↘ US6
US3 + US4 → US5 → US11
US2 + US6 → US7
US4 + US9 → US8
US3 + US4 + US7 → US12
US3 + US7 → US10
All stories → Phase 15
~~~

All stories are P1. IDs follow spec order. Schedule by dependencies. Start US1, US4 and US6 in parallel after the gate. Merge shared routes and index setup changes sequentially. [P] flags independent work within a phase.

**MVP** Deliver US4, US1, US2 and US3 for a signed-in learner who can author and complete one quiz. Start with US1 against the seeded session as the first isolated demo. Add resume and extraction next. Complete import before language integration and explanation review. Complete published editing before sharing. Add retries after resume. Re-run dependent checks when replacing fixtures with integrated features.
