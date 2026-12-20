import { Component, Input, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import moment from 'moment';

interface DateCalendar {
  year: string;
  month: number;
}

@Component({
  selector: 'app-calendar-block',
  templateUrl: './calendar-block.component.html',
  styleUrls: ['./calendar-block.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CalendarBlockComponent implements OnInit {
  private readonly translate = inject(TranslateService);

  @Input()
  days: string;

  @Input()
  date?: DateCalendar;

  public daysInMonth: number[];
  /** Two-letter weekday names in the current locale, Monday first like the grid (whatever the locale's first day). */
  public readonly weekdays = [1, 2, 3, 4, 5, 6, 0].map((day) => moment.weekdaysMin(day));

  constructor() {}

  ngOnInit() {
    this.daysInMonth = this.getDaysInMonth(this.date);
  }

  public getDayNumber(): string {
    if (!this.date) {
      return '1';
    }
    const date = new Date(`${this.date.year}-${this.date.month}-01`);
    const dayNumber = date.getDay();
    return dayNumber === 0 ? '7' : `${dayNumber}`;
  }

  public getMonthName(month: number) {
    return moment()
      .month(month - 1)
      .format('MMMM');
  }

  public getDateOfMonth(year: string, month: number): string {
    return `${year}-${month}-01`;
  }

  public getDaysInMonth(date: DateCalendar): number[] {
    const days = new Date(Number(date.year), date.month, 0).getDate();
    return new Array(days - 1).fill(0).map((x, i) => i + 2);
  }

  public isHoliday(day: number): boolean {
    return this.prepareDaysArr(this.days).includes(`${day}`);
  }

  public isPreHoliday(day: number): boolean {
    return this.prepareDaysArr(this.days).includes(`${day}*`);
  }

  public prepareDaysArr(data: string) {
    return data.split(',');
  }

  public getTitle(day: number): string {
    if (this.isHoliday(day)) {
      return this.translate.instant('admin.holidays.weekend');
    }
    if (this.isPreHoliday(day)) {
      return this.translate.instant('admin.holidays.preHoliday');
    }
    return this.translate.instant('admin.holidays.workday');
  }
}
