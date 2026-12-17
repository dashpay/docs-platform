#!/usr/bin/env node
// Check that the DAPI endpoint overview page agrees with the endpoint detail pages.
//
// Usage: node scripts/lint/check-dapi-sync.mjs [--root <dir>] [--warn] [--verbose]
//
//   --root <dir>  Repository root to check (default: this script's repository).
//   --warn        Print the same problems but exit 0 (advisory mode).
//   --verbose     Also list detail entries that have no description paragraph.
//
// Pages
//   Overview: docs/reference/dapi-endpoints.md
//   Detail:   every other docs/reference/dapi-endpoints-*.md page: platform-endpoints,
//             core-grpc-endpoints, and json-rpc-endpoints. grpc-overview is read too, but
//             it has no endpoint headings, so it contributes no entries.
//
// Pairing
//   - An overview entry is a table row whose first cell is a link to
//     `dapi-endpoints-<page>.md#<anchor>`. The row is paired with the detail entry on that
//     page whose heading generates <anchor>.
//   - A detail entry is a `###` heading whose text is a single endpoint identifier, such
//     as `### getIdentity`. Headings like `### Versioning` are general sections, not
//     entries. Headings inside fenced code blocks are ignored.
//   - Entries under a detail page's `## Deprecated endpoints` section are expected to
//     be missing from the overview and are skipped.
//   - The text of the overview link, with code spans joined (`subscribeTo`
//     `BlockHeadersWithChainLocks` is split only to wrap the column), must be the
//     endpoint name in the heading.
//
// Which text is compared
//   - Overview: the row's Description cell, minus the leading version label
//     (`**Added in Dash Platform vX.Y.Z**<br>` or `*Updated in Dash Platform vX.Y.Z*<br>`,
//     bold or italic). Bold versus italic is release bookkeeping, not drift.
//   - Detail: the description paragraph, which is the first prose paragraph after the
//     heading. Colon-fenced directives before it (`versionadded`, `versionchanged`,
//     `note`, and so on) are skipped. The search stops at the `**Returns**` line, a
//     `{rubric}`, a table, a list, a code block, or the next heading. If it stops before
//     finding prose, the entry has no description paragraph. Many older entries only
//     have a `**Returns**` line; those are skipped (listed with --verbose) because
//     there is no description to compare, and writing one is an editorial task.
//
// Rule: description-sync
//   The first sentence of the overview description must be the first sentence of the
//   detail description paragraph. Only the first sentence is compared because the
//   pages use the rest differently: detail paragraphs often go on to explain how the
//   endpoint is used, and overview rows often add a sentence that summarizes the change
//   behind an `Updated in` label (for example, "Rejects an empty ID list when a proof
//   is requested."). The first sentence is the summary both pages share, and the one
//   that drifts when only one page is edited.
//   A sentence ends at `.`, `!`, or `?` followed by a space and an uppercase letter,
//   a backtick, or an opening bracket or parenthesis, or at the end of the text. So
//   "e.g. the" doesn't end a sentence, and neither does "v5.1.0".
//
// Normalization (applied to both texts before comparing; kept minimal so that real
//   drift, including punctuation and capitalization, is still reported)
//   - Runs of whitespace become one space, and leading and trailing space is removed.
//     Line wrapping and double spaces don't change the rendered text.
//   - Markdown links `[text](target)` become `text`. Link targets are relative to each
//     page (`#getcontractfeepots` only works on the detail page), so whether and where
//     to link is a per-page choice.
//
// Other rules
//   - missing-detail-entry: an overview row links to an anchor with no detail entry, or
//     to an entry under `## Deprecated endpoints`.
//   - missing-overview-row: a detail entry (outside `## Deprecated endpoints`) has no
//     overview row.
//   - duplicate-overview-row: two overview rows link to the same detail entry.
//   - link-text: the overview link text isn't the endpoint name of its detail entry.
//
// Output: one line per problem, `path:line: rule: message (see ...)`, also emitted as an
// annotation in GitHub Actions (a warning with --warn). Exit 1 if there are problems
// (0 with --warn), 0 if there are none, and 2 on a usage or read error.

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OVERVIEW = 'docs/reference/dapi-endpoints.md';
const DETAIL_DIR = 'docs/reference';
const SEE_ALSO =
  '(see CLAUDE.md "DAPI endpoint reference" and STYLE.md "DAPI endpoint reference")';

