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

test("localized planning tools and checklist routes",async()=>{
 const env={ENQUIRY_PUBLIC:"true"};
 for(const [host,calc,check,lang] of [["klima-wp.de","/planungsrechner","/projektcheckliste","de-DE"],["klima-wp.at","/planungsrechner","/projektcheckliste","de-AT"],["klima-wp.com","/engineering-calculators","/project-checklist","en"]]){
  const home=await worker.fetch(new Request("https://"+host+"/"),env),h=await home.text();assert.ok(h.includes('class="app-grid"'));assert.ok(h.includes('https://klima-wp.ch/co2-kreisprozess-simulator'));
  const r=await worker.fetch(new Request("https://"+host+calc),env),body=await r.text();assert.equal(r.status,200);assert.ok(body.includes('lang="'+lang+'"'));for(const id of ["volume","energy","recovery"])assert.ok(body.includes('data-calculator="'+id+'"'));assert.ok(body.includes('src="/planning-tools.js"'));assert.match(r.headers.get("X-Robots-Tag"),/noindex/);
  if(lang==="en")assert.ok(body.includes('<option>USD</option>'));else assert.ok(body.includes('name="currency" value="EUR"'));
  const p=await worker.fetch(new Request("https://"+host+check),env),b=await p.text();assert.equal(p.status,200);assert.ok(b.includes('id="print-checklist"'));assert.ok(b.includes('class="print-only check-value"'));assert.ok(!b.includes('action="/api/form"'));
 }
});
test("planning browser script calculates real results and reacts to invalid input",async()=>{
 const {runInNewContext}=await import("node:vm");
 const response=await worker.fetch(new Request("https://klima-wp.com/planning-tools.js"),{});assert.equal(response.status,200);const code=await response.text();
 const make=(name,values)=>{const out={replaceChildren(node){this.node=node;},textContent:""},listeners={},form={dataset:{calculator:name},elements:{namedItem:k=>({valueAsNumber:values[k],value:values[k]})},checkValidity:()=>form.valid,valid:true,querySelector:()=>out,addEventListener:(k,v)=>listeners[k]=v};return {form,out,listeners,values};};
 const vol=make("volume",{power:500,delta:20}),energy=make("energy",{heat:1500,spf:3,electricity:0.2,efficiency:90,fuel:0.09,currency:"EUR"}),rec=make("recovery",{cooling:300,compressor:100,fraction:75,hours:2000});
 const node=()=>({children:[],textContent:"",append(...nodes){this.children.push(...nodes);}});let printed=false;const entry={value:"Long project notes",nextElementSibling:{}},button={addEventListener:(k,cb)=>button.click=cb};
 runInNewContext(code,{Intl,document:{documentElement:{lang:"en"},querySelectorAll:s=>s==="[data-calculator]"?[vol.form,energy.form,rec.form]:[entry],querySelector:()=>button,createElement:node},window:{addEventListener(){},print(){printed=true;}}});
 const values=x=>x.out.node.children.map(n=>n.textContent);
 assert.ok(values(vol).includes("21.53 m³/h"));assert.ok(values(energy).includes("50,000 EUR/a"));assert.ok(values(rec).includes("600 MWh/a"));
 vol.values.delta=10;vol.listeners.input();assert.ok(values(vol).includes("43.06 m³/h"));
 vol.form.valid=false;vol.listeners.input();assert.match(vol.out.textContent,/permitted ranges/);
 button.click();assert.equal(printed,true);assert.equal(entry.nextElementSibling.textContent,"Long project notes");
});

