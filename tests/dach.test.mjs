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

const internationalLegal={INT_PUBLIC:"true",INT_IMPRINT:"Test legal notice",INT_PRIVACY:"Test privacy"};
test("international pages use English and canonical .com URLs",async()=>{
 for(const path of ["/","/industrial-heat-pumps","/high-temperature-heat-pumps","/waste-heat-recovery","/engineering-supply","/about","/request-quotation","/legal-notice","/privacy"]){
  const url="https://klima-wp.com"+path,r=await worker.fetch(new Request(url),internationalLegal),html=await r.text();
  assert.equal(r.status,200,path);assert.ok(html.includes('lang="en"'));assert.ok(html.includes('rel="canonical" href="'+url+'"'));
 }
 const r=await worker.fetch(new Request("https://preview.workers.dev/?market=com"),internationalLegal),html=await r.text();
 assert.ok(html.includes('href="/industrial-heat-pumps?market=com"'));assert.equal(r.headers.get("X-Robots-Tag"),"noindex, nofollow");
});
test("international publication is independent and preview cannot submit",async()=>{
 for(const [url,env] of [["https://klima-wp.com/api/form",legal],["https://preview.workers.dev/api/form?market=com",internationalLegal]]){
  const r=await worker.fetch(new Request(url,{method:"POST"}),env);assert.equal(r.status,503);
 }
 const r=await worker.fetch(new Request("https://klima-wp.com/sitemap.xml"),internationalLegal);
 const xml=await r.text();assert.ok(xml.includes("https://klima-wp.com/industrial-heat-pumps"));assert.ok(!xml.includes("klima-wp.de"));
});
test("international enquiry forwards country and forces HEAT",async()=>{
 const f=new FormData();for(const [k,v] of Object.entries({firma:"Example Ltd",vorname:"Test",name:"Test",email:"test@example.com",kundenrolle:"Engineering consultant",projektland:"Canada",standort_ort:"Toronto",system:"COOL",datennutzung:"Ja"}))f.set(k,v);
 const r=await worker.fetch(new Request("https://klima-wp.com/api/form",{method:"POST",body:f,headers:{Origin:"https://klima-wp.com"}}),{...internationalLegal,CH_BACKEND:{fetch:async req=>{
  const sent=await req.formData();assert.equal(sent.get("system"),"HEAT");assert.equal(sent.get("anfragekanal"),"klima-wp.com / International B2B / Canada");assert.equal(sent.get("standort_ort"),"Canada Toronto");return Response.json({success:true,reference:"TEST"});
 }}});
 assert.equal(r.status,200);assert.equal((await r.json()).reference,"TEST");
});

test("enhanced heat pump pages preserve language, source and application enquiry selection",async()=>{
 const env={ENQUIRY_PUBLIC:"true"};
 for(const [host,product,form,source,app,flow] of [["klima-wp.de","/co2-waermepumpen","/co2/anfrage","Prozessabwärme","Prozesswärme","43,0"],["klima-wp.at","/co2-waermepumpen","/co2/anfrage","Prozessabwärme","Prozesswärme","43,0"],["klima-wp.com","/industrial-heat-pumps","/request-quotation","Waste heat","Process heat","43.0"]]){
  const r=await worker.fetch(new Request("https://"+host+product),env),html=await r.text();
  assert.equal(r.status,200);assert.ok(html.includes(flow));assert.ok(html.includes("14,3")||html.includes("14.3"));assert.ok(html.includes("system=HEAT&amp;source=waste"));assert.ok(html.includes("system=HEAT&amp;application=process"));
  const f=await worker.fetch(new Request("https://"+host+form+"?system=HEAT&source=waste&application=process"),env),body=await f.text();
  assert.equal(f.status,200);assert.ok(body.includes('name="waermequelle" maxlength="150" value="'+source+'"'));assert.ok(body.includes('name="waermeanwendung" maxlength="150" value="'+app+'"'));assert.ok(body.includes("<details open>"));assert.ok(body.includes('type="file"'));
  if(host!=="klima-wp.com")assert.ok(body.includes('value="HEAT" selected'));
  const unsafe=await worker.fetch(new Request("https://"+host+form+"?source=%3Cscript%3E&application=invalid"),env);
  assert.ok(!(await unsafe.text()).includes('value="<script>"'));
 }
});

test("expanded refrigeration and energy product journeys",async()=>{
 const env={ENQUIRY_PUBLIC:"true"};
 for(const host of ["klima-wp.de","klima-wp.at"]){
  const cooling=await worker.fetch(new Request("https://"+host+"/co2-kaelteanlagen"),env),ch=await cooling.text();
  assert.equal(cooling.status,200);assert.ok(ch.includes("28,7 m³/h"));assert.ok(ch.includes("system=CHILL&amp;concept=brine"));
  const energy=await worker.fetch(new Request("https://"+host+"/co2-energiezentralen"),env),eh=await energy.text();
  assert.equal(energy.status,200);assert.ok(eh.includes("135 kW"));assert.ok(eh.includes("system=ENERGY&amp;concept=recovery"));
  for(const [system,concept,label] of [["CHILL","brine","Sole / Glykol"],["COOL","direct","Direktverdampfung"],["ENERGY","recovery","Wärmerückgewinnung"]]){
   const f=await worker.fetch(new Request("https://"+host+"/co2/anfrage?system="+system+"&concept="+concept),env),h=await f.text();
   assert.ok(h.includes('value="'+system+'" selected'));assert.ok(h.includes("Gewähltes Anlagenkonzept: "+label));assert.ok(h.includes("<details open>"));assert.ok(h.includes('name="kaltwasser_ruecklauf_c"'));assert.ok(h.includes('name="nk_leistung_kw"'));assert.ok(h.includes('name="wrg_leistung_kw"'));assert.ok(h.includes('type="file"'));
  }
  const bad=await worker.fetch(new Request("https://"+host+"/co2/anfrage?system=HEAT&concept=brine"),env);assert.ok(!(await bad.text()).includes("Gewähltes Anlagenkonzept:"));
 }
});
test("expanded English high-temperature and waste heat pages",async()=>{
 const env={ENQUIRY_PUBLIC:"true"};
 for(const [path,needle,preset] of [["/high-temperature-heat-pumps","7.2 m³/h","application=process"],["/waste-heat-recovery","400 kW","source=waste&amp;application=process"]]){
  const r=await worker.fetch(new Request("https://klima-wp.com"+path),env),h=await r.text();
  assert.equal(r.status,200);assert.ok(h.includes(needle));assert.ok(h.includes(preset));assert.ok(h.includes("Illustrative calculation"));
 }
 const f=await worker.fetch(new Request("https://klima-wp.com/request-quotation?system=HEAT&source=waste&application=process"),env),h=await f.text();
 assert.ok(h.includes('value="Waste heat"'));assert.ok(h.includes('value="Process heat"'));assert.ok(h.includes('type="file"'));
});
