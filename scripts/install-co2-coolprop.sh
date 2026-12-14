#!/usr/bin/env bash
set -euo pipefail
dir=public/vendor/coolprop-8.1.0
# Pin the exact official 8.1.0 assets previously exercised by the reference CI.
verify() {
  (cd "$1" && sha256sum -c - <<'SHA'
68ed3f7e36103bda30b40d3c12d68efe6e42165682ad8873b98fbd029eead02f  coolprop.js
51ca165f966d015438a0c8482ef76398e7cd16c80528eae87b555e17df591a9e  coolprop.wasm
SHA
  ) && test -s "$1/LICENSE" && test "$(od -An -tx1 -N4 "$1/coolprop.wasm" | tr -d ' \n')" = 0061736d && test "$(wc -c < "$1/coolprop.wasm")" -lt 26214400
}
if test -d "$dir" && verify "$dir"; then exit 0; fi
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
base=https://downloads.sourceforge.net/project/coolprop/CoolProp/8.1.0/Javascript
for f in coolprop.js coolprop.wasm; do
  curl --fail --location --retry 3 "$base/$f" -o "$tmp/$f"
done
curl --fail --location --retry 3 https://raw.githubusercontent.com/CoolProp/CoolProp/v8.1.0/LICENSE -o "$tmp/LICENSE"
verify "$tmp"
mkdir -p "$dir"
for f in coolprop.js coolprop.wasm LICENSE; do
  cp "$tmp/$f" "$dir/$f"
done
verify "$dir"
