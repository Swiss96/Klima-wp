import {newProject} from "./tender-state.mjs";
const c=(id,name,role,medium="water",extra={})=>({id,name,role,medium,maxPressureBarG:6,...extra});
const l=(circuitId,kw,inletC,outletC,extra={})=>({circuitId,kw,inletC,outletC,...extra});
const bp=(id,name,mode,loadPct,electricKw,lossKw,loads)=>({id,name,mode,loadPct,electricKw,lossKw,loads,balance:"closed",balanceBoundary:"Maschine inkl. interner elektrischer Verbraucher",balanceToleranceKw:0.1});
const g=(id,pointId,metric,target,circuitId=null)=>({id,pointId,metric,target,circuitId,boundary:circuitId?"Nutzleistung am Maschinenanschluss "+circuitId:"Maschine inkl. interner elektrischer Verbraucher",method:"Muster: stationäre Messung nach projektspezifisch freizugebendem Prüfplan",uncertaintyRule:"Muster: Bewertungsregel vor Beauftragung festlegen"});
const base=(type,name,reference)=>({...newProject(),type,name:"MUSTER – "+name,reference,revision:"M01",description:"Fiktive Planungsdaten zur Funktionsprüfung. Keine Herstellerwerte, keine thermodynamische Machbarkeitsbestätigung und keine normative Freigabe.",options:{indoor:true,glt:true}});
export function heatExample(){
 const p=base("heat","Hochtemperatur-Grosswärmepumpe","M-WP");
 p.circuits=[c("H01","Prozesswärme","heat","water",{maxPressureBarG:10}),c("S01","Abwärmequelle","source")];
 p.points=[bp("BP01","Nennlast 95 °C","heat",100,105,5,[l("H01",350,45,95),l("S01",250,25,15)]),bp("BP02","Teillast 75 °C","heat",50,48,3,[l("H01",175,40,75),l("S01",130,22,14)])];
 p.topology=[{feature:"transcritical",policy:"required",reason:"Muster: vorgegebener transkritischer Betriebsmodus"},{feature:"parallel",policy:"permitted"}];
 p.options.fat=true;
 p.guarantees=[g("G01","BP01","heatKw",350,"H01"),g("G02","BP01","cop",3.2),g("G03","BP01","electricKw",110),g("G04","BP02","heatKw",175,"H01"),g("G05","BP02","cop",3.5)];
 return p;
}
export function coldExample(){
 const p=base("cold","Wassergekühlter CO₂-Kaltwassersatz","M-KW");
 p.circuits=[c("C01","Kaltwasser","cold"),c("R01","Rückkühlkreis","rejection","glycol",{mediumSpec:"Propylenglykol, Muster: Massenanteil",concentrationPct:30})];
 p.points=[bp("BP01","Nennlast","cold",100,80,3,[l("C01",300,12,6),l("R01",377,25,35)]),bp("BP02","Teillast","cold",50,37,2,[l("C01",150,12,7),l("R01",185,22,30)])];
 p.options.redundancy=true;p.failureScenario="Muster: Ausfall einer Verdichtereinheit, gemeinsame Komponenten separat beurteilen";
 p.residualRequirements=[{pointId:"BP01",role:"cold",kw:150,scenario:"Ausfall einer Verdichtereinheit"}];
 p.topology=[{feature:"inverter",policy:"permitted"},{feature:"ejector",policy:"excluded",reason:"Fiktive projektspezifische Vorgabe"}];
 p.guarantees=[g("G01","BP01","coldKw",300,"C01"),g("G02","BP01","eer",3.6),g("G03","BP01","pressureDropKpa",45,"C01"),g("G04","BP02","coldKw",150,"C01")];
 return p;
}
export function energyExample(){
 const p=base("energy","Energiezentrale mit zwei Wärmeniveaus","M-EZ");
 p.circuits=[c("H01","Heizung","heat"),c("H02","Brauchwarmwasser","heat","water",{maxPressureBarG:10}),c("C01","Kaltwasser","cold"),c("S01","Externe Wärmequelle","source"),c("R01","Externe Wärmeabfuhr","rejection")];
 p.points=[bp("BP01","Kombinierte Nennlast","energy",100,65,5,[l("H01",160,35,65),l("H02",140,20,80),l("C01",240,12,6)]),bp("BP02","Nur Heizen","heat",50,55,5,[l("H01",150,35,65),l("S01",100,18,10)]),bp("BP03","Nur Kühlen","cold",50,40,3,[l("C01",120,12,6),l("R01",157,25,35)]),bp("BP04","Kombiniert mit Überschusswärme","energy",75,55,5,[l("H01",100,35,65),l("H02",50,20,80),l("C01",180,12,6),l("R01",80,25,35)])];
 p.options={...p.options,wr:true,gasDetection:true,ventilation:true};
 p.topology=[{feature:"receiver",policy:"permitted"},{feature:"parallel",policy:"permitted"},{feature:"iwt",policy:"permitted"}];
 p.guarantees=[g("G01","BP01","heatKw",160,"H01"),g("G02","BP01","heatKw",140,"H02"),g("G03","BP01","coldKw",240,"C01"),g("G04","BP01","ter",8),g("G05","BP02","cop",2.6),g("G06","BP03","eer",2.9),g("G07","BP04","heatKw",150)];
 return p;
}
export const EXAMPLES={heat:heatExample,cold:coldExample,energy:energyExample};
