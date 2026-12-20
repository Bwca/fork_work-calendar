import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class UpdateSettingsDto {
  @Expose()
  @ApiProperty()
  logoName: string;

  @Expose()
  @ApiProperty()
  title: string;
}
