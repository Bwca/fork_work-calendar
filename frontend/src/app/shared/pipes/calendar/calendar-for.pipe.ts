import { Pipe, PipeTransform } from '@angular/core';

import { HolidayCalendar } from '../../models/holiday-calendar.model';
import { calendarFor } from '../../utils/holiday-calendar.utils';

/** The holiday calendar a person follows (their office's, otherwise the default). */
@Pipe({ name: 'calendarFor', standalone: false })
export class CalendarForPipe implements PipeTransform {
  transform(person: Parameters<typeof calendarFor>[0], calendars: HolidayCalendar[] | null): HolidayCalendar | null {
    return calendarFor(person, calendars);
  }
}
