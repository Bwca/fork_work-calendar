import { Pipe, PipeTransform } from '@angular/core';

import { languageName } from '../../core/i18n/language';

/** A language code's name, in that language or in `inLanguage`: 'fr' → "Français". */
@Pipe({ name: 'languageName', standalone: false })
export class LanguageNamePipe implements PipeTransform {
  transform(language: string, inLanguage?: string): string {
    return languageName(language, inLanguage);
  }
}
