import {calculate} from "./co2-planner.mjs";
export const MODES={heat:"Wärmepumpe",cold:"Kälteanlage",energy:"Energiezentrale"};
export const STORAGE="kwp-app-planning-v1";
export const STEPS=["Leistung","Füllmenge","Aufstellungsart","Zugang","Geschoss","Tiefstes Geschoss","Vertiefungen","Raumgrösse","Schutzmassnahmen","Checkliste"];
export const positive=v=>typeof v!=="boolean"&&String(v??"").trim()!==""&&Number.isFinite(Number(v))&&Number(v)>0;
export function fresh(mode="heat"){return {version:1,mode:Object.hasOwn(MODES,mode)?mode:"heat",step:0,fields:{heatKw:"",manufacturerChargeKg:"",hdTargetBarG:"120",mediumPressure:"UNKNOWN",location:"",access:"",level:"",lowPoints:"UNKNOWN",roomAreaM2:"",roomHeightM:"",netVolumeM3:"",largestCircuitKg:""},chargeChoice:"",lowest:"",lowAnswered:false,selected:[],checks:{},status:"draft"};}
export function result(s){return calculate({...s.fields,application:s.mode==="cold"?"CHILLER":"HEAT_PUMP"},s.selected);}
export function change(s,key,value){if(s.fields[key]!==value){s.fields[key]=value;s.selected=[];s.checks={};s.status="draft";}}
export function validStep(s,n){
 const f=s.fields;
 if(n===0)return positive(f.heatKw)&&Number(f.heatKw)<=100000;
 if(n===1)return s.chargeChoice==="estimate"||s.chargeChoice==="actual"&&positive(f.manufacturerChargeKg);
 if(n===2)return ["MACHINERY_ROOM","OTHER_INDOOR","OUTDOOR","ENCLOSURE","UNKNOWN"].includes(f.location);
 if(n===3)return !!f.access;
 if(n===4)return !!f.level;
 if(n===5)return ["YES","NO","UNKNOWN"].includes(s.lowest);
 if(n===6)return s.lowAnswered===true;
 if(n===7)return f.location==="OUTDOOR"||f.location==="UNKNOWN"||f.location==="ENCLOSURE"||s.geometryUnknown===true||positive(f.roomAreaM2)&&positive(f.roomHeightM)&&(!f.netVolumeM3||positive(f.netVolumeM3)&&Number(f.netVolumeM3)<=Number(f.roomAreaM2)*Number(f.roomHeightM))&&(!f.largestCircuitKg||positive(f.largestCircuitKg)&&Number(f.largestCircuitKg)<=result(s).pressure.charge.planningScenarioKg);
 return true;
}
export function checklist(s,r=result(s)){
 const machinery=s.fields.location==="MACHINERY_ROOM",indoor=r.site.indoor,rows=r.rows;
 const items=rows.map(m=>({id:m.id,title:m.label,note:m.note,icon:m.id==="VENTILATION"?"fan":m.id==="GAS_DETECTION"?"sensor":m.id==="ALARM"?"alarm":"document",required:m.required,planned:m.planned}));
 const add=(id,title,note,icon)=>items.push({id,title,note,icon,required:false,planned:false});
 if(indoor){add("door","Raumabtrennung und Türen","Bei erforderlicher gasdichter Abtrennung Tür, Anschlüsse und Durchführungen gemeinsam mit dem Architekten spezifizieren; Feuerwiderstand, Öffnungsrichtung und Selbstschliessung fachlich prüfen.","door");add("escape","Fluchtwege und Zutritt","Fluchtweg, Notausgang, Zugangsbeschränkung und Türöffnung prüfen.","escape");}
 if(machinery){add("switch","Notbetätigung und Not-Halt","Bedienstellen innen und aussen, sichere Anlagenreaktion und Kennzeichnung festlegen.","switch");add("supply","Unabhängige Schutzfunktionen","Versorgung, Alarmweiterleitung, Lüftung und Notbeleuchtung abstimmen.","alarm");}
 add("low","Tiefer liegende Bereiche","Schächte, Gruben, tiefstes Geschoss, Ausbreitungswege und Rettungskonzept klären.","low");
 add("relief","Druckentlastung und Abblaseleitung","Herstellerdaten, sichere Ableitung, Druckverlust und Trockeneisbildung fachlich nachweisen.","relief");
 add("hydraulic","Wärmeträger und Druckübertritt","Alle Wärmeübertrager sowie mögliche CO₂-Freisetzung über Wasser-/Solekreise prüfen.","pipe");
 add("pressure","Druckgeräte und Herstellerunterlagen","PS/TS, Volumen/DN, Druckgerätekategorie und Schutzkonzept je Druckraum bestätigen.","document");
 add("risk","Risikobeurteilung und offene Normenfragen","Projektbezogene EN-378-Beurteilung, anwendbare Vorschriften, Herstellerunterlagen und Verantwortlichkeiten bestätigen.","document");
 return items;
}
export function summary(s,r=result(s)){
 return {version:1,mode:s.mode,powerKw:Number(s.fields.heatKw)||null,chargeKg:r.pressure.charge.planningScenarioKg,chargeSource:s.chargeChoice,location:s.fields.location,access:s.fields.access,level:s.fields.level,lowest:s.lowest,lowPoints:s.fields.lowPoints,roomVolumeM3:r.site.volumeUsedM3,referenceKg:r.limit.roomPracticalReferenceKg,systemMassKg:r.limit.massKg,eligibility:r.eligibility.status,measures:r.rows.map(m=>({id:m.id,label:m.label,required:m.required,planned:m.planned})),checklist:checklist(s,r).map(c=>({id:c.id,title:c.title,note:c.note,required:c.required,planned:c.planned,status:s.checks[c.id]??"open"})),open:[...r.issues,...r.missing,...r.open.map(x=>"Einplanen: "+x.label)],status:s.status,notice:"Vorplanungsnotiz, keine abschliessende EN-378-Beurteilung oder Sicherheitsfreigabe."};
}
export function simulatorUrl(s){const p=new URLSearchParams({mode:s.mode});if(positive(s.fields.heatKw)&&Number(s.fields.heatKw)<=100000)p.set("power",String(Number(s.fields.heatKw)));return "/co2-kreisprozess-simulator?"+p;}
