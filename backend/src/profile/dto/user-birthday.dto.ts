import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';
import * as moment from 'moment';
import { DictionaryDto } from '../../dictionary/dto/dictionary.dto';

export class UserBirthdayDto {
  @Exclude()
  @ApiProperty()
  _id: string;

  @Expose()
  @ApiProperty()
  username: string;

  @Expose()
  @ApiProperty()
  mailNickname: string;

  @Expose()
  @Transform(({ value: val }) => moment(val).format('DD.MM'))
  @ApiProperty()
  birthday: string;

  @Expose()
  @ApiProperty()
  email: string;

  @Expose()
  @ApiProperty()
  location: string;

  @Exclude()
  day: number;

  @Exclude()
  month: number;

  @Expose()
  @Transform(({ value: val }) => val?.name)
  @ApiProperty()
  subdivision: DictionaryDto;

  @Expose()
  @Transform(({ value: val }) => val?.name)
  @ApiProperty()
  jobPosition: DictionaryDto;

  @Expose()
  @Transform(({ value: val }) => val?.name)
  @ApiProperty()
  projectOffice: DictionaryDto;
}
