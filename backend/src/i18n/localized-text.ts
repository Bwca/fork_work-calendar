import { BadRequestException } from '@nestjs/common';

import { currentRequestLanguage, languageSettings } from './language';

/** Text stored per language code, e.g. { en: 'Developer', fr: 'Développeur' }. */
export type LocalizedText = Record<string, string>;

/**
 * Normalizes stored or submitted text: trims, drops empty values, accepts a Mongoose Map,
 * and treats a plain string as the default language.
 */
export function toLocalizedText(value: unknown): LocalizedText {
  if (typeof value === 'string') {
    return value.trim() ? { [languageSettings().defaultLanguage]: value.trim() } : {};
  }
  if (!value || typeof value !== 'object') {
    return {};
  }
  const entries = value instanceof Map ? [...value.entries()] : Object.entries(value);
  const result: LocalizedText = {};
  for (const [language, text] of entries) {
    if (typeof text === 'string' && text.trim()) {
      result[language.toLowerCase()] = text.trim();
    }
  }
  return result;
}

/** Text in the given (request's) language, falling back to the default language, then to any language. */
export function localize(value: unknown, language: string = currentRequestLanguage()): string {
  const text = toLocalizedText(value);
  return text[language] ?? text[languageSettings().defaultLanguage] ?? Object.values(text)[0] ?? '';
}

/** Submitted text limited to the configured languages; the default language is required unless `required` is false. */
export function localizedInput(value: unknown, field: string, required = true): LocalizedText {
  const { languages, defaultLanguage } = languageSettings();
  const text = Object.fromEntries(
    Object.entries(toLocalizedText(value)).filter(([language]) => languages.includes(language))
  );
  if (required && !text[defaultLanguage]) {
    throw new BadRequestException(`${field}.${defaultLanguage} is required`);
  }
  return text;
}
