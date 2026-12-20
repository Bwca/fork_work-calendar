import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class PresenceRequestDto {
  @Expose()
  @ApiProperty()
  date: string;

  @Expose()
  @ApiProperty()
  email: string;

  @Expose()
  @ApiProperty()
  type: string;
}
