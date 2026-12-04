# Data breach and security incident plan

One page for Beyond Diamond Limited (Rich & Rare). Draft for Ethan and his mother to adjust. Not legal advice: ask the company's lawyer to check the notification steps.

## What counts
Someone other than staff may have seen or changed customer data, orders, staff accounts or payment settings. Examples: a lost laptop with the admin signed in, a staff password found in a leak, a key pasted in public, an unexpected admin login, a strange refund.

## First hour (whoever notices)
1. Tell Ethan and one other owner at once, by phone, not email. Write down the time and what was seen.
2. Do not delete anything. Do not reply to anyone about it yet.
3. Contain it. Pick what applies:
   - Staff account: owner removes the account in the admin and in the Cloudflare Access list, and resets the password.
   - Leaked key: rotate it (Stripe, Resend, R2, Turnstile, JWT and cookie secrets in `deploy/env/backend.env`), then deploy through the hosting steps in `docs/deployment.md`.
   - Active attack on the site: Cloudflare, Security, "Under attack" mode.
   - Suspected payment fraud: pause fulfilment, review in Stripe.
4. Keep evidence: the admin audit log (owner and manager can open it), Cloudflare and Stripe logs, server logs, screenshots.

## Same day
- Work out what was exposed: which customers, which fields (name, email, phone, address, order history). Card numbers are never on our servers.
- Check that backups are intact and restore only if data was damaged (`docs/deployment.md`, restore section).
- Decide who is affected and whether to tell them.

## Telling people
- Hong Kong's Personal Data (Privacy) Ordinance has no strict legal duty to report a breach, but the Privacy Commissioner's guidance asks data users to notify the Commissioner and affected people when real harm is likely. Confirm with the lawyer.
- Buyers in the EU, UK or California may bring other deadlines (for the EU, 72 hours to the regulator). Ask the lawyer whether any apply.
- Stripe and the card brands must be told if card data could be involved.
- Message to customers: what happened, what data, what we have done, what they should do (for example, watch for phishing, change their password), who to write to. Plain words, no blame, no guesses.

## After
- Write up cause, timeline, fix and what changes. Keep it with the incident notes.
- Rotate anything that might have been seen. Review staff accounts.
- Add a test or a check so it cannot repeat, and update the security checklist.

## Contacts to fill in
Owner 1, owner 2, lawyer, hosting contact (Tencent Cloud support), Stripe support, Cloudflare account email.
