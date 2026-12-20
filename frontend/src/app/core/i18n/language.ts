/** Languages the UI ships translations for (src/assets/i18n/<code>.json). */
export const SUPPORTED_LANGUAGES = ['ru', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'ru';

/** Angular/Material locale ids per language; their locale data is registered in app.module.ts. */
export const LOCALE_IDS: Record<Language, string> = { ru: 'ru-RU', en: 'en-US' };

const STORAGE_KEY = 'language';

function asSupported(value: string | null | undefined): Language | null {
  const code = value?.toLowerCase().split('-')[0];
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(code) ? (code as Language) : null;
}

/**
 * The UI language: the user's saved choice, otherwise the first supported browser language,
 * otherwise the default. Read once at startup, because LOCALE_ID cannot change at runtime.
 */
export function getInitialLanguage(): Language {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage may be unavailable (privacy mode); fall through to the browser language.
  }
  const browser = typeof navigator !== 'undefined' ? (navigator.languages ?? [navigator.language]) : [];
  return asSupported(saved) ?? browser.map(asSupported).find(Boolean) ?? DEFAULT_LANGUAGE;
}

/** Saves the choice and reloads, so locale-dependent providers (LOCALE_ID, date adapters) pick it up. */
export function switchLanguage(language: Language): void {
  localStorage.setItem(STORAGE_KEY, language);
  location.reload();
}
