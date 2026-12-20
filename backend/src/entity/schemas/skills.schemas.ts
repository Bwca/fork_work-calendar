import { Schema } from 'mongoose';

export const SkillsSchema = new Schema({
  // Text per language: { ru, en }.
  name: { type: Map, of: String },
  hint: { type: Map, of: String },
  logoName: String,
});
