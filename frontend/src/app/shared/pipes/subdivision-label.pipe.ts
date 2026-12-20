import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { NOT_SPECIFIED, NOT_SPECIFIED_OTHER } from '../const/subdivision-colors.const';

/** Label of a subdivision filter value: the name for an id (from `names`), the "not specified" values translated. */
@Pipe({
  name: 'subdivisionLabel',
  standalone: false,
})
export class SubdivisionLabelPipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  transform(value: string, names: Record<string, string> = {}): string {
    if (value === NOT_SPECIFIED) {
      return this.translate.instant('common.notSpecified');
    }
    if (value === NOT_SPECIFIED_OTHER) {
      return this.translate.instant('common.notSpecifiedOther');
    }
    return names[value] ?? value;
  }
}
