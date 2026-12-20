import { BadRequestException } from '@nestjs/common';
import mongoose from 'mongoose';

import { HolidayCalendarSchema } from '../../entity/schemas/holiday-calendar.schemas';
import { HolidayCalendarsService } from './holiday-calendars.service';

// A Canadian deployment: English and French, English by default.
jest.mock('../../config/config', () => ({ getConfig: () => ({ LANGUAGES: 'en,fr' }) }));

const Calendar = mongoose.model('HolidayCalendarsSpec', HolidayCalendarSchema);

/** An unsaved calendar document whose save() resolves to itself, and a service around it. */
function setup(days: object[] = [], isDefault = false, count = 1) {
  const doc = new Calendar({ name: { en: 'Ontario' }, isDefault, weekendDays: [6, 7], days });
  jest.spyOn(doc, 'save').mockImplementation(async () => doc);
  jest.spyOn(doc, 'deleteOne').mockImplementation((() => Promise.resolve(doc)) as never);
  const calendars = {
    findById: jest.fn(() => ({ exec: async () => doc })),
    updateMany: jest.fn(async () => ({})),
    countDocuments: jest.fn(async () => count),
  };
  const offices = { updateMany: jest.fn(async () => ({})) };
  const service = new HolidayCalendarsService(calendars as never, offices as never);
  const plain = () => doc.toObject({ flattenMaps: true }).days;
  return { doc, calendars, offices, service, plain };
}

describe('HolidayCalendarsService', () => {
  it('sets a day, keeping configured languages only, and clears it', async () => {
    const { service, plain } = setup([{ date: '2026-12-25', type: 'HOLIDAY' }]);
    await service.setDay('id', '2026-08-03', { type: 'HOLIDAY', names: { en: 'Civic Holiday', de: 'x' } });
    expect(plain()).toEqual([
      { date: '2026-08-03', type: 'HOLIDAY', name: { en: 'Civic Holiday' } },
      { date: '2026-12-25', type: 'HOLIDAY' },
    ]);
    await service.setDay('id', '2026-08-03', null);
    expect(plain()).toEqual([{ date: '2026-12-25', type: 'HOLIDAY' }]);
  });

  it('rejects bad dates and types', async () => {
    const { service } = setup();
    await expect(service.setDay('id', '2026-02-30', { type: 'HOLIDAY' })).rejects.toThrow(BadRequestException);
    await expect(service.setDay('id', '2026-02-03', { type: 'NAP' as never })).rejects.toThrow(BadRequestException);
    await expect(service.setDay('id', 'tomorrow', null)).rejects.toThrow(BadRequestException);
  });

  it('replaces only the given year and records the source', async () => {
    const { service, plain, doc } = setup([
      { date: '2025-12-25', type: 'HOLIDAY' },
      { date: '2026-01-01', type: 'HOLIDAY' },
    ]);
    await service.replaceYear(
      'id',
      2026,
      [
        { date: '2026-07-01', type: 'HOLIDAY', names: { en: 'Canada Day', fr: 'Fête du Canada' } },
        { date: '2026-02-16', type: 'HOLIDAY' },
        { date: '2026-02-16', type: 'HOLIDAY' },
      ],
      { provider: 'canada-holidays', region: 'ON' }
    );
    expect(plain().map((d) => d.date)).toEqual(['2025-12-25', '2026-02-16', '2026-07-01']);
    expect(doc.source).toMatchObject({ provider: 'canada-holidays', region: 'ON' });
    await expect(service.replaceYear('id', 2026, [{ date: '2027-01-01', type: 'HOLIDAY' }])).rejects.toThrow(
      '2027-01-01 is not in 2026'
    );
  });

  it('validates weekly days off and keeps one default', async () => {
    const { service, doc, calendars } = setup();
    await service.update('id', { weekendDays: [7, 5, 5] });
    expect([...doc.weekendDays]).toEqual([5, 7]);
    await expect(service.update('id', { weekendDays: [0] })).rejects.toThrow(BadRequestException);
    await service.update('id', { isDefault: true });
    expect(doc.isDefault).toBe(true);
    expect(calendars.updateMany).toHaveBeenCalledWith({ _id: { $ne: doc._id } }, { isDefault: false });
  });

  it('deletes the default calendar only when it is the last one, freeing its offices', async () => {
    const shared = setup([], true, 2);
    await expect(shared.service.delete('id')).rejects.toThrow(BadRequestException);
    const last = setup([], true, 1);
    await last.service.delete('id');
    expect(last.offices.updateMany).toHaveBeenCalledWith(
      { holidayCalendar: last.doc._id },
      { $unset: { holidayCalendar: 1 } }
    );
    expect(last.doc.deleteOne).toHaveBeenCalled();
  });
});
