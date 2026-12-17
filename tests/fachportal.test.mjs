import test from "node:test";import assert from "node:assert/strict";import {readFile,stat} from "node:fs/promises";
const read=p=>readFile(new URL("../public/"+p,import.meta.url),"utf8");
test("Fachportal: alle Sitemap-Seiten existieren und sind eindeutig",async()=>{const map=await read("sitemap.xml");const urls=[...map.matchAll(/<loc>https:\/\/klima-wp\.ch([^<]*)<\/loc>/g)].map(m=>m[1]);assert.equal(urls.length,new Set(urls).size);for(const u of urls){const p=u==="/"?"index.html":u.slice(1)+".html";assert.ok((await stat(new URL("../public/"+p,import.meta.url))).isFile(),p);}});
test("Planungswerkzeuge: Canonical, H1 und Datenschutz",async()=>{for(const slug of ["projektcheckliste","projektbeispiel","planungsrechner"]){const html=await read(slug+".html");assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes('rel="canonical" href="https://klima-wp.ch/'+slug+'"'));}const sheet=await read("projektcheckliste.html");assert.equal((sheet.match(/<textarea\b/g)||[]).length,24);assert.ok(!sheet.includes('<form'));assert.ok(sheet.includes('src="/projektcheckliste.js"'));});

test("Grosswärmepumpen: geführter Einstieg und gültige Formularvorauswahl",async()=>{
 const html=await read("co2-waermepumpen.html"),form=await read("co2/anfrage.html"),script=await read("co2-form.js");
 const order=["anwendung","vorteile","wirtschaftlichkeit","projekt"].map(id=>html.indexOf('id="'+id+'"'));
 assert.ok(order.every((pos,i)=>pos>=0&&(i===0||pos>order[i-1])));
 for(const key of ["building","process","water","network"])assert.ok(html.includes("system=HEAT&amp;application="+key));
 assert.ok(form.includes('id="kw-kontakt"'));
 for(const value of ["Gebäudeheizung","Prozesswärme","Brauchwarmwasser","Fernwärme","Anlagenersatz"])assert.ok(form.includes("<option>"+value+"</option>"));
 assert.ok(script.includes("applyPreset();"));
 assert.ok(html.includes("kw-heat-technical-inner"));
});

test("Customer journey: products, service and optional project details",async()=>{
 const home=await read("index.html"),form=await read("co2/anfrage.html"),service=await read("service.html");
 for(const route of ["/co2-waermepumpen","/co2-kaelteanlagen","/co2-energiezentralen","/service"])assert.ok(home.includes('href="'+route+'"'));
 for(const slug of ["co2-kaelteanlagen","co2-energiezentralen"]){const html=await read(slug+".html");for(const id of ["anwendung","nutzen","projekt","technik"])assert.ok(html.includes('id="'+id+'"'));assert.ok(html.indexOf('id="projekt"')<html.indexOf('id="technik"'));}
 assert.ok(form.indexOf('id="kw-kontakt"')<form.indexOf('id="kw-technische-angaben"'));
 for(const id of ["auslegung","lieferung","inbetriebnahme","wartung","stoerung"])assert.ok(service.includes('id="'+id+'"'));
});


test("Monitoring-Demo: simuliert, lokal und ohne Live-Zugang",async()=>{const page=await read("monitoring-demo.html"),script=await read("monitoring-demo.js"),service=await read("service.html"),home=await read("index.html");for(const h of [page,service,home])assert.ok(!h.includes("dashboard.klima-wp.ch"));assert.ok(service.includes('href="/monitoring-demo"'));assert.ok(home.includes('href="/service"'));assert.ok(page.includes("Simulierte Beispieldaten"));assert.ok(!/\b(?:fetch|WebSocket|XMLHttpRequest|EventSource)\s*\(/.test(script));const core=new Function("return "+script)();for(const n of [15,60,1440,4320]){const a=core.series(n);assert.equal(a.length,n+1);assert.equal(a.at(-1).minute,0);assert.ok(a.every(p=>core.defs.every(d=>Number.isFinite(p[d.id])&&p[d.id]>=d.min&&p[d.id]<=d.max)));}assert.equal(core.csv(15,["outlet"]).split("\r\n").length,17);assert.match(core.csv(15,["outlet"]),/SIMULIERT/);});


test("Projektanfrage: sichtbare Vorauswahl und Anhangprüfung",async()=>{const html=await read("co2/anfrage.html"),script=await read("co2-form.js");assert.ok(html.includes('<option value="Noch offen">Noch offen</option>'));assert.match(html,/<input type="text" name="standort_ort"[^>]*maxlength=150>/);assert.ok(!/<input[^>]*name="standort_ort"[^>]*\brequired\b/.test(html));for(const id of ["kw-preset-summary","kw-file-status","kw-file-help"])assert.ok(html.includes('id="'+id+'"'));assert.ok(script.includes('fileInput.setCustomValidity(error)'));assert.ok(script.includes('window.kwpMeasurement?.trackQuote(data)'));});
