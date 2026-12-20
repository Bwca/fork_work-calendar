import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { HolidaysYearDto } from './holidays-year.dto';

export class HolidaysDto {
  @Expose()
  @Transform(({ obj: src }) => src.id)
  @ApiProperty({ type: String })
  _id?: string;

  @Expose()
  @Type(() => HolidaysYearDto)
  @ApiProperty()
  data: HolidaysYearDto[];
}
