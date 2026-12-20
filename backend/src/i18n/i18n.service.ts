import { Injectable } from '@nestjs/common';

import * as fs from 'fs';
import * as moment from 'moment';
import * as path from 'path';

import { currentRequestLanguage, languageSettings } from './language';

/** Translations of the server's own texts, one file per language code. Paths are relative to backend/. */
export const TRANSLATIONS_DIR = './resources/i18n';

type Translations = Record<string, unknown>;

/** Reads the translations of the configured languages; throws when one is missing. */
function loadTranslations(languages: string[]): Record<string, Translations> {
  const result: Record<string, Translations> = {};
  const missing: string[] = [];
  for (const language of languages) {
    const file = path.join(TRANSLATIONS_DIR, `${language}.json`);
    if (fs.existsSync(file)) {
      result[language] = JSON.parse(fs.readFileSync(file, 'utf8'));
    } else {
      missing.push(file);
    }
  }
  if (missing.length) {
    throw new Error(`LANGUAGES lists languages without server translations: add ${missing.join(', ')}`);
  }
  return result;
}

/**
 * Text the server writes for people: e-mails, push notifications, the birthday image and the
 * presence export. Callers pass the recipient's language (see userLanguage()); otherwise it is the
 * request's language, or the default one outside a request. Error and log messages stay English.
 */
@Injectable()
export class I18nService {
  public readonly defaultLanguage: string;
  private readonly translations: Record<string, Translations>;

  constructor() {
    const { languages, defaultLanguage } = languageSettings();
    this.defaultLanguage = defaultLanguage;
    this.translations = loadTranslations(languages);
  }

  /** Looks up a dot-separated key, falling back to the default language and then to the key itself. */
  public t(key: string, params: Record<string, string | number> = {}, language = currentRequestLanguage()): string {
    const text =
      this.lookup(this.translations[language], key) ?? this.lookup(this.translations[this.defaultLanguage], key);
    if (typeof text !== 'string') {
      return key;
    }
    return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name) => (name in params ? String(params[name]) : match));
  }

  public formatDate(isoDate: string, language = currentRequestLanguage()): string {
    return moment(isoDate).format(this.t('dateFormat', {}, language));
  }

  private lookup(source: unknown, key: string): unknown {
    return key.split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), source);
  }
}
