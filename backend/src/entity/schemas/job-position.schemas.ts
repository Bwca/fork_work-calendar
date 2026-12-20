import { Schema } from 'mongoose';

// Name per language code; the default language is required (see dictionary-base.controller.ts).
export const JobPositionSchema = new Schema({ name: { type: Map, of: String } });
