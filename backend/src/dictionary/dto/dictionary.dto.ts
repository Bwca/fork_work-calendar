import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

export class DictionaryDto {
  @Expose()
  @Transform(({ obj: src }) => src.id)
  @ApiProperty({ type: String })
  _id: string;

  @Expose()
  @ApiProperty({ type: String })
  name: string;
}
