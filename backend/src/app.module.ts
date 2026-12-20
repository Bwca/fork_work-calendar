import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Config, getConfig } from './config/config';
import { DictionaryModule } from './dictionary/dictionary.module';
import { HolidaysModule } from './holidays/holidays.module';
import { I18nModule } from './i18n/i18n.module';
import { LanguageMiddleware } from './i18n/language.middleware';
import { MailModule } from './mail/mail.module';
import { ProfileModule } from './profile/profile.module';
import { SettingsModule } from './settings/settings.module';
import { WebPushModule } from './web-push/web-push.module';
import { WorkCalendarModule } from './work-calendar/work-calendar.module';
import { SkillsModule } from './skills/skills.module';

const config = getConfig();

const url = `${config.DATABASE_URL}`;

@Module({
  imports: [
    I18nModule,
    WorkCalendarModule,
    ProfileModule,
    MailModule,
    HolidaysModule,
    DictionaryModule,
    SettingsModule,
    WebPushModule,
    MongooseModule.forRoot(url),
    SkillsModule,
  ],
  providers: [{ provide: Config, useValue: config }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LanguageMiddleware).forRoutes({ path: '{*splat}', method: RequestMethod.ALL });
  }
}
