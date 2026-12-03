# Dash Platform docs style guide

This guide supplements the [Google developer documentation style guide](https://developers.google.com/style). It covers only the decisions specific to the Dash Platform docs. When a question comes up:

1. Follow this guide.
2. If this guide doesn't cover it, follow the Google guide.
3. If neither covers it, match the existing conventions of the section you're editing.

The guide applies to the Markdown content under `docs/`. Build steps, page registration, and the release process are in [CLAUDE.md](CLAUDE.md) and [RELEASE.md](RELEASE.md).

## Dash terms and voice

This section isn't specific to Platform, so other Dash documentation repositories can adopt it as written.

### Voice

Follow Google's guidance on [voice and tone](https://developers.google.com/style/tone): write in the active voice and present tense, and address the reader as "you".

### Word list

Lowercase terms stay lowercase in sentence-case headings, except as the first word of a heading or sentence.

| Use | Don't use | Notes |
| --- | --- | --- |
| Dash Platform, then Platform | Dash platform, the platform (for the product) | Write "Dash Platform" at the first mention in a page and "Platform" after that. Lowercase "platform" only for the generic word. |
| Dash Platform Name Service (DPNS) | Dash Platform Naming Service | Spell it out at the first mention in a page. |
| Evo SDK | Dash SDK, JS SDK, JavaScript SDK | Format the package name, `@dashevo/evo-sdk`, as code where the package itself is meant, such as install steps. |
| Dash Core | Dash core | |
| DashPay | Dashpay | |
| DAPI, GroveDB, Tenderdash, gRPC, JSON-RPC | | |
| data contract | Data Contract | |
| identity | Identity | |
| state transition | State Transition | |
| masternode, evonode | Masternode, Evonode | |
| testnet, mainnet, devnet | Testnet, Mainnet, Devnet | |
| credits | Credits | |
| top up (verb), top-up (noun or adjective) | topup | Code identifiers such as `topUpAmount` stay as they are. |
| on-chain, off-chain | onchain, on chain | |
| ID | id | Use `id` only where it's a field or code identifier. |

## Platform docs conventions

### Section roles

- **Tutorials** address the reader as "you" and write steps as commands. Don't narrate with "we". Pages follow the existing skeleton: `## Prerequisites`, `## Code`, `## What's happening`.
- **Explanations** stay conceptual and describe how Platform works now. Don't use release or protocol version labels. Put edge cases, exact rules, and tie-breaks in reference or protocol-ref. When a feature is removed, stop mentioning it rather than noting its absence.
- **Reference and protocol-ref** carry exact behavior, version history, and error details. They describe the system impersonally, in the present tense. DAPI endpoint entries follow the template in [docs/ai-prompt.md](docs/ai-prompt.md).

### Version annotations

- Use `:::{versionadded}` and `:::{versionchanged}` only in reference and protocol-ref. The argument is a bare version number, such as `5.1.0`.
- When notes stack, put them in chronological order, oldest first.
- Inline labels in tables and lists use `**Added in X.Y.Z.**` or `**Updated in X.Y.Z.**`.
- For annotations on the DAPI endpoint overview page, follow [RELEASE.md](RELEASE.md).
- Don't put "Since vX.Y" style labels in prose.

### Headings

Use sentence case for headings at every level. Changing only the case of a heading doesn't change its anchor, but rewording a heading does, so update any links to the old anchor.

### Markdown and MyST

- Put each paragraph on one line. Don't hard-wrap.
- Write admonitions with colon fences, such as `:::{note}`. Use `note`, `tip`, `attention`, and `seealso`. Use `attention` for warnings and deprecations. Don't fake an admonition with bold text such as `**Note:**`.
- Give every code fence a language: `shell` (not `bash`), `javascript` (not `js`), `json`, or `text` for output, formulas, and plain-text diagrams. To title a code block, use `{code-block}` with `:caption:`, not words after the language.
- Label tabs for DAPI examples `gRPCurl` and `Response (gRPCurl)`.
- Tutorial code blocks synced from the platform-tutorials repository are matched by their `:caption:`, `:sync:` option, or tab title. Don't change those without also updating [scripts/tutorial-sync/tutorial-code-map.yml](scripts/tutorial-sync/tutorial-code-map.yml).
- Format field, property, method, and enum names, file names, and commands as code.
- Write emphasis with asterisks (`**bold**`, `*italic*`), not underscores.
- Format lead-in labels as `**Term**: text`, with the colon outside the bold.
- End a list item with a period only when the item is a complete sentence. Keep each list consistent.
- Write tables with single spaces around the pipes and no column padding (`| --- | --- |`). An edit to a padded table forces every row to be re-padded, which makes noisy diffs and extra work for every editor, human or AI. Without padding, an edit touches only the rows that changed. Separate multiple values in one cell with `<br>`.
- Give every image alt text.

### Links and labels

- Link to other pages with relative `.md` paths, and to sections with `#anchor` links.
- For links to source code in GitHub, follow the "Editing Guidelines" in [CLAUDE.md](CLAUDE.md). Link to a release tag, not to `master`, and keep the `[value](url#Lnn)` markup.
- Define page labels in an `eval-rst` block as `.. _section-slug:`. The leading underscore is required. Without it, the line is an RST comment and defines no label.

### Details that go stale

- Avoid incidental counts, such as "six endpoints are described below", unless the number matters. They become wrong when the list changes.
- [errors.md](docs/protocol-ref/errors.md) is the catalog of consensus errors. Numeric error codes may appear in protocol-ref prose, but not in explanations or tutorials.

## Changing this guide

Propose changes by pull request. Add a rule when the same question or review comment comes up more than once. Remove rules that only repeat the Google guide.
