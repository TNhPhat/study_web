# Study Web data model

Use MongoDB Atlas with BSON ObjectId references and UTC dates. Serialize identifiers as strings in HTTP responses. Resolve the actor from the server session. Only the server accesses collections. Validate references and ownership explicitly on every write. Use the Better Auth adapter's own identity mapping.

## Collection layout

Each entity below maps to a collection except options, which are embedded in their question, and ordered context blocks, which are embedded in their context. Store private image keys and metadata only. Keep responses, keys and large question sets outside the parent document. Reject oversized records before publication. Use explicit projections to withhold keys from learner payloads.

Run idempotent index setup before accepting traffic. Create unique compound indexes on subjects(owner_id, normalized_name), quizzes(subject_id, normalized_title), revisions(quiz_id, number), contexts(revision_id, source_code), questions(revision_id, question_key), responses(attempt_id, question_key) and question_history(user_id, quiz_id, question_key). Use a partial unique index on attempts(user_id, quiz_id, mode) where active is true, including paused attempts. Index active deadlines for reconciliation. Use conditional version filters and check matched counts for concurrency.

| Entity | Fields and invariants |
|---|---|
| user, session, account, verification | Managed by Better Auth. Unique normalized email and username. Google users may initially omit username. Nonblank display name. Each provider identity belongs to one user |
| profile | One per user. interface_locale is vi or en, default vi. Initialize from the guest preference and sync later changes without modifying quizzes or attempts |
| subjects | id, owner_id, name, normalized_name. Unique per owner after trimming, Unicode normalization and case folding |
| quizzes | id, subject_id, owner_id, title, active_revision_id, draft_id. Unique normalized title per subject. The subject owner owns the original |
| revisions | id, quiz_id, number, status, edited_by, base_revision, lock_version. Publish an immutable version and switch the active pointer atomically |
| contexts | revision_id, context_key, source_code and ordered blocks. Unique source code per revision. Images use asset_refs |
| questions, options | revision_id, stable question_key, optional context_key constrained to the same revision, option_key, position, content and image references. Store shuffle_options per question and preserve original labels. Unique sibling positions. At least two distinct choices, including image-only choices |
| answer_keys, explanations | Separate nonempty set of correct option keys per question and revision. Optional explanation and sources. Keep verbatim text plus validated reference spans mapped to option keys. Invalidate stale mappings after edits and lock ambiguous references. Withhold until feedback is authorized |
| review_items | draft_id, question or context key, optional option_key, issue type, source location, suggested text and pending/accepted/corrected/rejected status. Block unresolved mandatory issues |
| assets, asset_refs | Private object key, owner, type, byte size, staging or attached state and placement. Retain objects referenced by older revisions or copies. Account for staged and retained bytes by owner, counting shared physical objects once globally. Reserve capacity atomically and release abandoned reservations. |
| grants | id, exactly one subject_id or quiz_id, exactly one user_id or token digest, permissions and revoked_at. QR encodes the same URL |
| library_refs | user_id, target, grant_id. Validate effective permissions on each access. Duplication creates independent ownership and IDs, retaining content, images and explanations but no grants or progress |
| attempts | user_id, quiz_id, revision_id, mode, scope, source_attempt_id, started_at, deadline_at, status, version, current_position, ordered keys, scores and counts. At most one active attempt per user, quiz and mode |
| responses | attempt_id, question_key, selected_keys, checked_at, outcome. One document per touched question. Unique selected keys must belong to that question. Grade by stable key |
| question_history | user_id, quiz_id, question_key, ever_answered, ever_wrong. Update on check or submission. Ignore blanks. No full history display required |

## State transitions and integrity

- Publish only validated drafts. Base later edits on the active revision. Compare lock_version and base_revision atomically on save and publish. Increment lock_version on success. On conflict retain local edits for comparison and explicit reapplication. Keep old attempts pinned to their revisions. Give new questions new keys.
- Taking is the base right. Duplicate and edit-original rights are independent and each includes taking. Combine active subject and quiz grants. Only owners manage sharing. Results stay private.
- Practice can pause and resume indefinitely with a null deadline. Paused attempts retain their active slot. Lock checked responses. Mock Exam ends on submission or expiry. Allow explicit abandonment after confirmation.
- Filter and sample before grouping. A context never contributes points. Retrying mistakes uses the source revision and wrong questions. History filters use accumulated flags.
- Verify version, status and database time on writes. In a retryable transaction, conditionally update the active attempt by ID, version and status. Clear active on finalization or abandonment. On a competing finalization, read the committed result. Atomically grade exact sets, save results and update history. Repeated submissions return the stored result. Index active deadlines, attempts by user, grants by target and review issues by draft.
- Keep latest results separately for full, custom and retry scopes by mode. Retain outstanding attempts and referenced revisions. Measure usage before setting cleanup policies.
