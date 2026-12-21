# Study Web data model

Use UUIDs, UTC timestamps and foreign keys. Resolve the actor from the server session. Browsers never receive direct table access.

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
| responses | attempt_id, question_key, selected_keys, checked_at, outcome. One row per touched question. Unique selected keys must belong to that question. Grade by stable key |
| question_history | user_id, quiz_id, question_key, ever_answered, ever_wrong. Update on check or submission. Ignore blanks. No full history display required |

## State transitions and integrity

- Publish only validated drafts. Base later edits on the active revision. Compare lock_version and base_revision atomically on save and publish. Increment lock_version on success. On conflict retain local edits for comparison and explicit reapplication. Keep old attempts pinned to their revisions. Give new questions new keys.
- Taking is the base right. Duplicate and edit-original rights are independent and each includes taking. Combine active subject and quiz grants. Only owners manage sharing. Results stay private.
- Practice can pause and resume indefinitely with a null deadline. Paused attempts retain their active slot. Lock checked responses. Mock Exam ends on submission or expiry. Allow explicit abandonment after confirmation.
- Filter and sample before grouping. A context never contributes points. Retrying mistakes uses the source revision and wrong questions. History filters use accumulated flags.
- Verify version, status and database time on writes. Lock the attempt on submission. Atomically grade exact sets, save results and update history. Repeated submissions return the stored result. Index active deadlines, attempts by user, grants by target and review issues by draft.
- Keep latest results separately for full, custom and retry scopes by mode. Retain outstanding attempts and referenced revisions. Measure usage before setting cleanup policies.
