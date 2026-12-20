import {
  ChangeDetectionStrategy,
  Component,
  HostBinding,
  inject,
  Input,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import moment from 'moment';
import { ContextStoreService } from '../../../../core/store/context-store.service';
import { HolidayCalendar } from '../../../../shared/models/holiday-calendar.model';
import { PresenceModel } from '../../../../shared/models/presence.page.model';

@Component({
  selector: 'app-team-presence-table',
  templateUrl: './team-presence-table.component.html',
  styleUrls: ['./team-presence-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class TeamPresenceTableComponent implements OnChanges {
  @Input()
  monthData: PresenceModel[];

  @Input()
  monthDays: moment.Moment[];

  @Input()
  date: moment.Moment;

  /** All holiday calendars: each row uses its person's; the header the viewer's. */
  @Input()
  holidays: HolidayCalendar[];

  private readonly contextStore = inject(ContextStoreService);
  public readonly viewer = this.contextStore.getCurrentUser();

  @Input()
  @HostBinding('class.blur')
  loadInProgress: boolean;

  yearAndMonth: string;
  daysInMonth: number;
  daysHeader: string[];

  ngOnChanges(simpleChanges: SimpleChanges) {
    if (simpleChanges.monthData && !simpleChanges.monthDays) {
      this.daysInMonth = this.monthDays.length;
      this.daysHeader = this.monthDays.map((d) => d.format());
      this.yearAndMonth = this.date.format('YYYY-MM-');
    }
  }
}
