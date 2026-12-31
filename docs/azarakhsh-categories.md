# ساختار نهایی دسته‌بندی محصولات — آذرخش نیروی بنیان صنعت

> نسخه: ۱.۰ — تاریخ: ۱۴۰۵/۱۰/۰۷
> کاربرد: مرجع پیاده‌سازی (Trae) + تأیید نهایی مدیریت
> دامنه: تأمین و تجهیزات برقی فشار ضعیف، متوسط و صنعتی
> زبان‌ها: فارسی (fa) — عربی (ar) — دری افغانستان (fa-AF) — انگلیسی (en)
> عمق دسته‌بندی: ۲ سطح (دسته اصلی ← زیردسته) — مدل داده از ابتدا تودرتو (self-relation) است تا سطح سوم بدون تغییر ساختار قابل افزودن باشد.

---

## ۱) قواعد کلی مدل داده

| مورد | تصمیم |
|---|---|
| ساختار دسته | `Category` با فیلد `parent` (خودارجاع)؛ سطح ۱ = parent خالی، سطح ۲ = parent = دسته اصلی |
| چندزبانه | فیلدهای `name`, `description`, `seo_title`, `seo_description` روی هر locale جدا (`localized: true`) |
| اسلاگ | لاتین، یکسان در همه زبان‌ها، بدون تغییر بین localeها (پایداری URL) |
| رابطه محصول ↔ دسته | چندبه‌چند (یک محصول می‌تواند در چند دسته باشد) |
| برند | `Brand` جداگانه؛ روی محصول اجباری |
| سطح ولتاژ | فیلد ویژگی روی محصول: `lv` / `mv` / `industrial` (نه دسته) |
| تصاویر | فعلاً ثبت نمی‌شوند (فیلد `image` در اسکیما هست ولی خالی می‌ماند) |
| توضیح سئو | برای هر دسته در ۴ زبان تولید شود (بدون تصویر) |
| ISIC | Content-Type جدا به نام `Activity` (کدهای فعالیت شرکت، نه محصول) |

---

## ۲) دسته‌بندی نهایی (۱۱ دسته اصلی)

### ۱. ترانسفورماتور و لوازم جانبی
- slug: `transformers`
- en: Transformers & Accessories | ar: المحولات وملحقاتها | fa-AF: ترانسفورمر و لوازم جانبی
- زیردسته‌ها:
  - ترانسفورماتور توزیع روغنی — `oil-distribution-transformer`
  - ترانسفورماتور خشک (کست‌رزین) — `cast-resin-transformer`
  - ترانسفورماتور قدرت — `power-transformer`
  - ترانس جریان و ولتاژ (CT/PT) — `ct-pt-instrument-transformer`
  - تپ‌چنجر و لوازم جانبی — `tap-changer-accessories`
  - روغن ترانس و بوشینگ — `transformer-oil-bushing`

### ۲. کابل و سیم
- slug: `cables-wires`
- en: Cables & Wires | ar: الكابلات والأسلاك | fa-AF: کابل و سیم
- زیردسته‌ها:
  - کابل قدرت فشار ضعیف — `lv-power-cable`
  - کابل قدرت فشار متوسط (XLPE) — `mv-xlpe-cable`
  - کابل کنترل و ابزار دقیق — `control-instrumentation-cable`
  - کابل افشان و ساختمانی — `flexible-building-wire`
  - کابل نسوز و مقاوم — `fire-resistant-cable`
  - کابل زیرزمینی و دریایی — `underground-marine-cable`
  - متعلقات کابل (سرکابل، مفصل، گلند) — `cable-accessories`

