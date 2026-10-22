# CRUD/Data API Generator (Template #7 — Bryt Ma Tech UG)

Define a resource in `schema.json`, restart the server, and you have a full
REST API for it — list (with pagination + filtering), get one, create,
partial update, delete — with type validation. No route code to write per
resource.

Stack: Node.js, Express, SQLite.

## Setup
```bash
npm install
cp .env.example .env    # set API_KEY
node server.js
```

## How it works
`schema.json` defines resources and their fields:
```json
{
  "products": {
    "fields": {
      "name": { "type": "string", "required": true },
      "price": { "type": "number", "required": true },
      "in_stock": { "type": "boolean", "required": false, "default": true }
    }
  }
}
```
On startup, the server reads this file, creates a matching SQLite table for
each resource, and mounts a full CRUD router at `/api/<resource>`. Add a new
resource block, restart — it's live. Supported field types: `string`,
`number`, `boolean`.

## Endpoints (generated per resource)

| Method | Route | Description |
|---|---|---|
| GET | /api/:resource?page=&limit=&field=value | List, paginated, optional exact-match filter per field |
| GET | /api/:resource/:id | Get one |
| POST | /api/:resource | Create (validates required fields + types) |
| PATCH | /api/:resource/:id | Partial update |
| DELETE | /api/:resource/:id | Delete |
| GET | /schema | Discover all resources/fields (useful for a frontend to build forms) |
| GET | /health | Health check, lists active resources |

All routes require `x-api-key`, except `/health` and `/schema`.

## Customizing per client
- **This is the entire customization step**: edit `schema.json` to match the client's data model — add resources, add fields, mark fields required, set defaults. No other code changes needed for basic CRUD.
- **Relationships between resources** (e.g. an order belonging to a customer): not built into the generator — for real foreign-key relationships, add a hand-written route that joins tables, or extend `buildCrudRouter.js` to support a `type: "reference"` field.
- **Custom business logic** (e.g. "don't allow price below cost"): add it directly inside `utils/buildCrudRouter.js`'s POST/PATCH handlers, or add a hand-written route alongside the generated ones for that one resource.
- **Auth per resource**: currently one shared `API_KEY` for everything — for per-client or per-resource permissions, swap in the Auth API template's JWT middleware instead of `apiKeyAuth`.

## Testing
Import `postman_collection.json` into Postman, or:
```bash
curl -X POST http://localhost:4007/api/products \
  -H "Content-Type: application/json" -H "x-api-key: YOUR_KEY" \
  -d '{"name":"Solar Charger","price":45000}'

curl "http://localhost:4007/api/products?in_stock=1&page=1&limit=10" \
  -H "x-api-key: YOUR_KEY"
```
