import { ApiProperty } from '@nestjs/swagger';

export class SendMailRequestModel {
  @ApiProperty()
  address: string[];
  @ApiProperty()
  author: string;
  @ApiProperty()
  date: string;
  @ApiProperty()
  user: string;
  @ApiProperty()
  status: string;
  @ApiProperty()
  comment: string;
  @ApiProperty()
  dateEnd: string;
  /** Language of the message: the recipients' profile language. */
  @ApiProperty()
  language: string;
}
