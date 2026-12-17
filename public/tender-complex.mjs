import {partLoadIssues,performanceRequirements} from "./tender-partload.mjs";
import {normIssues} from "./tender-norms.mjs";
import {REQUIREMENTS,LIBRARY_VERSION,LIBRARY_STATUS} from "./tender-library.mjs";
import {flags} from "./tender-engine.mjs";
export const SCHEMA_VERSION=2;
export const ROLES=Object.freeze(["heat","cold","source","rejection"]);
const MODE_ROLES={heat:["heat","source"],cold:["cold","rejection"],energy:["heat","cold"]};
const validId=v=>typeof v==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(v);
const text=v=>typeof v==="string"&&v.trim().length>0;
const finite=v=>typeof v==="number"&&Number.isFinite(v);
const positive=v=>finite(v)&&v>0;
const isObject=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const copy=v=>JSON.parse(JSON.stringify(v));
const items=v=>Array.isArray(v)?v:[];
const modes=Object.keys(MODE_ROLES);
const topologyFeatures=new Set(["receiver","parallel","ejector","iwt","staged","inverter","transcritical"]);
export const METRICS=Object.freeze({
 heatKw:{unit:"kW",direction:"min"},coldKw:{unit:"kW",direction:"min"},electricKw:{unit:"kW",direction:"max"},
 cop:{unit:"1",direction:"min"},eer:{unit:"1",direction:"min"},ter:{unit:"1",direction:"min"},
 pressureDropKpa:{unit:"kPa",direction:"max"},soundPowerDba:{unit:"dB(A)",direction:"max"}
});
export function validateComplex(p){
 const issues=[];const add=(field,message,severity="error")=>issues.push({field,message,severity});
 if(!isObject(p))return [{field:"project",message:"Projektobjekt erforderlich.",severity:"error"}];
 if(p.schemaVersion!==SCHEMA_VERSION)add("schemaVersion","Unbekannte Projektversion.");
 if(!text(p.name))add("name","Projektbezeichnung fehlt.");
 if(!modes.includes(p.type))add("type","Anlagenart wählen.");
 const allowed=p.type==="energy"?modes:[p.type];
 const options=isObject(p.options)?p.options:{};
 for(const [k,v] of Object.entries(options))if(!flags.includes(k)||typeof v!=="boolean")add("options."+k,"Unbekannte oder ungültige Option.");
 if(options.indoor&&options.outdoor)add("options","Aufstellung widersprüchlich; gemischte Aufstellung getrennt spezifizieren.");
 if(!options.indoor&&!options.outdoor)add("options","Aufstellungsart noch festlegen.","warning");
 const topology=items(p.topology);
 for(const flag of topologyFeatures)if(options[flag]===true)add("options."+flag,"Bauartvorgaben ausschliesslich unter topology mit expliziter Auswahl definieren.");
 for(const [i,t] of topology.entries()){
  if(!isObject(t)||!["receiver","parallel","ejector","iwt","staged","inverter","transcritical"].includes(t.feature)||!["permitted","required","excluded"].includes(t.policy))add("topology."+i,"Ungültige Konzeptvorgabe.");
  else if(t.policy==="required"&&!text(t.reason))add("topology."+i+".reason","Verbindliche Bauart technisch begründen.");
 }
 if(new Set(topology.map(t=>t?.feature)).size!==topology.length)add("topology","Doppelte Konzeptvorgabe.");
 if(topology.some(t=>t?.feature==="receiver"&&t.policy==="excluded")&&topology.some(t=>t?.feature==="parallel"&&t.policy==="required"))add("topology","Parallelverdichtung und Ausschluss des Sammlerkonzepts fachlich abklären.","warning");
 const circuits=items(p.circuits), cmap=new Map();
 if(!circuits.length)add("circuits","Mindestens einen Fluidkreislauf erfassen.");
 for(const [i,c] of circuits.entries()){
  const f="circuits."+i;
  if(!isObject(c)){add(f,"Ungültiger Kreislauf.");continue;}
  if(!validId(c.id)||cmap.has(c.id))add(f+".id","Eindeutige Kreislauf-ID erforderlich.");else cmap.set(c.id,c);
  if(!text(c.name))add(f+".name","Bezeichnung fehlt.");
  if(!ROLES.includes(c.role))add(f+".role","Kreislauffunktion fehlt.");
  if(!["water","glycol","brine","other","air"].includes(c.medium))add(f+".medium","Medium festlegen.");
  if(["glycol","brine","other"].includes(c.medium)&&!text(c.mediumSpec))add(f+".mediumSpec","Medium und Konzentration konkretisieren.");
  if(c.medium==="glycol"&&(!positive(c.concentrationPct)||c.concentrationPct>=100))add(f+".concentrationPct","Glykolkonzentration in Prozent erforderlich.");
  if(c.maxPressureBarG!==undefined&&c.maxPressureBarG!==null&&!positive(c.maxPressureBarG))add(f+".maxPressureBarG","Zulässigen Überdruck in bar(g) prüfen.");
  if(c.medium!=="air"&&!positive(c.maxPressureBarG))add(f+".maxPressureBarG","Zulässigen Druck des Sekundärkreises festlegen.","warning");
 }
 const points=items(p.points),pointIds=new Set();
 if(!points.length)add("points","Mindestens einen Betriebspunkt erfassen.");
 for(const [i,b] of points.entries()){
  const f="points."+i;
  if(!isObject(b)){add(f,"Ungültiger Betriebspunkt.");continue;}
  if(!validId(b.id)||pointIds.has(b.id))add(f+".id","Eindeutige Betriebspunkt-ID erforderlich.");else pointIds.add(b.id);
  if(!text(b.name))add(f+".name","Betriebspunkt bezeichnen.");
  if(!allowed.includes(b.mode)){add(f+".mode","Betriebsart passt nicht zur Anlagenart.");continue;}
  const used=new Set(),roles=new Set(),sums={heat:0,cold:0,source:0,rejection:0};
  let complete=true;
  for(const [n,l] of items(b.loads).entries()){
   const k=f+".loads."+n;
   const c=cmap.get(l?.circuitId);
   if(!c||used.has(l.circuitId)){add(k+".circuitId","Unbekannter oder doppelter Kreislauf.");complete=false;continue;}
   used.add(l.circuitId);roles.add(c.role);
   const rises=["heat","rejection"].includes(c.role);
   if(!finite(l.inletC)||!finite(l.outletC)||(rises?l.outletC<=l.inletC:l.outletC>=l.inletC)){add(k+".outletC","Temperaturrichtung am Maschinenanschluss prüfen.");complete=false;}
   if(!positive(l.kw)){add(k+".kw","Positive thermische Leistung erforderlich.");complete=false;}else sums[c.role]+=l.kw;
   if(l.flowM3h!=null&&!positive(l.flowM3h))add(k+".flowM3h","Volumenstrom prüfen.");
   if(l.maxPressureDropKpa!=null&&!positive(l.maxPressureDropKpa))add(k+".maxPressureDropKpa","Druckverlust prüfen.");
  }
  for(const role of MODE_ROLES[b.mode])if(!roles.has(role)){add(f+".loads","Aktiver Kreislauf fehlt: "+role);complete=false;}
  if(b.mode==="heat"&&roles.has("cold")||b.mode==="cold"&&roles.has("heat"))add(f+".loads","Nutzleistung widerspricht der gewählten Betriebsart.");
  if(b.electricKw!=null&&!positive(b.electricKw))add(f+".electricKw","Elektrische Wirkleistung prüfen.");
  // Energy balance is checked only when the planner explicitly declares a closed boundary.
  if(b.balance==="closed"){
   if(!positive(b.electricKw)||!text(b.balanceBoundary)||!finite(b.lossKw)||b.lossKw<0||!finite(b.balanceToleranceKw)||b.balanceToleranceKw<0)add(f+".balance","Elektrische Aufnahme, Verlustwärme, Bilanzgrenze und Toleranz für geschlossene Bilanz erforderlich.");
   else if(complete&&Math.abs(sums.cold+sums.source+b.electricKw-sums.heat-sums.rejection-b.lossKw)>b.balanceToleranceKw)add(f+".balance","Geschlossene Energiebilanz nicht erfüllt.");
  }else if(b.mode==="energy")add(f+".balance","Externe Wärmeaufnahme/-abgabe und Systemgrenze noch bestätigen.","warning");
  if(b.loadPct!=null&&(!positive(b.loadPct)||b.loadPct>100))add(f+".loadPct","Teillast zwischen 0 und 100 Prozent definieren.");
 }
 for(const b of points.filter(v=>v?.simulation)){
 const s=b.simulation;
 if(!s?.input||!s?.result||!Array.isArray(s.originalLoads))add("points."+b.id+".simulation","Ungültige Simulationsreferenz.");
 else {add("points."+b.id+".simulation","Theoretischer Referenzpunkt: Hersteller muss Leistung und gemeinsame Anlagenkonfiguration nachweisen.","warning");
 if(b.mode!==s.input.mode||b.electricKw!==s.originalElectricKw||JSON.stringify(b.loads)!==JSON.stringify(s.originalLoads))add("points."+b.id+".simulation","Betriebsdaten seit Simulation verändert; Modellwerte sind keine aktuelle Neuberechnung.","warning");
 if(b.loads.some(l=>l.inletC==null||l.outletC==null))add("points."+b.id+".simulation","Separate Temperaturprofile für überschüssige Wärme bzw. nicht genutzte Kälte fehlen.");
 }
 }
 const guaranteeIds=new Set(), guaranteeKeys=new Set();
 for(const [i,g] of items(p.guarantees).entries()){
  const f="guarantees."+i;
  if(!isObject(g)){add(f,"Ungültige Garantie.");continue;}
  if(!validId(g.id)||guaranteeIds.has(g.id))add(f+".id","Eindeutige Garantie-ID erforderlich.");else guaranteeIds.add(g.id);
  if(!pointIds.has(g.pointId))add(f+".pointId","Betriebspunkt fehlt.");
  const metric=Object.hasOwn(METRICS,g.metric)?METRICS[g.metric]:null;
  if(!metric||!finite(g.target)||g.target<0||(["cop","eer","ter"].includes(g.metric)&&g.target<=0))add(f+".target","Gültigen Garantiewert angeben.");
  if(!text(g.boundary)||!text(g.method)||!text(g.uncertaintyRule))add(f,"Systemgrenze, Prüfverfahren und Umgang mit Messunsicherheit festlegen.");
  if(g.circuitId!=null&&(!cmap.has(g.circuitId)||!items(points.find(b=>b?.id===g.pointId)?.loads).some(l=>l?.circuitId===g.circuitId)))add(f+".circuitId","Garantie muss zu einem aktiven Kreislauf des Betriebspunkts gehören.");
  if(g.circuitId&&cmap.has(g.circuitId)&&((["heatKw","cop"].includes(g.metric)&&cmap.get(g.circuitId).role!=="heat")||(["coldKw","eer"].includes(g.metric)&&cmap.get(g.circuitId).role!=="cold")||(["ter","electricKw","soundPowerDba"].includes(g.metric))))add(f+".circuitId","Kennzahl passt nicht zur Kreislauffunktion bzw. gehört zur Gesamtanlage.");
  if(g.metric==="pressureDropKpa"&&!g.circuitId)add(f+".circuitId","Druckverlust einem Kreislauf zuordnen.");
  const point=points.find(b=>b?.id===g.pointId);if(point&&((["cop","heatKw"].includes(g.metric)&&point.mode==="cold")||(["eer","coldKw"].includes(g.metric)&&point.mode==="heat")||(g.metric==="ter"&&point.mode!=="energy")))add(f+".metric","Kennzahl passt nicht zum Betriebspunkt.");
  const key=[g.pointId,g.metric,g.circuitId??""].join("|");if(guaranteeKeys.has(key))add(f,"Doppelte Garantiedefinition.");guaranteeKeys.add(key);
 }
 if(!items(p.guarantees).length)add("guarantees","Vertragliche Garantiewerte noch festlegen. Simulationswerte sind keine Garantien.","warning");
 if(options.redundancy&&(!text(p.failureScenario)||!items(p.residualRequirements).length))add("residualRequirements","Ausfallszenario und geforderte Restleistung je relevantem Betriebspunkt definieren.");
 for(const [i,r] of items(p.residualRequirements).entries())if(!isObject(r)||!pointIds.has(r.pointId)||!positive(r.kw)||!["heat","cold"].includes(r.role)||!text(r.scenario))add("residualRequirements."+i,"Ausfallszenario, Leistung, Nutzungsart und Betriebspunkt prüfen.");
 return [...issues,...partLoadIssues(p),...normIssues(p.normRegister)];
}
export function compileComplex(p){
 const issues=validateComplex(p);
 if(!isObject(p))return {schemaVersion:SCHEMA_VERSION,libraryVersion:LIBRARY_VERSION,status:LIBRARY_STATUS,issues,requirements:[],guarantees:[]};
 const active=new Set(["all"]);
 if(p.type==="energy")active.add("energy");
 for(const flag of flags)if(p.options?.[flag]===true&&!topologyFeatures.has(flag))active.add(flag);
 if(items(p.circuits).some(c=>c?.medium==="glycol"||c?.medium==="brine"))active.add("glycol");
 if(items(p.circuits).some(c=>c?.medium==="air"))active.add("airside");
 if(items(p.circuits).some(c=>c?.role==="rejection")&&p.type==="energy")active.add("rejection");
 if(["heat","cold","source","rejection"].some(r=>items(p.circuits).filter(c=>c?.role===r).length>1))active.add("multilevel");
 const policies=new Map(items(p.topology).filter(t=>isObject(t)).map(t=>[t.feature,t]));
 const requirements=REQUIREMENTS.filter(r=>active.has(r.condition)||policies.get(r.condition)?.policy==="required"||policies.get(r.condition)?.policy==="permitted").map(r=>{
  const policy=policies.get(r.condition)?.policy;
  return {...r,critical:r.id.startsWith("11."),classification:policy==="permitted"?"conditional-on-offered-concept":"required",reason:policies.get(r.condition)?.reason??""};
 }).concat(performanceRequirements(p)).sort((a,b)=>a.id.localeCompare(b.id,"en"));
 const guarantees=items(p.guarantees).filter(g=>isObject(g)&&Object.hasOwn(METRICS,g.metric)).map(g=>({...g,...METRICS[g.metric]}));
 return {schemaVersion:SCHEMA_VERSION,libraryVersion:LIBRARY_VERSION,status:LIBRARY_STATUS,issues,requirements,guarantees,topology:copy(items(p.topology)),project:copy(p)};
}
// The acceptance plan is based on the signed/confirmed requirements, never the latest library.
export function createContractSnapshot(draft,confirmation){
 if(!draft||draft.issues?.some(i=>i.severity==="error")||!Array.isArray(draft.requirements)||!text(confirmation?.reference)||!text(confirmation?.confirmedBy)||!text(confirmation?.date)||!Array.isArray(confirmation.requirementIds)||!Array.isArray(confirmation.guaranteeIds))throw Error("Vertragsbezug, bestätigte IDs und fehlerfreie Projektgrundlage erforderlich.");
 const select=(records,ids)=>{
  if(new Set(ids).size!==ids.length||ids.some(id=>!records.some(r=>r.id===id)))throw Error("Ungültige oder doppelte Vertrags-ID.");
  return records.filter(r=>ids.includes(r.id));
 };
 const requirements=select(draft.requirements,confirmation.requirementIds);
 if(!requirements.length)throw Error("Keine bestätigten Anforderungen.");
 if(draft.requirements.some(r=>r.classification==="required"&&!confirmation.requirementIds.includes(r.id)))throw Error("Nicht bestätigte Mussanforderungen zuerst im Vertragsentwurf klären.");
 const guarantees=select(draft.guarantees,confirmation.guaranteeIds);
 if(guarantees.length!==draft.guarantees.length)throw Error("Nicht bestätigte Garantien zuerst vertraglich klären.");
 return copy({schemaVersion:SCHEMA_VERSION,libraryVersion:draft.libraryVersion,confirmation,project:draft.project,requirements,guarantees});
}
export function acceptanceFromContract(snapshot){
 if(!snapshot?.confirmation?.reference||!Array.isArray(snapshot.requirements)||!Array.isArray(snapshot.guarantees))throw Error("Bestätigter Vertragsstand erforderlich.");
 return {reference:snapshot.confirmation.reference,libraryVersion:snapshot.libraryVersion,requirements:snapshot.requirements.map(r=>({id:r.id,criterion:r.verification,requirement:r.text,status:"offen",evidence:"",actual:"",remarks:"",responsible:"",dueDate:""})),guarantees:snapshot.guarantees.map(g=>({id:g.id,pointId:g.pointId,metric:g.metric,target:g.target,unit:g.unit,direction:g.direction,boundary:g.boundary,method:g.method,uncertaintyRule:g.uncertaintyRule,status:"offen",actual:null,evidence:"",remarks:""}))};
}
