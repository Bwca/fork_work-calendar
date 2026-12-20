import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { FollowType } from '../../entity/entities/follow.entity.model';
import { UserDto } from '../dto/user.dto';

export class FollowDto {
  @Expose()
  @Transform(({ obj: src }) => src.id)
  @ApiProperty()
  _id?: string;

  @Expose()
  @Type(() => UserDto)
  @ApiProperty()
  followerId: UserDto; // the follower

  @Expose()
  @Type(() => UserDto)
  @ApiProperty()
  followingId: UserDto; // the person followed

  @Expose()
  @ApiProperty()
  followType: FollowType;
}
