import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";
const source=await readFile(new URL("../public/measurement.js",import.meta.url),"utf8");
function measurement(hostname,choice){
 const window={},scripts=[];
 const document={readyState:"loading",addEventListener(){},createElement(tag){return {tag}},head:{append(node){scripts.push(node)}}};
 runInNewContext(source,{window,document,location:{hostname},localStorage:{getItem(){return choice}},Date});
 return {window,scripts,events:()=>Array.from(window.dataLayer||[],entry=>Array.from(entry)).filter(entry=>entry[0]==="event"&&entry[1]==="conversion")};
}
const success={success:true,conversionEligible:true,reference:"KWP-ANF-TEST-123"};
test("Tracking is isolated from non-production hosts",()=>{
 const m=measurement("localhost","allow");assert.equal(m.window.kwpMeasurement,undefined);assert.equal(m.scripts.length,0);
});
test("No conversion or Google request before consent",()=>{
 for(const consent of [null,"deny"]){const m=measurement("klima-wp.ch",consent);assert.equal(m.window.kwpMeasurement.trackQuote(success),false);assert.equal(m.scripts.length,0);assert.equal(m.events().length,0)}
});
test("Only one conversion per successful eligible production request",()=>{
 const m=measurement("klima-wp.ch","allow");assert.equal(m.scripts.length,1);
 for(const bad of [{...success,preview:true},{...success,success:false},{...success,conversionEligible:false},{...success,reference:"invalid"},null])assert.equal(m.window.kwpMeasurement.trackQuote(bad),false);
 assert.equal(m.window.kwpMeasurement.trackQuote(success),true);
 assert.equal(m.window.kwpMeasurement.trackQuote(success),false);
 assert.equal(m.events().length,1);assert.equal(m.events()[0][2].transaction_id,success.reference);
});
