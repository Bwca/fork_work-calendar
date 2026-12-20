import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as moment from 'moment';
import { Model } from 'mongoose';

import { HOLIDAY_DAY_TYPES, HolidayCalendarEntity, HolidayDay } from '../../entity/entities/holiday-calendar.entity';
import { ProjectOfficeEntity } from '../../entity/entities/project-office.entity.model';
import { localizedInput, toLocalizedText } from '../../i18n/localized-text';
import { HolidayCalendarInputDto, HolidayDayDto } from '../dto/holiday-calendar.dto';

/** Saturday and Sunday: the weekend of a new calendar until an admin changes it. */
const DEFAULT_WEEKEND = [6, 7];

@Injectable()
export class HolidayCalendarsService {
  constructor(
    @InjectModel('HolidayCalendars') private readonly calendars: Model<HolidayCalendarEntity>,
    @InjectModel('ProjectOffice') private readonly offices: Model<ProjectOfficeEntity>
  ) {}

  /** Every calendar; creates an empty default one first if there is none, so weekends always show. */
  async getAll(): Promise<HolidayCalendarEntity[]> {
    if (!(await this.calendars.exists({}))) {
      await this.calendars.create({ name: {}, isDefault: true, weekendDays: DEFAULT_WEEKEND, days: [] });
    }
    return this.calendars.find().exec();
  }

  async getById(id: string): Promise<HolidayCalendarEntity> {
    const calendar = await this.calendars
      .findById(id)
      .exec()
      .catch(() => null);
    if (!calendar) {
      throw new NotFoundException('Holiday calendar not found');
    }
    return calendar;
  }

  /** Office ids per calendar id. */
  async officesByCalendar(): Promise<Map<string, string[]>> {
    const result = new Map<string, string[]>();
    for (const office of await this.offices.find({ holidayCalendar: { $ne: null } }).exec()) {
      const key = String(office.holidayCalendar);
      result.set(key, [...(result.get(key) ?? []), String(office._id)]);
    }
    return result;
  }

  async create(input: HolidayCalendarInputDto): Promise<HolidayCalendarEntity> {
    const isFirst = !(await this.calendars.exists({}));
    const calendar = await this.calendars.create({
      name: localizedInput(input.names, 'names'),
      isDefault: isFirst,
      weekendDays: input.weekendDays ? validWeekendDays(input.weekendDays) : DEFAULT_WEEKEND,
      days: [],
    });
    if (input.isDefault && !isFirst) {
      return this.update(calendar.id, { isDefault: true });
    }
    return calendar;
  }

  async update(id: string, input: HolidayCalendarInputDto): Promise<HolidayCalendarEntity> {
    const calendar = await this.getById(id);
    if (input.names !== undefined) {
      calendar.set('name', localizedInput(input.names, 'names'));
    }
    if (input.weekendDays !== undefined) {
      calendar.weekendDays = validWeekendDays(input.weekendDays);
    }
    if (input.isDefault) {
      // Exactly one default: making one default unsets the others. Unsetting it is not possible.
      await this.calendars.updateMany({ _id: { $ne: calendar._id } }, { isDefault: false });
      calendar.isDefault = true;
    }
    return calendar.save();
  }

  /** Deletes a calendar; its offices fall back to the default one. The default can only go last. */
  async delete(id: string): Promise<void> {
    const calendar = await this.getById(id);
    if (calendar.isDefault && (await this.calendars.countDocuments()) > 1) {
      throw new BadRequestException('Make another calendar the default before deleting this one');
    }
    await this.offices.updateMany({ holidayCalendar: calendar._id }, { $unset: { holidayCalendar: 1 } });
    await calendar.deleteOne();
  }

  /** Sets (or, with type null, clears) one day. */
  async setDay(id: string, date: string, input: Partial<HolidayDayDto> | null): Promise<HolidayCalendarEntity> {
    const calendar = await this.getById(id);
    const day = input ? validDay({ ...input, date }) : null;
    if (!day) {
      validDate(date);
    }
    const days = calendar.days.map(plainDay).filter((d) => d.date !== date);
    calendar.set('days', sortDays(day ? [...days, day] : days));
    return calendar.save();
  }

  /** Replaces one year's days, e.g. after an import. */
  async replaceYear(
    id: string,
    year: number,
    input: HolidayDayDto[],
    source?: { provider?: string; region?: string }
  ): Promise<HolidayCalendarEntity> {
    if (!Number.isInteger(year) || year < 1900 || year > 2200) {
      throw new BadRequestException('year must be a year number');
    }
    const calendar = await this.getById(id);
    const days = (input ?? []).map(validDay);
    const outside = days.find((day) => !day.date.startsWith(`${year}-`));
    if (outside) {
      throw new BadRequestException(`${outside.date} is not in ${year}`);
    }
    const unique = new Map(days.map((day) => [day.date, day]));
    const kept = calendar.days.map(plainDay).filter((day) => !day.date.startsWith(`${year}-`));
    calendar.set('days', sortDays([...kept, ...unique.values()]));
    if (source?.provider) {
      calendar.set('source', {
        provider: String(source.provider),
        region: source.region ? String(source.region) : undefined,
      });
    }
    return calendar.save();
  }

  /** Makes exactly these offices follow the calendar; offices that followed it and are not listed fall back to the default. */
  async setOffices(id: string, officeIds: string[]): Promise<void> {
    const calendar = await this.getById(id);
    const ids = Array.isArray(officeIds) ? officeIds.map(String) : [];
    await this.offices.updateMany(
      { holidayCalendar: calendar._id, _id: { $nin: ids } },
      { $unset: { holidayCalendar: 1 } }
    );
    await this.offices.updateMany({ _id: { $in: ids } }, { holidayCalendar: calendar._id });
  }
}

function validDate(date: string): string {
  if (typeof date !== 'string' || !moment(date, 'YYYY-MM-DD', true).isValid()) {
    throw new BadRequestException(`date must be YYYY-MM-DD: ${date}`);
  }
  return date;
}

function validDay(input: Partial<HolidayDayDto>): HolidayDay {
  if (!HOLIDAY_DAY_TYPES.includes(input?.type)) {
    throw new BadRequestException(`type must be one of ${HOLIDAY_DAY_TYPES.join(', ')}`);
  }
  const names = input.names ? localizedInput(input.names, 'names', false) : {};
  return { date: validDate(input.date), type: input.type, ...(Object.keys(names).length && { name: names }) };
}

function validWeekendDays(days: number[]): number[] {
  const result = [...new Set((Array.isArray(days) ? days : []).map(Number))].sort();
  if (result.some((day) => !Number.isInteger(day) || day < 1 || day > 7)) {
    throw new BadRequestException('weekendDays must be ISO weekdays from 1 (Monday) to 7 (Sunday)');
  }
  return result;
}

/** A stored day as a plain object (subdocuments hold the name as a Mongoose Map). */
function plainDay(day: HolidayDay): HolidayDay {
  const name = toLocalizedText(day.name);
  return { date: day.date, type: day.type, ...(Object.keys(name).length && { name }) };
}

function sortDays(days: HolidayDay[]): HolidayDay[] {
  return [...days].sort((a, b) => a.date.localeCompare(b.date));
}
