# Study Web feature specification

**Feature** 001-practice-quizzes · **Created** 2026-12-21 · **Status** Draft

Students create subject libraries, import or write quizzes, study across devices and share material without sharing personal scores. Documentation is in English. The interface supports Vietnamese and English. The extraction prompts remain in Vietnamese.

## Clarifications

### Session 2026-12-21

- Q: Can a question have multiple answers? → A: Yes. Award the point only for an exact match.
- Q: Can recipients save shared content? → A: Save a synchronized reference. The owner controls taking, duplicating and editing the original.
- Q: How are permissions granted? → A: Support both links or QR codes and named accounts identified by username or email.
- Q: When can learners see feedback? → A: Practice allows individual checks. Mock Exam reveals answers after submission.
- Q: What can learners configure? → A: Mode, question count, independent shuffles, history filters and an optional Mock Exam timer. Practice can resume without a deadline.

## User Scenarios & Testing

Each story is P1. The steps below serve as independent acceptance scenarios.

### User Story 1 — Organize subjects (P1)

A new learner needs a home for the first quiz. Start with an empty library. Add Data Mining and see zero quizzes and an Add Quiz action. Add Machine Learning, reload and verify both subjects open independently.

### User Story 2 — Draft quizzes (P1)

In Machine Learning, save Regression with one question missing its key. Reload and verify the content and subject. Publishing points to the incomplete question without discarding input. Supply the key, add another valid question and publish. Save Classification as a draft. The subject lists two quizzes, only Regression can start, and neither appears in Data Mining.

### User Story 3 — Take and review a quiz (P1)

Use a four-question answer key to check scoring and feedback.

1. Change A to B on a single-choice question. Navigate away and back. Only B remains selected and progress counts the question once.
2. Leave one question blank. Submitting reports one omission and lets the learner return without losing choices.
3. Confirm with two correct, one wrong and one blank. Expect 2/4 (50%) and a per-question comparison.
4. Retry from zero with answers hidden.
5. In Practice, selecting one option on a multiple-answer question reveals nothing until Check. Only that question unlocks feedback. Mock Exam offers no Check action.
6. In a ten-question quiz, previously miss 2 and 5, later correct 2, and never answer 9 and 10. With all others answered correctly, the filters return {2,5} and {9,10}. Requesting one unseen question returns only one.
7. Start a ten-minute Mock Exam with both shuffles. Resume elsewhere after three minutes. Expect seven minutes left and identical choices and order. Expiry submits once despite blanks.
8. Switch setup from timed Mock Exam to Practice. Check question 1, select without checking question 2, pause and resume on a phone the next day. The second question retains the selection without feedback. The first retains feedback.

### User Story 4 — Manage an account (P1)

Register with username, email and password. An empty profile shows the email and display name. Rename the profile and sign in on another device to see the change. Signing out or switching accounts blocks old private links and browser history. A new Google account needs no password. Canceling Google returns to sign-in. If emails match, authenticate the original account and explicitly link Google. Canceling leaves the account unchanged.

### User Story 5 — Resume study (P1)

Answer three of ten questions, change question 2, open question 5 and wait for Saved. On another device the profile shows the subject, quiz and 3/10. Resume from profile or subject at question 5 with the updated answer and question 4 blank. Submission removes the active entry. Starting again preserves the latest result until the next submission in that category.

### User Story 6 — Extract a quiz (P1)

From Add Quiz, copy the [Vietnamese prompt](prompt.txt) or select it manually. Attach the source to an external tool that reads PDF, PNG, JPG or JPEG and save Markdown or ZIP. Offer a [sample](de-mau.md) without uploading anything. With one keyed, one unkeyed and one unclear question, only the clear unkeyed one qualifies for an optional AI answer.

### User Story 7 — Import and review (P1)

Import the sample into one subject. Expect two questions and no outstanding reviews. Expand to see three choices per item and correct positions 2 and 1. Cancel creates nothing. Confirm once, reopen the draft, publish and score 2/2. Remove the second key to test review and duplicate-title handling. Verify inline, shared and option images on another device. A broken image names the affected question and file, and can be replaced before publication. In the [shared example](de-context.zip), retrying only question 2 retains the chart.

### User Story 8 — Share learning material (P1)

