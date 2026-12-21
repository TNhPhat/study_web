# Study Web

## Working in this repository

- Check the repository root, current branch, git status and remotes before editing. Preserve unrelated work and local Spec Kit configuration. Avoid machine-specific paths.
- Write project documentation and identifiers in English. Communicate with the owner in Vietnamese. Support both Vietnamese and English in the application, defaulting to Vietnamese. Keep AI prompts and learner-facing Vietnamese fixtures in their original language.
- The repository begins with design documents. Check package.json and actual scripts before running commands from the planned quickstart.

## Specifications

Read the [specification](specs/001-practice-quizzes/spec.md) and [plan](specs/001-practice-quizzes/plan.md). Follow the applicable Spec Kit stage from specification through clarification, planning, tasks and implementation. Check tasks.md when present. Use requirement and outcome IDs to select tests.

Keep the [data model](specs/001-practice-quizzes/data-model.md), [API](specs/001-practice-quizzes/contracts/api.md), [import rules](specs/001-practice-quizzes/contracts/import.md), prompts and fixtures consistent.

## Proposed architecture

- Use Next.js App Router, strict TypeScript, React and Tailwind CSS. Use npm and keep the lockfile current when the app exists.
- Keep routes in src/app, feature UI in src/features, permissions and business logic in src/server, and MongoDB collections and indexes in src/db. Separate grading and parsing from rendering.
- Use Better Auth with its MongoDB adapter, MongoDB Atlas via the native Node.js driver and private Vercel Blob. Require explicit confirmation for Google linking. Verify permissions per operation on the server.
- Keep secrets and personal study data out of Git. Withhold answer keys and explanations until feedback is allowed.

## Product invariants

- Practice can pause indefinitely. Only Mock Exam can have a timer. Preserve question and option order, feedback state and progress across device and language changes.
- Grade exact sets. Distinguish missed questions in one submission from a history of mistakes.
- Default import preview to flagged questions. Preserve readable text, flag AI reconstruction and answer suggestions, and allow missing explanations. Keep shared context available when filtering.
- Distinguish taking, duplicating and editing the original. Preserve prior revisions and scores.

## Validation and Git

Follow the [validation guide](specs/001-practice-quizzes/quickstart.md) when the relevant scripts exist. Use Vitest for business rules, integration tests for data and permissions and Playwright for user journeys. Check documentation links and consistency. Report executed checks separately from planned tests.

Use codex/ for new branches unless asked otherwise. Stage only relevant files and inspect the staged diff. Push or deploy only on request.
