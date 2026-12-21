# Implementation Plan — Study Web

**Feature** 001-practice-quizzes · **Date** 2026-12-21 · **Input** [Specification](spec.md) · **Status** Proposed design

## Summary

Build a bilingual study application for creating, sharing and taking quizzes across devices. Learners run Vietnamese prompts in an external AI tool. The app imports the resulting Markdown and images. See [research](research.md) for cost and design decisions.

## Technical Context

| Area | Decision |
|---|---|
| Runtime | Node.js 22 LTS, strict TypeScript 5.9, Next.js 16 App Router, React 19, Tailwind CSS 4. Pin compatible patches in package-lock at setup |
| Dependencies | Better Auth, Drizzle ORM, postgres.js, Supabase JS for storage, Zod, fflate and qrcode |
| Storage | PostgreSQL and private PNG/JPEG storage. Discard source archives after import |
| Testing | Vitest for parsing, grading and permissions, PostgreSQL integration tests and Playwright for cross-device journeys |
| Platform | Vercel, Node route handlers, keyboard and touch support from 360 px through desktop |
| Localization | Use matched vi and en message catalogs, locale-aware formatting and a persistent selector. Keep stable error codes, URLs, source content and attempts independent of locale |
| Performance targets | With 20 concurrent warm sessions, p95 answer saves under one second. Preview 100 text questions within two seconds on the test machine. Measure image transfer separately |
| Constraints | Prefer free services. No automatic AI upload, public images or early key exposure. Free service pauses can interrupt exams |
| Pilot scale | 100 accounts, 100 quizzes of 100 questions each. These are test targets, not measured capacity |

## Constitution Check

The constitution is an unratified template. No project-specific gates apply. The design covers FR-001–053 and SC-001–028, including identity linking, revision isolation, shared context, timing and language persistence. No exemptions are proposed. Product tests remain pending.

## Project Structure

### Documentation (this feature)

[Research](research.md), [data model](data-model.md), [HTTP contract](contracts/api.md), [file contract](contracts/import.md) and [validation guide](quickstart.md).

### Source Code (repository root)

| Proposed location | Responsibility |
|---|---|
| src/app | Authentication, library, editor, player, results, profile and shared links |
| src/app/api | Route handlers and identity callbacks |
| src/features | Import worker, review, editing, attempts and sharing |
| src/i18n | Catalogs, locale resolution and formatting |
| src/server | Sessions, access checks, grading, persistence and assets |
| src/db and drizzle | Schemas, constraints, migrations and expiry processing |
| tests | Unit, integration and end-to-end scenarios and fixtures |

The browser handles interaction and preview. The server checks identity, permissions, data and scoring. Do not serialize unreleased answers into learner pages.

## Delivery sequence

| Stage | Requirements | Exit check |
|---|---|---|
| Accounts, locale and library | FR-001–004, 011–012, 024–025, 051–053 | Two isolated accounts, remembered language and restored drafts |
| Editing and import | FR-005, 016–023, 030–033, 037–043, 047–048 | Load examples, review AI output and publish without changing older versions |
| Attempts | FR-006–010, 013–015, 034–036, 044–046, 049–050 | Check exact sets, group shuffling, cross-device resume and timed exams |
| Sharing | FR-026–029 | Test direct, URL and QR access with three accounts and revoke each independently |
| Validation | SC-001–028 | Record actual outcomes, quota usage and recovery tests in both locales |

## Complexity Tracking

One web application and one database suffice for the pilot. Immutable revisions protect previous scores. Scheduled expiry and manual submission share one transaction.
