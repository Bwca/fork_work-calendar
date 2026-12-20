import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UntypedFormGroup, UntypedFormControl, Validators } from '@angular/forms';
import { Employee } from 'src/app/shared/models/employee.model';
import { incline } from 'lvovich';

/** Dialog for correcting an employee's full name */
@Component({
  selector: 'app-username-update-dialog',
  templateUrl: './username-update-dialog.component.html',
  styleUrls: ['./username-update-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UsernameUpdateComponent {
  private name: string;
  private surname: string;
  private patronymic: string;
  private nameFrom: string;
  private surnameFrom: string;
  private patronymicFrom: string;
  public profileForm: UntypedFormGroup;

  constructor(
    public dialogRef: MatDialogRef<UsernameUpdateComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { user: Employee }
  ) {
    const firstLast = data.user.username.split(' ');

    this.name = firstLast[1];
    this.surname = firstLast[0];
    this.patronymic = data.user.patronymic;

    const formatEmployee = incline({ last: firstLast[0], first: firstLast[1], middle: this.patronymic }, 'genitive');
    this.nameFrom = formatEmployee.first;
    this.surnameFrom = formatEmployee.last;
    this.patronymicFrom = formatEmployee.middle;

    this.profileForm = new UntypedFormGroup({
      name: new UntypedFormControl({ value: this.name, disabled: true }, Validators.required),
      surname: new UntypedFormControl({ value: this.surname, disabled: true }, Validators.required),
      patronymic: new UntypedFormControl(this.patronymic, Validators.required),
      nameFrom: new UntypedFormControl(this.nameFrom, Validators.required),
      surnameFrom: new UntypedFormControl(this.surnameFrom, Validators.required),
      patronymicFrom: new UntypedFormControl(this.patronymicFrom, Validators.required),
    });
  }

  public onUpdateProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const result = {
      surname: this.profileForm.controls['surname'].value,
      name: this.profileForm.controls['name'].value,
      patronymic: this.profileForm.controls['patronymic'].value,
      surnameFrom: this.profileForm.controls['surnameFrom'].value,
      nameFrom: this.profileForm.controls['nameFrom'].value,
      patronymicFrom: this.profileForm.controls['patronymicFrom'].value,
    };

    this.dialogRef.close(result);
  }

  public patronymicChange() {
    const currentSurname = this.profileForm.controls['patronymic'].value;
    const surnameTo = incline({ middle: currentSurname }, 'genitive').middle;

    this.profileForm.controls['patronymicFrom'].setValue(surnameTo);
  }
}
