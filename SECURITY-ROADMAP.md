# خارطة الأمان والتطوير — Moinfo AI Pro v2.9.18

## ما تم إنجازه (المرحلتان 1 و 2 — التحصين الأمني الأساسي)
- إصلاح استيرادات `node:fs` / `node:os` / `node:path` في `backend/local-agent/browser-controller.js`.
- نقل مفتاح Gemini من رابط URL إلى ترويسة `x-goog-api-key` في مختبر API المجانية والمفتوحة.
- تحصين مولّد الأكواد (`fetch` / `Python` / `cURL`) ضد حقن الأوامر عبر `safeModel` و`shQuote` و`pyStr`.
- مسح شامل لمفاتيح API من الحقل ومن `sessionStorage` و`localStorage`.
- تشديد `/v1/pair` في `backend/server.js`: حد طلبات مستقل (`10/دقيقة`)، وضع `MOINFO_MANUAL_PAIR_ONLY=1` الاختياري، منع `Sec-Fetch-Mode: navigate`، وتنظيف `rateHits`.
- إضافة سجل تدقيق أمني (`~/.moinfo-ai-pro/security-audit.log`) لا يسجّل الأسرار أو نصوص المستخدم، وترويسات `X-Frame-Options: DENY` و`Referrer-Policy: no-referrer`.
- توحيد الإصدار (`2.9.18`) بين `package.json` و`sw.js` و`/health`.

## المراحل المتبقية الموصى بها (3 → 7)
1. **الخادم الخلفي:** تقسيم `server.js` إلى وحدات (`routes/`, `auth/`, `logging/`).
2. **تثبيت آمن:** إضافة `package-lock.json` واستخدام `npm ci` والتحقق من بصمة `SHA-256`.
3. **إزالة `unsafe-inline` تدريجياً من CSP:** فصل السكربتات المضمنة إلى ملفات `.js` خارجية أو استخدام hashes.
4. **اختبار المتصفح الفعلي على Windows:** التحقق العملي من Chrome وEdge وEgo Lite عند توفر البيئة.
