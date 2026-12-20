import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import * as moment from 'moment';
import { SkillsDto } from '../../skills/dto/skills.dto';
import { LocalizedDictionaryDto } from '../../dictionary/dto/localized-dictionary.dto';
import { ProjectNewMetadataEntity } from '../../entity/entities/project-new-metadata.entity';
import { UserEntity } from '../../entity/entities/user.entity';
import { LastProjectDto } from './last-project.dto';
import { ProjectNewDto } from './project-new.dto';

export class UserDto {
  @Expose()
  @Transform(({ obj: src }) => src.id)
  @ApiProperty()
  _id: string;

  @Expose()
  @ApiProperty()
  username: string;

  @Expose()
  @ApiProperty()
  patronymic: string;

  @Expose()
  @ApiProperty()
  location: string;

  @Expose()
  @ApiProperty()
  position: string;

  @Expose()
  @ApiProperty()
  whenCreated: string;

  @Expose()
  @ApiProperty()
  email: string;

  @Expose()
  @ApiProperty()
  telNumber: string;

  @Expose()
  @ApiProperty()
  skype: string;

  @Expose()
  @ApiProperty()
  telegram: string;

  @Expose()
  @ApiProperty()
  physicalDeliveryOfficeName: string;

  @Expose()
  @ApiProperty()
  mailNickname: string;

  @Expose()
  @ApiProperty()
  isAdmin: boolean;

  @Expose()
  @ApiProperty()
  hasMailing: boolean;

  @Expose()
  @ApiProperty({ required: false, description: 'UI language; e-mails and notifications use it too' })
  language?: string;

  @Expose()
  @Type(() => LocalizedDictionaryDto)
  @ApiProperty()
  subdivision: LocalizedDictionaryDto;

  @Expose()
  @Type(() => LocalizedDictionaryDto)
  @ApiProperty()
  jobPosition: LocalizedDictionaryDto;

  @Expose()
  @Type(() => LocalizedDictionaryDto)
  @ApiProperty()
  projectOffice: LocalizedDictionaryDto;

  @Expose()
  @Type(() => ProjectNewDto)
  @ApiProperty()
  projectsNew: ProjectNewDto[];

  @Expose()
  @Type(() => SkillsDto)
  @ApiProperty()
  skills: SkillsDto[];

  @ApiProperty()
  authType: string;

  @ApiProperty()
  hashPassword: string;

  @Expose()
  @ApiProperty()
  terminationDate: string;

  @Expose()
  @ApiProperty()
  birthday: string;

  @Expose()
  @ApiProperty()
  remoteWork: boolean;

  @Expose()
  @ApiProperty()
  lastTimeOnline: string;

  @Expose()
  @Type(() => LastProjectDto)
  @Transform(({ value, obj }) => lastProjectsMapper(value, obj))
  @ApiProperty()
  lastProjects: LastProjectDto[];

  @Expose()
  @ApiProperty()
  mattermost: string;

  @Expose()
  @ApiProperty()
  birthdayHideYear: boolean;
}

/** Получение последних активных проектов */
function lastProjectsMapper(val: null, src: UserEntity): LastProjectDto[] {
  if (!src.projectsNew) {
    return [];
  }

  const projectsMetadata: ProjectNewMetadataEntity[] = src.projectsNew
    .reduce((acc, p) => [...acc, ...p.metadata], [])
    .sort((a, b) => {
      if (b.year - a.year !== 0) {
        return b.year - a.year;
      }

      return b.month - a.month;
    });

  const lastMetadata: ProjectNewMetadataEntity = projectsMetadata[0];
  const currentDate = moment();

  if (!lastMetadata) {
    return [];
  }

  return src.projectsNew
    .map((p) => {
      const projectLastMetadata = p.metadata.find(
        (m) => m.year === lastMetadata.year && m.month === lastMetadata.month
      );

      /** Если нет проекта в последнем месяце, то проект не включаем */
      if (!projectLastMetadata) {
        return null;
      }

      const projectLastMetadataDate = moment(`${projectLastMetadata}-${projectLastMetadata.year}`, 'M-YYYY');

      /** Если последний месяц был больше 3х месяцев назад, то проект не включаем */
      if (currentDate.diff(projectLastMetadataDate, 'months') > 3) {
        return null;
      }

      return {
        project_id: p.project_id,
        project_name: p.project_name,
        year: projectLastMetadata.year,
        month: projectLastMetadata.month,
        percent: projectLastMetadata.percent,
      };
    })
    .filter((p) => !!p?.percent);
}
