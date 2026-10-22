// A starter list — extend as needed. For production-scale disposable-domain
// detection, consider pulling a maintained public list (e.g. disposable-email-domains
// npm package) instead of hand-maintaining this.
const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  'guerrillamail.com',
  '10minutemail.com',
  'throwawaymail.com',
  'yopmail.com',
  'fakeinbox.com',
  'trashmail.com',
  'getnada.com',
]);

const ROLE_LOCAL_PARTS = new Set([
  'admin',
  'administrator',
  'support',
  'info',
  'contact',
  'sales',
  'noreply',
  'no-reply',
  'postmaster',
  'webmaster',
  'help',
  'billing',
  'abuse',
]);

// Common providers used for typo-suggestion against near-misses.
const COMMON_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'aol.com',
  'protonmail.com',
];

function isDisposable(domain) {
  return DISPOSABLE_DOMAINS.has(domain.toLowerCase());
}

function isRoleAccount(localPart) {
  return ROLE_LOCAL_PARTS.has(localPart.toLowerCase());
}

// Simple Levenshtein distance for typo suggestions (e.g. gmial.com -> gmail.com)
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function suggestDomain(domain) {
  let best = null;
  let bestDist = Infinity;
  for (const candidate of COMMON_DOMAINS) {
    if (candidate === domain) return null; // already correct
    const dist = levenshtein(domain, candidate);
    if (dist < bestDist) {
      bestDist = dist;
      best = candidate;
    }
  }
  // Only suggest for close typos, not wildly different domains
  return bestDist > 0 && bestDist <= 2 ? best : null;
}

module.exports = { isDisposable, isRoleAccount, suggestDomain };
