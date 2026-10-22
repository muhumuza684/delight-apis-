require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { schema } = require('./db');
const buildCrudRouter = require('./utils/buildCrudRouter');

const app = express();
const PORT = process.env.PORT || 4007;

app.use(helmet());
app.use(cors());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 500 });
app.use(limiter);

app.get('/health', (req, res) =>
  res.json({ status: 'ok', service: 'crud-generator-api', resources: Object.keys(schema) })
);

// GET /schema - lets a client (or Postman) discover what resources/fields exist
app.get('/schema', (req, res) => res.json(schema));

// Mount one generated CRUD router per resource in schema.json — this loop
// is the entire "generator": add a resource to the config, it appears here.
for (const [resource, def] of Object.entries(schema)) {
  app.use(`/api/${resource}`, buildCrudRouter(resource, def));
}

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () =>
  console.log(`CRUD Generator API running on port ${PORT} — resources: ${Object.keys(schema).join(', ')}`)
);
