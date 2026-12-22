'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const AUDIT_LOG_FILE = path.join(os.homedir(), '.moinfo-ai-pro', 'security-audit.log');

function auditLog(event, meta = {}) {
  try {
    fs.mkdirSync(path.dirname(AUDIT_LOG_FILE), { recursive: true });
    const safeMeta = { ...meta };
    delete safeMeta.token;
    delete safeMeta.prompt;
    const entry = JSON.stringify({ ts: new Date().toISOString(), event, ...safeMeta }) + '\n';
    fs.appendFileSync(AUDIT_LOG_FILE, entry, { mode: 0o600 });
  } catch {}
}

module.exports = { AUDIT_LOG_FILE, auditLog };
