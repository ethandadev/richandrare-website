# Test server

A private test copy at test.richandrare.hk, on a server that already runs other
sites behind its own Caddy. Same images and deploy script as production, with
three differences set in `deploy/test/compose.test.yml`:

- nginx listens on `127.0.0.1:18443` only. The server's Caddy owns 80 and 443 and
  forwards the three test hosts to it (`deploy/test/Caddyfile.snippet`).
- The backend runs with `NODE_ENV=staging`: no email or Stripe keys needed,
  sample prices and the test payment option allowed. Cloudflare Access at the
  edge is what keeps strangers out.
- Docker project name `richandrare-test`, so nothing collides with other stacks.

| Host | Serves |
| --- | --- |
| test.richandrare.hk | Shop |
| test-api.richandrare.hk | Stripe webhooks, photos, `/health` |
| test-admin.richandrare.hk | Admin at `/app` |

All three are proxied DNS records in Cloudflare, behind a Cloudflare Access app.

## Setup

As root on the server:

```sh
git clone git@github.com:ethandadev/richandrare-website.git /opt/richandrare-test/app
cd /opt/richandrare-test/app/deploy
ln -s test/compose.test.yml compose.override.yml
cp .env.template .env && cp env/backend.env.template env/backend.env && cp env/storefront.env.template env/storefront.env
chmod 600 .env env/*.env
# .env: SITE_DOMAIN=test.richandrare.hk, API_DOMAIN=test-api.richandrare.hk,
# ADMIN_DOMAIN=test-admin.richandrare.hk, ORIGIN_PULL_VERIFY=off, passwords,
# PRE_DEPLOY_BACKUP=off (test data is throwaway, so no age key is needed).
# env/backend.env: JWT_SECRET, COOKIE_SECRET, REVALIDATE_SECRET.
# certs/: a self-signed origin.pem/origin.key; copy origin.pem to cloudflare-origin-pull-ca.pem.
STATE_DIR=/var/lib/richandrare-test scripts/deploy.sh origin/main
```

Photos: the image resizer fetches them from test-api, which Cloudflare Access
guards. The overlay gives nginx that name inside Docker so the fetch stays local.
deploy.sh reloads nginx but does not recreate it, so after changing the overlay's
proxy settings run `docker compose up -d --no-deps --force-recreate proxy` once.

Then add `deploy/test/Caddyfile.snippet` to the server's Caddyfile, validate and reload Caddy.

Not set up on the test server: the Cloudflare-only firewall, backups and the
systemd timers. They belong to the production server.

## Removing it

```sh
cd /opt/richandrare-test/app/deploy && docker compose down -v
```

Remove the Caddy block, the three DNS records and the Access app.
