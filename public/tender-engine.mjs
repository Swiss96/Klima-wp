import {REQUIREMENTS,LIBRARY_VERSION,LIBRARY_STATUS} from "./tender-library.mjs";
const modes=["heat","cold","energy"];
export const flags=Object.freeze(["wr","oil","redundancy","receiver","glycol","glt","indoor","fat","outdoor","multilevel","rejection","defrost","transcritical","parallel","ejector","iwt","staged","inverter","airside","pumps","remote","gasDetection","ventilation"]);
const num=v=>typeof v==="number"&&Number.isFinite(v);
const positive=v=>num(v)&&v>0;
export function validateProject(p){
 const issues=[];
 if(!p||!modes.includes(p.type))return [{field:"type",message:"Anlagenart wählen."}];
 if(!String(p.name??"").trim())issues.push({field:"name",message:"Projektbezeichnung fehlt."});
 if(!Array.isArray(p.points)||!p.points.length)return [...issues,{field:"points",message:"Mindestens einen Betriebspunkt erfassen."}];
 const seen=new Set();
 const allowed=p.type==="energy"?modes:[p.type];
 p.points.forEach((b,i)=>{
 const f="points."+i;
 if(!b||typeof b!=="object"){issues.push({field:f,message:"Ungültiger Betriebspunkt."});return;}
 if(!String(b.id??"").trim()||seen.has(b.id))issues.push({field:f+".id",message:"Eindeutige Betriebspunkt-ID erforderlich."});seen.add(b.id);
 if(!allowed.includes(b.mode))issues.push({field:f+".mode",message:"Betriebsart passt nicht zur Anlage."});
 for(const [key,active] of [["heat",b.mode!=="cold"],["cold",b.mode!=="heat"]]){
 if(!active)continue;
 if(!positive(b[key+"Kw"]))issues.push({field:f+"."+key+"Kw",message:"Positive Nutzleistung erforderlich."});
 const vl=b[key+"SupplyC"],rl=b[key+"ReturnC"];
 if(!num(vl)||!num(rl)||(key==="heat"?vl<=rl:vl>=rl))issues.push({field:f+"."+key+"SupplyC",message:"Vorlauf/Rücklauf und Temperaturspreizung prüfen."});
 }
 if(b.mode==="heat"||b.mode==="cold"){
 const a=b.externalInC,z=b.externalOutC;
 if(!num(a)||!num(z)||(b.mode==="heat"?a<=z:a>=z))issues.push({field:f+".externalInC",message:"Quellen- bzw. Senkentemperaturen prüfen."});
 }
 if(b.mode==="energy"&&b.heatKw>b.coldKw&&!positive(b.electricKw))issues.push({field:f+".electricKw",message:"Elektrische Aufnahme oder bestätigte Energiebilanz ergänzen; keine automatische Garantie."});
 if(b.mode==="energy"&&positive(b.electricKw)&&positive(b.heatKw)&&positive(b.coldKw)&&b.heatKw>b.coldKw+b.electricKw+1e-6)issues.push({field:f+".heatKw",message:"Nutzwärme übersteigt Kälte plus elektrische Aufnahme; zusätzliche Wärmequelle oder Bilanzgrenze klären."});
 });
 if(p.options?.redundancy===true&&!positive(p.residualKw))issues.push({field:"residualKw",message:"Geforderte Restleistung nach definiertem Ausfall fehlt."});
 if(p.options?.glycol===true&&(!num(p.glycolPercent)||p.glycolPercent<=0||p.glycolPercent>=100))issues.push({field:"glycolPercent",message:"Glykolkonzentration und Medium projektspezifisch festlegen."});
 return issues;
}
export function generateDraft(project){
 const issues=validateProject(project);
 const active=new Set(["all"]);if(project?.type==="energy")active.add("energy");for(const key of flags)if(project?.options?.[key]===true)active.add(key);
 const requirements=REQUIREMENTS.filter(r=>active.has(r.condition));
 return {libraryVersion:LIBRARY_VERSION,status:LIBRARY_STATUS,issues,requirements,acceptance:requirements.map(r=>({id:r.id,chapter:r.chapter,requirement:r.text,criterion:r.verification,status:"offen",actual:"",evidence:"",remarks:""}))};
}
