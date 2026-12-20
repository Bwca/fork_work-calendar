import * as Papa from 'papaparse';

import { HolidayDay } from '../../../../shared/models/holiday-calendar.model';
import { ImportResult } from './import-result';

/**
 * Column headers of the Russian production calendar CSV published on data.gov.ru. They are a file
 * format, not UI text, so they stay in Russian whatever the UI language.
 */
const YEAR_COLUMN = 'Год/Месяц';
const MONTH_COLUMNS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Reads the production calendar: per year and month it lists every day off ("1,2,3,8*,9"; "*" marks a
 * shortened day, "+" a moved day off). Only days that differ from the calendar's weekend are kept.
 */
export function parseRussianProductionCalendar(csv: string, weekendDays: number[]): ImportResult {
  const rows = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true }).data;
  const years = new Map<number, HolidayDay[]>();
  let skipped = 0;

  for (const row of rows) {
    const year = Number(row[YEAR_COLUMN]);
    if (!Number.isInteger(year)) {
      skipped++;
      continue;
    }
    const days: HolidayDay[] = [];
    MONTH_COLUMNS.forEach((column, month) => {
      const listed = String(row[column] ?? '')
        .replace(/\+/g, '')
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean);
      if (!listed.length) {
        return; // no data for the month: keep the normal week
      }
      const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
      for (let day = 1; day <= daysInMonth; day++) {
        const date = `${year}-${pad(month + 1)}-${pad(day)}`;
        const isWeekend = weekendDays.includes(new Date(Date.UTC(year, month, day)).getUTCDay() || 7);
        if (listed.includes(`${day}*`)) {
          days.push({ date, type: 'SHORT' });
        } else if (listed.includes(String(day)) && !isWeekend) {
          days.push({ date, type: 'HOLIDAY' });
        } else if (!listed.includes(String(day)) && isWeekend) {
          days.push({ date, type: 'WORKING' });
        }
      }
    });
    years.set(year, days);
  }
  return { years, source: { provider: 'ru-production-calendar' }, skipped };
}
