// BITZER KP-130-11 DE p.11, catalogue revision kept consistent with p.8.
 // Nominal swept volume, NOT actual suction flow or a performance map.
export const catalogueSource="https://www.bitzer.de/shared_media/documentation/kp-130-11-de.pdf#page=11";
export const catalogue=Object.freeze(Object.fromEntries([
 ["2MTE-5K",3.3,6.56,11.35,3.85,4.02],
 ["2KTE-7K",4.8,9.54,16.50,5.60,5.85],
 ["4MTE-10K",6.6,12.79,22.50,7.81,7.81],
 ["4JTE-15K",9.3,19.59,33.60,11.05,11.25],
 ["4HTE-20K",12,24.70,42.60,13.84,14.04],
 ["4GTE-30K",15,32.10,54.70,17.43,18.02],
 ["4FTE-30K",17.5,37.70,63.10,20.30,21.00],
 ["6FTE-50K",26,56.00,92.20,31.30,31.70],
 ["8FTE-140K",69.4,161,260,83,null]
].map(([model,volume,qMinus10,qPlus5,pMinus10,pPlus5])=>[model,Object.freeze({model,volume,reference:Object.freeze([{evap:-10,q0:qMinus10,pel:pMinus10},{evap:5,q0:qPlus5,pel:pPlus5}].map(Object.freeze)),provisional:model==="8FTE-140K"})])));
export const catalogueConditions=Object.freeze({frequency:50,superheat:10,high:90,outlet:35});
export function sizeByDisplacement({models,required,suction,etaVol}){
 if(!Number.isFinite(required)||required<=0||!Number.isFinite(suction)||suction<=0||!Number.isFinite(etaVol)||etaVol<=0||etaVol>1)return [];
 if(Math.abs(required-suction/etaVol)>Math.max(1e-6,required*1e-6))throw Error("Inkonsistentes Hubvolumen.");
 return [...new Set(models)].flatMap(model=>{
   const c=catalogue[model];if(!c)return [];
   const count=Math.ceil(required/c.volume-1e-10),installed=count*c.volume;
   return [{model,count,volume:c.volume,installed,reserve:Math.max(0,installed-required),loadFraction:required/installed,provisional:c.provisional,frequency:50,status:"geometric-preselection-only"}];
 }).sort((a,b)=>a.count-b.count||a.reserve-b.reserve||a.model.localeCompare(b.model));
}
// Exact catalogue reference only: never interpolate two points or transfer the
// manufacturer's electrical input to another gas cooler pressure or outlet.
export function exactCataloguePoint(model,point){
 const c=catalogue[model];if(!c||!point)return null;
 for(const [k,v] of Object.entries(catalogueConditions))if(!Number.isFinite(point[k])||Math.abs(point[k]-v)>1e-7)return null;
 const r=c.reference.find(p=>Number.isFinite(point.evap)&&Math.abs(p.evap-point.evap)<1e-7);
 return r?{...r,model,conditions:catalogueConditions,provisional:c.provisional,eer:r.pel===null?null:r.q0/r.pel,status:"catalogue-reference-not-cycle-model"}:null;
}

// BITZER AT-744-2 (07.2024), "Leistungsregelung mit Frequenzumrichter".
// General mechanical frequency ranges, NOT operating-point motor/thermal maps.
export const frequencySource="https://www.bitzer.de/shared_media/html/at-744/de-DE/708934923709175691.html";
export function frequencyRange(model){
 if(!catalogue[model])return null;
 return model.startsWith("2")?[30,75]:model.startsWith("8")?[30,60]:[25,70];
}
// Equal-speed bank of identical inverter compressors, all active. Capacity
// proportional to frequency at fixed suction density and model etaVol.
// Stay <=50 Hz because the available pressure envelope is only at 50 Hz.
// Operation below 50 Hz still requires motor cooling/temperature/current checks.
export function sizeByFrequency({models,required,maxFrequency=50,maxUnits=64}){
 if(!Number.isFinite(required)||required<=0||!Number.isFinite(maxFrequency)||maxFrequency<=0||maxFrequency>50||!Number.isInteger(maxUnits)||maxUnits<1)return [];
 const options=[];
 for(const model of new Set(models)){
  const c=catalogue[model],range=frequencyRange(model);if(!c||!range)continue;
  const [minHz,maxCatalogueHz]=range,upper=Math.min(maxFrequency,maxCatalogueHz);
  if(upper<minHz)continue;
  const minimumCount=Math.max(1,Math.ceil(required/(c.volume*upper/50)-1e-10));
  const maximumCount=Math.min(maxUnits,Math.floor(required/(c.volume*minHz/50)+1e-10));
  for(let count=minimumCount;count<=maximumCount;count++){
   const frequency=required*50/(count*c.volume);
   if(frequency<minHz-1e-8||frequency>upper+1e-8)continue;
   options.push({model,count,volume:c.volume,installed:count*c.volume,frequency,minHz,maxHz:upper,maxCatalogueHz,
    required,delivered:count*c.volume*frequency/50,loadFraction:frequency/50,provisional:c.provisional,
    status:"theoretical-frequency-sizing-only"});
  }
 }
 return options.sort((a,b)=>a.count-b.count||Math.abs(45-a.frequency)-Math.abs(45-b.frequency)||a.installed-b.installed||a.model.localeCompare(b.model));
}
