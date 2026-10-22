require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const eventRoutes = require('./routes/events');
const reportRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 4010;

app.use(helmet());
app.use(cors());

// Event ingestion can be high-volume — generous limit for /events, reports stay default.
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 2000 });
app.use(limiter);

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'analytics-api' }));

app.use('/events', eventRoutes);
app.use('/reports', reportRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => console.log(`Analytics API running on port ${PORT}`));
