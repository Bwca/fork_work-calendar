import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

export class LastProjectDto {
  @Expose()
  @Transform(({ obj: src }) => src.project_id.toString())
  @ApiProperty()
  project_id: string;

  @Expose()
  @ApiProperty()
  project_name: string;

  @Expose()
  @ApiProperty()
  percent: number;

  @Expose()
  @ApiProperty()
  month: number;

  @Expose()
  @ApiProperty()
  year: number;
}
