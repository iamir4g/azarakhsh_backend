# راهنمای بازیابی بکاپ

بکاپ‌ها در `./backups` روی هاست (و در صورت تنظیم، در `BACKUP_REMOTE`) قرار می‌گیرند:

- `anbs-db-YYYYMMDD-HHMMSS.dump` — خروجی `pg_dump -Fc` از دیتابیس `anbs`
- `anbs-media-YYYYMMDD-HHMMSS.tar.gz` — آرشیو پوشه مدیا (`/data/media`)

## بازیابی دیتابیس

```bash
cd /srv/anbs/backend

# 1) سرویس‌هایی که به دیتابیس می‌نویسند را متوقف کنید
docker compose stop backend worker backup

# 2) (اختیاری) بکاپ ایمن از وضعیت فعلی
docker compose start postgres
docker compose exec postgres pg_dump -U anbs -Fc anbs > backups/pre-restore-$(date +%F-%H%M%S).dump

# 3) بازیابی (دیتابیس باید خالی/بازسازی شود)
docker compose exec -T postgres dropdb -U anbs --if-exists anbs
docker compose exec -T postgres createdb -U anbs anbs
docker compose exec -T postgres pg_restore -U anbs -d anbs --no-owner --exit-on-error < backups/anbs-db-YYYYMMDD-HHMMSS.dump

# 4) اجرای migrationها (در صورت اختلاف نسخه)
docker compose run --rm backend pnpm payload migrate

# 5) راه‌اندازی مجدد
docker compose up -d
```

> `dropdb` اتصالات باز را قطع نمی‌کند؛ اگر خطای «database is being accessed by other users» گرفتید:
> `docker compose exec -T postgres psql -U anbs -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='anbs' AND pid <> pg_backend_pid();"`

## بازیابی مدیا

```bash
cd /srv/anbs/backend
docker compose stop backend caddy
docker run --rm -v azarakhsh-backend_media:/data/media -v "$PWD/backups:/backups:ro" alpine:3.20 \
  sh -c "rm -rf /data/media/* && tar -xzf /backups/anbs-media-YYYYMMDD-HHMMSS.tar.gz -C /data/media"
docker compose up -d backend caddy
```

نام volume را با `docker volume ls | grep media` بررسی کنید (بسته به نام پوشه پروژه).

## تست بازیابی (ماهانه / قبل از هر تغییر بزرگ)

1. یک دیتابیس موقت بسازید: `docker compose exec postgres createdb -U anbs anbs_restore_test`
2. آخرین dump را در آن بازیابی کنید: `docker compose exec -T postgres pg_restore -U anbs -d anbs_restore_test --no-owner < backups/<latest>.dump`
3. صحت داده‌ها را بررسی کنید:

```bash
docker compose exec postgres psql -U anbs -d anbs_restore_test -c "
  select 'products' as t, count(*) from products
  union all select 'articles', count(*) from articles
  union all select 'contact_submissions', count(*) from contact_submissions;"
```

4. دیتابیس موقت را حذف کنید: `docker compose exec postgres dropdb -U anbs anbs_restore_test`
5. نتیجه و زمان تست را در گزارش تحویل ثبت کنید.

## کپی خارج از سرور

- اگر `BACKUP_REMOTE` تنظیم و `rclone` روی میزبان/کانتینر موجود باشد: `rclone copy backups <remote>:<bucket>/anbs-backups`
- یا از cron میزبان: `rsync -az /srv/anbs/backend/backups/ backup@other-host:/backups/anbs/`
