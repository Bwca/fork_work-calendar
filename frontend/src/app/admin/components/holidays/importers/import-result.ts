import { HolidayDay } from '../../../../shared/models/holiday-calendar.model';

/** Days read from a source, grouped by year, ready for PUT /holiday-calendars/:id/years/:year. */
export interface ImportResult {
  years: Map<number, HolidayDay[]>;
  /** Where the days came from, stored on the calendar */
  source?: { provider: string; region?: string };
  /** Entries that could not be used (e.g. recurring events) */
  skipped: number;
}

export function groupByYear(days: HolidayDay[]): Map<number, HolidayDay[]> {
  const years = new Map<number, HolidayDay[]>();
  for (const day of days) {
    const year = Number(day.date.slice(0, 4));
    years.set(year, [...(years.get(year) ?? []), day]);
  }
  return years;
}
