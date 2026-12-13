#!/usr/bin/env bash
set -euo pipefail
SITE=${1:-https://security.bobine.fit}
cd "$(git rev-parse --show-toplevel)"
FPR=$(tr -d '[:space:]' < fingerprint.txt)
FPR_SPACED=$(sed -E 's/(.{4})/\1 /g; s/ $//' <<< "$FPR")

attempt() {
  local n=0
  until "$@"; do
    n=$((n + 1))
    [ "$n" -ge 12 ] && return 1
    sleep 20
  done
}

check() {
  local p code page gh out txt
  for p in / /fr/ /assets/site.css /security.asc /.well-known/security.txt; do
    code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 30 "$SITE$p") || return 1
    echo "$p -> $code"
    [ "$code" = "200" ] || return 1
  done
  for p in /assets/site.css; do
    cmp -s <(curl -fsS --max-time 30 "$SITE$p") "site$p" || { echo "Served resource differs: $p"; return 1; }
  done
  page=$(curl -fsS --max-time 30 "$SITE/")
  grep -q "$FPR_SPACED" <<< "$page" || { echo "Fingerprint missing from the home page"; return 1; }
  cmp -s <(curl -fsS --max-time 30 "$SITE/security.asc") site/security.asc || { echo "Served security.asc differs from the repository"; return 1; }
  txt=$(mktemp); curl -fsS --max-time 30 "$SITE/.well-known/security.txt" -o "$txt"
  cmp -s "$txt" site/.well-known/security.txt || { rm -f "$txt"; echo "Served security.txt differs from the repository"; return 1; }
  gh=$(mktemp -d)
  gpg --homedir "$gh" --batch --quiet --import site/security.asc 2>/dev/null
  out=$(gpg --homedir "$gh" --batch --status-fd 1 --verify "$txt" 2>/dev/null || true)
  rm -rf "$gh" "$txt"
  grep -q "VALIDSIG $FPR" <<< "$out" || { echo "Invalid signature"; return 1; }
}

attempt check
echo "Live security site verified: $SITE"
