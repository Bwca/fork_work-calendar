import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { HolidayCalendarEntity } from '../entity/entities/holiday-calendar.entity';
import { localize, toLocalizedText } from '../i18n/localized-text';
import { AdminActionGuard } from '../profile/guards/admin-action.guard';
import {
  HolidayCalendarDto,
  HolidayCalendarInputDto,
  HolidayDayDto,
  HolidayYearInputDto,
} from './dto/holiday-calendar.dto';
import { HolidayCalendarsService } from './services/holiday-calendars.service';

/** Holiday calendars: everyone reads them, administrators change them. */
@ApiBearerAuth()
@ApiTags('Holiday calendars')
@Controller('holiday-calendars')
export class HolidayCalendarsController {
  constructor(private service: HolidayCalendarsService) {}

  @Get()
  async getAll(): Promise<HolidayCalendarDto[]> {
    const [calendars, offices] = await Promise.all([this.service.getAll(), this.service.officesByCalendar()]);
    return calendars
      .map((calendar) => toDto(calendar, offices.get(calendar.id) ?? []))
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.name.localeCompare(b.name));
  }

  @Post()
  @UseGuards(AdminActionGuard)
  async create(@Body() input: HolidayCalendarInputDto): Promise<HolidayCalendarDto> {
    return this.withOffices(await this.service.create(input));
  }

  @Put(':id')
  @UseGuards(AdminActionGuard)
  async update(@Param('id') id: string, @Body() input: HolidayCalendarInputDto): Promise<HolidayCalendarDto> {
    return this.withOffices(await this.service.update(id, input));
  }

  @Delete(':id')
  @UseGuards(AdminActionGuard)
  async delete(@Param('id') id: string): Promise<void> {
    await this.service.delete(id);
  }

  @Put(':id/days/:date')
  @UseGuards(AdminActionGuard)
  async setDay(
    @Param('id') id: string,
    @Param('date') date: string,
    @Body() day: Partial<HolidayDayDto>
  ): Promise<HolidayCalendarDto> {
    return this.withOffices(await this.service.setDay(id, date, day));
  }

  @Delete(':id/days/:date')
  @UseGuards(AdminActionGuard)
  async clearDay(@Param('id') id: string, @Param('date') date: string): Promise<HolidayCalendarDto> {
    return this.withOffices(await this.service.setDay(id, date, null));
  }

  @Put(':id/years/:year')
  @UseGuards(AdminActionGuard)
  async replaceYear(
    @Param('id') id: string,
    @Param('year') year: string,
    @Body() input: HolidayYearInputDto
  ): Promise<HolidayCalendarDto> {
    return this.withOffices(await this.service.replaceYear(id, Number(year), input?.days, input?.source));
  }

  @Put(':id/offices')
  @UseGuards(AdminActionGuard)
  async setOffices(@Param('id') id: string, @Body() body: { officeIds: string[] }): Promise<HolidayCalendarDto> {
    await this.service.setOffices(id, body?.officeIds);
    return this.withOffices(await this.service.getById(id));
  }

  private async withOffices(calendar: HolidayCalendarEntity): Promise<HolidayCalendarDto> {
    const offices = await this.service.officesByCalendar();
    return toDto(calendar, offices.get(calendar.id) ?? []);
  }
}

function toDto(calendar: HolidayCalendarEntity, offices: string[]): HolidayCalendarDto {
  return {
    _id: calendar.id,
    name: localize(calendar.name),
    names: toLocalizedText(calendar.name),
    isDefault: !!calendar.isDefault,
    weekendDays: [...(calendar.weekendDays ?? [])],
    source: calendar.source?.provider
      ? { provider: calendar.source.provider, region: calendar.source.region }
      : undefined,
    offices,
    days: (calendar.days ?? []).map((day) => {
      const names = toLocalizedText(day.name);
      return {
        date: day.date,
        type: day.type,
        ...(Object.keys(names).length && { name: localize(names), names }),
      };
    }),
  };
}
