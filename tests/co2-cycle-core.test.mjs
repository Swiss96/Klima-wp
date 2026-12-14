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
test("theoretical superheat is configurable without a manufacturer profile",()=>{
 const m=createModel({PropsSI:()=>{throw Error("no fluid properties") }});
 assert.equal(m.prepare({...defaults,sourceKnown:false,sinkKnown:false,evapMode:"manual",highMode:"manual",superheat:5}).x.superheat,5);
 assert.throws(()=>m.prepare({...defaults,superheat:-1}),/ungültig/);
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

import {parseManufacturerMaps,evaluateManufacturerMap,compareManufacturerMaps} from "../public/co2-cycle-manufacturer-maps.mjs";
// Synthetic test fixture only. Never published as manufacturer data or used as runtime fallback.
const constant=(unit,c)=>({unit,terms:[{c,p:[0,0,0]}]});
const mapFixture=()=>({schema:"klima-wp.bitzer-map.v1",maps:[{id:"synthetic-test",model:"4HTE-20K",refrigerant:"R744",source:"TEST FIXTURE NOT BITZER DATA",softwareVersion:"test",documentId:"test",motor:"test",connection:"test-connection",frequencyHz:50,superheatK:10,voltageV:400,maxCurrentA:30,capacityControl:"full",regime:"transcritical",domain:{evapC:[-5,5],highBarA:[85,100],outletC:[30,35]},outputs:{mass:constant("kg/h",600),power:constant("kW",20),discharge:constant("degC",100),current:constant("A",25),cooling:constant("kW",25)}}]});
const mapPoint={evapC:0,highBarA:90,outletC:35,regime:"transcritical",frequencyHz:50,superheatK:10,voltageV:400,connection:"test-connection"};
test("manufacturer polynomial explicit variable order and no extrapolation",()=>{
 const data=mapFixture();data.maps[0].outputs.mass.terms.push({c:2,p:[1,0,0]},{c:1,p:[0,1,0]});
 const [m]=parseManufacturerMaps(JSON.stringify(data));
 assert.equal(evaluateManufacturerMap(m,{...mapPoint,evapC:5}).mass,700);
 for(const change of [{evapC:6},{highBarA:101},{outletC:36},{voltageV:380},{connection:"other"},{frequencyHz:60},{superheatK:5},{regime:"subcritical"},{evapC:NaN}]){
  assert.equal(evaluateManufacturerMap(m,{...mapPoint,...change}),null,JSON.stringify(change));
 }
});
test("malformed maps, missing provenance, and wrong units rejected",()=>{
 for(const mutate of [
  d=>delete d.maps[0].source,d=>d.maps[0].outputs.mass.unit="kg/s",
  d=>d.maps[0].domain.highBarA=[60,100],d=>d.maps[0].frequencyHz=60,
  d=>delete d.maps[0].outputs.current,d=>d.maps[0].outputs.mass.terms.push({c:1,p:[0,0,0]}),
  d=>d.maps[0].model="unknown",d=>d.maps[0].outputs.power.terms[0].c=Infinity
 ]){const d=mapFixture();mutate(d);assert.throws(()=>parseManufacturerMaps(d),/Kennfeldimport/)}
});
test("motor current and nonpositive predictions fail closed",()=>{
 const data=mapFixture();data.maps[0].outputs.current.terms[0].c=31;
 assert.equal(evaluateManufacturerMap(parseManufacturerMaps(data)[0],mapPoint),null);
 const data2=mapFixture();data2.maps[0].outputs.power.terms[0].c=0;
 assert.equal(evaluateManufacturerMap(parseManufacturerMaps(data2)[0],mapPoint),null);
});
test("manufacturer comparison separates refrigerant energy and electrical losses",()=>{
 const r={te:0,p:9e6,regime:"transkritisch",h2s:470000,input:{superheat:10,bitzerProfile:"auto",maxDischarge:140,powerType:"qc",power:90},bitzer:{models:["4HTE-20K"]},states:[{p:35e5,h:400000,rho:75},{},{h:250000,t:308.15}]};
 const [m]=parseManufacturerMaps(mapFixture());
 const props=(o)=>{assert.equal(o,"H");return 490000};
 const supply={voltageV:400,connection:"test-connection"};
 const [c]=compareManufacturerMaps([m],r,props,supply);
 assert.ok(c);
 assert.equal(c.q0,25);assert.equal(c.qc,40);assert.equal(c.w,15);assert.equal(c.pel,20);
 assert.equal(c.heatCOP,2);assert.equal(c.count,3);assert.equal(c.installed,120);
 assert.equal(compareManufacturerMaps([m],r,()=>550000,supply).length,0);
 assert.equal(compareManufacturerMaps([m],r,props,{...supply,voltageV:380}).length,0);
 assert.equal(compareManufacturerMaps([m],{...r,bitzer:{models:[]}},props,supply).length,0);
});

import {adaptivePinch,PINCH_TOLERANCE_K} from "../public/co2-cycle-pinch.mjs";
const narrow=u=>{const warm=300+60*u,cold=warm-(3+15*(u-.371)**2);return {warm,cold,ref:warm-273.15,fluid:cold-273.15}};
test("adaptive pinch brackets an interior minimum between grid nodes",()=>{
 const a=adaptivePinch(narrow,{keep:true});
 assert.ok(a.converged);assert.ok(a.lowerBound<=3);assert.ok(a.min>=3);
 assert.ok(a.min-a.lowerBound<=PINCH_TOLERANCE_K+1e-9);
 assert.ok(a.min<3.001);assert.ok(a.points.some(p=>p.u!==Math.round(p.u*16)/16));
});
test("explicit phase boundary can expose a narrow pinch",()=>{
 const u0=.383;
 const sample=u=>{const warm=300+60*u,cold=warm-(2.99+4*Math.abs(u-u0));return {warm,cold,ref:warm-273.15,fluid:cold-273.15}};
 const a=adaptivePinch(sample,{breakpoints:[u0],required:3,keep:true});
 assert.ok(a.min<3);assert.equal(a.converged,false);
});
test("pinch fails closed on invalid data, nonmonotone profiles or exhausted budget",()=>{
 assert.throws(()=>adaptivePinch(narrow,{limit:17}),/aufgelöst/);
 assert.throws(()=>adaptivePinch(()=>({warm:Infinity,cold:280,ref:20,fluid:10})),/Temperaturprofil/);
 assert.throws(()=>adaptivePinch(u=>({warm:310-u,cold:290+u,ref:37-u,fluid:17+u})),/monotones/);
});

import {receiverSplit,scaleConcept,concepts,unavailable} from "../public/co2-cycle-concepts.mjs";
test("receiver flashgas, bypass and parallel branch close mass and energy balances",()=>{
 for(const alpha of [0,.3,1]){
  const s=receiverSplit({hgc:300000,hL:230000,hV:420000,h1:455000,hP:445000,alpha,suction:false});
  assert.ok(s);assert.ok(Math.abs(s.main+s.parallel-1)<1e-10);
  assert.ok(Math.abs(s.bypass+s.parallel-s.z)<1e-10);
  assert.ok(Math.abs(s.hReceiver-s.liquid*230000-s.z*420000)<.01);
  assert.ok(Math.abs(s.qF-s.parallel*25000)<.01);
  assert.ok(Math.abs(s.hMix-455000)<.01);
 }
 const s=receiverSplit({hgc:300000,hL:230000,hV:420000,h1:455000,hP:445000,hE:435000,alpha:.5,suction:true});
 assert.ok(s&&s.qS>0&&s.qF>0);
 assert.ok(Math.abs(s.hReceiver+s.qS+s.qF-300000)<.01);
 assert.equal(receiverSplit({hgc:200000,hL:230000,hV:420000,h1:455000,hP:445000,alpha:0,suction:false}),null);
});
test("concept power basis, auxiliary loss and useful energy fractions are respected",()=>{
 const x={...defaults,mode:"energy",power:100,powerType:"qc",heatUse:.6,coldUse:.8,etaMotor:.95,aux:2};
 const r=scaleConcept(x,150000,200000,50000);
 assert.equal(r.qc,100);assert.equal(r.q0,75);assert.equal(r.rejectedHeat,40);
 assert.ok(Math.abs(r.total-(60+60)/r.pTotal)<1e-10);
 assert.equal(scaleConcept(x,150000,210000,50000),null);
 assert.equal(scaleConcept({...x,power:0},150000,200000,50000).mass,null);
});
test("two theoretical ejector concepts are explicit and unvalidated",()=>{
 assert.equal(concepts.length,9);
 assert.deepEqual(concepts.filter(r=>r.ejector).map(r=>r.ejector),["low-lift","parallel"]);
 assert.ok(concepts.some(r=>r.id==="staged"&&r.staged));
});

test("fixed useful loads reject insufficient heat and never count surplus heat",()=>{
 const x={...defaults,mode:"energy",demandMode:"absolute",coldDemand:100,heatDemand:60,power:999,powerType:"pel",heatUse:1,coldUse:.1,aux:2};
 const r=scaleConcept(x,150000,200000,50000);
 assert.ok(r);assert.ok(Math.abs(r.q0-100)<1e-8);assert.equal(r.usefulCold,100);assert.equal(r.usefulHeat,60);
 assert.ok(Math.abs(r.rejectedHeat-(r.qc-60))<1e-8);
 assert.ok(Math.abs(r.total-160/r.pTotal)<1e-8);
 assert.equal(scaleConcept({...x,heatDemand:140},150000,200000,50000),null);
 assert.equal(scaleConcept({...x,coldDemand:0},150000,200000,50000),null);
 assert.equal(scaleConcept({...x,heatDemand:-1},150000,200000,50000),null);
 const improved=scaleConcept(x,150000,180000,30000);
 assert.ok(improved.total>r.total);assert.ok(improved.rejectedHeat<r.rejectedHeat);
});

import {efficiencyScenarios} from "../public/co2-cycle-concepts.mjs";
test("efficiency scenarios are explicit assumptions, nominal settings remain unchanged",()=>{
 assert.deepEqual(efficiencyScenarios.map(s=>[s.etaIs,s.etaMotor,s.etaVol]),[[.65,.92,.70],[.80,.96,.85]]);
 assert.deepEqual([defaults.etaIs,defaults.etaMotor,defaults.etaVol],[.75,.95,.8]);
 const x={...defaults,power:100,aux:0};
 assert.ok(scaleConcept({...x,etaMotor:.92},150000,200000,50000).heat<scaleConcept({...x,etaMotor:.96},150000,200000,50000).heat);
});

import {annualCost,comparableService,compareAnnual} from "../public/co2-cycle-economics.mjs";
test("annual cost requires valid hours, tariff and electrical power",()=>{
 assert.deepEqual(annualCost({pTotal:25,hours:4000,tariff:.25}),{kwh:100000,cost:25000});
 assert.equal(annualCost({pTotal:25,hours:9000,tariff:.25}),null);
 assert.equal(annualCost({pTotal:null,hours:4000,tariff:.25}),null);
 assert.equal(annualCost({pTotal:25,hours:4000,tariff:-.1}),null);
});
test("annual savings compare identical useful heat or cooling only",()=>{
 const selected={pTotal:25,usefulHeat:100,usefulCold:75},reference={pTotal:30,usefulHeat:100,usefulCold:70};
 const x={selected,reference,mode:"heat",basis:"qc",hours:4000,tariff:.25,extraInvestment:15000};
 const r=compareAnnual(x);assert.equal(r.saving,5000);assert.equal(r.kwhSaved,20000);assert.equal(r.payback,3);
 assert.equal(compareAnnual({...x,mode:"cold",basis:"q0"}).saving,null);
 assert.equal(compareAnnual({...x,basis:"pel"}).saving,null);
 assert.equal(compareAnnual({...x,mode:"energy",basis:"fixed-useful-demands"}).saving,null);
 assert.equal(compareAnnual({...x,selected:reference,reference:selected}).payback,null);
 assert.equal(comparableService(selected,{...reference,usefulCold:75},"energy","fixed-useful-demands"),true);
});

import {closeEjectorLoop} from "../public/co2-cycle-ejector.mjs";
test("closed ejector receiver loop conserves total mass and energy",()=>{
 // Synthetic kernel only: no real refrigerant or performance assumptions.
 const p={hgc:300000,hL:200000,hV:400000,hP:420000,hE:450000,point:h=>({entrainment:1,hOut:(h+450000)/2})};
 const low=closeEjectorLoop({...p,mode:"low-lift"});
 assert.ok(low);assert.ok(Math.abs(low.R-low.L)<1e-9);assert.equal(low.V,1);
 assert.ok(Math.abs(low.beta-.48)<1e-9);
 assert.ok(Math.abs(low.receiverEnergyResidual)<.02);
 const par=closeEjectorLoop({...p,mode:"parallel",beta:.25});
 assert.ok(par);assert.ok(par.main>0&&par.V>0);
 assert.ok(Math.abs(par.L-par.R-par.main)<1e-9);
 assert.ok(Math.abs(par.receiverEnergyResidual)<.02);
 assert.equal(closeEjectorLoop({...p,mode:"low-lift",point:()=>({entrainment:.01})}),null);
});

import {selectConcept} from "../public/co2-cycle-concepts.mjs";
test("extra hardware is selected only when its model advantage exceeds switching tolerance",()=>{
 const a={id:"simple",score:3,components:[{id:"c1"}]};
 const b={id:"complex",score:3.003,components:[{id:"c1"},{id:"c2"}]};
 const r=selectConcept([a,b],"complex");assert.equal(r.best.id,"complex");assert.equal(r.selected.id,"simple");
 assert.equal(selectConcept([a,{...b,score:3.03}],"simple").selected.id,"complex");
 assert.equal(selectConcept([a,{...b,score:NaN}]).best.id,"simple");
});

import {frequencyRange,sizeByFrequency} from "../public/co2-cycle-compressors.mjs";
test("frequency sizing uses documented mechanical minima and exact geometric capacity",()=>{
 assert.deepEqual(frequencyRange("2MTE-5K"),[30,75]);
 assert.deepEqual(frequencyRange("4HTE-20K"),[25,70]);
 assert.deepEqual(frequencyRange("8FTE-140K"),[30,60]);
 assert.equal(frequencyRange("unknown"),null);
 assert.deepEqual(sizeByFrequency({models:["2MTE-5K"],required:1.5}),[]);
 const rows=sizeByFrequency({models:["2MTE-5K","4HTE-20K"],required:10});
 assert.ok(rows.length>0);
 for(const r of rows){assert.ok(Math.abs(r.delivered-10)<1e-8);assert.ok(r.frequency>=r.minHz-1e-8&&r.frequency<=50+1e-8)}
 assert.equal(rows[0].count,1);assert.equal(rows[0].model,"4HTE-20K");
 assert.deepEqual(sizeByFrequency({models:["4HTE-20K"],required:10,maxFrequency:60}),[]);
 assert.deepEqual(sizeByFrequency({models:["4HTE-20K"],required:10000,maxUnits:2}),[]);
});
