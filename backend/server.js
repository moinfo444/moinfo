'use strict';
const http = require('node:http');
const os = require('node:os');
const playwright = require('playwright');
const { BrowserController } = require('./local-agent/browser-controller');
const { auditLog } = require('./modules/logger');
const { TOKEN_FILE, ORIGINS, loadOrCreateToken, isAuthorized, isAllowedOrigin } = require('./modules/auth');
const { PAIR_RATE_LIMIT_MAX, createRateLimiter } = require('./modules/rate-limit');
const { sendJson, readJsonBody } = require('./modules/http-utils');

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT || 4179);
const MANUAL_PAIR_ONLY = process.env.MOINFO_MANUAL_PAIR_ONLY === '1';
const TOKEN = loadOrCreateToken();
const isRateLimited = createRateLimiter();
const browser = new BrowserController(playwright);
let browserBusy = false;

const send = (res, status, data, origin) => sendJson(res, status, data, origin, isAllowedOrigin);

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin && !isAllowedOrigin(origin)) {
    return send(res, 403, { ok: false, error: 'المصدر غير مسموح' }, null);
  }
  if (req.method === 'OPTIONS') return send(res, 204, {}, origin);

  const clientKey = req.socket.remoteAddress || 'local';
  if (isRateLimited(clientKey)) {
    auditLog('rate_limited', { client: clientKey });
    return send(res, 429, { ok: false, error: 'تم تجاوز حد الطلبات المسموح مؤقتاً' }, origin);
  }

  let pathname = '/';
  try {
    pathname = new URL(req.url || '/', `http://${HOST}:${PORT}`).pathname;
  } catch {
    return send(res, 400, { ok: false, error: 'رابط غير صالح' }, origin);
  }

  if (req.method === 'GET' && pathname === '/health') {
    return send(res, 200, { ok: true, service: 'Moinfo Local Browser Agent', version: '2.9.20', host: HOST, port: PORT, platform: os.platform() }, origin);
  }

  if (req.method === 'GET' && pathname === '/v1/pair') {
    if (isRateLimited(clientKey + ':pair', PAIR_RATE_LIMIT_MAX)) {
      auditLog('pair_rate_limited', { client: clientKey });
      return send(res, 429, { ok: false, error: 'تم تجاوز حد محاولات الاقتران مؤقتاً' }, origin);
    }
    if (MANUAL_PAIR_ONLY) {
      auditLog('pair_disabled_manual_mode', { client: clientKey });
      return send(res, 403, { ok: false, error: 'الاقتران التلقائي معطّل (MOINFO_MANUAL_PAIR_ONLY=1) — استخدم الرمز المحلي يدوياً' }, null);
    }
    if (req.headers['sec-fetch-mode'] === 'navigate' || !isAllowedOrigin(origin)) {
      auditLog('pair_denied', { client: clientKey, hasOrigin: !!origin });
      return send(res, 403, { ok: false, error: 'الاقتران متاح من واجهة moinfo فقط' }, null);
    }
    auditLog('pair_ok', { client: clientKey, origin });
    return send(res, 200, { ok: true, token: TOKEN }, origin);
  }

  if (!isAuthorized(req, TOKEN)) {
    auditLog('auth_failed', { client: clientKey, pathname });
    return send(res, 401, { ok: false, error: 'رمز ربط الوكيل غير صحيح' }, origin);
  }

  try {
    const data = req.method === 'POST' ? await readJsonBody(req) : {};
    if (req.method === 'GET' && pathname === '/v1/status') {
      return send(res, 200, { ok: true, busy: browserBusy, browser: browser.status() }, origin);
    }
    if (pathname.startsWith('/v1/browser/')) {
      if (browserBusy) {
        return send(res, 409, { ok: false, error: 'عملية متصفح أخرى قيد التنفيذ حالياً' }, origin);
      }
      browserBusy = true;
      try {
        if (req.method === 'POST' && pathname === '/v1/browser/launch') {
          auditLog('browser_launch', { client: clientKey });
          return send(res, 200, { ok: true, ...await browser.launch(data.browser) }, origin);
        }
        if (req.method === 'POST' && pathname === '/v1/browser/fill') {
          auditLog('browser_fill', { client: clientKey, host: (() => { try { return new URL(data.url).hostname; } catch { return ''; } })() });
          return send(res, 200, { ok: true, ...await browser.fill(data) }, origin);
        }
        if (req.method === 'POST' && pathname === '/v1/browser/submit') {
          if (data.confirmed !== true) {
            return send(res, 400, { ok: false, error: 'يلزم تأكيد الإرسال صراحةً' }, origin);
          }
          auditLog('browser_submit', { client: clientKey });
          const sent = await browser.submit();
          const result = await browser.waitForResponse(Math.min(180000, Math.max(15000, Number(data.timeoutMs) || 120000)), sent.beforeText);
          return send(res, 200, { ok: true, ...sent, ...result }, origin);
        }
        if (req.method === 'POST' && pathname === '/v1/browser/close') {
          auditLog('browser_close', { client: clientKey });
          await browser.close();
          return send(res, 200, { ok: true, closed: true }, origin);
        }
      } finally {
        browserBusy = false;
      }
    }
    return send(res, 404, { ok: false, error: 'المسار غير موجود' }, origin);
  } catch (e) {
    const st = e.statusCode || 400;
    if (st >= 500) auditLog('server_error', { status: st, pathname });
    return send(res, st, { ok: false, error: st >= 500 ? 'خطأ داخلي في الخادم المحلي' : (e.message || 'خطأ في الطلب') }, origin);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Moinfo Local Agent listening at http://${HOST}:${PORT}`);
  if (process.env.MOINFO_SHOW_PAIRING_TOKEN === '1') {
    console.log(`Pairing token (keep private): ${TOKEN}`);
  } else {
    console.log(`Pairing token stored securely at ${TOKEN_FILE} (${TOKEN.slice(0, 6)}...)`);
  }
  console.log('Allowed origins:', [...ORIGINS].join(', '));
});

async function shutdown() {
  await browser.close().catch(() => {});
  server.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
