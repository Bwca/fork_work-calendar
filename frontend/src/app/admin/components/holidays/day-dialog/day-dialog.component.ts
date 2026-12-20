import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { currentLanguage, languageSettings } from '../../../../core/i18n/language';
import { HolidayDay, HolidayDayType } from '../../../../shared/models/holiday-calendar.model';
import { cleanLocalizedText, localizedTextGroup } from '../../../../shared/utils/localized-text.utils';

export interface DayDialogData {
  /** YYYY-MM-DD */
  date: string;
  day?: HolidayDay;
  /** Whether the date is a weekly day off in the calendar */
  weekend: boolean;
}

/** The dialog's answer: the new special day, or null for a normal day; undefined when cancelled. */
export type DayDialogResult = HolidayDay | null | undefined;

/** Sets what a date is in a holiday calendar: a normal day, a holiday, a shortened or a moved working day. */
@Component({
  selector: 'app-day-dialog',
  templateUrl: './day-dialog.component.html',
  styleUrls: ['./day-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DayDialogComponent {
  public readonly data = inject<DayDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject<MatDialogRef<DayDialogComponent, DayDialogResult>>(MatDialogRef);

  public readonly languages = languageSettings().languages;
  public readonly uiLanguage = currentLanguage();
  public readonly types: (HolidayDayType | 'NORMAL')[] = ['NORMAL', 'HOLIDAY', 'SHORT', 'WORKING'];
  public readonly type = new UntypedFormControl(this.data.day?.type ?? 'NORMAL');
  /** Names are optional: a moved working day or a shortened day usually has none. */
  public readonly names = localizedTextGroup(inject(UntypedFormBuilder), this.data.day?.names ?? {}, false);

  public save(): void {
    const type = this.type.value as HolidayDayType | 'NORMAL';
    if (type === 'NORMAL') {
      this.dialogRef.close(null);
      return;
    }
    this.dialogRef.close({ date: this.data.date, type, names: cleanLocalizedText(this.names.value) });
  }

  public cancel(): void {
    this.dialogRef.close(undefined);
  }
}
