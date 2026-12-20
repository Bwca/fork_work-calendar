import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { FollowEntity } from '../../entity/entities/follow.entity.model';
import { TokenService } from '../../work-calendar/services/token.service';
import { FollowService } from '../services/follow.service';
import { AdminActionGuard } from './admin-action.guard';
import { UserEntity } from '../../entity/entities/user.entity';

/** Allows deleting a subscription to its owner and administrators */
@Injectable()
export class FollowDeleteGuard implements CanActivate {
  constructor(
    private tokenService: TokenService,
    private followService: FollowService,
    private adminActionGuard: AdminActionGuard
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const followId: string = request.params.id as string;

    if (!followId) {
      return false;
    }

    /** Administrators may delete without the checks below */
    if (await this.adminActionGuard.canActivate(context)) {
      return true;
    }

    const authUser = await this.tokenService.verifyByRequesAndGetUser(request);
    const follow: FollowEntity = await this.followService.getOneFollowsByID(followId);

    /** TODO: use a proper domain model instead of casting the type */
    const follower = follow.followerId as unknown as UserEntity;
    const following = follow.followingId as unknown as UserEntity;

    /** Owners may delete their own subscriptions */
    return follower.id.toString() === authUser.id.toString() || following.toString() === authUser.id.toString();
  }
}
