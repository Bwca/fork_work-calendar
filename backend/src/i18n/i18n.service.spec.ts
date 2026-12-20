const mockConfig: { current: { LANGUAGES?: string; DEFAULT_LANGUAGE?: string } } = { current: {} };
jest.mock('../config/config', () => ({ getConfig: () => mockConfig.current }));

import { I18nService } from './i18n.service';
import { requestLanguage } from './language';

describe('I18nService', () => {
  const configure = (languages: string, defaultLanguage?: string) => {
    // A new object, so the parsed settings are not reused from another test.
    mockConfig.current = { LANGUAGES: languages, DEFAULT_LANGUAGE: defaultLanguage };
  };

  it('uses the default language outside a request and fills in parameters', () => {
    configure('en,ru');
    const i18n = new I18nService();
    expect(i18n.defaultLanguage).toBe('en');
    expect(i18n.t('testPush.body', { user: 'ivanov' })).toBe('User ivanov sent a test notification');
    expect(i18n.formatDate('2026-12-20')).toBe('20.12.2026');
  });

  it("uses an explicit language, then the request's", () => {
    configure('ru,en', 'ru');
    const i18n = new I18nService();
    expect(i18n.t('taskTypes.VACATION', {}, 'en')).toBe('Vacation');
    expect(requestLanguage.run('en', () => i18n.t('taskTypes.VACATION'))).toBe('Vacation');
    expect(i18n.t('no.such.key')).toBe('no.such.key');
  });

  it('refuses to start when a configured language has no translations', () => {
    configure('en,xx');
    expect(() => new I18nService()).toThrow('resources/i18n/xx.json');
  });
});
