import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import moment from 'moment';
import { concat, forkJoin, last, Observable } from 'rxjs';

import { DictionaryApiService } from '../../../core/services/dictionary-api.service';
import { HolidayCalendarsApiService } from '../../../core/services/holiday-calendars-api.service';
import { currentLanguage } from '../../../core/i18n/language';
import { DictionaryModel } from '../../../shared/models/dictionary.model';
import { HolidayCalendar } from '../../../shared/models/holiday-calendar.model';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { yearSummary, YearSummary } from '../../../shared/utils/holiday-calendar.utils';
import { AddPopupComponent } from '../popups/add-popup/add-popup.component';
import { DayDialogComponent, DayDialogData, DayDialogResult } from './day-dialog/day-dialog.component';
import { CanadaRegion, fetchCanadaHolidays, fetchCanadaRegions, FEDERAL } from './importers/canada-holidays';
import { parseIcs } from './importers/ics';
import { ImportResult } from './importers/import-result';
import { parseRussianProductionCalendar } from './importers/russian-production-calendar';

type ImportSource = 'canada' | 'ics' | 'ruCsv';

/** Hours of a full working day at 40 h/week; a shortened day is one hour shorter. */
const HOURS_PER_DAY = 8;

/** Admin page: holiday calendars, the offices that follow them, their days, and imports. */
@Component({
  selector: 'app-holidays',
  templateUrl: './holidays.component.html',
  styleUrls: ['./holidays.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HolidaysComponent implements OnInit {
  private readonly api = inject(HolidayCalendarsApiService);
  private readonly dictionaryApi = inject(DictionaryApiService);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly translate = inject(TranslateService);
  private readonly cdr = inject(ChangeDetectorRef);

  public calendars: HolidayCalendar[] = [];
  public selected: HolidayCalendar | null = null;
  public offices: DictionaryModel[] = [];
  public year = moment().year();
  public readonly months = Array.from({ length: 12 }, (_, i) => i + 1);
  /** ISO weekdays with their names in the UI language, Monday first */
  public readonly weekdays = [1, 2, 3, 4, 5, 6, 7].map((iso) => ({ iso, name: moment.weekdays(iso % 7) }));
  public summary: YearSummary | null = null;
  public hours = 0;
  public isLoading = true;
  public busy = false;

  public importSource: ImportSource = 'canada';
  public regions: CanadaRegion[] | null = null;
  public region = FEDERAL;
  public readonly federal = FEDERAL;
  public readonly uiLanguage = currentLanguage();

  ngOnInit(): void {
    forkJoin([this.api.getAll(), this.dictionaryApi.getAll('projectOffice')]).subscribe({
      next: ([calendars, offices]) => {
        this.offices = offices;
        this.setCalendars(calendars, calendars.find((c) => c.isDefault)?._id);
      },
      complete: () => (this.isLoading = false),
      error: () => (this.isLoading = false),
    });
    this.loadRegions();
  }

  public calendarName(calendar: HolidayCalendar): string {
    return calendar.name || this.translate.instant('admin.holidays.unnamed');
  }

  /** The calendar an office follows now (for the office list), if not the selected one. */
  public officeCalendarName(office: DictionaryModel): string {
    const calendar = this.calendars.find((c) => c.offices.includes(office._id));
    return calendar && calendar !== this.selected ? this.calendarName(calendar) : '';
  }

  public select(id: string): void {
    this.selected = this.calendars.find((c) => c._id === id) ?? null;
    this.updateSummary();
  }

  public changeYear(step: number): void {
    this.year += step;
    this.updateSummary();
  }

  public addCalendar(): void {
    this.namesDialog().subscribe((names) => names && this.run(this.api.create({ names }), true));
  }

  public renameCalendar(): void {
    this.namesDialog(this.selected).subscribe(
      (names) => names && this.run(this.api.update(this.selected._id, { names }))
    );
  }

  public makeDefault(): void {
    this.run(this.api.update(this.selected._id, { isDefault: true }), false, true);
  }

  public deleteCalendar(): void {
    const question = this.translate.instant('admin.holidays.deleteConfirm', { name: this.calendarName(this.selected) });
    this.confirm.openDialog(question, 400).subscribe((yes) => {
      if (!yes) {
        return;
      }
      this.busy = true;
      this.api.delete(this.selected._id).subscribe({
        next: () => this.reload(),
        error: (error) => this.fail(error),
      });
    });
  }

  public setOffices(officeIds: string[]): void {
    // Offices taken from another calendar change there too, so reload them all.
    this.run(this.api.setOffices(this.selected._id, officeIds), false, true);
  }

  public toggleWeekend(iso: number, checked: boolean): void {
    const weekendDays = checked
      ? [...this.selected.weekendDays, iso].sort()
      : this.selected.weekendDays.filter((day) => day !== iso);
    this.run(this.api.update(this.selected._id, { weekendDays }));
  }

  public editDay(date: string): void {
    const data: DayDialogData = {
      date,
      day: this.selected.days.find((d) => d.date === date),
      weekend: this.selected.weekendDays.includes(moment(date).isoWeekday()),
    };
    this.dialog
      .open<DayDialogComponent, DayDialogData, DayDialogResult>(DayDialogComponent, { width: '420px', data })
      .afterClosed()
      .subscribe((result) => {
        if (result === undefined) {
          return;
        }
        if (result === null) {
          if (data.day) {
            this.run(this.api.clearDay(this.selected._id, date));
          }
          return;
        }
        this.run(this.api.setDay(this.selected._id, result));
      });
  }

  public loadRegions(): void {
    fetchCanadaRegions()
      .then((regions) => (this.regions = regions))
      .catch(() => (this.regions = null))
      .finally(() => this.cdr.markForCheck());
  }

  public regionName(region: CanadaRegion): string {
    return region.names[this.uiLanguage] ?? Object.values(region.names)[0] ?? region.id;
  }

  public async importCanada(): Promise<void> {
    this.busy = true;
    try {
      this.apply(await fetchCanadaHolidays(this.region, this.year));
    } catch (error) {
      this.fail(error);
    }
  }

  public async importFile(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      this.apply(
        this.importSource === 'ics'
          ? parseIcs(text, this.uiLanguage)
          : parseRussianProductionCalendar(text, this.selected.weekendDays)
      );
    } catch (error) {
      this.fail(error);
    }
  }

  /** Asks, then replaces each imported year's days. */
  private apply(result: ImportResult): void {
    this.busy = false;
    const years = [...result.years.keys()].sort();
    if (!years.length) {
      this.notify('admin.holidays.importEmpty');
      return;
    }
    const count = [...result.years.values()].reduce((sum, days) => sum + days.length, 0);
    const question = this.translate.instant('admin.holidays.importConfirm', {
      years: years.join(', '),
      name: this.calendarName(this.selected),
      count,
    });
    this.confirm.openDialog(question, 420).subscribe((yes) => {
      if (!yes) {
        return;
      }
      const id = this.selected._id;
      const saves = years.map((year) => this.api.replaceYear(id, year, result.years.get(year), result.source));
      this.run(concat(...saves).pipe(last()));
      if (years.length === 1) {
        this.year = years[0];
      }
      if (result.skipped) {
        this.notify('admin.holidays.importSkipped', { count: result.skipped });
      }
    });
  }

  private namesDialog(value?: HolidayCalendar): Observable<HolidayCalendar['names'] | undefined> {
    return new Observable((subscriber) => {
      this.dialog
        .open(AddPopupComponent, { width: '400px', data: { value, localized: true } })
        .afterClosed()
        .subscribe((result) => {
          subscriber.next(result?.names);
          subscriber.complete();
        });
    });
  }

  /** Saves; then shows the changed calendar, or reloads all when others may have changed too. */
  private run(request: Observable<HolidayCalendar>, selectResult = false, reloadAll = false): void {
    this.busy = true;
    request.subscribe({
      next: (calendar) => {
        if (reloadAll || selectResult) {
          this.reload(calendar._id);
        } else {
          this.setCalendars(
            this.calendars.map((c) => (c._id === calendar._id ? calendar : c)),
            calendar._id
          );
          this.busy = false;
        }
      },
      error: (error) => this.fail(error),
    });
  }

  private reload(selectId = this.selected?._id): void {
    this.api.getAll().subscribe({
      next: (calendars) => {
        this.setCalendars(calendars, selectId);
        this.busy = false;
      },
      error: (error) => this.fail(error),
    });
  }

  private setCalendars(calendars: HolidayCalendar[], selectId?: string): void {
    this.calendars = calendars;
    this.selected = calendars.find((c) => c._id === selectId) ?? calendars.find((c) => c.isDefault) ?? null;
    this.updateSummary();
  }

  private updateSummary(): void {
    this.summary = this.selected ? yearSummary(this.selected, this.year) : null;
    this.hours = this.summary ? this.summary.workingDays * HOURS_PER_DAY - this.summary.shortDays : 0;
  }

  private fail(error: unknown): void {
    this.busy = false;
    const message =
      (error as { error?: { message?: string }; message?: string })?.error?.message ?? (error as Error)?.message;
    this.notify('admin.holidays.failed', { error: message ?? '' });
    this.cdr.markForCheck();
  }

  private notify(key: string, params?: object): void {
    this.snackBar.open(this.translate.instant(key, params), undefined, { duration: 5000 });
  }
}
