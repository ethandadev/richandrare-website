# Deployment runbook

How richandrare.hk runs in production, how to set it up from nothing, and how to
release, roll back, back up and restore.

Nothing here has been run against a real server yet. Steps marked **(Ethan)** cost
money, change DNS or touch live keys, so they wait for Ethan.

## 1. How it fits together

```
Visitor ──HTTPS──> Cloudflare ──HTTPS + Cloudflare client cert──> Tencent Cloud HK VPS
                                                                   │
                                                          nginx (ports 80, 443)
                                     ┌─────────────────────────────┼──────────────────────────┐
                              richandrare.hk               api.richandrare.hk          admin.richandrare.hk
                                     │                    /hooks /static /health      (Cloudflare Access)
                                storefront (Next.js) ──────────┐  │                          │
                                                               backend (Medusa API + admin) ─┘
                                                               worker  (Medusa background jobs)
                                                                   │
                                                         Postgres, Redis (private network, no internet)
```

| Host | Serves | Who can reach it |
| --- | --- | --- |
| richandrare.hk | The shop | Everyone, through Cloudflare |
| www.richandrare.hk | Redirect to richandrare.hk | Everyone |
| api.richandrare.hk | Stripe webhooks, photos, `/health` only | Everyone, through Cloudflare |
| admin.richandrare.hk | Staff admin at `/app` | Staff signed in with Cloudflare Access |

The store API is not on the internet at all. The storefront calls it inside Docker
at `http://backend:9000`.

Everything lives in `deploy/`:

| Path | What it is |
| --- | --- |
| `compose.yml` | All services |
| `.env.template`, `env/*.template` | Settings to copy and fill in on the server |
| `nginx/` | Proxy config: hosts, TLS, visitor IP, headers |
| `scripts/setup-server.sh` | One-time server setup |
| `scripts/deploy.sh` | Release, roll back, status |
| `scripts/backup*.sh`, `restore-db.sh` | Backups and restores |
| `scripts/firewall.sh`, `cloudflare-ips.sh` | Web ports open to Cloudflare only |
| `host/` | systemd timers, Docker and log settings |

## 2. What to buy and sign up for **(Ethan)**

- **Server**: Tencent Cloud Lighthouse or CVM in Hong Kong, Ubuntu 24.04, at least
  2 vCPU and 4 GB RAM, 60 GB disk. Builds of the admin and storefront need about
  3 GB of memory; the setup script adds 2 GB of swap as a cushion.
- **Cloudflare**: free plan is enough. Add `richandrare.hk` and change the domain's
  name servers to the two Cloudflare gives you at the .hk registrar.
- **Cloudflare R2** (optional but recommended): one bucket for product photos, one
  private bucket for off-site backups.
- **Backup alerts** (optional, free): a healthchecks.io check that emails if the
  nightly backup does not report in.

## 3. Server setup

1. In the Tencent Cloud console, set the server's **security group** (firewall):
   - TCP 22 from your own IP, plus GitHub's if you use the deploy workflow
     (or from anywhere, since SSH only accepts keys after setup).
   - TCP 80 and 443 from Cloudflare's ranges only (https://www.cloudflare.com/ips/).
   - Nothing else.
2. SSH in with the key Tencent gave you, then:

   ```sh
   sudo mkdir -p /opt/richandrare && sudo chown "$USER" /opt/richandrare
   # Read-only deploy key for the private repo:
   ssh-keygen -t ed25519 -N '' -f ~/.ssh/richandrare_repo
   cat ~/.ssh/richandrare_repo.pub
   ```

   Add that public key in GitHub: repo Settings > Deploy keys > Add (leave write
   access off). Then:

   ```sh
   GIT_SSH_COMMAND='ssh -i ~/.ssh/richandrare_repo' \
     git clone git@github.com:ethandadev/richandrare-website.git /opt/richandrare/app
   sudo /opt/richandrare/app/deploy/scripts/setup-server.sh
   ```

3. Open a **second** terminal and check you can still log in before closing the
   first one. The script turns off password and root login.
4. Move the repo key to the deploy user so it can fetch new releases:

   ```sh
   sudo install -o deploy -g deploy -m 600 ~/.ssh/richandrare_repo /home/deploy/.ssh/id_ed25519
   sudo -u deploy git -C /opt/richandrare/app remote set-url origin git@github.com:ethandadev/richandrare-website.git
   sudo -u deploy ssh -o StrictHostKeyChecking=accept-new -T git@github.com || true
   ```

