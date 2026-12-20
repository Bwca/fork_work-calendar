import { ChangeDetectionStrategy, Component, Inject, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { SkillsApiService } from 'src/app/core/services/skills-api.service';
import { SkillsModel } from 'src/app/shared/models/skills.model';
import { environment } from 'src/environments/environment';

import { currentLanguage, languageSettings } from '../../../../core/i18n/language';
import { InputFile } from '../../../../shared/models/input-file.model';
import { cleanLocalizedText, localizedTextGroup } from '../../../../shared/utils/localized-text.utils';

@Component({
  selector: 'app-add-skill-popup',
  templateUrl: './add-skill-popup.component.html',
  styleUrls: ['./add-skill-popup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddSkillPopupComponent implements OnInit {
  public readonly languages = languageSettings().languages;
  public readonly defaultLanguage = languageSettings().defaultLanguage;
  public readonly uiLanguage = currentLanguage();
  public file: InputFile;
  public baseUrl = environment.baseUrl;
  public logoName: string;
  public addSkillFormGroup: UntypedFormGroup;

  constructor(
    private skillsApi: SkillsApiService,
    private formBuilder: UntypedFormBuilder,
    public dialogRef: MatDialogRef<AddSkillPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { value: SkillsModel }
  ) {}

  public ngOnInit() {
    const existing = this.data.value;
    this.logoName = existing?.logoName;
    this.addSkillFormGroup = this.formBuilder.group({
      names: localizedTextGroup(this.formBuilder, existing?.names ?? {}),
      hints: localizedTextGroup(this.formBuilder, existing?.hints ?? {}),
      logoName: [existing?.logoName ?? '', Validators.required],
    });
  }

  public addLogo(file: InputFile) {
    if (!file) {
      return;
    }

    this.skillsApi.uploadLogo(file).subscribe(() => {
      this.file = file;
      this.logoName = file.file.name;
      this.addSkillFormGroup.controls['logoName'].setValue(this.logoName);
    });
  }

  public onNoClick(): void {
    this.dialogRef.close();
  }

  public onEnter(): void {
    const { names, hints } = this.addSkillFormGroup.value;
    this.dialogRef.close({
      _id: this.data.value?._id ?? null,
      names: cleanLocalizedText(names),
      hints: cleanLocalizedText(hints),
      logoName: this.logoName,
    });
  }

  public deleteLogo() {
    this.logoName = null;
    this.file = null;
    this.addSkillFormGroup.controls['logoName'].setValue(null);
  }
}
