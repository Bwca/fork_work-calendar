import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { NOT_SPECIFIED, NOT_SPECIFIED_OTHER } from '../const/subdivision-colors.const';

/** Shows a subdivision filter value: database names as they are, the "not specified" ids translated. */
@Pipe({
  name: 'subdivisionLabel',
  standalone: false,
})
export class SubdivisionLabelPipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  transform(value: string): string {
    if (value === NOT_SPECIFIED) {
      return this.translate.instant('common.notSpecified');
    }
    if (value === NOT_SPECIFIED_OTHER) {
      return this.translate.instant('common.notSpecifiedOther');
    }
    return value;
  }
}
