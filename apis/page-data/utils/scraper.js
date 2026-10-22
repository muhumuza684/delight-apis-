const axios = require('axios');
const cheerio = require('cheerio');

const TIMEOUT_MS = parseInt(process.env.SCRAPE_TIMEOUT_MS || '10000', 10);
const USER_AGENT = process.env.SCRAPE_USER_AGENT || 'BrytMaTech-ScraperAPI/1.0 (+https://example.com/bot-info)';

async function scrape(url, { selectors } = {}) {
  const response = await axios.get(url, {
    timeout: TIMEOUT_MS,
    maxContentLength: 5 * 1024 * 1024, // 5MB cap
    headers: { 'User-Agent': USER_AGENT },
  });

  const $ = cheerio.load(response.data);

  const result = {
    url,
    status_code: response.status,
    title: $('title').first().text().trim() || null,
    meta_description: $('meta[name="description"]').attr('content') || null,
    headings: {
      h1: $('h1').map((i, el) => $(el).text().trim()).get().filter(Boolean),
      h2: $('h2').map((i, el) => $(el).text().trim()).get().filter(Boolean),
    },
    links: $('a[href]')
      .map((i, el) => ({ text: $(el).text().trim(), href: $(el).attr('href') }))
      .get()
      .filter((l) => l.href)
      .slice(0, 100), // cap to avoid huge payloads on link-heavy pages
    word_count: $('body').text().trim().split(/\s+/).filter(Boolean).length,
  };

  // Optional custom CSS selectors, e.g. { "price": ".product-price", "sku": "#sku" }
  if (selectors && typeof selectors === 'object') {
    result.custom = {};
    for (const [key, selector] of Object.entries(selectors)) {
      result.custom[key] = $(selector).first().text().trim() || null;
    }
  }

  return result;
}

module.exports = { scrape };
