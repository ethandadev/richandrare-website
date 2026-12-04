# Test server

A private test copy at test.richandrare.hk, on a server that already runs other
sites behind its own Caddy. Same images and deploy script as production, with
three differences set in `deploy/test/compose.test.yml`:

- nginx listens on `127.0.0.1:18443` only. The server's Caddy owns 80 and 443 and
  forwards the three test hosts to it (`deploy/test/Caddyfile.snippet`).
- The backend runs with `NODE_ENV=staging`: no email or Stripe keys needed,
  sample prices and the test payment option allowed.
- Docker project name `richandrare-test`, so nothing collides with other stacks.

| Host | Serves |
| --- | --- |
| test.richandrare.hk | Shop |
| test-api.richandrare.hk | Stripe webhooks, photos, `/health` |
| test-admin.richandrare.hk | Admin at `/app` |

All three are proxied DNS records in Cloudflare, behind a Cloudflare Access app.

The server has no firewall, so three layers keep strangers out:

1. Caddy only accepts connections from Cloudflare's address ranges and answers
   everyone else with 403. Knowing the server's IP does not get around Cloudflare,
   and nobody can fake the visitor address that the rate limits count by.
2. Cloudflare Access at the edge asks every visitor to sign in.
3. The backend checks the Access token on every staff route, because nginx only
   checks that the header is there. Staff sign-in on the test admin stays closed
   until `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD` are set. The backend does this
   for every `NODE_ENV` except `development` and `test`.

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
# env/backend.env: JWT_SECRET, COOKIE_SECRET, REVALIDATE_SECRET, CF_ACCESS_TEAM_DOMAIN,
# CF_ACCESS_AUD (see below).
# certs/: a self-signed origin.pem/origin.key; copy origin.pem to cloudflare-origin-pull-ca.pem.
STATE_DIR=/var/lib/richandrare-test scripts/deploy.sh origin/main
```

The two Access settings, from Zero Trust in the Cloudflare dashboard:

- `CF_ACCESS_TEAM_DOMAIN`: the Access team, `<team>.cloudflareaccess.com`.
- `CF_ACCESS_AUD`: the **Application Audience (AUD) Tag** of the Access app that
  covers `test-admin.richandrare.hk`, under **Access > Applications > the app >
  Overview**. Several tags may be comma separated.

Until both are set, the backend answers every staff sign-in with "Staff sign-in is
closed until Cloudflare Access is set up". The shop itself keeps working. Never
commit the real values.

Photos: the image resizer fetches them from test-api, which Cloudflare Access
guards. The overlay gives nginx that name inside Docker so the fetch stays local.
deploy.sh reloads nginx but does not recreate it, so after changing the overlay's
proxy settings run `docker compose up -d --no-deps --force-recreate proxy` once.

Then add `deploy/test/Caddyfile.snippet` to the server's Caddyfile, validate and reload Caddy.

Check that a direct connection is refused. This skips Cloudflare, so it must print `403`:

```sh
curl -sk -o /dev/null -w '%{http_code}\n' --resolve test.richandrare.hk:443:<server IP> https://test.richandrare.hk/
```

On a server that is already running: add the two Access settings to
`env/backend.env`, restart the backend, replace the Caddy block and reload Caddy.

The snippet lists Cloudflare's address ranges by hand. When Cloudflare changes
them (https://www.cloudflare.com/ips/), update the snippet and
`deploy/nginx/snippets/cloudflare-realip.conf` together.

Not set up on the test server: the Cloudflare-only firewall (Caddy's address
check stands in for it on these three hosts), backups and the systemd timers.
They belong to the production server.

## Removing it

```sh
cd /opt/richandrare-test/app/deploy && docker compose down -v
```

Remove the Caddy block, the three DNS records and the Access app.

## Test next to production

The same server can run production and a small test copy. Production keeps ports 80 and
443. The test copy uses `deploy/test/compose.test-shared.yml`, which publishes nginx on
8443 and caps memory (about 1.2 GB for all test containers together), so production wins
if the server gets short.

Setup, as the `deploy` user (production is already running from `/opt/richandrare/app`):

```sh
git clone https://github.com/ethandadev/richandrare-website.git /opt/richandrare-test/app
cd /opt/richandrare-test/app/deploy
ln -s test/compose.test-shared.yml compose.override.yml
cp .env.template .env && cp env/backend.env.template env/backend.env && cp env/storefront.env.template env/storefront.env
chmod 600 .env env/*.env
# .env: SITE_DOMAIN=test.richandrare.hk, API_DOMAIN=test-api..., ADMIN_DOMAIN=test-admin...,
# ORIGIN_PULL_VERIFY=off (see the overlay), PRE_DEPLOY_BACKUP=off, own passwords.
# env/backend.env: own JWT_SECRET, COOKIE_SECRET, REVALIDATE_SECRET, Stripe TEST keys,
# CF_ACCESS_TEAM_DOMAIN, CF_ACCESS_AUD of the test admin Access app.
# certs/: copy origin.pem and origin.key from production (the certificate covers
# *.richandrare.hk), cloudflare-origin-pull-ca.pem, and download
# https://developers.cloudflare.com/ssl/static/origin_ca_rsa_root.pem as origin-ca-root.pem.
STATE_DIR=/var/lib/richandrare-test scripts/deploy.sh origin/main
```

Then, once:

1. Open port 8443 to Cloudflare only: `echo 'WEB_PORTS="80 443 8443"' | sudo tee /etc/default/richandrare-firewall`
   and `sudo systemctl restart richandrare-firewall`. Also allow 8443 from Cloudflare's ranges in the cloud provider's firewall.
2. Cloudflare > Rules > Origin Rules: for hostnames `test`, `test-api` and `test-admin`
   `.richandrare.hk`, rewrite the destination port to 8443.
3. Cloudflare Access apps for the test hosts, as above. Point the three DNS records at the server.

Deploy one stack at a time. Test builds and deploys share the server's memory with
production, so run them when production is quiet, or build the images elsewhere.
