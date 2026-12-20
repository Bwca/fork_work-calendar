import { Controller, Get, Param, Post, Body, Put, Delete } from '@nestjs/common';
import { I18nService } from '../../i18n/i18n.service';
import { WebPushService } from '../services/web-push.service';
import { PushSubscription } from 'web-push';

@Controller('push')
export class WebPushController {
  constructor(
    private webPushService: WebPushService,
    private i18n: I18nService
  ) {}

  @Get(':id')
  async pushToUser(@Param('id') id: string) {
    const notification = {
      notification: {
        title: this.i18n.t('testPush.title'),
        body: this.i18n.t('testPush.body', { user: id }),
        icon: `https://calendar.it2g.ru/backend/avatar?login=${id}`,
        vibrate: [100, 50, 100],
        data: {
          dateOfArrival: Date.now().toLocaleString(),
          primaryKey: 1,
        },
      },
    };

    return await this.webPushService.sendPushNotification(id, notification);
  }

  @Post(':id')
  async addSubscription(@Param('id') userName: string, @Body() subscription: PushSubscription) {
    return await this.webPushService.addSubscription({ userName, subscription });
  }
}
