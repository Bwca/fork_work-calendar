import { languageName, matchLanguage, pickLanguage } from './language';

// A Belarusian deployment: Belarusian and Russian, Belarusian by default.
const settings = { languages: ['be', 'ru'], defaultLanguage: 'be' };

describe('matchLanguage', () => {
  it('matches exact codes and base languages, ignoring case', () => {
    expect(matchLanguage('RU', settings.languages)).toBe('ru');
    expect(matchLanguage('ru-BY', settings.languages)).toBe('ru');
    expect(matchLanguage('en-US', settings.languages)).toBeNull();
    expect(matchLanguage(null, settings.languages)).toBeNull();
  });
});

describe('pickLanguage', () => {
  it('prefers the saved choice', () => {
    expect(pickLanguage(settings, 'ru', ['be-BY'])).toBe('ru');
  });

  it('then the first configured browser language', () => {
    expect(pickLanguage(settings, null, ['de-DE', 'ru-RU', 'be'])).toBe('ru');
  });

  it('then the default, ignoring saved choices the deployment does not offer', () => {
    expect(pickLanguage(settings, 'fr', ['de-DE'])).toBe('be');
  });
});

describe('languageName', () => {
  it('names a language in itself or in another language', () => {
    expect(languageName('fr')).toBe('Français');
    expect(languageName('fr', 'en')).toBe('French');
  });
});