const VERSION_LABEL = /^(\*\*|\*)(?:Added|Updated) in Dash Platform v\d+\.\d+\.\d+\1<br>/;
const ENDPOINT_HEADING = /^###\s+([a-z][A-Za-z0-9]*)\s*$/;
const OVERVIEW_ROW =
  /^\|\s*\[(.+?)\]\((?:\.\.\/reference\/|\.\/)?(dapi-endpoints-[a-z0-9-]+\.md)#([a-z0-9-]+)\)\s*\|(.*)\|\s*$/;

// --- text helpers ---------------------------------------------------------------

function normalize(text) {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

// The first sentence of normalized text (see "Rule: description-sync" above).
function firstSentence(text) {
  const end = text.search(/[.!?](?= [A-Z`[(])/);
  return end === -1 ? text : text.slice(0, end + 1);
}

// MyST heading anchor for an endpoint identifier (identifiers have no spaces or
// punctuation, so this is just lowercase).
function anchorFor(name) {
  return name.toLowerCase();
}

// Shows where two strings start to differ, with a little context.
function describeDiff(expected, actual) {
  let i = 0;
  while (i < expected.length && i < actual.length && expected[i] === actual[i]) i++;
  const start = Math.max(0, i - 15);
  const clip = (s) => {
    const part = s.slice(start, i + 30);
    if (part === '') return '(end)';
    return `${start > 0 ? '…' : ''}${part}${i + 30 < s.length ? '…' : ''}`;
  };
  return `differs at character ${i + 1}: "${clip(expected)}" vs "${clip(actual)}"`;
}

// --- parsing ----------------------------------------------------------------------

// Splits Markdown into lines and marks the ones inside fenced code blocks (``` or ~~~,
// and colon-fenced {code-block} directives), so their `#` lines aren't read as headings.
function scanLines(source) {
  const lines = source.split(/\r?\n/);
  const inCode = new Array(lines.length).fill(false);
  let fence = null;
  lines.forEach((line, i) => {
    if (fence) {
      inCode[i] = true;
      // A fence closes with a line of the same character, at least as long as the opener.
      const t = line.trim();
      if (t.length >= fence.close.length && t === fence.close[0].repeat(t.length)) fence = null;
      return;
    }
    const tick = line.match(/^\s*(`{3,}|~{3,})/);
    if (tick) {
      fence = { close: tick[1] };
      inCode[i] = true;
      return;
    }
    const colon = line.match(/^\s*(:{3,})\{code-block\}/);
    if (colon) {
      fence = { close: colon[1] };
      inCode[i] = true;
    }
  });
  return { lines, inCode };
}

// Returns the detail entries of one page: [{ name, anchor, line, description,
// descriptionLine, deprecated }]. Line numbers are 1-based.
export function parseDetailPage(source) {
  const { lines, inCode } = scanLines(source);
  const entries = [];
  let deprecated = false;
  for (let i = 0; i < lines.length; i++) {
    if (inCode[i]) continue;
    const line = lines[i];
    if (/^##\s/.test(line)) {
      deprecated = /^##\s+Deprecated endpoints\s*$/.test(line);
      continue;
    }
    const heading = line.match(ENDPOINT_HEADING);
    if (!heading) continue;
    const name = heading[1];
    const found = findDescription(lines, inCode, i + 1);
    entries.push({
      name,
      anchor: anchorFor(name),
      line: i + 1,
      deprecated,
      description: found ? found.text : null,
      descriptionLine: found ? found.line : null,
    });
  }
  return entries;
}

// Finds the description paragraph that starts after line index `start`, or null.
function findDescription(lines, inCode, start) {
  let i = start;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed === '') {
      i++;
      continue;
    }
    if (inCode[i]) return null; // a code block comes before any description
    if (/^#/.test(trimmed)) return null; // next heading
    const directive = trimmed.match(/^(:{3,})\{([a-z-]+)\}/);
    if (directive) {
      if (directive[2] === 'rubric') return null;
      i = skipDirective(lines, i, directive[1]);
      continue;
    }
    if (/^\*\*Returns\*\*/.test(trimmed)) return null;
    if (/^([|<>\-*+]\s|\||\d+\.\s|:::)/.test(trimmed)) return null;
    // Prose: the paragraph is this line plus any lines up to the next blank line.
    const parts = [];
    const first = i;
    while (i < lines.length && lines[i].trim() !== '') {
      parts.push(lines[i].trim());
      i++;
    }
    return { text: parts.join(' '), line: first + 1 };
  }
  return null;
}

// Returns the index of the line after the colon-fenced directive opened at `open`.
// A closing fence is a line of exactly the same colons (MyST closes a fence with at
// least as many colons, and these pages use matching lengths).
function skipDirective(lines, open, colons) {
  for (let i = open + 1; i < lines.length; i++) {
    const t = lines[i].trim();
    if (/^:{3,}$/.test(t) && t.length >= colons.length) return i + 1;
  }
  return lines.length;
}

// Returns the overview rows: [{ linkText, page, anchor, line, description }].
export function parseOverviewPage(source) {
  const { lines, inCode } = scanLines(source);
  const rows = [];
  lines.forEach((line, i) => {
    if (inCode[i]) return;
    const m = line.match(OVERVIEW_ROW);
    if (!m) return;
    const [, linkText, page, anchor, cell] = m;
    rows.push({
      linkText: linkText.replace(/`/g, '').replace(/\s+/g, ''),
      page,
      anchor,
      line: i + 1,
      description: cell.trim().replace(VERSION_LABEL, ''),
    });
  });
  return rows;
}

// --- checking ---------------------------------------------------------------------

export function check(root) {
  const problems = [];
  const info = [];
  const report = (path, line, rule, message) =>
    problems.push(`${path}:${line}: ${rule}: ${message} ${SEE_ALSO}`);

  const overviewRows = parseOverviewPage(readFileSync(join(root, OVERVIEW), 'utf8'));
  const linkedPages = new Set(overviewRows.map((r) => r.page));
  const detailPages = readdirSync(join(root, DETAIL_DIR))
    .filter((f) => /^dapi-endpoints-.+\.md$/.test(f))
    .sort();

  const detail = new Map(); // page -> entries
  for (const page of detailPages) {
    const entries = parseDetailPage(readFileSync(join(root, DETAIL_DIR, page), 'utf8'));
    if (entries.length || linkedPages.has(page)) detail.set(page, entries);
  }

  const used = new Set(); // `${page}#${anchor}` already matched by a row
  for (const row of overviewRows) {
    const key = `${row.page}#${row.anchor}`;
    const entries = detail.get(row.page);
    const entry = entries && entries.find((e) => e.anchor === row.anchor);
    if (!entry) {
      report(OVERVIEW, row.line, 'missing-detail-entry',
        `row links to ${row.page}#${row.anchor}, but that page has no endpoint heading with that anchor`);
      continue;
    }
    if (entry.deprecated) {
      report(OVERVIEW, row.line, 'missing-detail-entry',
        `row links to ${entry.name}, which is under "## Deprecated endpoints" on ${row.page}; remove the row`);
      continue;
    }
    if (used.has(key)) {
      report(OVERVIEW, row.line, 'duplicate-overview-row',
        `another row already links to ${key}`);
      continue;
    }
    used.add(key);
    const detailPath = `${DETAIL_DIR}/${row.page}`;
    if (row.linkText !== entry.name) {
      report(OVERVIEW, row.line, 'link-text',
        `link text "${row.linkText}" doesn't match the endpoint heading "${entry.name}" at ${detailPath}:${entry.line}`);
    }
    if (entry.description === null) {
      info.push(`${detailPath}:${entry.line}: ${entry.name} has no description paragraph; not compared`);
      continue;
    }
    const expected = firstSentence(normalize(entry.description));
    const actual = firstSentence(normalize(row.description));
    if (actual === expected) continue;
    report(OVERVIEW, row.line, 'description-sync',
      `${entry.name}: first sentence differs from ${detailPath}:${entry.descriptionLine}; ` +
      `${describeDiff(expected, actual)}; detail: "${expected}"; overview: "${actual}"`);
  }

  for (const [page, entries] of detail) {
    for (const entry of entries) {
      if (entry.deprecated || used.has(`${page}#${entry.anchor}`)) continue;
      report(`${DETAIL_DIR}/${page}`, entry.line, 'missing-overview-row',
        `${entry.name} has no row on ${OVERVIEW}; add one, or move the entry under "## Deprecated endpoints" if it was deprecated or removed`);
    }
  }
  return { problems, info };
}

function main(argv) {
  let root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  let warn = false;
  let verbose = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--warn') warn = true;
    else if (arg === '--verbose') verbose = true;
    else if (arg === '--root' && i + 1 < argv.length && !argv[i + 1].startsWith('-')) root = resolve(argv[++i]);
    else if (arg.startsWith('--root=')) root = resolve(arg.slice('--root='.length));
    else {
      console.error(`usage: node ${relative(process.cwd(), fileURLToPath(import.meta.url))} [--root <dir>] [--warn] [--verbose]`);
      return 2;
    }
  }
  let result;
  try {
    result = check(root);
  } catch (err) {
    console.error(`check-dapi-sync: ${err.message}`);
    return 2;
  }
  if (verbose) for (const line of result.info) console.log(line);
  for (const line of result.problems) {
    console.log(line);
    // In GitHub Actions, also show each problem as an annotation on the pull request.
    const m = process.env.GITHUB_ACTIONS === 'true' && line.match(/^([^:]+):(\d+): (\S+): ([\s\S]*)$/);
    if (m) {
      const text = `${m[3]}: ${m[4]}`.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
      console.log(`::${warn ? 'warning' : 'error'} file=${m[1]},line=${m[2]},title=DAPI ${m[3]}::${text}`);
    }
  }
  if (result.problems.length === 0) {
    console.log('check-dapi-sync: overview and detail pages are in sync');
    return 0;
  }
  console.log(`check-dapi-sync: ${result.problems.length} problem(s)${warn ? ' (advisory, not failing)' : ''}`);
  return warn ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
