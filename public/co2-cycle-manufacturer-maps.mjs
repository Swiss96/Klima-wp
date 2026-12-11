// Normalised manufacturer-map schema v1. NOT the native BITZER CSV format.
import {catalogue} from "./co2-cycle-compressors.mjs";
import {checkBitzer} from "./co2-cycle-bitzer.mjs";
const AXES=["evapC","highBarA","outletC"];
const UNITS={mass:"kg/h",power:"kW",discharge:"degC",current:"A",cooling:"kW"};
const finite=Number.isFinite, validText=v=>typeof v==="string"&&v.trim().length>0&&v.length<=400;
const positive=v=>finite(v)&&v>0;
const fail=msg=>{throw Error("Kennfeldimport: "+msg)};
const tol=1e-7;
function exact(a,b){return finite(a)&&finite(b)&&Math.abs(a-b)<=tol;}
export function parseManufacturerMaps(data){
 if(typeof data==="string"){try{data=JSON.parse(data)}catch{fail("Ungültiges JSON.")}}
 if(!data||data.schema!=="klima-wp.bitzer-map.v1"||!Array.isArray(data.maps)||data.maps.length>100)fail("Schema v1 erforderlich (max. 100 Kennfelder).");
 const ids=new Set();
 return data.maps.map(m=>{
  if(!m||!validText(m.id)||ids.has(m.id)||!Object.hasOwn(catalogue,m.model)||m.refrigerant!=="R744"||!validText(m.source)||!validText(m.softwareVersion)||!validText(m.motor)||!validText(m.connection)||!validText(m.documentId))fail("Modell, Herkunft, Revision, Motor, Anschluss oder Kennfeld-ID fehlt.");
  ids.add(m.id);
  if(m.frequencyHz!==50||m.superheatK!==10||!positive(m.voltageV)||!positive(m.maxCurrentA)||m.capacityControl!=="full"||!["subcritical","transcritical"].includes(m.regime))fail("Nur dokumentierte Vollastdaten 50 Hz / 10 K mit Spannung und Motorstromgrenze.");
  const d=m.domain;if(!d||AXES.some(k=>!Array.isArray(d[k])||d[k].length!==2||!d[k].every(finite)||d[k][0]>d[k][1]))fail("Expliziter Gültigkeitsbereich für alle drei Koordinaten erforderlich.");
  if(d.evapC[0]<-40||d.evapC[1]>30||d.highBarA[0]<=0||d.highBarA[1]>160||d.outletC[0]<-60||d.outletC[1]>130)fail("Einheiten oder Gültigkeitsgrenzen unplausibel.");
  if(m.regime==="transcritical"?d.highBarA[0]<=73.773:d.highBarA[1]>=73.773)fail("Subkritische und transkritische Kennfelder getrennt halten.");
  if(!m.outputs||Object.keys(m.outputs).some(k=>!Object.hasOwn(UNITS,k)))fail("Unbekannte Ausgabe.");
  for(const k of ["mass","power","discharge","current"]){if(!Object.hasOwn(m.outputs,k))fail("Massenstrom, elektrische Leistung, Druckgastemperatur und Strom sind Pflicht.");}
  const outputs={};
  for(const [k,o] of Object.entries(m.outputs)){
   if(!o||o.unit!==UNITS[k]||!Array.isArray(o.terms)||!o.terms.length||o.terms.length>100)fail("Einheit oder Polynom von "+k+" ungültig.");
   const seen=new Set();
   outputs[k]={unit:o.unit,terms:o.terms.map(term=>{
    if(!term||!finite(term.c)||!Array.isArray(term.p)||term.p.length!==3||term.p.some(n=>!Number.isInteger(n)||n<0||n>6)||term.p.reduce((a,b)=>a+b,0)>6||seen.has(term.p.join(",")))fail("Ungültiger oder doppelter Polynomterm.");
    seen.add(term.p.join(","));
    return {c:term.c,p:[...term.p]};
   })};
  }
  return {id:m.id,model:m.model,source:m.source,softwareVersion:m.softwareVersion,documentId:m.documentId,motor:m.motor,connection:m.connection,frequencyHz:m.frequencyHz,superheatK:m.superheatK,voltageV:m.voltageV,maxCurrentA:m.maxCurrentA,capacityControl:m.capacityControl,regime:m.regime,domain:Object.fromEntries(AXES.map(k=>[k,[...d[k]]])),outputs};
 });
}
export function evaluateManufacturerMap(m,point){
 if(!m||!point||point.regime!==m.regime||!exact(point.frequencyHz,m.frequencyHz)||!exact(point.superheatK,m.superheatK)||!exact(point.voltageV,m.voltageV)||point.connection!==m.connection)return null;
 const v=AXES.map(k=>point[k]);
 if(v.some((a,i)=>!finite(a)||a<m.domain[AXES[i]][0]-tol||a>m.domain[AXES[i]][1]+tol))return null;
 const result={};
 for(const [k,o] of Object.entries(m.outputs))result[k]=o.terms.reduce((sum,t)=>sum+t.c*v.reduce((prod,x,i)=>prod*x**t.p[i],1),0);
 if(!positive(result.mass)||!positive(result.power)||!positive(result.current)||!finite(result.discharge)||result.discharge<-40||result.current>m.maxCurrentA||("cooling" in result&&!positive(result.cooling)))return null;
 return result;
}
// Reconstruct heat delivered to the refrigerant from manufacturer discharge temperature,
// not by adding all electrical losses to Qc. Compare only; not used for optimisation.
export function compareManufacturerMaps(maps,r,props,supply){
 if(!r||!Array.isArray(maps)||!supply)return [];
 const [s1,,s3]=r.states;
 const p={evapC:r.te,highBarA:r.p/1e5,outletC:s3.t-273.15,regime:r.regime==="subkritisch"?"subcritical":"transcritical",frequencyHz:50,superheatK:r.input.superheat,voltageV:supply.voltageV,connection:supply.connection};
 return maps.flatMap(m=>{
  if(!r.bitzer.models.includes(m.model))return [];
  const y=evaluateManufacturerMap(m,p);if(!y)return [];
  try{
   const screen=checkBitzer({selection:r.input.bitzerProfile,lowBar:s1.p/1e5,highBar:p.highBarA,superheat:p.superheatK,discharge:y.discharge,condensing:p.regime==="subcritical"?props("T","P",r.p,"Q",0)-273.15:null,maxDischarge:r.input.maxDischarge});
   if(!screen.ok||!screen.models.includes(m.model))return [];
   const h2=props("H","P",r.p,"T",y.discharge+273.15),mass=y.mass/3600;
   const w=mass*(h2-s1.h)/1000,q0=mass*(s1.h-s3.h)/1000,qc=mass*(h2-s3.h)/1000;
   if(![w,q0,qc].every(positive)||w>y.power+1e-6||h2<r.h2s-1||Math.abs(qc-q0-w)>1e-6)return [];
   // An optional cooling value is a consistency check; 5% is a provisional project tolerance.
   if(y.cooling!==undefined&&Math.abs(q0-y.cooling)>Math.max(q0,y.cooling)*.05)return [];
   const swept=catalogue[m.model].volume,etaVol=y.mass/(s1.rho*swept);
   if(!positive(etaVol)||etaVol>1.05)return [];
   const unitTarget=r.input.powerType==="q0"?q0:r.input.powerType==="pel"?y.power:qc;
   const count=r.input.power>0?Math.ceil(r.input.power/unitTarget-1e-10):null;
   return [{id:m.id,model:m.model,source:m.source,softwareVersion:m.softwareVersion,documentId:m.documentId,motor:m.motor,connection:m.connection,voltageV:m.voltageV,frequencyHz:50,mass:y.mass,pel:y.power,current:y.current,maxCurrent:m.maxCurrentA,discharge:y.discharge,q0,qc,w,etaVol,heatCOP:qc/y.power,eer:q0/y.power,count,installed:count===null?null:count*unitTarget,status:"local-import-unverified-full-load-comparison",note:"Keine Prüfung der neuen Temperaturprofile oder Teillast; nicht zur Kreisprozessoptimierung verwendet."}];
  }catch{return []}
 });
}
