import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const source=await readFile(new URL("../public/measurement.js",import.meta.url),"utf8");
function setup(choice,pathname="/co2-planungsrechner",hostname="klima-wp.ch"){
 const window={},appended=[],listeners=[];
 const document={readyState:"loading",addEventListener(...a){listeners.push(a)},createElement(){return {}},head:{append(el){appended.push(el)}}};
 new Function("window","location","document","localStorage",source)(window,{hostname,pathname},document,{getItem:()=>choice});
 return {window,appended,events:()=>Array.from(window.dataLayer||[]).map(x=>Array.from(x)).filter(x=>x[0]==="event")};
}
test("planner events require analytics consent and contain no submitted data",()=>{
 for(const choice of [null,"deny"]){const s=setup(choice);assert.equal(s.appended.length,0);assert.equal(s.window.kwpMeasurement.trackPlanner("planner_start"),false);assert.equal(s.events().length,0)}
 const s=setup("allow");assert.equal(s.appended.length,1);assert.equal(s.events()[0][1],"planner_view");
 assert.equal(s.window.kwpMeasurement.trackPlanner("planner_start",{email:"private@example.com"}),true);
 assert.equal(s.window.kwpMeasurement.trackPlanner("planner_start"),false);
 assert.equal(s.window.kwpMeasurement.trackPlanner("private@example.com"),false);
 assert.equal(s.window.kwpMeasurement.trackPlanner("planner_pdf_accepted"),true);
 for(const event of s.events())assert.deepEqual(event[2],{send_to:"G-W1M8VEWW8C"});
});
test("planner steps not tracked on unrelated pages; preview excluded",()=>{
 const s=setup("allow","/");assert.equal(s.window.kwpMeasurement.trackPlanner("planner_start"),false);assert.equal(s.window.kwpMeasurement.trackPlanner("planner_cta_click"),true);
 const p=setup("allow","/co2-planungsrechner","preview.invalid");assert.equal(p.appended.length,0);assert.equal(p.window.kwpMeasurement,undefined);
});
test("Clarity requires independent consent and an eligible marketing page",()=>{
 for(const [pathname,consent,search,form,hostname,expected] of [
  ["/","allow","",false,"klima-wp.ch",true],
  ["/co2","deny","",false,"klima-wp.ch",false],
  ["/co2",null,"",false,"klima-wp.ch",false],
  ["/co2/anfrage","allow","",false,"klima-wp.ch",false],
  ["/co2-planungsrechner","allow","",false,"klima-wp.ch",false],
  ["/","allow","?test=1",false,"klima-wp.ch",false],
  ["/","allow","",true,"klima-wp.ch",false],
  ["/","allow","",false,"erp.klima-wp.ch",false]
 ]){
  const appended=[],window={},listeners=[];
  const element=()=>({style:{},setAttribute(){},addEventListener(){},append(){}});
  const document={readyState:"loading",head:{append(el){appended.push(el)}},body:{append(){}},createElement:element,querySelector(s){return s==="footer"?null:form?{}:null},addEventListener(event,fn){if(event==="DOMContentLoaded")listeners.push(fn)}};
  new Function("window","location","document","localStorage",source)(window,{pathname,hostname,search,hash:""},document,{getItem:key=>key==="kwp-clarity-consent-v1"?consent:"deny"});
  listeners.forEach(fn=>fn());
  assert.equal(appended.some(el=>el.src==="https://www.clarity.ms/tag/zpu12iz8cz"),expected,pathname);
 }
});
test("public planner loads consent and event hooks",async()=>{
 const html=await readFile(new URL("../public/co2-planungsrechner.html",import.meta.url),"utf8");
 const js=await readFile(new URL("../public/co2-planner.mjs",import.meta.url),"utf8");
 const report=await readFile(new URL("../public/co2-planner-report.mjs",import.meta.url),"utf8");
 assert.match(html,/src="\/measurement\.js\?/);
 for(const event of ["planner_start","planner_site_step","planner_result_step","planner_measures_selected","planner_report_ready","planner_report_blocked"])assert.ok(js.includes(event));
 for(const event of ["planner_pdf_request","planner_pdf_accepted","planner_pdf_failed"])assert.ok(report.includes(event));
});

test("inquiry funnel is consent gated, scoped and accepts only fixed fields",()=>{
 for(const choice of [null,"deny"]){const s=setup(choice,"/co2/anfrage");assert.equal(s.window.kwpMeasurement.trackInquiry("inquiry_start"),false);assert.equal(s.events().length,0);}
 const s=setup("allow","/co2/anfrage");const track=s.window.kwpMeasurement.trackInquiry;
 assert.equal(s.events()[0][1],"inquiry_view");
 assert.equal(track("inquiry_start","private@example.com"),true);
 assert.equal(track("inquiry_start"),false);
 assert.equal(track("inquiry_submit_attempt"),true);
 assert.equal(track("inquiry_validation_error","email"),true);
 assert.equal(track("inquiry_validation_error","email"),false);
 assert.equal(track("inquiry_validation_error","private@example.com"),false);
 assert.equal(track("inquiry_request_sent"),true);
 assert.equal(track("inquiry_mail_accepted"),true);
 assert.equal(track("unknown"),false);
 assert.equal(s.events().some(e=>JSON.stringify(e).includes("private@example.com")),false);
 assert.deepEqual(s.events().find(e=>e[1]==="inquiry_validation_error")[2],{send_to:"G-W1M8VEWW8C",field_group:"email"});
 assert.equal(setup("allow","/").window.kwpMeasurement.trackInquiry("inquiry_start"),false);
});


test("internal browsing mode persists, blocks both analytics providers, and restores original consent on opt-in",()=>{
 const stored=new Map([["kwp-measurement-v1","allow"],["kwp-clarity-consent-v1","allow"]]);
 const localStorage={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)};
 function visit(search){
  const window={},appended=[],listeners=[];
  const element=()=>({style:{},setAttribute(){},addEventListener(){},append(){}});
  const document={readyState:"loading",head:{append(el){appended.push(el)}},body:{append(){}},createElement:element,querySelector(){return null},addEventListener(event,fn){if(event==="DOMContentLoaded")listeners.push(fn)}};
  new Function("window","location","document","localStorage",source)(window,{hostname:"klima-wp.ch",pathname:"/",search,hash:""},document,localStorage);
  listeners.forEach(fn=>fn());
  return {window,appended};
 }
 for(const search of ["?kwp_internal=1",""]){
  const s=visit(search);
  assert.equal(s.window.gtag,undefined);
  assert.equal(s.window.clarity,undefined);
  assert.equal(s.window.kwpMeasurement,undefined);
  assert.equal(s.appended.length,0);
 }
 assert.equal(stored.get("kwp-measurement-v1"),"allow");
 assert.equal(stored.get("kwp-clarity-consent-v1"),"allow");
 const reset=visit("?kwp_internal=0");
 assert.equal(typeof reset.window.gtag,"function");
 assert.equal(stored.has("kwp-internal-traffic-v1"),false);
 const normal=visit("");
 assert.equal(typeof normal.window.clarity,"function");
 assert.equal(typeof normal.window.gtag,"function");
});
