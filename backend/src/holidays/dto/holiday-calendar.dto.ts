import { ApiProperty } from '@nestjs/swagger';

import { HOLIDAY_DAY_TYPES, HolidayDayType } from '../../entity/entities/holiday-calendar.entity';
import { LocalizedText } from '../../i18n/localized-text';

export class HolidayDayDto {
  @ApiProperty({ example: '2026-06-24' })
  date: string;

  @ApiProperty({ enum: HOLIDAY_DAY_TYPES })
  type: HolidayDayType;

  @ApiProperty({ required: false, description: "Name in the request's language" })
  name?: string;

  @ApiProperty({ type: Object, required: false, description: 'Name per language code' })
  names?: LocalizedText;
}

export class HolidayCalendarDto {
  @ApiProperty()
  _id: string;

  @ApiProperty({ description: "Name in the request's language; empty for an unnamed default calendar" })
  name: string;

  @ApiProperty({ type: Object })
  names: LocalizedText;

  @ApiProperty()
  isDefault: boolean;

  @ApiProperty({ type: [Number], description: 'ISO weekdays off every week (1 = Monday ... 7 = Sunday)' })
  weekendDays: number[];

  @ApiProperty({ required: false })
  source?: { provider?: string; region?: string };

  @ApiProperty({ type: [String], description: 'Ids of the offices that follow this calendar' })
  offices: string[];

  @ApiProperty({ type: [HolidayDayDto] })
  days: HolidayDayDto[];
}

/** Body of POST and PUT /holiday-calendars/:id; every field is optional on PUT. */
export class HolidayCalendarInputDto {
  @ApiProperty({ type: Object, required: false })
  names?: LocalizedText;

  @ApiProperty({ required: false })
  isDefault?: boolean;

  @ApiProperty({ type: [Number], required: false })
  weekendDays?: number[];
}

/** Body of PUT /holiday-calendars/:id/years/:year: the year's days, replacing the stored ones. */
export class HolidayYearInputDto {
  @ApiProperty({ type: [HolidayDayDto] })
  days: HolidayDayDto[];

  @ApiProperty({ required: false, description: 'Where the days came from, kept to fill later years the same way' })
  source?: { provider?: string; region?: string };
}
