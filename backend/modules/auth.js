'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TOKEN_FILE = path.join(os.homedir(), '.moinfo-ai-pro', 'agent-token');
const ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || 'https://moinfo444.github.io,http://localhost:4179,http://127.0.0.1:4179')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
);

function loadOrCreateToken() {
  fs.mkdirSync(path.dirname(TOKEN_FILE), { recursive: true });
  let token = process.env.MOINFO_AGENT_TOKEN || '';
  if (!token) {
    try { token = fs.readFileSync(TOKEN_FILE, 'utf8').trim(); } catch {}
    if (!token) {
      token = crypto.randomBytes(32).toString('hex');
      fs.writeFileSync(TOKEN_FILE, token, { mode: 0o600 });
    }
  }
  return token;
}

function isAuthorized(req, expectedToken) {
  const got = Buffer.from(String(req.headers['x-agent-token'] || ''));
  const want = Buffer.from(String(expectedToken || ''));
  return got.length === want.length && got.length > 0 && crypto.timingSafeEqual(got, want);
}

function isAllowedOrigin(origin) {
  return !!(origin && ORIGINS.has(origin));
}

module.exports = { TOKEN_FILE, ORIGINS, loadOrCreateToken, isAuthorized, isAllowedOrigin };
