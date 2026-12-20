import { currentRequestLanguage, DEFAULT_LANGUAGE, Language, SUPPORTED_LANGUAGES } from './language';

/** Text stored per language, e.g. { ru: 'Разработчик', en: 'Developer' }. */
export type LocalizedText = Partial<Record<Language, string>>;

/** Normalizes stored or submitted text: a plain string counts as the default language. */
export function toLocalizedText(value: unknown): LocalizedText {
  if (typeof value === 'string') {
    return value.trim() ? { [DEFAULT_LANGUAGE]: value.trim() } : {};
  }
  const result: LocalizedText = {};
  if (value && typeof value === 'object') {
    for (const language of SUPPORTED_LANGUAGES) {
      const text = (value as Record<string, unknown>)[language];
      if (typeof text === 'string' && text.trim()) {
        result[language] = text.trim();
      }
    }
  }
  return result;
}

/** Text in the request's language, falling back to the default language, then to any language. */
export function localize(value: unknown, language: Language = currentRequestLanguage()): string {
  const text = toLocalizedText(value);
  return text[language] ?? text[DEFAULT_LANGUAGE] ?? Object.values(text)[0] ?? '';
}
