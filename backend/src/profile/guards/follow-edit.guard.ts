import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { TokenService } from '../../work-calendar/services/token.service';
import { FollowDto } from '../dto/follow.dto';
import { AdminActionGuard } from './admin-action.guard';

/** Allows changing a subscription to its owner and administrators */
@Injectable()
export class FollowEditGuard implements CanActivate {
  constructor(
    private tokenService: TokenService,
    private adminActionGuard: AdminActionGuard
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const follow: FollowDto = request.body;

    if (!follow) {
      return false;
    }

    /** Administrators may change it without the checks below */
    if (await this.adminActionGuard.canActivate(context)) {
      return true;
    }

    const authUser = await this.tokenService.verifyByRequesAndGetUser(request);
    /** Owners may change their own subscriptions */
    return (
      follow.followerId._id.toString() === authUser.id.toString() ||
      follow.followingId._id.toString() === authUser.id.toString()
    );
  }
}
