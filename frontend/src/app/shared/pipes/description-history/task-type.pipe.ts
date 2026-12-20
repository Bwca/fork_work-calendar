import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { AgendaOptions } from '../../const/agenda-options.const';
import { AgendaOptionsModel } from '../../models/agenda-options.model';

@Pipe({
  name: 'taskType',
  standalone: false,
})
export class TaskTypePipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  transform(value: string): string {
    if (!value) {
      return null;
    }

    const agendaOption = AgendaOptions.find((agenda: AgendaOptionsModel) => agenda.id === value);

    return agendaOption ? this.translate.instant(agendaOption.title) : null;
  }
}
