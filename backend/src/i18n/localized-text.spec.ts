import { requestLanguage } from './language';
import { languageFromHeader } from './language.middleware';
import { localize, toLocalizedText } from './localized-text';

jest.mock('../config/config', () => ({ getConfig: () => ({}) }));

describe('languageFromHeader', () => {
  it.each([
    ['en-GB,en;q=0.9,ru;q=0.8', 'en'],
    ['de-DE,ru;q=0.5,en;q=0.7', 'en'],
    ['RU', 'ru'],
    ['de, fr', null],
    ['en;q=0', null],
    [undefined, null],
  ])('%s -> %s', (header, expected) => {
    expect(languageFromHeader(header)).toBe(expected);
  });
});

describe('localized text', () => {
  it('treats a plain string as Russian and drops blanks', () => {
    expect(toLocalizedText(' Аналитик ')).toEqual({ ru: 'Аналитик' });
    expect(toLocalizedText({ ru: 'Аналитик', en: ' ', de: 'Analyst' })).toEqual({ ru: 'Аналитик' });
  });

  it("uses the request's language and falls back to Russian", () => {
    const names = { ru: 'Разработчик', en: 'Developer' };
    expect(localize(names)).toBe('Разработчик');
    expect(requestLanguage.run('en', () => localize(names))).toBe('Developer');
    expect(requestLanguage.run('en', () => localize({ ru: 'СТП' }))).toBe('СТП');
    expect(localize(undefined)).toBe('');
  });
});
