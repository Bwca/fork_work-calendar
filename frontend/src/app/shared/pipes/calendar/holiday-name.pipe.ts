import { Pipe, PipeTransform } from '@angular/core';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import moment from 'moment';

import { HolidayCalendar } from '../../models/holiday-calendar.model';
import { specialDay } from '../../utils/holiday-calendar.utils';

/** The name of a date's holiday in a calendar (e.g. for a tooltip), or an empty string. */
@Pipe({ name: 'holidayName', standalone: false })
export class HolidayNamePipe implements PipeTransform {
  transform(date: NgbDateStruct | string | moment.Moment, calendar: HolidayCalendar | null): string {
    if (!date || !calendar) {
      return '';
    }
    const value =
      typeof date === 'object' && 'day' in date && !moment.isMoment(date)
        ? moment({ year: date.year, month: date.month - 1, day: date.day })
        : moment(date as string | moment.Moment);
    return specialDay(calendar, value.format('YYYY-MM-DD'))?.name ?? '';
  }
}
