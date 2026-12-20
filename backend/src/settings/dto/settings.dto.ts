import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class SettingsDto {
  @Expose()
  @ApiProperty()
  FEATURE_AUTH_TYPE: 'PASSWORD' | 'LDAP';

  @Expose()
  @ApiProperty()
  FEATURE_AVATAR_SOURCE: 'NO' | 'CONFLUENCE';

  @Expose()
  @ApiProperty()
  FEATURE_FILE_STORAGE: 'NO' | 'YES';

  @Expose()
  @ApiProperty()
  MAIL_POSTFIX: string;

  @Expose()
  @ApiProperty()
  PRINT_COMPANY_NAME: string;

  @Expose()
  @ApiProperty()
  PRINT_HEAD_MANAGER_NAME: string;

  @Expose()
  @ApiProperty()
  PRINT_HEAD_MANAGER_POSITION: string;

  @Expose()
  @ApiProperty()
  FEATURE_WEB_PUSH: 'NO' | 'YES';

  @Expose()
  @ApiProperty()
  PUSH_PUBLIC_KEY: string;

  @Expose()
  @ApiProperty()
  LOGO_NAME: string;

  @Expose()
  @ApiProperty()
  TITLE: string;

  @Expose()
  @ApiProperty({ description: 'Language codes of this deployment (LANGUAGES)' })
  LANGUAGES: string[];

  @Expose()
  @ApiProperty({ description: 'Fallback language, one of LANGUAGES (DEFAULT_LANGUAGE)' })
  DEFAULT_LANGUAGE: string;
}
