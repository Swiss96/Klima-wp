#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
echo "Separater Test-Worker: klima-wp-mailtest. Keine Änderung an klima-wp."
npm run test:co2
npx wrangler deploy --config wrangler.mailtest.jsonc
TOKEN="$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("hex"))')"
printf '%s' "$TOKEN" | npx wrangler secret put MAILTEST_TOKEN --config wrangler.mailtest.jsonc
echo "Bitte die HTTPS-URL des soeben erstellten klima-wp-mailtest Workers einfügen."
read -r -p "Worker-URL: " URL
URL="${URL%/}"
if [[ ! "$URL" =~ ^https://klima-wp-mailtest\.[a-zA-Z0-9-]+\.workers\.dev$ ]]; then
  echo "Abbruch: Nicht die erwartete separate Test-URL."; exit 1
fi
curl --fail-with-body --silent --show-error --max-time 60 --request POST --header "Authorization: Bearer $TOKEN" "$URL/test"
echo
echo "Bei success:true wurde die E-Mail vom Versanddienst angenommen. Prüfe info@klima-wp.ch und den Testanhang."
unset TOKEN
echo "Nach Prüfung Test-Worker entfernen: npm run mailtest:delete"
