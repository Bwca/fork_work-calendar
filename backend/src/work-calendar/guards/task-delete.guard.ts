import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import * as moment from 'moment';
import { AdminActionGuard } from '../../profile/guards/admin-action.guard';
import { TaskService } from '../services/task.service';
import { TokenService } from '../services/token.service';

/** Allows deleting a presence entry to administrators and, before it starts, to its owner */
@Injectable()
export class TaskDeleteGuard implements CanActivate {
  constructor(
    private tokenService: TokenService,
    private taskService: TaskService,
    private adminActionGuard: AdminActionGuard
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const taskId: string = request.params.id as string;

    if (!taskId) {
      return false;
    }

    /** Administrators may delete without the checks below */
    if (await this.adminActionGuard.canActivate(context)) {
      return true;
    }

    const authUser = await this.tokenService.verifyByRequesAndGetUser(request);
    const task = await this.taskService.getTaskById(taskId);

    /** Owners may delete their own entries that have not started yet */
    return task.employee === authUser.mailNickname && moment(task.dateStart).isSameOrAfter(moment(), 'day');
  }
}
