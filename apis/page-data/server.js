require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const scrapeRoutes = require('./routes/scrape');

const app = express();
const PORT = process.env.PORT || 4009;

app.use(helmet());
app.use(cors());

// Scraping is heavier than most endpoints — tighter default rate limit.
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use(limiter);

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'scraping-api' }));

app.use('/scrape', scrapeRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => console.log(`Scraping API running on port ${PORT}`));
