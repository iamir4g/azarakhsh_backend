# راهنمای توسعه لوکال (azarakhsh-backend)

## پیش‌نیازها

- Node.js نسخه `26.13+` (یا `22.23.5+` / `24.22.3+` طبق `engines` در `package.json`)
  - روی این مکینتاش: `export PATH=/opt/homebrew/opt/node@26/bin:$PATH`
- pnpm نسخه ۱۲ (`pnpm@12.29.0`)
- Docker Desktop (برای Postgres لوکال)

## راه‌اندازی سریع

```bash
# 1) دیتابیس لوکال
docker compose -f docker-compose.dev.yml up -d

# 2) env
cp .env.example .env   # مقادیر پیش‌فرض dev در .env.dev آماده است

# 3) نصب وابستگی‌ها
pnpm install

# 4) تولید تایپ‌ها و import map (بعد از تغییر کالکشن‌ها)
pnpm generate:types
pnpm generate:importmap

# 5) اجرای سرور (http://localhost:3001)
pnpm dev
```

- پنل ادمین: `http://localhost:3001/admin`
- سلامت API: `GET http://localhost:3001/api/v1/health`
- REST facade: `http://localhost:3001/api/v1/...` (قرارداد در `openapi/openapi.yaml`)

## داده نمونه (Seed)

با دیتابیس خالی:

```bash
pnpm seed
```

- کاربر مدیر پیش‌فرض: `admin@anbsgroup.com` / `Admin@12345` (با `SEED_ADMIN_EMAIL` و `SEED_ADMIN_PASSWORD` قابل تغییر)
- محتوا از `../site_azarakhsh` خوانده می‌شود (`SITE_REPO_PATH` برای مسیر دیگر): ۴ برند، ۶ دسته + زیردسته «کابل قدرت»، ۸ محصول، ۱ مقاله، تنظیمات سایت، و یک نمونه واریانت/قیمت/موجودی فروشگاه.
- Seed ایدمپوتنت است: رکوردهای موجود (بر اساس slug) رد می‌شوند.

## Worker اعلان‌ها و وبهوک

```bash
pnpm worker            # حلقه دائمی (هر WORKER_POLL_MS میلی‌ثانیه، پیش‌فرض 5000)
pnpm worker:once       # یک بار پردازش و خروج
```

- `ContactSubmissions` → hook → `NotificationOutbox` (بر اساس کانال‌های تنظیم‌شده در env)
- `workflowAfterChange` / تغییر قیمت و موجودی → `WebhookDeliveries`
- Worker ردیف‌های pending را ارسال می‌کند؛ خطا با backoff (۱m, ۵m, ۳۰m, ۲h, ۶h) تکرار و در نهایت `dead` می‌شود.
- برای تست سریع: در `.env` مقدار `SMS_ADMIN_TO=09120000000` و `SMS_PROVIDER=log` بگذارید؛ با ثبت فرم تماس، پیامک در لاگ worker چاپ می‌شود.

## متغیرهای env مهم (dev)

| متغیر | توضیح |
|---|---|
| `DATABASE_URI` | `postgres://anbs:anbs_dev_password@localhost:5432/anbs` |
| `PAYLOAD_SECRET` | کلید امضای Payload |
| `SERVER_URL` | آدرس عمومی backend (برای URL مدیا و لینک ادمین) |
| `SITE_URL` / `SHOP_URL` | آدرس سایت و فروشگاه (مقصد وبهوک revalidate) |
| `REVALIDATE_SECRET` | کلید HMAC وبهوک سایت (`X-Signature: sha256=...`) |
| `SERVICE_TOKEN` | توکن Bearer endpointهای `/api/v1/shop/*` |
| `CORS_ORIGINS` | لیست originهای مجاز با کاما |
| `SMS_PROVIDER=log` | ارائه‌دهنده پیامک (فعلاً فقط `log`؛ بقیه stub) |

## دستورات

```bash
pnpm typecheck         # tsc --noEmit
pnpm lint              # eslint
pnpm test              # vitest (unit tests)
pnpm build             # build تولیدی
pnpm generate:types    # تولید src/payload-types.ts از کالکشن‌ها
pnpm generate:openapi  # تولید src/lib/api/generated.ts از openapi/openapi.yaml
```

## ساختار کد

```
src/
  payload.config.ts        کانفیگ Payload (کالکشن‌ها، globalها، localization)
  access/                  نقش‌ها و توابع دسترسی
  collections/             کالکشن‌های محتوا، کاتالوگ، فروشگاه، ارتباطات
  globals/SiteSettings.ts  تنظیمات سایت (تماس، geo، سئو)
  lib/
    fields.ts              فیلدهای مشترک (slug، channels، seo، workflow)
    workflow.ts            گردش کار انتشار، اعتبارسنجی ۴ زبانه، ریدایرکت، وبهوک
    notifications.ts       ساخت ردیف‌های Outbox
    api/                   DTO، http helpers، HMAC، generated.ts
    payload.ts             getPayloadClient
  api/
    router.ts              مسیریابی facade
    handlers/              catalog، content، contact، shop، system
  app/
    (payload)/             پنل ادمین
    api/v1/[...route]/     Route Handler اصلی REST facade
  worker/                  worker و providerها (telegram، sms، email، webhook)
  components/admin/        کامپوننت‌های سفارشی ادمین
scripts/seed.ts            داده اولیه از فرانت فعلی
scripts/backup.sh          بکاپ دیتابیس و مدیا
openapi/openapi.yaml       قرارداد REST v1
```

## نکات شناخته‌شده

- در Payload 3.97 ترکیب «آرایهٔ localized» با drafts در Postgres هنگام انتشار خطای کلید تکراری می‌دهد؛ به همین دلیل `specs` و `features` محصولات آرایهٔ غیر-localized با زیرفیلدهای localized هستند و در seed شناسه ردیف‌ها بین زبان‌ها حفظ می‌شود.
- در Payload 3.97 + Postgres، انتشار (`draft:false`) با هر لوکالی جز `af` دادهٔ همان لوکال را در ستون `af` می‌نویسد و ترجمهٔ دری را خراب می‌کند. به همین دلیل در `createLocalizedDraft` (فایل `scripts/seed.ts`) گام انتشار عمداً با `locale: 'af'` و فقط `_status` انجام می‌شود؛ این خط را به لوکال دیگری تغییر ندهید.
- همان باگ روی `payload.update` برای یک رکورد **موجودِ منتشرشده** هم رخ می‌دهد: `update({ locale: 'en'|'ar'|'fa', ... })` مقدار را در ستون `af` می‌نویسد و ستون همان لوکال دست‌نخورده می‌ماند (فقط `locale: 'af'` درست ذخیره می‌شود). بنابراین ترجمهٔ رکوردهای موجود (مثل دسته‌بندی‌ها) را نمی‌توان در جا به‌روزرسانی کرد؛ باید کالکشن پاک و از نو seed شود. مسیر `create` (رکورد تازه) سالم است.
- مدیاها فعلاً از مسیر Payload (`/api/media/file/...`) سرو می‌شوند و URLهای DTO مطلق (`SERVER_URL`) هستند.
- endpoint وبهوک سایت (`POST {SITE_URL}/api/revalidate`) در ریپوی فرانت پیاده می‌شود.
