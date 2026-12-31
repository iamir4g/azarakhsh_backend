# مشخصات فنی پیاده‌سازی فروشگاه در بک‌اند آذرخش (Payload CMS 3.97)

> نسخه ۱.۰ — ۱۴۰۵/۱۰/۰۹
> مخاطب: Trae (پیاده‌سازی) + مدیر پروژه (تأیید)
> مخزن: `azarakhsh-backend` — Payload CMS 3.97 + Next.js 16 + PostgreSQL + pnpm
> فرانت: `site_azarakhsh` (مصرف‌کننده REST/GraphQL این بک‌اند)

---

## ۰. خلاصه تصمیم‌های تأییدشده

| موضوع | تصمیم |
|---|---|
| نوع فروش | **B2B + B2C همزمان** — قیمت‌گذاری دو سطحی (مصرف‌کننده / همکار) |
| سبد خرید | **فقط برای کاربر ثبت‌نام‌شده** — بدون سبد مهمان |
| واریانت | **بله** — از ابتدا در اسکیما |
| درگاه‌ها | فاز اول: **سامان (SEP)** و **پاسارگاد (PEP)** — معماری قابل توسعه برای اسنپ‌پی، ترب‌پی، پی‌پینگ |
| ارسال | موتور تعرفه شبیه ووکامرس: شرط‌محور + محاسبه‌محور |
| فاکتور | **رسمی / صورتحساب الکترونیکی (سامانه مؤدیان)** — الزامی |
| موجودی | **ردیابی عددی واقعی** + رزرو اتمیک + تاریخچه حرکت |
| زبان‌ها | fa, ar, fa-AF (prs), en — محتوا چندزبانه، قیمت/موجودی/سفارش تک‌زبانه |
| ارز | تومان (IRR) — ساختار آماده برای چندارزی در آینده |

---

## ۱. وضعیت فعلی و آنچه باید اضافه شود

**موجود (طبق فایل دسته‌بندی‌ها):** `Category` (درختی)، `Brand`، `Product`، `Article`، `Activity`، `Media`، `User`.

**باید اضافه/اصلاح شود:**

| کالکشن | وضعیت | توضیح |
|---|---|---|
| `Products` | اصلاح | افزودن `variants[]`، `specs[]`، `unit`، `productType`، فیلدهای SEO، `isFeatured`، `weight`، `warranty` |
| `ProductVariants` | **جدید** | یا به‌صورت `array` داخل Product (توصیه: array برای سادگی ادمین) |
| `Customers` | **جدید** | کاربر فروشگاه (جدا از `Users` ادمین) |
| `CustomerAddresses` | **جدید** | آدرس‌های مشتری |
| `Carts` | **جدید** | سبد خرید کاربر لاگین‌شده |
| `Orders` | **جدید** | سفارش با snapshot کامل |
| `Payments` | **جدید** | تراکنش درگاه |
| `Invoices` | **جدید** | فاکتور رسمی / صورتحساب الکترونیکی |
| `ShippingMethods` | **جدید** | روش‌های ارسال + قواعد تعرفه |
| `ShippingZones` | **جدید** | استان/شهر و هزینه‌های منطقه‌ای |
| `Coupons` | **جدید** | کد تخفیف |
| `StockMovements` | **جدید** | تاریخچه ورود/خروج موجودی |
| `Redirects` | **جدید** | ریدایرکت ۳۰۱ هنگام تغییر اسلاگ |
| `SearchSynonyms` | **جدید** | مترادف‌های جست‌وجو |
| `Settings` (global) | **جدید** | تنظیمات فروشگاه: مالیات، ارز، حداقل سفارش، شماره‌ها |
| `Notifications` | **جدید** | لاگ ایمیل/پیامک ارسالی |

---

## ۲. قواعد عمومی پیاده‌سازی

1. **همه کالکشن‌ها** در `src/collections/`، با `access` صریح (نه پیش‌فرض).
2. **همه مبالغ** به‌صورت `integer` و **به ریال** ذخیره شوند (نه تومان، نه float). تبدیل به تومان فقط در نمایش. دلیل: جلوگیری از خطای گرد کردن.
3. **همه تاریخ‌ها** UTC در دیتابیس؛ نمایش با `Asia/Tehran`.
4. **slug** لاتین، یکتا، `index: true`، در همه زبان‌ها یکسان.
5. **localized: true** فقط روی: `name`, `title`, `summary`, `content`, `seo_title`, `seo_description`, `specs.label`, `alt`.
6. **هرگز localized نشود:** قیمت، موجودی، SKU، بارکد، وضعیت سفارش، مبالغ.
7. **حذف نرم**: کالکشن‌های سفارش/فاکتور/پرداخت `trash: false` (حذف فیزیکی ممنوع) — فقط `status: cancelled/void`.
8. **audit**: هر کالکشن مالی `createdBy`, `updatedBy` + کالکشن `AuditLog` (action, collection, docId, userId, diff, createdAt).
9. **اعتبارسنجی** با `zod` در endpointهای سفارشی؛ فیلدهای Payload با `required`/`validate`.
10. **تراکنش**: هر عملیات موجودی/سفارش در `payload.db.transaction` (Drizzle) اجرا شود.

