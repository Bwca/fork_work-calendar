import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class HolidaysYearDto {
  @Expose()
  @ApiProperty()
  year: string;

  @Expose()
  @ApiProperty()
  Jan: string;

  @Expose()
  @ApiProperty()
  Feb: string;

  @Expose()
  @ApiProperty()
  Mar: string;

  @Expose()
  @ApiProperty()
  Apr: string;

  @Expose()
  @ApiProperty()
  May: string;

  @Expose()
  @ApiProperty()
  June: string;

  @Expose()
  @ApiProperty()
  July: string;

  @Expose()
  @ApiProperty()
  Aug: string;

  @Expose()
  @ApiProperty()
  Sept: string;

  @Expose()
  @ApiProperty()
  Oct: string;

  @Expose()
  @ApiProperty()
  Nov: string;

  @Expose()
  @ApiProperty()
  Dec: string;

  @Expose()
  @ApiProperty()
  allDays: string;

  @Expose()
  @ApiProperty()
  allWork: string;

  @Expose()
  @ApiProperty()
  hours24: string;

  @Expose()
  @ApiProperty()
  hours36: string;

  @Expose()
  @ApiProperty()
  hours40: string;

  @Expose()
  @ApiProperty()
  fileName: string;
}