Share a subject with two ready quizzes and one draft. Both URL and QR reveal two, then three after publication. A quiz link opens only that quiz after sign-in. Two recipients see independent choices and scores. Save a synchronized reference and an authorized duplicate. Editing the original updates only the reference. Revoke the subject link and verify a separate quiz link still works. Revoke both and retain the independent copy. A named editor keeps access after the general link is disabled. Forwarding a take-only link never transfers editor rights.

### User Story 9 — Edit a question (P1)

Change the second question of a shared quiz while another learner is answering it. Replace an image and add a correct image option. Cancel leaves everything intact. Removing the last key blocks publication. Review or discard the old explanation. After publication, new attempts see the update through the same link. Earlier attempts retain their version.

### User Story 10 — Understand an answer (P1)

Enable explanations to append the [explanation prompt](prompt-giai-thich.txt). The [sample archive](de-mau.zip) shows two explanations. Mock Exam hides them until submission. Question 2 then shows the calculation 3/5 and its source. Importing the plain quiz alone still works and shows no empty explanation controls.

### User Story 11 — Retry mistakes (P1)

Submit five questions with 2 and 4 wrong and 5 blank. Retry only 2 and 4 with images, clear selections and hidden feedback. Getting one right scores 1/2 independently of the original 2/5. Retry again with just the remaining mistake. Hide this action if none remain.

### User Story 12 — Choose an interface language (P1)

A first-time visitor sees Vietnamese and can select English before signing in. Switch languages during import review and during an attempt. Keep unsaved edits, flags and selections. A timed exam continues counting down. Sign in elsewhere and verify the saved preference. Another account retains its own language.

### Edge Cases

- Trim names and compare without case. Reject empty and duplicate subject names per owner, quiz titles per subject and choices per question. Different subjects may reuse titles.
- Preserve input after failed saves, show retry and warn before leaving with unsaved edits. Retry after reconnecting. On a conflicting device update, offer reload without silently overwriting newer progress.
- Reject invalid credentials, duplicate registrations and blank display names without changing the current account. Do not expose content through invalid links. After revocation, refuse further navigation, saves or submission without another grant. Preserve prior saved progress.
- Disable sharing for drafts and subjects with no ready quiz. If an unfinished attempt exists, offer resume or confirmed discard. Identify earlier revisions when retrying old results.
- Disable start on empty filters, impossible counts or invalid time limits. On offline expiry lock the exam, score the last saved answers and report unsaved changes on reconnect.
- Reject malformed files without partial creation. Missing keys, required images or unresolved text block publication. Malformed optional explanations can be skipped after confirmation.

## Requirements

### Functional Requirements

