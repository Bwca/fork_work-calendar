import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { ProjectNewMetadataDto } from './project-new-metadata.dto';

export class ProjectNewDto {
  @Expose()
  @Transform(({ obj: src }) => src.project_id.toString())
  @ApiProperty()
  project_id: string;

  @Expose()
  @ApiProperty()
  project_name: string;

  @Expose()
  @ApiProperty()
  @Type(() => ProjectNewMetadataDto)
  metadata: ProjectNewMetadataDto[];
}
