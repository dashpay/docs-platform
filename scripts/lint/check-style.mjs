#!/usr/bin/env node
// Check the docs pages for the mechanical rules in STYLE.md.
//
// Usage: node scripts/lint/check-style.mjs [--root <dir>] [--warn] [file ...]
//
//   --root <dir>  Repository root to check (default: this script's repository).
//   --warn        Print the same problems but exit 0 (advisory mode).
//   file ...      Check only these files (paths relative to the root), even if
//                 conf.py excludes them. Without files, every Markdown page under
//                 docs/ that Sphinx builds is checked.
//
// STYLE.md is the source of these rules. Each message names the rule and the STYLE.md
// section it comes from. If a rule changes there, change it here too.
//
// Pages
//   Every .md file under docs/ that isn't matched by `exclude_patterns` in conf.py
//   (read from conf.py each run, so the two can't drift apart). STYLE.md covers only
//   the pages the site builds.
//
// Code and prose
//   A backtick or tilde fence is code when its info string is a language (```json) or
//   empty, or when it opens a code directive ({code-block}, {code}, {code-cell},
//   {sourcecode}, {literalinclude}). A colon-fenced code directive (:::{code-block}) is
//   code too. Inline code spans, and RST code blocks and literal blocks (`text::`) in
//   eval-rst, are code. Other directives, in either fence style ({eval-rst}, {raw},
//   {note}, {tab-item}, and so on), hold page content and are checked as prose. Rules
//   marked "prose only" skip code, so examples and JSON values such as a schema's "$id"
//   URL aren't flagged. The parser follows fences line by line. It doesn't model list
//   indentation, so a fence indented four spaces outside a list (an indented code block
//   in CommonMark) is still read as a fence.
//
// Rules
//   typography (everywhere, including code): curly quotes and apostrophes (’ ‘ “ ”) and
//     invisible characters: no-break, narrow no-break, and figure spaces, zero-width
//     space, zero-width joiner and non-joiner, word joiner, byte order mark, and soft
//     hyphen.
//   code-language (fences and code directives): `bash` or `js` as a code block
//     language. Use `shell` and `javascript`. Checks the first word of a fence's info
//     string, the argument of a code directive, and `.. code-block::` in eval-rst.
//   version-argument (prose only): a `v` prefix in a {versionadded} or {versionchanged}
//     argument, in either fence style or as an RST directive. The argument is a bare
//     version number.
//   lead-in-label (prose only): a bold label with the colon inside the bold, such as
//     `**Note:** text`. Use `**Note**: text`. It's a lead-in when it starts a line, list
//     item, blockquote, or table cell, or follows <br>, and text follows it on the same
//     line. A label standing alone isn't a lead-in and isn't flagged: on its own line
//     (`**Example:**`), alone in a table cell (`| **One of the following:** |`), or
//     followed by a hard break. Bold text in mid-sentence isn't flagged either.
//   docs-link (prose only): an absolute docs.dash.org link to these docs, that is, a URL
//     under docs.dash.org/projects/platform/<language>/<version>/ whose version isn't a
//     release number. Links to a previous version (/projects/platform/en/5.0.0/) and to
//     other Dash documentation (the User docs at docs.dash.org/en/..., the Core docs at
//     /projects/core/) are allowed. conf.py sets the version to `latest`, so a link to
//     the current release number can't be told apart from a previous version.
//   platform-master-link (prose only): a link to a file in the Platform repository on
//     `master` (github.com/dashpay/platform/blob/master/..., /raw/master/, /blame/master/,
//     or raw.githubusercontent.com/dashpay/platform/master/...). Pin it to a release tag.
//     Allowed on `master`: the repository itself, directories, and READMEs. A URL can't
//     show whether a path is a file or a directory, so directories count only when
//     linked with /tree/ (as GitHub itself links them); /blob/ is read as a file.
//   rst-label (eval-rst blocks): a page label without its leading underscore,
//     `.. section-slug:` instead of `.. _section-slug:`. Without the underscore the line
//     is an RST comment and defines no label. Only lowercase slugs are matched, so
//     comments such as `.. TODO:` aren't flagged.
//
// URLs are found in the text, with trailing sentence punctuation trimmed, and parsed, so
// the form of the link (Markdown, angle brackets, RST, bare) doesn't matter, and an
// anchor or query string is ignored.
//
// Output: one line per problem, `path:line:column: rule: message (STYLE.md, "Section")`.
// In GitHub Actions each problem is also emitted as an error annotation. Exit 1 if
// there are problems (0 with --warn), 0 if there are none, and 2 on a usage or read
// error.

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RULES = {
  'typography': {
    section: 'Markdown and MyST',
    hint: 'use straight quotes and apostrophes, and no invisible characters',
  },
  'code-language': {
    section: 'Markdown and MyST',
    hint: 'use `shell` instead of `bash` and `javascript` instead of `js`',
  },
  'version-argument': {
    section: 'Version annotations',
    hint: 'the argument is a bare version number, such as `5.1.0`',
  },
  'lead-in-label': {
    section: 'Markdown and MyST',
    hint: 'lead-in labels are `**Term**: text`',
  },
  'docs-link': {
    section: 'Links and labels',
    hint: 'link to pages in these docs with a relative .md link or {ref}, not an absolute docs.dash.org URL',
  },
  'platform-master-link': {
    section: 'Links and labels',
    hint: 'pin links to files in the Platform repository to a release tag; only the repository, directories, and READMEs may use `master`',
  },
  'rst-label': {
    section: 'Links and labels',
    hint: 'define page labels as `.. _section-slug:`, with the leading underscore',
  },
};

