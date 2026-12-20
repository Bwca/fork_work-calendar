import { DictionaryModel, LocalizedText } from './dictionary.model';

export class SkillsModel extends DictionaryModel {
  hint: string;
  hints?: LocalizedText;
  logoName: string;
}
