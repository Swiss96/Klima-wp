// Public source pointers only, no reproduction of standards and no automatic applicability determination.
export const SOURCES=Object.freeze([
 {id:"N01",reference:"SN EN 378 (relevante Teile)",topic:"Sicherheit und Umweltschutz bei Kälteanlagen und Wärmepumpen",url:"https://www.svk-asf-atf.ch/fachwissen/merkblaetter-faq/"},
 {id:"N02",reference:"DGV, SR 930.114",topic:"Sicherheit und Inverkehrbringen von Druckgeräten",url:"https://www.seco.admin.ch/de/druckgeraete-einfache-druckbehaelter"},
 {id:"N03",reference:"DGVV, SR 832.312.12",topic:"Verwendung von Druckgeräten, Arbeitssicherheit",url:"https://www.bag.admin.ch/de/unfallverhuetung-rechtsgrundlagen"},
 {id:"N04",reference:"ChemRRV, SR 814.81",topic:"Kältemittel und Fachbewilligung; Anwendungsbereich prüfen",url:"https://www.bafu.admin.ch/de/fachbewilligung-fuer-den-umgang-mit-kaeltemitteln"},
 {id:"N05",reference:"SIA 108 / SIA 112",topic:"Projektphasen und Aufgabenabgrenzung; vertragliche Grundlage prüfen",url:"https://merkblatt.suissetec.ch/de-CH/PLAN232"}
].map(Object.freeze));
export const NORM_STATUS={open:"Zu prüfen",applicable:"Anwendbar",excluded:"Nicht anwendbar"};
export function defaultNorms(){return SOURCES.map(s=>({id:s.id,reference:s.reference,topic:s.topic,edition:"",status:"open",responsible:"",evidence:"",reason:""}));}
const present=v=>typeof v==="string"&&v.trim().length>0;
export function normIssues(rows){
 if(rows===undefined)return [];
 if(!Array.isArray(rows))return [{field:"normRegister",message:"Ungültiges Normenregister.",severity:"error"}];
 const issues=[],seen=new Set();
 for(const [i,r] of rows.entries()){
 const field="normRegister."+i;
 if(!r||typeof r!=="object"||typeof r.id!=="string"||seen.has(r.id)||!present(r.reference)||!Object.hasOwn(NORM_STATUS,r.status)){issues.push({field,message:"Ungültige oder doppelte Registerposition.",severity:"error"});continue;}seen.add(r.id);
 if(r.status==="open"||!present(r.responsible)||(r.status==="applicable"&&(!present(r.edition)||!present(r.evidence)))||(r.status==="excluded"&&!present(r.reason)))issues.push({field,message:r.reference+": Anwendbarkeit, Zuständigkeit, Ausgabe und Nachweis bzw. Ausschlussbegründung klären.",severity:"warning"});
 }
 if(!rows.length)issues.push({field:"normRegister",message:"Projektbezogenes Normenregister fehlt.",severity:"warning"});
 return issues;
}
