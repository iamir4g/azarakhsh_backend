# مستندات REST API نسخه ۱ (فارسی)

آدرس پایه:

- توسعه: `http://localhost:3001/api/v1`
- تولید: `https://api.anbsgroup.com/api/v1`

قرارداد کامل و ماشین‌خوان: `openapi/openapi.yaml` (تایپ‌های TS: `src/lib/api/generated.ts`، با `pnpm generate:openapi`).

## قواعد کلی

- همه پاسخ‌ها JSON با UTF-8 هستند.
- موفق: `{ "data": ... }` یا `{ "data": ..., "meta": { "pagination": { "page", "limit", "total", "totalPages" } } }`
- خطا: `{ "error": { "code": "...", "message": "...", "fields"?: { "field": "پیام" } } }`
- کدهای خطا: `VALIDATION_ERROR` (400/422)، `NOT_FOUND` (404)، `METHOD_NOT_ALLOWED` (405)، `RATE_LIMITED` (429)، `UNAUTHORIZED` (401)، `FORBIDDEN` (403)، `INTERNAL` (500)
- زبان همیشه در مسیر است: `/api/v1/{locale}/...` با `locale ∈ {fa, en, ar, af}`؛ زبان نامعتبر → 404.
- فقط محتوای `published` برگردانده می‌شود. زبان‌ها fallback ندارند؛ محتوای ترجمه‌نشده خالی/null برمی‌گردد.
- صفحه‌بندی: `?page=1&limit=24` (حداکثر ۱۰۰).
- کش: `Cache-Control: public, max-age=0, s-maxage=...` روی endpointهای عمومی.
- CORS فقط برای originهای `CORS_ORIGINS`.

## Endpointهای عمومی

| متد | مسیر | توضیح |
|---|---|---|
| GET | `/health` | سلامت سرویس و دیتابیس → `{ data: { status, db } }` |
| GET | `/redirects` | ریدایرکت‌های فعال (برای `proxy.ts` فرانت) |
| GET | `/{locale}/settings` | تنظیمات سایت: شرکت، تماس، آدرس، socials، geo، areaServed، storeUrl، defaultSeo |
| GET | `/{locale}/brands` | فهرست برندهای منتشرشده (`channel=site` پیش‌فرض) |
| GET | `/{locale}/brands/{slug}` | برند + ۱۲ محصول اخیر |
| GET | `/{locale}/categories` | درخت دسته‌ها (`?tree=0` فهرست تخت) |
| GET | `/{locale}/categories/{slug}` | دسته + `breadcrumb` + `children` |
| GET | `/{locale}/products` | فهرست محصولات: `?category=&includeChildren=&brand=&q=&sort=newest|oldest|name|name-desc&page=&limit=&channel=site` |
| GET | `/{locale}/products/{slug}` | جزئیات محصول: گالری، مشخصات، ویژگی‌ها، دیتاشیت، برند، دسته، مرتبط‌ها، واریانت‌ها، `alternates` |
| GET | `/{locale}/articles` | فهرست مقالات: `?category=&tag=&q=&page=&limit=` |
| GET | `/{locale}/articles/{slug}` | جزئیات مقاله + محتوای Lexical + مرتبط‌ها + `alternates` |
| GET | `/{locale}/article-categories` | دسته‌های مقاله |
| POST | `/{locale}/contact` | ثبت فرم تماس |

### نکته دسته‌بندی محصولات

- `category={slug}` به‌صورت پیش‌فرض محصولات زیردسته‌ها را هم شامل می‌شود؛ برای فقط همان دسته: `includeChildren=0`.
- مسیرهای عمومی فرانت: `/{locale}/products`، `/{locale}/products/category/{slug}`، `/{locale}/products/{slug}`، `/{locale}/articles`، `/{locale}/articles/{slug}`.

### فرم تماس

```http
POST /api/v1/fa/contact
Content-Type: application/json

{
  "name": "نام",
  "phone": "09121234567",
  "email": "optional@example.com",
  "subject": "موضوع",
  "message": "متن پیام",
  "country": "IR",
  "city": "تهران",
  "sourcePage": "/fa/contact",
  "website": "",
  "utm": { "utm_source": "google" }
}
```

- `website` فیلد honeypot است و باید خالی بماند؛ اگر پر باشد پاسخ 201 بدون ذخیره برمی‌گردد.
- پاسخ موفق: `201` و `{ "data": { "id": 1, "status": "received" } }`
- خطای اعتبارسنجی: `422` با `error.fields` (کلید هر فیلد و پیام فارسی)
- محدودیت: ۵ درخواست در ۱۵ دقیقه به ازای هش IP → `429` با هدر `Retry-After`
- ثبت پیام در `ContactSubmissions` ذخیره و ردیف‌های `NotificationOutbox` ساخته می‌شوند (بدون تماس شبکه‌ای همزمان با فرم).
- هش IP با `PAYLOAD_SECRET` انجام می‌شود و IP خام ذخیره نمی‌شود.