// --- patterns ---------------------------------------------------------------------

const BAD_CHARS = new Map([
  ['\u2018', 'left single quotation mark (‘)'],
  ['\u2019', 'right single quotation mark (’)'],
  ['\u201C', 'left double quotation mark (“)'],
  ['\u201D', 'right double quotation mark (”)'],
  ['\u00A0', 'no-break space (U+00A0)'],
  ['\u202F', 'narrow no-break space (U+202F)'],
  ['\u2007', 'figure space (U+2007)'],
  ['\u200B', 'zero-width space (U+200B)'],
  ['\u200C', 'zero-width non-joiner (U+200C)'],
  ['\u200D', 'zero-width joiner (U+200D)'],
  ['\u2060', 'word joiner (U+2060)'],
  ['\uFEFF', 'byte order mark or zero-width no-break space (U+FEFF)'],
  ['\u00AD', 'soft hyphen (U+00AD)'],
]);
const BAD_CHAR_RE = new RegExp(`[${[...BAD_CHARS.keys()].join('')}]`, 'g');

// A backtick or tilde fence: indent, fence, info string. A backtick fence's info string
// can't contain a backtick (```js``` on one line is inline code, not a fence).
const FENCE_OPEN = /^(\s*)(`{3,}(?=[^`]*$)|~{3,})(.*)$/;
const FENCE_CLOSE = /^\s*(`{3,}|~{3,}|:{3,})\s*$/;
// A colon fence opening a directive: ":::{name} argument".
const COLON_DIRECTIVE = /^(\s*)(:{3,})\s*\{([\w-]+)\}(.*)$/;
const CODE_DIRECTIVES = new Set(['code-block', 'code', 'code-cell', 'sourcecode', 'literalinclude']);
const BAD_LANGUAGES = { bash: 'shell', js: 'javascript' };

const VERSION_DIRECTIVE = /^\s*(?::{3,}|`{3,}|~{3,})\s*\{(versionadded|versionchanged)\}\s+(v\d\S*)/;
const RST_VERSION_DIRECTIVE = /^\s*\.\.\s+(versionadded|versionchanged)::\s+(v\d\S*)/;
const RST_CODE_DIRECTIVE = /^(\s*)\.\.\s+(?:code-block|code|sourcecode|literalinclude)::\s*(\S*)/;

// A lead-in label: **Label:** where a lead-in can start (the start of a line, list item,
// blockquote, or table cell, or right after <br>), followed by text on the same line.
// Not followed by: the end of the line, a cell border, a hard break (\), or <br> that
// ends the cell or line. Those are labels standing alone, which STYLE.md allows.
const LEAD_IN =
  /(?<=^[ \t]*(?:(?:[-*+]|\d+[.)])[ \t]+|>[ \t]*)?|\|[ \t]*|<br\s*\/?>[ \t]*)\*\*([^*\s][^*\n]*?):\*\*(?=[ \t]*(?!<br\s*\/?>[ \t]*(?:\||$))[^\s|\\])/g;