test("partner pages localize roles, clarify scope and prefill enquiry",async()=>{
 const env={ENQUIRY_PUBLIC:"true"};
 for(const [host,page,form,roleLabel,heading,calculator,checklist] of [
  ["klima-wp.de","/fachpartner","/co2/anfrage","TGA-Planungsbüro","Klare Zuständigkeiten von Anfang an.","/planungsrechner","/projektcheckliste"],
  ["klima-wp.at","/fachpartner","/co2/anfrage","HKLS-Planungsbüro","Klare Zuständigkeiten von Anfang an.","/planungsrechner","/projektcheckliste"],
  ["klima-wp.com","/engineering-supply","/request-quotation","Engineering consultant","Clear responsibilities from the outset.","/engineering-calculators","/project-checklist"]
 ]){
  const p=await worker.fetch(new Request("https://"+host+page),env),html=await p.text();assert.equal(p.status,200);
  assert.ok(html.includes(heading));assert.ok(html.includes('href="'+form+'?role=planner"'));assert.ok(html.includes('href="'+calculator+'"'));assert.ok(html.includes('href="'+checklist+'"'));assert.ok(html.includes("partner-faq"));
  const r=await worker.fetch(new Request("https://"+host+form+"?role=planner"),env),body=await r.text();assert.equal(r.status,200);assert.ok(body.includes('value="'+roleLabel+'" selected'));assert.ok(body.includes('type="file"'));
  const bad=await worker.fetch(new Request("https://"+host+form+"?role=unknown"),env);assert.ok(!(await bad.text()).includes('value="'+roleLabel+'" selected'));
 }
 const r=await worker.fetch(new Request("https://klima-wp.at/co2/anfrage?role=installer"),env);assert.ok((await r.text()).includes('value="Installationsunternehmen" selected'));
});

test("regional SEO metadata, linked guides and reciprocal alternates",async()=>{
 const env={ENQUIRY_PUBLIC:"true"};
 for(const [host,phrase] of [["klima-wp.de","deutsche TGA- und Prozesswärmeprojekte"],["klima-wp.at","österreichische HKLS- und Nahwärmeprojekte"]]){
  const p=await worker.fetch(new Request("https://"+host+"/co2-waermepumpen"),env),h=await p.text();assert.equal(p.status,200);assert.ok(h.includes(phrase));assert.ok(h.includes('/wissen/gewerbliche-warmwasserbereitung'));assert.ok(h.includes('/wissen/waermenetze'));
  for(const [path,english] of [["/wissen/gewerbliche-warmwasserbereitung","/commercial-hot-water"],["/wissen/waermenetze","/district-heating"],["/planungsrechner","/engineering-calculators"]]){
   const a=await worker.fetch(new Request("https://"+host+path),env),b=await a.text();assert.equal(a.status,200);assert.ok(b.includes('hreflang="en" href="https://klima-wp.com'+english+'"'));assert.match(a.headers.get("X-Robots-Tag"),/noindex/);
   const c=await worker.fetch(new Request("https://klima-wp.com"+english),env),d=await c.text();assert.equal(c.status,200);assert.ok(d.includes('hreflang="de-DE" href="https://klima-wp.de'+path+'"'));assert.ok(d.includes('hreflang="de-AT" href="https://klima-wp.at'+path+'"'));assert.ok(d.includes('hreflang="en" href="https://klima-wp.com'+english+'"'));
  }
 }
 const de=await (await worker.fetch(new Request("https://klima-wp.de/fachpartner"),env)).text();
 const at=await (await worker.fetch(new Request("https://klima-wp.at/fachpartner"),env)).text();
 assert.ok(de.includes("CO₂-Systempartner für TGA-Planer und SHK-Fachbetriebe"));assert.ok(at.includes("CO₂-Systempartner für HKLS und Kältetechnik"));
 const intl=await (await worker.fetch(new Request("https://klima-wp.com/"),env)).text();assert.ok(intl.includes('href="/commercial-hot-water"'));assert.ok(intl.includes('href="/district-heating"'));
});

