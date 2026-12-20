const sendMail = jest.fn().mockResolvedValue({ messageId: 'id-1' });
jest.mock('nodemailer', () => ({ createTransport: () => ({ sendMail }) }));
jest.mock('../../config/config', () => ({ Config: class {}, getConfig: () => ({ LANGUAGES: 'ru,en' }) }));

import { Config } from '../../config/config';
import { I18nService } from '../../i18n/i18n.service';
import { SendMailRequestModel } from '../models/send-mail.request.model';
import { SendMailService } from './send-mail.service';

describe('SendMailService', () => {
  const config = {
    FEATURE_SEND_MAIL: 'YES',
    MAIL_SENDER_NAME: 'Calendar',
    MAIL_SENDER_ADDRESS: 'calendar@example.com',
  };
  const service = new SendMailService(config as Config, new I18nService());
  const data: SendMailRequestModel = {
    address: ['a@example.com', 'b@example.com'],
    author: 'Иванов Иван',
    user: 'Петрова Мария',
    status: 'Отпуск',
    comment: '',
    date: '2026-12-21',
    dateEnd: '2026-12-27',
    language: 'ru',
  };

  beforeEach(() => sendMail.mockClear());

  it('sends a translated message for a period', async () => {
    await expect(service.sendMail(data)).resolves.toBe('id-1');

    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'a@example.com,b@example.com',
        subject: 'Изменение присутствия',
        html:
          'Пользователь Иванов Иван изменил присутсвие c <b>21.12.2026</b> по <b>27.12.2026</b> ' +
          'для Петрова Мария на <u>Отпуск</u>',
      })
    );
  });

  it('appends the comment to a single-day message', async () => {
    await service.sendMail({ ...data, dateEnd: undefined, comment: 'Работаю из дома' });

    expect(sendMail.mock.calls[0][0].html).toBe(
      'Пользователь Иванов Иван изменил присутсвие на <b>21.12.2026</b> для Петрова Мария на <u>Отпуск</u>' +
        '<br><br>Работаю из дома'
    );
  });

  it("writes in the recipients' language", async () => {
    await service.sendMail({
      ...data,
      author: 'Ivan Ivanov',
      user: 'Maria Petrova',
      status: 'Vacation',
      language: 'en',
    });

    expect(sendMail.mock.calls[0][0].subject).toBe('Presence changed');
    expect(sendMail.mock.calls[0][0].html).toContain('from <b>21.12.2026</b>');
  });

  it('does nothing when mail is turned off', async () => {
    const off = new SendMailService({ ...config, FEATURE_SEND_MAIL: 'NO' } as Config, new I18nService());
    await off.sendMail(data);
    expect(sendMail).not.toHaveBeenCalled();
  });
});
