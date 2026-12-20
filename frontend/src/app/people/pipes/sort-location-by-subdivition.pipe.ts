import { Pipe, PipeTransform } from '@angular/core';

import { matchesSubdivision } from 'src/app/shared/utils/subdivision-filter.utils';
import { Employee } from 'src/app/shared/models/employee.model';
import { LocationUserModel } from '../models/location-user.model';

@Pipe({
  name: 'sortLocationBySubdivision',
  standalone: false,
})
export class SortLocationBySubdivisionPipe implements PipeTransform {
  transform(location: Set<string>, locationUser: LocationUserModel[], currentSubdivision: string): Set<string> {
    const locationArray = new Set(
      Array.from(location).sort((a, b) => {
        return (
          this.filterPeoplesBySubdivion(locationUser[b], currentSubdivision).length -
          this.filterPeoplesBySubdivion(locationUser[a], currentSubdivision).length
        );
      })
    );

    return locationArray;
  }

  private filterPeoplesBySubdivion(users: Employee[], filter: string) {
    return users.filter((user: Employee) => {
      return matchesSubdivision(user, filter);
    });
  }
}
