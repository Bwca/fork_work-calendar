import { Document } from 'mongoose';

import { LocalizedText } from '../../i18n/localized-text';

export class SkillsEntity extends Document {
  logoName: string;
  name: LocalizedText;
  hint: LocalizedText;
}