// A URL in prose. Trailing sentence punctuation is trimmed before it's parsed.
const URL_RE = /https?:\/\/[^\s<>"'`()[\]{}|\\]+/g;
const RELEASE_NUMBER = /^\d+(?:\.\d+)*$/;
const README = /^readme(\.[a-z]+)?$/i;

// In eval-rst: ".. section-slug:" alone, with a single colon and nothing after it.
// Directives have "::", and labels and hyperlink targets start with "_".
const RST_BAD_LABEL = /^\s*\.\.\s+([a-z0-9][a-z0-9_-]*):\s*$/;

// --- conf.py exclusions ----------------------------------------------------------

function readExcludePatterns(root) {
  const conf = readFileSync(join(root, 'conf.py'), 'utf8');
  const block = conf.match(/^exclude_patterns\s*=\s*\[([\s\S]*?)\]/m);
  if (!block) throw new Error('could not find exclude_patterns in conf.py');
  const patterns = [...block[1].matchAll(/(['"])(.*?)\1/g)].map((m) => m[2]);
  if (patterns.length === 0) throw new Error('exclude_patterns in conf.py is empty or unreadable');
  return patterns;
}

// Sphinx matches exclude patterns as globs against paths relative to the source
// directory. A pattern that matches a directory excludes everything in it.
function globToRegExp(pattern) {
  let re = '';
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '*' && pattern[i + 1] === '*') {
      re += '.*';
      i++;
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

function isExcluded(path, matchers) {
  const parts = path.split('/');
  for (let n = 1; n <= parts.length; n++) {
    const prefix = parts.slice(0, n).join('/');
    if (matchers.some((re) => re.test(prefix))) return true;
  }
  return false;
}

function listPages(root) {
  const matchers = readExcludePatterns(root).map(globToRegExp);
  const pages = [];
  const walk = (dir) => {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (isExcluded(path, matchers)) continue;
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() && entry.name.endsWith('.md')) pages.push(path);
    }
  };
  walk('docs');
  return pages.sort();
}

// --- checking ---------------------------------------------------------------------

// Replace inline code spans with "x", keeping columns, so prose rules skip their
// content but still see that something is there (``- **`id`:** text`` is a lead-in).
function maskCodeSpans(line) {
  return line.replace(/(`+)(.+?)\1/g, (m) => 'x'.repeat(m.length));
}

// Problems with a URL, or null. Pages in these docs live under
// docs.dash.org/projects/platform/<language>/<version>/.
function checkUrl(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  const segs = parsed.pathname.split('/').filter(Boolean);
  const lower = segs.map((x) => x.toLowerCase());

  if (host === 'docs.dash.org' && lower[0] === 'projects' && lower[1] === 'platform') {
    if (segs[3] && RELEASE_NUMBER.test(segs[3])) return null; // a previous version
    return ['docs-link', `absolute link to these docs: ${url}`];
  }

  let rest = null;
  if (host === 'github.com' && lower[0] === 'dashpay' && lower[1] === 'platform' &&
      ['blob', 'raw', 'blame'].includes(lower[2]) && segs[3] === 'master') {
    rest = segs.slice(4);
  } else if (host === 'raw.githubusercontent.com' && lower[0] === 'dashpay' &&
      lower[1] === 'platform' && segs[2] === 'master') {
    rest = segs.slice(3);
  }
  if (rest && rest.length && !README.test(rest[rest.length - 1])) {
    return ['platform-master-link', `link to a file on \`master\`: ${url}`];
  }
  return null;
}

function checkPage(path, text, report) {
  const lines = text.split('\n');
  // Open fences, innermost last: { char, len, code, rst, rstCode }. Backtick and tilde
  // fences are all tracked, since directive fences can hold other fences (a ```json
  // block in a ````{dropdown}). Colon fences are tracked only for code directives; other
  // colon-fenced directives hold page content, so their lines are checked as prose.
  const fences = [];
  const languageCheck = (at, col, language) => {
    if (BAD_LANGUAGES[language]) {
      at(col, 'code-language', `\`${language}\` code block, use \`${BAD_LANGUAGES[language]}\``);
    }
  };

  lines.forEach((raw, i) => {
    const line = raw.replace(/\r$/, '');
    const n = i + 1;
    const at = (col, rule, message) => report(path, n, col + 1, rule, message);

    // typography: everywhere, including code.
    for (const m of line.matchAll(BAD_CHAR_RE)) {
      at(m.index, 'typography', BAD_CHARS.get(m[0]));
    }

    const top = fences[fences.length - 1];
    if (top) {
      const close = line.match(FENCE_CLOSE);
      if (close && close[1][0] === top.char && close[1].length >= top.len) {
        fences.pop();
        return;
      }
      if (top.code) return; // nothing but typography inside code
    }

    const open = line.match(FENCE_OPEN);
    if (open) {
      const info = open[3].trim();
      const directive = info.match(/^\{([\w-]+)\}\s*(.*)$/);
      // A fence with a language, or none, is code. A directive is code only if it's a
      // code directive.
      const code = directive ? CODE_DIRECTIVES.has(directive[1]) : true;
      const language = directive ? (code ? directive[2].split(/\s+/)[0] : '') : info.split(/\s+/)[0];
      languageCheck(at, open[1].length, language);
      fences.push({
        char: open[2][0],
        len: open[2].length,
        code,
        rst: directive?.[1] === 'eval-rst',
        rstCode: null,
      });
    }

    const colon = line.match(COLON_DIRECTIVE);
    if (colon && CODE_DIRECTIVES.has(colon[3])) {
      languageCheck(at, colon[1].length, colon[4].trim().split(/\s+/)[0]);
      fences.push({ char: ':', len: colon[2].length, code: true, rst: false, rstCode: null });
      return;
    }

    const version = line.match(VERSION_DIRECTIVE) || line.match(RST_VERSION_DIRECTIVE);
    if (version) {
      at(line.indexOf(version[2]), 'version-argument', `{${version[1]}} argument \`${version[2]}\` has a \`v\` prefix`);
    }

    const fence = fences[fences.length - 1];
    if (fence?.rst && !open) {
      const indent = line.match(/^\s*/)[0].length;
      // Inside an RST code block or literal block: blank lines and lines indented deeper
      // than the line that opened it.
      if (fence.rstCode !== null) {
        if (line.trim() === '' || indent > fence.rstCode) return;
        fence.rstCode = null;
      }
      const rstCode = line.match(RST_CODE_DIRECTIVE);
      if (rstCode) {
        languageCheck(at, line.indexOf('::') + 3, rstCode[2]);
        fence.rstCode = indent;
        return;
      }
      if (/::\s*$/.test(line) && !/^\s*\.\./.test(line)) fence.rstCode = indent; // "text::"
      const label = line.match(RST_BAD_LABEL);
      if (label) {
        at(indent, 'rst-label', `\`.. ${label[1]}:\` is an RST comment, not a label, write \`.. _${label[1]}:\``);
      }
    }

    const prose = maskCodeSpans(line);

    for (const m of prose.matchAll(LEAD_IN)) {
      const label = line.slice(m.index + 2, m.index + 2 + m[1].length);
      at(m.index, 'lead-in-label', `\`**${label}:**\` has the colon inside the bold, write \`**${label}**:\``);
    }

    for (const m of prose.matchAll(URL_RE)) {
      const url = m[0].replace(/[.,;:!?*_]+$/, '');
      const problem = checkUrl(url);
      if (problem) at(m.index, ...problem);
    }
  });
}

// --- main -------------------------------------------------------------------------

function parseArgs(argv) {
  const opts = { root: null, warn: false, files: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--warn') opts.warn = true;
    else if (arg === '--root') {
      if (!argv[i + 1] || argv[i + 1].startsWith('-')) throw new Error('--root needs a directory');
      opts.root = argv[++i];
    } else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('-')) throw new Error(`unknown option ${arg}`);
    else opts.files.push(arg);
  }
  return opts;
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`check-style: ${err.message}`);
    return 2;
  }
  if (opts.help) {
    console.log('Usage: node scripts/lint/check-style.mjs [--root <dir>] [--warn] [file ...]');
    return 0;
  }

  const scriptRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const root = resolve(opts.root ?? scriptRoot);
  const inActions = process.env.GITHUB_ACTIONS === 'true';
  const problems = [];

  const report = (path, line, col, rule, message) => {
    const { section, hint } = RULES[rule];
    problems.push({ path, line, col, rule, message, section, hint });
  };

  try {
    const pages = opts.files.length
      ? opts.files.map((f) => relative(root, resolve(root, f)).split(sep).join('/'))
      : listPages(root);
    for (const page of pages) checkPage(page, readFileSync(join(root, page), 'utf8'), report);
  } catch (err) {
    console.error(`check-style: ${err.message}`);
    return 2;
  }

  for (const p of problems) {
    const text = `${p.rule}: ${p.message}; ${p.hint} (STYLE.md, "${p.section}")`;
    console.log(`${p.path}:${p.line}:${p.col}: ${text}`);
    if (inActions) {
      const escaped = text.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
      const level = opts.warn ? 'warning' : 'error';
      console.log(`::${level} file=${p.path},line=${p.line},col=${p.col},title=STYLE.md ${p.rule}::${escaped}`);
    }
  }
  if (problems.length) {
    const files = new Set(problems.map((p) => p.path)).size;
    console.log(`\n${problems.length} style problem(s) in ${files} file(s). The rules are in STYLE.md.`);
    return opts.warn ? 0 : 1;
  }
  return 0;
}

process.exitCode = main();
