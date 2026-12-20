import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, OnChanges, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import moment from 'moment';

import { HolidayCalendar } from '../../../../shared/models/holiday-calendar.model';
import { dayKind, DayKind, specialDay } from '../../../../shared/utils/holiday-calendar.utils';

interface BlockDay {
  date: string;
  day: number;
  kind: DayKind;
  /** A working day on a weekly day off */
  moved: boolean;
  title: string;
}

/** One month of a holiday calendar; clicking a day asks to edit it. */
@Component({
  selector: 'app-calendar-block',
  templateUrl: './calendar-block.component.html',
  styleUrls: ['./calendar-block.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class CalendarBlockComponent implements OnChanges {
  private readonly translate = inject(TranslateService);

  @Input() calendar: HolidayCalendar;
  @Input() year: number;
  /** 1-12 */
  @Input() month: number;
  @Output() dayClick = new EventEmitter<string>();

  public monthName: string;
  /** Grid column of the 1st (Monday first) */
  public firstColumn: number;
  public days: BlockDay[] = [];
  /** Two-letter weekday names in the current locale, Monday first like the grid (whatever the locale's first day). */
  public readonly weekdays = [1, 2, 3, 4, 5, 6, 0].map((day) => moment.weekdaysMin(day));

  ngOnChanges(): void {
    const first = moment({ year: this.year, month: this.month - 1, day: 1 });
    this.monthName = first.format('MMMM');
    this.firstColumn = first.isoWeekday();
    this.days = [];
    for (const date = first.clone(); date.month() === this.month - 1; date.add(1, 'day')) {
      const key = date.format('YYYY-MM-DD');
      const kind = dayKind(this.calendar, date);
      const special = specialDay(this.calendar, key);
      const label = this.translate.instant(
        kind === 'HOLIDAY'
          ? 'admin.holidays.weekend'
          : kind === 'PRE_HOLIDAY'
            ? 'admin.holidays.preHoliday'
            : 'admin.holidays.workday'
      );
      this.days.push({
        date: key,
        day: date.date(),
        kind,
        moved: special?.type === 'WORKING',
        title: special?.name ? `${special.name} (${label})` : label,
      });
    }
  }
}
