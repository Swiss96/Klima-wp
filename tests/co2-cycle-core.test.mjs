import test from "node:test";
import assert from "node:assert/strict";
import {defaults,couple,createModel} from "../public/co2-cycle-engine.mjs";
test("linked source and sink sliders",()=>{
  assert.equal(couple(defaults,"sourceOut",12).sourceIn,15);
  assert.equal(couple({...defaults,sinkIn:30},"sinkOut",25).sinkIn,22);
  assert.equal(couple(defaults,"sourceOut",50).sourceIn,35);
});
test("invalid stofdata never become a valid result",()=>{
  const model=createModel({PropsSI:()=>Infinity});
  assert.throws(()=>model.solve(defaults));
});

import {checkBitzer,pressureMatches,profiles} from "../public/co2-cycle-bitzer.mjs";
const nominal={selection:"auto",lowBar:35,highBar:95,superheat:10,discharge:105};
test("manufacturer envelope screening accepts ordinary point and rejects outside all profiles",()=>{
 assert.equal(checkBitzer(nominal).ok,true);
 for(const p of [{lowBar:15},{lowBar:65},{highBar:150},{lowBar:50,highBar:65},{lowBar:21,highBar:130},{superheat:5},{superheat:20},{discharge:49},{discharge:141},{maxDischarge:100},{discharge:65,condensing:27},{selection:"not-a-profile"}]){
  assert.equal(checkBitzer({...nominal,...p}).ok,false,JSON.stringify(p));
 }
});
test("conditional grey zone omitted; model selection and oil note",()=>{
 assert.deepEqual(pressureMatches("motor1",50,80),[]);
 assert.deepEqual(pressureMatches("eight",60,120),["eight"]);
 assert.deepEqual(pressureMatches("motor1",60,120),[]);
 assert.ok(checkBitzer({...nominal,lowBar:45,highBar:125}).oilRecommendation);
 assert.ok(!checkBitzer({...nominal,maxDischarge:250,discharge:145}).ok);
});
test("manual and automatic calculations share non-bypassable 10 K requirement",()=>{
 const m=createModel({PropsSI:()=>{throw Error("must not be reached")}});
 assert.throws(()=>m.solve({...defaults,superheat:5}),/10 K/);
 assert.throws(()=>m.solve({...defaults,bitzerProfile:"none"}),/BITZER/);
});

import {catalogue, catalogueConditions, sizeByDisplacement, exactCataloguePoint} from "../public/co2-cycle-compressors.mjs";
test("all envelope models have sourced displacement data",()=>{
 for(const p of Object.values(profiles))for(const m of p.models)assert.ok(catalogue[m]?.volume>0,m);
 assert.equal(catalogue["8FTE-140K"].provisional,true);
});
test("geometric preselection sizes identical units without confusing swept and suction flow",()=>{
 const rows=sizeByDisplacement({models:["4MTE-10K","4HTE-20K","4HTE-20K","unknown"],required:25,suction:20,etaVol:.8});
 assert.equal(rows.length,2);
 assert.equal(rows[0].model,"4HTE-20K");assert.equal(rows[0].count,3);assert.equal(rows[0].installed,36);
 assert.equal(rows[1].count,4);
 assert.deepEqual(sizeByDisplacement({models:["4HTE-20K"],required:null,suction:null,etaVol:.8}),[]);
 assert.throws(()=>sizeByDisplacement({models:["4HTE-20K"],required:20,suction:20,etaVol:.8}),/Inkonsistent/);
});
test("manufacturer reference is exact only and missing power is not invented",()=>{
 const x={...catalogueConditions,evap:5};
 assert.equal(exactCataloguePoint("4HTE-20K",x).q0,42.6);
 assert.equal(exactCataloguePoint("4HTE-20K",x).pel,14.04);
 assert.equal(exactCataloguePoint("8FTE-140K",x).pel,null);
 assert.equal(exactCataloguePoint("8FTE-140K",x).eer,null);
 for(const other of [{high:91},{frequency:60},{superheat:5},{outlet:34},{evap:0}]){
  assert.equal(exactCataloguePoint("4HTE-20K",{...x,...other}),null);
 }
});
