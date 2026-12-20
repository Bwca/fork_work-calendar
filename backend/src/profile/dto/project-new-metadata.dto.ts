import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class ProjectNewMetadataDto {
  @Expose()
  @ApiProperty()
  month: number;

  @Expose()
  @ApiProperty()
  year: number;

  @Expose()
  @ApiProperty()
  percent: number;
}
