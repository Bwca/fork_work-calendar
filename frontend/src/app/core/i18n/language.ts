import moment from 'moment';

import { environment } from '../../../environments/environment';

/**
 * The deployment chooses its languages (backend LANGUAGES / DEFAULT_LANGUAGE, served by /settings).
 * The UI can show a language when it ships assets/i18n/<code>.json and core/i18n/locales/<code>.ts.
 * Nothing here names a language.
 */
export interface LanguageSettings {
  languages: string[];
  defaultLanguage: string;
}

const LANGUAGE_KEY = 'language';
/** Set when someone picks a language before logging in, so it goes to their profile afterwards. */
const CHOSEN_KEY = 'languageChosen';
const SETTINGS_KEY = 'languageSettings';

let settings: LanguageSettings = { languages: [], defaultLanguage: '' };
let current = '';

export const languageSettings = (): LanguageSettings => settings;
/** The UI language, fixed at startup because LOCALE_ID and the date adapters cannot change at runtime. */
export const currentLanguage = (): string => current;

/** The configured language a tag such as "fr-CA" or "FR" stands for, or null. */
export function matchLanguage(tag: string | null | undefined, languages: string[]): string | null {
  const value = tag?.trim().toLowerCase();
  if (!value) {
    return null;
  }
  if (languages.includes(value)) {
    return value;
  }
  const base = value.split('-')[0];
  return languages.includes(base) ? base : null;
}

/** The saved choice, otherwise the first configured browser language, otherwise the deployment default. */
export function pickLanguage(config: LanguageSettings, saved: string | null, browser: readonly string[]): string {
  return (
    matchLanguage(saved, config.languages) ??
    browser.map((tag) => matchLanguage(tag, config.languages)).find(Boolean) ??
    config.defaultLanguage
  );
}

function storageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage can be unavailable (privacy mode)
  }
}

function storageSet(key: string, value: string | null): void {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch {
    // ignore: the choice then lasts for this page only
  }
}

function browserLanguages(): readonly string[] {
  return typeof navigator !== 'undefined' ? (navigator.languages ?? [navigator.language]) : [];
}

/** Languages from the server; the last ones seen when it is unreachable; the browser's as a last resort. */
async function loadSettings(): Promise<LanguageSettings> {
  try {
    const response = await fetch(`${environment.baseUrl}/settings`);
    if (response.ok) {
      const { LANGUAGES, DEFAULT_LANGUAGE } = await response.json();
      if (Array.isArray(LANGUAGES) && LANGUAGES.length && DEFAULT_LANGUAGE) {
        const loaded = { languages: LANGUAGES, defaultLanguage: DEFAULT_LANGUAGE };
        storageSet(SETTINGS_KEY, JSON.stringify(loaded));
        return loaded;
      }
    }
  } catch {
    // offline or server down: fall through
  }
  try {
    const cached = JSON.parse(storageGet(SETTINGS_KEY) ?? 'null');
    if (Array.isArray(cached?.languages) && cached.languages.length && cached.defaultLanguage) {
      return cached;
    }
  } catch {
    // corrupt cache: fall through
  }
  const browser = browserLanguages().map((tag) => tag.toLowerCase().split('-')[0]);
  return { languages: [...new Set(browser)], defaultLanguage: browser[0] ?? '' };
}

/** Registers Angular and moment locale data for a language (core/i18n/locales/<code>.ts). */
async function loadLocaleData(language: string): Promise<void> {
  try {
    await import(`./locales/${language}.ts`);
  } catch {
    console.error(`No date and number formats for "${language}": add core/i18n/locales/${language}.ts`);
  }
}

/** Runs before Angular starts: picks the language and loads its locale data. */
export async function initLanguage(): Promise<void> {
  settings = await loadSettings();
  current = pickLanguage(settings, storageGet(LANGUAGE_KEY), browserLanguages());
  await loadLocaleData(current);
  moment.locale(current);
  document.documentElement.lang = current;
}

/** Saves the choice on this device and reloads, so locale-dependent providers pick it up. */
export function switchLanguage(language: string, { chosenBeforeLogin = false } = {}): void {
  storageSet(LANGUAGE_KEY, language);
  if (chosenBeforeLogin) {
    storageSet(CHOSEN_KEY, '1');
  }
  location.reload();
}

/** Whether the language was picked before logging in (and should be saved to the profile); clears the mark. */
export function takeLanguageChosenBeforeLogin(): boolean {
  const chosen = storageGet(CHOSEN_KEY) === '1';
  storageSet(CHOSEN_KEY, null);
  return chosen;
}

/** A language's name, e.g. "Français", in its own language unless `inLanguage` is given. */
export function languageName(language: string, inLanguage = language): string {
  try {
    const name = new Intl.DisplayNames([inLanguage], { type: 'language' }).of(language) ?? language;
    return name.charAt(0).toLocaleUpperCase(inLanguage) + name.slice(1);
  } catch {
    return language;
  }
}
