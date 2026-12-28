import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const base={_form_type:"co2_projekt",projektart:"Neuanlage",firma:"TEST Muster AG",vorname:"Test",name:"Person",email:"test@example.invalid",datennutzung:"Ja",system:"HEAT"};
async function submit(patch={},options={}){
 const form=new FormData();
 for(const [k,v] of Object.entries({...base,...patch}))form.append(k,v);
 if(options.file)form.append("unterlagen",new File(["%PDF-1.4 test"],"test.pdf",{type:"application/pdf"}));
 const calls=[],mails=[];
 const env={WEBSITE_INQUIRY_BRIDGE_ENABLED:"true",WEBSITE_INQUIRY_SHARED_SECRET:"test-only-".repeat(8),
  ...(options.preview?{KWP_PREVIEW:"true"}:{}),
  PLANNER_BACKEND:{async fetch(req){calls.push(await req.json());return Response.json({ok:!options.failERP},{status:options.failERP?503:200});}},
  EMAIL:{async send(mail){mails.push(mail);if(options.failMail)throw Error("simulated");return {messageId:"mock"};}}
 };
 const res=await worker.fetch(new Request("https://klima-wp.ch/api/form",{method:"POST",body:form}),env);
 return {status:res.status,body:await res.json(),calls,mails};
}
for(const kind of ["co2_projekt","nulite_projekt","inbetriebnahme","wartung","stoerung"]){
 test(kind+" reaches ERP and mail with same reference",async()=>{
  const r=await submit({_form_type:kind,elektro_erstpruefung_bestaetigt:"Ja",bemerkungen:"TEST technische Angaben"});
  assert.equal(r.status,200);assert.equal(r.calls.length,1);assert.equal(r.mails.length,1);
  assert.equal(r.calls[0].reference,r.body.reference);assert.equal(r.calls[0].kind,kind);
  assert.equal(r.calls[0].fields.bemerkungen,"TEST technische Angaben");
  assert.ok(r.mails[0].subject.includes(r.body.reference));
 });
}
test("files remain in email; safe attachment metadata reaches ERP",async()=>{
 const r=await submit({},{file:true});assert.equal(r.status,200);
 assert.deepEqual(r.calls[0].attachments,[{filename:"test.pdf",type:"application/pdf"}]);
 assert.equal(r.mails[0].attachments.length,1);
});
test("mail remains available during ERP outage and signals manual intake",async()=>{
 const r=await submit({},{failERP:true});assert.equal(r.status,200);assert.equal(r.calls.length,2);assert.equal(r.mails.length,1);
 assert.match(r.mails[0].text,/ERP-Eingang nicht bestätigt/);assert.match(r.mails[0].html,/ERP-Eingang nicht bestätigt/);
 assert.equal(r.calls[0].reference,r.calls[1].reference);
});
test("already stored inquiry does not invite duplicate submission if mail fails",async()=>{
 const r=await submit({},{failMail:true});assert.equal(r.status,200);assert.equal(r.body.success,true);assert.equal(r.calls.length,1);
});
test("both destinations failing returns failure",async()=>{
 const r=await submit({},{failERP:true,failMail:true});assert.equal(r.status,500);assert.equal(r.body.success,false);
});
test("spam, invalid data and preview do not reach live destinations",async()=>{
 for(const [patch,options] of [[{website:"spam"},{}],[{email:"invalid"},{}],[{},{preview:true}]]){
  const r=await submit(patch,options);assert.equal(r.calls.length,0);assert.equal(r.mails.length,0);
 }
});
