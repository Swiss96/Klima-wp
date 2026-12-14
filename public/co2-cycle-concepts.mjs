import {withinPressureEnvelope,withinOperatingEnvelope} from "./co2-cycle-operating-envelope.mjs";
// Modular concept prototype. Mass basis: 1 kg at the gas cooler/condenser.
// All enthalpies in J/kg, pressures in Pa. Gas ejector concepts are explicitly theoretical, not component-validated.
import {adaptivePinch,PINCH_TOLERANCE_K} from "./co2-cycle-pinch.mjs";
import {ejectorPoint,closeEjectorLoop} from "./co2-cycle-ejector.mjs";
const K=273.15,B=1e5,PC=7377300,EPS=1e-8;
const specs=[
 {id:"direct",name:"Direktexpansion",receiver:false,parallel:false,suction:false},
 {id:"direct-iwt",name:"Direktexpansion + Sauggas-IWT",receiver:false,parallel:false,suction:true},
 {id:"receiver-bypass",name:"Mitteldrucksammler + Flashgas-Bypass",receiver:true,parallel:false,suction:false},
 {id:"receiver-bypass-iwt",name:"Sammler + Bypass + Sauggas-IWT",receiver:true,parallel:false,suction:true},
 {id:"receiver-parallel",name:"Sammler + Parallelverdichtung + Flashgas-IWT",receiver:true,parallel:true,suction:false},
 {id:"receiver-parallel-iwt",name:"Sammler + Parallelverdichtung + beide IWT",receiver:true,parallel:true,suction:true},
 {id:"staged",name:"Zweistufige Verdichtung + nutzbare Zwischenkühlung",receiver:false,parallel:false,suction:false,staged:true},
 {id:"ejector-low",name:"Gas-Ejektor · ND-Anhebung + Flashgas-IWT",receiver:true,parallel:false,suction:false,ejector:"low-lift"},
 {id:"ejector-parallel",name:"Gas-Ejektor + Parallelverdichtung + Flashgas-IWT",receiver:true,parallel:true,suction:false,ejector:"parallel"}
];
export const concepts=Object.freeze(specs.map(Object.freeze));
export const unavailable=Object.freeze([
 {id:"other-iwt",name:"Weitere IWT-Schaltungen",status:"not-implemented",reason:"Weitere Verschaltungen und Druckverluste noch nicht modelliert."}
]);
const finite=Number.isFinite;
const positive=v=>finite(v)&&v>0;
// Full model domain, sampled at <=4 K intervals; not a continuous global proof.
export function evaporationGrid(maximum,manual=null){
 if(manual!==null)return finite(manual)&&manual>=-40&&manual<=30?[manual]:[];
 if(!finite(maximum)||maximum< -40)return [];
 const top=Math.min(30,maximum),values=[top];
 for(let t=top-4;t> -40;t-=4)values.push(t);
 if(top> -40)values.push(-40);
 return values;
}
const mix=(a,b,ma,mb)=>(a*ma+b*mb)/(ma+mb);
export function receiverSplit({hgc,hL,hV,h1,hP,hE,alpha,suction}){
 // Receiver, two internal heat duties and low-pressure mixing solved simultaneously.
 if(![hgc,hL,hV,h1,hP,alpha].every(finite)||alpha<0||alpha>1||!(hV>hL))return null;
 let z;
 if(suction){
  if(!finite(hE))return null;
  const den=alpha*(hP-h1)+hE-hL;if(!positive(den))return null;
  z=(hgc-hL-h1+hE)/den;
 }else{
  const den=hV-hL+alpha*(hP-hV);if(!positive(den))return null;
  z=(hgc-hL)/den;
 }
 if(!(z>EPS&&z<1-EPS))return null;
 const liquid=1-z,parallel=alpha*z,bypass=(1-alpha)*z,main=liquid+bypass;
 if(!suction)hE=(main*h1-bypass*hV)/liquid;
 const hMix=mix(hE,hV,liquid,bypass);
 const qS=main*(h1-hMix),qF=parallel*(hP-hV);
 if(qS<-.01||qF<-.01||!finite(hE)||!finite(hMix))return null;
 if(suction&&qS<=1||!suction&&Math.abs(qS)>.01||alpha>0&&qF<=1)return null;
 const hReceiver=hgc-qF-qS;
 if(Math.abs(hReceiver-(liquid*hL+z*hV))>.01)return null;
 return {z,liquid,parallel,bypass,main,hE,hMix,qS:Math.max(0,qS),qF:Math.max(0,qF),hReceiver};
}
export function scaleConcept(x,q0,qc,w){
 if(![q0,qc,w].every(positive)||Math.abs(qc-q0-w)>Math.max(.02,qc*1e-8))return null;
 const per=w/x.etaMotor,unit=x.powerType==="q0"?q0:x.powerType==="pel"?per:qc;
 const dual=x.mode==="energy"&&x.demandMode==="absolute";
 if(dual&&(!positive(x.coldDemand)||!finite(x.heatDemand)||x.heatDemand<0))return null;
 const mass=dual?x.coldDemand*1000/q0:x.power>0?x.power*1000/unit:null;
 const totalPer=per+(mass===null?0:x.aux*1000/mass);
 const grossHeat=mass===null?null:mass*qc/1000,grossCold=mass===null?null:mass*q0/1000;
 if(dual&&grossHeat+1e-8<x.heatDemand)return null;
 const usefulHeat=mass===null?null:dual?x.heatDemand:grossHeat*(x.mode==="cold"?0:x.mode==="energy"?x.heatUse:1);
 const usefulCold=mass===null?null:dual?x.coldDemand:grossCold*(x.mode==="heat"?0:x.mode==="energy"?x.coldUse:1);
 const pTotal=mass===null?null:mass*per/1000+x.aux;
 const heat=qc/totalPer,cold=q0/totalPer,total=dual?(usefulHeat+usefulCold)/pTotal:(qc*x.heatUse+q0*x.coldUse)/totalPer;
 return {mass,heat,cold,total,score:x.mode==="cold"?cold:x.mode==="energy"?total:heat,
  qc:grossHeat,q0:grossCold,pel:mass===null?null:mass*per/1000,pTotal,usefulHeat,usefulCold,
  usefulHeatCOP:mass===null?null:usefulHeat/pTotal,usefulColdEER:mass===null?null:usefulCold/pTotal,
  rejectedHeat:mass===null?null:Math.max(0,grossHeat-usefulHeat),demandMode:dual?"absolute":"fractions"};
}
// Explicit engineering scenarios, not a statistical confidence interval,
// not a manufacturer curve. Same operating parameters in each scenario.
export const efficiencyScenarios=Object.freeze([
 Object.freeze({id:"conservative",name:"Konservativ",etaIs:.65,etaMotor:.92,etaVol:.70}),
 Object.freeze({id:"favorable",name:"Günstig",etaIs:.80,etaMotor:.96,etaVol:.85})
]);
// Prefer a simpler hardware concept only inside the disclosed numerical
// switching band, never hide the strictly highest calculated efficiency.
export function selectConcept(rows,previousId=null,tolerance=.002){
 const eligible=rows.filter(r=>Number.isFinite(r.score)&&r.score>0).sort((a,b)=>b.score-a.score);
 const best=eligible[0]||null;
 if(!best)return {best:null,selected:null};
 const complexity=r=>(r.components||[]).filter(c=>!/mix/i.test(c.id)).length+(r.ejector?1+(r.components?.some(c=>c.id==="hp-valve")?0:1):0);
 const near=eligible.filter(r=>(best.score-r.score)/best.score<=tolerance);
 const min=Math.min(...near.map(complexity));
 const simplest=near.filter(r=>complexity(r)===min);
 return {best,selected:simplest.find(r=>r.id===previousId)||simplest[0]};
}
export function createConceptEngine(model){
 const {props:P}=model;
 const cache=new Map();
 const cp=(o,k,v,l,w)=>{
  const key=[o,k,v,l,w].join("|");
  if(!cache.has(key)){if(cache.size>=45000)cache.clear();cache.set(key,P(o,k,v,l,w))}
  return cache.get(key);
 };
 const sat=(p,q)=>cp("H","P",p,"Q",q);
 const temp=(p,h)=>cp("T","P",p,"H",h);
 const state=(id,label,p,h,m)=>{
  const quality=cp("Q","P",p,"H",h);
  return {id,label,p,h,t:temp(p,h),s:cp("S","P",p,"H",h),rho:cp("D","P",p,"H",h),q:quality>=0&&quality<=1?quality:null,m,
   phase:quality>=0&&quality<=1?(quality===0?"gesättigte Flüssigkeit":quality===1?"gesättigter Dampf":"zweiphasig"):cp("T","P",p,"H",h)>=304.1282&&p>=PC?"überkritisch":p<PC&&h>sat(p,1)?"Dampf":p<PC&&h<sat(p,0)?"Flüssigkeit":"einphasig"};
 };
 // Lumped, adiabatic gas-line pressure losses. The heat exchangers themselves
 // remain isobaric. All pressure values in Pa, UI inputs in bar difference.
 const inletPressure=(x,p)=>p-(x.suctionDrop??0)*B;
 const outletPressure=(x,p)=>p+(x.dischargeDrop??0)*B;
 const withIwt=(x,active)=>active?{...x,suctionDrop:(x.suctionDrop??0)+(x.iwtSuctionDrop??0)}:x;
 const canCompress=(x,pl,ph)=>{const a=inletPressure(x,pl),b=outletPressure(x,ph);return a>0&&a<PC&&b>a&&b<=x.maxHigh*B+1&&b/a<=x.maxRatio&&withinPressureEnvelope(a/B,b/B)};
 function suctionH(x,p){
  const ps=inletPressure(x,p);
  if(!(ps>0&&ps<PC))throw Error("Saugdruck ausserhalb Stoffdatenbereich.");
  return cp("H","P",ps,"T",cp("T","P",ps,"Q",1)+x.superheat);
 }
 function compressor(x,circuitLow,circuitHigh,h){
  const pl=inletPressure(x,circuitLow),ph=outletPressure(x,circuitHigh);
  if(!(pl>0&&pl<PC&&ph<=x.maxHigh*B+1&&ph>pl)||!canCompress(x,circuitLow,circuitHigh)||ph/pl>x.maxRatio)return null;
  if(h<sat(circuitLow,1)-.01)return null;
  const ts=cp("T","P",pl,"Q",1),t=temp(pl,h);
  if(Math.abs(t-ts-x.superheat)>.002||h<=sat(pl,1))return null;
  const s=cp("S","P",pl,"H",h),hs=cp("H","P",ph,"S",s),out=h+(hs-h)/x.etaIs;
  if(!(out>h)||!withinOperatingEnvelope({low:pl/B,high:ph/B,superheat:x.superheat,discharge:temp(ph,out)-K,condensing:ph<PC?cp("T","P",ph,"Q",0)-K:null,maxDischarge:x.maxDischarge}))return null;
  // Isenthalpic line losses must not decrease entropy or condense the suction gas.
  if(pl<circuitLow&&s+1e-5<cp("S","P",circuitLow,"H",h))return null;
  if(ph>circuitHigh&&cp("S","P",circuitHigh,"H",out)+1e-5<cp("S","P",ph,"H",out))return null;
  return {h,out,pl,ph,circuitLow,circuitHigh};
 }
 function anchors(p,a,b){return p<PC?[sat(p,0),sat(p,1)].map(h=>(h-a)/(b-a)).filter(u=>u>0&&u<1):[]}
 function pinch(sample,breakpoints,n,required,keep){
  if(n>=128){
   const r=adaptivePinch(sample,{breakpoints,intervals:16,required,keep});
   return r.converged&&r.min>=required-1e-5&&r.lowerBound>=required-PINCH_TOLERANCE_K-1e-5?r:null;
  }
  let min=Infinity,at=0;
  for(const u of new Set([...Array.from({length:n+1},(_,i)=>i/n),...breakpoints])){
   const s=sample(u),d=s.warm-s.cold;if(!finite(d)||d<required-1e-5)return null;if(d<min){min=d;at=u}
  }
  return {min,at,converged:false};
 }
 function external(p,a,b,f,side,n,required,keep){
  if(!f)return {min:null,converged:null,points:[]};
  if(!(b>a))return null;
  return pinch(u=>{const ref=temp(p,a+u*(b-a)),fluid=f.t(u);return {warm:side==="high"?ref:fluid,cold:side==="high"?fluid:ref,ref:ref-K,fluid:fluid-K}},anchors(p,a,b),n,required,keep);
 }
 function internal(pH,hotOut,hotIn,pL,coldIn,coldOut,n,required,keep){
  if(!(hotIn>hotOut&&coldOut>coldIn))return null;
  return pinch(u=>{const warm=temp(pH,hotOut+u*(hotIn-hotOut)),cold=temp(pL,coldIn+u*(coldOut-coldIn));return {warm,cold,ref:warm-K,fluid:cold-K}},[...anchors(pH,hotOut,hotIn),...anchors(pL,coldIn,coldOut)],n,required,keep);
 }
 function bank(c,flow,scaled,x,name){
  const rho=cp("D","P",c.pl,"H",c.h),mass=scaled.mass===null?null:scaled.mass*flow*3600,suction=mass===null?null:mass/rho,required=suction===null?null:suction/x.etaVol;
  return {name,flow,mass,suction,required,pIn:c.pl,pOut:c.ph,circuitLow:c.circuitLow,circuitHigh:c.circuitHigh,discharge:temp(c.ph,c.out)-K};
 }
 function evaluateStaged(ctx,spec,v,n,keep){
  // Two serial compressors, equal refrigerant mass through both stages.
  // Heat sink fluid traverses intercooler then gas cooler in series.
  const {x,source,sink}=ctx,{te,high,mid,outlet}=v;
  if(!sink||![te,high,mid,outlet].every(finite)||te< -40||te>30)return null;
  const pl=cp("P","T",te+K,"Q",1),pm=mid*B,ph=high*B;
  if(!(pl<pm&&pm<ph&&pm<PC-1000&&mid<=x.maxMid&&ph<=x.maxHigh*B+1)||Math.abs(ph-PC)<20)return null;
  if(x.evapMode==="manual"&&Math.abs(te-x.evap)>1e-7||x.highMode==="manual"&&Math.abs(high-x.high)>1e-7)return null;
  if(outlet<x.sinkIn+x.pinchHigh-1e-7||ph<PC&&outlet+K>=cp("T","P",ph,"Q",0)-1e-5)return null;
  if(!canCompress(x,pl,pm)||!canCompress(x,pm,ph)||outletPressure(x,pm)>x.maxMid*B+1)return null;
  const h1=suctionH(x,pl),hM=suctionH(x,pm);
  const a=compressor(x,pl,pm,h1),b=compressor(x,pm,ph,hM);
  if(!a||!b||!(a.out>hM))return null;
  const h3=cp("H","P",ph,"T",outlet+K);
  if(h3>=sat(pl,1)||h3>=h1||b.out<=h3)return null;
  const qInter=a.out-hM,qGas=b.out-h3,q0=h1-h3,qc=qInter+qGas,w=a.out-h1+b.out-hM;
  const scaled=scaleConcept(x,q0,qc,w);if(!scaled)return null;
  const stages=[bank(a,1,scaled,x,"ND-Verdichter"),bank(b,1,scaled,x,"HD-Verdichter")];
  const f=qInter/qc;
  // One water mass flow and two segments of its actual enthalpy profile.
  const low=external(pl,h3,h1,source,"low",n,x.pinchEvap,keep);if(!low)return null;
  const midProfile=external(pm,hM,a.out,{t:u=>sink.t(f*u)},"high",n,x.pinchHigh,keep);if(!midProfile)return null;
  const highProfile=external(ph,h3,b.out,{t:u=>sink.t(f+(1-f)*u)},"high",n,x.pinchHigh,keep);if(!highProfile)return null;
  const row={id:spec.id,name:spec.name,parameters:{...v},te,high,mid,alpha:0,flash:0,q0Specific:q0,qcSpecific:qc,wSpecific:w,...scaled,
   discharge:Math.max(temp(a.ph,a.out),temp(b.ph,b.out))-K,status:"thermodynamic-screened",validation:"Theoretische zweistufige Verdichtung",externalProfilesChecked:!!source,low,highProfile,midProfile,
   intercooling:{specific:qInter,kw:scaled.mass===null?null:qInter*scaled.mass/1000,sinkBetween:sink.t(f)-K,pinch:midProfile.min}};
  if(!keep)return row;
  const nodes=[state("low-in","ND-Verdichter Eintritt",pl,h1,1),state("low-out","ND-Verdichter Austritt",pm,a.out,1),state("mid-in","HD-Verdichter Eintritt nach Zwischenkühler",pm,hM,1),state("high-out","HD-Verdichter Austritt",ph,b.out,1),state("gc-out","Gaskühler Austritt",ph,h3,1),state("evap-in","Verdampfer Eintritt",pl,h3,1)];
  const kinds=["compression","rejection","compression","rejection","expansion","evaporation"],labels=["ND-Verdichter","Zwischenkühler (Nutzwärme)","HD-Verdichter","Gaskühler / Kondensator","Expansionsventil","Verdampfer"];
  const edges=kinds.map((kind,i)=>({from:nodes[i].id,to:nodes[(i+1)%nodes.length].id,kind}));
  const components=edges.map((e,i)=>({id:"stage-component-"+i,label:labels[i],ports:[e.from,e.to]}));
  return {...row,nodes,edges,components,exchangers:[],stages,balances:{mass:0,energy:qc-q0-w,intercooling:qInter-(a.out-hM)}};
 }
 function evaluateEjector(ctx,spec,v,n,keep){
  const {x,source,sink}=ctx,{te,high,mid,outlet,alpha=1,evapSH=5}=v;
  if(![te,high,mid,outlet,evapSH].every(finite)||te< -40||te>30)return null;
  const pl=cp("P","T",te+K,"Q",1),pm=mid*B,ph=high*B;
  if(!(pl<pm&&pm<ph&&pm<PC-1000&&mid<=x.maxMid&&ph<=x.maxHigh*B+1)||Math.abs(ph-PC)<20)return null;
  if(x.evapMode==="manual"&&Math.abs(te-x.evap)>1e-7||x.highMode==="manual"&&Math.abs(high-x.high)>1e-7)return null;
  if(!sink&&Math.abs(outlet-x.outlet)>1e-7||sink&&outlet<x.sinkIn+x.pinchHigh-1e-7)return null;
  if(ph<PC&&outlet+K>=cp("T","P",ph,"Q",0)-1e-5)return null;
  const hgc=cp("H","P",ph,"T",outlet+K),hL=sat(pm,0),hV=sat(pm,1);
  const midX=withIwt(x,true),hP=suctionH(midX,pm);
  const sh=spec.parallel?x.superheat:evapSH;
  if(sh<0||sh>x.superheat)return null;
  const hE=spec.parallel?suctionH(x,pl):sh===0?sat(pl,1):cp("H","P",pl,"T",te+K+sh);
  const midComp=compressor(midX,pm,ph,hP);if(!midComp)return null;
  const mainComp=spec.parallel?compressor(x,pl,ph,hE):null;if(spec.parallel&&!mainComp)return null;
  const eta=x.etaEjector??.21;
  const loop=closeEjectorLoop({hgc,hL,hV,hP,hE,mode:spec.ejector,beta:alpha,point:hMotive=>ejectorPoint(cp,{pMotive:ph,hMotive,pSuction:pl,hSuction:hE,pReceiver:pm,etaRecovery:eta})});
  if(!loop)return null;
  const {V,R,L,main,motiveH,e,beta,receiverH,receiverMass,qIwt}=loop;
  const h2=main>EPS?mix(midComp.out,mainComp.out,V,main):midComp.out;
  const q0=L*(hE-hL),qc=h2-hgc,w=V*(midComp.out-hP)+(main>EPS?main*(mainComp.out-hE):0);
  const scaled=scaleConcept(x,q0,qc,w);if(!scaled||!finite(scaled.score))return null;
  const stages=[bank(midComp,V,scaled,x,spec.parallel?"Parallelverdichter":"MD-Verdichter"),...(main>EPS?[bank(mainComp,main,scaled,x,"ND-Verdichter")]:[])];
  const low=external(pl,hL,hE,source,"low",n,x.pinchEvap,keep);if(!low)return null;
  const highProfile=external(ph,hgc,h2,sink,"high",n,x.pinchHigh,keep);if(!highProfile)return null;
  const iwt=internal(ph,motiveH,hgc,pm,hV,hP,n,x.pinchInternal,keep);if(!iwt)return null;
  const row={id:spec.id,name:spec.name,parameters:{...v},te,high,mid,alpha:V,flash:loop.flash,q0Specific:q0,qcSpecific:qc,wSpecific:w,...scaled,
   discharge:Math.max(temp(midComp.ph,midComp.out),main>EPS?temp(mainComp.ph,mainComp.out):-Infinity)-K,status:"thermodynamic-screened",validation:"Theoretischer Gas-Ejektor",externalProfilesChecked:!!source&&!!sink,low,highProfile,
   ejector:{...e,etaRecovery:eta,beta,suctionFraction:R/L,motiveMass:scaled.mass===null?null:beta*scaled.mass*3600,suctionMass:scaled.mass===null?null:R*scaled.mass*3600,receiverVapour:V,receiverLiquid:L,conventionalFallback:"Hochdruckventil und Flashgas-Bypass separat auslegen"}};
  if(!keep)return row;
  const nodes=[],edges=[],components=[];
  const add=(id,label,p,h,m)=>{nodes.push(state(id,label,p,h,m));return id};
  const edge=(from,to,kind)=>edges.push({from,to,kind});
  const comp=(id,label,ports)=>components.push({id,label,ports});
  add("md-in","MD-Verdichter Eintritt",pm,hP,V);add("md-out","MD-Verdichter Austritt",ph,midComp.out,V);
  edge("md-in","md-out","compression");comp("md-compressor",spec.parallel?"Parallelverdichter":"Hauptverdichter ab MD",["md-in","md-out"]);
  if(main>EPS){
   add("nd-in","ND-Verdichter Eintritt",pl,hE,main);add("nd-out","ND-Verdichter Austritt",ph,mainComp.out,main);add("high-mix","HD-Mischzustand",ph,h2,1);
   edge("nd-in","nd-out","compression");edge("nd-out","high-mix","mixing");edge("md-out","high-mix","mixing");
   comp("nd-compressor","ND-Verdichter",["nd-in","nd-out"]);comp("hd-mix","Druckgas-Mischung",["nd-out","md-out","high-mix"]);
  }
  const highIn=main>EPS?"high-mix":"md-out";
  add("gc-out","Gaskühler Austritt",ph,hgc,1);edge(highIn,"gc-out","rejection");comp("gc","Gaskühler / Kondensator",[highIn,"gc-out"]);
  add("iwt-hot-out","Flashgas-IWT HD Austritt",ph,motiveH,1);edge("gc-out","iwt-hot-out","internal");
  add("ejector-motive","Ejektor Treibstrom",ph,motiveH,beta);edge("iwt-hot-out","ejector-motive","split");
  add("ejector-suction","Ejektor Ansaugstrom",pl,hE,R);add("ejector-out","Ejektor Austritt",pm,e.hOut,beta+R);
  edge("ejector-motive","ejector-out","ejector");edge("ejector-suction","ejector-out","ejector");
  comp("ejector","Gas-Ejektor",["ejector-motive","ejector-suction","ejector-out"]);
  add("receiver-in","Sammler Eintritt / Mischung",pm,receiverH,receiverMass);edge("ejector-out","receiver-in","mixing");
  if(1-beta>EPS){
   add("hp-valve-in","Hochdruckventil Eintritt",ph,motiveH,1-beta);add("hp-valve-out","Hochdruckventil Austritt",pm,motiveH,1-beta);
   edge("iwt-hot-out","hp-valve-in","split");edge("hp-valve-in","hp-valve-out","expansion");edge("hp-valve-out","receiver-in","mixing");comp("hp-valve","Hochdruckventil / Reststrom",["hp-valve-in","hp-valve-out"]);
  }
  add("receiver-vapor","Sammler Dampf",pm,hV,V);add("receiver-liquid","Sammler Flüssigkeit",pm,hL,L);
  edge("receiver-in","receiver-vapor","separation");edge("receiver-in","receiver-liquid","separation");comp("receiver","Mitteldrucksammler",["receiver-in","receiver-vapor","receiver-liquid"]);
  edge("receiver-vapor","md-in","internal");comp("iwt","Flashgas-IWT",["gc-out","iwt-hot-out","receiver-vapor","md-in"]);
  add("evap-in","Verdampfer Eintritt",pl,hL,L);add("evap-out","Verdampfer Austritt",pl,hE,L);
  edge("receiver-liquid","evap-in","expansion");edge("evap-in","evap-out","evaporation");comp("valve","Flüssigkeits-Expansionsventil",["receiver-liquid","evap-in"]);comp("evap","Verdampfer",["evap-in","evap-out"]);
  edge("evap-out","ejector-suction","split");if(main>EPS)edge("evap-out","nd-in","split");
  return {...row,nodes,edges,components,exchangers:[{id:"flash",duty:qIwt,profile:iwt}],stages,
   balances:{mass:main+V-1,receiver:loop.receiverMassResidual,receiverEnergy:loop.receiverEnergyResidual,evaporator:loop.evaporatorResidual,energy:qc-q0-w,ejector:beta*e.energyResidual,internal:hgc-motiveH-qIwt}};
 }
 function evaluateRaw(ctx,spec,v,n=8,keep=false){
  if(spec.ejector)return evaluateEjector(ctx,spec,v,n,keep);
  if(spec.staged)return evaluateStaged(ctx,spec,v,n,keep);
  const {x,source,sink}=ctx,{te,high,mid,outlet,alpha=0,evapSH=0,order="flash-first"}=v;
  const pl=cp("P","T",te+K,"Q",1),ph=high*B,pm=mid*B;
  const mainX=withIwt(x,spec.suction),parallelX=withIwt(x,spec.parallel);
  if(te< -40||te>30||ph<=pl||ph>x.maxHigh*B+1||Math.abs(ph-PC)<20||!canCompress(mainX,pl,ph))return null;
  if(x.evapMode==="manual"&&Math.abs(te-x.evap)>1e-7||x.highMode==="manual"&&Math.abs(high-x.high)>1e-7)return null;
  if(!sink&&Math.abs(outlet-x.outlet)>1e-7||sink&&outlet<x.sinkIn+x.pinchHigh-1e-7)return null;
  if(ph<PC&&outlet+K>=cp("T","P",ph,"Q",0)-1e-5)return null;
  const hgc=cp("H","P",ph,"T",outlet+K),h1=suctionH(mainX,pl),hg=sat(pl,1);
  const mainComp=compressor(mainX,pl,ph,h1);if(!mainComp)return null;
  let hE=evapSH===0?hg:cp("H","P",pl,"T",te+K+evapSH),hL=hgc,hV=null,hP=null,split,parComp=null;
  if(spec.receiver){
   // 80 bar(a) design assumption; receiver must remain subcritical and two-phase.
   if(!(pm>pl&&pm<ph&&pm<PC-1000&&mid<=x.maxMid)||spec.parallel&&!(alpha>0&&alpha<=1)||!spec.parallel&&alpha!==0)return null;
   hL=sat(pm,0);hV=sat(pm,1);
   hP=spec.parallel?suctionH(parallelX,pm):hV;
   split=receiverSplit({hgc,hL,hV,h1,hP,hE,alpha,suction:spec.suction});if(!split)return null;
   hE=split.hE;
   if(spec.parallel){parComp=compressor(parallelX,pm,ph,hP);if(!parComp)return null}
  }else{
   if(!spec.suction)hE=h1;
   const qS=h1-hE;if(qS<0||spec.suction&&qS<=1)return null;
   hL=hgc-qS;
   split={z:0,liquid:1,parallel:0,bypass:0,main:1,hE,hMix:hE,qS,qF:0,hReceiver:hL};
  }
  if(hE<hg-.01||hL>=hg||hE<=hL||split.hMix>h1+.01)return null;
  const {main,parallel,liquid,bypass,qS,qF,hReceiver}=split;
  const h2=parallel>0?mix(mainComp.out,parComp.out,main,parallel):mainComp.out;
  const q0=liquid*(hE-hL),qc=h2-hgc,w=main*(mainComp.out-h1)+(parallel>0?parallel*(parComp.out-hP):0);
  const scaled=scaleConcept(x,q0,qc,w);if(!scaled||!finite(scaled.score))return null;
  const stages=[bank(mainComp,main,scaled,x,"Hauptverdichter"),...(parallel>EPS?[bank(parComp,parallel,scaled,x,"Parallelverdichter")]:[])];
  const low=external(pl,hL,hE,source,"low",n,x.pinchEvap,keep);if(!low)return null;
  const highProfile=external(ph,hgc,h2,sink,"high",n,x.pinchHigh,keep);if(!highProfile)return null;
  const qOrder=order==="suction-first"?["suction","flash"]:["flash","suction"];
  let hot=hgc;const exchangers=[];
  for(const id of qOrder){
   const duty=id==="flash"?qF:qS;if(duty<=1)continue;
   const p=id==="flash"?pm:pl, a=id==="flash"?hV:split.hMix,b=id==="flash"?hP:h1;
   const r=internal(ph,hot-duty,hot,p,a,b,n,x.pinchInternal,keep);if(!r)return null;
   exchangers.push({id,duty,hotIn:hot,hotOut:hot-duty,coldIn:a,coldOut:b,p,profile:r});hot-=duty;
  }
  if(Math.abs(hot-hReceiver)>.02)return null;
  const row={id:spec.id,name:spec.name,parameters:{...v},te,high,mid:spec.receiver?mid:null,alpha:spec.parallel?alpha:0,flash:split.z,q0Specific:q0,qcSpecific:qc,wSpecific:w,...scaled,
   discharge:Math.max(temp(mainComp.ph,mainComp.out),parallel?temp(parComp.ph,parComp.out):-Infinity)-K,status:"thermodynamic-screened",validation:"Theoretische Kreisprozessberechnung",externalProfilesChecked:!!source&&!!sink,low,highProfile};
  if(!keep)return row;
  const nodes=[],edges=[],components=[];
  const add=(id,label,p,h,m)=>{nodes.push(state(id,label,p,h,m));return id};
  const edge=(from,to,kind)=>edges.push({from,to,kind});
  const comp=(id,label,ports)=>components.push({id,label,ports});
  add("main-in","Hauptverdichter Eintritt",pl,h1,main);add("main-out","Hauptverdichter Austritt",ph,mainComp.out,main);
  edge("main-in","main-out","compression");comp("main","Hauptverdichter",["main-in","main-out"]);
  if(parallel){
   add("parallel-in","Parallelverdichter Eintritt",pm,hP,parallel);add("parallel-out","Parallelverdichter Austritt",ph,parComp.out,parallel);
   add("high-mix","Hochdruck-Mischzustand",ph,h2,1);
   edge("parallel-in","parallel-out","compression");edge("parallel-out","high-mix","mixing");edge("main-out","high-mix","mixing");comp("parallel","Parallelverdichter",["parallel-in","parallel-out"]);comp("high-mixing","Druckgas-Mischung",["main-out","parallel-out","high-mix"]);
  }
  add("gc-out","Gaskühler/Kondensator Austritt",ph,hgc,1);edge(parallel?"high-mix":"main-out","gc-out","rejection");comp("gc","Gaskühler / Kondensator",[parallel?"high-mix":"main-out","gc-out"]);
  let prev="gc-out";
  for(const ex of exchangers){
   const hotId=ex.id+"-hot-out";ex.hotInId=prev;add(hotId,ex.id==="flash"?"Flashgas-IWT Hochdruck Austritt":"Sauggas-IWT Hochdruck Austritt",ph,ex.hotOut,1);
   edge(prev,hotId,"internal");prev=hotId;
  }
  if(spec.receiver){
   add("receiver-in","Sammler Eintritt",pm,hReceiver,1);add("receiver-liquid","Sammler Flüssigkeit",pm,hL,liquid);add("receiver-vapor","Sammler Dampf",pm,hV,split.z);
   edge(prev,"receiver-in","expansion");edge("receiver-in","receiver-liquid","separation");edge("receiver-in","receiver-vapor","separation");comp("hp-valve","Hochdruckventil",[prev,"receiver-in"]);comp("receiver","Mitteldrucksammler",["receiver-in","receiver-liquid","receiver-vapor"]);prev="receiver-liquid";
   if(parallel){add("flash-cold-in","Flashgas-IWT Eintritt",pm,hV,parallel);edge("receiver-vapor","flash-cold-in","split");edge("flash-cold-in","parallel-in","internal")}
  }
  add("evap-in","Verdampfer Eintritt",pl,hL,liquid);add("evap-out","Verdampfer Austritt",pl,hE,liquid);
  edge(prev,"evap-in","expansion");edge("evap-in","evap-out","evaporation");comp("valve","Flüssigkeits-Expansionsventil",[prev,"evap-in"]);comp("evap","Verdampfer",["evap-in","evap-out"]);
  let lowPrev="evap-out";
  if(bypass>EPS){
   add("bypass-in","Bypass Eintritt",pm,hV,bypass);add("bypass-out","Bypass Austritt",pl,hV,bypass);add("low-mix","Sauggas-Mischzustand",pl,split.hMix,main);
   edge("receiver-vapor","bypass-in","split");edge("bypass-in","bypass-out","expansion");edge("bypass-out","low-mix","mixing");edge("evap-out","low-mix","mixing");comp("bypass","Flashgas-Bypass",["bypass-in","bypass-out"]);comp("low-mixing","Sauggas-Mischung",["evap-out","bypass-out","low-mix"]);lowPrev="low-mix";
  }
  edge(lowPrev,"main-in",qS>1?"internal":"connection");
  for(const ex of exchangers)comp(ex.id+"-iwt",ex.id==="flash"?"Flashgas-IWT":"Sauggas-IWT",[ex.hotInId,ex.id+"-hot-out",ex.id==="flash"?"flash-cold-in":lowPrev,ex.id==="flash"?"parallel-in":"main-in"]);
  return {...row,nodes,edges,components,exchangers,stages,balances:{mass:main+parallel-1,receiver:spec.receiver?liquid+split.z-1:0,energy:qc-q0-w,internal:hgc-hot-qF-qS}};
 }
 function evaluate(ctx,spec,v,n=8,keep=false){
  const result=evaluateRaw(ctx,spec,v,n,keep);
  if(!result||!keep)return result;
  // The underlying heat-transfer, valve and mixing states are circuit-level.
  // Insert true compressor inlet/outlet states and explicit isenthalpic lines.
  const {nodes,edges,components,stages}=result;
  const compressionEdges=edges.filter(e=>e.kind==="compression");
  if(compressionEdges.length!==stages.length)throw Error("Verdichter-Zustandspunkte inkonsistent.");
  const map=new Map(nodes.map(s=>[s.id,s]));
  for(let i=0;i<stages.length;i++){
   const c=stages[i],e=compressionEdges[i],a=map.get(e.from),b=map.get(e.to);
   const oldFrom=e.from,oldTo=e.to;
   if(Math.abs(a.p-c.circuitLow)>1||Math.abs(b.p-c.circuitHigh)>1)throw Error("Verdichterdruck inkonsistent.");
   if(c.pIn<a.p-1e-5){
    const id=a.id+"-compressor";a.label+=" (vor Saugleitung)";
    nodes.push(state(id,c.name+" Saugstutzen",c.pIn,a.h,a.m));e.from=id;
    edges.push({from:oldFrom,to:id,kind:"pressure-loss"});
    components.push({id:"suction-loss-"+i,label:"Saugleitung / äquivalenter IWT-Druckverlust",ports:[oldFrom,id]});
   }
   if(c.pOut>b.p+1e-5){
    const id=b.id+"-compressor";b.label+=" (nach Druckleitung)";
    nodes.push(state(id,c.name+" Druckstutzen",c.pOut,b.h,b.m));e.to=id;
    edges.push({from:id,to:oldTo,kind:"pressure-loss"});
    components.push({id:"discharge-loss-"+i,label:"Druckleitung",ports:[id,oldTo]});
   }
   const comp=components.find(c=>c.ports.length===2&&c.ports[0]===oldFrom&&c.ports[1]===oldTo);
   if(comp)comp.ports=[e.from,e.to];
  }
  return {...result,pressureLosses:{suction:ctx.x.suctionDrop??0,discharge:ctx.x.dischargeDrop??0,iwtSuction:ctx.x.iwtSuctionDrop??0}};
 }
 function directBaseline(r,x){
  if(!r)return null;
  const sc=scaleConcept(x,r.q0,r.qc,r.w);
  if(!sc)return null;
  const labels=["Verdichter Eintritt","Verdichter Austritt","Gaskühler Austritt","Verdampfer Eintritt"];
  const nodes=r.states.map((s,i)=>({...s,id:"d"+i,label:labels[i],m:1,phase:s.q===null?"einphasig":s.q===0?"gesättigte Flüssigkeit":s.q===1?"gesättigter Dampf":"zweiphasig"}));
  const edges=["compression","rejection","expansion","evaporation"].map((kind,i)=>({from:"d"+i,to:"d"+((i+1)%4),kind}));
  const components=["Hauptverdichter","Gaskühler / Kondensator","Expansionsventil","Verdampfer"].map((label,i)=>({id:"c"+i,label,ports:[edges[i].from,edges[i].to]}));
  return {id:"direct",name:"Direktexpansion",parameters:{te:r.te,high:r.p/B,mid:0,outlet:r.states[2].t-K,alpha:0,evapSH:0,order:"flash-first"},te:r.te,high:r.p/B,mid:null,alpha:0,flash:0,q0Specific:r.q0,qcSpecific:r.qc,wSpecific:r.w,...sc,discharge:r.states[1].t-K,status:"thermodynamic-screened",validation:"Theoretische Kreisprozessberechnung",externalProfilesChecked:r.low.min!==null&&r.high.min!==null,nodes,edges,components,exchangers:[],low:r.low,highProfile:r.high,stages:[{name:"Hauptverdichter",flow:1,mass:r.flows.mass,suction:r.flows.suction,required:r.flows.displacement,pIn:r.states[0].p,pOut:r.states[1].p,discharge:r.states[1].t-K}],balances:{mass:0,receiver:0,energy:r.qc-r.q0-r.w,internal:0}};
 }
 function optimize(input,{mode="auto",fixedId=null,previousId=null,baseline=null,onProgress=null}={}){
  const x={...input,maxMid:input.maxMid??80,pinchInternal:input.pinchInternal??3,etaEjector:input.etaEjector??.21,suctionDrop:input.suctionDrop??0,dischargeDrop:input.dischargeDrop??0,iwtSuctionDrop:input.iwtSuctionDrop??0};
  if(!positive(x.maxMid)||x.maxMid>80)throw Error("Mitteldruck-Obergrenze ungültig: grösser als 0 und maximal 80 bar(a).");
  if(!positive(x.pinchInternal))throw Error("Minimaler IWT-Pinch ungültig: einen positiven Wert in K eingeben.");
  if(!positive(x.etaEjector)||x.etaEjector>.4)throw Error("Ejektor-Arbeitsrückgewinnung ungültig: grösser als 0 und maximal 40 %.");
  if(![x.suctionDrop,x.dischargeDrop,x.iwtSuctionDrop].every(d=>finite(d)&&d>=0&&d<=5))throw Error("Druckverluste müssen zwischen 0 und 5 bar liegen.");
  const ctx=model.prepare(x);Object.assign(ctx.x,{maxMid:x.maxMid,pinchInternal:x.pinchInternal,suctionDrop:x.suctionDrop,dischargeDrop:x.dischargeDrop,iwtSuctionDrop:x.iwtSuctionDrop});
  const dual=ctx.x.mode==="energy"&&ctx.x.demandMode==="absolute";
  if(dual&&(!positive(ctx.x.coldDemand)||!finite(ctx.x.heatDemand)||ctx.x.heatDemand<0))throw Error("Nutzkälteleistung muss positiv, Nutzwärme nicht negativ sein.");
  if(dual&&(!ctx.source||!ctx.sink))throw Error("Für absolute Nutzlasten beide Medien-Temperaturpaare angeben.");
  const a=ctx.x,rows=[];
  const enabled=concepts.filter(s=>!s.ejector||x.enableEjector!==false);
  const chosenSpecs=mode==="fixed"?enabled.filter(s=>s.id===fixedId):enabled;
  if(!chosenSpecs.length)throw Error("Kein unterstütztes festes Konzept gewählt.");
  // Separate searches per topology, no thresholds decide which is preferred.
  const maxTe=a.evapMode==="manual"?a.evap:Math.min(30,a.sourceOut-a.pinchEvap);
  const evaps=a.evapMode==="manual"?evaporationGrid(maxTe,a.evap):[...evaporationGrid(maxTe),baseline?.te].filter(v=>finite(v)&&v>=-40&&v<=maxTe);
  const highs=a.highMode==="manual"?[a.high]:[...Array.from({length:Math.max(0,Math.floor((a.maxHigh-50)/10)+1)},(_,i)=>50+i*10),42,46,a.maxHigh,a.maxHigh-a.dischargeDrop,73.75,74,baseline?.p/B].filter(v=>finite(v)&&v>0&&v<=a.maxHigh);
  const outlets=ctx.sink?[a.sinkIn+a.pinchHigh,a.sinkIn+a.pinchHigh+4,a.sinkIn+a.pinchHigh+10,baseline?.states[2].t-K].filter(finite):[a.outlet];
  function progress(){
   if(typeof onProgress!=="function"||mode!=="auto")return;
   const valid=rows.filter(r=>r.status==="thermodynamic-screened");
   onProgress({completed:rows.length,total:chosenSpecs.length,selected:selectConcept(valid,previousId,.002).selected??null});
  }
  for(const spec of chosenSpecs){
   if(spec.id==="direct"&&!dual&&a.suctionDrop===0&&a.dischargeDrop===0){
    let r=baseline;if(!r)try{r=model.solve(input)}catch{}
    const d=directBaseline(r,a);if(d){rows.push(d);progress();continue}
   }
   const best=[],seen=new Set();let tried=0;
   const at=(v,n)=>{
    const key=[v.te,v.high,v.mid,v.outlet,v.alpha,v.evapSH,v.order,n].map(String).join("|");if(seen.has(key))return;seen.add(key);tried++;
    try{const r=evaluate(ctx,spec,v,n,false);if(r){best.push(r);best.sort((a,b)=>b.score-a.score);if(best.length>18)best.pop()}}catch{}
   };
   for(const te of new Set(evaps))for(const high of new Set(highs)){
    let pl;try{pl=cp("P","T",te+K,"Q",1)/B}catch{continue}
    if(!spec.staged&&(!spec.ejector||spec.parallel)&&!canCompress(withIwt(a,spec.suction),pl*B,high*B))continue;
    // Prune only pressure-infeasible candidates, including both stages of serial compression.
    const top=Math.min(a.maxMid,73.7,high-1),mids=spec.ejector==="low-lift"?[1,2,3,4,6,8].map(d=>pl+d).filter(p=>p<top):spec.ejector?[2,4,6,10,15].map(d=>pl+d).filter(p=>p<top):spec.staged?[.15,.25,.35,.45,.55,.65,.75,.85].map(f=>pl+(top-pl)*f):spec.receiver?[.25,.5,.75].map(f=>pl+(top-pl)*f):[0];
    for(const mid of mids.filter(m=>!spec.staged||(canCompress(a,pl*B,m*B)&&canCompress(a,m*B,high*B))))for(const outlet of new Set(spec.staged&&ctx.sink?[...outlets,a.sinkIn+a.pinchHigh+15,a.sinkIn+a.pinchHigh+25]:outlets))for(const alpha of spec.ejector?(spec.parallel?[.5,1]:[1]):spec.parallel?[.5,1]:[0])for(const evapSH of spec.ejector?(spec.parallel?[a.superheat]:[0,a.superheat/2,a.superheat]):spec.suction?[0,a.superheat/2]:[0])for(const order of spec.parallel&&spec.suction?["flash-first","suction-first"]:["flash-first"])at({te,high,mid,outlet,alpha,evapSH,order},8);
   }
   for(const r of best.slice(0,4)){
    const v=r.parameters;
    for(const key of ["te","high","mid","outlet","alpha","evapSH"]){
     if(key==="te"&&a.evapMode==="manual"||key==="high"&&a.highMode==="manual"||key==="mid"&&!spec.receiver&&!spec.staged||key==="outlet"&&!ctx.sink||key==="alpha"&&!spec.parallel||key==="evapSH"&&!spec.suction&&spec.ejector!=="low-lift")continue;
     const step={te:1,high:2,mid:2,outlet:1,alpha:.25,evapSH:2}[key];
     for(const sign of [-1,1]){const w={...v,[key]:v[key]+sign*step};if(w.evapSH<0||w.evapSH>a.superheat||!spec.ejector&&w.evapSH>=a.superheat||w.alpha<0||w.alpha>1)continue;at(w,16)}
    }
   }
   let final=null;const used=new Set();
   for(const r of best){
    const k=JSON.stringify(r.parameters);if(used.has(k))continue;used.add(k);
    try{const f=evaluate(ctx,spec,r.parameters,128,true);if(f&&(!final||f.score>final.score))final=f}catch{}
    if(final&&used.size>=4)break;
   }
   // Multi-scale local pattern search around an already fully verified point.
   // Include coupled moves: a change to one pressure alone can violate pinch
   // or a receiver balance, although a joint change improves the cycle.
   // Each accepted incumbent must pass the original adaptive verification.
   if(final){
    const active=["te","high","mid","outlet","alpha","evapSH"].filter(k=>
      k==="te"?a.evapMode!=="manual":k==="high"?a.highMode!=="manual":
      k==="mid"?!!(spec.receiver||spec.staged):k==="outlet"?!!ctx.sink:
      k==="alpha"?!!spec.parallel:!!(spec.suction||spec.ejector==="low-lift"));
    const step={te:2,high:4,mid:3,outlet:2,alpha:.2,evapSH:2};
    const bound=(k,v)=>k==="te"?Math.max(-40,Math.min(maxTe,v)):
      k==="high"?Math.min(a.maxHigh,v):k==="mid"?Math.min(a.maxMid,73.7,v):
      k==="outlet"?Math.max(a.sinkIn+a.pinchHigh,v):
      k==="alpha"?Math.max(.001,Math.min(1,v)):
      k==="evapSH"?Math.max(0,Math.min(spec.ejector?a.superheat:a.superheat-.001,v)):v;
    const localSeen=new Set();
    for(const scale of [1,.5,.25,.125]){
     for(let pass=0;pass<3;pass++){
      const v=final.parameters,proposals=[];
      const propose=moves=>{
       const w={...v};
       for(const [k,sign] of moves)w[k]=bound(k,w[k]+sign*step[k]*scale);
       const key=JSON.stringify(w);
       if(key===JSON.stringify(v)||localSeen.has(key))return;
       localSeen.add(key);tried++;
       try{const c=evaluate(ctx,spec,w,16,false);if(c&&c.score>final.score+1e-9)proposals.push(c)}catch{}
      };
      for(const k of active)for(const sign of [-1,1])propose([[k,sign]]);
      for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++)
       for(const si of [-1,1])for(const sj of [-1,1])propose([[active[i],si],[active[j],sj]]);
      proposals.sort((u,v)=>v.score-u.score);
      let improved=false;
      for(const c of proposals.slice(0,6)){
       try{const verified=evaluate(ctx,spec,c.parameters,128,true);
        if(verified&&verified.score>final.score+1e-9){final=verified;improved=true}
       }catch{}
      }
      if(!improved)break;
     }
    }
   }
   rows.push(final?{...final,attempts:tried}:{id:spec.id,name:spec.name,status:"not-found",reason:"Kein konvergierter Betriebspunkt im untersuchten Raster.",attempts:tried});
   progress();
  }
  const valid=rows.filter(r=>r.status==="thermodynamic-screened").sort((a,b)=>b.score-a.score);
  const fallback=valid.find(r=>!r.ejector)||null;
  const {best,selected}=selectConcept(valid,previousId,.002);
  // Re-evaluate each retained concept at its already calculated pressure,
  // outlet and split. No re-optimisation or claim of robust global ranking.
  const sensitivity=efficiencyScenarios.map(scenario=>{
   const {id,name,etaIs,etaMotor,etaVol}=scenario;
   const c=model.prepare({...a,etaIs,etaMotor,etaVol});
   Object.assign(c.x,{maxMid:a.maxMid,pinchInternal:a.pinchInternal,etaEjector:a.etaEjector,suctionDrop:a.suctionDrop,dischargeDrop:a.dischargeDrop,iwtSuctionDrop:a.iwtSuctionDrop});
   const results=valid.map(row=>{
    const spec=concepts.find(q=>q.id===row.id);
    let v=null;try{v=evaluate(c,spec,row.parameters,128,false)}catch{}
    return {id:row.id,name:row.name,score:v?.score??null,pTotal:v?.pTotal??null,discharge:v?.discharge??null,status:v?"thermodynamic-screened":"not-found"};
   });
   return {id,name,etaIs,etaMotor,etaVol,results};
  });
  return {best,selected,fallback,sensitivity,efficiencies:{etaIs:a.etaIs,etaMotor:a.etaMotor,etaVol:a.etaVol},rows:[...valid,...rows.filter(r=>r.status!=="thermodynamic-screened"),...unavailable],globalProof:false,componentValidated:false,switchTolerance:.002,mode,missing:["Experimentelle Validierung der Anlagenleistung","Nachweis des globalen Optimums"],basis:dual?"fixed-useful-demands":a.powerType,absolute:dual||a.power>0,demandMode:dual?"absolute":"fractions"};
 }
 return {evaluate,optimize};
}