---

## ۳. کالکشن `Products` — ساختار نهایی

```ts
// src/collections/Products.ts  (نمای شماتیک — Trae با تایپ‌های Payload پیاده کند)
fields: [
  { name: 'sku', type: 'text', required: true, unique: true, index: true },
  { name: 'slug', type: 'text', required: true, unique: true, index: true },
  { name: 'title', type: 'text', localized: true, required: true },
  { name: 'summary', type: 'textarea', localized: true },
  { name: 'content', type: 'richText', localized: true },
  { name: 'brand', type: 'relationship', relationTo: 'brands', required: true, index: true },
  { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true, required: true, index: true },
  { name: 'productType', type: 'select', options: ['simple','variable'], defaultValue: 'simple' },
  { name: 'voltageLevel', type: 'select', options: ['LV','MV','HV','NA'], index: true },
  { name: 'unit', type: 'select', options: ['عدد','متر','حلقه','دستگاه','کیلوگرم','بسته'], required: true },
  { name: 'weightGrams', type: 'number', required: true },   // برای محاسبه ارسال
  { name: 'dimensions', type: 'group', fields: [length,width,height] }, // سانتی‌متر
  { name: 'warrantyMonths', type: 'number' },
  { name: 'countryOfOrigin', type: 'text' },
  { name: 'hsCode', type: 'text' },                          // کد تعرفه گمرکی (اختیاری)
  // --- واریانت‌ها ---
  { name: 'hasVariants', type: 'checkbox', defaultValue: false },
  { name: 'variantOptions', type: 'array', fields: [        // مثال: [{name:'آمپراژ', values:['6A','10A','16A']}]
      { name: 'name', type: 'text', localized: true, required: true },
      { name: 'values', type: 'array', fields: [{ name: 'value', type: 'text', localized: true }] },
  ]},
  { name: 'variants', type: 'array', fields: [
      { name: 'sku', type: 'text', required: true, index: true },
      { name: 'barcode', type: 'text' },
      { name: 'optionValues', type: 'array', fields: [{ name:'option', type:'text' }, { name:'value', type:'text' }] },
      { name: 'price', type: 'number', required: true },          // ریال — قیمت مصرف‌کننده
      { name: 'wholesalePrice', type: 'number' },                 // ریال — قیمت همکار (B2B)
      { name: 'compareAtPrice', type: 'number' },                 // قیمت قبل از تخفیف (خط‌خورده)
      { name: 'costPrice', type: 'number' },                      // بهای تمام‌شده (فقط ادمین)
      { name: 'stock', type: 'number', required: true, defaultValue: 0, min: 0 },
      { name: 'reserved', type: 'number', defaultValue: 0, admin: { readOnly: true } },
      { name: 'lowStockThreshold', type: 'number', defaultValue: 5 },
      { name: 'weightGrams', type: 'number' },
      { name: 'image', type: 'upload', relationTo: 'media' },
      { name: 'isActive', type: 'checkbox', defaultValue: true },
  ]},
  // --- مشخصات فنی ---
  { name: 'specs', type: 'array', fields: [
      { name: 'group', type: 'text', localized: true },   // «الکتریکی»، «مکانیکی»
      { name: 'label', type: 'text', localized: true, required: true },
      { name: 'value', type: 'text', localized: true, required: true },
      { name: 'unit', type: 'text' },
  ]},
  { name: 'datasheet', type: 'upload', relationTo: 'media' },  // PDF کاتالوگ
  { name: 'images', type: 'array', fields: [{ image: upload, alt: text localized }] },
  { name: 'tags', type: 'array', fields: [{ tag: text }] },
  // --- SEO ---
  { name: 'seo', type: 'group', fields: [
      { name: 'title', type: 'text', localized: true },
      { name: 'description', type: 'textarea', localized: true },
      { name: 'ogImage', type: 'upload', relationTo: 'media' },
      { name: 'canonical', type: 'text' },
      { name: 'noindex', type: 'checkbox', defaultValue: false },
  ]},
  // --- وضعیت ---
  { name: 'status', type: 'select', options: ['draft','published','archived'], defaultValue: 'draft', index: true },
  { name: 'publishedAt', type: 'date' },
  { name: 'isFeatured', type: 'checkbox', defaultValue: false },
  { name: 'relatedProducts', type: 'relationship', relationTo: 'products', hasMany: true },
]
```

**قواعد کلیدی:**
- اگر `hasVariants = false` → یک واریانت پیش‌فرض خودکار ساخته شود (SKU = SKU محصول) تا منطق فروش یکسان بماند. **همه‌جا با `variantId` کار شود، نه `productId`.**
- `stock` نمایشی = `stock - reserved`.
- قیمت مؤثر برای مشتری: اگر `customer.type === 'wholesale'` و `wholesalePrice` مقدار داشت → `wholesalePrice`، وگرنه `price`. این منطق در یک helper واحد `resolvePrice(variant, customer)`.
- `costPrice` با `access.read` فقط برای نقش `admin` و `accountant`.

