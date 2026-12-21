# Load MD contract

Accept one UTF-8 quiz with optional local images or one ZIP containing a root quiz, optional explanation file and images/ directory. See the [plain sample](../de-mau.md) and [explanation archive](../de-mau.zip). These Vietnamese fixtures and the exact format tokens below are independent of interface language.

1. Normalize BOM and line endings. Preserve original wording, labels, numbers and operators. Start with a level-one title, optional context blocks and consecutive `## Câu N` headings from 1. Place the stem before the first choice. Each choice occupies one line.
2. Use `- [ ]` for unmarked, `- [x]` for source-confirmed and `- [?]` for suggested options. Allow multiple correct choices. Review suggestions, conflicting marks and each `{{AI|location|text}}` fragment. A required `[CẦN KIỂM TRA]` marker in quiz content blocks publication.
3. Preserve relative Markdown image positions in stems, contexts and options. Accept PNG and JPEG only. Reject duplicate paths, traversal, absolute paths, nested ZIPs and external images. Treat HTML as inert. Validate actual type, dimensions and byte size. Proposed pilot limits are 20 MB compressed, 50 MB expanded, 300 files, 4 MB per image and 1 MB per text file. Stop during expansion on overflow. Expire unattached uploads after 24 hours.
4. Match optional giai-thich.md sections by original question number under `# Giải thích`. Preserve source lines beginning with `Nguồn:`. Warn and skip duplicate, empty or unmatched sections without shifting others. Allow import without explanations. Open external references only on request.
5. Report structural errors by line and reject the import. Allow content problems in drafts. Count distinct affected questions, show only pending ones initially and preserve edits on expand or collapse. Cancellation creates nothing.
6. Combine the [base prompt](../prompt.txt), optional [answer suggestions](../prompt-dap-an-ai.txt) and optional [explanations](../prompt-giai-thich.txt) in that order. Both options default off. Copy identical Vietnamese text under either locale. AI runs outside the application.

## Choice order

Accept one optional `@shuffleOptions: false` line after the optional context reference and before the stem. A repeated directive or unsupported value is a structural error. Absence permits normal shuffling unless the item depends on position. Flag suspected dependencies for review and preserve source order until resolved. Manual entry supports the same lock. Keep source labels verbatim. Bind unambiguous explanation references to stable option keys and render their current labels only in the learner view. If ambiguous, lock order. Never rewrite the original explanation.

## Shared context

See the [quiz](../de-context.md) and [archive with chart](../de-context.zip). After the title, each `## Context C01` heading starts a block ending at the next context or question. Codes match C[0-9]+ exactly, so C1 and C01 are distinct. Declare each code once before the first question. Allow image-only blocks. Preserve text, table, formula, image and code order. Treat headings or options inside triple-backtick fences as literal code.

The first nonblank line below a question heading may be `@context: C01`. Questions without it are independent. Duplicate declarations, multiple references on one question and malformed syntax block import with line details. Undefined references may be repaired in drafts before publication. Warn on unused contexts. Attribute image and text issues to the shared code and all affected questions. Keep original numbering for explanation matching. Older quizzes without contexts remain valid.
