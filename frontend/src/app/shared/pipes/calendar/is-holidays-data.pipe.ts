import { Pipe, PipeTransform } from '@angular/core';
import moment from 'moment';

import { HolidayCalendar } from '../../models/holiday-calendar.model';
import { dayKind } from '../../utils/holiday-calendar.utils';

/** The day_* CSS class of a date (YYYY-MM-DD or a moment) in a holiday calendar. */
@Pipe({ name: 'isHolidayData', standalone: false })
export class IsHolidayDataPipe implements PipeTransform {
  transform(date: string | moment.Moment, calendar: HolidayCalendar | null): string {
    return date ? `day_${dayKind(calendar, moment(date))}` : 'day_WORK';
  }
}
