#!/usr/bin/env node
// Fails when source files contain Cyrillic text outside comments, so UI and message text
// goes into the translation files instead of being hardcoded.
// Usage: node scripts/check-hardcoded-text.mjs <dir> [<dir> ...]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Files whose Cyrillic text is data, not UI: say why when adding one.
const ALLOWED = [
  // Column headers of the government production-calendar CSV that admins upload.
  'src/app/shared/models/holidays.model.ts',
];

const CYRILLIC = /[\u0400-\u04FF]/;
const roots = process.argv.slice(2);
if (!roots.length) {
  console.error('usage: check-hardcoded-text.mjs <dir> [<dir> ...]');
  process.exit(2);
}

function* sourceFiles(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      yield* sourceFiles(path);
    } else if (/\.(ts|html)$/.test(name) && !/\.spec\.ts$/.test(name)) {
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
    stripComments(readFileSync(file, 'utf8'))
      .split('\n')
      .forEach((line, i) => {
        if (CYRILLIC.test(line)) {
          problems.push(`${shown}:${i + 1}: ${line.trim()}`);
        }
      });
  }
}

if (problems.length) {
  console.error('Hardcoded text found; move it to the translation files:\n' + problems.join('\n'));
  process.exit(1);
}
console.log(`No hardcoded text in ${roots.join(', ')}`);