From here on, work as the deploy user: `sudo -iu deploy`, `cd /opt/richandrare/app/deploy`.

## 4. Cloudflare setup

Do these in the Cloudflare dashboard for `richandrare.hk`.

1. **DNS (Ethan)**: `A` records for `@`, `www`, `api`, `admin` pointing at the server
   IP, all **Proxied** (orange cloud). Never grey-cloud them: that exposes the IP.
2. **SSL/TLS > Overview**: mode **Full (strict)**.
3. **SSL/TLS > Edge Certificates**: Always Use HTTPS on, minimum TLS 1.2,
   Automatic HTTPS Rewrites on.
4. **SSL/TLS > Origin Server > Create Certificate**: RSA, hosts
   `richandrare.hk, *.richandrare.hk`, 15 years. Save the two parts on the server:

   ```sh
   nano certs/origin.pem   # paste the certificate
   nano certs/origin.key   # paste the private key
   chmod 600 certs/origin.key
   ```

5. **SSL/TLS > Origin Server > Authenticated Origin Pulls**: turn on. nginx then
   only accepts connections that carry Cloudflare's client certificate, so even
   someone who learns the server IP cannot reach the site directly.
   (`certs/cloudflare-origin-pull-ca.pem` is downloaded by the setup script.)
   That certificate is shared by every Cloudflare customer, so it proves a request
   came through Cloudflare, not through *our* Cloudflare account. The backend makes
   up for that on staff routes by checking the Access token (next step).
6. **Zero Trust > Access > Applications**: add a self-hosted app for
   `admin.richandrare.hk`, policy "Allow" for the staff emails (free up to 50
   users). Staff get a one-time code by email, then see the admin sign-in.
   Then copy two values into `env/backend.env`:
   - `CF_ACCESS_TEAM_DOMAIN`: your team domain, shown under **Settings > Custom
     Pages**, for example `richandrare.cloudflareaccess.com`.
   - `CF_ACCESS_AUD`: the app's **Application Audience (AUD) Tag**, on the app's
     **Overview** tab.

   Without both, the live backend refuses every staff sign-in with "Staff sign-in
   is closed until Cloudflare Access is set up". The shop itself keeps working.
7. **Security > WAF > Rate limiting rules** (free plan allows one): path starts with
   `/auth/`, 20 requests per minute per IP, block for 10 minutes.
8. **Security > Settings**: Bot Fight Mode on. Add a WAF custom rule that **skips**
   bot checks for `api.richandrare.hk/hooks/` so Stripe webhooks always get through.
9. **Caching > Cache Rules**, in this order (already set up on 1 Dec 2026, together with step 11):
   - **Bypass cache**: hostname is `admin.richandrare.hk`, or hostname is
     `api.richandrare.hk` and URI path starts with `/hooks/`.
   - **Eligible for cache**, edge TTL "Use cache-control header if present":
     hostname is `richandrare.hk` and URI path starts with `/_next/static/`
     (scripts, styles and fonts; Next.js marks them immutable for a year).
   - **Eligible for cache**, edge TTL 7 days: hostname is `api.richandrare.hk`
     and URI path starts with `/static/` (original photos; nginx sends 7 days).

   Leave everything else on the shop to Next.js: pages are never cached (they
   carry the bag count and sign-in), and `/_next/image` must not be cached at
   Cloudflare because the same address returns AVIF or WebP depending on the
   browser, which Cloudflare's free plan cannot tell apart. Resized photos are
   kept on the server for a week instead.
   After overwriting a catalogue photo at the same address, use **Caching >
   Configuration > Purge Everything** and `docker compose up -d --force-recreate storefront`
   (a plain restart keeps the resized copies).
10. **Turnstile**: add a widget for `richandrare.hk`. The site key goes in
    `.env` (`TURNSTILE_SITE_KEY`), the secret in `env/backend.env`.
    The widget needs the hostnames of every site that shows it (`richandrare.hk`, and
    `test.richandrare.hk` for the test site). The backend checks the token on customer
    sign-in, sign-up, password reset, starting a payment and the appointment form, and
    refuses all of them when `TURNSTILE_SECRET_KEY` is empty (only a developer's machine
    skips the check). Staff sign-in is not covered: Medusa's admin screen cannot show the
    widget, and it already sits behind Cloudflare Access. The site key is built into the
    storefront image, so after changing it run a new deploy, not just a restart.
