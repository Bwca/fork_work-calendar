import { Pipe, PipeTransform } from '@angular/core';

import { NOT_SPECIFIED_OTHER } from '../../shared/const/subdivision-colors.const';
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

    return users.filter((user) => {
      if (subdivision === NOT_SPECIFIED_OTHER) {
        return !user.subdivision;
      }
      return user.subdivision?.name === subdivision;
    });
  }
}