- **FR-001** — Create subjects and show their quiz count, list and Add Quiz action.
- **FR-002** — Place each new quiz in the open subject. Show subject while editing, title, status and question count in the list. Count drafts.
- **FR-003** — Let authors add, edit and remove questions and choices and toggle each correct option.
- **FR-004** — Save a named incomplete draft and reopen saved content across sessions and devices.
- **FR-005** — Publish only nonempty quizzes. Require a stem, at least two distinct nonempty options and at least one correct answer per question. Apply the naming rules above.
- **FR-006** — Start only published quizzes. Display position, total, answered count and single or multiple choice instructions. Allow navigation, skipping and changing unchecked answers. Multiple choices toggle independently.
- **FR-007** — Choose Practice or Mock Exam before each attempt including retries. Practice allows Check after at least one selection and locks that response. Mock Exam hides feedback until submission. Manual submission asks for confirmation only when blanks remain.
- **FR-008** — Score one point for an exact unordered set match. Partial or excess choices are wrong. Empty selections are blank. Both score zero. Show correct over total, rounded percentage, wrong count and blank count.
- **FR-009** — Label each review outcome in words and compare submitted and correct choices. Full retry starts empty on the current quiz.
- **FR-010** — Support all 12 flows on phones and desktops in each locale defined by FR-051 without horizontal scrolling for long questions.
- **FR-011** — Register with unique username, email and password. Sign in with username or email and password, or Google. Require sign-in for library, profile and attempts. Enforce editing grants. Profiles, progress and results are private.
- **FR-012** — Show email, editable nonblank display name, unfinished attempts and latest results per quiz, mode and scope. Show empty states.
- **FR-013** — Keep at most one active attempt per account, quiz and mode. Autosave selection, check, navigation and pause events with ordered items and choices, current position, selections, checked states, mode, optional deadline and timestamp. Distinguish saving, saved and unsaved.
- **FR-014** — Show answered over total and resume controls on subject and profile pages. Practice pauses without submitting and restores across sign-out, closure or device changes, including retries. Keep the attempt open if pause fails.
- **FR-015** — On submission save results and selections and close the attempt. Failed manual submission preserves it for retry until any deadline.
- **FR-016** — Offer prompt copying, instructions and a downloadable sample in Add Quiz. Preserve source wording, flag uncertain content and only suggest answers under FR-037.
- **FR-017** — Load one UTF-8 Markdown quiz with LF or CRLF, ignoring blank separators outside protected content.
- **FR-018** — Preview the target subject, editable title, count, flagged questions, choices, key markings and line or question errors. Allow cancel and file reselection without library changes.
- **FR-019** — Block structural errors. Confirmation creates exactly one named draft without overwriting another quiz. Apply FR-005 and all mandatory review checks before publication.
- **FR-020** — Request direct crops from the original page, retaining axes, labels, units and legends while excluding adjacent questions and solutions. Mark missing crops with source location.
- **FR-021** — Accept standalone Markdown plus optional local images or a ZIP containing one root quiz, optional explanation file and images directory. Reject duplicate paths, traversal, multiple quizzes and remote image references. Never fetch remote content automatically.
- **FR-022** — Show images in order in stems and choices, including image-only options. Support zoom in preview, attempts and results. Allow replacement and block publication with missing or unreadable images.
- **FR-023** — Store referenced images privately with the quiz, reuse shared assets and restore them without the original device or file.
- **FR-024** — Show Google sign-in alongside password sign-in. Create one profile for a new Google identity. Cancellation and failure create neither account nor session and allow retry.
- **FR-025** — Never merge on email alone. Require authentication of both identities and explicit profile confirmation. Avoid duplicate profiles during linking.
- **FR-026** — Only owners manage sharing. Show scope, audience and permissions for take, duplicate and edit-original access. Allow public links alongside direct grants by username or email.
- **FR-027** — Offer a copyable URL and matching QR. Return to the exact shared item after authentication.
- **FR-028** — Subject grants cover current and future published quizzes. Quiz grants cover only the specified quiz. Allow synchronized library references. Authorized copies retain images and explanations without grants or progress. Editors update the original. Learners can resume and review their own results.
- **FR-029** — Combine the rights of all active subject and quiz grants, including direct and redeemed link grants. Duplicate and edit each include taking but do not imply one another. Recompute permissions on every operation. Change or revoke each grant independently. Forwarding cannot convey a private grant. Deny revoked access through links, QR, library and profile unless another grant applies. Re-enabling creates a fresh URL.
- **FR-030** — Owners and authorized editors can modify individual questions, stem and option images, choices, order, keys, explanations and sources. Reordering preserves image and key associations.
- **FR-031** — Allow cancellation. Reject stale draft saves and publication without changing the stored revision. Preserve local edits, show differences and let the editor reload or reapply changes to the latest draft before explicitly saving. Validate edited revisions and review affected explanations before publishing. Preserve content, keys, explanations and scores of active and submitted attempts.
- **FR-032** — Offer optional explanations, off by default. Request ZIP even without images. Prioritize supplied materials, allow source-only or verified external references, and distinguish calculations from unverified claims.
- **FR-033** — Match optional explanations by original question number, independent of order. Preview counts and errors. Skip ambiguous entries without shifting others. Allow quiz-only import. Keep explanations attached after reordering and filtering.
- **FR-034** — Reveal explanation and sources for a checked Practice question or after submission. Include correct, incorrect and skipped questions where available. Preserve uncertainty warnings. Open external sources only on request.
- **FR-035** — Retry only wrong answers from the selected submission, excluding blanks. Reset selections, retain original content and images, preserve order unless shuffled and hide the action for zero mistakes.
- **FR-036** — Save retry progress and scores separately even for shared quizzes. Score against retry size. Full retry opens the complete current quiz.
- **FR-037** — Offer [AI key suggestions](prompt-dap-an-ai.txt) independently of explanations, off by default. Append before explanation instructions. Select existing choices only when the complete key is clear and the source provides none.
- **FR-038** — Preserve readable source text including mistakes, labels, signs, numbers and formulas. Only normalize layout and structural markers. Never invent options or questions, complete intentional blanks or substitute reference material for source text.
- **FR-039** — Distinguish source and suggested keys. Show suggestion counts and labels. Require confirmation or correction per question. Allow multiple marks of one type and flag mixtures. Hide provenance in the player.
- **FR-040** — Highlight each reconstructed fragment in stems and choices with source position and pending count. Review independently of answer suggestions. Never infer keys from reconstructed text.
- **FR-041** — Allow accept, edit and accept, or reject per fragment. Rejections require correction or confirmation that no text is missing. Preserve draft decisions. Locate malformed markers and block unresolved publication. Show only approved text when playing.
- **FR-042** — Default preview lists only questions needing review, once each with original number and all issues. Include uncertain text, AI keys, broken images and invalid items. Missing optional explanations do not count. Keep totals visible and remove resolved items from the collapsed view.
- **FR-043** — Expand all questions in source order or collapse without losing edits or approvals. When none need attention show an empty state and keep expansion available. Saving never requires expansion.
- **FR-044** — Only Mock Exam offers an optional positive whole-minute limit. Practice has no deadline or automatic submission. Both modes independently shuffle questions and choices once at start while preserving associations and resume order. Authors can lock choice order per question. Always honor locks for positional references such as “both A and B” or “all of the above”. Keep original labels in source data. Resolve mapped explanation references by option key against the saved display order. Lock order if a reference cannot be mapped safely.
- **FR-045** — Filter by all, ever wrong or never answered before selecting a count from one to the eligible total. Track graded answers across modes per user and question. A later correction does not erase a past error. Blanks alone leave a question unseen. Sample without replacement when shuffling, otherwise take the first eligible items. Keep FR-035 separate.
- **FR-046** — Timed exams count continuously from Start across page closure and device changes. Submit exactly once at expiry without a blank warning. Separate custom, full and retry results.
- **FR-047** — Allow authors and editors to manage shared context with ordered text, tables, formulas, code and images. A question may reference one context in its revision. Show affected questions and require unlinking before deletion. Copies are independent and older attempts retain their context.
- **FR-048** — Show one warning per shared issue with all affected question numbers. Count each question once. Repair at the source. Block publication for unresolved links, images or reconstructed text. Show valid context with related questions in expanded preview.
- **FR-049** — Display collapsible context above the current question during attempts and review, including direct entry mid-group. Support zoom and restore the correct revision. Distinguish original numbering from attempt position.
- **FR-050** — Filter and select the exact count before grouping. Shuffle groups as units, preserving internal order and treating standalone questions as singletons. Without shuffle preserve source order. Include only needed contexts. Context never adds siblings, points or question counts.
- **FR-051** — Offer Vietnamese (vi) and English (en) in a keyboard-accessible language selector before sign-in and throughout the signed-in interface. Default to Vietnamese on first visit. Localize navigation, authentication, controls, status, validation, accessibility labels, dates, timers and results.
- **FR-052** — Remember the guest preference on the device. Initialize a new profile with that preference. An existing profile takes precedence at sign-in. Sync signed-in changes across devices and fall back to Vietnamese for missing translations.
- **FR-053** — Switch in place without discarding form input, review decisions, order, checked states, selections, position or deadlines. Never translate source content, user titles, shared context, images, explanations or copied Vietnamese prompts. Import syntax and grading remain language-independent.

