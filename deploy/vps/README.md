# Tawazon backend on the VPS

Runs in `/opt/tawazon` as its own Docker project (`tawazon`): Postgres, sign-in, data API, private video storage and the `tawazon-api` function.
Public address: https://tawazon.2-24-42-211.sslip.io (only the account service, signed video links and `/exercise-data` are open).

Set up on a new server:
1. Copy this folder plus `supabase/functions/tawazon-api` (into `functions/`) and `supabase/migrations` to `/opt/tawazon`.
2. `python3 make-env.py` creates `.env` with fresh secrets. It stays on the server and is never committed.
3. `docker compose up -d --wait db auth storage`, apply `migrations/*.sql` in order as `postgres`, then `docker compose up -d`.
4. Install `nginx-site.conf` and get the certificate: `certbot certonly --webroot -w /var/www/tawazon-acme -d <address>`.
5. Put the new `ANON_KEY` and address in `src/services/cloud.ts` and `mobile/src/services/cloud.ts`.

Update the function: copy `index.ts` to `functions/tawazon-api/`, then `docker compose restart functions`.

3D exercises: `rsync -rtz --chmod=D755,F644 exercise-data/ <server>:/var/www/tawazon/exercise-data/` from the project folder (see `scripts/exercises3d/README.md`). They are not in the nightly backup: the originals are on GitHub.

## Backups
`backup/` holds the nightly job (02:30 UTC). Install: copy it to `/opt/tawazon/backup`, copy the two `tawazon-backup.*` unit files to `/etc/systemd/system`, then `systemctl enable --now tawazon-backup.timer`.
Each backup in `/var/backups/tawazon/<date>` has the database, the videos and the settings; the newest 14 are kept. They are on the same server, so they do not protect against losing the server.
Check: `journalctl -u tawazon-backup`. Run now: `systemctl start tawazon-backup`.

Restore (B is the backup folder), from `/opt/tawazon`:
1. `docker compose stop auth rest storage functions`
2. `docker compose exec -T db pg_restore -U supabase_admin -d postgres --clean --if-exists < $B/database.dump`
3. `rsync -aX --delete $B/videos/ $(docker volume inspect -f '{{.Mountpoint}}' tawazon_storage-data)/`
4. `docker compose up -d`
