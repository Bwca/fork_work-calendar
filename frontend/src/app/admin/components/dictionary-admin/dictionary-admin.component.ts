import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UntypedFormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, Subscription } from 'rxjs';
import { filter, first, switchMap, tap } from 'rxjs/operators';
import { DictionaryApiService } from '../../../core/services/dictionary-api.service';
import { DictionaryModel } from '../../../shared/models/dictionary.model';
import { SnackbarService } from '../../../shared/services/snackbar.service';
import { AddPopupComponent } from '../popups/add-popup/add-popup.component';
import { DICTIONARIES } from './dictionaries.const';

@Component({
  selector: 'app-dictionary-admin',
  templateUrl: './dictionary-admin.component.html',
  styleUrls: ['./dictionary-admin.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DictionaryAdminComponent implements OnInit, OnDestroy {
  private readonly translate = inject(TranslateService);

  public readonly dictionariesList = DICTIONARIES;
  public dictionaryControl = new UntypedFormControl();
  public selectedDictionary$: BehaviorSubject<DictionaryModel[]> = new BehaviorSubject([]);
  public displayedColumns: string[] = ['name', 'edit', 'delete'];

  private subscription = new Subscription();

  constructor(
    private dictionaryApi: DictionaryApiService,
    private snackbar: SnackbarService,
    public dialog: MatDialog
  ) {}

  ngOnInit() {
    this.subscription.add(
      this.dictionaryControl.valueChanges
        .pipe(
          tap((res) => {
            if (!res) {
              this.selectedDictionary$.next([]);
            }
          }),
          filter((res) => !!res),
          switchMap((res) => this.dictionaryApi.getAll(res))
        )
        .subscribe((res) => this.selectedDictionary$.next(res.sort(this.sortByName)))
    );
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  public trackByFn(index: number, item: DictionaryModel) {
    return `${item._id}_${item.name}`;
  }

  public delete(item: DictionaryModel) {
    this.dictionaryApi.delete(this.dictionaryControl.value, item._id).subscribe(() => {
      this.selectedDictionary$.next(this.selectedDictionary$.value.filter((i) => i._id !== item._id));
      this.snackbar.showSuccessSnackBar(this.translate.instant('common.positionDeleted'));
    });
  }

  public openDialog(value?: DictionaryModel): void {
    const dialogRef = this.dialog.open(AddPopupComponent, {
      width: '400px',
      // Projects keep a single name; the other dictionaries have a name per language.
      data: { value, localized: this.dictionaryControl.value !== 'project' },
    });

    dialogRef
      .afterClosed()
      .pipe(
        first(),
        filter((res) => !!res),
        switchMap((res: DictionaryModel) => {
          if (res._id) {
            return this.dictionaryApi.update(this.dictionaryControl.value, res);
          }
          return this.dictionaryApi.add(this.dictionaryControl.value, res);
        })
      )
      .subscribe((res) => {
        this.snackbar.showSuccessSnackBar(this.translate.instant('common.operationSucceeded'));
        const currentDictionaryState = this.selectedDictionary$.value.filter((d) => d._id !== res._id);
        this.selectedDictionary$.next([...currentDictionaryState, res].sort(this.sortByName));
      });
  }

  private sortByName(a: DictionaryModel, b: DictionaryModel) {
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  }
}
