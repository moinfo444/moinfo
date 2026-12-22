'use strict';
const RATE_LIMIT_MAX = 60;
const PAIR_RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

function createRateLimiter(windowMs = RATE_LIMIT_WINDOW_MS) {
  const hits = new Map();
  return function isRateLimited(key, limit = RATE_LIMIT_MAX) {
    const now = Date.now();
    if (hits.size > 500) {
      for (const [k, v] of hits.entries()) {
        const kept = v.filter((ts) => now - ts < windowMs);
        if (kept.length) hits.set(k, kept); else hits.delete(k);
      }
    }
    const arr = (hits.get(key) || []).filter((ts) => now - ts < windowMs);
    if (arr.length >= limit) {
      hits.set(key, arr);
      return true;
    }
    arr.push(now);
    hits.set(key, arr);
    return false;
  };
}

module.exports = { RATE_LIMIT_MAX, PAIR_RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS, createRateLimiter };
