require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const setupRoutes = require('./routes/setup');
const bookingRoutes = require('./routes/bookings');

const app = express();
const PORT = process.env.PORT || 4008;

app.use(helmet());
app.use(cors());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
app.use(limiter);

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'booking-api' }));

app.use('/', setupRoutes);        // /resources, /services
app.use('/bookings', bookingRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => console.log(`Booking API running on port ${PORT}`));
