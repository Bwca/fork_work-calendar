import { Injectable, Logger } from '@nestjs/common';
import { Client, Entry } from 'ldapts';
import * as moment from 'moment';
import { Config } from '../../config/config';
import { UserDto } from '../../profile/dto/user.dto';
import { LoginModel } from '../models/login.model';

@Injectable()
export class LdapService {
  private readonly logger = new Logger('LdapService');

  constructor(private configService: Config) {}

  /**
   * Finds the user with the reader account and checks the password by binding as the user.
   * With add = true (an administrator adds an employee) a successful bind is enough.
   */
  public async auth(credentials: LoginModel, add?: boolean): Promise<UserDto> {
    const client = new Client({ url: this.configService.LDAP_SERVER_URL });

    try {
      await client.bind(this.configService.READER_DOMAIN_NAME, this.configService.READER_PASSWORD);

      const login = `${credentials.username}${this.configService.MAIL_POSTFIX}`;
      const filter = this.configService.LDAP_FILTER.replace(/@login@/g, login);
      const { searchEntries } = await client.search(this.configService.LDAP_SUFFIX, { filter, scope: 'sub' });

      if (!searchEntries.length) {
        throw { user: null };
      }

      const [entry] = searchEntries;

      try {
        await client.bind(entry.dn, credentials.password || '');
      } catch (e) {
        throw { user: null };
      }

      if (!add && !credentials.password) {
        throw { user: null };
      }

      return this.mapToSendOnClient(entry);
    } catch (e) {
      if (e instanceof Error) {
        this.logger.error('Authorization failed', e.stack);
      }
      throw e;
    } finally {
      await client.unbind().catch(() => undefined);
    }
  }

  private mapToSendOnClient(entry: Entry): UserDto {
    const whenCreated = this.getAttribute(entry, 'whenCreated');
    return {
      _id: undefined,
      username: this.getAttribute(entry, 'cn'),
      patronymic: null,
      location: this.getAttribute(entry, 'l'),
      position: this.getAttribute(entry, 'title'),
      whenCreated: moment(whenCreated.substring(0, 8)).format(),
      email: this.getAttribute(entry, 'userPrincipalName'),
      telNumber: this.getAttribute(entry, 'mobile'),
      physicalDeliveryOfficeName: this.getAttribute(entry, 'physicalDeliveryOfficeName'),
      mailNickname: this.getAttribute(entry, 'mailNickname'),
      authType: 'LDAP',
      hasMailing: true,
      isAdmin: false,
      subdivision: null,
      jobPosition: null,
      projectOffice: null,
      projectsNew: null,
      skype: null,
      telegram: null,
      hashPassword: null,
      terminationDate: null,
      lastProjects: null,
      skills: null,
      birthday: null,
      remoteWork: null,
      lastTimeOnline: moment().toISOString(),
      mattermost: null,
      birthdayHideYear: null,
    };
  }

  private getAttribute(entry: Entry, name: string): string {
    const value = entry[name];
    const first = Array.isArray(value) ? value[0] : value;

    if (first === undefined || first === null) {
      return null;
    }

    return Buffer.isBuffer(first) ? first.toString('utf8') : String(first);
  }
}
