// Public URLs retired during the CO2-only relaunch. No unrelated redirects.
const retired = new Set([
  "/waermepumpen",
  "/klima-kaltwasser",
  "/waermepumpen-inbetriebnahme",
  "/waermepumpen-wartung",
  "/waermepumpen-stoerung",
  "/klima-inbetriebnahme",
  "/klima-wartung",
  "/klima-stoerung",
  "/nulite",
  "/nulite-r290",
  "/nulite-modelle",
  "/nulite-fehlercodes",
  "/nulite-rs485-modbus",
  "/inbetriebnahme",
  "/wartung",
  "/stoerung"
]);
const replacements = new Map([
  ["/fachplanung","/co2-kreisprozess-simulator"],
  [
    "/co2/heat",
    "/co2-waermepumpen"
  ],
  [
    "/co2/compact",
    "/co2-kaelteanlagen"
  ],
  [
    "/co2/power",
    "/co2-kaelteanlagen"
  ],
  [
    "/co2/industry",
    "/co2"
  ],
  [
    "/co2/energy",
    "/co2-energiezentralen"
  ],
  [
    "/co2/chill",
    "/co2-kaelteanlagen"
  ]
]);
export function seoRoute(url) {
  const path = url.pathname.replace(/\/+$/, "").replace(/\.html$/, "") || "/";
  if (retired.has(path)) return {status:410};
  if (replacements.has(path)) {
    const target = new URL(replacements.get(path), url.origin);
    target.search = url.search;
    return {status:301, location:target.href};
  }
  return null;
}
