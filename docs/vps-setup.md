# استقرار روی VPS (تولید)

> دامنه و VPS هنوز خریداری نشده‌اند؛ فایل‌ها از الان آماده‌اند. پس از خرید، فقط DNS و `.env` را تنظیم کنید.

## معماری

```
اینترنت ──► Caddy (80/443, TLS خودکار) ──► backend:3000 (Next/Payload + REST v1 + /admin)
                                              │
                              ┌───────────────┼────────────────┐
                        postgres:5432     worker (Outbox)   backup (روزانه)
```

- مدیا در volume `media` (`/data/media`) و بکاپ‌ها در `./backups` روی هاست.
- فقط پورت‌های ۸۰ و ۴۴۳ روی هاست publish می‌شوند (Postgres و backend داخلی هستند).

## ۰) خلاصه سریع (کپی‑پیست)

روی VPS با Ubuntu 24.04 و Docker نصب‌شده (جزئیات هر گام در ادامه):

```bash
# 1) کد روی هاست
sudo mkdir -p /srv/anbs && sudo chown "$USER":"$USER" /srv/anbs
cd /srv/anbs
git clone <REPO_URL> backend          # یا: rsync -av ./azarakhsh-backend/ user@host:/srv/anbs/backend/
cd backend
mkdir -p backups

# 2) تنظیم env تولید
cp .env.production.example .env
nano .env      # POSTGRES_PASSWORD و DATABASE_URI باید هم‌مقدار باشند + PAYLOAD_SECRET + دامنه‌ها

# 3) اول دیتابیس، سپس migration، سپس سرویس‌ها
docker compose up -d postgres
docker compose run --rm backend pnpm payload migrate     # ساخت جداول (بار اول و هر به‌روزرسانی)
docker compose up -d --build

# 4) اولین کاربر مدیر
docker compose run --rm backend pnpm payload create-first-user

# (اختیاری) داده اولیه + ۱۶ محصول واقعی با ترجمه ۴ زبانه — نیازمند ریپوی فرانت و seed-assets (بخش ۵‑الف)
# docker compose run --rm -e SITE_REPO_PATH=/site \
#   -v /srv/anbs/site_azarakhsh:/site:ro \
#   -v "$PWD/seed-assets:/app/seed-assets:ro" backend pnpm seed

# 5) بررسی سلامت
curl -s https://api.anbsgroup.com/api/v1/health
docker compose ps
```

> پورت‌های ۵۴۳۲ (Postgres) و ۳۰۰۰ (backend) publish نمی‌شوند؛ تنها Caddy روی ۸۰/۴۴۳ عمومی است. اگر به دیتابیس از بیرون نیاز دارید، از SSH tunnel استفاده کنید (بخش ۵‑ب).

## ۱) پیش‌نیازها روی VPS

- Ubuntu 24.04 LTS، حداقل ۲ vCPU / ۴GB RAM / ۵۰GB SSD
- دسترسی خروجی به Docker Hub (یا GHCR)، npm registry، Let's Encrypt، `api.telegram.org`
- در صورت محدودیت تحریم: registry mirror یا استفاده از GHCR/AWS ECR؛ در این صورت `image:` سرویس‌ها را در compose جایگزین کنید.

## ۲) سخت‌سازی اولیه

```bash
# کاربر غیر root با sudo
adduser deploy && usermod -aG sudo deploy
# SSH فقط با کلید
sudo sed -i 's/^#\?PasswordAuthentication .*/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl reload ssh

# فایروال
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# fail2ban + آپدیت خودکار
sudo apt update && sudo apt install -y fail2ban unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

## ۳) نصب Docker

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker deploy
# خروج و ورود مجدد
docker --version
docker compose version
```

## ۴) DNS

| رکورد | مقدار | زمان |
|---|---|---|
| `A api.anbsgroup.com` | IP وی‌پی‌اس | قبل از بالا آوردن compose |
| `A @` (anbsgroup.com) | IP سایت | فاز فرانت |
| `A www` | IP سایت | فاز فرانت |
| `A shop` | IP فروشگاه | فاز فروشگاه |

