require('dotenv').config();

const required = ['API_KEY']; // add more as a client project needs them (JWT_SECRET, DB_URL, etc.)
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  console.error('Copy .env.example to .env and fill in real values before starting.');
  process.exit(1);
}

module.exports = {
  port: process.env.PORT || 4000,
  apiKey: process.env.API_KEY,
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_change_me',
  nodeEnv: process.env.NODE_ENV || 'development',
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 min
    max: parseInt(process.env.RATE_LIMIT_MAX || '300', 10),
  },
};
