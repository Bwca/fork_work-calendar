import { AsyncLocalStorage } from 'node:async_hooks';

import { getConfig } from '../config/config';

/**
 * Languages are a deployment setting: LANGUAGES (e.g. "en,fr") and DEFAULT_LANGUAGE (one of them,
 * the first by default). The default language is the fallback for everything and is required for
 * reference data names. A language also needs translations in resources/i18n/<code>.json.
 */
export interface LanguageSettings {
  languages: string[];
  defaultLanguage: string;
}

const TAG = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/;

/** Parses the language settings; throws a readable error when they are missing or inconsistent. */
export function parseLanguageSettings(config: { LANGUAGES?: string; DEFAULT_LANGUAGE?: string }): LanguageSettings {
  const languages = [
    ...new Set(
      (config?.LANGUAGES ?? '')
        .split(',')
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];
  if (!languages.length) {
    throw new Error('LANGUAGES is not set: list the languages of this deployment, e.g. "LANGUAGES = en,fr"');
  }
  const invalid = languages.filter((tag) => !TAG.test(tag));
  if (invalid.length) {
    throw new Error(`LANGUAGES has invalid language codes: ${invalid.join(', ')}`);
  }
  const defaultLanguage = config.DEFAULT_LANGUAGE?.trim().toLowerCase() || languages[0];
  if (!languages.includes(defaultLanguage)) {
    throw new Error(`DEFAULT_LANGUAGE "${defaultLanguage}" is not in LANGUAGES (${languages.join(', ')})`);
  }
  return { languages, defaultLanguage };
}

let parsedFrom: object | null = null;
let parsed: LanguageSettings | null = null;

/** The deployment's language settings, from the env file. */
export function languageSettings(): LanguageSettings {
  const config = getConfig();
  if (!parsed || parsedFrom !== config) {
    parsed = parseLanguageSettings(config);
    parsedFrom = config;
  }
  return parsed;
}

/** The configured language a tag such as "fr-CA" or "FR" stands for, or null. */
export function resolveLanguage(tag: string | null | undefined): string | null {
  const value = tag?.trim().toLowerCase();
  if (!value) {
    return null;
  }
  const { languages } = languageSettings();
  if (languages.includes(value)) {
    return value;
  }
  const base = value.split('-')[0];
  return languages.includes(base) ? base : null;
}

/** The language to write to a user in: their profile language, otherwise the default. */
export function userLanguage(user: { language?: string } | null | undefined): string {
  return resolveLanguage(user?.language) ?? languageSettings().defaultLanguage;
}

/** Language of the HTTP request being handled, set by LanguageMiddleware from Accept-Language. */
export const requestLanguage = new AsyncLocalStorage<string>();

/** The request's language, or the default language outside a request (scheduled jobs). */
export function currentRequestLanguage(): string {
  return requestLanguage.getStore() ?? languageSettings().defaultLanguage;
}
