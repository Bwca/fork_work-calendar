import { Pipe, PipeTransform } from '@angular/core';

import { matchesSubdivision } from 'src/app/shared/utils/subdivision-filter.utils';
import { Employee } from 'src/app/shared/models/employee.model';

@Pipe({
  name: 'peopleSudivisionFilter',
  standalone: false,
})
export class PeopleSubdivisonFilterPipe implements PipeTransform {
  transform(users: Employee[], filter: string): Employee[] {
    return users.filter((user: Employee) => {
      return matchesSubdivision(user, filter);
    });
  }
}
