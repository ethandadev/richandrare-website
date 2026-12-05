#!/usr/bin/env bash
# Daily scan of the last 24 hours of container logs. Emails the staff notice
# addresses when it finds server errors (5xx), crashes, or payment and webhook
# failures. Says nothing on a quiet day. Always writes the latest scan to
# /var/log/richandrare/log-report.txt.
#
#   scripts/log-report.sh             scan and email if needed
#   scripts/log-report.sh --print     scan and print, never email
#
# Needs RESEND_API_KEY, EMAIL_FROM and STAFF_NOTIFY_EMAIL in env/backend.env.
# Without a key the report is only written to the file.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
load_env

REPORT_DIR=/var/log/richandrare
OUT="$REPORT_DIR/log-report.txt"
ENV_FILE="$DEPLOY_DIR/env/backend.env"
PRINT_ONLY=0
[[ "${1:-}" == "--print" ]] && PRINT_ONLY=1

TMP="$(mktemp)"; trap 'rm -f "$TMP"' EXIT
dc logs --since 24h --no-color --no-log-prefix proxy backend storefront worker > "$TMP" 2>&1 || fail "could not read container logs"

export TMP ENV_FILE PRINT_ONLY OUT
python3 - <<'PY'
import json, os, re, urllib.request, collections, datetime

lines = open(os.environ["TMP"], errors="replace").read().splitlines()
status = collections.Counter(); paths = collections.Counter(); slow = 0
errors = collections.Counter(); sample = {}
PAY = re.compile(r"stripe|webhook|payment|paymentintent|refund", re.I)
BAD = re.compile(r"\b(error|unhandled|uncaught|fatal|exception|econnrefused|timed? ?out)\b", re.I)
total = 0
for ln in lines:
    if ln.startswith("{") and '"status"' in ln:
        try: j = json.loads(ln)
        except ValueError: continue
        total += 1
        s = int(j.get("status", 0))
        if s >= 500:
            status[s] += 1; paths[f'{j.get("host","")}{j.get("uri","")}'] += 1
        if float(j.get("rt", 0) or 0) > 10: slow += 1
        continue
    if BAD.search(ln) and "[info]" not in ln.lower():
        key = re.sub(r"[0-9a-f]{8,}|\d+", "#", ln)[:140]
        errors[key] += 1; sample.setdefault(key, ln[:300])

findings = []
if status: findings.append(f"Server errors (5xx): {sum(status.values())} of {total} requests " + ", ".join(f"{k}: {v}" for k, v in sorted(status.items())))
for p, n in paths.most_common(5): findings.append(f"  {n} x {p}")
if slow: findings.append(f"Requests slower than 10 seconds: {slow}")
pay = [k for k in errors if PAY.search(sample[k])]
for k, n in errors.most_common(10):
    tag = "PAYMENT " if k in pay else ""
    findings.append(f"{tag}log error x{n}: {sample[k]}")

now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
body = f"Log scan {now}: {total} requests in 24 hours.\n" + ("\n".join(findings) if findings else "Nothing to report.") + "\n"
try:
    os.makedirs(os.path.dirname(os.environ["OUT"]), exist_ok=True)
    open(os.environ["OUT"], "w").write(body)
except OSError:
    pass
print(body, end="")
if not findings or os.environ["PRINT_ONLY"] == "1": raise SystemExit(0)

env = {}
for l in open(os.environ["ENV_FILE"]):
    if "=" in l and not l.lstrip().startswith("#"):
        k, v = l.rstrip("\n").split("=", 1); env[k.strip()] = v.strip()
key, to, sender = env.get("RESEND_API_KEY"), env.get("STAFF_NOTIFY_EMAIL"), env.get("EMAIL_FROM")
if not (key and to and sender):
    print("No RESEND_API_KEY, EMAIL_FROM or STAFF_NOTIFY_EMAIL set: report not emailed."); raise SystemExit(0)
req = urllib.request.Request("https://api.resend.com/emails", method="POST",
    headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
    data=json.dumps({"from": sender, "to": [a.strip() for a in to.split(",") if a.strip()],
                     "subject": "Rich & Rare site: errors in the last 24 hours", "text": body}).encode())
urllib.request.urlopen(req, timeout=20).read()
print("Report emailed.")
PY
