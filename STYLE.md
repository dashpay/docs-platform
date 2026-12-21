# Dash Platform docs style guide

This guide supplements the [Google developer documentation style guide](https://developers.google.com/style). It covers only the decisions specific to the Dash Platform docs. When a question comes up:

1. Follow this guide.
2. If this guide doesn't cover it, follow the Google guide.
3. If neither covers it, match the existing conventions of the section you're editing.

Existing pages don't all follow this guide yet. Apply this guide to the text you add or change. Avoid unrelated style changes unless performing a dedicated style cleanup.

Apply these conventions with editorial judgment. Preserve technical meaning, clarity, readability, and functionality, including links, anchors, and synced code. If applying a rule would compromise any of these, rephrase or leave the text as it is. Avoid unnecessary changes, recognizing that consistency and maintainability are valid improvements.

The guide applies to the Markdown pages under `docs/` that the site builds. Files excluded from the build in `conf.py`, such as `docs/other/`, aren't covered. Build steps, page registration, and the release process are in [CLAUDE.md](CLAUDE.md) and [RELEASE.md](RELEASE.md).

## Dash terms and voice

This section is written so other Dash documentation repositories can adopt it, keeping the word-list rows that apply to them.

### Voice

Follow Google's guidance on [voice and tone](https://developers.google.com/style/tone).

### Word list

The word list governs ordinary prose. Capitalize a term normally when it starts a sentence or heading. Lowercase terms stay lowercase elsewhere in sentence-case headings. Code identifiers and official names keep their exact form.

| Use | Don't use | Notes |
| --- | --- | --- |
| Dash Platform, Platform | Dash platform, the platform (for the product) | Introduce the product as "Dash Platform". Use either "Dash Platform" or "Platform" in subsequent references, depending on context and clarity. Lowercase "platform" only for the generic word. |
| Platform address, Platform addresses | platform address, Platform Address | The address type defined in DIP-17 and DIP-18. The full form is "Dash Platform address". |
| Dash Platform Name Service (DPNS) | Dash Platform Naming Service | Introduce the service as "Dash Platform Name Service (DPNS)". |
| Evo SDK | Dash SDK, JS SDK | Introduce the SDK as "Evo SDK for JavaScript" unless the context already establishes the language, such as Node.js steps or JavaScript code. Format the package name, `@dashevo/evo-sdk`, as code when referring to the package itself, such as in installation instructions. |
| Rust SDK | Dash SDK | Use "Rust SDK" in prose. Format the crate name, `dash-sdk`, as code when referring to the crate itself. |
| Dash Core | Dash core | |
| DashPay | Dashpay | |
| DAPI, GroveDB, Tenderdash, gRPC, JSON-RPC | | |
| top up (verb), top-up (noun or adjective) | topup | Code identifiers such as `topUpAmount` stay as they are. |
| on-chain, off-chain | onchain, on chain | |
| ID | id | Use `id` only where it's a field or code identifier. |
| identity, data contract, document, masternode, credits | Identity, Data Contract (mid-sentence) | Common nouns, lowercase in prose. Code identifiers such as `DataContract` keep their form. |
| Identity Create, Data Contract Update, and other state transition type names | Identity create | Names of state transition types, in Title Case as in the [state transition types table](docs/protocol-ref/state-transition.md#state-transition-types). Use lowercase when describing operations generically. |
| testnet, mainnet, devnet, regtest | Testnet, Mainnet (mid-sentence) | |
| dashmate | Dashmate (mid-sentence) | The node setup tool. |

## Platform docs conventions

### Section roles

- **Tutorials** guide the reader through tasks. Code walkthroughs commonly use `## Prerequisites`, `## Code`, and `## What's happening`.
- **Explanations** stay conceptual and describe how Platform works now. Don't use release or protocol version annotations to describe the history of Platform behavior. Include version information when it is necessary to explain current requirements, dependencies, or compatibility. Exact rules, edge cases, and tie-breaks usually belong in reference or protocol-ref, but an explanation can keep the detail a reader needs to understand the concept. When a feature is removed, stop mentioning it rather than noting its absence.
- **Reference and protocol-ref** carry exact behavior, version history, and error details. For DAPI endpoint pages, see [DAPI endpoint reference](#dapi-endpoint-reference).

### Version annotations

- Use `:::{versionadded}` and `:::{versionchanged}` only in reference and protocol-ref. The argument is a bare version number, such as `5.1.0`.
- When notes are stacked together, put them in chronological order, oldest first. A note placed next to the content it describes stays there, even if a newer note appears above it elsewhere in the section.
- Inline labels in tables and lists use `**Added in X.Y.Z.**` or `**Updated in X.Y.Z.**`. The exception is the DAPI endpoint overview page; see [DAPI endpoint reference](#dapi-endpoint-reference).
  - In a table, give a row at most one label, at the start of its description cell. When a row added in an earlier release changes, replace its Added label with the Updated one. Write any detail, such as the protocol version a change applies from, in plain text after the label. In a table without a description column, put the label after the row's name.
  - In a list, place the label next to the content it applies to, where its scope is clear and it doesn't interrupt readability. When a label follows a sentence, end the sentence with a period before the label.
- Don't put inline labels in paragraphs. Describe the change in the text, or use a version note.

### DAPI endpoint reference

- When documenting a new endpoint, follow the structure of a comparable entry on the same page, and apply this guide's formatting rules.
- On the overview page (`docs/reference/dapi-endpoints.md`), start the description in an endpoint's row with `**Added in Dash Platform vX.Y.Z**` for a new endpoint or `**Updated in Dash Platform vX.Y.Z**` for a changed one, followed by `<br>` and the description. Use bold for the current major release and italics, such as `*Added in Dash Platform v1.0.0*`, for older major releases. [RELEASE.md](RELEASE.md) covers updating these at each release.
- For a whole new endpoint group, put a `:::{versionadded} X.Y.Z` admonition above the group's table on the overview page, as the Security Groups, Tokens, Address System, and Shielded Transactions sections do.
- Each endpoint detail page has a `## Deprecated endpoints` section just before `## Code reference`. It lists the endpoints deprecated or removed in the current release, each with an `attention` admonition that names the release and any replacement. When there are none, write: "There are no recently deprecated endpoints. For older endpoints, see the [previous version of this documentation](<previous-version link>)."

### Headings

Use sentence case for headings at every level. A heading that is a code identifier, such as an endpoint name like `getVotePollsByEndDate`, keeps its exact form.

Each page has exactly one H1, its title.

Heading anchors are generated from the heading text, for example `## What's happening` becomes `#whats-happening`. Changing only the case of a heading keeps its anchor. Any other edit can change it, so check for links to the old anchor.

### Bold text and headings

Use standard headings for document sections and `{rubric}` directives for local subsection labels that don't belong in the page's table of contents, such as "Parameters" or "Example request and response" on DAPI pages. Rubrics don't add entries to the table of contents or generate section anchors. Don't use bold text as a substitute for structural headings. Bold labels within tabs, list items, and table cells, and short example labels that don't introduce a section, are fine.

### Markdown and MyST

- Put each paragraph on one line. Don't hard-wrap.
- Prefer ordinary prose when possible. When a callout is warranted, use a colon-fenced directive, such as `:::{note}`. Choose the type by purpose:
  - `note`: supplementary information
  - `tip`: optional advice
  - `seealso`: related documentation
  - `attention`: important requirements, limitations, and instructions that the reader must not overlook, including deprecations
  - `warning`: actions or conditions with harmful consequences
- Give every literal code block the language of its content, such as `json`, `ini`, or `rust`, or `text` for output, formulas, and plain-text diagrams. Where two names mean the same language, use `shell` (not `bash`) and `javascript` (not `js`). To show a title on a code block, use `{code-block}` with `:caption:`. Words after the language, such as ` ```ini dash-testnet.conf `, are allowed as a note to editors, but they don't render.
- For gRPCurl examples in the DAPI reference, use `gRPCurl` and `Response (gRPCurl)` as the default tab titles. Adapt the titles as needed to distinguish example variants.
- Tutorial code blocks synced from the platform-tutorials repository are matched by their `:caption:`, `:sync:` option, or tab title. Don't change those without also updating [scripts/tutorial-sync/tutorial-code-map.yml](scripts/tutorial-sync/tutorial-code-map.yml). Don't nest a directive, such as a note, inside a synced tab: nesting needs a four-colon `tab-item` fence, which the sync script doesn't match.
- Format field, property, method, and enum names, file names, and commands as code.
- Use asterisks for bold and italic formatting (`**bold**`, `*italic*`), not underscores.
- Format lead-in labels as `**Term**: text`, with the colon outside the bold.
- End a list item with a period only when the item is a complete sentence. Where you can, make all items in a list complete sentences or all fragments.
- Write tables with single spaces around the pipes and no column padding (`| --- | --- |`). An edit to a padded table forces every row to be re-padded, which makes noisy diffs and extra work for every editor, human or AI. Without padding, an edit touches only the rows that changed. Use `<br>` to separate multiple values in a cell or to wrap long identifiers where necessary for table readability.
- A table body row whose cells contain only dashes, such as `| ---- | ---- |`, is an intentional divider between groups of rows in one table. Keep it.
- Give every image alt text.
- Use straight quotes and apostrophes (`'` and `"`), not curly ones (`’`, `“`, `”`). Don't use invisible characters, such as non-breaking or zero-width spaces.

### Links and labels

- When adding internal links, prefer relative `.md` links to pages and `#anchor` links to headings. Use `{ref}` when linking to an explicit label or from within reStructuredText, such as an `eval-rst` block or a grid card. Don't change existing valid links solely to standardize their syntax.
- Don't link to other pages in these docs with absolute `docs.dash.org` URLs. They send readers of every docs version to one version, and Sphinx can't check them. The exceptions are links to a previous version of these docs and links to other Dash documentation, such as the User and Core docs.
- Pin source code links into the Platform repository to a release tag appropriate to the documented version, and keep the `[value](url#Lnn)` markup. To check line anchors, follow the "Editing Guidelines" in [CLAUDE.md](CLAUDE.md). For other repositories, link to the revision or branch that best matches the documented content. Links to a repository, directory, or README as a whole may point at `master`.
- Links to living specifications, such as DIPs and BIPs, may point to the default branch. When referring to a specific historical revision, link to that revision.
- Define page labels in an `eval-rst` block at the top of the page as `.. _section-slug:`, for example `.. _explanations-identity:`. The leading underscore is required. Without it, the line is an RST comment and defines no label.

### Details that go stale

- Avoid incidental counts, such as "six endpoints are described below", unless the number matters. They become wrong when the list changes.
- [errors.md](docs/protocol-ref/errors.md) is the catalog of consensus errors. Numeric error codes may appear in protocol-ref prose, but not in explanations or tutorials.

## Changing this guide

Propose changes to this guide by pull request.
