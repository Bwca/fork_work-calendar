import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';

import moment from 'moment';
import { BehaviorSubject, Subscription } from 'rxjs';
import { filter, withLatestFrom } from 'rxjs/operators';

import { TaskApiService } from '../../../core/services/task-api.service';
import { ContextStoreService } from '../../../core/store/context-store.service';
import { AgendaOptions } from '../../../shared/const/agenda-options.const';
import { AgendaOptionsModel } from '../../../shared/models/agenda-options.model';
import { Employee } from '../../../shared/models/employee.model';
import { TaskModel } from '../../../shared/models/tasks.model';
import { SnackbarService } from '../../../shared/services/snackbar.service';

@Component({
  selector: 'app-description',
  templateUrl: './description.component.html',
  styleUrls: ['./description.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DescriptionComponent implements OnInit {
  private readonly translate = inject(TranslateService);

  @Input() selectedUser: Employee;
  @Input() tasks: TaskModel[];

  @Output() onAddTask = new EventEmitter<TaskModel>();

  public form: UntypedFormGroup;
  public options: AgendaOptionsModel[];
  private activeDateControlName$ = new BehaviorSubject<'dateStart' | 'dateEnd'>('dateStart');
  private getCurrentDateSub = new Subscription();
  private getCommentSub = new Subscription();

  constructor(
    private snackbar: SnackbarService,
    private contextStoreService: ContextStoreService,
    private taskApiService: TaskApiService,
    private fb: UntypedFormBuilder
  ) {}

  ngOnInit() {
    this.initForm();
    this.getInfoFromStore();
    this.options = AgendaOptions;
  }

  public setActiveDateControl(controlName: 'dateStart' | 'dateEnd'): void {
    this.activeDateControlName$.next(controlName);
  }

  private initForm(): void {
    this.form = this.fb.group({
      dateStart: [null, Validators.required],
      dateEnd: [null],
      type: [null, Validators.required],
      comment: [null],
    });
  }

  public addTask(): void {
    if (this.form.invalid) {
      alert(this.translate.instant('presence.fillForm'));
      return;
    }
    const val = this.form.getRawValue();
    const taskFormVal: TaskModel = {
      _id: null,
      type: val.type.id,
      dateStart: this.formatDate(val.dateStart),
      dateEnd: val.dateEnd ? this.formatDate(val.dateEnd) : this.formatDate(val.dateStart),
      employee: this.selectedUser.mailNickname,
      comment: val.comment,
      dtCreated: moment().toISOString(),
      approved: false,
      attachment: null,
      employeeCreated: this.contextStoreService.getCurrentUser().mailNickname,
    };

    this.taskApiService.addTask(taskFormVal).subscribe((res) => {
      this.snackbar.showSuccessSnackBar(this.translate.instant('presence.eventAdded'));
      this.onAddTask.emit(res);
    });

    this.initForm();
  }

  private getInfoFromStore(): void {
    this.getCurrentDateSub.add(
      this.contextStoreService
        .getCurrentDate$()
        .pipe(
          filter((i) => !!i),
          withLatestFrom(this.activeDateControlName$)
        )
        .subscribe(([res, controlName]) => {
          this.form.get(controlName).setValue(res.toDate(), { emitEvent: false });
        })
    );

    this.getCommentSub.add(
      this.contextStoreService.getComment$().subscribe((res) => {
        this.form.get('comment').setValue(res, { emitEvent: false });
      })
    );
  }

  private formatDate(date: string): string {
    return moment(date).format('YYYY-MM-DD');
  }
}
