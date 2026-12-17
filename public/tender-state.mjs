import {defaultNorms} from "./tender-norms.mjs";
import {SCHEMA_VERSION} from "./tender-complex.mjs";
export const STEPS=["Projekt","Kreisläufe","Betriebspunkte","Anlagenkonzept","Garantien","Schnittstellen & GLT","Vorschau"];
export const TYPE={heat:"Grosswärmepumpe",cold:"Kälteanlage",energy:"Energiezentrale"};
export const ROLE={heat:"Nutzwärme",cold:"Nutzkälte",source:"Wärmequelle",rejection:"Wärmeabfuhr"};
export const MEDIUM={water:"Wasser",glycol:"Glykolgemisch",brine:"Sole",other:"Anderes Medium",air:"Luft"};
export const OPTIONS={wr:"Wärmerückgewinnung",oil:"Ölgeschmierte Verdichter",redundancy:"Definierte Restleistung bei Ausfall",fat:"Werksprüfung (FAT)",rejection:"Separate Wärmeabfuhr",defrost:"Abtauung erforderlich",pumps:"Pumpen im Lieferumfang",glt:"GLT-Schnittstelle",remote:"Fernzugriff",gasDetection:"Gasdetektion vorgesehen",ventilation:"Sicherheitsrelevante Lüftung vorgesehen"};
export const TOPOLOGY={receiver:"Mitteldrucksammler",parallel:"Parallelverdichtung",ejector:"Ejektoren",iwt:"Innerer Wärmeübertrager",staged:"Mehrstufige Verdichtung",inverter:"Drehzahlregelung",transcritical:"Transkritischer Betrieb"};
export const METRIC_LABEL={heatKw:"Heizleistung",coldKw:"Kälteleistung",electricKw:"Elektrische Wirkleistung",cop:"COP",eer:"EER",ter:"Gesamteffizienz (TER)",pressureDropKpa:"Hydraulischer Druckverlust",soundPowerDba:"Schallleistung"};
export const newProject=()=>({schemaVersion:SCHEMA_VERSION,name:"",reference:"",location:"",client:"",planner:"",revision:"",description:"",type:"energy",options:{},topology:[],circuits:[],points:[],guarantees:[],failureScenario:"",residualRequirements:[],partLoadRequirements:[],interfaceOverrides:{},gltOverrides:{},normRegister:defaultNorms()});
export function nextId(prefix,records){let i=1;const used=new Set(records.map(r=>r.id));while(used.has(prefix+String(i).padStart(2,"0")))i++;return prefix+String(i).padStart(2,"0");}
export function exampleProject(){
 const p=newProject();Object.assign(p,{name:"BEISPIEL – Energiezentrale",reference:"MUSTER",description:"Fiktives Projekt, keine zugesicherten Leistungsdaten.",options:{indoor:true,glt:true},topology:[{feature:"parallel",policy:"permitted"}],circuits:[{id:"H01",name:"Heizung",role:"heat",medium:"water",maxPressureBarG:6},{id:"H02",name:"Brauchwarmwasser",role:"heat",medium:"water",maxPressureBarG:10},{id:"C01",name:"Kälte",role:"cold",medium:"water",maxPressureBarG:6}],points:[{id:"BP01",name:"Kombinierter Betrieb",mode:"energy",loadPct:100,loads:[{circuitId:"H01",inletC:35,outletC:65,kw:160},{circuitId:"H02",inletC:20,outletC:80,kw:140},{circuitId:"C01",inletC:12,outletC:6,kw:240}],electricKw:65,lossKw:5,balance:"closed",balanceBoundary:"Gesamte Anlage",balanceToleranceKw:.1}],guarantees:[]});return p;
}
const obj=v=>v&&typeof v==="object"&&!Array.isArray(v);
export function parseProject(raw){
 if(typeof raw!=="string"||raw.length>2_000_000)throw Error("Projektdatei zu gross oder ungültig.");
 const p=JSON.parse(raw);
 if(!obj(p)||p.schemaVersion!==SCHEMA_VERSION||!Object.hasOwn(TYPE,p.type))throw Error("Unbekanntes Projektformat.");
 for(const k of ["circuits","points","guarantees","topology","residualRequirements"])if(!Array.isArray(p[k])||p[k].length>300||p[k].some(v=>!obj(v)))throw Error("Ungültige Projektliste: "+k);
 if(p.partLoadRequirements!==undefined&&(!Array.isArray(p.partLoadRequirements)||p.partLoadRequirements.length>50||p.partLoadRequirements.some(v=>!obj(v))))throw Error("Ungültige Teillastvorgaben.");
 if(p.points.some(b=>b.simulation!==undefined&&(!obj(b.simulation)||!obj(b.simulation.input)||!obj(b.simulation.result)||!Array.isArray(b.simulation.originalLoads)||b.simulation.originalLoads.length>300||b.simulation.originalLoads.some(l=>!obj(l)))))throw Error("Ungültige Simulationsreferenz.");
 if(p.points.some(b=>!Array.isArray(b.loads)||b.loads.length>300||b.loads.some(l=>!obj(l))))throw Error("Ungültige Betriebspunktdaten.");
 for(const k of ["options","interfaceOverrides","gltOverrides"])if(p[k]!=null&&!obj(p[k]))throw Error("Ungültige Projektoptionen.");
 for(const k of ["interfaceOverrides","gltOverrides"])if(Object.values(p[k]??{}).some(v=>!obj(v)))throw Error("Ungültige Schnittstellendaten.");
 if(p.normRegister!==undefined&&(!Array.isArray(p.normRegister)||p.normRegister.length>300||p.normRegister.some(v=>!obj(v)||typeof v.id!=="string")))throw Error("Ungültiges Normenregister.");
 const ids=[p.circuits,p.points,p.guarantees];for(const group of ids){const seen=new Set();for(const v of group){if(typeof v.id!=="string"||!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(v.id)||seen.has(v.id)||["__proto__","constructor","prototype"].includes(v.id))throw Error("Ungültige oder doppelte ID.");seen.add(v.id);}}
 return {...newProject(),...p,options:p.options??{},interfaceOverrides:p.interfaceOverrides??{},gltOverrides:p.gltOverrides??{}};
}
export function removeCircuit(p,id){p.circuits=p.circuits.filter(c=>c.id!==id);for(const b of p.points)b.loads=b.loads.filter(l=>l.circuitId!==id);p.guarantees=p.guarantees.filter(g=>g.circuitId!==id);const key=encodeURIComponent(id).replace(/\./g,"%2E");delete p.interfaceOverrides?.["IF-H-"+key];for(const prefix of ["T-IN-","T-OUT-","Q-","FLOW-"])delete p.gltOverrides?.[prefix+key];}
export function removePoint(p,id){p.points=p.points.filter(b=>b.id!==id);p.guarantees=p.guarantees.filter(g=>g.pointId!==id);p.residualRequirements=p.residualRequirements.filter(r=>r.pointId!==id);p.partLoadRequirements=(p.partLoadRequirements??[]).filter(r=>r.pointId!==id);}