### ۳. تابلو برق و سوییچ‌گیر
- slug: `switchgear-panels`
- en: Switchgear & Panels | ar: لوحات التوزيع ومفاتيح الجهد | fa-AF: تابلو برق و سوییچ‌گیر
- زیردسته‌ها:
  - تابلو فشار ضعیف — `lv-panel`
  - تابلو فشار متوسط (MV Switchgear) — `mv-switchgear`
  - تابلو کنترل و PLC — `control-plc-panel`
  - تابلو بانک خازنی — `capacitor-bank-panel`
  - تابلو روشنایی و توزیع — `lighting-distribution-panel`
  - کلیدهای قدرت (VCB/SF6) — `power-circuit-breaker`
  - سکسیونر و دیژنکتور — `disconnector-switch`

### ۴. کلید و حفاظت فشار ضعیف
- slug: `lv-protection`
- en: LV Protection & Circuit Breakers | ar: قواطع وحماية الجهد المنخفض | fa-AF: کلید و حفاظت فشار ضعیف
- زیردسته‌ها:
  - کلید مینیاتوری (MCB) — `mcb`
  - کلید محافظ جان (RCCB/RCBO) — `rccb-rcbo`
  - کلید اتوماتیک (MCCB/ACB) — `mccb-acb`
  - فیوز و پایه فیوز — `fuse-fuse-holder`
  - رله حفاظتی و کنترل — `protection-relay`
  - کنتاکتور و بی‌متال — `contactor-bimetal`

### ۵. تجهیزات اندازه‌گیری و کنترل
- slug: `measurement-control`
- en: Measurement & Control | ar: أجهزة القياس والتحكم | fa-AF: تجهیزات اندازه‌گیری و کنترل
- زیردسته‌ها:
  - مولتی‌متر و تستر — `multimeter-tester`
  - آمپرمتر و ولت‌متر پنلی — `panel-meter`
  - ترانسدیوسر — `transducer`
  - سنسور و ترموستات — `sensor-thermostat`
  - تجهیزات ابزار دقیق صنعتی — `industrial-instrumentation`

### ۶. موتور، ژنراتور و درایو
- slug: `motors-generators-drives`
- en: Motors, Generators & Drives | ar: المحركات والمولدات ومغيرات السرعة | fa-AF: موتور، جنراتور و درایو
- زیردسته‌ها:
  - الکتروموتور فشار ضعیف — `lv-electric-motor`
  - الکتروموتور فشار متوسط — `mv-electric-motor`
  - ژنراتور و دیزل‌ژنراتور — `generator-diesel-generator`
  - اینورتر (VFD) و سافت‌استارتر — `vfd-soft-starter`

### ۷. انرژی و پشتیبان
- slug: `power-backup-energy`
- en: Power Backup & Energy | ar: الطاقة وأنظمة الاحتياط | fa-AF: انرژی و پشتیبان
- زیردسته‌ها:
  - UPS و باتری — `ups-battery`
  - بانک خازنی و اصلاح ضریب قدرت — `capacitor-bank-pfc`
  - شارژر باتری — `battery-charger`
  - سیستم‌های خورشیدی و تجدیدپذیر — `solar-renewable`

### ۸. روشنایی
- slug: `lighting`
- en: Lighting | ar: الإضاءة | fa-AF: روشنایی
- زیردسته‌ها:
  - روشنایی صنعتی (های‌بی، پروژکتور) — `industrial-lighting`
  - روشنایی اداری و تجاری — `office-commercial-lighting`
  - روشنایی خیابانی — `street-lighting`
  - چراغ اضطراری — `emergency-lighting`

### ۹. اتصالات و یراق برقی
- slug: `electrical-fittings`
- en: Electrical Fittings | ar: التوصيلات والملحقات الكهربائية | fa-AF: اتصالات و یراق برقی
- زیردسته‌ها:
  - ترمینال و کابل‌شو — `terminal-cable-lug`
  - کانکتور و کلمپ — `connector-clamp`
  - داکت و ترانکینگ — `duct-trunking`
  - لوله و اتصالات برقی — `conduit-fittings`
  - ارت و صاعقه‌گیر — `earthing-lightning`

