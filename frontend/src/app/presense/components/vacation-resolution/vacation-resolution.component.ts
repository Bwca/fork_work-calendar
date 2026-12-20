import { Component } from '@angular/core';
import { MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-vacation-resolution',
  templateUrl: './vacation-resolution.component.html',
  styleUrls: ['./vacation-resolution.component.scss'],
})
export class VacationResolutionComponent {
  files: File[];

  constructor(public dialogRef: MatDialogRef<ConfirmDialogComponent>) {}
}
