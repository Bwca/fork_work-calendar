import * as en from './locales/en.json';
import * as ru from './locales/ru.json';

const mockConfig: { LANGUAGE?: string } = {};
jest.mock('../config/config', () => ({ getConfig: () => mockConfig }));

import { I18nService } from './i18n.service';

function keys(value: object, prefix = ''): string[] {
  return Object.entries(value)
    .filter(([key]) => key !== 'default')
    .flatMap(([key, child]) =>
      child && typeof child === 'object' ? keys(child, `${prefix}${key}.`) : [`${prefix}${key}`]
    );
}

describe('I18nService', () => {
  afterEach(() => delete mockConfig.LANGUAGE);

  it('defaults to Russian', () => {
    expect(new I18nService().t('taskTypes.VACATION')).toBe('Отпуск');
  });

  it('uses the LANGUAGE setting and fills in parameters', () => {
    mockConfig.LANGUAGE = 'en';
    const i18n = new I18nService();
    expect(i18n.t('testPush.body', { user: 'ivanov' })).toBe('User ivanov sent a test notification');
    expect(i18n.formatDate('2026-12-20')).toBe('20.12.2026');
  });

  it('falls back to Russian for an unsupported language and to the key for an unknown one', () => {
    mockConfig.LANGUAGE = 'de';
    const i18n = new I18nService();
    expect(i18n.language).toBe('ru');
    expect(i18n.t('no.such.key')).toBe('no.such.key');
  });

  it('has the same keys in every language', () => {
    expect(keys(en).sort()).toEqual(keys(ru).sort());
  });
});
