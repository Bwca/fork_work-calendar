import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { AttachmentDto } from './attachment.dto';

export class TaskDto {
  @Expose()
  @Transform(({ obj: src }) => src.id)
  @ApiProperty()
  _id: string;

  @Expose()
  @ApiProperty()
  comment: string;

  @Expose()
  @ApiProperty()
  dateEnd: string;

  @Expose()
  @ApiProperty()
  dateStart: string;

  @Expose()
  @ApiProperty()
  dtCreated: string;

  @Expose()
  @ApiProperty()
  employee: string;

  @Expose()
  @ApiProperty()
  type: string;

  @Expose()
  @ApiProperty()
  approved: boolean;

  @Expose()
  @Type(() => AttachmentDto)
  @ApiProperty()
  attachment: AttachmentDto;

  @Expose()
  @ApiProperty()
  employeeCreated: string;
}
