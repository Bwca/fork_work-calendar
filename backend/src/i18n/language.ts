import { AsyncLocalStorage } from 'node:async_hooks';

export const SUPPORTED_LANGUAGES = ['ru', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
/** Fallback language: reference data must always have a name in it. */
export const DEFAULT_LANGUAGE: Language = 'ru';

/** The supported language a tag such as "en-GB" or "RU" stands for, or null. */
export function resolveLanguage(value: string | null | undefined): Language | null {
  const code = value?.trim().toLowerCase().split('-')[0];
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(code) ? (code as Language) : null;
}

/** Language of the HTTP request being handled, set by LanguageMiddleware from Accept-Language. */
export const requestLanguage = new AsyncLocalStorage<Language>();

export function currentRequestLanguage(): Language {
  return requestLanguage.getStore() ?? DEFAULT_LANGUAGE;
}
