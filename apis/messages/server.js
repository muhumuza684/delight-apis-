require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const notificationRoutes = require('./routes/notifications');
const webhookRoutes = require('./routes/webhooks');
const { MOCK_MODE: SMS_MOCK } = require('./providers/smsProvider');
const { MOCK_MODE: EMAIL_MOCK } = require('./providers/emailProvider');

const app = express();
const PORT = process.env.PORT || 4004;

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 500 });
app.use(limiter);

app.get('/health', (req, res) =>
  res.json({ status: 'ok', service: 'notifications-api', smsMock: SMS_MOCK, emailMock: EMAIL_MOCK })
);

app.use('/notifications', notificationRoutes);
app.use('/webhooks', webhookRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => console.log(`Notifications API running on port ${PORT}`));
