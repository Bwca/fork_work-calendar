import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

import { localize, LocalizedText, toLocalizedText } from '../../i18n/localized-text';

/** A reference item with a translatable name: `name` in the request's language, `names` for editing. */
export class LocalizedDictionaryDto {
  @Expose()
  // Documents have the `id` virtual; aggregation results only `_id`.
  @Transform(({ obj: src }) => src.id ?? (src._id ? String(src._id) : undefined))
  @ApiProperty({ type: String })
  _id: string;

  @Expose()
  @Transform(({ obj: src }) => localize(src.name))
  @ApiProperty({
    type: String,
    description: "Name in the request's Accept-Language, falling back to the default language",
  })
  name: string;

  @Expose()
  @Transform(({ obj: src }) => toLocalizedText(src.name))
  @ApiProperty({ type: Object, description: 'Text per language code of LANGUAGES' })
  names: LocalizedText;

  /** Offices only: the holiday calendar their people follow (none: the default calendar). */
  @Expose()
  @Transform(({ obj: src }) => (src.holidayCalendar ? String(src.holidayCalendar) : undefined))
  @ApiProperty({ type: String, required: false })
  holidayCalendar?: string;
}