---

## ۴. کالکشن‌های مشتری و آدرس

### `Customers`
- `phone` (text, unique, index) — شناسه ورود
- `email` (email, unique, optional)
- `password` (auth: true — کالکشن auth جدا از `Users` ادمین)
- `firstName`, `lastName`
- `customerType`: `retail | wholesale` (پیش‌فرض `retail`)
- `companyName`, `nationalId` (کد ملی/شناسه ملی), `economicCode` (کد اقتصادی), `registrationNumber` (شماره ثبت)
- `b2bStatus`: `none | pending | approved | rejected` — فقط `approved` قیمت همکار می‌بیند
- `b2bDocuments`: array (upload: کارت ملی، آگهی روزنامه، جواز کسب)
- `creditLimit` (number, ریال) — سقف اعتبار خرید نسیه B2B (فاز ۲)
- `isActive`, `emailVerified`, `phoneVerified`
- `lastLoginAt`

### `CustomerAddresses`
- `customer` (relationship, required, index)
- `title` (مثل «انبار مرکزی»)
- `province`, `city`, `district`
- `address` (textarea), `postalCode`
- `receiverName`, `receiverPhone`
- `isDefault`, `isBilling`, `isShipping`
- `geo` (point — اختیاری)

---

## ۵. سبد خرید و سفارش

### `Carts` (یک سبد فعال به‌ازای هر مشتری)
- `customer` (relationship, unique, index)
- `items`: array
  - `product` (relationship), `variantId` (text), `variantSku`
  - `titleSnapshot`, `variantLabelSnapshot` (مثل «۱۶A — تک‌پل»)
  - `unitPrice` (ریال — قیمت لحظه افزودن؛ در هر بار مشاهده سبد بازمحاسبه شود)
  - `quantity`, `lineTotal`
  - `weightGrams`
- `couponCode`, `shippingMethod`, `shippingCost`
- `subtotal`, `discountTotal`, `taxTotal`, `grandTotal`
- `expiresAt` (سبدهای راکد پس از ۳۰ روز پاک شوند — job در worker)

### `Orders`
- `orderNumber` (text, unique, index) — فرمت `AZ-1405-000123` (شمارنده سالانه در `Settings`)
- `customer` (relationship, required, index)
- `customerType` (snapshot: retail/wholesale)
- `items`: array (snapshot کامل — قیمت‌ها بعد از ثبت هرگز تغییر نکنند)
  - `product`, `variantId`, `sku`, `title`, `variantLabel`, `unit`
  - `unitPrice`, `quantity`, `lineTotal`, `discountShare`, `taxShare`, `weightGrams`
- `amounts`: group — `subtotal`, `discountTotal`, `shippingCost`, `taxRate` (پیش‌فرض ۱۰), `taxTotal`, `grandTotal`, `paidTotal`, `refundedTotal`
- `shippingAddress` (group — snapshot کامل آدرس، نه relationship)
- `billingAddress` (group — snapshot)
- `shippingMethod` (relationship snapshot + نام و کد روش)
- `coupon` (relationship + `couponCodeSnapshot`)
- `paymentMethod`: `online | bank_transfer | cash_on_delivery | credit`
- `status`: `draft | pending_payment | paid | processing | ready_to_ship | shipped | delivered | cancelled | refunded | failed`
- `paymentStatus`: `unpaid | paid | partially_paid | refunded`
- `invoiceRequested` (checkbox), `invoice` (relationship → invoices)
- `customerNote`, `adminNote`
- `trackingCode`, `shippedAt`, `deliveredAt`, `cancelledAt`, `cancelReason`
- `stockReserved` (checkbox), `stockDeducted` (checkbox) — برای idempotency
- `events`: array — `{ status, at, byUser, note }` (تاریخچه تغییر وضعیت)

**ماشین حالت مجاز:**
```
draft → pending_payment → paid → processing → ready_to_ship → shipped → delivered
pending_payment → failed | cancelled
paid → refunded | cancelled (با بازگشت موجودی)
processing/ready_to_ship → cancelled (با بازگشت موجودی)
```
هر تغییر وضعیت باید: (۱) در `events` ثبت شود، (۲) موجودی را درست تغییر دهد، (۳) ایمیل/پیامک بفرستد (job در worker).

**قواعد موجودی (بحرانی):**
- هنگام `pending_payment`: `reserved += qty` (نه کسر `stock`).
- هنگام `paid`: `stock -= qty` و `reserved -= qty` + ثبت `StockMovement` نوع `sale`.
- هنگام `cancelled/failed` از `pending_payment`: `reserved -= qty`.
- هنگام `refunded`: `stock += qty` + `StockMovement` نوع `return`.
- همه در یک تراکنش با `SELECT ... FOR UPDATE` روی ردیف واریانت.
- اگر موجودی کافی نبود → خطای `INSUFFICIENT_STOCK` با لیست اقلام.

