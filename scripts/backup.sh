#!/bin/sh
# Daily PostgreSQL + media backup.
# Writes to BACKUP_DIR (default /backups), prunes files older than BACKUP_RETENTION_DAYS,
# and optionally copies to BACKUP_REMOTE using rclone if installed and configured.
set -eu

STAMP="$(date +%Y%m%d-%H%M%S)"
DIR="${BACKUP_DIR:-/backups}"
RETENTION="${BACKUP_RETENTION_DAYS:-14}"
MEDIA_SRC="${MEDIA_DIR:-/data/media}"

mkdir -p "$DIR"

DB_FILE="$DIR/anbs-db-$STAMP.dump"
pg_dump -Fc -f "$DB_FILE"
echo "[backup] database -> $DB_FILE ($(wc -c < "$DB_FILE") bytes)"

if [ -d "$MEDIA_SRC" ]; then
  MEDIA_FILE="$DIR/anbs-media-$STAMP.tar.gz"
  tar -czf "$MEDIA_FILE" -C "$MEDIA_SRC" .
  echo "[backup] media -> $MEDIA_FILE ($(wc -c < "$MEDIA_FILE") bytes)"
fi

# Retention: 14 daily by default
find "$DIR" -maxdepth 1 -name 'anbs-db-*.dump' -type f -mtime +"$RETENTION" -delete 2>/dev/null || true
find "$DIR" -maxdepth 1 -name 'anbs-media-*.tar.gz' -type f -mtime +"$RETENTION" -delete 2>/dev/null || true

if [ -n "${BACKUP_REMOTE:-}" ]; then
  if command -v rclone >/dev/null 2>&1; then
    rclone copy "$DIR" "$BACKUP_REMOTE"
    echo "[backup] copied to $BACKUP_REMOTE"
  else
    echo "[backup] BACKUP_REMOTE is set but rclone is not installed; skipping remote copy"
  fi
fi
