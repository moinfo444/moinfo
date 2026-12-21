# دليل التثبيت الآمن والتحقق — Moinfo AI Pro v2.9.19

## 1. التحقق من سلامة الملفات (SHA-256)
قبل تشغيل أي ملف على جهازك، قارن البصمات الموجودة في `INTEGRITY-SHA256.txt`:
- **Windows (PowerShell):** `Get-FileHash .\backend\server.js -Algorithm SHA256`
- **Linux / macOS:** `sha256sum -c INTEGRITY-SHA256.txt`

## 2. تثبيت الاعتمادات بشكل متكرر وآمن
- عند توفر الإنترنت داخل مجلد المشروع، شغّل `npm install --package-lock-only` مرة واحدة لتوليد `package-lock.json` ثم اعتمد `npm ci` في كل تثبيت لاحق.
- لتعطيل الاقتران التلقائي في `/v1/pair` واستخدام الرمز المحلي يدوياً فقط:
  `MOINFO_MANUAL_PAIR_ONLY=1 node backend/server.js`

## 3. قائمة التحقق اليدوية على Windows (Chrome / Edge / Ego Lite)
1. تشغيل `node backend/server.js` والتحقق من `http://127.0.0.1:4179/health`.
2. تجربة فتح **Chrome** و**Edge** من زر «إطلاق المتصفح».
3. التأكد من تسجيل الأحداث في `~/.moinfo-ai-pro/security-audit.log` دون ظهور أي `token` أو `prompt`.
4. اختبار **الشركات السبع المستقلة**، **تبويبَي ATS والإنفوجرافيك**، **محلل المنتجات الذكي**، و**مختبر API المجانية والمفتوحة**.
