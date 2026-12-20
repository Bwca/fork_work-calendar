import { ApiProperty } from '@nestjs/swagger';

import { LocalizedText } from '../../i18n/localized-text';

/** Body of POST/PUT on dictionary endpoints. Translatable dictionaries take `names`. */
export class DictionaryInputDto {
  @ApiProperty({ required: false })
  _id?: string;

  @ApiProperty({ required: false, description: 'For projects; for other dictionaries it counts as the Russian name' })
  name?: string;

  @ApiProperty({ required: false, type: Object, example: { ru: '<Russian name>', en: 'Developer' } })
  names?: LocalizedText;
}
