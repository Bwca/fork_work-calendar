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
  followerId: UserDto; // тот, кто следит

  @Expose()
  @Type(() => UserDto)
  @ApiProperty()
  followingId: UserDto; // тот, за кем следят

  @Expose()
  @ApiProperty()
  followType: FollowType;
}
