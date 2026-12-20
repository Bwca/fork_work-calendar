import en from '../../assets/i18n/en.json';
import ru from '../../assets/i18n/ru.json';

function keys(value: object, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    child && typeof child === 'object' ? keys(child, `${prefix}${key}.`) : [`${prefix}${key}`]
  );
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort();
}

function value(source: object, key: string): string {
  return key.split('.').reduce((acc, part) => acc[part], source as any);
}

describe('translations', () => {
  it('every language has the same keys as Russian', () => {
    expect(keys(en).sort()).toEqual(keys(ru).sort());
  });

  it('translations use the same parameters as Russian', () => {
    for (const key of keys(ru)) {
      expect(placeholders(value(en, key)), key).toEqual(placeholders(value(ru, key)));
    }
  });
});