test("approved app homepage localized with three original photographs and correct enquiry presets",async()=>{
 for(const [market,lang] of [["de","de-DE"],["at","de-AT"],["com","en"]]){
  const host="https://klima-wp."+market,env={ENQUIRY_PUBLIC:"true"},r=await worker.fetch(new Request(host+"/"),env),h=await r.text();
  assert.equal(r.status,200);assert.ok(h.includes('lang="'+lang+'"'));assert.equal((h.match(/<article class="app-tile app-/g)||[]).length,3);assert.equal((h.match(/<details name="app-products">/g)||[]).length,3);
  for(const img of ["verdichter.webp","anlage.webp","waermetauscher.webp"])assert.ok(h.includes('src="/assets/'+img+'"'));
  assert.ok(h.includes("app-home-overview"));assert.ok(h.includes("app-home-background"));assert.ok(!h.includes('<section class="hero">'));
  if(market==="com"){assert.match(h,/Industrial heat pump/);assert.match(h,/High-temperature heat pump/);assert.match(h,/Waste heat recovery/);assert.ok(h.includes("Design tool (German)"));assert.ok(h.includes("source=waste&amp;flow=app"));}
  else for(const [system,mode] of [["HEAT","heat"],["COOL","cold"],["ENERGY","energy"]]){
   assert.ok(h.includes("system="+system+"&amp;flow=app"));assert.ok(h.includes("mode="+mode+"&amp;start=1"));
   const res=await worker.fetch(new Request(host+"/co2/anfrage?system="+system+"&flow=app"),env),f=await res.text();
   assert.ok(f.includes('value="'+system+'" selected'));assert.ok(f.includes('maxlength="5000" required'));assert.ok(!f.includes("<details open>"));
  }
  const preview=await worker.fetch(new Request("https://preview.workers.dev/?market="+market),env),ph=await preview.text();
  assert.match(preview.headers.get("X-Robots-Tag"),/noindex/);
  if(market!=="de")assert.ok(ph.includes("flow=app&amp;market="+market)||ph.includes("flow=app&market="+market),market);
 }
});

test("SEO release keeps legal gates and preview isolation, and all sitemap pages are canonical",async()=>{
 const full={...legal,...internationalLegal};
 for(const host of ["klima-wp.de","klima-wp.at","klima-wp.com"]){
  const base="https://"+host;
  const robots=await worker.fetch(new Request(base+"/robots.txt"),full);
  assert.match(await robots.text(),/Allow: \//);
  const map=await worker.fetch(new Request(base+"/sitemap.xml"),full);
  assert.equal(map.status,200);
  const urls=[...(await map.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.ok(urls.length>5);assert.equal(new Set(urls).size,urls.length);
  for(const url of urls){assert.equal(new URL(url).origin,base);const r=await worker.fetch(new Request(url),full);assert.equal(r.status,200);assert.equal(r.headers.get("X-Robots-Tag"),null);const h=await r.text();assert.ok(h.includes('name="robots" content="index,follow,max-image-preview:large"'));assert.ok(h.includes('rel="canonical" href="'+url+'"'));}
  const homepage=await worker.fetch(new Request(base+"/"),full);const h=await homepage.text();
  for(const [lang,d] of [["de-DE","de"],["de-AT","at"],["en","com"]])assert.ok(h.includes('hreflang="'+lang+'" href="https://klima-wp.'+d+'/"'));
  const incomplete={...full,DACH_PRIVACY:"",INT_PRIVACY:""};
  const blocked=await worker.fetch(new Request(base+"/sitemap.xml"),incomplete);assert.equal(blocked.status,404);
 }
 for(const market of ["de","at","com"]){const base="https://preview.workers.dev";const q="?market="+market;const r=await worker.fetch(new Request(base+"/"+q),full);assert.match(r.headers.get("X-Robots-Tag"),/noindex/);assert.equal((await worker.fetch(new Request(base+"/sitemap.xml"+q),full)).status,404);assert.equal((await worker.fetch(new Request(base+"/api/form"+q,{method:"POST"}),full)).status,503);}
});
