import { Pipe, PipeTransform } from '@angular/core';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import moment from 'moment';

import { HolidayCalendar } from '../../models/holiday-calendar.model';
import { dayKind } from '../../utils/holiday-calendar.utils';

/** The day_* CSS class of a datepicker date in a holiday calendar. */
@Pipe({ name: 'isHolidayDayForNgbModel', standalone: false })
export class IsHolidayDayForNgbModelPipe implements PipeTransform {
  transform(date: NgbDateStruct, calendar: HolidayCalendar | null): string {
    if (!date) {
      return 'day_WORK';
    }
    return `day_${dayKind(calendar, moment({ year: date.year, month: date.month - 1, day: date.day }))}`;
  }
}
