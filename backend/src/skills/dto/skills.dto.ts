import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

import { localize, LocalizedText, toLocalizedText } from '../../i18n/localized-text';

export class SkillsDto {
  @Expose()
  @Transform(({ obj: src }) => src.id)
  @ApiProperty()
  _id: string;

  @Expose()
  @ApiProperty()
  logoName: string;

  @Expose()
  @Transform(({ obj: src }) => localize(src.name))
  @ApiProperty({ description: "Name in the request's Accept-Language, falling back to the default language" })
  name: string;

  @Expose()
  @Transform(({ obj: src }) => toLocalizedText(src.name))
  @ApiProperty({ type: Object })
  names: LocalizedText;

  @Expose()
  @Transform(({ obj: src }) => localize(src.hint))
  @ApiProperty()
  hint: string;

  @Expose()
  @Transform(({ obj: src }) => toLocalizedText(src.hint))
  @ApiProperty({ type: Object })
  hints: LocalizedText;
}

/** Body of POST/PUT /skills. */
export class SkillsInputDto {
  @ApiProperty({ required: false })
  logoName?: string;

  @ApiProperty({ required: false, type: Object, description: 'Text per language code of LANGUAGES' })
  names?: LocalizedText;

  @ApiProperty({ required: false, type: Object })
  hints?: LocalizedText;
}
