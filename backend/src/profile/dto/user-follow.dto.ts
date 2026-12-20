import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { FollowDto } from './follow.dto';
import { UserDto } from './user.dto';

export class UserFollowDto {
  @Expose()
  @Type(() => UserDto)
  @ApiProperty()
  following: UserDto[];

  @Expose()
  @Type(() => UserDto)
  @ApiProperty()
  followers: UserDto[];

  @Expose()
  @Type(() => FollowDto)
  @ApiProperty()
  allForUser: FollowDto[];
}
