import test from "node:test";
import assert from "node:assert/strict";
import {storeWebsiteInquiry,inquiryFormFields} from "../src/website-inquiry-bridge.js";
const input={reference:"KWP-TEST-12345678",kind:"co2_projekt",title:"Test",fields:{firma:"Muster AG"},attachments:[]};
test("disabled and international requests never call ERP",async()=>{
 let called=0;const env={WEBSITE_INQUIRY_BRIDGE_ENABLED:"true",WEBSITE_INQUIRY_SHARED_SECRET:"x".repeat(64),PLANNER_BACKEND:{fetch(){called++;}}};
 assert.equal(await storeWebsiteInquiry(env,"klima-wp.de",input),"disabled");
 assert.equal(await storeWebsiteInquiry({...env,WEBSITE_INQUIRY_BRIDGE_ENABLED:"false"},"klima-wp.ch",input),"disabled");
 assert.equal(called,0);
});
test("Swiss request is signed and transient failure retried with same reference",async()=>{
 const requests=[];const secret="test-only-secret-".repeat(4);
 const env={WEBSITE_INQUIRY_BRIDGE_ENABLED:"true",WEBSITE_INQUIRY_SHARED_SECRET:secret,PLANNER_BACKEND:{async fetch(r){requests.push({body:await r.text(),stamp:r.headers.get("x-kwp-timestamp"),signature:r.headers.get("x-kwp-signature")});return Response.json({ok:requests.length===2},{status:requests.length===2?200:503});}}};
 assert.equal(await storeWebsiteInquiry(env,"www.klima-wp.ch",input),"stored");
 assert.equal(requests.length,2);
 assert.deepEqual(requests[0],requests[1]);
 const {body,stamp,signature}=requests[0];
 assert.equal(JSON.parse(body).source_host,"www.klima-wp.ch");
 assert.equal(JSON.parse(body).reference,input.reference);
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
 assert.equal(await crypto.subtle.verify("HMAC",key,Uint8Array.from(signature.match(/../g),v=>parseInt(v,16)),enc.encode(stamp+"."+body)),true);
});
test("permanent rejection and missing secret are failures",async()=>{
 let calls=0;const env={WEBSITE_INQUIRY_BRIDGE_ENABLED:"true",WEBSITE_INQUIRY_SHARED_SECRET:"x".repeat(64),PLANNER_BACKEND:{async fetch(){calls++;return Response.json({ok:false},{status:401});}}};
 assert.equal(await storeWebsiteInquiry(env,"klima-wp.ch",input),"failed");assert.equal(calls,1);
 assert.equal(await storeWebsiteInquiry({...env,WEBSITE_INQUIRY_SHARED_SECRET:undefined},"klima-wp.ch",input),"failed");assert.equal(calls,1);
});
test("form fields preserve repeated values and omit internal markers and honeypot",()=>{
 const f=new FormData();f.append("firma","Muster AG");f.append("status","A");f.append("status","B");f.append("_form_type","co2_projekt");f.append("website","");f.append("leer"," ");
 assert.deepEqual(inquiryFormFields(f),{firma:"Muster AG",status:["A","B"]});
});

test("diagnostics distinguish short secret, missing binding, HTTP rejection and transport failure without exposing credentials",async(t)=>{
 const mock=t.mock.method(console,"warn",()=>{});
 const secret="test-only-secret-".repeat(4);
 const env={WEBSITE_INQUIRY_BRIDGE_ENABLED:"true",WEBSITE_INQUIRY_SHARED_SECRET:secret,PLANNER_BACKEND:{async fetch(){return Response.json({ok:false},{status:401});}}};
 assert.equal(await storeWebsiteInquiry({...env,WEBSITE_INQUIRY_SHARED_SECRET:"short"},"klima-wp.ch",input),"failed");
 assert.equal(await storeWebsiteInquiry({...env,PLANNER_BACKEND:undefined},"klima-wp.ch",input),"failed");
 assert.equal(await storeWebsiteInquiry(env,"klima-wp.ch",input),"failed");
 assert.equal(await storeWebsiteInquiry({...env,PLANNER_BACKEND:{async fetch(){throw new Error(secret);}}},"klima-wp.ch",input),"failed");
 const args=mock.mock.calls.map(c=>c.arguments);
 assert.deepEqual(args.map(a=>a[1].stage),["secret_missing_or_too_short","service_binding_missing","receiver_rejected","service_call_exception","service_call_exception"]);
 assert.equal(args[2][1].status,401);
 assert.ok(!JSON.stringify(args).includes(secret));
 assert.ok(!JSON.stringify(args).includes(input.fields.firma));
});
