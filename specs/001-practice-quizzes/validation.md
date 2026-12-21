# Implementation and validation audit

The checklist covers T001–T090. A checked task denotes implemented behavior with local evidence. The planned module paths are consolidated into src/features/StudyApp.tsx, src/server/study.ts, src/db/setup.ts, src/features/imports, src/app/api and the tests below. The UI uses inline Vietnamese and English pairs and a shared error catalog. Separate catalog extraction and exhaustive parity checks remain open. An unchecked task may have a working subset.

## Task coverage and remaining checks

| Range | Implemented and inspected | Remaining evidence or implementation |
| --- | --- | --- |
| T001–010 | Local replica set, session, quota, private read guards, toolchain | Production authentication check |
| T011–016 | Subject normalization, uniqueness, library navigation, personal counts | Dedicated two-library browser isolation scenario |
| T017–022 | Draft persistence, two versions, revision history, transactional publication | Broader mixed-image editing matrix |
| T023–029 | Exact sets, history, checked feedback, expiry, timed mode, shuffled snapshots | Complete mixed scoring matrix |
| T030–035 | Sign up, password session, profile, sign out, explicit linking UI | Google cancellation and reauthentication |
| T036–041 | Versioned saves, pause and resume, stale write rejection | Multi-device transfer and full 24-hour soak |
| T042–047 | Four prompt combinations, sample download, clipboard | Denied prompt endpoint test and independently reviewed source fixtures |
| T048–054 | Server preview, atomic confirm, path and dimension validation, review, image quota | Full endpoint denial matrix, archive and source fidelity fixtures |
| T055–061 | Direct and link grants, QR, subject and quiz copies, live access checks | Three-account browser grant overlap, device QR scan |
| T062–067 | Version conflict comparison, explicit owner overwrite, immutable publication snapshot | Additional multi-editor regression cases |
| T068–073 | Optional sections, warnings, source display, label substitution, gated feedback | Full explanation matrix and source provenance |
| T074–079 | Subset retries retain source order and context, independent results | Full retry chain and additional denial cases |
| T080–086 | Profile preference, guest language and runtime switches | All-route catalog and separate-device language matrix |
| T087–090 | Selected layouts, concurrency, local throughput and cleanup | Full browser matrix, pilot, recovery drill and external comparisons |

## Outcome evidence

Evidence comes from tests/unit/import.test.ts, tests/integration/foundation.test.ts, tests/integration/study.test.ts and tests/e2e/study.spec.ts. Service tests use disposable MongoDB. Browser tests use Chromium and a production build. Partial coverage does not establish an entire success criterion.

| Outcomes | Observed or outstanding |
| --- | --- |
| SC-001, 004, 008 | Participant studies outstanding |
| SC-002, 003 | Subject and quiz isolation, exact sets, wrong and blank cases covered in part. Six-quiz matrix outstanding |
| SC-005 | Selected 360 and 1280 px flows, keyboard focus, 125% CSS zoom and long text. Full journey matrix outstanding |
| SC-006, 007 | Reload after pause and session invalidation covered. Device and browser-back repetitions outstanding |
| SC-009, 010 | Clipboard and sample comparisons, review expansion and malformed input covered in part |
| SC-011, 012 | Shared image, pending markers, invalid image and unavailable chart tests. Full mixed image fixture outstanding |
| SC-013 | Live Google credentials required |
| SC-014, 015 | Generated QR and redeemed URL, revoked link, independent copy. Overlapping subject edit and named quiz take grants verified through staged revocations, including image access. Camera scan outstanding |
| SC-016 | Two-tab conflict and earlier attempt snapshots covered in part |
| SC-017 | Missing, empty, duplicate and unmatched sections, source visibility after feedback |
| SC-018 | One-question retry tested. Full chain outstanding |
| SC-019, 020 | All four prompt combinations checked. Twelve external source comparisons outstanding |
| SC-021, 022 | Fragment acceptance and flagged-only preview. Larger flagged sample and rejection flow outstanding |
| SC-023, 024 | History filters, expired deadline race, locked ordering and pause with a simulated 24-hour-old timestamp. Long-duration soak outstanding |
| SC-025, 026 | Chart shared between questions, missing chart flags and retry context. Replacement round trip outstanding |
| SC-027, 028 | Language changes in review, paused practice and timed exam. Complete bilingual route audit outstanding |

See [operations](../../docs/operations.md) for local timing measurements, provider configuration and recovery procedure.

Local checks cover 5 unit tests, 19 integration tests and 6 Chromium journeys, including reconnect after an offline answer, moving choices and questions, image replacement, and reopening incomplete drafts. A separate localhost smoke test verified Atlas setup, email sessions, Google login and private Blob read/write and denial of anonymous reads. Hosted acceptance remains separate.
