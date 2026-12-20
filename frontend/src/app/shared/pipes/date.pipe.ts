import { Pipe, PipeTransform } from '@angular/core';
import moment from 'moment';
@Pipe({
  name: 'datePipe',
  standalone: false,
})
export class DatePipe implements PipeTransform {
  /** Formats a date string */
  transform(value: string, args: string): string {
    if (!value) {
      return '';
    }
    return moment(value).format(args);
  }
}
