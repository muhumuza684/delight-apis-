const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'email_verification.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS verification_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    code TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    verified INTEGER NOT NULL DEFAULT 0,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS mx_cache (
    domain TEXT PRIMARY KEY,
    has_mx INTEGER NOT NULL,
    checked_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = db;
