import { Pipe, PipeTransform } from '@angular/core';

import { ALL_ITEMS, NOT_SPECIFIED } from 'src/app/shared/const/subdivision-colors.const';
import { Employee } from 'src/app/shared/models/employee.model';

@Pipe({
  name: 'peopleSudivisionFilter',
  standalone: false,
})
export class PeopleSubdivisonFilterPipe implements PipeTransform {
  transform(users: Employee[], filter: string): Employee[] {
    return users.filter((user: Employee) => {
      /** для "все" */
      if (filter === ALL_ITEMS) {
        return true;
      }

      /** для "не указано" */
      if (filter === NOT_SPECIFIED) {
        return user.subdivision ? false : true;
      }

      return user.subdivision?.name === filter;
    });
  }
}
