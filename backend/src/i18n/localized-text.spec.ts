import { BadRequestException } from '@nestjs/common';

import { requestLanguage } from './language';
import { languageFromHeader } from './language.middleware';
import { localize, localizedInput, toLocalizedText } from './localized-text';

// A Canadian deployment: English and French, English by default.
jest.mock('../config/config', () => ({ getConfig: () => ({ LANGUAGES: 'en,fr' }) }));

describe('languageFromHeader', () => {
  it.each([
    ['fr-CA,fr;q=0.9,en;q=0.8', 'fr'],
    ['de-DE,en;q=0.5,fr;q=0.7', 'fr'],
    ['EN', 'en'],
    ['de, ru', null],
    ['fr;q=0', null],
    [undefined, null],
  ])('%s -> %s', (header, expected) => {
    expect(languageFromHeader(header)).toBe(expected);
  });
});

describe('localized text', () => {
  it('treats a plain string as the default language and drops blanks', () => {
    expect(toLocalizedText(' Developer ')).toEqual({ en: 'Developer' });
    expect(
      toLocalizedText(
        new Map([
          ['FR', 'Développeur'],
          ['en', ' '],
        ])
      )
    ).toEqual({ fr: 'Développeur' });
  });

  it("uses the request's language, then the default, then any", () => {
    const names = { en: 'Developer', fr: 'Développeur' };
    expect(localize(names)).toBe('Developer');
    expect(requestLanguage.run('fr', () => localize(names))).toBe('Développeur');
    expect(requestLanguage.run('fr', () => localize({ en: 'QA' }))).toBe('QA');
    expect(localize({ ru: 'Аналитик' })).toBe('Аналитик');
    expect(localize(undefined)).toBe('');
  });

  it('keeps only configured languages on input and requires the default one', () => {
    expect(localizedInput({ en: 'Analyst', fr: 'Analyste', ru: 'Аналитик' }, 'names')).toEqual({
      en: 'Analyst',
      fr: 'Analyste',
    });
    expect(() => localizedInput({ fr: 'Analyste' }, 'names')).toThrow(BadRequestException);
    expect(localizedInput({ fr: 'Conseil' }, 'hints', false)).toEqual({ fr: 'Conseil' });
  });
});
