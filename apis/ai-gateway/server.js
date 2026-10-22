require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const chatRoutes = require('./routes/chat');
const usageRoutes = require('./routes/usage');
const adminRoutes = require('./routes/admin');
const { MOCK_MODE } = require('./utils/openaiClient');

const app = express();
const PORT = process.env.PORT || 4002;

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.get('/health', (req, res) =>
  res.json({ status: 'ok', service: 'ai-wrapper-api', mockMode: MOCK_MODE })
);

app.use('/v1/chat', chatRoutes);
app.use('/v1', usageRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () =>
  console.log(`AI-wrapper API running on port ${PORT} (MOCK_MODE=${MOCK_MODE})`)
);