### ۱۰. ابزار و تجهیزات کارگاهی
- slug: `tools-workshop`
- en: Tools & Workshop Equipment | ar: الأدوات ومعدات الورش | fa-AF: ابزار و تجهیزات کارگاهی
- زیردسته‌ها:
  - ابزار برقی — `power-tools`
  - ابزار دستی برقکار — `electrician-hand-tools`
  - تجهیزات ایمنی و تست — `safety-test-equipment`

### ۱۱. تجهیزات پست و شبکه انتقال
- slug: `substation-transmission`
- en: Substation & Transmission Equipment | ar: معدات المحطات الفرعية وشبكات النقل | fa-AF: تجهیزات پست و شبکه انتقال
- زیردسته‌ها:
  - ترانسفورماتور قدرت پست — `substation-power-transformer`
  - بریکر و تجهیزات کلیدزنی پست (GIS/AIS) — `substation-switchgear-gis-ais`
  - سکسیونر و ارت‌گیر پست — `substation-disconnector-earthing`
  - ترانس جریان و ولتاژ پست — `substation-ct-pt`
  - عایق‌ها و بوشینگ پست — `substation-insulator-bushing`
  - تجهیزات حفاظت و کنترل پست — `substation-protection-control`
  - سازه و تجهیزات خط انتقال — `transmission-line-equipment`

---

## ۳) توضیح کوتاه سئو (برای هر دسته — ۴ زبان)

> این متن‌ها در فیلد `seo_description` هر دسته (حداکثر ۱۵۵ کاراکتر) و `description` (توضیح کامل‌تر) قرار می‌گیرند.

