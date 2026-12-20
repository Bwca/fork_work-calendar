import moment from 'moment';

import { HolidayCalendar, HolidayDay } from '../models/holiday-calendar.model';

/** How a date looks in the calendars; the values match the day_* CSS classes. */
export type DayKind = 'WORK' | 'HOLIDAY' | 'PRE_HOLIDAY';

/** Someone's office, as far as calendars care. */
interface WithOffice {
  projectOffice?: { holidayCalendar?: string } | null;
}

/** The calendar a person follows: their office's, otherwise the default one. */
export function calendarFor(
  person: WithOffice | null | undefined,
  calendars: HolidayCalendar[] | null | undefined
): HolidayCalendar | null {
  if (!calendars?.length) {
    return null;
  }
  const officeCalendar = person?.projectOffice?.holidayCalendar;
  return (
    calendars.find((calendar) => calendar._id === officeCalendar) ??
    calendars.find((calendar) => calendar.isDefault) ??
    calendars[0]
  );
}

const indexes = new WeakMap<HolidayCalendar, Map<string, HolidayDay>>();

/** The calendar's special day on a date, if any (indexed once per calendar object). */
export function specialDay(calendar: HolidayCalendar | null | undefined, date: string): HolidayDay | undefined {
  if (!calendar) {
    return undefined;
  }
  let index = indexes.get(calendar);
  if (!index) {
    index = new Map(calendar.days.map((day) => [day.date, day]));
    indexes.set(calendar, index);
  }
  return index.get(date);
}

/** Whether a date is a working day, a day off or a shortened day in a calendar. */
export function dayKind(calendar: HolidayCalendar | null | undefined, date: moment.Moment): DayKind {
  if (!calendar) {
    return 'WORK';
  }
  const day = specialDay(calendar, date.format('YYYY-MM-DD'));
  switch (day?.type) {
    case 'HOLIDAY':
      return 'HOLIDAY';
    case 'SHORT':
      return 'PRE_HOLIDAY';
    case 'WORKING':
      return 'WORK';
    default:
      return calendar.weekendDays.includes(date.isoWeekday()) ? 'HOLIDAY' : 'WORK';
  }
}

export interface YearSummary {
  workingDays: number;
  daysOff: number;
  shortDays: number;
}

/** Working days, days off and shortened days of a year in a calendar. */
export function yearSummary(calendar: HolidayCalendar, year: number): YearSummary {
  const summary: YearSummary = { workingDays: 0, daysOff: 0, shortDays: 0 };
  const date = moment({ year, month: 0, day: 1 });
  while (date.year() === year) {
    const kind = dayKind(calendar, date);
    if (kind === 'HOLIDAY') {
      summary.daysOff++;
    } else {
      summary.workingDays++;
      if (kind === 'PRE_HOLIDAY') {
        summary.shortDays++;
      }
    }
    date.add(1, 'day');
  }
  return summary;
}
