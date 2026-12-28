# Tawazon backend on the VPS

Runs in `/opt/tawazon` as its own Docker project (`tawazon`): Postgres, sign-in, data API, private video storage and the `tawazon-api` function.
Public address: https://tawazon.2-24-42-211.sslip.io (only the account service and signed video links are open).

Set up on a new server:
1. Copy this folder plus `supabase/functions/tawazon-api` (into `functions/`) and `supabase/migrations` to `/opt/tawazon`.
2. `python3 make-env.py` creates `.env` with fresh secrets. It stays on the server and is never committed.
3. `docker compose up -d --wait db auth storage`, apply `migrations/*.sql` in order as `postgres`, then `docker compose up -d`.
4. Install `nginx-site.conf` and get the certificate: `certbot certonly --webroot -w /var/www/tawazon-acme -d <address>`.
5. Put the new `ANON_KEY` and address in `src/services/cloud.ts` and `mobile/src/services/cloud.ts`.

Update the function: copy `index.ts` to `functions/tawazon-api/`, then `docker compose restart functions`.
