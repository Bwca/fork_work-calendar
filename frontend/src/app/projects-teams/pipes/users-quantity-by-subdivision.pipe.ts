import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { Moment } from 'moment';
import { NOT_SPECIFIED_OTHER } from 'src/app/shared/const/subdivision-colors.const';
import { Employee } from 'src/app/shared/models/employee.model';

import { NewProjectUtils } from '../../shared/utils/new-project.utils';

@Pipe({
  name: 'usersQuantityBySubdivision',
  standalone: false,
})
export class UsersQuantityBySubdivisionPipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  transform(users: Employee[], subdivisionName: string, projectId: string, date: Moment): string {
    if (!users?.length) {
      return '';
    }

    const usersForCurrentSubdivision = users.filter((u) => {
      if (!u.subdivision && subdivisionName === NOT_SPECIFIED_OTHER) {
        return true;
      }
      return u?.subdivision?.name === subdivisionName;
    });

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
