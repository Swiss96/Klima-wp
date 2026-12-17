import test from "node:test";
import assert from "node:assert/strict";
import dach from "../src/dach.js";
import ch from "../src/index.js";

const legal={ENQUIRY_PUBLIC:"true"};
for(const [host,country,city] of [["klima-wp.com","Canada","Toronto"],["klima-wp.de","Deutschland","Berlin"],["klima-wp.at","Österreich","Wien"]]){
 test(host+" forwards inquiry to actual CH handler with simulated email",async()=>{
  const mails=[];
  const fields={firma:"TEST ONLY",vorname:"Test",name:"Example",email:"test@example.com",kundenrolle:"Engineering consultant",projektland:country,standort_ort:city,system:"HEAT",projektart:"Neuanlage",datennutzung:"Ja",heizleistung_kw:"120",heizwasser_vorlauf_c:"70",heizwasser_ruecklauf_c:"35",bemerkungen:"Synthetic integration test"};
  const form=new FormData();for(const [k,v] of Object.entries(fields))form.set(k,v);
  form.append("unterlagen",new File(["%PDF-1.4 test"],"test.pdf",{type:"application/pdf"}));
  const backend={fetch:req=>ch.fetch(req,{EMAIL:{send:async mail=>{mails.push(mail);return {messageId:"simulation-only"};}}})};
  const url="https://"+host+"/api/form";
  const res=await dach.fetch(new Request(url,{method:"POST",headers:{Origin:"https://"+host},body:form}),{...legal,CH_BACKEND:backend});
  const body=await res.json();assert.equal(res.status,200,JSON.stringify(body));assert.equal(body.success,true);assert.match(body.reference,/^KWP-ANF-/);
  assert.equal(mails.length,1);assert.equal(mails[0].to,"info@klima-wp.ch");assert.equal(mails[0].replyTo,"test@example.com");assert.ok(mails[0].text.includes(host));assert.ok(mails[0].text.includes(country+" "+city));assert.ok(mails[0].text.includes("Heizleistung (kW): 120"));assert.equal(mails[0].attachments.length,1);
  const bad=new FormData();for(const [k,v] of Object.entries({...fields,email:"invalid"}))bad.set(k,v);
  const rejected=await dach.fetch(new Request(url,{method:"POST",headers:{Origin:"https://"+host},body:bad}),{...legal,CH_BACKEND:backend});
  assert.equal(rejected.status,400);assert.equal(mails.length,1);
  const blocked=await dach.fetch(new Request(url,{method:"POST",headers:{Origin:"https://"+host},body:new FormData()}),{CH_BACKEND:backend});
  assert.equal(blocked.status,503);assert.equal(mails.length,1);
 });
}

test("public forms accept direct submission while indexing and preview remain disabled",async()=>{
 for(const [host,path,script] of [["klima-wp.com","/request-quotation","international-form.js"],["klima-wp.de","/co2/anfrage","dach-form.js"],["klima-wp.at","/co2/anfrage","dach-form.js"]]){
  const res=await dach.fetch(new Request("https://"+host+path),legal);const html=await res.text();
  assert.match(res.headers.get("X-Robots-Tag"),/noindex/);
  assert.ok(html.includes('src="/'+script+'"'));assert.ok(html.includes('type="file"'));
  assert.ok(!html.includes('class="notice"'));assert.ok(!html.includes('id="draft-panel"'));
  const xml=await dach.fetch(new Request("https://"+host+"/sitemap.xml"),legal);assert.equal(xml.status,404);
 }
 const preview=await dach.fetch(new Request("https://preview.workers.dev/api/form?market=com",{method:"POST"}),legal);assert.equal(preview.status,503);
});
