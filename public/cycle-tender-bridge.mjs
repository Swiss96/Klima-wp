import {newProject,nextId} from "./tender-state.mjs";
export const STORAGE_KEY="kwp-cycle-tender-v1";
export const TRANSFER_KEY="kwp-tender-transfer-v1";
const num=v=>typeof v==="number"&&Number.isFinite(v);
const positive=v=>num(v)&&v>0;
const eps=1e-6;
const modes={heat:"Heizen",cold:"Kühlen",energy:"Wärme + Kälte"};
const inputKeys=["mode","sourceKnown","sinkKnown","sourceIn","sourceOut","sinkIn","sinkOut","sourceFluid","sinkFluid","sourceGlycol","sinkGlycol","power","powerType","etaIs","etaMotor","etaVol","superheat","maxHigh","maxMid","maxDischarge","maxRatio","pinchEvap","pinchHigh","pinchInternal","aux","heatUse","coldUse","demandMode","heatDemand","coldDemand","evapMode","highMode","evap","high","outlet","suctionDrop","dischargeDrop","iwtSuctionDrop","enableEjector","etaEjector"];
const resultKeys=["id","name","qc","q0","pTotal","pel","usefulHeat","usefulCold","rejectedHeat","score","heat","cold","total","high","mid","te","discharge","mass","wSpecific","externalProfilesChecked","demandMode"];
const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>typeof o?.[k]==="string"||typeof o?.[k]==="boolean"||num(o?.[k])||o?.[k]===null).map(k=>[k,o[k]]));
export function snapshotPoint(input,result,name){
 if(!Object.hasOwn(modes,input?.mode)||!result||![result.qc,result.q0,result.pTotal,result.mass,result.wSpecific].every(positive))throw Error("Zuerst einen vollständig berechneten Betriebspunkt mit absoluter Leistung (kW) wählen.");
 if(!input.sourceKnown||!input.sinkKnown||![input.sourceIn,input.sourceOut,input.sinkIn,input.sinkOut].every(num))throw Error("Für die Ausschreibung beide Fluid-Temperaturpaare vorgeben.");
 if(input.sourceIn<=input.sourceOut||input.sinkOut<=input.sinkIn)throw Error("Temperaturrichtung prüfen.");
 if(input.mode==="energy"&&(!positive(result.usefulHeat)||!positive(result.usefulCold)))throw Error("Für einen kombinierten Betriebspunkt sind positive Nutzwärme und Nutzkälte erforderlich. Sonst Betriebsart Heizen oder Kühlen wählen.");
 const loss=result.pTotal-result.mass*result.wSpecific/1000;
 if(loss< -eps||Math.abs(result.q0+result.pTotal-result.qc-loss)>Math.max(.001,result.qc*1e-7))throw Error("Die berechnete Energiebilanz ist nicht konsistent.");
 if(input.mode==="energy"&&(result.usefulHeat>result.qc+eps||result.usefulCold>result.q0+eps))throw Error("Nutzlast überschreitet Bruttoleistung.");
 return {name:String(name||modes[input.mode]).trim().slice(0,100),input:pick(input,inputKeys),result:pick(result,resultKeys),lossKw:Math.max(0,loss)};
}
export function parsePointList(raw){
 if(!raw)return [];
 const data=JSON.parse(raw);
 if(!Array.isArray(data)||data.length>50)throw Error("Ungültige Betriebspunktliste (maximal 50).");
 return data.map((s,i)=>({...snapshotPoint(s.input,s.result,s.name),id:"BP"+String(i+1).padStart(2,"0")}));
}
function medium(x,side){
 const fluid=x[side+"Fluid"],fraction=x[side+"Glycol"];
 if(fluid==="Water")return {medium:"water"};
 if(!["MEG","MPG"].includes(fluid)||!positive(fraction)||fraction>=1)throw Error("Wärmeträger prüfen.");
 return {medium:"glycol",mediumSpec:(fluid==="MEG"?"Ethylenglykol":"Propylenglykol")+"; Massenanteil gemäss Simulationsmodell",concentrationPct:fraction*100};
}
export function buildTenderFromPoints(points,meta={}){
 if(!Array.isArray(points)||!points.length||points.length>50)throw Error("Mindestens einen Betriebspunkt speichern (maximal 50).");
 const p=newProject(),snap=points.map(s=>snapshotPoint(s.input,s.result,s.name));
 p.name=String(meta.name??"").slice(0,100);p.reference=String(meta.reference??"").slice(0,60);p.location=String(meta.location??"").slice(0,100);p.client=String(meta.client??"").slice(0,100);p.description=String(meta.description??"").slice(0,500);
 const types=new Set(snap.map(s=>s.input.mode));p.type=types.size===1?[...types][0]:"energy";
 const roles={heat:["H","Nutzwärme"],cold:["C","Nutzkälte"],source:["S","Wärmequelle"],rejection:["R","Wärmeabfuhr"]};
 function circuit(role,med){const [prefix,name]=roles[role];let c=p.circuits.find(c=>c.role===role&&c.medium===med.medium&&c.mediumSpec===med.mediumSpec&&c.concentrationPct===med.concentrationPct);
  if(!c){c={id:nextId(prefix,p.circuits),name,role,...med};p.circuits.push(c);}return c.id;}
 for(const [i,s] of snap.entries()){
  const x=s.input,r=s.result,id="BP"+String(i+1).padStart(2,"0"),source=medium(x,"source"),sink=medium(x,"sink"),loads=[];
  const add=(role,med,kw,a,b)=>{if(kw>eps)loads.push({circuitId:circuit(role,med),kw,inletC:a,outletC:b});};
  if(x.mode==="heat"){add("source",source,r.q0,x.sourceIn,x.sourceOut);add("heat",sink,r.qc,x.sinkIn,x.sinkOut);}
  else if(x.mode==="cold"){add("cold",source,r.q0,x.sourceIn,x.sourceOut);add("rejection",sink,r.qc,x.sinkIn,x.sinkOut);}
  else{
   add("cold",source,r.usefulCold,x.sourceIn,x.sourceOut);add("heat",sink,r.usefulHeat,x.sinkIn,x.sinkOut);
   // Separate non-useful energy flows lack verified separate temperature profiles.
   add("source",{medium:"other",mediumSpec:"Noch zu bestimmen (externer Restkältepfad)"},r.q0-r.usefulCold,null,null);
   add("rejection",{medium:"other",mediumSpec:"Noch zu bestimmen (externer Restwärmepfad)"},r.qc-r.usefulHeat,null,null);
  }
  const open=loads.some(l=>l.inletC===null||l.outletC===null);
  p.points.push({id,name:s.name||modes[x.mode],mode:x.mode,loads,electricKw:r.pTotal,lossKw:s.lossKw,balance:open?"open":"closed",balanceBoundary:"Simulationsmodell: gesamte elektrische Aufnahme inkl. Hilfsenergie, Motor-/Hilfsverluste separat",balanceToleranceKw:.001,simulation:{...s,originalLoads:loads.map(l=>({...l})),originalElectricKw:r.pTotal,notice:open?"Externe Restwärme-/Kältepfade: separate Anschlüsse, Medien und Temperaturprofile fachlich festlegen.":"Temperaturen und Leistungen aus theoretischer Simulation; Anlagenanschlüsse fachlich bestätigen."}});
 }
 if(snap.some(s=>s.input.mode==="energy"))p.options.wr=true;
 // No mandatory topology, pressure rating, guaranteed performance or safety applicability inferred.
 p.simulationTransfer={version:1,source:"CO₂-Kreisprozess-Simulator",notice:"Theoretische Referenzwerte; kein Herstellerleistungsnachweis. Betriebspunkte und Systemgrenzen vor Ausschreibung fachlich bestätigen. Unterschiedliche optimierte Konzepte sind kein Nachweis einer gemeinsamen Maschine."};
 return p;
}
export function simulationChanged(b){
 const s=b.simulation;if(!s)return false;
 return b.mode!==s.input.mode||b.electricKw!==s.originalElectricKw||JSON.stringify(b.loads)!==JSON.stringify(s.originalLoads);
}
export function simulationRows(p){
 return p.points.filter(b=>b.simulation).map(b=>{const s=b.simulation,r=s.result,x=s.input;return [b.id,s.name,x.mode,r.name,r.qc,r.q0,r.usefulHeat,r.usefulCold,r.rejectedHeat,r.pTotal,s.lossKw,r.heat,r.cold,r.total,r.score,r.high,r.mid,r.te,r.discharge,x.maxHigh,x.maxMid,x.etaIs,x.etaMotor,x.aux,x.sourceIn,x.sourceOut,x.sinkIn,x.sinkOut,x.sourceFluid,x.sinkFluid,x.sourceGlycol,x.sinkGlycol,x.superheat,x.pinchEvap,x.pinchHigh,x.pinchInternal,x.maxDischarge,x.maxRatio,x.suctionDrop,x.dischargeDrop,x.iwtSuctionDrop,x.demandMode,x.powerType,x.power,x.coldDemand,x.heatDemand,x.coldUse,x.heatUse,x.etaEjector,simulationChanged(b)?"Geändert – ursprüngliche Simulation nicht neu berechnet":"Unveränderte Simulationsreferenz",s.notice];});
}
export const SIM_HEADERS=["BP","Bezeichnung","Betriebsart","Modellkonzept","Qc brutto kW","Q0 brutto kW","Nutzwärme kW","Nutzkälte kW","Nicht genutzte Wärme kW","Pel gesamt kW","Verluste kW","COP brutto","EER brutto","TER","Zielkennzahl","HD Betrieb bar(a)","MD Betrieb bar(a)","Verdampfung °C","Heissgas °C","HD Rechengrenze bar(a)","MD Rechengrenze bar(a)","η is (Anteil)","η Motor (Anteil)","Hilfsenergie kW","Quelle Eintritt °C","Quelle Austritt °C","Senke Eintritt °C","Senke Austritt °C","Medium Quelle","Medium Senke","Glykol Quelle (Anteil)","Glykol Senke (Anteil)","Überhitzung K","Pinch Verdampfer K","Pinch Gaskühler K","Pinch IWT K","Heissgasgrenze °C","Druckverhältnisgrenze","Saugdruckverlust bar","Druckleitungsverlust bar","IWT Druckverlust bar","Lastmodus","Leistungstyp","Leistungsvorgabe kW","Nutzkälte Vorgabe kW","Nutzwärme Vorgabe kW","Nutzkälte Anteil","Nutzwärme Anteil","Ejektor Wirkungsgrad","Referenzstatus","Prüfhinweis"];
