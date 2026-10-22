const Database = require('better-sqlite3');
const path = require('path');
const { loadSchema, sqlTypeFor } = require('./utils/schemaLoader');

const db = new Database(path.join(__dirname, 'crud_data.db'));
const schema = loadSchema();

for (const [resource, def] of Object.entries(schema)) {
  const columns = Object.entries(def.fields)
    .map(([field, fieldDef]) => `${field} ${sqlTypeFor(fieldDef.type)}`)
    .join(', ');

  db.exec(`
    CREATE TABLE IF NOT EXISTS ${resource} (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ${columns},
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

module.exports = { db, schema };
