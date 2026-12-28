import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { seoRoute } from "../src/seo-routes.js";

const origin = "https://klima-wp.ch";
const read = path => readFile(new URL("../public/" + path, import.meta.url), "utf8");
const protectedPaths = [
  "/", "/service", "/co2", "/co2/anfrage", "/fachpartner",
  "/co2-kaelteanlagen", "/co2-waermepumpen", "/co2-energiezentralen",
  "/wissen", "/anwendungen", "/wissen/co2-ammoniak-propan",
  "/wissen/grosswaermepumpe-wirtschaftlichkeit", "/wissen/co2-ruecklauftemperatur",
  "/wissen/hochtemperatur-waermepumpen", "/wissen/waerme-kaelte-waermerueckgewinnung",
  "/wissen/industrielle-abwaerme", "/wissen/co2-kaltwassersaetze",
  "/wissen/grosswaermepumpen-waermenetze", "/planungsrechner",
  "/projektcheckliste", "/projektbeispiel", "/ueber-uns", "/monitoring-demo",
  "/co2-planungsrechner", "/co2-kreisprozess-simulator",
  "/co2-ausschreibungsplaner", "/co2-inbetriebnahme-abnahme", "/nulite",
  "/nulite-r290", "/nulite-modelle", "/nulite-fehlercodes", "/nulite-rs485-modbus",
  "/nulite-warmwasser"
];

function attribute(tag, name) {
  const match = tag.match(new RegExp("\\s" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i"));
  return match ? (match[1] ?? match[2] ?? match[3]) : null;
}

test("CH SEO: retain existing canonical sitemap URLs", async () => {
  const sitemap = await read("sitemap.xml");
  const urls = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => m[1]);
  assert.equal(urls.length, new Set(urls).size, "Duplicate sitemap URL");
  for (const path of protectedPaths) assert.ok(urls.includes(origin + path), "Existing sitemap URL removed: " + path);
  for (const url of urls) {
    const parsed = new URL(url);
    assert.equal(parsed.origin, origin, url);
    assert.equal(parsed.search + parsed.hash, "", "Parameter/fragment URL: " + url);
    assert.equal(seoRoute(parsed), null, "Sitemap lists a retired/redirected URL: " + url);
    const html = await read((parsed.pathname === "/" ? "index" : parsed.pathname.slice(1)) + ".html");
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
    assert.ok(head, "Missing document head: " + url);
    const canonicals = [...head.matchAll(/<link\b[^>]*>/gi)].map(m => m[0])
      .filter(tag => (attribute(tag, "rel") || "").toLowerCase().split(/\s+/).includes("canonical"));
    assert.equal(canonicals.length, 1, "Expected exactly one canonical: " + url);
    assert.equal(attribute(canonicals[0], "href"), url, "Canonical differs from sitemap: " + url);
    for (const tag of head.matchAll(/<meta\b[^>]*>/gi)) {
      const name = (attribute(tag[0], "name") || "").toLowerCase();
      const content = attribute(tag[0], "content") || "";
      assert.ok(!(["robots","googlebot"].includes(name) && /\b(?:noindex|none)\b/i.test(content)), "Indexing blocked: " + url);
      assert.notEqual((attribute(tag[0], "http-equiv") || "").toLowerCase(), "refresh", "Meta refresh: " + url);
    }
  }
});

test("CH SEO: public robots.txt advertises the Swiss sitemap and permits crawling", async () => {
  const robots = await read("robots.txt");
  assert.match(robots, /^Sitemap:\s*https:\/\/klima-wp\.ch\/sitemap\.xml\s*$/im);
  assert.match(robots, /^User-agent:\s*\*\s*$/im);
  assert.doesNotMatch(robots, /^Disallow:\s*\/\s*(?:#.*)?$/im, "Site-wide crawl block");
});
