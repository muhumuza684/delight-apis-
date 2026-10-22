const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const apiKeyAuth = require('../middleware/apiKeyAuth');
const { assertSafeUrl } = require('../utils/ssrfGuard');
const { scrape } = require('../utils/scraper');

const router = express.Router();
router.use(express.json());

const CACHE_TTL_MINUTES = parseInt(process.env.CACHE_TTL_MINUTES || '60', 10);

router.post(
  '/',
  apiKeyAuth,
  [
    body('url').isURL({ require_protocol: true, require_tld: false }).withMessage('A valid URL with http:// or https:// is required'),
    body('selectors').optional().isObject(),
    body('force_refresh').optional().isBoolean(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { url, selectors, force_refresh } = req.body;

    if (!force_refresh) {
      const cached = db.prepare('SELECT * FROM scrape_cache WHERE url = ?').get(url);
      if (cached) {
        const ageMinutes = (Date.now() - new Date(cached.scraped_at).getTime()) / 1000 / 60;
        if (ageMinutes < CACHE_TTL_MINUTES) {
          return res.json({ ...JSON.parse(cached.result), cached: true, scraped_at: cached.scraped_at });
        }
      }
    }

    try {
      await assertSafeUrl(url); // SSRF protection — must pass before any real request
      const result = await scrape(url, { selectors });

      db.prepare(`
        INSERT INTO scrape_cache (url, result, scraped_at) VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(url) DO UPDATE SET result = excluded.result, scraped_at = CURRENT_TIMESTAMP
      `).run(url, JSON.stringify(result));

      res.json({ ...result, cached: false });
    } catch (err) {
      const status = err.message.includes('not allowed') || err.message.includes('Invalid URL') ? 400 : 502;
      res.status(status).json({ error: 'Scrape failed', detail: err.message });
    }
  }
);

module.exports = router;