### `StockMovements`
- `variantId`, `product`, `sku`
- `type`: `purchase | sale | return | adjustment | transfer_in | transfer_out | damage`
- `quantity` (مثبت/منفی), `balanceAfter`
- `reference` (orderNumber / دستی), `note`, `createdBy`, `createdAt`

---

## ۶. پرداخت — معماری درگاه

### `Payments`
- `order` (relationship, index), `customer`
- `gateway`: `saman | pasargad | snapppay | torobpay | payping | manual`
- `amount` (ریال), `currency` (IRR)
- `authority` / `token` (text, index) — شناسه تراکنش درگاه
- `refId` / `rrn` / `traceNo` (text) — شماره پیگیری بانکی
- `cardPan` (text — ۶ رقم اول و ۴ رقم آخر، هرگز PAN کامل)
- `status`: `initiated | redirected | verified | failed | cancelled | reversed | refunded`
- `requestPayload` (json), `verifyPayload` (json), `callbackPayload` (json) — برای حسابرسی
- `errorCode`, `errorMessage`
- `verifiedAt`, `reversedAt`
- `idempotencyKey` (text, unique) — جلوگیری از verify دوباره

### اینترفیس انتزاعی (الزامی)
```ts
// src/lib/payments/types.ts
export interface PaymentGateway {
  readonly id: string;
  initiate(input: { order: Order; amount: number; callbackUrl: string; mobile?: string; description?: string }):
    Promise<{ authority: string; redirectUrl: string }>;
  verify(input: { authority: string; amount: number }):
    Promise<{ ok: boolean; refId?: string; cardPan?: string; raw: unknown; errorCode?: string; errorMessage?: string }>;
  reverse?(input: { authority: string; amount: number }): Promise<{ ok: boolean; raw: unknown }>;
}
```
- رجیستری: `src/lib/payments/registry.ts` — انتخاب بر اساس `gateway` در `Settings.paymentGateways` (فعال/غیرفعال + ترتیب نمایش).
- کلیدها فقط در `.env`: `SAMAN_TERMINAL_ID`, `SAMAN_TERMINAL_KEY`, `PASARGAD_TERMINAL_ID`, `PASARGAD_MERCHANT_ID`, `PASARGAD_TERMINAL_KEY` (نام‌ها را با مستندات رسمی هر PSP تطبیق دهید).
- **callback** در `src/app/(payload)/api/payments/[gateway]/callback/route.ts` — بدون auth، ولی:
  - مبلغ برگشتی با مبلغ سفارش تطبیق داده شود.
  - `verify` فقط یک بار (idempotencyKey = `${orderId}:${authority}`).
  - پاسخ همیشه به صفحه نتیجه فرانت ریدایرکت شود، نه JSON خام.
- **reverse** برای تراکنش‌های ناموفق پس از کسر وجه (طبق مستندات هر PSP).
- `manual` (کارت‌به‌کارت / پرداخت در محل): پرداخت با `status: initiated` ساخته می‌شود و ادمین آن را `verified` می‌کند.

**نکات مستندات (تأیید نهایی با مستندات رسمی PSP انجام شود):**
- **سامان (SEP):** دریافت توکن از `sep.shaparak.ir` سپس ریدایرکت کاربر به `OnlinePG/SendToken?token=...`؛ تأیید با متد `verify` و برگشت با `reverse`. پارامترهای کلیدی: `TerminalID`, `Amount`, `ResNum` (شماره سفارش), `RedirectURL`, `CellNumber`.
- **پاسارگاد (PEP):** REST — `POST https://pep.shaparak.ir/Api/v1/Payment/GetToken` سپس ریدایرکت به `StartPay`؛ تأیید با `VerifyPayment` و برگشت با `ReversePayment`. پارامترها: `TerminalID`, `MerchantID`, `Amount`, `InvoiceNumber`, `InvoiceDate`, `CallbackURL`.
- ⚠️ هر دو PSP نسخه‌های مستندات متفاوت دارند؛ Trae باید نسخه‌ای را که **قرارداد پذیرندگی شرکت** بر آن است از مدیر پروژه بگیرد و کد را با همان تطبیق دهد. ساختار `requestPayload/verifyPayload` برای همین است.

---

## ۷. فاکتور رسمی و صورتحساب الکترونیکی

### `Invoices`
- `invoiceNumber` (text, unique) — شماره یکتای صورتحساب (سریال + شمارنده)
- `invoiceType`: `normal | return | corrective` (اصلاحی)
- `order` (relationship), `customer`
- `issueDate`, `issueTime`
- **طرفین (الزامی طبق الگوی صورتحساب الکترونیکی):**
  - فروشنده: از `Settings.company` (نام حقوقی، شناسه ملی، کد اقتصادی، شماره ثبت، آدرس، کد پستی، شماره تلفن)
  - خریدار: `buyerType` (`natural | legal`), `name`, `nationalId`, `economicCode`, `registrationNumber`, `address`, `postalCode`, `phone`, `email`