| دسته | fa | en | ar | fa-AF |
|---|---|---|---|---|
| ترانسفورماتور و لوازم جانبی | تأمین انواع ترانسفورماتور توزیع، قدرت، خشک و روغنی همراه با تپ‌چنجر، بوشینگ و لوازم جانبی اصل. | Supply of distribution, power, dry and oil transformers with tap changers, bushings and genuine accessories. | توريد محولات التوزيع والقدرة والجافة والزيتية مع مفاتيح التغيير والعوازل والملحقات الأصلية. | تأمین انواع ترانسفورمر توزیع، قدرت، خشک و روغنی همراه با تپ‌چنجر و بوشینگ. |
| کابل و سیم | خرید کابل قدرت فشار ضعیف و متوسط XLPE، کابل کنترل، افشان، نسوز و متعلقات کابل با کیفیت استاندارد. | LV and MV XLPE power cables, control cables, flexible and fire-resistant wires plus cable accessories. | كابلات القدرة للجهد المنخفض والمتوسط XLPE وكابلات التحكم والمرنة والمقاومة للحريق وملحقاتها. | کابل قدرت فشار ضعیف و متوسط XLPE، کابل کنترل، افشان و نسوز با لوازم کابل. |
| تابلو برق و سوییچ‌گیر | طراحی و تأمین تابلو برق فشار ضعیف و متوسط، تابلو کنترل PLC، بانک خازنی و کلیدهای قدرت VCB/SF6. | LV and MV panels, PLC control panels, capacitor banks and VCB/SF6 power circuit breakers. | لوحات الجهد المنخفض والمتوسط ولوحات التحكم PLC وبنوك المكثفات وقواطع القدرة VCB/SF6. | تابلو برق فشار ضعیف و متوسط، تابلو کنترل PLC، بانک خازنی و کلید قدرت VCB/SF6. |
| کلید و حفاظت فشار ضعیف | انواع کلید مینیاتوری MCB، محافظ جان RCCB/RCBO، کلید اتوماتیک MCCB/ACB، فیوز، رله حفاظتی و کنتاکتور. | MCB, RCCB/RCBO, MCCB/ACB breakers, fuses, protection relays and contactors for LV protection. | قواطع MCB وRCCB/RCBO وMCCB/ACB والفواصم ومرحلات الحماية والكونتاكتورات لحماية الجهد المنخفض. | انواع کلید مینیاتوری MCB، محافظ جان، کلید اتوماتیک، فیوز، رله حفاظتی و کنتاکتور. |
| تجهیزات اندازه‌گیری و کنترل | مولتی‌متر، آمپرمتر و ولت‌متر پنلی، ترانسدیوسر، سنسور، ترموستات و تجهیزات ابزار دقیق صنعتی. | Multimeters, panel meters, transducers, sensors, thermostats and industrial instrumentation. | أجهزة القياس المتعددة ومقاييس اللوحات والمحوّلات وأجهزة الاستشعار والثرموستات وأجهزة القياس الصناعية. | مولتی‌متر، آمپرمتر و ولت‌متر پنلی، ترانسدیوسر، سنسور و تجهیزات ابزار دقیق صنعتی. |
| موتور، ژنراتور و درایو | الکتروموتور فشار ضعیف و متوسط، دیزل‌ژنراتور، اینورتر VFD و سافت‌استارتر با گارانتی معتبر. | LV and MV electric motors, diesel generators, VFD inverters and soft starters with valid warranty. | محركات كهربائية للجهد المنخفض والمتوسط ومولدات ديزل وعاكسات VFD ومشغلات ناعمة. | الکتروموتور فشار ضعیف و متوسط، دیزل‌جنراتور، اینورتر VFD و سافت‌استارتر. |
| انرژی و پشتیبان | UPS و باتری، بانک خازنی و اصلاح ضریب قدرت، شارژر باتری و سیستم‌های خورشیدی تجدیدپذیر. | UPS and batteries, capacitor banks and power factor correction, battery chargers and solar systems. | أنظمة UPS والبطاريات وبنوك المكثفات وتصحيح معامل القدرة وشواحن البطاريات والأنظمة الشمسية. | UPS و باتری، بانک خازنی و اصلاح ضریب قدرت، شارژر باتری و سیستم‌های خورشیدی. |
| روشنایی | روشنایی صنعتی، اداری و تجاری، روشنایی خیابانی و چراغ اضطراری با مصرف بهینه. | Industrial, office and commercial lighting, street lighting and emergency lights with efficient consumption. | إضاءة صناعية ومكتبية وتجارية وإضاءة الشوارع ومصابيح الطوارئ بكفاءة عالية. | روشنایی صنعتی، اداری و تجاری، روشنایی خیابانی و چراغ اضطراری. |
| اتصالات و یراق برقی | ترمینال و کابل‌شو، کانکتور و کلمپ، داکت و ترانکینگ، لوله برقی و تجهیزات ارت و صاعقه‌گیر. | Terminals and cable lugs, connectors and clamps, ducts and trunking, conduits, earthing and lightning protection. | أطراف الكابلات والموصلات والمشابك ومجاري الكابلات والمواسير والتأريض ومانعات الصواعق. | ترمینال و کابل‌شو، کانکتور و کلمپ، داکت و ترانکینگ، لوله برقی و تجهیزات ارت. |
| ابزار و تجهیزات کارگاهی | ابزار برقی و دستی برقکار، تجهیزات ایمنی و تست برای کارگاه‌ها و پروژه‌های صنعتی. | Power and hand tools for electricians, safety and test equipment for workshops and industrial projects. | أدوات كهربائية ويدوية للكهربائيين ومعدات السلامة والاختبار للورش والمشاريع الصناعية. | ابزار برقی و دستی برقکار، تجهیزات ایمنی و تست برای کارگاه‌ها و پروژه‌های صنعتی. |
| تجهیزات پست و شبکه انتقال | تجهیزات پست فشار قوی: ترانس قدرت، بریکر GIS/AIS، سکسیونر، CT/PT، عایق، بوشینگ و تجهیزات خط انتقال. | HV substation equipment: power transformers, GIS/AIS breakers, disconnectors, CT/PT, insulators, bushings and transmission line equipment. | معدات المحطات الفرعية: محولات القدرة وقواطع GIS/AIS والفاصلات ومحولات CT/PT والعوازل ومعدات خطوط النقل. | تجهیزات پست فشار قوی: ترانس قدرت، بریکر GIS/AIS، سکسیونر، CT/PT، عایق و بوشینگ. |

