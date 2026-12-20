import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';

import { MaterialModule } from '../material.module';
import { AvatarComponent } from './components/avatar/avatar.component';
import { AgendaComponent } from './components/agenda/agenda.component';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { DropdownComponent } from './components/dropdown/dropdown.component';
import { FileInputComponent } from './components/file-input/file-input.component';
import { LanguageSwitcherComponent } from './components/language-switcher/language-switcher.component';
import { FileInputResetComponent } from './components/file-input-reset/file-input-reset.component';
import { MonthSelectorComponent } from './components/month-selector/month-selector.component';
import { ProjectTeamsFilterComponent } from './components/project-teams-filter/project-teams-filter.component';
import { RadioButtonGroupComponent } from './components/radio-button-group/radio-button-group.component';
import { RadioButtonComponent } from './components/radio-button/radio-button.component';
import { SingleSelectComponent } from './components/single-select/single-select.component';
import { UserCardComponent } from './components/user-card/user-card.component';
import { ClickOutsideDirective } from './directives/click-outside.directive';
import { pipes } from './pipes';
import { DeleteConfrimPopupComponent } from './pop-up/delete-confirm-pop-up/delete-confrim-popup.component';

const modules = [
  CommonModule,
  MaterialModule,
  FormsModule,
  ReactiveFormsModule,
  NgbModule,
  RouterModule,
  TranslatePipe,
];

const components = [
  AgendaComponent,
  AvatarComponent,
  FileInputComponent,
  FileInputResetComponent,
  LanguageSwitcherComponent,
  MonthSelectorComponent,
  RadioButtonComponent,
  RadioButtonGroupComponent,
  SingleSelectComponent,
  DropdownComponent,
  UserCardComponent,
  ProjectTeamsFilterComponent,
  DeleteConfrimPopupComponent,
];

const directives = [ClickOutsideDirective];

/** Приватные компоненты попапов наружу предоставлять через сервисы */
const privateComponents = [ConfirmDialogComponent];

@NgModule({
  declarations: [...pipes, ...components, ...privateComponents, ...directives],
  imports: [...modules],
  exports: [...pipes, ...modules, ...components],
})
export class SharedModule {}
