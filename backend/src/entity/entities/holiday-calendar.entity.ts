import { Document } from 'mongoose';

import { LocalizedText } from '../../i18n/localized-text';

export const HOLIDAY_DAY_TYPES = ['HOLIDAY', 'SHORT', 'WORKING'] as const;
export type HolidayDayType = (typeof HOLIDAY_DAY_TYPES)[number];

export interface HolidayDay {
  date: string;
  type: HolidayDayType;
  name?: LocalizedText;
}

export interface HolidayCalendarEntity extends Document {
  id: string;
  name: LocalizedText;
  isDefault: boolean;
  weekendDays: number[];
  source?: { provider?: string; region?: string };
  days: HolidayDay[];
}
