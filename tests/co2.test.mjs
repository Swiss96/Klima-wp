import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import worker from "../src/index.js";

const families=["COOL","CHILL","HEAT","ENERGY","OPEN"];
const base={_form_type:"co2_projekt",projektart:"Neuanlage",firma:"Testbetrieb",vorname:"Test",name:"Person",standort_ort:"7000 Chur",email:"test@example.com",datennutzung:"Ja",system:"HEAT"};
async function send(patch={},files=[],failMail=false){
  const form=new FormData();
  for(const [k,v] of Object.entries({...base,...patch}))form.append(k,v);
  for(const file of files)form.append("unterlagen",file);
  const mails=[];
  const response=await worker.fetch(new Request("https://klima-wp.ch/api/form",{method:"POST",body:form}),{EMAIL:{send:async mail=>{if(failMail)throw Error("private@example.com");mails.push(mail);return {messageId:"test"};}}});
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
test("Portfolio und Anlagenservice",async()=>{
 const home=await readFile(new URL("../public/index.html",import.meta.url),"utf8");
 const service=await readFile(new URL("../public/service.html",import.meta.url),"utf8");
 const co2=await readFile(new URL("../public/co2.html",import.meta.url),"utf8");
 for(const system of ["COOL","HEAT","ENERGY"])assert.ok(co2.includes("system="+system));
 for(const route of ["/co2","/service","/fachpartner"])assert.ok(home.includes('href="'+route+'"'));
 assert.ok(service.includes("Fernüberwachung"));
 assert.ok(service.includes("von uns gelieferten Anlagen"));
 const form=await readFile(new URL("../public/co2/anfrage.html",import.meta.url),"utf8");
 for(const system of families)assert.ok(form.includes('value="'+system+'"'));
});

 test("CO₂-Projektmail mit verständlichen Feldnamen und Gruppen",async()=>{
 const r=await send({system:"HEAT",heizleistung_kw:"120",heizwasser_vorlauf_c:"70",heizwasser_ruecklauf_c:"35",liefertermin:"2027-03-01",bemerkungen:"<script>test</script>"});
 assert.equal(r.status,200);assert.equal(r.mails[0].to,"info@klima-wp.ch");assert.equal(r.mails[0].replyTo,"test@example.com");
 assert.ok(r.mails[0].text.includes("Heizleistung (kW): 120"));assert.ok(r.mails[0].text.includes("Gewünschter Liefertermin: 01.03.2027"));assert.ok(r.mails[0].text.includes("Anwendung: Wärmepumpe"));assert.ok(r.mails[0].html.includes("&lt;script&gt;test&lt;/script&gt;"));
 assert.ok(!r.mails[0].text.includes("Schallanforderungen"));assert.ok(!r.mails[0].text.includes("KALTWASSER / SOLE"));
 });

test("Anlagenservice: Kontakt zum eigenen Anlagenbestand",async()=>{
 const service=await readFile(new URL("../public/service.html",import.meta.url),"utf8");
 const contact=service.slice(service.indexOf('id="kontakt"'),service.indexOf('</section>',service.indexOf('id="kontakt"')));
 assert.ok(contact.includes('href="mailto:info@klima-wp.ch"'));
 assert.ok(contact.includes("Service per E-Mail kontaktieren"));assert.ok(!contact.includes('href="tel:'));
});

test("CO₂ SEO: verlinkte Anwendungsseiten mit eigenen Canonicals und Sitemap",async()=>{
 const co2=await readFile(new URL("../public/co2.html",import.meta.url),"utf8");const sitemap=await readFile(new URL("../public/sitemap.xml",import.meta.url),"utf8");
 for(const slug of ["co2-kaelteanlagen","co2-waermepumpen","co2-energiezentralen"]){const page=await readFile(new URL("../public/"+slug+".html",import.meta.url),"utf8");assert.ok(co2.includes('href="/'+slug+'"'));assert.ok(sitemap.includes("https://klima-wp.ch/"+slug+"</loc>"));assert.ok(page.includes('rel="canonical" href="https://klima-wp.ch/'+slug+'"'));assert.equal((page.match(/<h1\b/g)||[]).length,1);for(const match of page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(match[1]);}
});

 test("CO₂ conversion eligibility excludes honeypot and invalid submissions",async()=>{
  assert.equal((await send()).body.conversionEligible,true);
  assert.notEqual((await send({website:"spam"})).body.conversionEligible,true);
  assert.notEqual((await send({email:"bad"})).body.conversionEligible,true);
 });
 test("Google Ads conversion requires consent, real success and unique reference",async()=>{
  const source=await readFile(new URL("../public/measurement.js",import.meta.url),"utf8");
  function setup(choice,hostname="klima-wp.ch"){
    const window={}, appended=[];
    const document={readyState:"loading",addEventListener(){},createElement(){return {};},head:{append(el){appended.push(el);}}};
    new Function("window","location","document","localStorage",source)(window,{hostname},document,{getItem:()=>choice});
    return {window,appended,events:()=>Array.from(window.dataLayer||[]).map(x=>Array.from(x)).filter(x=>x[0]==="event"&&x[1]==="conversion")};
  }
  const success={success:true,conversionEligible:true,reference:"KWP-ANF-20261129203500-ABC123"};
  const denied=setup("deny");assert.equal(denied.appended.length,0);assert.equal(denied.window.kwpMeasurement.trackQuote(success),false);
  const absent=setup(null);assert.equal(absent.appended.length,0);assert.equal(absent.window.kwpMeasurement.trackQuote(success),false);
  const preview=setup("allow","preview.invalid");assert.equal(preview.appended.length,0);assert.equal(preview.window.kwpMeasurement,undefined);
  const allowed=setup("allow");assert.equal(allowed.appended.length,1);
  for(const data of [{...success,preview:true},{...success,success:false},{...success,conversionEligible:false},{...success,reference:"INVALID"}])assert.equal(allowed.window.kwpMeasurement.trackQuote(data),false);
  assert.equal(allowed.window.kwpMeasurement.trackQuote(success),true);assert.equal(allowed.window.kwpMeasurement.trackQuote(success),false);
  assert.equal(allowed.events().length,1);assert.deepEqual(allowed.events()[0][2],{send_to:"AW-18603099184/pSDYCPL09MEdELCI06ZF",value:1,currency:"CHF",transaction_id:success.reference});
 });

test("CO2 start page and separate service area",async()=>{const home=await readFile(new URL("../public/index.html",import.meta.url),"utf8");assert.ok(home.includes('href="/service"'));assert.ok(home.includes('href="/co2/anfrage"'));assert.ok(!home.includes("nulite-side-flag"));assert.ok(!home.includes("Zusätzlich"));assert.ok(!home.includes('class="split-hero"'));const service=await readFile(new URL("../public/service.html",import.meta.url),"utf8");assert.ok(!service.includes("nulite-side-flag"));for(const id of ["auslegung","lieferung","inbetriebnahme","wartung","stoerung"])assert.ok(service.includes('id="'+id+'"'));const sitemap=await readFile(new URL("../public/sitemap.xml",import.meta.url),"utf8");assert.ok(sitemap.includes("https://klima-wp.ch/service</loc>"));});


test("SEO: retired offers return 410 and obsolete product routes return 301",async()=>{
 const retired=["waermepumpen","klima-kaltwasser","waermepumpen-inbetriebnahme","waermepumpen-wartung","waermepumpen-stoerung","klima-inbetriebnahme","klima-wartung","klima-stoerung","nulite-fehlercodes","inbetriebnahme","wartung","stoerung"];
 const replacements={"nulite-r290":"/nulite#modelle","nulite-modelle":"/nulite#modelle","fachplanung":"/co2-planungsrechner","co2/heat":"/co2-waermepumpen","co2/compact":"/co2-kaelteanlagen","co2/power":"/co2-kaelteanlagen","co2/industry":"/co2","co2/energy":"/co2-energiezentralen","co2/chill":"/co2-kaelteanlagen"};
 for(const route of [...retired,...Object.keys(replacements)])for(const suffix of ["",".html","/"]){
   const response=await worker.fetch(new Request("https://klima-wp.ch/"+route+suffix+"?utm_source=test"),{});
   if(retired.includes(route)){assert.equal(response.status,410);assert.equal(response.headers.get("X-Robots-Tag"),"noindex");}
   else{assert.equal(response.status,301);const expected=new URL(replacements[route],"https://klima-wp.ch");expected.search="?utm_source=test";assert.equal(response.headers.get("Location"),expected.href);}
 }
 const map=await readFile(new URL("../public/sitemap.xml",import.meta.url),"utf8");
 const rootMap=await readFile(new URL("../sitemap.xml",import.meta.url),"utf8");assert.equal(map,rootMap);
 const urls=[...map.matchAll(/<loc>https:\/\/klima-wp\.ch([^<]*)<\/loc>/g)].map(m=>m[1]);
 assert.equal(urls.length,new Set(urls).size);
 for(const path of urls){assert.ok(!retired.includes(path.slice(1)));assert.ok(!Object.hasOwn(replacements,path.slice(1)));const page=await readFile(new URL("../public/"+(path==="/"?"index":path.slice(1))+".html",import.meta.url),"utf8");assert.ok(page.includes('rel="canonical" href="https://klima-wp.ch'+path+'"'));assert.ok(!/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(page));}
});


test("Frühe Projektanfrage ohne fixen Standort und Projektart",async()=>{const r=await send({projektart:"Noch offen",standort_ort:""});assert.equal(r.status,200);assert.equal(r.body.conversionEligible,true);assert.equal(r.mails.length,1);assert.ok(r.mails[0].text.includes("Projektart: Noch offen"));});

test("form operational logs distinguish mail, spam, rejection and failure without form data",async()=>{
 const entries=[],original=console.info;
 console.info=(entry)=>entries.push(entry);
 try{
  assert.equal((await send()).status,200);
  assert.equal((await send({website:"private@example.com"})).status,200);
  assert.equal((await send({email:"invalid"})).status,400);
  assert.equal((await send({},[],true)).status,500);
 }finally{console.info=original;}
 for(const event of ["kwp_form_received","kwp_form_mail_accepted","kwp_form_spam_blocked","kwp_form_rejected","kwp_form_mail_failed"])assert.ok(entries.some(e=>e.event===event),event);
 for(const e of entries){assert.deepEqual(Object.keys(e).sort(),["event","form_type","status"]);assert.equal(e.form_type,"co2_projekt");}
 assert.ok(!JSON.stringify(entries).includes("private@example.com"));
});

test("Nulite: restored SEO routes and model inquiry",async()=>{
 for(const path of ["/nulite","/nulite-rs485-modbus"]){
   for(const suffix of ["",".html","/"]){
     const response=await worker.fetch(new Request("https://klima-wp.ch"+path+suffix),{ASSETS:{fetch:async()=>new Response("static",{status:200})}});
     assert.equal(response.status,200);
   }
 }
 const fields={_form_type:"nulite_anfrage",kundenrolle:"Privatkunde",modell:"NL-FLM30-100II/R290",ort:"7000 Chur",projektbeschreibung:"Heizungsersatz <script>"};
 const r=await send(fields);assert.equal(r.status,200);assert.equal(r.mails.length,1);assert.match(r.mails[0].subject,/Nulite/);assert.ok(r.mails[0].text.includes(fields.modell));assert.ok(r.mails[0].html.includes("&lt;script&gt;"));
 assert.equal((await send({...fields,datennutzung:""})).status,400);
 assert.equal((await send({...fields,email:"invalid"})).status,400);
 const form=new FormData();for(const [k,v] of Object.entries({...base,...fields}))form.append(k,v);
 const preview=await worker.fetch(new Request("https://preview.example/api/form",{method:"POST",body:form}),{KWP_PREVIEW:"true",EMAIL:{send:()=>{throw Error("Must not send");}}});
 assert.equal(preview.status,200);assert.equal((await preview.json()).preview,true);
});
