// Job positions, subdivisions, offices and skills get text per language: a plain string
// becomes { ru: <string> }. Projects keep a single name.
const FIELDS = {
  jobpositions: ['name'],
  subdivisions: ['name'],
  projectoffices: ['name'],
  skills: ['name', 'hint'],
};

module.exports = {
  async up(db) {
    for (const [collection, fields] of Object.entries(FIELDS)) {
      for (const field of fields) {
        await db
          .collection(collection)
          .updateMany({ [field]: { $type: 'string' } }, [{ $set: { [field]: { ru: `$${field}` } } }]);
      }
    }
  },

  // Keeps the Russian text; other translations are lost.
  async down(db) {
    for (const [collection, fields] of Object.entries(FIELDS)) {
      for (const field of fields) {
        await db
          .collection(collection)
          .updateMany({ [field]: { $type: 'object' } }, [{ $set: { [field]: `$${field}.ru` } }]);
      }
    }
  },
};
