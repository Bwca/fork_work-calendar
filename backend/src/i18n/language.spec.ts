import { parseLanguageSettings } from './language';

jest.mock('../config/config', () => ({ getConfig: () => ({}) }));

describe('parseLanguageSettings', () => {
  it('reads the list and defaults to its first language', () => {
    expect(parseLanguageSettings({ LANGUAGES: ' EN, fr ,en' })).toEqual({
      languages: ['en', 'fr'],
      defaultLanguage: 'en',
    });
    expect(parseLanguageSettings({ LANGUAGES: 'be,ru', DEFAULT_LANGUAGE: 'RU' })).toEqual({
      languages: ['be', 'ru'],
      defaultLanguage: 'ru',
    });
  });

  it('rejects missing or inconsistent settings', () => {
    expect(() => parseLanguageSettings({})).toThrow('LANGUAGES is not set');
    expect(() => parseLanguageSettings({ LANGUAGES: 'en,fr!' })).toThrow('invalid language codes: fr!');
    expect(() => parseLanguageSettings({ LANGUAGES: 'en,fr', DEFAULT_LANGUAGE: 'de' })).toThrow('not in LANGUAGES');
  });
});
