import { Injectable } from '@nestjs/common';
import { Config } from '../../config/config';
import { SendMailRequestModel } from '../models/send-mail.request.model';

import * as nodemailer from 'nodemailer';
import { I18nService } from '../../i18n/i18n.service';

@Injectable()
export class SendMailService {
  constructor(
    private config: Config,
    private i18n: I18nService
  ) {}

  public async sendMail(data: SendMailRequestModel): Promise<string> {
    if (this.config.FEATURE_SEND_MAIL !== 'YES') {
      return;
    }

    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

    const transporter = nodemailer.createTransport({
      host: this.config.MAIL_HOST,
      port: 25,
      secure: false,
      tls: { rejectUnauthorized: false },
    });

    const users = data.address.join(',');

    // The markup wraps the values, so translations stay plain text.
    const { language } = data;
    let message = this.i18n.t(
      data.dateEnd ? 'presenceChange.period' : 'presenceChange.singleDay',
      {
        author: data.author,
        user: data.user,
        date: `<b>${this.i18n.formatDate(data.date, language)}</b>`,
        dateEnd: data.dateEnd ? `<b>${this.i18n.formatDate(data.dateEnd, language)}</b>` : '',
        status: `<u>${data.status}</u>`,
      },
      language
    );

    if (data.comment) {
      message = message + `<br><br>${data.comment}`;
    }

    const info = await transporter.sendMail({
      from: `${this.config.MAIL_SENDER_NAME}<${this.config.MAIL_SENDER_ADDRESS}>`,
      to: users,
      subject: this.i18n.t('presenceChange.title', {}, language),
      html: message,
    });

    return info.messageId;
  }
}
