import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { radioButtonGroupCommonColor } from '../../const/subdivision-colors.const';
import { ToggleButtonDataModel } from './radio-button-group.model';

@Component({
  selector: 'app-radio-button-group',
  templateUrl: './radio-button-group.component.html',
  styleUrls: ['./radio-button-group.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RadioButtonGroupComponent implements OnInit {
  private readonly translate = inject(TranslateService);

  @Input()
  data: ToggleButtonDataModel[];

  @Input()
  defaultChoice: string;

  @Input()
  groupName: string;

  public first = this.withTranslatedTitle(radioButtonGroupCommonColor[0]);
  public last = this.withTranslatedTitle(radioButtonGroupCommonColor[1]);
  public control: string;

  @Output() valueChosen: EventEmitter<string> = new EventEmitter();

  ngOnInit(): void {
    this.control = this.defaultChoice ? this.defaultChoice : radioButtonGroupCommonColor[0].value;
  }

  public onButtonEmit(value: string) {
    this.control = value;
    this.valueChosen.emit(value);
  }

  private withTranslatedTitle(item: ToggleButtonDataModel): ToggleButtonDataModel {
    return { ...item, title: this.translate.instant(item.title) };
  }
}
