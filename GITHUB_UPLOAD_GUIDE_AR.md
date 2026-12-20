# دليل رفع المشروع الجديد على GitHub (مستودع جديد)

تم تجهيز المشروع كاملاً (`moinfo-ai-pro-v2.9.0-github-ready.zip`) ليكون جاهزاً للرفع المباشر على مستودع GitHub جديد وتشغيله عبر **GitHub Pages**.

## الخطوة 1: إنشاء مستودع جديد على GitHub
1. ادخل إلى [GitHub](https://github.com/new).
2. اختر اسماً للمستودع (مثال: `moinfo-ai-company-os`).
3. اجعله **Public** (مطلوب لاستخدام GitHub Pages مجاناً) ولا تضف README أو `.gitignore` لأنها موجودة بالفعل داخل الحزمة.
4. اضغط **Create repository**.

## الخطوة 2: رفع الملفات (اختر إحدى الطريقتين)

### الطريقة أ — عبر سطر الأوامر (Git)
بعد فك ضغط الملف `moinfo-ai-pro-v2.9.0-github-ready.zip` في مجلد على جهازك:

```bash
cd moinfo-ai-pro-v2.9.0
git init
git add .
git commit -m "Release v2.9.0: Virtual Companies (AI Company OS, Google Studio, Adobe Studio) & security hardening"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-NEW-REPO.git
git push -u origin main
```

### الطريقة ب — عبر واجهة GitHub بدون Git
1. من صفحة المستودع الجديد، اضغط **uploading an existing file**.
2. اسحب محتويات المجلد المفكوك (بما فيها المجلدات `virtual-company`, `marketing-analyzer`, `js`, `data`, `tests`, `backend`) وأفلتها.
3. اضغط **Commit changes**.

## الخطوة 3: تفعيل GitHub Pages
1. افتح **Settings → Pages** داخل المستودع.
2. في **Source** اختر **Deploy from a branch**.
3. اختر الفرع **`main`** والمجلد **`/ (root)`** ثم اضغط **Save**.
4. بعد دقيقة واحدة سيعمل الموقع عبر الرابط:
   `https://YOUR-USERNAME.github.io/YOUR-NEW-REPO/`

## الخطوة 4: ملاحظة الأمان (API محلي فقط)
- لا توجد أي مفاتيح API داخل المستودع.
- كل مستخدم يفتح تبويب **«الشركات الافتراضية»** يضيف مفتاحه في جهازه فقط (والخيار الافتراضي هو `sessionStorage` الذي يُمسح تلقائياً بمجرد إغلاق التبويب).
