import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class AttachmentDto {
  @Expose()
  @ApiProperty()
  fileName: string;

  @Expose()
  @ApiProperty()
  originalName: string;
}
