// Job positions, subdivisions, offices and skills get text per language: a plain string becomes
// { <DEFAULT_LANGUAGE>: <string> }, since existing data is in the deployment's main language.
// Projects keep a single name.
const dotenv = require('dotenv');
const fs = require('fs');

/** DEFAULT_LANGUAGE (or the first of LANGUAGES) from the same env file as the backend. */
function defaultLanguage() {
  const env = dotenv.parse(fs.readFileSync(`./environments/${process.env.NODE_ENV || 'dev'}.env`));
  const language = (env.DEFAULT_LANGUAGE || (env.LANGUAGES || '').split(',')[0] || '').trim().toLowerCase();
  if (!language) {
    throw new Error('Set LANGUAGES (and optionally DEFAULT_LANGUAGE) in the env file before migrating');
  }
  return language;
}

const FIELDS = {
  jobpositions: ['name'],
  subdivisions: ['name'],
  projectoffices: ['name'],
  skills: ['name', 'hint'],
};

module.exports = {
  async up(db) {
    const language = defaultLanguage();
    for (const [collection, fields] of Object.entries(FIELDS)) {
      for (const field of fields) {
        await db
          .collection(collection)
          .updateMany({ [field]: { $type: 'string' } }, [{ $set: { [field]: { [language]: `$${field}` } } }]);
      }
    }
  },

  // Keeps the default language's text; other translations are lost.
  async down(db) {
    const language = defaultLanguage();
    for (const [collection, fields] of Object.entries(FIELDS)) {
      for (const field of fields) {
        await db
          .collection(collection)
          .updateMany({ [field]: { $type: 'object' } }, [{ $set: { [field]: `$${field}.${language}` } }]);
      }
    }
  },
};
