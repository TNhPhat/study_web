# Validation guide

These scenarios are planned. Run them after the application, scripts, lockfile and database setup scripts exist.

## Setup

Use Node.js 22, npm, an isolated MongoDB Atlas test database on a replica set, a private Vercel Blob store and a Google OAuth Web client. Configure http://localhost:3000/api/auth/callback/google and the corresponding deployment callback. Copy .env.example to .env.local. Set MONGODB_URI with a database name and a least-privilege database user. Allow network access from the test runtime. Set BETTER_AUTH_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, BLOB_READ_WRITE_TOKEN and CRON_SECRET for the corresponding integrations. Use separate test and production credentials. Keep secrets out of Git and browser bundles. Use only an empty test database.

~~~sh
npm ci
npm run db:setup
npm run db:seed:test
npm run dev
~~~

Run checks in another terminal from the repository root.

~~~sh
npm run typecheck
npm run lint
npm test
npm run test:integration
npx playwright install chromium
npm run test:e2e
~~~

Repeat db:setup to verify idempotent indexes and validators. Exercise a transaction rollback and a duplicate active attempt. Check private image access after revocation. Verify expired attempts finalize on access even when the scheduled sweep is disabled.

## Source comparison protocol (SC-019 and SC-020)

Prepare a PDF, PNG and JPEG with permission to use them. Record a human-checked transcript, choice order, answer provenance, unreadable spans and page references in tests/fixtures/extraction/. Include negation, a minus sign, a formula, a typo, an unclear fragment and an order-sensitive option.

Run all four prompt combinations for each input. Record the tool, date, settings and raw output for each of the 12 runs. Compare source text against the reviewed transcript after normalizing only layout and format markers. Count invented or missing items, changed readable spans, missed review flags and incorrect key provenance per run. Report failures and unavailable runs separately. Never replace raw output with corrections.

Independently parse reviewed Markdown and compare the result with expected structured records. Also compare each available raw output with its parsed rendering to isolate importer changes. A parser pass cannot establish external extraction accuracy.

## Acceptance runs

1. Create two accounts and two subjects with three quizzes each, including drafts. Test sign-out, account isolation, matching Google email, cancellation and explicit linking. All three sign-in methods should reach the same linked library. SC-002, 007, 008, 013.
2. Follow the [import contract](contracts/import.md) with both basic samples, images, unclear text, suggested keys, duplicate files and reordered explanations. Verify the 50-question preview shows two flagged items and retains edits. SC-009–012, 017, 019–022.
3. With A and C correct, test C+A, A, A+B+C and blank. Only C+A scores. Check all shuffle combinations, history filters and explanations. Inspect exam page data for early disclosure. SC-003, 018, 023.
4. Check the first Practice question and answer the second without checking. Pause, advance the test clock 24 hours and resume elsewhere. A ten-minute Mock Exam must have seven minutes left after three minutes. Close the page and race submission against expiry. Expect one result. SC-006, 023, 024.
5. Test QR, links and named grants with three accounts. Duplicate, edit during another attempt and revoke independently. Verify copy isolation, revision stability and loss of access. SC-014–016.
6. Test a 300-character question at 360 and 1280 px with keyboard and zoom. Measure five participants under SC-001, 004, 005, 008. Record completion, errors and time separately from automated results.
7. Import the [shared context fixture](de-context.zip). Test duplicate and missing context codes and multiple references. Retry question 2 alone, collapse and reopen the chart. Remove the chart and repair once. Reimport the [legacy sample](de-mau.zip). SC-025–026.
8. Run all journeys in both languages. Verify default Vietnamese, guest persistence, account precedence, switching devices and separate account settings. Toggle language while reviewing unsaved edits, resuming Practice and taking a timed exam. Compare prompt text byte for byte and check error translations, time remaining and screen reader labels. SC-027–028.

9. Exercise SC-015 and SC-016 with overlapping grants and simultaneous saves and publication. Check the second editor receives a conflict, retains input and can explicitly reapply. Verify revoked editors cannot retry a write.
10. Run SC-023 with a locked positional item and an unlocked item whose explanation references an option by key. Verify each display label after resume, review and retry.
11. Set small account and project byte limits in a disposable environment. Test just below, at and above both limits, including two concurrent reservations. Verify no excess upload authorization, retry after cleanup, and continued access to retained images. Measure p95 saves with 20 warm sessions and preview time for 100 text questions against plan.md.

Cross-check [success criteria](spec.md) and [data integrity](data-model.md). Measure load and quotas under the [plan](plan.md) and rehearse restoring data and images in isolation before release.
