import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'usernamePipe',
  standalone: false,
})
export class UsernamePipe implements PipeTransform {
  /** Initials of the last and first name */
  transform(value: string): string {
    if (!value) {
      return;
    }
    const [surname, name, ...rest] = value.split(' ');

    if (!name) {
      return surname[0];
    }

    return `${name[0]}${surname[0]}`;
  }
}
