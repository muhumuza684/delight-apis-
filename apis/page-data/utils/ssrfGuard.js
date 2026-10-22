const dns = require('dns').promises;
const net = require('net');
const { URL } = require('url');

const PRIVATE_IP_PATTERNS = [
  /^127\./, /^10\./, /^192\.168\./, /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\.0\.0\.0$/, /^::1$/,
];

const BLOCKED_HOSTNAMES = new Set(['localhost', 'metadata.google.internal']);

/**
 * Guards against SSRF (server-side request forgery): a scraping API that
 * blindly fetches any URL a client provides can be tricked into hitting
 * internal services (cloud metadata endpoints, internal admin panels, etc).
 * This resolves the hostname and rejects private/internal IP ranges before
 * the real request is made.
 */
async function assertSafeUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only http/https URLs are allowed');
  }
  if (BLOCKED_HOSTNAMES.has(parsed.hostname.toLowerCase())) {
    throw new Error('Requests to this host are not allowed');
  }

  let addresses;
  if (net.isIP(parsed.hostname)) {
    // Hostname is already a literal IP address — check it directly, no DNS needed.
    addresses = [parsed.hostname];
  } else {
    try {
      addresses = await dns.resolve4(parsed.hostname).catch(() => dns.resolve6(parsed.hostname));
    } catch {
      throw new Error('Could not resolve hostname');
    }
  }

  for (const addr of addresses) {
    if (PRIVATE_IP_PATTERNS.some((pattern) => pattern.test(addr))) {
      throw new Error('Requests to private/internal IP addresses are not allowed');
    }
  }

  return parsed;
}

module.exports = { assertSafeUrl };
