#!/bin/bash
# Daily Tawazon backup: database, videos and settings, kept for 14 days in /var/backups/tawazon.
set -euo pipefail
umask 077
APP=/opt/tawazon; ROOT=/var/backups/tawazon; KEEP=14
mkdir -p "$ROOT"
exec 9>"$ROOT/.lock"; flock -n 9 || { echo "another backup is running"; exit 1; }
[ "$(df --output=avail -B1M "$ROOT" | tail -1)" -gt 5000 ] || { echo "less than 5 GB free, backup not made"; exit 1; }

NEW="$ROOT/.partial"; rm -rf "$NEW"; mkdir "$NEW"
cd "$APP"
docker compose exec -T db pg_dump -U supabase_admin -d postgres -Fc > "$NEW/database.dump"
docker compose exec -T db pg_restore --list < "$NEW/database.dump" | grep "TABLE DATA public tawazon_profiles" > /dev/null

# Unchanged videos are shared with the previous backup, so they take no extra space.
# -X keeps the file details (such as the video type) that the storage service needs.
SRC=$(docker volume inspect -f '{{.Mountpoint}}' tawazon_storage-data)
LAST=$(find "$ROOT" -maxdepth 1 -type d -name '20*' | sort | tail -1)
rsync -aX ${LAST:+--link-dest="$LAST/videos"} "$SRC/" "$NEW/videos/"
cp .env docker-compose.yml gateway.conf "$NEW/"

DEST="$ROOT/$(date -u +%Y-%m-%d_%H%M%S)"; mv "$NEW" "$DEST"
find "$ROOT" -maxdepth 1 -type d -name '20*' | sort | head -n -$KEEP | xargs -r rm -rf --
echo "saved $DEST: database $(du -h "$DEST/database.dump" | cut -f1), $(find "$DEST/videos" -type f | wc -l) video files, $(find "$ROOT" -maxdepth 1 -type d -name '20*' | wc -l) backups kept"
