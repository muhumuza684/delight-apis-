const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'analytics.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_name TEXT NOT NULL,
    user_id TEXT,
    properties TEXT,          -- JSON string, arbitrary key/value pairs
    occurred_at TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_events_name_time ON events(event_name, occurred_at);
  CREATE INDEX IF NOT EXISTS idx_events_time ON events(occurred_at);
`);

module.exports = db;