## ۵) دیپلوی

```bash
sudo mkdir -p /srv/anbs && sudo chown deploy:deploy /srv/anbs
git clone <repo-url> /srv/anbs/backend   # یا انتقال با scp/rsync
cd /srv/anbs/backend

cp .env.production.example .env
nano .env   # مقادیر CHANGE_ME را عوض کنید + POSTGRES_PASSWORD و DATABASE_URI یکسان

mkdir -p backups
docker compose up -d --build
docker compose ps
```

- migrate/ساخت جداول: در `NODE_ENV=production` امکان Push خودکار وجود ندارد؛ migration اولیه در `migrations/` ریپو موجود است. روی دیتابیس خالی، قبل از بالا آوردن backend آن را اعمال کنید:

```bash
# فقط بار اول روی دیتابیس خالی (backend/worker را قبل از آن بالا نیاورید)
docker compose up -d postgres
docker compose run --rm backend pnpm payload migrate
docker compose up -d --build
```

> پس از هر تغییر در کالکشن‌ها در محیط dev، با `pnpm payload migrate:create <name>` migration جدید بسازید و در ریپو commit کنید؛ در prod فقط `pnpm payload migrate` اجرا می‌شود.

- ساخت اولین کاربر مدیر:

```bash
docker compose run --rm backend pnpm payload create-first-user
```

- بررسی سلامت:

```bash
curl -s https://api.anbsgroup.com/api/v1/health
curl -s https://api.anbsgroup.com/api/v1/fa/settings | head -c 300
```

- پنل ادمین: `https://api.anbsgroup.com/admin`

### ۵‑الف) داده اولیه (Seed) — اختیاری

`pnpm seed` داده نمونه (برند، دسته، ۸ محصول، ۱ مقاله، تنظیمات) و همچنین **۱۶ محصول واقعی ترانسفورماتور نیرو ترانسفو با ترجمه کامل ۴ زبانه** (`fa`/`en`/`ar`/`af`) را می‌سازد. اسکریپت دو مسیر بیرون از ایمیج را می‌خواند، پس آن‌ها را bind-mount می‌کنیم:

- `SITE_REPO_PATH` → ریپوی فرانت `site_azarakhsh` (محتوای پایه و فایل‌های زبان)
- `seed-assets/` → `digitransfo_products.json` و تصاویر محصولات واقعی

```bash
cd /srv/anbs/backend

# یک بار ریپوی فرانت را کنار backend کلون کنید (برای محتوای پایه)
git clone <SITE_REPO_URL> /srv/anbs/site_azarakhsh

docker compose run --rm \
  -e SITE_REPO_PATH=/site \
  -v /srv/anbs/site_azarakhsh:/site:ro \
  -v "$PWD/seed-assets:/app/seed-assets:ro" \
  backend pnpm seed
```

- Seed ایدمپوتنت است؛ اجرای دوباره رکوردهای موجود (بر اساس slug) را رد می‌کند و مدیا را دوباره آپلود نمی‌کند.
- کاربر مدیر پیش‌فرض: `admin@anbsgroup.com` / `Admin@12345` (با `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` قابل تغییر). **در تولید پس از اولین ورود رمز را عوض کنید.**
- بررسی نتیجه: `curl -s https://api.anbsgroup.com/api/v1/fa/products` و همان مسیر برای `en`/`ar`/`af` — باید ۱۶ محصول با نام ترجمه‌شده و ارقام بومی برگردد.

### ۵‑ب) دسترسی به دیتابیس از بیرون (SSH Tunnel)

پورت Postgres روی هاست publish نشده است؛ برای اتصال ابزارهای لوکال (مثل `psql` یا اجرای seed از مکینتاش) تونل بزنید:

```bash
ssh -N -L 5433:localhost:5432 deploy@<VPS_IP>
# سپس لوکال: postgres://anbs:<PASSWORD>@localhost:5433/anbs
```


