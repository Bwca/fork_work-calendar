import { Document, Types } from 'mongoose';

import { LocalizedText } from '../../i18n/localized-text';

export interface ProjectOfficeEntity extends Document {
  name: LocalizedText;
  holidayCalendar?: Types.ObjectId | null;
}
