import { parseIcs } from './ics';
import { parseRussianProductionCalendar } from './russian-production-calendar';

describe('holiday importers', () => {
  it('reads all-day ICS events, unfolding lines and ending before DTEND', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'BEGIN:VEVENT',
      'DTSTART;VALUE=DATE:20261225',
      'DTEND;VALUE=DATE:20261226',
      'SUMMARY:Christmas\\, ',
      ' Day',
      'END:VEVENT',
      'BEGIN:VEVENT',
      'DTSTART;VALUE=DATE:20261231',
      'DTEND;VALUE=DATE:20270102',
      'SUMMARY:Break',
      'END:VEVENT',
      'BEGIN:VEVENT',
      'DTSTART;VALUE=DATE:20260101',
      'RRULE:FREQ=YEARLY',
      'SUMMARY:Every year',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const result = parseIcs(ics, 'en');
    expect(result.skipped).toBe(1);
    expect(result.years.get(2026)).toEqual([
      { date: '2026-12-25', type: 'HOLIDAY', names: { en: 'Christmas, Day' } },
      { date: '2026-12-31', type: 'HOLIDAY', names: { en: 'Break' } },
    ]);
    expect(result.years.get(2027)).toEqual([{ date: '2027-01-01', type: 'HOLIDAY', names: { en: 'Break' } }]);
  });

  it('reads the production calendar CSV', () => {
    const header = ['Год/Месяц', 'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь'];
    const csv = `${header.join(',')}\n2026,"","","","","1,2,3,8*,10,11+",""`;
    const days = parseRussianProductionCalendar(csv, [6, 7]).years.get(2026);
    // A month lists every day off: Fri 1 and Mon 11 ("+": moved) are holidays, Fri 8 is shortened, and the
    // weekend days it leaves out (Sat 9 and, in this short sample, the rest of the month) are working days.
    expect(days.filter((d) => d.type === 'HOLIDAY').map((d) => d.date)).toEqual(['2026-05-01', '2026-05-11']);
    expect(days.filter((d) => d.type === 'SHORT').map((d) => d.date)).toEqual(['2026-05-08']);
    expect(days.filter((d) => d.type === 'WORKING').map((d) => d.date)).toEqual([
      '2026-05-09',
      '2026-05-16',
      '2026-05-17',
      '2026-05-23',
      '2026-05-24',
      '2026-05-30',
      '2026-05-31',
    ]);
  });
});