11. **Speed > Optimization**: Brotli on, HTTP/3 on, Early Hints on. **Rocket
    Loader off** (it delays the shop's own scripts and breaks its security
    policy). **Caching > Tiered Cache**: Smart Tiered Caching on, so far-away
    visitors fetch from a Cloudflare server near Hong Kong, not from the VPS.

## 5. Settings and secrets

```sh
cp .env.template .env
cp env/backend.env.template env/backend.env
cp env/storefront.env.template env/storefront.env
chmod 600 .env env/*.env
```

Fill them in. Make random values with `openssl rand -hex 32`. Every value is
explained in the templates. Things to know:

- Stripe keys stay `sk_test_` / `pk_test_` until Ethan approves going live.
- Email goes through Resend. The backend refuses to start in production without
  `RESEND_API_KEY` and `EMAIL_FROM`. The sending domain needs Resend's SPF and DKIM
  records added in Cloudflare DNS **(Ethan)**.
- The Stripe webhook endpoint is `https://api.richandrare.hk/hooks/payment/stripe_stripe`.
- `MEDUSA_PUBLISHABLE_KEY` comes from the admin after the first deploy
  (Settings > Publishable API keys). Put it in `.env` and deploy again.
- Backup key: on **your own computer** (not the server), run `age-keygen -o richandrare-backup.key`.
  Put the `age1...` public key in `BACKUP_AGE_RECIPIENT`. Keep the key file in a
  password manager and one offline copy. Without it, backups cannot be opened.
- Off-site backups: `rclone config` as the deploy user, add an S3 remote for R2
  (provider Cloudflare), then set `BACKUP_REMOTE=r2:richandrare-backups`.

## 6. First release

```sh
scripts/deploy.sh origin/main
# Products, collections, pages and site photos:
docker compose exec backend npx --no-install medusa exec ./src/scripts/seed.js
# First staff account:
docker compose exec backend npx --no-install medusa user -e you@example.com -p 'a long password'
```

The seed prints a publishable key at the end. Put it in `.env` as
`MEDUSA_PUBLISHABLE_KEY` and run `scripts/deploy.sh` again so the storefront is
built with it. Then sign in at https://admin.richandrare.hk/app.

## 7. Releasing

Two ways, same result:

- **GitHub**: Actions > Deploy > Run workflow, pick `deploy` and a branch or tag.
  Needs the production environment set up (below).
- **On the server**: `scripts/deploy.sh` (main), `scripts/deploy.sh v1.2.0`, or a commit.

What happens: build new images while the live site keeps serving, back up the
database, run migrations, start the new backend and storefront next to the old
ones, wait until they pass health checks, then stop the old ones. If a new
container never becomes healthy, it is removed and the old version keeps serving.

Other commands:

```sh
scripts/deploy.sh --status     # what is running, last releases
scripts/deploy.sh --rollback   # back to the previous release, takes about a minute
docker compose logs -f --tail 100 backend   # or storefront, worker, proxy
```

### Database changes must be backwards compatible

For a minute during each release the old and new versions run at the same time
against the new database, and a rollback runs the old code against it too. So
migrations may only **add** things (tables, nullable columns). To rename or
remove something, do it over two releases: first add the new and stop using the
old, then remove the old in a later release.

### Setting up the GitHub deploy workflow

1. On the server, make a key that can only run deploys:

   ```sh
   ssh-keygen -t ed25519 -N '' -f /tmp/gh-deploy
   echo "command=\"/opt/richandrare/app/deploy/scripts/ssh-command.sh\",restrict $(cat /tmp/gh-deploy.pub)" >> ~/.ssh/authorized_keys
   cat /tmp/gh-deploy     # copy into the DEPLOY_SSH_KEY secret, then:
   shred -u /tmp/gh-deploy /tmp/gh-deploy.pub
   ```

2. GitHub repo > Settings > Environments > New environment `production`.
   Add Ethan under Required reviewers. Add secrets `DEPLOY_HOST`,
   `DEPLOY_SSH_KEY` and `DEPLOY_KNOWN_HOSTS` (output of `ssh-keyscan -t ed25519 <server IP>`).

That key can run `deploy <commit>`, `rollback` and `status`, nothing else.

## 8. Backups

| What | When | Kept on server | Kept off-site |
| --- | --- | --- | --- |
| Database | 03:30 HKT nightly, and before every release | 14 days (releases: 30) | 90 days |
| Photos on the server | nightly | 7 days | 90 days |
| Photos in R2 | nightly mirror | | Deleted files kept by date |
| Settings, secrets, certificates | nightly | 30 days | 90 days |

