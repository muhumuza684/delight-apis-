const express = require('express');
const { db } = require('../db');
const apiKeyAuth = require('../middleware/apiKeyAuth');
const { validateAgainstSchema, decodeRow } = require('../utils/validate');

/**
 * Builds a fully working REST router for one resource, purely from its
 * schema definition. This is the entire value of this template: add a
 * resource to schema.json, restart, and you have GET/POST/PUT/DELETE for it
 * with validation — zero hand-written route code required.
 */
function buildCrudRouter(resource, def) {
  const router = express.Router();
  const fieldNames = Object.keys(def.fields);
  const allColumns = ['id', ...fieldNames, 'created_at', 'updated_at'];

  // GET / - list with pagination and simple field=value filtering
  router.get('/', apiKeyAuth, (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const offset = (page - 1) * limit;

    const filters = [];
    const params = [];
    for (const field of fieldNames) {
      if (req.query[field] !== undefined) {
        filters.push(`${field} = ?`);
        params.push(req.query[field]);
      }
    }
    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    const total = db.prepare(`SELECT COUNT(*) as count FROM ${resource} ${whereClause}`).get(...params).count;
    const rows = db
      .prepare(`SELECT * FROM ${resource} ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(...params, limit, offset);

    res.json({
      data: rows.map((r) => decodeRow(r, def.fields)),
      pagination: { page, limit, total, total_pages: Math.ceil(total / limit) },
    });
  });

  // GET /:id
  router.get('/:id', apiKeyAuth, (req, res) => {
    const row = db.prepare(`SELECT * FROM ${resource} WHERE id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ error: `${resource} not found` });
    res.json(decodeRow(row, def.fields));
  });

  // POST / - create
  router.post('/', apiKeyAuth, express.json(), (req, res) => {
    const { valid, errors, data } = validateAgainstSchema(def.fields, req.body);
    if (!valid) return res.status(400).json({ error: 'Validation failed', details: errors });

    const cols = Object.keys(data);
    const placeholders = cols.map(() => '?').join(', ');
    const result = db
      .prepare(`INSERT INTO ${resource} (${cols.join(', ')}) VALUES (${placeholders})`)
      .run(...cols.map((c) => data[c]));

    const row = db.prepare(`SELECT * FROM ${resource} WHERE id = ?`).get(result.lastInsertRowid);
    res.status(201).json(decodeRow(row, def.fields));
  });

  // PATCH /:id - partial update
  router.patch('/:id', apiKeyAuth, express.json(), (req, res) => {
    const existing = db.prepare(`SELECT * FROM ${resource} WHERE id = ?`).get(req.params.id);
    if (!existing) return res.status(404).json({ error: `${resource} not found` });

    const { valid, errors, data } = validateAgainstSchema(def.fields, req.body, { partial: true });
    if (!valid) return res.status(400).json({ error: 'Validation failed', details: errors });
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update' });
    }

    const setClause = Object.keys(data).map((c) => `${c} = ?`).join(', ');
    db.prepare(`UPDATE ${resource} SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(
      ...Object.values(data),
      req.params.id
    );

    const row = db.prepare(`SELECT * FROM ${resource} WHERE id = ?`).get(req.params.id);
    res.json(decodeRow(row, def.fields));
  });

  // DELETE /:id
  router.delete('/:id', apiKeyAuth, (req, res) => {
    const result = db.prepare(`DELETE FROM ${resource} WHERE id = ?`).run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: `${resource} not found` });
    res.status(204).send();
  });

  return router;
}

module.exports = buildCrudRouter;
