# محلل المنتجات الذكي Pro v6.3 — جاهز للربط مع moinfo-ai-pro

**جميع الحقوق محفوظة © 2026 محمد عبد الحميد حسن**

## محتويات الملف المضغوط
- `index.html`: التطبيق الكامل في ملف واحد متجاوب مع **الجوال والآيباد والكمبيوتر**.
- `README-AR.md`: دليل الرفع على GitHub والربط بتبويب التسويق.

## طريقة الرفع على GitHub Pages وربطه مع موقعك
1. افتح مستودع GitHub الخاص بموقعك: `moinfo444/eltawfer-ai-pro`.
2. أنشئ مجلداً فرعياً باسم: `marketing-analyzer` (أو ارفع الملف مباشرة باسم `marketing-analyzer.html`).
3. ارفع ملف `index.html` داخل المجلد `marketing-analyzer/`.
4. بعد التفعيل سيصبح الرابط المباشر:
   `https://moinfo444.github.io/eltawfer-ai-pro/marketing-analyzer/`

## كود الربط داخل تبويب التسويق في moinfo-ai-pro

### الخيار 1: زر فتح مباشر (موصى به لتجربة الجوال السريعة)
```html
<a href="./marketing-analyzer/" class="px-5 py-3 rounded-xl bg-purple-600 text-white font-bold">
  🚀 فتح محلل المنتجات الذكي Pro
</a>
```

### الخيار 2: تضمين داخل الصفحة (iframe)
```html
<iframe
  src="./marketing-analyzer/"
  title="محلل المنتجات الذكي Pro"
  style="width:100%; min-height:920px; border:0; border-radius:16px;"
  loading="lazy">
</iframe>
```
