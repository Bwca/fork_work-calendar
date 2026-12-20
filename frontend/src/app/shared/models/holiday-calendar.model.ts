import { LocalizedText } from './dictionary.model';

/** HOLIDAY: day off; SHORT: shortened working day; WORKING: working day on a weekend. */
export type HolidayDayType = 'HOLIDAY' | 'SHORT' | 'WORKING';

export interface HolidayDay {
  /** YYYY-MM-DD */
  date: string;
  type: HolidayDayType;
  /** In the UI language */
  name?: string;
  names?: LocalizedText;
}

export interface HolidayCalendar {
  _id: string;
  /** In the UI language; empty for an unnamed default calendar */
  name: string;
  names: LocalizedText;
  isDefault: boolean;
  /** ISO weekdays off every week (1 = Monday ... 7 = Sunday) */
  weekendDays: number[];
  source?: { provider?: string; region?: string };
  /** Ids of the offices that follow this calendar */
  offices: string[];
  days: HolidayDay[];
}
