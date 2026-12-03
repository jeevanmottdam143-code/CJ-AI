const httpError = require('../utils/httpError');

// Fetch JSON from a free public API with a timeout and friendly errors.
async function getJson(url, headers = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'CJ-AI/1.0', Accept: 'application/json', ...headers },
    });
    if (r.status === 404) throw httpError(404, 'Nothing found');
    if (!r.ok) throw httpError(502, 'The external service returned an error');
    return await r.json();
  } catch (err) {
    if (err.status) throw err;
    throw httpError(503, 'External service is unavailable. Try again in a moment.');
  } finally {
    clearTimeout(timer);
  }
}

// Tiny in-memory cache (10 minutes) so we respect free-tier limits.
const cache = new Map();
async function cached(key, loader, ttlMs = 10 * 60 * 1000) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await loader();
  cache.set(key, { value, expires: Date.now() + ttlMs });
  if (cache.size > 200) cache.delete(cache.keys().next().value);
  return value;
}

module.exports = { getJson, cached };
