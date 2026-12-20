import { UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

export class SkillsDto {
  @Expose()
  @Transform(({ obj: src }) => src.id)
  @ApiProperty()
  _id: string;

  @Expose()
  @ApiProperty()
  logoName: string;

  @Expose()
  @ApiProperty()
  name: string;

  @Expose()
  @ApiProperty()
  hint: string;
}
