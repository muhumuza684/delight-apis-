# Data/Scraping API (Template #9 — Bryt Ma Tech UG)

Fetches a URL and extracts structured content: title, meta description,
headings, links, word count, plus optional custom CSS selectors for
site-specific fields (e.g. a product price). Includes response caching and
SSRF protection.

Stack: Node.js, Express, SQLite, axios, cheerio.

## ⚠️ Use responsibly
Scraping carries real legal/ethical obligations that sit with whoever deploys
this, not with the code itself:
- Respect the target site's `robots.txt` and Terms of Service.
- Don't scrape content behind a login/paywall you don't have rights to access.
- Don't use this to republish copyrighted content wholesale — extraction for
  internal analysis (price monitoring, SEO audits, lead research) is a very
  different use case from republishing someone else's content as your own.
- Identify your bot honestly via the `SCRAPE_USER_AGENT` env var rather than
  spoofing a browser to evade blocking — spoofing headers to bypass a site's
  explicit bot-blocking crosses from "scraping" into unauthorized access.

## Setup
```bash
npm install
cp .env.example .env    # set API_KEY, customize SCRAPE_USER_AGENT
node server.js
```

## Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | /health | No | Health check |
| POST | /scrape | `x-api-key` | Fetch a URL, return extracted structured content |

### Request body
```json
{
  "url": "https://example.com/product/123",
  "selectors": { "price": ".product-price", "sku": "#sku-code" },
  "force_refresh": false
}
```
`selectors` is optional — provide CSS selectors for any site-specific fields
you need beyond the generic extraction. `force_refresh` bypasses the cache.

## Built-in protections
- **SSRF guard**: resolves the hostname and rejects requests to localhost,
  `127.0.0.1`, and private IP ranges (`10.x`, `172.16-31.x`, `192.168.x`,
  `169.254.x`) — this prevents a client from tricking your server into
  hitting internal services (a real risk with any "fetch this URL for me" API).
- **Response size cap**: 5MB max per fetched page.
- **Caching**: identical URLs return cached results for `CACHE_TTL_MINUTES`
  (default 60) instead of re-scraping every time — faster for clients, lighter
  load on target sites.

## Customizing per client
- **Rendering JS-heavy sites**: this template uses axios (fetches raw HTML only) — sites that render content client-side with JavaScript won't show that content. For those, swap in Puppeteer or Playwright to render the page first, then parse with cheerio the same way.
- **Structured extraction per client**: the `selectors` field lets each client define their own fields per request — no code changes needed for new use cases per client.
- **Proxy rotation**: for large-scale scraping where a target site rate-limits by IP, add a proxy pool to the axios config.

## Testing
Import `postman_collection.json` into Postman, or:
```bash
curl -X POST http://localhost:4009/scrape \
  -H "Content-Type: application/json" -H "x-api-key: YOUR_KEY" \
  -d '{"url":"https://example.com"}'
```
