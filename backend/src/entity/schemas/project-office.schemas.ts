import { Schema } from 'mongoose';

// Name per language code; the default language is required (see dictionary-base.controller.ts).
export const ProjectOfficeSchema = new Schema({
  name: { type: Map, of: String },
  /** The holiday calendar this office's people follow; none means the default calendar */
  holidayCalendar: { type: Schema.Types.ObjectId, ref: 'HolidayCalendars' },
});
