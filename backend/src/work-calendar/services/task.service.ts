import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as moment from 'moment';
import { Model } from 'mongoose';
import { TaskEntity } from '../../entity/entities/task.entity';
import { UserEntity } from '../../entity/entities/user.entity';
import { SendMailRequestModel } from '../../mail/models/send-mail.request.model';
import { SendMailService } from '../../mail/services/send-mail.service';
import { FollowService } from '../../profile/services/follow.service';
import { UsersService } from '../../profile/services/users.service';
import { WebPushService } from '../../web-push/services/web-push.service';
import { TaskDto } from '../dto/task.dto';
import { PresenceModel } from '../models/presence.model';
import { TaskType } from '../models/task-type.enum';
import { I18nService } from '../../i18n/i18n.service';
import { TaskRepository } from '../repositories/task.repository';
import { TaskRequestDto } from '../dto/task-request.dto';

@Injectable()
export class TaskService {
  private readonly logger = new Logger('TaskService');

  constructor(
    @InjectModel('Tasks') private readonly taskModel: Model<TaskEntity>,
    @InjectModel('Users') private readonly userModel: Model<UserEntity>,
    private taskRepository: TaskRepository,
    private sendMailService: SendMailService,
    private userService: UsersService,
    private followService: FollowService,
    private webPushService: WebPushService,
    private i18n: I18nService
  ) {}

  async getTasks(): Promise<TaskEntity[]> {
    return await this.taskModel.find().exec();
  }

  async getTaskById(id: string): Promise<TaskEntity> {
    return await this.taskModel.findById(id);
  }

  async getTasksByAuthor(author: string): Promise<TaskEntity[]> {
    return await this.taskModel.find({ employeeCreated: author }).exec();
  }

  async getTasksByEmployee(employee: string): Promise<TaskEntity[]> {
    return await this.taskModel.find({ employee }).exec();
  }

  async udpdateOne(id: string, task: Partial<TaskDto>): Promise<TaskEntity> {
    await this.taskModel.findByIdAndUpdate(id, task);
    return await this.taskModel.findById(id);
  }

  async deleteById(id: string): Promise<TaskEntity> {
    return await this.taskModel.findByIdAndDelete(id);
  }

  async getTasksByMonth(taskRequest: TaskRequestDto): Promise<PresenceModel[]> {
    const result: PresenceModel[] = await this.taskRepository.getTasksByMonth(taskRequest);

    const day = moment(taskRequest.date).startOf('month');
    const monthDays = Array.from(Array(day.daysInMonth()).keys()).map((i) =>
      day.clone().add(i, 'day').format('YYYY-MM-DD')
    );

    const res = result.map((i) => ({
      employee: i.employee,
      tasks: monthDays.map((d) => this.getLastTaskInCurrentDay(i.tasks, d)),
    }));

    return res;
  }

  public getTaskTypeName(type: TaskType): string {
    const known = Object.values(TaskType).includes(type);
    return this.i18n.t(`taskTypes.${known ? type : 'UNKNOWN'}`);
  }

  public async getTasksInPeriod(dateStart: string, dateEnd: string): Promise<TaskEntity[]> {
    return await this.taskRepository.getTasksInPeriod(dateStart, dateEnd);
  }

  async addTask(task: TaskDto): Promise<TaskEntity> {
    this.sendMail(task);
    this.sendPush(task);

    const { _id = null, ...newTask } = task;

    return await this.taskModel.create(newTask);
  }

  private getLastTaskInCurrentDay(currentUserTasks: TaskEntity[], currentDay: string): TaskEntity {
    const currentDayD = new Date(currentDay);

    const currentDayTasks = currentUserTasks.filter((i) => {
      const startDateD = new Date(i.dateStart);
      const endDateD = i?.dateEnd ? new Date(i.dateEnd) : null;

      if (!endDateD) {
        return currentDayD === startDateD;
      }

      return currentDayD >= startDateD && currentDayD <= endDateD;
    });

    const lastTask = currentDayTasks[0] || ({ dateStart: currentDay } as TaskEntity);

    return lastTask;
  }

  private async generateAddressArray(userSubject: UserEntity, userCreated: UserEntity): Promise<UserEntity[]> {
    const userFollowers = await this.followService.getUserFollowers(userSubject.id);
    let addressesArray = userFollowers;

    if (userSubject.id.toString() !== userCreated.id.toString()) {
      addressesArray = [...addressesArray, userSubject];
    }

    return addressesArray;
  }

  private async sendPush(task: TaskDto): Promise<void> {
    try {
      const userSubject = await this.userService.getUserByLogin(task.employee);
      const userCreated = await this.userService.getUserByLogin(task.employeeCreated);
      const addressesArray = (await this.generateAddressArray(userSubject, userCreated)).map(
        (user) => user.mailNickname
      );

      if (!addressesArray.length) {
        return;
      }

      const params = {
        author: userCreated.username,
        user: userSubject.username,
        date: this.i18n.formatDate(task.dateStart),
        dateEnd: task.dateEnd ? this.i18n.formatDate(task.dateEnd) : '',
        status: this.getTaskTypeName(task.type as TaskType),
      };
      const body = this.i18n.t(task.dateEnd ? 'presenceChange.period' : 'presenceChange.singleDay', params);

      const notification = {
        notification: {
          title: this.i18n.t('presenceChange.title'),
          body,
          icon: `https://calendar.it2g.ru/backend/avatar?login=${userSubject.mailNickname}`,
          vibrate: [100, 50, 100],
          data: {
            dateOfArrival: Date.now().toLocaleString(),
            primaryKey: 1,
          },
          actions: [
            {
              action: 'explore',
              title: this.i18n.t('presenceChange.details'),
            },
          ],
        },
      };

      const notifications = addressesArray.map((address) =>
        this.webPushService.sendPushNotification(address, notification)
      );

      await Promise.all(notifications);
    } catch (e) {
      this.logger.error('Failed to send push notifications', e.stack);
    }
  }

  private async sendMail(task: TaskDto): Promise<void> {
    try {
      const userSubject = await this.userService.getUserByLogin(task.employee);
      const userCreated = await this.userService.getUserByLogin(task.employeeCreated);
      const addressesArray = (await this.generateAddressArray(userSubject, userCreated))
        .filter((user) => !user.terminationDate)
        .map((user) => user.email);

      if (!addressesArray.length) {
        return;
      }

      const mailData: SendMailRequestModel = {
        address: addressesArray,
        author: userCreated.username,
        date: task.dateStart,
        user: userSubject.username,
        status: this.getTaskTypeName(task.type as TaskType),
        comment: task.comment,
        dateEnd: task.dateEnd,
      };

      await this.sendMailService.sendMail(mailData);
    } catch (e) {
      this.logger.error('Failed to send e-mail', e.stack);
    }
  }
}
