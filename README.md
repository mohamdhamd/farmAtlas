# FarmAtlas (أطلس المربي)

تطبيق ويب دراسي ومرجعي **أوفلاين بالكامل (Offline-First SPA & PWA)** لدراسة ومراجعة دورات إنتاج الألبان، تغذية الحيوان، إدارة القطيع، واقتصاديات المزارع. مصمَّم للنشر المجاني السريع على **GitHub Pages** بدون أي خادم أو قاعدة بيانات خلفية.

---

## المزايا الرئيسية

- **تطبيق أوفلاين وقابل للتثبيت (PWA):** تخزين مسبق (Precaching) لواجهة التطبيق، الخطوط، معادلات KaTeX، وجميع ملفات الدروس JSON، مع تخزين ذكي للصور الخارجية (`StaleWhileRevalidate` / `CacheFirst`) بمجرد فتحها.
- **تحكم يدوي بالتحديثات:** زر **«تحديث المحتوى»** للتحقق من وجود دروس جديدة على GitHub Pages وتطبيقها فوراً مع شريط تنبيه مدمج.
- **دعم عربي RTL ومعادلات LaTeX:** تنسيق أكاديمي عالي التباين (الوضع الفاتح والداكن + تكبير الخط) مع عرض المعادلات بـ **KaTeX** باتجاه LTR نظيف.
- **بحث فوري أوفلاين (`Ctrl+K`):** يبحث داخل الدورات، الوحدات، العناوين، النقاط، الجداول، المعادلات، والأرقام المفتاحية مع تطبيع عربي تلقائي.
- **أدوات المذاكرة والمراجعة السريعة:**
  - تتبع الإنجاز (**تمت المذاكرة**) مع أشرطة تقدم لكل وحدة ودورة.
  - **وضع المراجعة السريعة (Cheat Sheet)** لعرض الأرقام المفتاحية، المعادلات، الجداول، والقواعد فقط.
  - **ملاحظات شخصية لكل درس** محفوظة في `localStorage` مع تصدير واستيراد نسخة احتياطية بصيغة JSON.

---

## التشغيل المحلي (Local Development)

```bash
npm install
npm run dev
```

للتحقق من الأنواع وبناء نسخة الإنتاج الجاهزة للنشر داخل `dist/`:

```bash
npm run build
npm run preview
```

---

## إضافة وحدة أو دورة جديدة في 30 ثانية

جميع الدروس مخزنة كملفات JSON منظمة داخل `src/data/courses/` ومُسجَّلة في ملف واحد: `src/data/registry.ts`.

### 1) إضافة وحدة جديدة لدورة قائمة (مثال: `module-06.json`)

1. أنشئ ملفاً جديداً داخل `src/data/courses/dairy-production/module-06.json` بنفس البنية:

```json
{
  "id": "module-06",
  "number": "06",
  "titleAr": "صحة الضرع وجودة اللبن",
  "titleEn": "Udder Health & Milk Quality",
  "description": "الوقاية من التهاب الضرع، عد الخلايا الجسدية (SCC)، وبروتوكول الحلب الصحي.",
  "lessons": [
    {
      "id": "dairy-m06-l01-scc",
      "order": 1,
      "titleAr": "عد الخلايا الجسدية (SCC) وتشخيص التهاب الضرع",
      "titleEn": "Somatic Cell Count & Mastitis Control",
      "summary": "الحدود القياسية للخلايا الجسدية واختبار كاليفورنيا (CMT).",
      "estimatedMinutes": 8,
      "tags": ["SCC", "التهاب الضرع", "جودة اللبن"],
      "blocks": [
        {
          "type": "keyNumbers",
          "items": [
            { "label": "SCC المستهدف بالخزان", "value": "< 200,000 /mL", "note": "مؤشر قطيع سليم" }
          ]
        },
        {
          "type": "heading",
          "level": 2,
          "text": "مقدمة في جودة اللبن"
        },
        {
          "type": "paragraph",
          "text": "يدعم النص **التعريض** والمعادلات السطرية مثل $SCC < 200\\,000$."
        }
      ]
    }
  ]
}
```

2. افتح `src/data/registry.ts` وأضف سطر الاستيراد وسجل الوحدة في مصفوفة `modules`:

```ts
import dairyModule06 from './courses/dairy-production/module-06.json';
// ... داخل COURSES:
modules: [dairyModule04, dairyModule05, dairyModule06],
```

3. ادفع التغييرات إلى GitHub (`git push`)، وسيتم بناء التطبيق ونشره تلقائياً، ثم يظهر التحديث للمستخدمين عند الضغط على **«تحديث المحتوى»**.

### 2) إضافة دورة جديدة بالكامل

1. أنشئ مجلداً جديداً مثل `src/data/courses/animal-nutrition/`.
2. أضف ملف `course.json` (بخصائص: `id`, `titleAr`, `titleEn`, `category`, `description`, `icon`, `color`) وملف `module-01.json`.
3. استوردهما وأضف كائناً واحداً في مصفوفة `COURSES` داخل `src/data/registry.ts`.

### أنواع البلوكات المدعومة (`ContentBlock`)

| النوع (`type`) | الوصف | يظهر في Cheat Sheet؟ |
|---|---|---|
| `heading` | عنوان فرعي (`level: 2 \| 3`) | لا |
| `paragraph` | فقرة تدعم `**bold**` و`$LaTeX$` | لا |
| `bullets` | قائمة نقطية (`title?`, `text`) | لا |
| `table` | جدول متجاوب (`caption?`, `headers`, `rows`) | نعم |
| `equation` | معادلة KaTeX (`title?`, `latex`, `explanation?`) | نعم |
| `callout` | بطاقة تنبيه (`tip \| warning \| rule \| example`) | نعم |
| `image` | صورة مع تكبير Lightbox وبطاقة بديلة أوفلاين | لا |
| `keyNumbers` | شبكة أرقام ومؤشرات سريعة (`label`, `value`, `note?`) | نعم |

---

## النشر على GitHub Pages

المشروع يتضمن بالفعل ملف GitHub Action جاهز في `.github/workflows/deploy.yml` ومضبوط بـ `base: './'` و`HashRouter` لضمان عدم حدوث أي خطأ `404` عند تحديث الصفحة.

### خطوات التفعيل (مرة واحدة فقط):

1. ارفع المشروع إلى مستودع على GitHub في الفرع `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial FarmAtlas PWA"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/<REPO>.git
   git push -u origin main
   ```
2. افتح إعدادات المستودع على GitHub: **Settings → Pages**.
3. تحت قسم **Build and deployment → Source** اختر **GitHub Actions**.
4. سيعمل الـ Workflow تلقائياً بعد كل `push` على `main` وينشر مجلد `dist/` على رابط GitHub Pages الخاص بك.
