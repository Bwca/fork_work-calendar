import { Language } from '../../core/i18n/language';

/** Text per language, e.g. { ru: 'Разработчик', en: 'Developer' }. */
export type LocalizedText = Partial<Record<Language, string>>;

export class DictionaryModel {
  _id?: string;
  /** In the UI language (the API localizes it from Accept-Language). */
  name: string;
  /** Every language, for editing; projects have none. */
  names?: LocalizedText;
}
