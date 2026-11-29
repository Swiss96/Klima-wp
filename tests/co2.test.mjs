import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import worker from "../src/index.js";

const families=["COOL","CHILL","HEAT","ENERGY","OPEN"];
const base={_form_type:"co2_projekt",projektart:"Neuanlage",firma:"Testbetrieb",vorname:"Test",name:"Person",standort_ort:"7000 Chur",email:"test@example.com",datennutzung:"Ja",system:"HEAT"};
async function send(patch={},files=[]){
  const form=new FormData();
  for(const [k,v] of Object.entries({...base,...patch}))form.append(k,v);
  for(const file of files)form.append("unterlagen",file);
  const mails=[];
  const response=await worker.fetch(new Request("https://klima-wp.ch/api/form",{method:"POST",body:form}),{EMAIL:{send:async mail=>{mails.push(mail);return {messageId:"test"};}}});
  return {status:response.status,body:await response.json(),mails};
}
for(const system of families)test("CO2: "+system,async()=>{
  const r=await send({system,bemerkungen:"<script>test</script>"});
  assert.equal(r.status,200);assert.equal(r.body.success,true);assert.equal(r.mails.length,1);
  assert.match(r.body.reference,/^KWP-ANF-/);assert.ok(r.mails[0].subject.includes(({COOL:"Kälteanlage",CHILL:"Kaltwasser / Sole",HEAT:"Wärmepumpe",ENERGY:"Wärme & Kälte",OPEN:"Beratung"})[system]));assert.ok(r.mails[0].html.includes("&lt;script&gt;test&lt;/script&gt;"));
});
for(const patch of [{system:"WRONG"},{email:"invalid"},{datennutzung:""},{heizleistung_kw:"-1"},{glykol_prozent:"101"},{wrg_leistung_kw:"abc"},{standorthoehe_m:"5001"}])test("Ungültig: "+JSON.stringify(patch),async()=>{const r=await send(patch);assert.equal(r.status,400);assert.equal(r.mails.length,0);});
test("Honeypot",async()=>{const r=await send({website:"spam"});assert.equal(r.status,200);assert.equal(r.mails.length,0);});
test("IBN Erstprüfung bleibt Pflicht",async()=>{const r=await send({_form_type:"inbetriebnahme"});assert.equal(r.status,400);assert.equal(r.mails.length,0);});
test("PDF-Anhang",async()=>{const r=await send({},[new File(["%PDF-1.4 test"],"plan.pdf",{type:"application/pdf"})]);assert.equal(r.status,200);assert.equal(r.mails[0].attachments.length,1);});
test("Unzulässiger Dateityp",async()=>{const r=await send({},[new File(["test"],"plan.exe",{type:"application/octet-stream"})]);assert.equal(r.status,415);assert.equal(r.mails.length,0);});
test("Datei zu gross",async()=>{const r=await send({},[new File([new Uint8Array(4*1024*1024)],"plan.pdf",{type:"application/pdf"})]);assert.equal(r.status,415);assert.equal(r.mails.length,0);});
test("Maximal fünf Dateien",async()=>{const r=await send({},Array.from({length:6},(_,i)=>new File(["test"],i+".pdf",{type:"application/pdf"})));assert.equal(r.status,413);assert.equal(r.mails.length,0);});
test("Portfolio und Service-Links",async()=>{
  const home=await readFile(new URL("../public/index.html",import.meta.url),"utf8");
  const co2=await readFile(new URL("../public/co2.html",import.meta.url),"utf8");
  for(const system of ["COOL","HEAT","ENERGY"])assert.ok(co2.includes("system="+system));
  for(const route of ["/co2","/nulite","/fachpartner"])assert.ok(home.includes('href="'+route+'"'));
  assert.ok(home.includes('class="split-hero"'));assert.ok(home.includes('class="split-divider"'));
  const form=await readFile(new URL("../public/co2/anfrage.html",import.meta.url),"utf8");
  for(const system of families)assert.ok(form.includes('value="'+system+'"'));
  for(const area of ["klima","waermepumpen"])for(const service of ["stoerung","wartung","inbetriebnahme"]){assert.ok(home.includes('href="'+area+'-'+service+'"')||home.includes('href="/'+area+'-'+service+'"'));assert.ok((await stat(new URL("../public/"+area+"-"+service+".html",import.meta.url))).isFile());}
});

 test("CO₂-Projektmail mit verständlichen Feldnamen und Gruppen",async()=>{
 const r=await send({system:"HEAT",heizleistung_kw:"120",heizwasser_vorlauf_c:"70",heizwasser_ruecklauf_c:"35",liefertermin:"2027-03-01",bemerkungen:"<script>test</script>"});
 assert.equal(r.status,200);assert.equal(r.mails[0].to,"info@klima-wp.ch");assert.equal(r.mails[0].replyTo,"test@example.com");
 assert.ok(r.mails[0].text.includes("Heizleistung (kW): 120"));assert.ok(r.mails[0].text.includes("Gewünschter Liefertermin: 01.03.2027"));assert.ok(r.mails[0].text.includes("Anwendung: Wärmepumpe"));assert.ok(r.mails[0].html.includes("&lt;script&gt;test&lt;/script&gt;"));
 assert.ok(!r.mails[0].text.includes("Schallanforderungen"));assert.ok(!r.mails[0].text.includes("KALTWASSER / SOLE"));
 });

test("Kontaktbereich enthält CO₂-Anfragen zusätzlich zu bisherigen Serviceeinstiegen",async()=>{
 const home=await readFile(new URL("../public/index.html",import.meta.url),"utf8");
 const contact=home.slice(home.indexOf('id="kontakt"'),home.indexOf('</section>',home.indexOf('id="kontakt"')));
 for(const area of ["klima","waermepumpen"])for(const service of ["stoerung","wartung","inbetriebnahme"])assert.ok(contact.includes('href="'+area+'-'+service+'"'));
 assert.ok(contact.includes('href="/co2/anfrage"'));assert.ok(contact.includes('href="/co2/anfrage?partner=1"'));assert.ok(contact.includes('href="mailto:info@klima-wp.ch"'));
});

test("CO₂ SEO: verlinkte Anwendungsseiten mit eigenen Canonicals und Sitemap",async()=>{
 const co2=await readFile(new URL("../public/co2.html",import.meta.url),"utf8");const sitemap=await readFile(new URL("../public/sitemap.xml",import.meta.url),"utf8");
 for(const slug of ["co2-kaelteanlagen","co2-waermepumpen","co2-energiezentralen"]){const page=await readFile(new URL("../public/"+slug+".html",import.meta.url),"utf8");assert.ok(co2.includes('href="/'+slug+'"'));assert.ok(sitemap.includes("https://klima-wp.ch/"+slug+"</loc>"));assert.ok(page.includes('rel="canonical" href="https://klima-wp.ch/'+slug+'"'));assert.equal((page.match(/<h1\b/g)||[]).length,1);for(const match of page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(match[1]);}
});
