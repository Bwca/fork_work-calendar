import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';

import { languageSettings } from '../../core/i18n/language';
import { LocalizedText } from '../models/dictionary.model';

/** A form group with one control per configured language; the default one is required when `required` is set. */
export function localizedTextGroup(
  fb: UntypedFormBuilder,
  value: LocalizedText = {},
  required = true
): UntypedFormGroup {
  const { languages, defaultLanguage } = languageSettings();
  return fb.group(
    Object.fromEntries(
      languages.map((language) => [
        language,
        [value[language] ?? '', required && language === defaultLanguage ? Validators.required : []],
      ])
    )
  );
}

/** Trimmed, without empty languages. */
export function cleanLocalizedText(value: LocalizedText): LocalizedText {
  return Object.fromEntries(
    Object.entries(value ?? {})
      .map(([language, text]) => [language, (text ?? '').trim()])
      .filter(([, text]) => text)
  );
}
