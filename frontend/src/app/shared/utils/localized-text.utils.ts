import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';

import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '../../core/i18n/language';
import { LocalizedText } from '../models/dictionary.model';

/** A form group with one control per language; the default language is required when `required` is set. */
export function localizedTextGroup(
  fb: UntypedFormBuilder,
  value: LocalizedText = {},
  required = true
): UntypedFormGroup {
  return fb.group(
    Object.fromEntries(
      SUPPORTED_LANGUAGES.map((language) => [
        language,
        [value[language] ?? '', required && language === DEFAULT_LANGUAGE ? Validators.required : []],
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
