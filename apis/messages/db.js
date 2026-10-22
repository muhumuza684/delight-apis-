const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'notifications.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT UNIQUE NOT NULL,
    channel TEXT NOT NULL,            -- sms | email
    recipient TEXT NOT NULL,          -- phone number or email address
    subject TEXT,                     -- email only
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'queued', -- queued | sent | delivered | failed
    provider_ref TEXT,
    error_detail TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = db;
