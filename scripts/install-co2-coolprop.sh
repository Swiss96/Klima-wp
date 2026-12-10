#!/usr/bin/env bash
set -euo pipefail
dir=public/vendor/coolprop-8.1.0
mkdir -p "$dir"
base=https://downloads.sourceforge.net/project/coolprop/CoolProp/8.1.0/Javascript
for f in coolprop.js coolprop.wasm; do
  curl --fail --location --retry 3 "$base/$f" -o "$dir/$f"
done
test "$(od -An -tx1 -N4 "$dir/coolprop.wasm" | tr -d ' \n')" = 0061736d
grep -q 'PropsSI\|WebAssembly' "$dir/coolprop.js"
curl --fail --location --retry 3 https://raw.githubusercontent.com/CoolProp/CoolProp/v8.1.0/LICENSE -o "$dir/LICENSE"
sha256sum "$dir/coolprop.js" "$dir/coolprop.wasm"
