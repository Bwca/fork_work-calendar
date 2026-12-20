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
import { userLanguage } from '../../i18n/language';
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

  /** The type's name in the given language (the request's by default). */
  public getTaskTypeName(type: TaskType, language?: string): string {
    const known = Object.values(TaskType).includes(type);
    return this.i18n.t(`taskTypes.${known ? type : 'UNKNOWN'}`, {}, language);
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
      const recipients = await this.generateAddressArray(userSubject, userCreated);

      // Each recipient gets the notification in their own language.
      const notifications = [...groupByLanguage(recipients)].map(([language, users]) => {
        const params = {
          author: userCreated.username,
          user: userSubject.username,
          date: this.i18n.formatDate(task.dateStart, language),
          dateEnd: task.dateEnd ? this.i18n.formatDate(task.dateEnd, language) : '',
          status: this.getTaskTypeName(task.type as TaskType, language),
        };
        const notification = {
          notification: {
            title: this.i18n.t('presenceChange.title', {}, language),
            body: this.i18n.t(task.dateEnd ? 'presenceChange.period' : 'presenceChange.singleDay', params, language),
            icon: `https://calendar.it2g.ru/backend/avatar?login=${userSubject.mailNickname}`,
            vibrate: [100, 50, 100],
            data: {
              dateOfArrival: Date.now().toLocaleString(),
              primaryKey: 1,
            },
            actions: [
              {
                action: 'explore',
                title: this.i18n.t('presenceChange.details', {}, language),
              },
            ],
          },
        };
        return users.map((user) => this.webPushService.sendPushNotification(user.mailNickname, notification));
      });

      await Promise.all(notifications.flat());
    } catch (e) {
      this.logger.error('Failed to send push notifications', e.stack);
    }
  }

  private async sendMail(task: TaskDto): Promise<void> {
    try {
      const userSubject = await this.userService.getUserByLogin(task.employee);
      const userCreated = await this.userService.getUserByLogin(task.employeeCreated);
      const recipients = (await this.generateAddressArray(userSubject, userCreated)).filter(
        (user) => !user.terminationDate
      );

      // One e-mail per language, so each recipient reads it in their own.
      const mails = [...groupByLanguage(recipients)].map(([language, users]) => {
        const mailData: SendMailRequestModel = {
          address: users.map((user) => user.email),
          author: userCreated.username,
          date: task.dateStart,
          user: userSubject.username,
          status: this.getTaskTypeName(task.type as TaskType, language),
          comment: task.comment,
          dateEnd: task.dateEnd,
          language,
        };
        return this.sendMailService.sendMail(mailData);
      });

      await Promise.all(mails);
    } catch (e) {
      this.logger.error('Failed to send e-mail', e.stack);
    }
  }
}

/** Users grouped by the language to write to them in. */
function groupByLanguage(users: UserEntity[]): Map<string, UserEntity[]> {
  const groups = new Map<string, UserEntity[]>();
  for (const user of users) {
    const language = userLanguage(user);
    groups.set(language, [...(groups.get(language) ?? []), user]);
  }
  return groups;
}
