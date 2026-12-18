# مِشكاة (Mishkah) — نظام التشغيل الشامل للداعية والمعلم الشرعي

<div align="center">
  <img src="public/icons/mishkah-app-icon.jpg" width="160" height="160" style="border-radius: 28px; box-shadow: 0 10px 25px rgba(0,0,0,0.25);" alt="Mishkah Official App Icon" />
  <h3>مِشكاة — نظام التشغيل الشامل للداعية والمعلم الشرعي</h3>
  <p><strong>The Comprehensive Operating System for Da'wah, Quran, Tajweed & Islamic Studies Educators</strong></p>
  <p>
    <code>Grand Emerald & Soft Gold Aesthetic</code> • <code>Uthmani Script</code> • <code>Zoom Ready</code> • <code>Printable Worksheets</code> • <code>PWA Enabled</code>
  </p>
</div>

---

## 🌟 نظرة عامة على المشروع (Project Overview)

**مِشكاة (Mishkah)** هو تطبيق ويب تقدمي (PWA) ثنائي اللغة (عربي RTL / إنجليزي LTR)، مصمم خصيصاً لتمكين المعلمات المتخصصات اللاتي يقدمن دروس القرآن، وأحكام التجويد، والعلوم الشرعية (العقيدة، الفقه، السيرة، التزكية) عبر برنامج زوم (Zoom) للطالبات العربيات وغير الناطقات بالعربية.

يحقق التطبيق أعلى درجات الدقة المنهجية والأمان الشرعي:
1. **استخراج الشواهد بالرسم العثماني المضبوط:** تلوين تلقائي لمواضع الأحكام (الإخفاء، الإدغام، الإقلاب، الإظهار، المدود، القلقلة) مع بيان المخرج الصوتي والتشريحي الدقيق.
2. **بطاقات عرض تفاعلية لزوم:** وضع الشاشة الكاملة (Fullscreen Zoom Mode) بتباين عالي وخط عثماني مريح للعين بدون تشتيت.
3. **أوراق عمل قابلة للطباعة (PDF):** نسختان جاهزتان للطباعة بضغطة زر (نسخة فارغة لاختبار الطالبة + نموذج إجابة مفصل للمعلمة).
4. **سياج التوثيق الشرعي الصارم (Zero Hallucinated Hadith):** اشتراط عزو كل حديث إلى راويه ومصدره المعتمد (صحيح البخاري، صحيح مسلم) وبيان درجة صحته.
5. **حقيبة الواتساب الفورية (1-Click WhatsApp Kit):** ملخص من 10 أسطر منسق بالإيموجي والواجبات المنزلية جاهز للنسخ المباشر لمجموعات أولياء الأمور.
6. **بوابة أمان وسيطة (Secure Serverless/Node Proxy):** حماية كاملة لمفاتيح الذكاء الاصطناعي (`GEMINI_API_KEY`) مع رمز أمان للمعلمة يُخزَّن على الخادم فقط (`TEACHER_PIN`).

---

## 🚀 التشغيل السريع (Quick Start)

### المتطلبات (Prerequisites)
- [Node.js](https://nodejs.org/) الإصدار 18 فما فوق.

### 1. إعداد المتغيرات البيئية (Environment Setup)
ملف `.env` جاهز ومضبوط داخل المستودع:
```env
PORT=3000
GEMINI_API_KEY=your_key_here
TEACHER_PIN=choose_a_strong_pin
```

### 2. بدء تشغيل الخادم والتطبيق (Start Server)
```powershell
# الانتقال إلى المجلد
cd C:\Users\melwa\OneDrive\Documents\GitHub\mishkah

# تشغيل الخادم المدمج
npm start
```

### 3. فتح التطبيق في المتصفح (Open Browser)
افتحي الرابط:
👉 **[http://localhost:3000](http://localhost:3000)**

> **ملاحظة:** يمكن أيضاً فتح ملف `public/index.html` مباشرة في أي متصفح دون تشغيل الخادم، حيث يتضمن التطبيق وضع العمل المحلي التلقائي مع بيانات تجويد وعلوم شرعية موثقة بدقة.

---

## 📂 هيكلة المستودع (Repository Structure)

```
C:\Users\melwa\OneDrive\Documents\GitHub\mishkah\
├── .env                          # مفاتيح الخادم المحلية الآمنة
├── .env.example                  # نموذج توضيحي للمتغيرات البيئية
├── .gitignore                    # ملف استبعاد الملفات الحساسة
├── package.json                  # إعدادات المشروع والتشغيل
├── server.js                     # خادم الحماية الوسيط واستدعاء الذكاء الاصطناعي
├── public/                       # واجهة التطبيق التفاعلية
│   ├── index.html                # التطبيق الكامل (React 18 + Tailwind + Lucide)
│   ├── manifest.webmanifest      # ملف تعريف PWA للتثبيت على الأجهزة
│   ├── sw.js                     # عامل الخدمة للعمل دون اتصال (Offline Caching)
│   └── icons/
│       └── mishkah-icon.svg      # أيقونة المشكاة ثلاثية الأبعاد
└── docs/
    └── ARCHITECTURAL_SPECIFICATION.md # وثيقة المواصفات الهندسية الشاملة
```

---

## 🔒 الأمان وبوابة رمز المعلمة (Teacher PIN Gate)
- لا يتم تمرير مفتاح `GEMINI_API_KEY` أبداً إلى كود العميل في المتصفح.
- جميع الطلبات تمر عبر المسارات الآمنة:
  - `POST /api/generate/tajweed`
  - `POST /api/generate/islamic-studies`
  - `POST /api/verify-pin`
- لا يوجد رمز افتراضي: يُضبط الرمز في متغير البيئة `TEACHER_PIN` على الخادم فقط (Vercel أو `.env`)، ويُقارن بزمن ثابت. إن لم يُضبط، يعمل التطبيق بوضع الدروس التجريبية فقط.

---

## 📱 ميزات تثبيت PWA
التطبيق يدعم المعيار الكامل لـ Progressive Web App:
- يمكن تثبيته كبرنامج مستقل على شاشة سطح المكتب في Windows/Mac أو على الشاشة الرئيسية لأجهزة iPad/iPhone وهواتف Android عبر خيار **"Install App / تثبيت التطبيق"** في المتصفح.

---

## ⚖️ الحقوق والتراخيص (License)
مشروع مِشكاة (Mishkah) — منصة تعليمية متخصصة. جميع الحقوق محفوظة لتقنيات التعليم القرآني.

## Hosting

Also served at https://mishkah.elwazir.org/ (static `public/`, self-hosted). Deploy with `scripts/deploy_elwazir.sh`. The `/api/generate` endpoint is not available there (Vercel-only); the app falls back to its built-in demo lessons.

GitHub Pages (`.github/workflows/deploy.yml`) also publishes `public/` on every push to `main`.

### Third-party scripts

There is no build step: the JSX under `public/js/` is compiled in the browser by Babel standalone. React, ReactDOM and Babel load from unpkg at exact versions with `integrity` hashes; the Tailwind play script is kept in `public/libs/` because its CDN sends no CORS header. To upgrade one, change the version and recompute the hash:

```bash
curl -sL <url> | openssl dgst -sha384 -binary | openssl base64 -A
```

Then raise `MISHKAH_VERSION` in `index.html` and `APP_CACHE` in `sw.js` together.
