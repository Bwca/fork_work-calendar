import { Schema } from 'mongoose';

export const SkillsSchema = new Schema({
  // Text per language: { ru, en }.
  name: { ru: String, en: String },
  hint: { ru: String, en: String },
  logoName: String,
});
