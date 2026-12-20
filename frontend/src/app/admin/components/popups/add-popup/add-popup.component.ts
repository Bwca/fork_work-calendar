import { ChangeDetectionStrategy, Component, Inject, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { currentLanguage, languageSettings } from '../../../../core/i18n/language';
import { DictionaryModel } from '../../../../shared/models/dictionary.model';
import { cleanLocalizedText, localizedTextGroup } from '../../../../shared/utils/localized-text.utils';

/** Adds or edits a dictionary item: a name per language, or a single name when `localized` is false (projects). */
@Component({
  selector: 'app-add-popup',
  templateUrl: './add-popup.component.html',
  styleUrls: ['./add-popup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddPopupComponent implements OnInit {
  public readonly languages = languageSettings().languages;
  public readonly defaultLanguage = languageSettings().defaultLanguage;
  public readonly uiLanguage = currentLanguage();
  public names: UntypedFormGroup;
  public name = new UntypedFormControl('', Validators.required);

  constructor(
    private fb: UntypedFormBuilder,
    public dialogRef: MatDialogRef<AddPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { value?: DictionaryModel; localized: boolean }
  ) {}

  ngOnInit() {
    this.names = localizedTextGroup(this.fb, this.data.value?.names ?? {});
    this.name.setValue(this.data.value?.name ?? '');
  }

  public get valid(): boolean {
    return this.data.localized ? this.names.valid : this.name.valid;
  }

  public onNoClick(): void {
    this.dialogRef.close();
  }

  public onEnter(): void {
    if (!this.valid) {
      return;
    }
    const changes = this.data.localized
      ? { names: cleanLocalizedText(this.names.value) }
      : { name: this.name.value.trim() };
    this.dialogRef.close({ ...(this.data.value ?? {}), ...changes });
  }
}
