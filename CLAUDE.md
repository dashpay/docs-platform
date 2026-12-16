# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the Dash Platform documentation repository - a Sphinx-based documentation site that covers Dash Platform features, APIs, SDKs, and developer guides. The documentation is written in Markdown with MyST parser extensions and built with Sphinx.

## Build Commands

```bash
# Set up development environment
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt

# Install JavaScript build dependencies (once, on a fresh checkout; needed to
# bundle the Evo SDK for the interactive tutorial runners and to run
# markdownlint)
make sdk-install

# Build documentation (also regenerates the gitignored SDK bundle via the
# `sdk` target)
make html

# Lint Markdown (the same check CI runs on pull requests; rules are in
# .markdownlint.json, file globs in .markdownlint-cli2.jsonc)
npm run lint:md

# Fix the issues markdownlint can fix by itself
npm run lint:md -- --fix

# Clean build
make clean

# Sync sidebar after building (recommended after adding new pages)
python scripts/sync_sidebar.py

# Sync tutorial code from platform-tutorials repo
python3 scripts/tutorial-sync/sync_tutorial_code.py --source /path/to/platform-tutorials

# Check for tutorial code drift (CI mode)
python3 scripts/tutorial-sync/sync_tutorial_code.py --check --source /path/to/platform-tutorials

# View built documentation
# Most pages can be opened directly in a browser
# Open _build/html/index.html

# To use interactive tutorial widgets, serve the build over HTTP because
# browsers block their SDK module import from file:// pages
python -m http.server 8000 -d _build/html
```

## Architecture

- **conf.py**: Main Sphinx configuration with extensions, theme settings, and intersphinx mappings
- **docs/**: Main documentation content organized by sections:
  - `intro/`: Background and platform overview
  - `tutorials/`: Step-by-step guides
  - `explanations/`: Feature descriptions and concepts
  - `reference/`: API documentation and technical specs
  - `protocol-ref/`: Platform protocol reference
  - `sdk-js/`, `sdk-rs/`: SDK documentation
- **_templates/**: Custom Jinja2 templates for sidebar and layout
- **_static/**: CSS, JavaScript, and image assets
- **scripts/**: Utility scripts including sidebar synchronization

## Documentation Structure

The site uses a hierarchical structure with:

- Main index.md linking to Platform docs
- docs/index.md as Platform documentation entry point
- Sections organized with toctree directives in MyST format
- Cross-references using intersphinx to Core and User documentation

## Key Development Notes

- Work for an upcoming release branches from `develop` and targets `develop`. Fixes to the docs for the current release target that release's branch (for example, `5.1.0`), which is later merged back into `develop`. Release branches are split off `develop` only when the docs go live; see [RELEASE.md](RELEASE.md).
- Uses MyST parser for enhanced Markdown features with reStructuredText compatibility
- Custom sidebar template requires syncing via `scripts/sync_sidebar.py` after structural changes
- Intersphinx links to related Dash documentation (user and core docs)
- GitHub integration for edit links and source references
- Google Analytics tracking configured
- Uses pydata-sphinx-theme with custom CSS overrides
- Interactive tutorial runners (`_static/js/interactive-tutorial.js`) import the Evo SDK from `_static/vendor/evo-sdk.js`, a gitignored bundle produced by `npm run build:sdk` (esbuild, pinned via `package-lock.json`). Read the Docs builds it in a `pre_build` job; locally `make html` rebuilds it automatically (run `make sdk-install` once first). To change the SDK version, update `package.json`/`package-lock.json` and rebuild.

## Style guide

Follow [STYLE.md](STYLE.md) for all content under `docs/`. It supplements the Google developer documentation style guide. These are the rules most often missed:

- Use sentence case for headings at every level.
- Call the JavaScript SDK "Evo SDK", never "Dash SDK".
- Write "Dash Platform" at the first mention in a page, then "Platform". Use lowercase "platform" only for the generic word.
- In tutorials, address the reader as "you" and write steps as commands. Don't narrate with "we".
- Don't put version labels in `docs/explanations/`. Keep explanations conceptual, put edge cases in reference or protocol-ref, and don't mention removed features.
- Put stacked `versionadded`/`versionchanged` notes oldest first. Inline labels use `**Added in X.Y.Z.**`, except on the DAPI endpoint overview page (see below).
- Don't pad table columns. Put each paragraph on one line.
- Use straight quotes and apostrophes, not curly ones. Don't insert non-breaking or zero-width spaces.
- Apply STYLE.md to the text you add or change. Don't restyle the rest of an existing page.
- Where STYLE.md doesn't cover something, follow the Google guide. Where neither does, match the conventions of the section you're editing.

## Editing Guidelines

When updating documentation values that include GitHub source links:

- Preserve the existing link markup — do not replace `[value](url#Lnn)` with plain text
- Update the URL if the file path has changed (e.g. directory renames)
- Update the line anchor (`#L`) to match the correct line **in the branch the link points to**
- When available, use the local platform repository checkout to verify line numbers against the correct branch

## Adding a new doc page

A new page is only visible in the rendered site if it appears in a Sphinx toctree. Sphinx will emit a `document isn't included in any toctree` warning at build time for any orphaned page, and the page won't show up in the sidebar.

Top-level toctrees live in [docs/index.md](docs/index.md), grouped by section caption (`Tutorials`, `Explanations`, `Reference`, `Platform Protocol reference`, `Resources`). When you add a new page under `docs/<section>/`, add its path (without the `.md` extension) to the matching toctree in `docs/index.md`. After editing the toctree, run `python scripts/sync_sidebar.py` so the custom sidebar template picks up the new entry.

Tutorials and the TUI section use nested `index.md` files with their own toctrees — check the parent `index.md` of the directory you're adding to.

## DAPI endpoint reference

The DAPI endpoint reference is split between an overview page (`docs/reference/dapi-endpoints.md`) and per-section detail pages (`docs/reference/dapi-endpoints-*.md`). The authoritative list of endpoints lives in the platform proto at `https://github.com/dashpay/platform/tree/<branch>/packages/dapi-grpc/protos` — check the proto when adding or modifying entries.

When you add or materially update an entry on a detail page, also update the matching row on `dapi-endpoints.md`:

- Keep the description in sync between the two pages.
- Prefix the overview row's description with `**Added in Dash Platform vX.Y.Z**` (new endpoints) or `**Updated in Dash Platform vX.Y.Z**` (modified endpoints), followed by `<br>` and the description. Use **bold** for the current major release's annotations; older major releases use *italics*.
- For a whole new endpoint group, wrap the new section in a `:::{versionadded} X.Y.Z` admonition above its table — see Security Groups, Tokens, Address System, and Shielded Transactions for the pattern.

For the full per-release endpoint review process (proto diff, example refresh, demoting annotations to italics), see [RELEASE.md](RELEASE.md).

## File Patterns

- Documentation files: `docs/**/*.md`
- Configuration: `conf.py`, `requirements.txt`
- Templates: `_templates/*.html`
- Assets: `_static/**/*`
- Build output: `_build/html/` (excluded from git)
