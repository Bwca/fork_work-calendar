import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

import { localize, LocalizedText, toLocalizedText } from '../../i18n/localized-text';

/** A reference item with a translatable name: `name` in the request's language, `names` for editing. */
export class LocalizedDictionaryDto {
  @Expose()
  @Transform(({ obj: src }) => src.id)
  @ApiProperty({ type: String })
  _id: string;

  @Expose()
  @Transform(({ obj: src }) => localize(src.name))
  @ApiProperty({ type: String, description: "Name in the request's Accept-Language, falling back to Russian" })
  name: string;

  @Expose()
  @Transform(({ obj: src }) => toLocalizedText(src.name))
  @ApiProperty({ type: Object, example: { ru: '<Russian name>', en: 'Developer' } })
  names: LocalizedText;
}