---

## ۴) اسکیمای پیشنهادی (برای Trae)

```
Brand
  name (localized) | slug | logo (خالی) | description (localized) | website

Category
  name (localized) | slug | parent (self-relation) | description (localized)
  seo_title (localized) | seo_description (localized) | image (خالی) | order

Product
  title (localized) | slug | sku | brand (relation) | categories (many-to-many)
  voltage_level (enum: lv | mv | industrial)
  short_description (localized) | description (localized, rich-text)
  specs (repeater: key / value) | gallery (خالی)
  price | stock | is_available   ← فیلدهای فروشگاه آینده، فعلاً خالی

Article
  title (localized) | slug | cover (خالی) | body (rich-text, localized)
  author | tags | related_products (relation)

Activity   ← کدهای ISIC شرکت
  code | title (localized) | description (localized)
```

### کدهای ISIC ثبت‌شده شرکت (برای Content-Type «Activity»)
۲۸۲۹۱۹ — تولید تجهیزات نیروگاهی
۷۲۱۱۲۲ — تحقیق و توسعه (تولید تجهیزات برق)
۳۵۱۰۲۱ — صادرات و واردات برق
۳۵۱۰۲۰ — خدمات پیمانکاری نیرو
۸۲۹۳۰۲ — خدمات مشاوره کارآفرینی
۳۵۱۰۰۱ — نیروگاه تجدیدپذیر خورشیدی
۳۳۲۰۰۱ — نصب ماشین‌آلات و دستگاه‌های صنعتی
۳۵۱۰۰۲ — نیروگاه تجدیدپذیر بادی
۴۲۱۰۰۴ — خدمات پیمانکاری راه و ترابری
۴۲۹۰۲۲ — خدمات پیمانکاری
۲۷۴۰۰۱ — تولید ابزار روشنایی برق و غیربرق
۴۲۱۰۰۵ — خدمات تجهیزات راه و ساختمان
۳۵۱۰۱۲ — نیروگاه مقیاس کوچک و مولد حرارتی
۳۵۱۰۱۰ — نیروگاه مقیاس بزرگ آبی
۳۵۱۰۱۷ — نگهداری و تعمیرات تجهیزات شبکه انتقال و فوق‌توزیع
۳۵۱۰۱۶ — بهره‌برداری و نگهداری از نیروگاه
۳۵۱۰۱۱ — نیروگاه مقیاس بزرگ حرارتی
۴۶۹۰۰۱ — بازرگانی
۳۵۱۰۱۹ — برق
۳۵۱۰۱۴ — خرده‌فروشی و توزیع برق

> شماره ثبت: ۶۸۹۱۷۰ | شناسه ملی: ۱۴۰۱۶۰۰۸۱۰۸ | تاریخ ثبت: ۱۴۰۵/۰۹/۲۴

---

## ۵) چک‌لیست تأیید مدیریت

- [ ] ۱۱ دسته اصلی و زیردسته‌ها تأیید شد
- [ ] نام‌های ۴ زبانه (fa / ar / fa-AF / en) تأیید شد
- [ ] اسلاگ‌های لاتین تأیید شد
- [ ] توضیحات سئو تأیید شد
- [ ] ساختار ۲ سطحی و امکان افزودن سطح سوم تأیید شد
- [ ] فیلدهای فروشگاه آینده (price / stock / is_available) در اسکیما بماند
- [ ] تصاویر فعلاً ثبت نشوند
