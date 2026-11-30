# deploy/certs

On the server only, never committed:

- origin.pem, origin.key: Cloudflare origin certificate (SSL/TLS > Origin Server).
- cloudflare-origin-pull-ca.pem: Cloudflare CA for Authenticated Origin Pulls. setup-server.sh downloads it.

See docs/deployment.md.
