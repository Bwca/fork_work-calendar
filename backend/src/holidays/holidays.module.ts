import { Module } from '@nestjs/common';

import { EntityModule } from '../entity/entity.module';
import { ProfileModule } from '../profile/profile.module';
import { HolidayCalendarsController } from './holiday-calendars.controller';
import { HolidayCalendarsService } from './services/holiday-calendars.service';

@Module({
  // ProfileModule exports AdminActionGuard and the TokenService it needs.
  imports: [EntityModule, ProfileModule],
  controllers: [HolidayCalendarsController],
  providers: [HolidayCalendarsService],
})
export class HolidaysModule {}