- `items`: array — `{ rowNo, productCode (SKU), description, unit, quantity, unitPrice, discount, taxRate, taxAmount, lineTotal }`
- `totals`: `subtotal`, `discount`, `taxableAmount`, `taxTotal`, `grandTotal`, `paidAmount`
- `taxRate` (پیش‌فرض ۱۰٪ — از `Settings.taxRate` خوانده شود، نه هاردکد)
- `paymentInfo`: `{ method, paidAt, refId, traceNo }`
- `electronicInvoice`: group
  - `status`: `not_sent | queued | sent | accepted | rejected | cancelled`
  - `uid` (شناسه یکتای صورتحساب در سامانه مؤدیان)
  - `taxId` (شماره منحصربه‌فرد مالیاتی)
  - `sentAt`, `responsePayload` (json), `errorMessage`
- `pdf` (upload — نسخه PDF تولیدشده)
- `status`: `draft | issued | cancelled | voided`

**الزامات:**
- شماره فاکتور باید **بدونgap و ترتیبی** باشد — با sequence در Postgres یا جدول شمارنده + قفل.
- فاکتور صادرشده قابل ویرایش نیست؛ فقط `corrective` صادر می‌شود.
- تولید PDF با `pdfkit` یا `puppeteer` — قالب فارسی RTL با فونت وزیرمتن/ایران‌سنس.
- ارسال به سامانه مؤدیان: یک job در `src/worker` که فاکتورهای `queued` را می‌فرستد و وضعیت را بروزرسانی می‌کند. **جزئیات API مؤدیان باید از مستندات رسمی سازمان امور مالیاتی گرفته شود** — Trae نباید آدرس/ساختار را حدس بزند؛ این بخش را با `TODO` و آداپتور خالی پیاده کند تا مدارک دسترسی (کلید و شناسه حافظه مالیاتی) آماده شود.
- اگر مشتری فاکتور رسمی نخواست، `invoiceRequested = false` ولی فاکتور فروش داخلی همچنان صادر شود.

---

## ۸. ارسال — موتور تعرفه (شبیه ووکامرس)

### `ShippingZones`
- `name` (مثل «تهران»، «مراکز استان»، «سایر شهرها»، «خارج از کشور»)
- `provinces`: array (نام استان‌ها) — اگر خالی بود، «همه»
- `cities`: array (اختیاری — محدودتر)
- `isActive`

### `ShippingMethods`
- `name` (localized: «پست پیشتاز»، «تیپاکس»، «باربری»، «ارسال رایگان»)
- `code` (unique)
- `zone` (relationship → shipping-zones)
- `isActive`, `order` (ترتیب نمایش)
- **شرایط اعمال (Conditions) — همه باید برقرار باشند:**
  - `minOrderAmount`, `maxOrderAmount` (ریال)
  - `minWeightGrams`, `maxWeightGrams`
  - `customerTypes`: `[retail, wholesale]`
  - `allowedCategories`: relationship (اختیاری — مثلاً باربری فقط برای کابل‌ها)
  - `excludedCategories`
  - `requiresPostalCode` (checkbox)
- **نحوه محاسبه (Calculation):**
  - `calcType`: `flat | weight_tiers | percentage | free | per_item`
  - `flatCost` (ریال)
  - `weightTiers`: array — `{ fromGrams, toGrams, cost }` (پله‌ای)
  - `percentage`: number (درصد از جمع سفارش)
  - `minCost`, `maxCost` (سقف/کف هزینه)
  - `freeOverAmount` (ریال — بالای این مبلغ رایگان)
  - `extraPerKgGrams` (هزینه هر کیلوگرم اضافه)
- `estimatedDaysMin`, `estimatedDaysMax`
- `codAllowed` (checkbox — پرداخت در محل)

**الگوریتم انتخاب روش ارسال (endpoint `POST /api/shop/shipping/quote`):**
1. ورودی: `cartId` (یا `items`), `province`, `city`, `postalCode`.
2. فیلتر روش‌های فعال که `zone` آن‌ها استان/شهر را پوشش می‌دهد.
3. اعمال شرط‌ها (مبلغ، وزن، نوع مشتری، دسته‌ها).
4. محاسبه هزینه هر روش.
5. اگر `freeOverAmount` برقرار بود → هزینه صفر با برچسب «ارسال رایگان».
6. خروجی: آرایه `{ methodId, name, cost, estimatedDays, isFree }` مرتب‌شده.
7. اگر هیچ روشی نبود → خطای `NO_SHIPPING_METHOD` با پیام قابل نمایش.

**وزن سفارش** = مجموع `variant.weightGrams || product.weightGrams` × `quantity`.

---

## ۹. کوپن تخفیف

### `Coupons`
- `code` (unique, uppercase), `description`
- `discountType`: `percentage | fixed`
- `discountValue` (درصد یا ریال)
- `maxDiscountAmount` (سقف برای درصدی)
- `minOrderAmount`
- `startsAt`, `expiresAt`
- `usageLimit` (کل), `usageLimitPerCustomer`
- `usedCount` (readOnly)
- `applicableProducts`, `applicableCategories`, `excludedProducts`
- `customerTypes`: `[retail, wholesale]`
- `firstOrderOnly` (checkbox)
- `isActive`