## ۶) HTTPS و هدرها

`Caddyfile` به‌صورت خودکار Let's Encrypt را برای `api.anbsgroup.com` فعال می‌کند؛ HSTS، `X-Content-Type-Options` و `Referrer-Policy` ست شده‌اند. در صورت تغییر دامنه، `Caddyfile` و `.env` (`SERVER_URL`, `ACME_EMAIL`) را به‌روز کنید.

## ۷) worker و اعلان‌ها

- سرویس `worker` با همان ایمیج اجرا می‌شود و Outbox و WebhookDeliveries را پردازش می‌کند.
- برای تلگرام: `TELEGRAM_BOT_TOKEN` و `TELEGRAM_CHAT_ID` (چند chat با کاما).
- برای پیامک: `SMS_PROVIDER=log` تا زمان انتخاب ارائه‌دهنده؛ برای فعال‌سازی واقعی، `send` آداپتور provider در `src/worker/providers/sms.ts` را تکمیل کنید (endpointها از قبل آماده‌اند).
- برای ایمیل: `SMTP_*` و `MAIL_TO_ADMIN`.
- وبهوک سایت: `SITE_URL` باید به سایت واقعی اشاره کند و `POST {SITE_URL}/api/revalidate` با `REVALIDATE_SECRET` پیاده شده باشد.

## ۸) بکاپ

- سرویس `backup` روزانه `pg_dump -Fc` و آرشیو مدیا را در `./backups` می‌سازد و فایل‌های قدیمی‌تر از `BACKUP_RETENTION_DAYS` (پیش‌فرض ۱۴ روز) را پاک می‌کند.
- کپی خارج از سرور: روی هاست `rclone` را نصب و `BACKUP_REMOTE` را تنظیم کنید، یا یک cron با `rsync` به مقصد دیگر (آروان/ریبکا/S3) بگذارید. سرویس backup اگر `rclone` در ایمیج نباشد، فقط لاگ می‌کند.
- راهنمای بازیابی: `docs/restore.md`.
- تست بازیابی ماهانه انجام دهید.

## ۹) مانیتورینگ و هشدار

- healthcheck سرویس‌ها در `docker compose ps` دیده می‌شود.
- برای هشدار تلگرامی در صورت down شدن، این cron را روی هاست بگذارید:

```cron
*/5 * * * * curl -fsS -m 10 https://api.anbsgroup.com/api/v1/health >/dev/null || curl -sS -m 10 -X POST "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/sendMessage" -d chat_id=$TELEGRAM_CHAT_ID -d text="ANBS API is DOWN"
```

- لاگ‌ها: `docker compose logs -f backend worker caddy`؛ در صورت نیاز `/etc/logrotate.d/` یا logging driver با محدودیت حجم تنظیم کنید.

## ۱۰) به‌روزرسانی

```bash
cd /srv/anbs/backend
git pull
docker compose run --rm backend pnpm payload migrate
docker compose up -d --build
```

- قبل از هر به‌روزرسانی مهم بکاپ دستی بگیرید: `docker compose exec postgres pg_dump -U anbs -Fc anbs > backups/manual-$(date +%F).dump`

## چک‌لیست پس از استقرار

- [ ] `https://api.anbsgroup.com/api/v1/health` → `{"data":{"status":"ok","db":true}}`
- [ ] `https://api.anbsgroup.com/admin` بالا می‌آید و ورود مدیر ممکن است
- [ ] `https://api.anbsgroup.com/api/v1/fa/products` محصولات seed/واقعی را برمی‌گرداند
- [ ] فرم تماس → ردیف Outbox → تلگرام/پیامک/ایمیل دریافت می‌شود
- [ ] وبهوک revalidate به سایت می‌رسد (لاگ worker بدون خطای ۴۰۴/۴۰۱)
- [ ] بکاپ روزانه ساخته می‌شود و یک بار بازیابی تست شده است
- [ ] CORS فقط originهای سایت/فروشگاه را برمی‌گرداند
