import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const source=await readFile(new URL("../src/dach.js",import.meta.url),"utf8");
const {default:worker}=await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));
const legal={DACH_PUBLIC:"true",DACH_IMPRINT:"Test & <safe>",DACH_PRIVACY:"Test"};
const pages=["/","/co2-waermepumpen","/co2-kaelteanlagen","/co2-energiezentralen","/fachpartner","/ueber-uns","/co2/anfrage","/wissen","/wissen/hochtemperatur-waermepumpen","/wissen/abwaermenutzung","/wissen/co2-kaltwassersaetze","/impressum","/datenschutz"];
for(const market of ["de","at"]){
 test(market+" pages are localized and link to CH",async()=>{
  for(const path of pages){
   const url="https://klima-wp."+market+path;
   const r=await worker.fetch(new Request(url),legal);
   assert.equal(r.status,200);const body=await r.text();
   assert.ok(body.includes('lang="de-'+market.toUpperCase()+'"'));
   assert.ok(body.includes('rel="canonical" href="'+url+'"'));
   assert.ok(body.includes('hreflang="de-DE"'));assert.ok(body.includes('hreflang="de-AT"'));
   assert.ok(body.includes('href="https://klima-wp.ch/"'));
  }
 });
}
test("preview and incomplete legal config cannot submit",async()=>{
 for(const env of [{},{DACH_PUBLIC:"true"}]){
  const r=await worker.fetch(new Request("https://klima-wp.de/api/form",{method:"POST"}),env);
  assert.equal(r.status,503);
 }
 const r=await worker.fetch(new Request("https://preview.workers.dev/?market=at"),legal);
 assert.equal(r.headers.get("X-Robots-Tag"),"noindex, nofollow");
 assert.match(await r.text(),/lang="de-AT"/);
});
test("sitemap, unknown route, www redirect and escaping",async()=>{
 let r=await worker.fetch(new Request("https://klima-wp.at/sitemap.xml"),legal);
 assert.match(await r.text(),/https:\/\/klima-wp\.at\/co2-waermepumpen/);
 r=await worker.fetch(new Request("https://klima-wp.de/unknown"),legal);assert.equal(r.status,404);
 r=await worker.fetch(new Request("https://www.klima-wp.at/fachpartner"),legal);
 assert.equal(r.headers.get("Location"),"https://klima-wp.at/fachpartner");
 r=await worker.fetch(new Request("https://klima-wp.de/impressum"),legal);
 assert.match(await r.text(),/Test &amp; &lt;safe&gt;/);
});
test("B2B form adds market and forwards to existing backend",async()=>{
 const f=new FormData();for(const [k,v] of Object.entries({firma:"Test GmbH",vorname:"Test",name:"Test",email:"test@example.com",kundenrolle:"TGA-Planungsbüro",projektland:"Österreich",standort_ort:"1010 Wien",system:"HEAT",projektart:"Neuanlage",datennutzung:"Ja"}))f.set(k,v);
 const r=await worker.fetch(new Request("https://klima-wp.de/api/form",{method:"POST",body:f,headers:{Origin:"https://klima-wp.de"}}),{...legal,CH_BACKEND:{fetch:async req=>{
  assert.equal(req.url,"https://klima-wp.ch/api/form");const sent=await req.formData();
  assert.equal(sent.get("_form_type"),"co2_projekt");assert.equal(sent.get("anfragekanal"),"klima-wp.de / B2B / Österreich");assert.equal(sent.get("standort_ort"),"Österreich 1010 Wien");
  return Response.json({success:true,reference:"TEST"});
 }}});
 assert.equal(r.status,200);assert.equal((await r.json()).reference,"TEST");
});

test("localized market copy, knowledge pages and Austrian preview navigation",async()=>{
 for(const market of ["de","at"]){
  const root=await worker.fetch(new Request("https://klima-wp."+market+"/"),legal);
  const body=await root.text();
  assert.ok(body.includes(market==="de"?"Lieferung deutschlandweit":"Lieferung österreichweit"));
  assert.ok(body.includes(market==="de"?"TGA-Planungsbüros":"HKLS-Planungsbüros"));
  assert.ok(body.includes('href="/wissen/hochtemperatur-waermepumpen"'));
  const sitemap=await worker.fetch(new Request("https://klima-wp."+market+"/sitemap.xml"),legal);
  assert.ok((await sitemap.text()).includes("https://klima-wp."+market+"/wissen/abwaermenutzung"));
 }
 const preview=await worker.fetch(new Request("https://preview.workers.dev/?market=at"),legal);
 assert.ok((await preview.text()).includes('href="/wissen?market=at"'));
 const article=await worker.fetch(new Request("https://klima-wp.at/wissen/co2-kaltwassersaetze"),legal);
 assert.ok((await article.text()).includes('"@type":"Article"'));
});
