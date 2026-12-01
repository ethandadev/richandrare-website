# Preview the shop on your own computer

Runs the whole shop and the staff admin on your Mac, with every piece at a HK$100
sample price so you can try checkout. Nothing is published and no real payment or
email is sent (emails are saved in `backend/.emails/` instead).

## What you need

- Docker Desktop, running.
- This repository on your Mac.
- The product photos: put the `products` folder in `backend/static/products`.

## Start

From the repository folder:

    docker compose -f preview/compose.yml up

The first start installs everything, loads the catalogue and builds the shop,
which takes a few minutes. When it is ready, the log shows the staff sign-in:

    ==== Staff admin sign-in (http://localhost:9000/app) ====
    Email: owner@richandrare.test
    Password: RR-...

- Shop: http://localhost:8000
- Staff admin: http://localhost:9000/app

To show the sign-in again later:

    docker compose -f preview/compose.yml exec backend cat /shared/admin-login

## After changing the code

The shop runs as a finished (production) build, the way the live site does, so
pages open quickly. It is built again only when something in `storefront/`
changed, so a restart without changes starts at once. After a change, restart
the shop and wait for "Shop ready" in the log:

    docker compose -f preview/compose.yml restart storefront

The backend and staff admin run in development mode and pick up changes to
`backend/` by themselves. A production backend would refuse to start here: it
needs real secrets, an email account and an https address.

## Stop and start over

- Stop: `Ctrl+C`, or `docker compose -f preview/compose.yml down`.
- Start over with a clean shop (removes test orders and accounts):
  `docker compose -f preview/compose.yml down -v`, then start again.
