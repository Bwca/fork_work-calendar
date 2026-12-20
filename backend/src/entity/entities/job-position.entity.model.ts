import { Document } from 'mongoose';

import { LocalizedText } from '../../i18n/localized-text';

export interface JobPositionEntity extends Document {
  name: LocalizedText;
}
