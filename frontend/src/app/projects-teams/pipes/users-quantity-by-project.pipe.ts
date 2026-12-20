import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Moment } from 'moment';
import { NewProjectUtils } from '../../shared/utils/new-project.utils';
import { ProjectDataModel } from '../models/project-data.model';

@Pipe({
  name: 'usersQuantityByProject',
  standalone: false,
})
export class UsersQuantityByProjectPipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  transform(project: ProjectDataModel, date: Moment): string {
    const users = project.users;
    const projectId = project.projectId;

    const usersWithProjectInCurrentMonth = users.filter((u) =>
      NewProjectUtils.isUserHaveSameOrLastProjectInCurrentMonth(u, date, projectId)
    );

    const summary = usersWithProjectInCurrentMonth
      .map((u) => NewProjectUtils.getProjectMetadataByDate(u, date, projectId))
      .reduce((acc, val) => acc + val.percent, 0);

    return this.translate.instant('projectsTeams.fteWithPeople', {
      value: summary / 100,
      count: usersWithProjectInCurrentMonth.length,
    });
  }
}
