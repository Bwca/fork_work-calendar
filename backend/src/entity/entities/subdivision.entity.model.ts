import { Document } from 'mongoose';

import { LocalizedText } from '../../i18n/localized-text';

export interface SubdivisionEntity extends Document {
  name: LocalizedText;
}
