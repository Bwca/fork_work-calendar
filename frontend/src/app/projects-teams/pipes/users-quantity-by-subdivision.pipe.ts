import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { Moment } from 'moment';
import { matchesSubdivision } from 'src/app/shared/utils/subdivision-filter.utils';
import { Employee } from 'src/app/shared/models/employee.model';

import { NewProjectUtils } from '../../shared/utils/new-project.utils';

@Pipe({
  name: 'usersQuantityBySubdivision',
  standalone: false,
})
export class UsersQuantityBySubdivisionPipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  transform(users: Employee[], subdivisionId: string, projectId: string, date: Moment): string {
    if (!users?.length) {
      return '';
    }

    const usersForCurrentSubdivision = users.filter((u) => matchesSubdivision(u, subdivisionId));

    if (!usersForCurrentSubdivision.length) {
      return '';
    }

    const usersWithProjectInCurrentMonth = usersForCurrentSubdivision.filter((u) =>
      NewProjectUtils.isUserHaveSameOrLastProjectInCurrentMonth(u, date, projectId)
    );

    const summary = usersWithProjectInCurrentMonth
      .map((u) => NewProjectUtils.getProjectMetadataByDate(u, date, projectId))
      .reduce((acc, val) => acc + val.percent, 0);

    return this.translate.instant('projectsTeams.fte', { value: summary / 100 });
  }
}
