const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const PC = require('../js/prompt-core.js');
const base = { task: 'اكتب وصف منتج', platform: 'ChatGPT', domain: 'كتابة' };
test('العربية: تحتوي المهمة والمنصة', () => { const t = PC.build({ ...base, lang: 'ar' }); assert.match(t, /المهمة المطلوبة/); assert.match(t, /ChatGPT/); });
test('الإنجليزية: لا نص عربي في التعليمات', () => { const t = PC.build({ ...base, task: 'Write', lang: 'en' }); assert.match(t, /clear English/); assert.doesNotMatch(t.split('Context:')[0], /[\u0600-\u06FF]/); });
test('اللهجة المصرية والسعودية تظهران', () => {
  assert.match(PC.build({ ...base, lang: 'ar', dialect: 'eg' }), /المصرية/);
  assert.match(PC.build({ ...base, lang: 'ar', dialect: 'sa' }), /السعودية/); });
test('لهجة غير معروفة ترجع للفصحى', () => assert.match(PC.build({ ...base, lang: 'ar', dialect: 'xx' }), /الفصحى/));
test('مهمة فارغة تعطي نصاً بديلاً لا خطأ', () => assert.match(PC.build({ ...base, task: '', lang: 'ar' }), /اكتب المهمة هنا/));
test('المرفقات والمهارة تُدرج', () => { const t = PC.build({ ...base, lang: 'ar', attachments: ['a.png'], skill: { name: 'seo-audit', install_cmd: 'npx x' } }); assert.match(t, /a\.png/); assert.match(t, /seo-audit/); });
const rules = JSON.parse(fs.readFileSync(__dirname + '/../data/router_rules.json', 'utf8')).rules;
test('الموجّه يختار الأعلى درجة لا الأول', () => assert.strictEqual(PC.route('أريد فحص seo لموقعي', rules).domain, 'marketing'));
test('الموجّه يتجاهل التشكيل وأشكال الألف', () => assert.ok(PC.route('إنشاء فيديو', rules)));
test('لا تطابق يرجع null', () => assert.strictEqual(PC.route('zzz', rules), null));
test('ملفات البيانات صالحة وغير مكررة', () => {
  const t = JSON.parse(fs.readFileSync(__dirname + '/../data/templates.json', 'utf8')).templates;
  assert.strictEqual(new Set(t.map(x => x.id)).size, t.length);
  assert.ok(Object.keys(JSON.parse(fs.readFileSync(__dirname + '/../data/providers.json', 'utf8')).providers).length > 10); });
test('طلب موقع عادي يبقى ويب', () => assert.strictEqual(PC.route('اصنع لي موقع html بسيط', rules).domain, 'webdev'));
