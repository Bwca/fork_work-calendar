import { Injectable } from '@nestjs/common';

import * as moment from 'moment';

import { getConfig } from '../config/config';
import * as en from './locales/en.json';
import * as ru from './locales/ru.json';

export const SUPPORTED_LANGUAGES = ['ru', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = 'ru';

type Translations = typeof ru;
const translations: Record<Language, Translations> = { ru, en };

/**
 * Text the server writes for people: e-mails, push notifications, the birthday image and the
 * presence export. The language is the LANGUAGE setting, because recipients' own UI language
 * is kept in their browser and unknown here. Error and log messages are for developers and stay English.
 */
@Injectable()
export class I18nService {
  public readonly language: Language = I18nService.resolveLanguage(getConfig()?.LANGUAGE);

  public static resolveLanguage(value: string | undefined): Language {
    const code = value?.trim().toLowerCase();
    return (SUPPORTED_LANGUAGES as readonly string[]).includes(code) ? (code as Language) : DEFAULT_LANGUAGE;
  }

  /** Looks up a dot-separated key, falling back to the default language and then to the key itself. */
  public t(key: string, params: Record<string, string | number> = {}): string {
    const text = this.lookup(translations[this.language], key) ?? this.lookup(translations[DEFAULT_LANGUAGE], key);
    if (typeof text !== 'string') {
      return key;
    }
    return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name) => (name in params ? String(params[name]) : match));
  }

  public formatDate(isoDate: string): string {
    return moment(isoDate).format(this.t('dateFormat'));
  }

  private lookup(source: unknown, key: string): unknown {
    return key.split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), source);
  }
}
