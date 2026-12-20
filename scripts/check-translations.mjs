#!/usr/bin/env node
// Checks a folder of translation files (<code>.json): every file has the same keys, and each
// text uses the same {{parameters}} as in the other files.
// Usage: node scripts/check-translations.mjs <dir>
//          [--modules <dir>]           every language also has <dir>/<code>.ts (frontend locale data)
//          [--same-languages-as <dir>] the other folder has translations for the same languages
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args.splice(i, 2)[1] : null;
};
const modulesDir = option('--modules');
const otherDir = option('--same-languages-as');
const [dir] = args;
if (!dir) {
  console.error('usage: check-translations.mjs <dir> [--modules <dir>] [--same-languages-as <dir>]');
  process.exit(2);
}

const languagesIn = (folder) =>
  readdirSync(folder)
    .filter((name) => name.endsWith('.json'))
    .map((name) => name.slice(0, -'.json'.length))
    .sort();

function flatten(value, prefix = '', result = {}) {
  for (const [key, child] of Object.entries(value)) {
    if (child && typeof child === 'object') {
      flatten(child, `${prefix}${key}.`, result);
    } else {
      result[`${prefix}${key}`] = String(child);
    }
  }
  return result;
}

const placeholders = (text) =>
  [...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)]
    .map((m) => m[1])
    .sort()
    .join(',');

const languages = languagesIn(dir);
const files = Object.fromEntries(
  languages.map((language) => [language, flatten(JSON.parse(readFileSync(join(dir, `${language}.json`), 'utf8')))])
);
const allKeys = [...new Set(Object.values(files).flatMap(Object.keys))].sort();

const problems = [];
for (const key of allKeys) {
  const missing = languages.filter((language) => !(key in files[language]));
  if (missing.length) {
    problems.push(`${key}: missing in ${missing.join(', ')}`);
    continue;
  }
  const variants = new Set(languages.map((language) => placeholders(files[language][key])));
  if (variants.size > 1) {
    problems.push(
      `${key}: parameters differ (${languages.map((l) => `${l}: ${placeholders(files[l][key]) || '-'}`).join('; ')})`
    );
  }
}
if (modulesDir) {
  for (const language of languages) {
    if (!existsSync(join(modulesDir, `${language}.ts`))) {
      problems.push(`${language}: no date and number formats, add ${join(modulesDir, `${language}.ts`)}`);
    }
  }
}
if (otherDir) {
  const other = languagesIn(otherDir);
  const onlyHere = languages.filter((l) => !other.includes(l));
  const onlyThere = other.filter((l) => !languages.includes(l));
  if (onlyHere.length || onlyThere.length) {
    problems.push(
      `${dir} and ${otherDir} must have the same languages` +
        (onlyHere.length ? `; only in ${dir}: ${onlyHere.join(', ')}` : '') +
        (onlyThere.length ? `; only in ${otherDir}: ${onlyThere.join(', ')}` : '')
    );
  }
}

if (problems.length) {
  console.error(`Translation problems in ${dir}:\n` + problems.join('\n'));
  process.exit(1);
}
console.log(`Translations in ${dir} are consistent (${languages.join(', ')})`);
