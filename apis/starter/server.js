const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config/env');
const requestId = require('./middleware/requestId');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const healthRoutes = require('./routes/health');
const exampleRoutes = require('./routes/examples');

const app = express();

// --- Core middleware, in an order that matters ---
app.use(requestId); // must be first — every log line and error after this needs req.id
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(
  morgan(':date[iso] [:res[X-Request-Id]] :method :url :status :response-time ms')
);

const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// --- Routes ---
app.use('/health', healthRoutes);
app.use('/', exampleRoutes); // DELETE this line once you've copied what you need from routes/examples.js

// --- Mount new feature routes above this line as the project grows ---

// --- Error handling — must be last ---
app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(config.port, () =>
  console.log(`${process.env.SERVICE_NAME || 'Mother template'} running on port ${config.port} (${config.nodeEnv})`)
);

// Graceful shutdown — lets in-flight requests finish instead of dropping them.
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => process.exit(0));
});

module.exports = app;