**اعتبارسنجی در `POST /api/shop/coupons/validate`** با پیام خطای دقیق: منقضی، غیرفعال، سقف استفاده، حداقل مبلغ، مخصوص مشتری دیگر، قبلاً استفاده شده.

---

## ۱۰. جست‌وجو و فیلتر

### نرمال‌سازی فارسی (helper واحد `normalizeFa`)
- تبدیل `ي→ی`, `ك→ک`, `ۀ→ه`, `ة→ه`, `أإآ→ا`
- حذف/یکسان‌سازی نیم‌فاصله (ZWNJ) و کشیده (`ـ`)
- تبدیل ارقام فارسی/عربی به لاتین
- حذف اعراب
- lowercase برای لاتین

### ایندکس
- ستون `searchVector` (tsvector) روی Products با وزن: `title` (A)، `sku` (A)، `brand.name` (B)، `specs` (C)، `summary` (C).
- `pg_trgm` برای تحمل غلط املایی (`similarity > 0.3`).
- Trigger/هوک `afterChange` برای بروزرسانی `searchVector`.
- جست‌وجو روی **همه زبان‌ها** (چون یک محصول ممکن است فقط فارسی عنوان داشته باشد).

### Endpoint `GET /api/shop/search`
پارامترها: `q`, `category` (با زیرشاخه‌ها), `brand[]`, `voltageLevel`, `minPrice`, `maxPrice`, `inStock`, `sort` (`relevance|newest|price_asc|price_desc|best_selling`), `page`, `limit`, `locale`.
خروجی: `{ docs, totalDocs, page, totalPages, facets: { brands: [{id,name,count}], categories: [...], priceRange: {min,max} } }`.

### `SearchSynonyms`
- `term` (مثل «محافظ جان»), `synonyms[]` (مثل «RCCB», «GFCI», «کلید جان»), `isActive`.
- در زمان جست‌وجو، مترادف‌ها به کوئری اضافه شوند (OR).

---

## ۱۱. SEO

- فیلدهای `seo` روی Products, Categories, Brands, Articles (title/description/ogImage/canonical/noindex).
- **Endpoint `GET /api/seo/sitemap.xml`** — چندزبانه با `hreflang` برای `fa, ar, fa-AF, en` + `x-default`.
- **`GET /api/seo/robots.txt`** — با ارجاع به sitemap.
- **JSON-LD** تولیدشده در بک‌اند (endpoint `GET /api/seo/jsonld/product/:slug`):
  - `Product` با `offers[]` (هر واریانت یک offer با `price`, `priceCurrency: IRR`, `availability`), `brand`, `sku`, `gtin` (بارکد).
  - `BreadcrumbList` از مسیر دسته‌ها.
  - `Organization` از `Settings.company`.
- **`Redirects`**: `{ from, to, type: 301|302, isActive }` — هوک `afterChange` روی Category/Product/Article: اگر slug عوض شد، رکورد ریدایرکت خودکار ساخته شود.
- `canonical` برای صفحات فیلترشده (مثلاً `?brand=x`) به صفحه اصلی دسته اشاره کند.

---

## ۱۲. گزارش‌ها (ادمین)

Endpointهای گزارش در `src/app/(payload)/api/admin/reports/` با `access` نقش‌محور:

| گزارش | خروجی |
|---|---|
| فروش در بازه | جمع فروش، تعداد سفارش، میانگین سبد، تفکیک روزانه |
| فروش به تفکیک دسته/برند | جدول + سهم درصدی |
| پرفروش‌ترین محصولات/واریانت‌ها | top N با تعداد و مبلغ |
| سفارش‌های ناتمام | `pending_payment` بیش از ۳۰ دقیقه، `processing` بیش از X روز |
| موجودی بحرانی | `stock <= lowStockThreshold` |
| کالای راکد | بدون فروش در X روز |
| نرخ تبدیل سبد | سبد ایجادشده / سفارش ثبت‌شده / پرداخت موفق |
| تراکنش‌های ناموفق درگاه | به تفکیک درگاه و کد خطا |
| گزارش مالیاتی | جمع مالیات، فاکتورهای صادرشده/ردشده |
| خروجی CSV/Excel | همه گزارش‌ها با `?format=csv` |

**نکته:** گزارش‌های سنگین باید در `src/worker` به‌صورت job تولید و در `Reports` کش شوند (نه محاسبه لحظه‌ای روی هر درخواست).

---

## ۱۳. نقش‌ها و دسترسی

| نقش | دسترسی |
|---|---|
| `admin` | همه‌چیز |
| `shopManager` | محصولات، دسته‌ها، سفارش‌ها، کوپن، ارسال، گزارش‌ها |
| `contentEditor` | محصولات (بدون قیمت/موجودی)، مقالات، دسته‌ها، SEO |
| `warehouse` | موجودی، `StockMovements`، وضعیت ارسال سفارش |
| `accountant` | فاکتورها، پرداخت‌ها، گزارش مالی، `costPrice` |
| `support` | مشاهده سفارش‌ها و مشتریان (فقط خواندن) |

