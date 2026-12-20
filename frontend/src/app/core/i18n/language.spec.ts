import { getInitialLanguage } from './language';

describe('getInitialLanguage', () => {
  const setBrowserLanguages = (languages: string[]) =>
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('prefers the saved choice', () => {
    localStorage.setItem('language', 'en');
    setBrowserLanguages(['ru-RU']);
    expect(getInitialLanguage()).toBe('en');
  });

  it('uses the first supported browser language', () => {
    setBrowserLanguages(['de-DE', 'en-GB', 'ru']);
    expect(getInitialLanguage()).toBe('en');
  });

  it('falls back to Russian', () => {
    localStorage.setItem('language', 'xx');
    setBrowserLanguages(['de-DE']);
    expect(getInitialLanguage()).toBe('ru');
  });
});
