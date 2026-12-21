# Proposed HTTP contract

Paths are relative to /api. Use UTF-8 JSON and ISO UTC timestamps. Require a Better Auth session except for public authentication flows. Validate write origins, rate limits and object permissions. Never log tokens, quiz text or answers.

Return 401 for missing sessions, 403 for insufficient rights, 404 for missing or expired resources, 409 for stale revisions, 422 for invalid input and 429 for throttling. Return stable code, message, field and optional questionNumber. Translate application errors by code in the selected locale.

| Method and path | Request and outcome |
|---|---|
| GET/POST /auth/* | Registration, email or username and password, Google, session, sign-out and explicit linking. Authenticate the original account for matching unlinked emails |
| GET/PATCH /me | Return private profile, active attempts and latest results by mode and scope. Accept partial displayName and interfaceLocale updates. Allow only vi or en. Reject unknown explicit values with 422. Changing locale must not update an attempt |
| GET/POST /subjects | List the personal library or create a named subject |
| GET/POST /subjects/{id}/quizzes | List accessible quizzes or create a named draft with optional content |
| POST /assets/uploads | Name, type and bytes return a staging key and a short-lived, path-scoped Vercel Blob upload token. Validate the actual private blob before attaching. GET /assets/{id} checks current access before streaming private bytes |
| POST /imports/validate | Quiz text, optional explanations and asset keys return previewId, counts, issues and questions without creating a library item |
| POST /imports/{id}/confirm | Subject, title, reviewed content and requestId return one draftId even on retries |
| GET/PATCH /quizzes/{id}/draft | Authorized editors submit version and changes to questions, contexts, assets, answers, explanations or reviews. Include shuffle policy and stable option references. Require lockVersion and baseRevision on PATCH. Return the new draft version |
| POST /quizzes/{id}/publish | Require lockVersion and baseRevision. Validate both and publish atomically, then return revisionId |
| POST /grants, PATCH/DELETE /grants/{id} | Only owners create, change or revoke target rights for a recipient or link. Return a URL on link creation for copying and QR generation |
| POST /shares/resolve | Resolve token to current scope and rights. Return to the item after authentication. POST /library saves a reference. POST /duplicates accepts targetId, destinationId and title |
| POST /attempts | Accept quizId, mode, scope, filter, count, shuffleQuestions, shuffleOptions, minutes and sourceAttemptId as applicable. Return attemptId, version, serverTime, deadlineAt and ordered items. Reject minutes in Practice |
| GET /attempts/{id} | Return saved display order, position, ordered choices, selections and permitted feedback. Never send hidden keys, provenance or private review metadata |
| PATCH /attempts/{id} | Submit version, questionKey, selectedKeys and position. Return version and savedAt. Preserve local input on conflict |
| POST /attempts/{id}/check | Practice only. Accept questionKey, selectedKeys and version. Lock and return feedback for that question |
| POST /attempts/{id}/{action} | Practice supports pause and resume. Confirm abandon and manual submission with blanks. Return state or results with missed questions |

## Write conflicts, quotas and grants

A stale draft PATCH or publish returns 409 with current versions and no mutation. Preserve local edits for comparison and explicit reapplication. A client must never retry by silently replacing the version. Recheck editor rights before returning current data. Editors may save normally. After a conflict, only the owner may explicitly replace the draft via PATCH with an override object containing the reviewed lockVersion and baseRevision. Reject a subsequent change with 409. Overwriting a draft never publishes it.

Before issuing upload tokens, reserve bytes against configured user and project limits. Refuse over-capacity requests with 409 and code STORAGE_QUOTA_EXCEEDED, without issuing a token. Verify actual bytes before attachment. Release reservations on failure or expiry. Preserve local input for retry.

Union active direct and redeemed link rights across subject and quiz. Duplicate and edit each include take, independently. Revocation removes only the affected grant. Enforce these rules on reads, uploads, edits, duplication and publication. Sharing administration remains owner-only.

## Shared context and authorization

Drafts and previews include contexts with key, sourceCode and ordered blocks. Questions carry contextKey or null. Shared issues include contextKey and affectedQuestionNumbers. Validate same-revision references and block unresolved publication. Persist order after grouping. Return only relevant contexts once each, including on resume and review. Remap keys when duplicating.

Verify attempt ownership and current access on every read and write. Revocation cannot erase downloaded images. Keep the store token on the server and return private, non-cacheable responses. Expiry and manual submission share one transaction. The client clock is for display only.