- `Settings` (کلید درگاه، تنظیمات مالیاتی) فقط `admin`.
- `costPrice` فقط `admin` و `accountant`.
- مشتری‌ها فقط داده خودشان را ببینند (access با `where: { customer: { equals: user.id } }`).

---

## ۱۴. تنظیمات سراسری (`Settings` global)

- `company`: نام حقوقی، نام تجاری، شناسه ملی، کد اقتصادی، شماره ثبت، آدرس، کد پستی، تلفن، ایمیل، لوگو، امضا
- `currency`: `IRR`, `displayUnit: toman`
- `taxRate`: 10 (درصد) + `taxIncluded` (checkbox — آیا قیمت‌ها با مالیات هستند)
- `orderNumberPrefix`, `orderNumberCounter`, `orderNumberYear`
- `invoiceNumberPrefix`, `invoiceNumberCounter`
- `paymentGateways`: array — `{ gateway, isActive, order, title, description }`
- `minOrderAmount` (ریال)
- `stockReservationMinutes` (پیش‌فرض ۳۰ — پس از آن سفارش `pending_payment` منقضی و موجودی آزاد می‌شود)
- `b2b`: `{ autoApprove, minOrderAmount, requireDocuments }`
- `notifications`: `{ orderPaidTemplate, orderShippedTemplate, ... }`
- `socialLinks`, `contactInfo`

---

## ۱۵. Endpointهای REST فروشگاه (قرارداد با فرانت)

همه زیر `/api/shop`، پاسخ استاندارد `{ success, data, message?, errors? }`:

**عمومی**
- `GET /api/shop/products` — لیست با فیلتر و صفحه‌بندی
- `GET /api/shop/products/:slug` — جزئیات + واریانت‌ها + مشخصات + مرتبط‌ها
- `GET /api/shop/categories` — درخت کامل
- `GET /api/shop/categories/:slug` — دسته + محصولات + زیرشاخه‌ها
- `GET /api/shop/brands`
- `GET /api/shop/search`
- `GET /api/shop/filters` — facetهای موجود برای صفحه دسته

**احراز هویت مشتری**
- `POST /api/shop/auth/register` — موبایل + رمز (و کد پیامکی در فاز ۲)
- `POST /api/shop/auth/login`
- `POST /api/shop/auth/logout`
- `POST /api/shop/auth/forgot-password`, `POST /api/shop/auth/reset-password`
- `GET /api/shop/auth/me`

**سبد (نیازمند لاگین)**
- `GET /api/shop/cart`
- `POST /api/shop/cart/items` — `{ variantId, quantity }`
- `PATCH /api/shop/cart/items/:itemId` — `{ quantity }`
- `DELETE /api/shop/cart/items/:itemId`
- `DELETE /api/shop/cart`
- `POST /api/shop/cart/coupon` — `{ code }`
- `DELETE /api/shop/cart/coupon`

**سفارش**
- `POST /api/shop/shipping/quote` — `{ province, city, postalCode }`
- `POST /api/shop/orders` — ایجاد سفارش از سبد (رزرو موجودی)
- `GET /api/shop/orders` — سفارش‌های مشتری
- `GET /api/shop/orders/:orderNumber`
- `POST /api/shop/orders/:orderNumber/cancel`

**پرداخت**
- `POST /api/shop/payments/initiate` — `{ orderNumber, gateway }` → `{ redirectUrl }`
- `GET /api/shop/payments/:gateway/callback` — کالبک PSP
- `GET /api/shop/payments/status/:orderNumber`

**مشتری**
- `GET/POST/PATCH/DELETE /api/shop/addresses`
- `POST /api/shop/b2b/request` — درخواست حساب همکار + آپلود مدارک
- `GET /api/shop/b2b/status`

**ادمین (زیر `/api/admin`)**
- `PATCH /api/admin/orders/:id/status` — تغییر وضعیت با اعتبارسنجی ماشین حالت
- `POST /api/admin/orders/:id/invoice` — صدور فاکتور
- `POST /api/admin/invoices/:id/send-to-tax` — ارسال به مؤدیان
- `POST /api/admin/inventory/adjust` — اصلاح موجودی با ثبت حرکت
- `GET /api/admin/reports/*`

---

## ۱۶. ساختار پوشه پیشنهادی

```
src/
  collections/
    Products.ts  Categories.ts  Brands.ts  Articles.ts  Activities.ts  Media.ts  Users.ts
    Customers.ts  CustomerAddresses.ts
    Carts.ts  Orders.ts  Payments.ts  Invoices.ts
    ShippingZones.ts  ShippingMethods.ts  Coupons.ts
    StockMovements.ts  Redirects.ts  SearchSynonyms.ts  AuditLog.ts  Notifications.ts
  globals/
    Settings.ts
  lib/
    shop/
      pricing.ts        // resolvePrice, tax, totals
      inventory.ts      // reserve, deduct, release, adjust (transactional)
      cart.ts           // add/update/remove, recalculate
      order.ts          // createOrder, state machine, transitions
      shipping.ts       // quote engine
      coupons.ts        // validation
      numbering.ts      // order/invoice counters
      search.ts         // normalizeFa, query builder
      seo.ts            // jsonld, sitemap
    payments/
      types.ts  registry.ts
      saman.ts  pasargad.ts  manual.ts
    invoice/
      pdf.ts  tax-adapter.ts   // آداپتور مؤدیان با TODO
  app/(payload)/api/
    shop/...            // endpointهای عمومی و مشتری
    admin/...           // endpointهای ادمین
    payments/[gateway]/callback/route.ts
  worker/
    index.ts            // jobها: انقضای سبد، انقضای رزرو، ارسال فاکتور، ایمیل، گزارش
```

