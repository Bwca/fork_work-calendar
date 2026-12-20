import { Component, Input, OnChanges, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';

import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

import { ContextStoreService } from '../../../core/store/context-store.service';
import { HolidayCalendar } from '../../../shared/models/holiday-calendar.model';
import { TaskModel } from '../../../shared/models/tasks.model';
import { DateConvertService } from '../../../shared/services/date-convert.service';
import { DayTypeGetterService } from '../../../shared/services/day-type-getter.service';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CalendarComponent implements OnChanges {
  @Input() tasks: TaskModel[];
  /** The holiday calendar of the person shown */
  @Input() holidays: HolidayCalendar | null;

  public selectedDate: NgbDateStruct;

  constructor(
    private contextStoreService: ContextStoreService,
    private dateConvertService: DateConvertService,
    private dayTypeGetterService: DayTypeGetterService
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.tasks?.currentValue || changes?.holidays?.currentValue) {
      this.onDateSelect(this.dateConvertService.convertMomentToNgbDate(this.contextStoreService.getCurrentDate()));
    }
  }

  public onDateSelect(date: NgbDateStruct): void {
    this.selectedDate = date;
    const dt = this.dateConvertService.convertNgbDateToMoment(date);
    this.contextStoreService.setCurrentDate(dt);
    this.contextStoreService.setDayType(this.dayTypeGetterService.getDayType(dt, this.tasks));

    const existedTask = this.tasks.find((i) => dt.isSame(i.dateStart, 'day'));
    this.contextStoreService.setComment(existedTask?.comment);
  }
}
