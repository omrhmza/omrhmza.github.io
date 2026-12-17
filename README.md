# omrhmza.github.io — موقع عمر حمزة

ثلاثة مشاريع في مستودع واحد، مجلد لكل مشروع، وداخله ملفات حسب النوع
(`css/` · `js/` · `img/` · `data/`). الروابط العامة ثابتة لا تتغير.

```
/
├── index.html            البطاقة (الصفحة الرئيسية)
├── 404.html              صفحة غير موجودة
├── css/
│   ├── site.css          الستايل المركزي المشترك: خط ثمانية + متغيرات + قاعدة
│   └── card.css          قواعد البطاقة (والباتشر يرثها)
├── js/
│   ├── gsap.min.js · gsap-plugins.min.js · MorphSVGPlugin.min.js   مكتبات مشتركة
│   └── card.js           افتتاحية البطاقة وتفاعلها
├── img/                  favicon.svg (ع) · avatar.png · og.png (صورة المشاركة)
├── fonts/                ثمانية woff2 مستضاف ذاتيًا
├── diwan/                الديوان
│   ├── index.html        افتتاحية العين + بحث وتصنيف
│   ├── css/diwan.css · js/diwan.js · img/og.png
│   ├── data/poems.json   مصدر بيانات القصائد الوحيد
│   └── <slug>/index.html صفحة لكل قصيدة (روابط عربية للبحث)
├── rom-patcher/          الباتشر
│   ├── index.html · css/patcher.css · js/patcher.js · img/
├── sitemap.xml · robots.txt
```

## البناء

المصدر الوحيد لبيانات القصائد `diwan/data/poems.json`: عدّله ثم شغّل
`PYTHONPATH=~/workspace/player_fix/pyshim:~/workspace/venvs/fw/lib/python3.12/site-packages ~/workspace/venvs/fw/bin/python ~/workspace/tools/build_site_final.py`
فيعيد توليد صفحات القصائد
وقائمة الفهرس وشرائح التصنيف و`sitemap.xml`. الباني محلي، لا ينشر شيئًا؛
النشر من واجهة GitHub كما هو معتمد.

## ملاحظات

- CSS مركزي واحد (`css/site.css`) للخط والمتغيرات والقاعدة، ولكل مشروع
  ملف قواعد خاص يُربط بعده.
- روابط القصائد عربية عمدًا (بحث غوغل) مع canonical وog:url صحيحين.
- GSAP وخط ثمانية مستضافان داخل المشروع، بلا طلبات خارجية.
