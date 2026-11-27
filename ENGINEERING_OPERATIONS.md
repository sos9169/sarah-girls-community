# Sarah Girls Community — Engineering Operations Guide
## (Rollback, Observability, Tests CI/CD, Code Review & Product Backlog)

---

### 1. Rollback Strategy & Data Recovery (`Rollback`)
تم تجهيز نظام استعادة مزدوج (على مستوى البيانات وعلى مستوى الكود):
* **من داخل الداش بورد (`/admin` -> تبويب سجل النشاط الحي):**
  * **حفظ نقطة استعادة (`Create Snapshot`):** يحفظ نسخة كاملة من جميع الموديلات والأسعار والإعدادات في `data/product-admin-store.snapshot.json`.
  * **استعادة آخر نسخة (`Restore Snapshot`):** يعمل Rollback فوري لآخر حالة محفوظة عبر الـ API `/api/admin/rollback`.
  * **استعادة الوضع الافتراضي (`Factory Rollback`):** يعيد المتجر للبيانات الافتراضية النظيفة مع الحفاظ على الرقم السري.
* **من خلال سطر الأوامر (`scripts/rollback.ps1`):**
  * عرض حالة الكوميتات والنسخ الاحتياطية: `npm run rollback:status`
  * حفظ نسخة احتياطية: `powershell -File scripts/rollback.ps1 -Action snapshot`
  * استعادة البيانات: `powershell -File scripts/rollback.ps1 -Action restore-data`
  * التراجع عن آخر كوميت في Git: `powershell -File scripts/rollback.ps1 -Action git-previous`

---

### 2. Observability & Live Monitoring (`Observability`)
* **Health & Metrics Endpoint (`/api/health`):**
  * يعرض حالة السيرفر (`status: "healthy"`), وقت التشغيل (`uptimeSeconds`), زمن الاستجابة بالملي ثانية (`latencyMs`), ومؤشرات المتجر الحية (`totalProducts`, `publishedProducts`, `totalViews`, `totalOrders`, `lowStockAlerts`).
* **Real-Time Activity Log (`/admin`):**
  * يسجل لحظياً كل عملية مشاهدة موديل أو ضغطة طلب عبر الواتساب مع التوقيت، المسار، ونوع الجهاز، بالإضافة إلى إمكانية تصفير العدادات في أي وقت.

---

### 3. Automated Tests & CI/CD Pipeline (`Tests CI/CD`)
* **Automated Test Suite (`scripts/run-tests.mjs`):**
  * يتم تشغيله عبر الأمر `npm test`.
  * يختبر 5 محاور رئيسية:
    1. سلامة الملفات الأساسية ومسارات الـ APIs.
    2. وجود اللوجوهات الـ 7 الإبداعية في `public/logos`.
    3. إخفاء روابط `/admin` تماماً من الهيدر والفوتر للزوار وحماية الباسورد (`241001`).
    4. تواجد روابط تيك توك (`@girls.community4`)، جروب الفيسبوك، ورقم التواصل `01091286997`.
    5. سلامة محرك الـ 3D CSS ومتغيرات ألوان البراند في `globals.css`.
* **GitHub Actions Workflow (`.github/workflows/ci-cd.yml`):**
  * يعمل تلقائياً مع كل `git push` أو `pull_request` على فرع `main` لتشغيل `npm test` ثم `npm run build` قبل النشر على Vercel.

---

### 4. Architecture & Security Code Review (`Review`)
* **Security Review:**
  * تم عزل مسارات `/admin/:path*` و `/api/admin/:path*` خلف `src/middleware.ts` بتوقيع تشفير `HMAC-SHA256` وكوكيز `httpOnly`.
  * لا يوجد أي تسريب لرابط الداش بورد أو الرقم السري في الواجهة العامة للعملاء.
* **Performance & Responsive Design Review:**
  * استخدام CSS Hardware Acceleration (`transform-style: preserve-3d`, `will-change: transform`) لمنصة الـ 3D Runway بدون أي مكتبات WebGL ثقيلة، مما يحقق `First Load JS` خفيف (~112 KB).
  * توافق كامل مع شاشات الموبايل، التابلت، والديسكتوب مع جدول مقاسات قابل للتمرير الأفقي بسلاسة.

---

### 5. Product & Engineering Backlog (`Backlog`)
خارطة الطريق للتطويرات المستقبلية المقترحة للبراند بعد الإطلاق الإعلاني:
- [ ] **Phase 2 — بوابات الدفع الإلكتروني المحلية:** ربط الدفع عبر فوري (Fawry)، فودافون كاش (Vodafone Cash)، وInstaPay بجانب الدفع عند الاستلام.
- [ ] **Phase 2 — كوبونات الخصم الترويجية للمؤثرين (Promo Codes):** إضافة نظام أكواد خصم في الداش بورد (مثل `SARAH10` أو أكواد خاصة بمتابعي تيك توك).
- [ ] **Phase 3 — قاعدة بيانات سحابية دائمة (Upstash Redis / Supabase):** ربط التخزين السحابي الدائم مع Vercel Blob لرفع ألبومات صور وفيديوهات Reels لكل موديل.
- [ ] **Phase 3 — إشعارات تلقائية للطلبات (Telegram / WhatsApp Webhook):** إرسال إشعار فوري على موبايل الأدمن بمجرد تسجيل طلب جديد من الموقع.