All archives are encrypted with the age key. Only the public half is on the server.

```sh
systemctl list-timers 'richandrare-*'           # next run
journalctl -u richandrare-backup -n 50           # last run
sudo systemctl start richandrare-backup          # run now
ls -lh /var/backups/richandrare/db/
```

Also set a lifecycle rule on the R2 backup bucket to delete objects after 100 days,
in case the server is gone and cannot clean up.

### Monthly restore check

Backups only count if they restore. Once a month, copy the key to the server,
check the newest backup, and delete the key:

```sh
scripts/restore-db.sh --check /var/backups/richandrare/db/<newest>.dump.age --identity ~/richandrare-backup.key
shred -u ~/richandrare-backup.key
```

It restores into a throwaway database with no network and prints product, order,
customer and staff counts. Nothing live is touched.

### Restoring for real

`scripts/restore-db.sh --replace-live FILE --identity KEY` asks you to type the
database name, takes a safety backup, stops the apps, restores and starts them.
The site is down for a few minutes. Afterwards `shred -u` the key.

### Rebuilding the server from scratch

New server, steps 3 and 4 above, then pull the latest settings archive from R2,
`age -d -i KEY archive.tar.age | tar -C deploy -xf -`, restore the database, deploy.

## 9. Logs

- Container logs: `docker compose logs`. Docker keeps 5 files of 20 MB per container.
- nginx logs one JSON line per request with the real visitor IP, country and
  Cloudflare Ray ID (to match with Cloudflare's dashboard).
- Backups, firewall and timers: `journalctl`, capped at 500 MB and 3 months.
- Daily log scan at 08:00 HKT (`scripts/log-report.sh`, timer `richandrare-log-report.timer`): emails the staff notice addresses when the last 24 hours had 5xx responses, crashes or payment and webhook errors, and stays silent on a quiet day. Needs `RESEND_API_KEY`. Latest scan: `/var/log/richandrare/log-report.txt`. Run it by hand with `--print`. On an existing server: `sudo install -m 644 deploy/host/systemd/richandrare-log-report.* /etc/systemd/system/ && sudo systemctl daemon-reload && sudo systemctl enable --now richandrare-log-report.timer`.
- GitHub deploys: `/var/log/richandrare/deploy.log`, rotated weekly, 12 kept.

## 10. Security, in layers

1. Cloudflare hides the server IP and filters bad traffic.
2. Tencent security group: web ports open to Cloudflare only.
3. Server firewall (`firewall.sh`): the same rule in Docker's own chain, since
   Docker port rules skip ufw. SSH only otherwise, rate limited, fail2ban on.
4. nginx: Authenticated Origin Pulls. No Cloudflare certificate, no connection.
5. Store API not on the internet. Staff routes only on the admin host, which also
   needs Cloudflare Access. The backend checks the Access token's signature and
   audience itself, so a request with a made-up Access header is refused.
6. Postgres and Redis on a Docker network with no internet and no route from nginx.
   Redis has a password.
7. Secrets only in `chmod 600` files on the server, never in git or images.
8. Security updates install themselves (unattended-upgrades).

Before launch, check from outside: `curl -m 5 http://<server IP>` and
`curl -m 5 -k https://<server IP>` must both time out or be refused.

## 11. When something is wrong

| Symptom | Look at |
| --- | --- |
| Cloudflare 521 | Proxy not running: `docker compose ps`, `docker compose logs proxy`. Firewall: `sudo iptables -L RR-WEB -n -v` |
| Cloudflare 525 / 526 | Origin certificate missing or expired, or SSL mode not Full (strict) |
| 400 "No required SSL certificate" | Authenticated Origin Pulls is off in Cloudflare but on in nginx. Turn it on in Cloudflare |
| Admin shows 403 | Cloudflare Access app missing for admin host |
| Cloudflare 502 | Backend or storefront down: `scripts/deploy.sh --status`, then logs |
| Deploy fails at "did not become healthy" | Its last log lines are printed. The old version is still live |
| Server out of memory during build | `free -h`; stop the worker during the build or move to 8 GB |
| nginx logs "storefront could not be resolved" | Storefront not running or `COMPOSE_PROFILES=storefront` missing from `.env` |
| Disk full | `docker system df`, `docker image prune -a` (keeps running images), old backups |
