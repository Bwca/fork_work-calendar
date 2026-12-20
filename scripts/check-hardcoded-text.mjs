#!/usr/bin/env node
// Fails when source files contain Cyrillic text, comments included: UI and message text goes into
// the translation files instead of being hardcoded, and comments are written in English. With
// --languages <dir>, also fails on language codes of the translations in <dir> (e.g. 'ru', "en-US",
// { fr: ... }) outside comments: which languages a deployment uses is a setting, so code must not
// name them.
// Usage: node scripts/check-hardcoded-text.mjs [--languages <dir>] <dir or file> [...]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Files whose Cyrillic text is data, not UI: say why when adding one.
const ALLOWED = [
  // Column headers of the government production-calendar CSV that admins upload.
  'src/app/admin/components/holidays/importers/russian-production-calendar.ts',
];

const CYRILLIC = /[\u0400-\u04FF]/;
const roots = process.argv.slice(2);
const languagesAt = roots.indexOf('--languages');
const languagesDir = languagesAt >= 0 ? roots.splice(languagesAt, 2)[1] : null;
if (!roots.length) {
  console.error('usage: check-hardcoded-text.mjs [--languages <dir>] <dir> [<dir> ...]');
  process.exit(2);
}

// Language codes as a quoted string (optionally with a region) or as an object key.
const codes = languagesDir
  ? readdirSync(languagesDir)
      .filter((name) => name.endsWith('.json'))
      .map((name) => name.slice(0, -'.json'.length))
  : [];
const LANGUAGE_CODE = codes.length
  ? new RegExp(`(['"\`])(${codes.join('|')})(-[A-Za-z0-9]{2,8})?\\1|[{,]\\s*(${codes.join('|')})\\s*:`, 'i')
  : null;

function* sourceFiles(dir) {
  if (!statSync(dir).isDirectory()) {
    yield dir;
    return;
  }
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name !== 'testing') {
        // testing/ holds test helpers, like specs
        yield* sourceFiles(path);
      }
    } else if (/\.(ts|html|scss|m?js)$/.test(name) && !/\.spec\.ts$/.test(name)) {
      yield path;
    }
  }
}

/** Blanks out comments, keeping line breaks so line numbers stay right. */
function stripComments(text) {
  const blank = (match) => match.replace(/[^\n]/g, ' ');
  return text
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/(^|[^:'"`])\/\/.*$/gm, (match, before) => before + blank(match.slice(before.length)));
}

const problems = [];
for (const root of roots) {
  for (const file of sourceFiles(root)) {
    const shown = relative(process.cwd(), file);
    if (ALLOWED.some((allowed) => shown.endsWith(allowed))) {
      continue;
    }
    const text = readFileSync(file, 'utf8');
    const code = /\.(ts|html)$/.test(file) ? stripComments(text).split('\n') : [];
    text.split('\n').forEach((line, i) => {
      if (CYRILLIC.test(line)) {
        problems.push(`${shown}:${i + 1}: ${line.trim()}`);
      } else if (LANGUAGE_CODE?.test(code[i] ?? '')) {
        problems.push(`${shown}:${i + 1}: language code: ${line.trim()}`);
      }
    });
  }
}

if (problems.length) {
  console.error(
    'Hardcoded text found; move text to the translation files, write comments in English, ' +
      'and take languages from the settings:\n' +
      problems.join('\n')
  );
  process.exit(1);
}
console.log(`No hardcoded text in ${roots.join(', ')}`);