### Import formats

See the [import contract](contracts/import.md) for exact question, context, image, explanation and review syntax. The [plain quiz](de-mau.md), [explanations](giai-thich.md) and [shared chart quiz](de-context.md) are Vietnamese learner-facing fixtures.

### Key Entities

- Account and profile own the library, locale, attempts and private results.
- Subjects contain draft or published quizzes. Each revision contains ordered questions with choices, keys, optional context, assets and explanations.
- Direct grants and share links control access. QR codes encode links. Copies have independent ownership.
- Attempts retain quiz revision, scope, mode, order, responses and timing. Retry attempts reference the source result. See the [data model](data-model.md).

## Success Criteria

### Measurable Outcomes

- **SC-001** — At least 4 of 5 new users create a subject and publish three supplied questions within five minutes.
- **SC-002** — All six quizzes in two subjects with three quizzes each retain content, status and subject after reopening.
- **SC-003** — Every all-correct, all-wrong, blank, changed-choice and partial submission matches the reference key.
- **SC-004** — At least 4 of 5 users identify a mistake, find its answer and start a retry within one minute.
- **SC-005** — Complete all 12 journeys at 360 and 1280 pixels with a 300-character question without horizontal page scrolling.
- **SC-006** — All ten device switches after Saved restore position, counts and selections exactly.
- **SC-007** — Twenty private-link or browser-back checks after sign-out or account change expose no prior private data or edits.
- **SC-008** — At least 4 of 5 users rename their profile and resume within one minute of signing in.
- **SC-009** — Copied prompts match published text. Expanded preview preserves all items, order and marks in three checked PDF, PNG and JPEG extractions.
- **SC-010** — Empty files, missing titles, duplicate numbers and malformed choices create no quiz. Missing keys block publication. For A+C, C+A earns one point and A or A+B+C earns zero.
- **SC-011** — Two stem images, one image-only option and one chart used twice retain all five placements and labels in expanded preview, a second device and review.
- **SC-012** — Missing images, corrupt images and required review markers each identify the location and block publication.
- **SC-013** — After linking, Google, username and email sign-ins restore the same profile and progress. Cancellation creates no duplicate.
- **SC-014** — All four URL/QR and subject/quiz combinations resolve correctly for signed-in and signed-out visitors after authentication without exposing drafts or others’ scores.
- **SC-015** — Old links and QR codes fail after revocation and reissue in both scopes. Independent grants remain effective. Combine a subject take link, a direct quiz edit grant and a duplicate link. Revoke edit, then duplicate, then take. Verify each right disappears separately and unrelated scores remain private.
- **SC-016** — Editing question 2 leaves question 1 and active and completed attempts unchanged. A new attempt receives the revised key. With two editors on the same draft version, only the first write succeeds. The second retains local changes and can explicitly reapply after loading the latest version.
- **SC-017** — Full, partial, reordered, duplicate and absent explanations allow valid quiz import without mismatches or early feedback.
- **SC-018** — Story 11 produces retries of two and one questions. The original score remains 2/5 after sign-in.
- **SC-019** — All four prompt combinations preserve supplied keys, skip unclear items, respect disabled suggestions and block unconfirmed keys.
- **SC-020** — For each reviewed source fixture, require zero invented questions or choices, zero changes to readable text including typos, minus signs, negations and formulas, and flags on all unreadable spans. Compare external extraction and parser output separately using the protocol in quickstart.md. Record discrepancies and untested runs explicitly.
- **SC-021** — Flag two unclear stem fragments and one choice fragment. Accept one, edit and accept another and reject the third. Only the third remains pending after reload. No markup appears after resolution.
- **SC-022** — With only questions 3 and 17 flagged among 50, show two entries even if 3 has two issues. Resolve one issue, expand all, resolve 17 and collapse to see only 3. Resolve the last issue and verify expansion still works.
- **SC-023** — Story 3 scenarios 6 and 7 preserve filters, count, order and remaining time. Expiry yields one result. Equivalent answers score equally in all four shuffle combinations. A locked item retains its order. An unlocked item with a mapped explanation still identifies the correct displayed choice after shuffling and resuming.
- **SC-024** — After 24 hours Story 3 scenario 8 restores every selection, order, check state and position without submission for full and retry Practice.
- **SC-025** — In the shared sample, 1 and 2 stay together in order when shuffled. Question 3 has no chart. Resume question 2 alone and review its chart with a one-question denominator.
- **SC-026** — Removing the shared chart produces one warning affecting two questions. One replacement repairs both. Republishing leaves copies and older attempts unchanged.
- **SC-027** — Run all 12 flows in each language. Check for missing labels, untranslated application messages and raw translation keys. A fresh visitor sees Vietnamese. English persists after reload and follows the same account to another device.
- **SC-028** — Switch languages twice during an unsaved import, paused Practice and a running ten-minute exam. Preserve all changes, review flags, question order and selections. After three elapsed minutes the exam has seven minutes left. Both interfaces copy identical Vietnamese prompts and preserve source content.

## Assumptions

- Personal study requires connectivity for cross-device saves. Timers default to off. No public leaderboard or complete submission archive is planned.
- Shared references follow the original until access ends. Independent copies survive revocation.
- Learners use an external AI tool and verify its output. Importing the earlier Vercel prototype is outside scope.
- The interface defaults to Vietnamese. Changing interface language leaves the document language and question content intact.
