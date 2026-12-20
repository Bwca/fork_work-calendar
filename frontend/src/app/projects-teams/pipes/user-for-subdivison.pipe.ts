import { Pipe, PipeTransform } from '@angular/core';

import { matchesSubdivision } from '../../shared/utils/subdivision-filter.utils';
import { Employee } from '../../shared/models/employee.model';

@Pipe({
  name: 'userForSubdivision',
  standalone: false,
})
export class UserForSubdivisionPipe implements PipeTransform {
  transform(users: Employee[], subdivision: string): Employee[] {
    if (!users) {
      return [];
    }

    return users.filter((user) => matchesSubdivision(user, subdivision));
  }
}
