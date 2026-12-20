import { Pipe, PipeTransform } from '@angular/core';
import { Employee } from '../models/employee.model';

@Pipe({
  name: 'userForLocation',
  standalone: false,
})
export class UserForLocationPipe implements PipeTransform {
  transform(users: Employee[], location: string): Employee[] {
    if (!users) {
      return [];
    }
    return users.filter((user) => user.location === location);
  }
}
