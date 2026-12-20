import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormBuilder, FormControl, UntypedFormGroup, Validators } from '@angular/forms';
import {
  MatLegacyDialogRef as MatDialogRef,
  MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA,
} from '@angular/material/legacy-dialog';

import { DictionaryModel } from '../../../../shared/models/dictionary.model';
import { DateInterface } from '../../profile-projects/profile-projects.component';

@Component({
  selector: 'app-add-month-to-profile-project-popup',
  templateUrl: './add-month-to-profile-project-popup.component.html',
  styleUrls: ['./add-month-to-profile-project-popup.component.scss'],
})
export class AddDateToProjectProfilePopupComponent implements OnInit {
  public projectControl: UntypedFormGroup;

  constructor(
    private fb: UntypedFormBuilder,
    public dialogRef: MatDialogRef<AddDateToProjectProfilePopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { value: DateInterface[] }
  ) {}

  ngOnInit() {
    this.initForm();
    this.projectControlOnChangeSubscriber();
  }

  public onNoClick(): void {
    this.dialogRef.close();
  }

  public onEnter(): void {
    const projectControlValue = this.projectControl.value;
    const { month, year } = projectControlValue;
    this.dialogRef.close({ projectMonth: month, projectYear: year });
  }

  private initForm(): void {
    this.projectControl = this.fb.group({
      month: [null, [Validators.required, Validators.max(12), Validators.min(1)]],
      year: [null, [Validators.required, Validators.min(2015)]],
    });
  }

  private projectControlOnChangeSubscriber(): void {
    this.projectControl.valueChanges.subscribe(({ month, year }) => {
      const existingDate = this.data.value.find(({ projectMonth, projectYear }) => {
        return month - 1 === projectMonth && +year === projectYear;
      });
      if (existingDate) {
        this.projectControl.setErrors({ existringDate: true });
      }
    });
  }
}
