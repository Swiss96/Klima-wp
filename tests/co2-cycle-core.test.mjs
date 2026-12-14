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

import {withinPressureEnvelope,withinOperatingEnvelope} from "../public/co2-cycle-operating-envelope.mjs";
test("anonymous operating envelope retains conservative pressure and temperature restrictions",()=>{
 assert.ok(withinPressureEnvelope(35,95));
 assert.ok(!withinPressureEnvelope(15,95));
 assert.ok(!withinPressureEnvelope(50,65));
 const x={low:35,high:95,superheat:10,discharge:105};
 assert.ok(withinOperatingEnvelope(x));
 assert.ok(!withinOperatingEnvelope({...x,superheat:5}));
 assert.ok(!withinOperatingEnvelope({...x,discharge:141}));
});
test("the nominal superheat restriction is enforced for the operating envelope",()=>{
 const m=createModel({PropsSI:()=>{throw Error("no fluid properties") }});
 const x={...defaults,sourceKnown:false,sinkKnown:false,evapMode:"manual",highMode:"manual"};
 assert.equal(m.prepare({...x,superheat:10}).x.superheat,10);
 assert.throws(()=>m.prepare({...x,superheat:5}),/10 K/);
 assert.throws(()=>m.prepare({...defaults,superheat:-1}),/ungültig/);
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


import {evaporationGrid} from "../public/co2-cycle-concepts.mjs";
test("automatic evaporation grid spans full model domain and preserves manual input",()=>{
 const t=evaporationGrid(17);assert.equal(t[0],17);assert.equal(t.at(-1),-40);assert.ok(t.includes(1));assert.ok(t.includes(-11));assert.ok(t.every((v,i)=>i===0||t[i-1]-v<=4));assert.deepEqual(evaporationGrid(17,-3.25),[-3.25]);assert.deepEqual(evaporationGrid(-41),[]);assert.deepEqual(evaporationGrid(40).slice(0,1),[30]);
});

import {highPressureDefault} from "../public/co2-cycle-engine.mjs";
test("high-temperature heat and energy applications default to 130 bar, not forced operating pressure",()=>{
 assert.equal(highPressureDefault("heat",79.5),120);assert.equal(highPressureDefault("heat",80),130);assert.equal(highPressureDefault("heat",105),130);assert.equal(highPressureDefault("energy",90),130);assert.equal(highPressureDefault("cold",90),120);assert.equal(highPressureDefault("heat",105,false),120);
});
