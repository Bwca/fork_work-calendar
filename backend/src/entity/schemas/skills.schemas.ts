import { Schema } from 'mongoose';

export const SkillsSchema = new Schema({
  // Text per language code.
  name: { type: Map, of: String },
  hint: { type: Map, of: String },
  logoName: String,
});
