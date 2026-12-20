/** Text per language code, e.g. { en: 'Developer', fr: 'Développeur' }; the deployment decides the codes. */
export type LocalizedText = Record<string, string>;

export class DictionaryModel {
  _id?: string;
  /** In the UI language (the API localizes it from Accept-Language). */
  name: string;
  /** Every language, for editing; projects have none. */
  names?: LocalizedText;
  /** Offices only: the holiday calendar their people follow (none: the default calendar). */
  holidayCalendar?: string;
}
