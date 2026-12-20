import { EnvironmentProviders, Provider } from '@angular/core';
import {
  provideTranslateLoader,
  provideTranslateService,
  TranslateLoader,
  TranslationObject,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import ru from '../../assets/i18n/ru.json';

class RuTranslationLoader implements TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(ru);
  }
}

/** TranslateService with the real Russian translations, loaded synchronously. */
export function provideTestTranslations(): (Provider | EnvironmentProviders)[] {
  return provideTranslateService({
    lang: 'ru',
    fallbackLang: 'ru',
    loader: provideTranslateLoader(RuTranslationLoader),
  });
}