## Endpointهای سرویس فروشگاه

همه نیازمند هدر `Authorization: Bearer <SERVICE_TOKEN>` هستند؛ در غیر این صورت `401`.

| متد | مسیر | توضیح |
|---|---|---|
| GET | `/shop/{locale}/products` | فهرست محصولات کانال `shop` (همان پارامترهای کاتالوگ) |
| GET | `/shop/{locale}/products/{slug}` | جزئیات محصول کانال `shop` |
| GET | `/shop/variants/{sku}` | واریانت (تعبیه‌شده در محصول) با پیش‌فرض `fa` + قیمت + موجودی |
| GET | `/shop/{locale}/variants/{sku}` | همان، در زبان مشخص |
| GET | `/shop/inventory?sku=...` | اسنپ‌شات موجودی یک SKU (stock/reserved/available) |
| POST | `/shop/inventory/adjust` | اصلاح موجودی واریانت + ثبت ردیف در دفتر `StockMovements` |

```http
POST /api/v1/shop/inventory/adjust
Authorization: Bearer <SERVICE_TOKEN>
Content-Type: application/json

{ "sku": "TR-DIST-001", "delta": -1, "reason": "sale", "ref": "ORD-1001" }
```

- `delta` عدد صحیح غیرصفر؛ `reason ∈ {purchase, sale, return, adjustment, transfer_in, transfer_out, damage}`؛ موجودی منفی → `422`.
- پاسخ: `{ "data": { "sku", "stock", "movementId" } }`

## Endpointهای داخلی

```http
POST /api/v1/internal/revalidate
X-Signature: sha256=<hmac-sha256(rawBody, REVALIDATE_SECRET)>
Content-Type: application/json

{ "tags": ["products", "product:distribution-transformer-sample"], "target": "site" }
```

- با امضای معتبر `202` و ساخت ردیف `WebhookDeliveries` برمی‌گرداند؛ امضای نامعتبر `401`.
- Worker ردیف‌های `WebhookDeliveries` را به `POST {SITE_URL}/api/revalidate` با همان امضا و بدنه `{ tags, event, payload, timestamp }` تحویل می‌دهد.

## نقشه به تغییرات ادمین → کش فرانت

| رویداد ادمین | تگ‌های پیشنهادی وبهوک |
|---|---|
| انتشار/ویرایش محصول | `products`، `product:{slug}`، `product-id:{id}`، `home` |
| تغییر برند | `brands`، `brand:{slug}`، `home` |
| تغییر دسته | `categories`، `category:{slug}`، `products`، `home` |
| تغییر مقاله | `articles`، `article:{slug}`، `home` |
| تغییر دسته مقاله | `article-categories`، `article-category:{slug}`، `articles` |
| تغییر قیمت/موجودی/واریانت | `products`، `product-id:{id}`، `home` |

## نمونه پاسخ محصول

```json
{
  "data": {
    "id": 1,
    "slug": "distribution-transformer-sample",
    "name": "ترانسفورماتور توزیع نمونه",
    "shortDescription": "…",
    "description": { "root": { "type": "root", "children": [] } },
    "image": { "url": "http://localhost:3001/api/media/file/transformer.svg", "alt": "…", "sizes": {} },
    "brand": { "id": 1, "slug": "parto-electric", "name": "پرتو الکتریک" },
    "category": { "id": 1, "slug": "transformer", "name": "ترانسفورماتور" },
    "gallery": [],
    "specs": [{ "label": "نوع", "value": "توزیع (نمونه)" }],
    "features": [],
    "datasheet": null,
    "related": [],
    "variants": [{ "id": 1, "sku": "TR-DIST-001", "barcode": null, "options": [{ "name": "توان", "value": "1000 kVA" }], "price": 1250000000, "wholesalePrice": null, "compareAtPrice": null, "stock": 6, "reserved": 0, "available": 6, "inStock": true, "lowStockThreshold": 2, "weightGrams": null, "image": null, "isActive": true }],
    "channels": ["site"],
    "seo": { "title": null, "description": null, "ogImage": null, "noIndex": false },
    "alternates": {
      "fa": { "slug": "distribution-transformer-sample", "path": "/fa/products/distribution-transformer-sample" },
      "en": { "slug": "distribution-transformer-sample", "path": "/en/products/distribution-transformer-sample" }
    }
  }
}
```

## تولید کلاینت فرانت

```bash
pnpm generate:openapi
cp src/lib/api/generated.ts ../site_azarakhsh/src/lib/api/generated.ts
```

> تغییر قرارداد فقط با به‌روزرسانی `openapi/openapi.yaml` انجام می‌شود.
