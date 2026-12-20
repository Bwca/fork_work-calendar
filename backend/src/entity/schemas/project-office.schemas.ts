import { Schema } from 'mongoose';

// Names per language: { ru, en }; ru is required (see dictionary-base.controller.ts).
export const ProjectOfficeSchema = new Schema({ name: { type: Map, of: String } });