---

## ۱۷. Jobهای پس‌زمینه (`src/worker`)

| Job | بازه | کار |
|---|---|---|
| `expire-pending-orders` | هر ۵ دقیقه | سفارش‌های `pending_payment` قدیمی‌تر از `stockReservationMinutes` → `cancelled` + آزادسازی موجودی |
| `expire-carts` | روزانه | سبدهای راکد > ۳۰ روز |
| `send-invoice-to-tax` | هر ۱۵ دقیقه | فاکتورهای `queued` |
| `low-stock-alert` | روزانه | ایمیل به انباردار |
| `abandoned-cart-reminder` | روزانه | یادآوری سبد (فاز ۲) |
| `cleanup-payment-logs` | ماهانه | آرشیو `requestPayload` قدیمی |

---

## ۱۸. مهاجرت و Seed

- `scripts/seed.ts` توسعه یابد:
  1. `Settings` پیش‌فرض (مالیات ۱۰٪، ارز IRR، شمارنده‌ها).
  2. ۱۱ دسته + ۵۶ زیردسته از `azarakhsh-categories.md` (۴ زبان).
  3. نقش‌ها و کاربر ادمین.
  4. ۳ روش ارسال نمونه (پست پیشتاز، تیپاکس، باربری) با تعرفه پله‌ای.
  5. ۲ درگاه (غیرفعال، منتظر کلید).
  6. ۵ محصول نمونه با واریانت و موجودی (برای تست).
- Migrationها با `payload migrate:create` — هر تغییر اسکیما migration جدا داشته باشد.

---

## ۱۹. تست‌های الزامی (Vitest)

- `pricing`: قیمت B2B/B2C، تخفیف، مالیات، گرد کردن.
- `inventory`: رزرو همزمان دو سفارش روی آخرین موجودی (باید یکی fail شود).
- `order state machine`: همه انتقال‌های مجاز/غیرمجاز.
- `shipping`: هر `calcType` + شرط‌ها + حالت بدون روش.
- `coupons`: همه حالت‌های خطا.
- `payments`: verify تکراری (idempotency)، مبلغ نامطابق، کالبک ناموفق.
- `normalizeFa`: ی/ک/نیم‌فاصله/ارقام.
- `invoice numbering`: بدون gap تحت درخواست همزمان.

---

## ۲۰. ترتیب اجرا برای Trae

1. **اسکیما**: افزودن/اصلاح کالکشن‌ها + `Settings` + migration + `generate:types`.
2. **هسته فروشگاه**: `pricing`, `inventory`, `cart`, `numbering` + تست.
3. **سفارش**: `order` + state machine + endpointهای مشتری.
4. **ارسال**: `shipping` engine + endpoint quote.
5. **کوپن**.
6. **پرداخت**: اینترفیس + سامان + پاسارگاد + `manual` + کالبک + تست idempotency.
7. **فاکتور**: مدل + PDF + آداپتور مؤدیان (با TODO).
8. **جست‌وجو**: نرمال‌سازی + ایندکس + endpoint + مترادف‌ها.
9. **SEO**: sitemap، robots، JSON-LD، redirects.
10. **گزارش‌ها** + worker jobs.
11. **نقش‌ها و access** نهایی + `AuditLog`.
12. **Seed** کامل + مستندات OpenAPI (`openapi/openapi.yaml` بروزرسانی شود).

---

## ۲۱. موارد باز (نیازمند تصمیم مدیر پروژه)

1. **قرارداد پذیرندگی سامان و پاسارگاد**: نسخه مستندات و نام پارامترها (TerminalID/MerchantID) — Trae باید از مدیر بگیرد.
2. **دسترسی سامانه مؤدیان**: شناسه حافظه مالیاتی، کلید خصوصی، محیط تست/عملیات.
3. **قیمت‌ها با مالیات هستند یا بدون مالیات؟** (`taxIncluded`)
4. **حداقل سفارش** برای B2C و B2B.
5. **تأیید خودکار حساب همکار** یا بررسی دستی مدارک؟
6. **نسیه/اعتبار B2B** در فاز اول لازم است یا فاز ۲؟
7. **پیامک**: کدام پنل (کاوه‌نگار، ملی‌پیامک، فراز‌اسمس)؟ فعلاً فقط ایمیل با nodemailer.
8. **فونت PDF فاکتور** و قالب رسمی مورد تأیید حسابدار.
9. **ارسال خارج از کشور** (افغانستان — چون زبان دری دارید) لازم است؟
