import {TYPE,METRIC_LABEL} from "./tender-state.mjs";
export const VERSION=1;
export const OPTIONS={indoor:"Innenaufstellung",glt:"GLT-Schnittstelle",gasDetection:"Gaswarnanlage",ventilation:"Sicherheitslüftung",glycol:"Sole/Glykol",redundancy:"Redundanz",wr:"Wärmerückgewinnung",fat:"Werksprüfung"};
export const STATUS={open:"Offen",passed:"Erfüllt",failed:"Nicht erfüllt",na:"Nicht anwendbar",deferred:"Zurückgestellt"};
const rows=[
["01.01","Vorbereitung","all","Freigegebene R&I-, Elektro- und Aufstellungsunterlagen verfügbar","Dokumentstand und Freigabe","Fachplaner",1],
["01.02","Vorbereitung","all","Anlagenidentität und Lieferumfang mit Vertrag abgeglichen","Typenschild, Seriennummer, Lieferliste","Anlagenlieferant",0],
["01.03","Vorbereitung","all","Zuständigkeiten und freigegebener Prüfplan abgestimmt","Prüfplan und verantwortliche Fachpersonen","Fachplaner",1],
["01.04","Vorbereitung","all","Voraussetzungen für sichere Inbetriebnahme durch zuständige Stellen bestätigt","Dokumentierte Freigaben","Fachplaner",1],
["02.01","Mechanik und Aufstellung","all","Aufstellung, Befestigung, Wartungszugänge und Transportzustand beurteilt","Sichtprüfprotokoll","Anlagenlieferant",0],
["02.02","Mechanik und Aufstellung","all","Rohrleitungsanschlüsse, Halterungen und Schwingungsentkopplung gegen Ausführungsunterlagen geprüft","Sichtprüfprotokoll","Heizung/Kälte",0],
["02.03","Mechanik und Aufstellung","all","Anlagenkennzeichnung und Anschlusskennzeichnung vollständig","Kennzeichnung geprüft","Anlagenlieferant",0],
["03.01","Kältemittel und Sicherheit","all","Kältemittelfüllmenge und Druckbereichsdokumentation abgeglichen","Füllmengenliste, Druckbereichsliste","Anlagenlieferant",1],
["03.02","Kältemittel und Sicherheit","all","Erforderliche Druck-, Dichtheits- und Konformitätsnachweise vorhanden","Freigegebene Nachweise der zuständigen Fachstelle","Anlagenlieferant",1],
["03.03","Kältemittel und Sicherheit","all","Druckentlastungs- und Stillstandskonzept projektspezifisch freigegeben","Sicherheitskonzept und Nachweise","Fachplaner",1],
["03.04","Kältemittel und Sicherheit","all","Vereinbarte Sicherheitsfunktionen nach freigegebenem Verfahren geprüft","Prüfprotokoll qualifizierter Fachperson","Anlagenlieferant",1],
["03.05","Kältemittel und Sicherheit","indoor","Aufstellungsraum und Schutzmassnahmen mit Sicherheitskonzept abgeglichen","Freigabe der zuständigen Fachstelle","Fachplaner",1],
["03.06","Kältemittel und Sicherheit","gasDetection","Gasdetektion, Alarmierung und Schnittstellen geprüft, soweit vorgesehen","Freigegebenes Prüfprotokoll","Fachplaner",1],
["03.07","Kältemittel und Sicherheit","ventilation","Sicherheitslüftung und Störreaktionen nach freigegebenem Verfahren geprüft","Lüftungs- und Funktionsnachweise","Lüftung",1],
["04.01","Hydraulik","all","Sekundärkreise entsprechend den vereinbarten Anschlussdaten hergestellt","Hydraulikschema und Anschlussfreigabe","Heizung/Kälte",1],
["04.02","Hydraulik","all","Spülung, Befüllung, Entlüftung und Medienqualität dokumentiert","Medien- und Spülprotokoll","Heizung/Kälte",0],
["04.03","Hydraulik","all","Druckhaltung, Absicherung und erforderliche Durchflussfreigaben nachgewiesen","Hydraulische Freigabe","Heizung/Kälte",1],
["04.04","Hydraulik","glycol","Medium, Konzentration und projektspezifischer Frostschutz bestätigt","Mediennachweis","Heizung/Kälte",0],
["05.01","Elektro","all","Elektrische Anschlussdaten und vorgeschriebene Prüfungen dokumentiert","Elektrischer Prüfbericht qualifizierter Fachperson","Elektro",1],
["05.02","Elektro","all","Schutz- und Freigabeschnittstellen sowie zulässige Versorgung bestätigt","Elektroschema und Prüfprotokoll","Elektro",1],
["06.01","MSRL","all","Sensorwerte, Einheiten und Messstellen plausibilisiert","Messstellenliste und Prüfprotokoll","MSRL/GLT",0],
["06.02","MSRL","all","Freigaben, Sollwertgrenzen, Alarmierungen und Störreaktionen gemäss Prüfplan verifiziert","Funktionsmatrix und Nachweis","MSRL/GLT",1],
["06.03","MSRL","glt","Vereinbarte GLT-Datenpunkte und Kommunikationsausfallverhalten geprüft","Punkt-zu-Punkt-Protokoll","MSRL/GLT",0],
["07.01","Betriebsprüfung","all","Vereinbarte Betriebsarten und Lastwechsel unter freigegebenen Bedingungen geprüft","Betriebspunkt- und Funktionsprotokoll","Anlagenlieferant",0],
["07.02","Betriebsprüfung","all","Stabilität und Leistungsregelung im vereinbarten Betriebsbereich dokumentiert","Messprotokoll","Anlagenlieferant",0],
["07.03","Betriebsprüfung","energy","Kombinierter Betrieb, Prioritäten und externe Wärmeabfuhr gemäss Projekt geprüft","Funktions- und Energiebilanznachweis","Anlagenlieferant",0],
["07.04","Betriebsprüfung","wr","Verhalten bei begrenzter Wärmeabnahme entsprechend Prüfplan bestätigt","Funktionsnachweis","Anlagenlieferant",0],
["07.05","Betriebsprüfung","redundancy","Vereinbarte Restleistung bei definiertem Ausfall nachgewiesen","Freigegebener Ausfalltest oder vereinbarter Ersatznachweis","Anlagenlieferant",0],
["08.01","Dokumentation und Übergabe","all","Revisionsunterlagen, Einstellwerte und Wartungsinformationen übergeben","Dokumentenregister","Anlagenlieferant",0],
["08.02","Dokumentation und Übergabe","all","Betreiberinstruktion und Zuständigkeiten dokumentiert","Instruktionsprotokoll","Betreiber",0],
["08.03","Dokumentation und Übergabe","fat","Vereinbarte Werksprüfnachweise vorhanden","FAT-Protokoll","Anlagenlieferant",0],
["08.04","Dokumentation und Übergabe","all","Mängel, Restleistungen und noch nicht prüfbare Betriebspunkte festgehalten","Mängelliste und Nachprüftermine","Fachplaner",0]
];
export const LIBRARY=Object.freeze(rows.map(([id,chapter,condition,requirement,criterion,responsible,critical])=>Object.freeze({id:"IB-"+id,chapter,condition,requirement,criterion,suggestedResponsible:responsible,critical:!!critical})));
const copy=v=>JSON.parse(JSON.stringify(v));
const obj=v=>v&&typeof v==="object"&&!Array.isArray(v);
const str=v=>typeof v==="string"&&v.trim().length>0;
const finite=v=>typeof v==="number"&&Number.isFinite(v);
const id=v=>typeof v==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(v);
export const newReport=()=>({kind:"klima-wp-commissioning",version:VERSION,source:"standalone",project:{name:"",reference:"",location:"",type:"energy",asset:"",serial:"",date:"",client:"",planner:"",supplier:"",tester:""},options:{},results:{},customRequirements:[],guarantees:[],defects:[],contract:null,decision:"open",decisionReason:"",signatures:{client:"",supplier:"",planner:""}});
function standardItems(r){return LIBRARY.filter(x=>x.condition==="all"||x.condition===r.project.type||r.options?.[x.condition]===true);}
export function requirements(r){const base=standardItems(r);const contract=r.contract?.requirements??[];return [...base,...contract.map(x=>({id:"VT-"+x.id,chapter:"Vertragliche Anforderungen",requirement:x.text,criterion:x.verification,critical:x.critical===true||x.id.startsWith("11."),suggestedResponsible:"Offen"})),...r.customRequirements.map(x=>({...x,chapter:"Zusätzliche Projektprüfungen",suggestedResponsible:"Offen"}))];}
export function guarantees(r){return r.contract?r.contract.guarantees:r.guarantees;}
export function fromContract(snapshot){
 if(!obj(snapshot)||!str(snapshot.confirmation?.reference)||!str(snapshot.confirmation?.confirmedBy)||!str(snapshot.confirmation?.date)||!Array.isArray(snapshot.requirements)||!snapshot.requirements.length||!Array.isArray(snapshot.guarantees)||!obj(snapshot.project))throw Error("Bestätigter Vertragsstand erforderlich.");
 for(const [list,keys] of [[snapshot.requirements,["text","verification"]],[snapshot.guarantees,["pointId","metric","unit","boundary","method","uncertaintyRule"]]]){if(list.length>1000||new Set(list.map(x=>x?.id)).size!==list.length||list.some(x=>!obj(x)||!id(x.id)||keys.some(k=>!str(x[k]))))throw Error("Ungültige Vertragspositionen.");}
 if(snapshot.guarantees.some(g=>!finite(g.target)||!["min","max"].includes(g.direction)))throw Error("Ungültige Vertragsgarantie.");
 if(!Array.isArray(snapshot.confirmation.requirementIds)||!Array.isArray(snapshot.confirmation.guaranteeIds)||snapshot.confirmation.requirementIds.length!==snapshot.requirements.length||snapshot.confirmation.guaranteeIds.length!==snapshot.guarantees.length||snapshot.requirements.some(x=>!snapshot.confirmation.requirementIds.includes(x.id))||snapshot.guarantees.some(x=>!snapshot.confirmation.guaranteeIds.includes(x.id)))throw Error("Bestätigte IDs stimmen nicht überein.");
 const r=newReport();r.source="contract";r.contract=copy(snapshot);const p=snapshot.project;r.project={...r.project,name:p.name??"",reference:snapshot.confirmation.reference,location:p.location??"",type:Object.hasOwn(TYPE,p.type)?p.type:"energy",client:p.client??"",planner:p.planner??""};r.options=Object.fromEntries(Object.keys(OPTIONS).map(k=>[k,p.options?.[k]===true]));if(p.circuits?.some(c=>["glycol","brine"].includes(c.medium)))r.options.glycol=true;return r;
}
export function resultFor(r,id){return {status:"open",actual:"",evidence:"",remarks:"",responsible:"",dueDate:"",conditions:"",assessment:"",...(Object.hasOwn(r.results,id)?r.results[id]:{})};}
export function reportSummary(r){
 const items=[...requirements(r).map(x=>({...x,key:x.id})),...guarantees(r).map(x=>({...x,key:"G-"+x.id,critical:false,guarantee:true}))];
 const issues=[];let passed=0,failed=0,open=0,na=0;
 for(const i of items){const v=resultFor(r,i.key);let valid=true;
 if(v.status==="passed"&&!str(v.evidence)){issues.push(i.key+": Nachweis für Erfüllung fehlt.");valid=false;}
 if(v.status==="na"&&(!str(v.remarks)||i.critical||i.guarantee||i.key.startsWith("VT-"))){issues.push(i.key+": Nichtanwendbarkeit nicht ausreichend begründet oder nicht zulässig.");valid=false;}
 if(i.guarantee&&v.status==="passed"&&(!finite(i.target)||!str(i.metric)||!str(i.unit)||!str(i.boundary)||!str(i.method)||!str(i.uncertaintyRule)||!finite(v.actual)||!str(v.conditions)||!str(v.assessment))){issues.push(i.key+": Messwert, Messbedingungen und fachliche Bewertung fehlen.");valid=false;}
 if(i.guarantee&&v.status==="passed"&&finite(i.target)&&finite(v.actual)&&((i.direction==="min"&&v.actual<i.target)||(i.direction==="max"&&v.actual>i.target))){issues.push(i.key+": Istwert liegt ausserhalb des Sollgrenzwerts. Messunsicherheitsregel und fachliche Entscheidung gesondert dokumentieren.");valid=false;}
 if(["failed","deferred"].includes(v.status)&&(!str(v.remarks)||!str(v.responsible)||!str(v.dueDate))){issues.push(i.key+": Abweichung, Zuständigkeit und Termin ergänzen.");valid=false;}
 if(v.status==="passed"&&valid)passed++;else if(v.status==="na"&&valid)na++;else if(v.status==="failed")failed++;else open++;
 }
 for(const d of r.defects)if(!str(d.description)||!str(d.responsible)||(d.status==="closed"?!str(d.evidence):!str(d.dueDate)))issues.push(d.id+": Mangel, Zuständigkeit und Termin bzw. Erledigungsnachweis ergänzen.");
 for(const g of guarantees(r))if(!finite(g.target)||!str(g.pointId)||!str(g.metric)||!str(g.unit)||!str(g.boundary)||!str(g.method)||!str(g.uncertaintyRule))issues.push("G-"+g.id+": Garantiedefinition unvollständig.");
 for(const c of r.customRequirements)if(!str(c.requirement)||!str(c.criterion))issues.push(c.id+": Prüfanforderung und Nachweis ergänzen.");
 const unresolved=r.defects.filter(d=>d.status!=="closed"||!str(d.evidence)).length;
 const criticalOpen=items.filter(i=>i.critical&&(resultFor(r,i.key).status!=="passed"||!str(resultFor(r,i.key).evidence))).length;
 const incomplete=items.length-passed-na;
 if(!str(r.project.name)||!str(r.project.asset)||!str(r.project.tester)||!str(r.project.date))issues.push("Projekt, Anlagenkennzeichnung, Prüfverantwortlicher und Datum ergänzen.");
 if(r.decision!=="open"&&!str(r.decisionReason))issues.push("Manuelle Abnahmeentscheidung begründen.");
 if(r.decision==="accepted"&&(incomplete||unresolved||criticalOpen))issues.push("Abnahmeentscheidung steht im Widerspruch zu offenen Prüfpunkten oder Mängeln.");
 if(r.decision==="conditional"&&criticalOpen)issues.push("Sicherheitsrelevante Prüfungen sind offen; Entscheidung fachlich klären.");
 return {total:items.length,passed,failed,open,na,criticalOpen,unresolved,issues};
}
export function parseReport(raw){
 if(typeof raw!=="string"||raw.length>5_000_000)throw Error("Datei zu gross.");const r=JSON.parse(raw);
 if(!obj(r)||r.kind!=="klima-wp-commissioning"||r.version!==VERSION||!obj(r.project)||!Object.hasOwn(TYPE,r.project.type)||!obj(r.options)||!obj(r.results)||!obj(r.signatures)||!["standalone","contract"].includes(r.source)||!["open","accepted","conditional","rejected"].includes(r.decision))throw Error("Unbekanntes Protokollformat.");
 for(const k of ["customRequirements","guarantees","defects"])if(!Array.isArray(r[k])||r[k].length>1000||r[k].some(v=>!obj(v)||!id(v.id))||new Set(r[k].map(v=>v.id)).size!==r[k].length)throw Error("Ungültige Protokollliste.");
 if(Object.values(r.results).some(v=>!obj(v)||(v.status!==undefined&&!Object.hasOwn(STATUS,v.status))))throw Error("Ungültige Prüfergebnisse.");
 if(r.source==="contract")fromContract(r.contract);else if(r.contract!==null)throw Error("Unklarer Vertragsbezug.");
 if(r.guarantees.some(g=>(g.target!==null&&g.target!==undefined&&!finite(g.target))||!["min","max"].includes(g.direction)))throw Error("Ungültige Garantiewerte.");
 return r;
}
export const metricLabel=g=>METRIC_LABEL[g.metric]??g.metric;
