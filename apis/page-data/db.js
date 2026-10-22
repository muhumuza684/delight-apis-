const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'scraping.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS scrape_cache (
    url TEXT PRIMARY KEY,
    result TEXT NOT NULL,   -- JSON string of the extracted data
    scraped_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = db;
