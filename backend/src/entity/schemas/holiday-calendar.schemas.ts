import { Schema } from 'mongoose';

/** A date that differs from the calendar's normal week. */
const HolidayDaySchema = new Schema(
  {
    /** YYYY-MM-DD */
    date: String,
    /** HOLIDAY (day off), SHORT (shortened working day) or WORKING (working day on a weekend) */
    type: String,
    /** Name per language code, e.g. a holiday's name */
    name: { type: Map, of: String },
  },
  { _id: false }
);

/** Days off and special working days; offices point to the calendar their people follow. */
export const HolidayCalendarSchema = new Schema({
  name: { type: Map, of: String },
  /** Used by people whose office has no calendar */
  isDefault: Boolean,
  /** ISO weekdays that are days off every week (1 = Monday ... 7 = Sunday) */
  weekendDays: [Number],
  /** Where the days were last filled from, e.g. { provider: 'canada-holidays', region: 'QC' } */
  source: { provider: String, region: String },
  days: [HolidayDaySchema],
});
