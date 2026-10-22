const dns = require('dns').promises;
const db = require('../db');

const CACHE_TTL_HOURS = 24;

async function hasMxRecord(domain) {
  const cached = db.prepare('SELECT * FROM mx_cache WHERE domain = ?').get(domain);
  if (cached) {
    const ageHours = (Date.now() - new Date(cached.checked_at).getTime()) / 1000 / 60 / 60;
    if (ageHours < CACHE_TTL_HOURS) {
      return !!cached.has_mx;
    }
  }

  let hasMx = false;
  try {
    const records = await dns.resolveMx(domain);
    hasMx = records && records.length > 0;
  } catch (err) {
    hasMx = false; // NXDOMAIN, no MX records, or DNS failure all mean "not deliverable"
  }

  db.prepare(`
    INSERT INTO mx_cache (domain, has_mx, checked_at) VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(domain) DO UPDATE SET has_mx = excluded.has_mx, checked_at = CURRENT_TIMESTAMP
  `).run(domain, hasMx ? 1 : 0);

  return hasMx;
}

module.exports = { hasMxRecord };
