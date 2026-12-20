import moment from 'moment';

import { HolidayDay } from '../../../../shared/models/holiday-calendar.model';
import { groupByYear, ImportResult } from './import-result';

/** Unescapes an iCalendar TEXT value. */
function unescapeText(value: string): string {
  return value
    .replace(/\\[nN]/g, ' ')
    .replace(/\\([,;\\])/g, '$1')
    .trim();
}

/** YYYYMMDD of a DATE or DATE-TIME value. */
function datePart(value: string): moment.Moment | null {
  const date = moment(value.slice(0, 8), 'YYYYMMDD', true);
  return date.isValid() ? date : null;
}

/**
 * Reads days off from an iCalendar file (RFC 5545), as government and calendar apps export holidays:
 * every event's days become days off named after its SUMMARY (stored as text in `language`).
 * Recurring events (RRULE) are counted in `skipped`: files listing each year's dates work best.
 */
export function parseIcs(text: string, language: string): ImportResult {
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const days = new Map<string, HolidayDay>();
  let skipped = 0;
  let event: Record<string, { params: string; value: string }> | null = null;

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      event = {};
      continue;
    }
    if (line === 'END:VEVENT' && event) {
      const start = event['DTSTART'] && datePart(event['DTSTART'].value);
      if (!start || event['RRULE']) {
        skipped++;
      } else {
        const isAllDay = /VALUE=DATE(?!-)/.test(event['DTSTART'].params) || event['DTSTART'].value.length === 8;
        const end = isAllDay && event['DTEND'] ? datePart(event['DTEND'].value) : null;
        const last = end && end.isAfter(start) ? end.clone().subtract(1, 'day') : start;
        const name = event['SUMMARY'] ? unescapeText(event['SUMMARY'].value) : '';
        for (const date = start.clone(); !date.isAfter(last); date.add(1, 'day')) {
          const key = date.format('YYYY-MM-DD');
          days.set(key, { date: key, type: 'HOLIDAY', ...(name && { names: { [language]: name } }) });
        }
      }
      event = null;
      continue;
    }
    if (event) {
      const match = /^([A-Za-z-]+)((?:;[^:]*)?):(.*)$/.exec(line);
      if (match) {
        event[match[1].toUpperCase()] = { params: match[2], value: match[3] };
      }
    }
  }
  return { years: groupByYear([...days.values()]), skipped };
}
