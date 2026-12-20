import { Injectable, Logger } from '@nestjs/common';
import { BirthdayService } from './birthday.service';
import * as puppeteer from 'puppeteer';
import * as fs from 'fs';
import * as moment from 'moment';
import { UserBirthdayDto } from '../../dto/user-birthday.dto';
import { ProfileUtils } from '../../utils/profile.utils';
import { AvatarsService } from '../avatars/avatars.service';
import * as path from 'path';
import { getConfig } from '../../../config/config';
import { I18nService } from '../../../i18n/i18n.service';

@Injectable()
export class BirthdayImgService {
  private readonly logger = new Logger('BirthdayImgService');

  constructor(
    private birthdayService: BirthdayService,
    private avatarService: AvatarsService,
    private i18n: I18nService
  ) {}

  async getCurrentMonthImg(): Promise<Buffer> {
    const users = await this.birthdayService.findUsersByWeek();
    const html = await fs.promises.readFile('./resources/birthday/birthday.html');

    const usersHtml = await this.generateHtmlFromUsers(users);
    const placeholders: Record<string, string> = {
      // One image for everyone, so it uses the deployment's default language.
      lang: this.i18n.defaultLanguage,
      greeting: this.i18n.t('birthday.greeting', {}, this.i18n.defaultLanguage),
      intro: this.i18n.t('birthday.intro', {}, this.i18n.defaultLanguage),
      colleagues: this.i18n.t('birthday.colleagues', {}, this.i18n.defaultLanguage),
      congratulations: this.i18n.t('birthday.congratulations', {}, this.i18n.defaultLanguage),
      users: usersHtml,
    };
    const htmlWithContent = html.toString().replace(/\{(\w+)\}/g, (match, name: string) => placeholders[name] ?? match);

    try {
      const pConfig = this.getPuppeteerConfig();
      const browser = await puppeteer.launch(pConfig);

      const page = await browser.newPage();

      await page.setViewport({
        width: 960,
        height: 300,
        deviceScaleFactor: 1,
      });
      await page.setContent(htmlWithContent);

      // Puppeteer returns a Uint8Array; Express needs a Buffer to send it as binary.
      const result = Buffer.from(await page.screenshot({ fullPage: true }));
      await browser.close();

      return result;
    } catch (e) {
      this.logger.error(e);
      throw new Error(String(e), { cause: e });
    }
  }

  private getPuppeteerConfig() {
    const config = getConfig();

    if (config?.PUPPETEER_IN_DOCCKER === 'YES') {
      return {
        headless: false,
        executablePath: '/usr/bin/chromium',
        args: ['--no-sandbox'],
      };
    }

    return {};
  }

  private async generateHtmlFromUsers(users: UserBirthdayDto[]): Promise<string> {
    const usersToMap = [];

    for (let index = 0; index < users.length; index++) {
      const u = users[index];
      const currentDayIndex = usersToMap.findIndex((i) => i.birthday === moment(u.birthday).format('DD.MM'));

      if (currentDayIndex < 0) {
        usersToMap.push({ birthday: moment(u.birthday).format('DD.MM'), value: await this.getUserHtml(u) });
      } else {
        const newValue = usersToMap[currentDayIndex].value + (await this.getUserHtml(u));
        usersToMap[currentDayIndex].value = newValue;
      }
    }

    return usersToMap
      .map((i) => {
        return `<div>
                <div class="day mb-10">${i.birthday}</div>
                <div class="users">${i.value}</div>
            </div>`;
      })
      .join('');
  }

  private async getUserHtml(user: UserBirthdayDto): Promise<string> {
    let avatar;

    try {
      const avatarResponse = await this.avatarService.getAvatarByLogin(user.mailNickname);
      // Confluence may label SVG avatars as XML; browsers render them only as image/svg+xml.
      const contentType = String(avatarResponse.headers['content-type'] || 'image/png').split(';')[0];
      const ftResult = contentType.endsWith('xml') ? 'image/svg+xml' : contentType;
      avatar = avatarResponse
        ? `<img src="data:${ftResult};base64, ${(avatarResponse.data as Buffer).toString('base64')}" />`
        : '';
    } catch (error) {
      console.log(error);
      avatar = '';
    }

    return `<div class="user mb-10 flex">
            <div class="img-container">${avatar}</div>
            <div>
                <div class="user-name orange">${ProfileUtils.trimPatronimyc(user.username)}</div>
                <div class="user-location">${this.i18n.t('birthday.city', { city: user.location }, this.i18n.defaultLanguage)}</div>
            </div>
        </div>`;
  }
}
