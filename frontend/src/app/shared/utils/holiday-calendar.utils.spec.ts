import moment from 'moment';

import { HolidayCalendar } from '../models/holiday-calendar.model';
import { calendarFor, dayKind, yearSummary } from './holiday-calendar.utils';

const calendar = (overrides: Partial<HolidayCalendar> = {}): HolidayCalendar => ({
  _id: 'c',
  name: '',
  names: {},
  isDefault: false,
  weekendDays: [6, 7],
  offices: [],
  days: [],
  ...overrides,
});

describe('holiday calendar utils', () => {
  it('uses the weekly days off when a date has no entry', () => {
    const c = calendar();
    expect(dayKind(c, moment('2026-12-21'))).toBe('WORK'); // Monday
    expect(dayKind(c, moment('2026-12-26'))).toBe('HOLIDAY'); // Saturday
    expect(dayKind(calendar({ weekendDays: [5, 6] }), moment('2026-12-25'))).toBe('HOLIDAY'); // Friday
  });

  it('lets entries override the week', () => {
    const c = calendar({
      days: [
        { date: '2026-12-25', type: 'HOLIDAY' },
        { date: '2026-12-24', type: 'SHORT' },
        { date: '2026-12-27', type: 'WORKING' },
      ],
    });
    expect(dayKind(c, moment('2026-12-25'))).toBe('HOLIDAY');
    expect(dayKind(c, moment('2026-12-24'))).toBe('PRE_HOLIDAY');
    expect(dayKind(c, moment('2026-12-27'))).toBe('WORK');
    expect(dayKind(null, moment('2026-12-27'))).toBe('WORK');
  });

  it('picks the office calendar, then the default', () => {
    const quebec = calendar({ _id: 'qc', isDefault: true });
    const ontario = calendar({ _id: 'on' });
    expect(calendarFor({ projectOffice: { holidayCalendar: 'on' } }, [quebec, ontario])).toBe(ontario);
    expect(calendarFor({ projectOffice: { holidayCalendar: 'gone' } }, [quebec, ontario])).toBe(quebec);
    expect(calendarFor({ projectOffice: null }, [ontario, quebec])).toBe(quebec);
    expect(calendarFor({}, [])).toBeNull();
  });

  it('counts a year', () => {
    const plain = yearSummary(calendar(), 2026);
    expect(plain).toEqual({ workingDays: 261, daysOff: 104, shortDays: 0 });
    const c = calendar({
      days: [
        { date: '2026-01-01', type: 'HOLIDAY' },
        { date: '2026-12-31', type: 'SHORT' },
        { date: '2026-01-03', type: 'WORKING' },
      ],
    });
    expect(yearSummary(c, 2026)).toEqual({ workingDays: 261, daysOff: 104, shortDays: 1 });
  });
});
