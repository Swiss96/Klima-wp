// Generated snapshot of KLIMA-WP ERP engineering modules at d44515dbf5a53d75f8928e098e1b3f4c3b59a91e.
// Browser-only. Keep rules synchronized; do not edit calculations independently.
// planner-pressure.mjs
const planner_pressure=(()=>{

// Planning intake and preferred pressure classes only. Not confirmed equipment PS.
const plannerRuleVersion="2026-12-06-pressure-classes-v5";
function parse(v){const s=String(v??"").trim().replace(",",".");return /^-?\d{1,6}(?:\.\d{1,3})?$/.test(s)?Number(s):null;}
function assessPlannerConditions(input={}){
 const issues=[],missing=[];
 const application=input.application??"HEAT_PUMP";
 if(!["HEAT_PUMP","CHILLER"].includes(application))issues.push("Anwendung auswählen.");
 const hd=input.hdTargetBarG??120;
 if(![120,130].includes(hd))issues.push("HD-Druckstufe: 120 oder 130 bar(g).");
 const mediumPressure=input.mediumPressure??"UNKNOWN";
 if(!["YES","NO","UNKNOWN"].includes(mediumPressure))issues.push("Mitteldruckkonzept prüfen.");
 const zones=[{id:"HD",targetPSBarG:[120,130].includes(hd)?hd:null,applicability:"YES",verified:false},{id:"MD",targetPSBarG:80,applicability:mediumPressure,verified:false},{id:"ND",targetPSBarG:80,applicability:"YES",verified:false}];
 const designInputs={};
 const designIssues=[];
 for(const key of ["primaryVL","primaryRL","secondaryVL","secondaryRL","heatKw"]){
  const raw=String(input[key]??"").trim();const n=parse(raw);designInputs[key]=n;
  if(raw&&n===null)designIssues.push(key+": ungültige Zahl");
 }
 if(designInputs.heatKw!==null&&designInputs.heatKw<=0)designIssues.push("Leistung muss positiv sein.");
 const manufacturerRaw=String(input.manufacturerChargeKg??"").trim();
 const manufacturerCharge=parse(manufacturerRaw);
 const chargeValid=manufacturerCharge!==null&&manufacturerCharge>0;
 const chargeIssues=manufacturerRaw&&!chargeValid?["Herstellerfüllmenge muss positiv sein."]:[];
 const power=designInputs.heatKw;
 const estimate=power!==null&&power>0?Math.ceil(power*0.5):null;
 const elevated=power!==null&&power>0?Math.ceil(power*1.2):null;
 const charge={estimatedKg:estimate,elevatedScenarioKg:elevated,manufacturerKg:chargeValid?manufacturerCharge:null,planningScenarioKg:manufacturerRaw?(chargeValid?manufacturerCharge:null):elevated,source:manufacturerRaw?(chargeValid?"MANUFACTURER_INPUT":"INVALID"):(elevated===null?"OPEN":"ESTIMATE"),verified:false,upperBoundGuaranteed:false,applicationValidated:false,issues:chargeIssues};
 const {primaryVL,primaryRL,secondaryVL,secondaryRL}=designInputs;
 if(primaryVL!==null&&primaryRL!==null&&(application==="HEAT_PUMP"?primaryVL<=primaryRL:primaryVL>=primaryRL))designIssues.push("Primärseitige Temperaturspreizung prüfen.");
 if(secondaryVL!==null&&secondaryRL!==null&&(application==="HEAT_PUMP"?secondaryVL<=secondaryRL:secondaryVL>=secondaryRL))designIssues.push("Sekundärseitige Temperaturspreizung prüfen.");
 return {version:plannerRuleVersion,status:issues.length?"OPEN":"PRESSURE_CLASS_PROPOSAL",approval:false,category:null,application,refrigerant:"R744",zones,issues,missing,designInputs,charge,designIssues,designStatus:designIssues.length?"CHECK":Object.values(designInputs).every(x=>x!==null)?"CAPTURED":"OPTIONAL_INCOMPLETE",maximumWorkingPressure:null,designPS:null,engineeringOpen:["Komponenten und Druckräume den Druckzonen zuordnen.","Hersteller-PS und TS, Volumen bzw. DN und Fluidzuordnung bestätigen.","Druckgerätekategorie je Druckraum und Baugruppenbewertung bestimmen.","Betriebsgrenzen und Stillstandsdruck bei maximaler Temperatur, Druckausgleich und Stromausfall je Druckraum nachweisen.","Druckbegrenzung und Druckentlastung nach SN EN 378-2 und SN EN ISO 24664:2025 prüfen; eingeschlossene Flüssigkeit und sämtliche Druckquellen berücksichtigen.","Hersteller-Nachweis für Ventilkapazität, Leitungsverluste, Gegendruck und sichere Ableitung ohne Trockeneisblockade anfordern."]};
}

return {plannerRuleVersion,assessPlannerConditions};
})();

// planner-site.mjs
const planner_site=(()=>{

// Geometry and full-charge mass/volume screening only. No normative limits, gas dispersion or safety approval.
const siteRuleVersion="2026-12-04-site-v1";
const locations=["OUTDOOR","MACHINERY_ROOM","OTHER_INDOOR","ENCLOSURE"];
const accesses=["PUBLIC","RESTRICTED","SPECIALISTS"];
const levels=["BELOW","GROUND","ABOVE"];
const three=["YES","NO","UNKNOWN"];
function positive(v){const s=String(v??"").trim().replace(",",".");if(!/^\d{1,7}(?:\.\d{1,3})?$/.test(s))return null;const n=Number(s);return n>0?n:null;}
function assessPlannerSite(input={},charge={}){
 const location=input.location??"",access=input.access??"",level=input.level??"",lowPoints=input.lowPoints??"UNKNOWN";
 const indoor=["MACHINERY_ROOM","OTHER_INDOOR","ENCLOSURE"].includes(location);
 const missing=[],issues=[],actions=[];
 if(!locations.includes(location))missing.push("Aufstellungsart wählen.");
 if(!accesses.includes(access))missing.push("Zugang klären.");
 if(!levels.includes(level))missing.push("Geschoss klären.");
 if(!three.includes(lowPoints))issues.push("Angabe zu Vertiefungen ungültig.");
 else if(lowPoints==="UNKNOWN")missing.push("Vertiefungen, Schächte oder tiefer liegende Bereiche klären.");
 const mass=typeof charge.planningScenarioKg==="number"&&Number.isFinite(charge.planningScenarioKg)&&charge.planningScenarioKg>0&&["ESTIMATE","MANUFACTURER_INPUT"].includes(charge.source)?charge.planningScenarioKg:null;
 if(mass===null)missing.push("Füllmenge oder Leistung ergänzen.");
 const area=indoor?positive(input.roomAreaM2):null,height=indoor?positive(input.roomHeightM):null;
 const netRaw=indoor?String(input.netVolumeM3??"").trim():"";
 const net=netRaw?positive(netRaw):null;
 const gross=area!==null&&height!==null?area*height:null;
 if(indoor&&gross===null){if(area===null)missing.push("Raumfläche ergänzen.");if(height===null)missing.push("Raumhöhe ergänzen.");}
 if(netRaw&&net===null)issues.push("Freies Raumvolumen muss positiv sein.");
 if(net!==null&&gross!==null&&net>gross+1e-9)issues.push("Freies Raumvolumen kann nicht grösser als das geometrische Raumvolumen sein.");
 const effective=indoor&&gross!==null&&!issues.length?(netRaw?net:gross):null;
 const ratio=effective!==null&&mass!==null?mass/effective:null;
 if(indoor){
  actions.push("Aufstellung, Raumabgrenzung, Zugang und anwendbare Füllmengengrenzen nach SN EN 378 fachlich beurteilen.","Gaswarnung, Alarmierung, Lüftung / Notlüftung und sichere Fortluft fachlich auslegen.","Fluchtwege, Zutrittsregeln und Abblaseleitungen abstimmen.");
  if(!netRaw)actions.push("Freies Raumvolumen und mögliche verbundene Räume vor der Detailprüfung bestätigen.");
  if(location==="OTHER_INDOOR")actions.push("Personenbelegung und erforderliche Trennung zum Maschinenraum prüfen.");
  if(location==="ENCLOSURE")actions.push("Gehäuse, Lüftung und Zugänglichkeit prüfen; nicht automatisch als Aussenaufstellung behandeln.");
 }else if(location==="OUTDOOR"){
  actions.push("Freie Luftzirkulation, Ansaugöffnungen, Türen, Lichtschächte, Abblaseorte und Personenbereiche prüfen.");
 }
 if(access==="PUBLIC"||access==="RESTRICTED")actions.push("Zutritts- und Personenschutzkonzept prüfen.");
 if(level==="BELOW"||lowPoints==="YES"||lowPoints==="UNKNOWN")actions.push("CO₂-Ansammlung in tiefer liegenden Bereichen sowie sichere Ableitung und Rettungskonzept abklären.");
 if(mass!==null)actions.push("Gesamtfüllmenge, verbundene Kreise und tatsächlich freisetzbare Menge bestätigen.");
 return {version:siteRuleVersion,status:issues.length||missing.length?"OPEN":"PRELIMINARY_ONLY",approval:false,location,indoor,access,level,lowPoints,chargeKg:mass,chargeSource:mass===null?"OPEN":charge.source,volumeGrossM3:gross,volumeUsedM3:effective,volumeBasis:effective===null?null:netRaw?"ENTERED_FREE_VOLUME":"GEOMETRIC_VOLUME",massPerVolumeKgM3:ratio,missing,issues,actions:[...new Set(actions)],normativeAssessment:"NOT_PERFORMED",ventilationSizing:null,alarmSetpoints:null,allowedChargeKg:null};
}

return {siteRuleVersion,assessPlannerSite};
})();

// planner-charge-limit.mjs
const planner_charge_limit=(()=>{

// R744-only preliminary Annex C.1 planning, not a complete EN 378 rule engine.
// SVK FAQ March 2025 (questions 1, 6–9), BFS 01.02.2023, Daikin 4P605460-1B 2024.12 pp.62–65.
// Distinguish location class, charge reference, and per-room detection check.
const chargeLimitRuleVersion="2026-12-06-c1-preview-v3";
const positive=n=>typeof n==="number"&&Number.isFinite(n)&&n>0;
function parse(v){const s=String(v??"").trim().replace(",",".");return /^\d{1,7}(?:\.\d{1,3})?$/.test(s)&&Number(s)>0?Number(s):null;}
function assessChargeLimit(site={},input={}){
 const issues=[],actions=[];
 const arrangement=input.arrangement??"UNKNOWN";
 const accessMap={PUBLIC:"a",RESTRICTED:"b",SPECIALISTS:"c"};
 const siteAccessClass=accessMap[site.access]??null;
 const location=site.location??"";
 let locationClass=null;
 if(arrangement==="ALL_MACHINERY_OR_OUTDOOR"&&["MACHINERY_ROOM","OUTDOOR"].includes(location)){
  if(location==="MACHINERY_ROOM"&&siteAccessClass!=="c")issues.push("Maschinenraum: Zugang nur für unterwiesene/befugte Personen vorsehen.");
  else locationClass="III";
 }else if(arrangement==="COMPRESSORS_VESSELS_OUTSIDE_OCCUPIED"&&["MACHINERY_ROOM","OUTDOOR"].includes(location)){
  if(location==="MACHINERY_ROOM"&&siteAccessClass!=="c")issues.push("Maschinenraum: Zugang nur für unterwiesene/befugte Personen vorsehen.");
  else locationClass="II";
 }
 else if(arrangement==="MECHANICAL_IN_OCCUPIED"&&location==="OTHER_INDOOR")locationClass="I";
 else if(arrangement==="VENTILATED_ENCLOSURE"&&location==="ENCLOSURE")locationClass="IV";
 else if(arrangement!=="UNKNOWN")issues.push("Aufstellungsart und Anordnung der kältemittelführenden Teile abgleichen.");
 const accessClass=locationClass==="II"?accessMap[input.occupiedAccess]??null:locationClass==="I"&&input.occupiedAccess!==undefined?accessMap[input.occupiedAccess]??null:siteAccessClass;
 const occupiedLevel=locationClass==="II"?input.occupiedLevel??"":input.occupiedLevel??site.level??"";
 const raw=String(input.smallestOccupiedVolumeM3??"").trim(),occupied=raw?parse(raw):null;
 if(raw&&!occupied)issues.push("Volumen des kleinsten relevanten Personenaufenthaltsraums muss positiv sein.");
 const total=positive(site.chargeKg)?site.chargeKg:null;
 const circuitRaw=String(input.largestCircuitKg??"").trim(),circuit=circuitRaw?parse(circuitRaw):null;
 if(circuitRaw&&!circuit)issues.push("Füllmenge des massgebenden unabhängigen Systems muss positiv sein.");
 if(circuit!==null&&total!==null&&circuit>total)issues.push("Systemfüllmenge übersteigt Gesamtfüllmenge.");
 const mass=circuitRaw?(circuit!==null&&total!==null&&circuit<=total?circuit:null):total;
 const validGeometry=!(site.issues??[]).length;
 const roomVolume=validGeometry&&positive(site.volumeUsedM3)?site.volumeUsedM3:null;
 const ref=occupied!==null?occupied/10:null; // 0.1 kg/m³ reference; not universally applicable
 const rcl=occupied!==null?occupied*0.072:null;
 const roomRatio=roomVolume!==null&&mass!==null?mass/roomVolume:null;
 const detection=site.indoor===true&&roomRatio!==null&&mass>Number((roomVolume/10).toFixed(9))?"PLAN_REQUIRED_IF_SCENARIO_CONFIRMED":"REVIEW_REQUIRED";
 let limitStatus="REVIEW_REQUIRED";
 if(locationClass==="III"&&!issues.length)limitStatus="NO_FIXED_C1_TOXICITY_CAP_IF_CLASS_III_CONFIRMED";
 else if(["I","II"].includes(locationClass)&&!issues.length){
  // Type A toxicity screening from AREA 2019 p.13; current SN text requires independent confirmation.
  const restricted=accessClass==="b"||accessClass==="c";
  const restrictedFloor=occupiedLevel==="BELOW"||(occupiedLevel==="ABOVE"&&input.occupiedEmergencyExit==="NO");
  if(accessClass==="a"||(locationClass==="I"&&restricted&&restrictedFloor)){if(ref!==null)limitStatus="C1_BASE_REFERENCE_ONLY";}
  else if(restricted&&(locationClass==="II"||(locationClass==="I"&&(occupiedLevel==="GROUND"||(occupiedLevel==="ABOVE"&&input.occupiedEmergencyExit==="YES")))))limitStatus="C1_NO_FIXED_TOXICITY_CAP_REFERENCE_ONLY";
 }
 if(locationClass==="II"&&accessClass===null)actions.push("Zugang des massgebenden Aufenthaltsraums getrennt vom Maschinenraum angeben.");
 if(locationClass==="I"&&["b","c"].includes(accessClass)&&!["GROUND","BELOW"].includes(occupiedLevel)&&!(occupiedLevel==="ABOVE"&&["YES","NO"].includes(input.occupiedEmergencyExit)))actions.push("Geschoss und Notausgang des massgebenden Aufenthaltsraums klären.");
 if(limitStatus==="C1_NO_FIXED_TOXICITY_CAP_REFERENCE_ONLY")actions.push("C.1-A-Toxizitätstabelle: in dieser bedingten Konstellation keine feste Obergrenze. Raumüberwachung und Schutzkonzept bleiben separat zu prüfen.");
 if(locationClass==="III")actions.push("Alle kältemittelführenden Teile und mögliche Freisetzungswege bestätigen; Anforderungen EN 378-3 für Maschinenraum oder Freiluft erfüllen.");
 if(["I","II"].includes(locationClass))actions.push("Kleinsten umschlossenen relevanten Personenaufenthaltsraum und dessen tatsächliche Zugangskategorie bestimmen. Tabelle C.1 samt Sonderfällen und gegebenenfalls C.3 fachlich prüfen.");
 if(locationClass==="IV")actions.push("Normgerechtes belüftetes Gehäuse nach EN 378-2/3, Hersteller-Füllmengengrenze und zugrunde liegenden Standort gesondert prüfen.");
 if(locationClass===null)actions.push("Anordnung sämtlicher kältemittelführender Teile klären.");
 if(detection==="PLAN_REQUIRED_IF_SCENARIO_CONFIRMED")actions.push("Bei bestätigtem Szenario mit möglicher Überschreitung des praktischen Grenzwerts: Gasdetektion und mindestens Alarm vorsehen; Notlüftung/Abschaltung fachlich abstimmen.");
 else actions.push("Detektionsbedarf für jeden Raum mit möglicher Freisetzung prüfen; keine automatische Befreiung.");
 actions.push("SVK: für Sicherheit den kritischen unabhängigen Kältekreis betrachten; Gesamtfüllmenge separat für ChemRRV prüfen. Keine pauschale Anwendung von C.3 auf Systeme.");
 return {version:chargeLimitRuleVersion,locationClass,accessClass,siteAccessClass,occupiedLevel,limitStatus,allowedChargeKg:null,approval:false,referenceKg:ref,rclReferenceKg:rcl,roomPracticalReferenceKg:roomVolume===null?null:roomVolume/10,roomRatio,massKg:mass,massBasis:circuitRaw?"SYSTEM_INPUT":"TOTAL_SCENARIO",detection,issues,actions};
}

return {chargeLimitRuleVersion,assessChargeLimit};
})();

// planner-site-protection.mjs
const planner_site_protection=(()=>{

// Internal reference calculations based on published excerpts of EN 378-3:2016+A1:2020
// (Swiss designation SN EN 378-3+A1:2021), 5.13.2 and 5.13.4.
// Not a verified normative decision engine. No automatic alarm settings or equipment approval.
const protectionRuleVersion="2026-12-04-reference-v2";
const r744Reference=Object.freeze({atelOdlKgM3:0.072,practicalLimitKgM3:0.1,halfAtelOdlKgM3:0.036});
const positive=n=>typeof n==="number"&&Number.isFinite(n)&&n>0;
function parse(v){const s=String(v??"").trim().replace(",",".");return /^\d{1,7}(?:\.\d{1,3})?$/.test(s)&&Number(s)>0?Number(s):null;}
function assessSiteProtection(site={},input={}){
 const issues=[],actions=[];
 const machinery=site.location==="MACHINERY_ROOM";
 const indoor=site.indoor===true;
 const total=positive(site.chargeKg)?site.chargeKg:null;
 const gross=positive(site.volumeGrossM3)?site.volumeGrossM3:null;
 const ratio=positive(site.massPerVolumeKgM3)?site.massPerVolumeKgM3:null;
 const raw=String(input.largestCircuitKg??"").trim();
 const entered=raw?parse(raw):null;
 if(raw&&!entered)issues.push("Füllmenge des grössten Systems muss positiv sein.");
 if(entered!==null&&total!==null&&entered>total)issues.push("Grösstes System übersteigt erfasste Gesamtfüllmenge. Füllmengen prüfen.");
 const mass=issues.length?null:raw?entered:total;
 const massBasis=mass===null?"OPEN":raw?"LARGEST_SYSTEM_INPUT":"TOTAL_CHARGE_SCENARIO";
 const geometryOK=gross!==null&&!(site.issues??[]).length;
 const roundUp=n=>Math.ceil(n);
 // Conservative internal allowance, not the normative minimum or a selected fan.
 const formula=mass===null?null:roundUp(0.014*3600*Math.pow(mass,2/3));
 const airChanges=geometryOK?roundUp(15*gross):null;
 const planning=machinery&&formula!==null&&airChanges!==null&&total!==null&&!issues.length?100*Math.ceil(Math.max(formula,airChanges)/100):null;
 const ventilation=machinery?{normalOccupiedM3h:geometryOK?roundUp(4*gross):null,
 emergencyFormulaM3h:formula,emergency15AchM3h:airChanges,
 emergencyPlanningM3h:planning,planningBasis:"MAX_REFERENCE_ROUND_UP_100",selectedM3h:null,massKg:mass,massBasis,volumeBasis:"GEOMETRIC_VOLUME",verified:false}:null;
 if(machinery){
  actions.push("Unabhängige mechanische Lüftung, ausreichende Aussenluft und sichere Fortluft planen.","Notlüftung: Bedienmöglichkeit innen und aussen; Ansteuerung über erforderliche Gasdetektion prüfen.","Luftführung entsprechend CO₂-Ausbreitung, Totzonen und Vertiefungen beurteilen.","Fluchtwege, Zugang, Warnung und Abschaltkonzept mit Hersteller und Fachplaner abstimmen.");
 }else if(indoor){actions.push("Aufstellungs- und Zugangsklasse, Raumabgrenzung und Anwendbarkeit EN 378-1/3 prüfen. Maschinenraumformel hier nicht pauschal anwenden.");}
 else if(site.location==="OUTDOOR"){actions.push("Aussenaufstellung: Ansaugöffnungen, Vertiefungen, Personenzugang und Abblaseorte prüfen. Kein pauschaler Verzicht auf Gasdetektion.");}
 if(machinery&&!raw&&mass!==null)actions.push("Gesamtfüllmenge als vorläufiges Szenario verwendet. Füllmenge des grössten betroffenen Systems bestätigen.");
 if(machinery&&raw&&total===null)actions.push("Eingabe des grössten Systems und Gesamtfüllmenge abgleichen.");
 const referenceComparison=ratio===null?"OPEN":ratio>r744Reference.atelOdlKgM3?"ABOVE_REFERENCE":ratio===r744Reference.atelOdlKgM3?"AT_REFERENCE":"BELOW_REFERENCE";
 if(indoor&&ratio!==null&&ratio>=r744Reference.atelOdlKgM3)actions.push("Rechnerische Massenbelastung erreicht/überschreitet ATEL/ODL: CO₂-Gasdetektion und Schutzkonzept vordringlich fachlich klären.");
 else if(indoor)actions.push("Gasdetektion und Schutzkonzept fachlich klären; ein niedriger Raumquotient ist kein Verzichtsnachweis.");
 return {version:protectionRuleVersion,approval:false,status:issues.length?"OPEN":"REFERENCE_ONLY",ventilation,referenceComparison,reference:r744Reference,gasDetection:"REVIEW_REQUIRED",alarmSetpoints:null,requiredDetectorCount:null,allowedChargeKg:null,issues,actions,source:"SN EN 378-3+A1:2021 / EN 378-3:2016+A1:2020, 5.13.2–5.13.4; Danfoss AB272556000550en-000201 (06/2025), Annex II"};
}

return {protectionRuleVersion,r744Reference,assessSiteProtection};
})();

// planner-suva-review.mjs
const planner_suva_review=(()=>{

// Suva 66139.D, 01.12.2025, tables 1/2, sections 3.3.1.1, 3.4, 4.2.
// Separate occupational safety screening, not a substitute for EN 378.
const suvaReviewVersion="2026-12-05-suva-66139-v2";
function assessSuvaReview(site,limit){
 const base={version:suvaReviewVersion,approval:false,gasWarning:false,emergencyVentilation:false,ratio:null,scope:"REVIEW",triggers:[],actions:[]};
 // Deliberately restrict automated checks to class III machinery rooms, access c.
 // Outdoor sites, enclosures, other access and indirect release routes need separate review.
 if(site.location!=="MACHINERY_ROOM"||limit.locationClass!=="III"||limit.siteAccessClass!=="c")return {...base,scope:"SEPARATE_REVIEW"};
 const mass=limit.massKg,vol=site.volumeUsedM3;
 const validMass=Number.isFinite(mass)&&mass>0&&!(limit.issues??[]).length;
 const validVolume=Number.isFinite(vol)&&vol>0&&!(site.issues??[]).length;
 const ratio=validMass&&validVolume?mass/vol:null;
 const massTrigger=validMass&&mass>25;
 const plTrigger=ratio!==null&&mass>Number((vol*.1).toFixed(9));
 const halfTrigger=ratio!==null&&mass>=Number((vol*.036).toFixed(9));
 const scoped=massTrigger||plTrigger;
 const triggers=[];
 if(massTrigger)triggers.push("Systemfüllmenge über 25 kg");
 if(plTrigger)triggers.push("PL-Referenz 0,1 kg/m³ überschritten");
 if(halfTrigger)triggers.push("50 % ATEL/ODL (0,036 kg/m³) erreicht oder überschritten");
 const gasWarning=scoped;
 const emergencyVentilation=scoped; // Outside Table 1 scope, half-ATEL triggers a separate ventilation review, never a waiver.
 const actions=scoped?["CO₂-spezifische Gasdetektion und mechanische Notlüftung einplanen; Sauerstoffmangelmessung ist kein Ersatz.","Alarm, Gaswarnanlage, Ventilator und Notbeleuchtung unabhängig versorgen und bei Alarm funktionsfähig halten.","Bei nicht redundanter ausgefallener Gaswarnanlage Alarmmassnahmen vorsehen; defekten Ventilator unverzüglich instand setzen.","Gaswarntechnik, Lüfter und Alarmgeber mindestens jährlich nach Herstellervorgaben prüfen bzw. kalibrieren.","Alarmwert am Arbeitsplatz: tieferer Wert aus MAK und 50 % ATEL/ODL; konkrete Einstellung fachlich bestätigen.","Bei kombinierter Gaswarn- und Brandmeldeanlage die Priorisierung der Massnahmen beschreiben und begründen. Keine pauschale Vorrangregel."]:halfTrigger?["50 % ATEL/ODL erreicht: mechanische Notlüftung vordringlich prüfen (Suva 66139.D, 3.3.1.1 b). Auch unterhalb der Füllmengenschwelle ist keine Befreiung nachgewiesen; Geltungsbereich und EN 378 separat bestätigen."]:["Geltungsbereich, Detektions- und Lüftungspflicht fachlich klären; keine automatische Befreiung."];
 return {...base,ratio,scope:scoped?"SCREEN_TRIGGERED":!validMass||!validVolume?"INPUT_OPEN":halfTrigger?"HALF_ATEL_REVIEW":"NO_TRIGGER_ESTABLISHED",gasWarning,emergencyVentilation,triggers,actions};
}

return {suvaReviewVersion,assessSuvaReview};
})();

// planner-lowest-floor.mjs
const planner_lowest_floor=(()=>{

// Conditional C.3.2.4 screening; SVK FAQ March 2025 Q9.
// No assumption that the current project is the largest system in the building.
const parse=v=>{const s=String(v??"").trim().replace(",",".");return /^\d{1,7}(?:\.\d{1,3})?$/.test(s)&&Number(s)>0?Number(s):null;};
function assessLowestFloor(limit,input={}){
 const base={approval:false,verified:false,referenceConcentrationKgM3:.074};
 const rawVolume=String(input.buildingLowestFloorVolumeM3??"").trim();
 const rawMass=String(input.buildingMaxSystemKg??"").trim();
 const volume=parse(rawVolume),mass=parse(rawMass);
 if((rawVolume&&!volume)||(rawMass&&!mass))return {...base,status:"INVALID",volume,mass,reason:"Gebäudefüllmenge und Geschossvolumen müssen positiv sein."};
 if(mass!==null&&limit.massKg!==null&&Number.isFinite(limit.massKg)&&mass<limit.massKg)return {...base,status:"INVALID",volume,mass,reason:"Grösstes System im Gebäude darf nicht kleiner als das erfasste massgebende Projektsystem sein."};
 if(volume===null||mass===null)return {...base,status:"OPEN",volume,mass};
 const referenceKg=Number((volume*.074).toFixed(9));
 return {...base,status:mass>referenceKg?"ABOVE":mass===referenceKg?"AT":"BELOW",volume,mass,referenceKg,excessKg:Math.max(0,mass-referenceKg),ratioKgM3:mass/volume};
}

return {assessLowestFloor};
})();

// planner-c3-measure-path.mjs
const planner_c3_measure_path=(()=>{
const {assessLowestFloor}=planner_lowest_floor;
// Conservative, explicitly hypothetical C.3 device-only comparison.
// Sources: SVK FAQ 03/2025 Q9; Daikin 4P704142-1C (2024.12), pp.63–66.
// Not a full EN 378 implementation, not a permitted-charge decision.

const c3MeasurePathVersion="2026-12-06-c3-selection-preview-v2";
const positive=v=>typeof v==="number"&&Number.isFinite(v)&&v>0;
const parse=v=>{const s=String(v??"").trim().replace(",",".");return /^\d{1,7}(?:\.\d{1,3})?$/.test(s)&&Number(s)>0?Number(s):null;};
const scenarios=["GROUND_LOWEST","OTHER_WITH_BASEMENT","LOWEST_UNDERGROUND"];
function assessC3MeasurePath(limit,arrangement={},selected=[],site={}){
 const base={version:c3MeasurePathVersion,approval:false,applicabilityVerified:false,allowedChargeKg:null,scenarioKg:null,baselineKg:null,volumeM3:null,plannedGroups:0,requiredGroups:null,ventilationNeeded:false,status:"OPEN",message:"Gerätealternative und Raumdaten klären."};
 if(limit.locationClass!=="II")return {...base,status:"NOT_APPLICABLE",message:"Dieser Vergleich ist auf Geräte in Aufstellungsklasse II begrenzt."};
 if(arrangement.equipmentKind==="SYSTEM")return {...base,status:"NOT_APPLICABLE",message:"Bei individuell aufgebauten Kältesystemen ist die reguläre EN-378-Betrachtung erforderlich."};
 if(arrangement.equipmentKind!=="DEVICE")return base;
 if(limit.accessClass!=="a")return {...base,status:"SEPARATE_REVIEW",message:"Dieser Pilot berechnet die Gerätealternative nur für Zugangskategorie a. Andere Zugangsbereiche separat prüfen."};
 if(site.issues?.length||limit.issues?.length||!positive(limit.massKg)||!positive(limit.referenceKg))return {...base,message:"Systemfüllmenge, Aufenthaltsraum und widersprüchliche Angaben klären."};
 if(limit.massKg>150)return {...base,status:"OUTSIDE_SCOPE",message:"Systemfüllmenge über 150 kg: Gerätealternative hier nicht anwendbar."};
 const floor=arrangement.c3FloorScenario,area=parse(arrangement.c3RoomAreaM2),height=parse(arrangement.c3RoomHeightM);
 if(!scenarios.includes(floor)||!area||!height)return {...base,message:"Lage des Aufenthaltsraums sowie Raumfläche und -höhe für die bedingte C.3-Rechnung angeben."};
 if(!["GROUND","ABOVE","BELOW"].includes(limit.occupiedLevel))return {...base,message:"Geschoss des relevanten Aufenthaltsraums angeben."};
 if((floor==="LOWEST_UNDERGROUND"&&limit.occupiedLevel!=="BELOW")||(floor==="GROUND_LOWEST"&&limit.occupiedLevel==="BELOW"))return {...base,message:"Geschossangaben widersprechen sich."};
 const volumeM3=Math.min(limit.referenceKg*10,Math.min(area,250)*height);
 const reference=coefficient=>Math.min(150,Math.floor(volumeM3*coefficient*1000+1e-9)/1000);
 const rcl=reference(.072),qlmv=reference(.074),qlav=reference(.18);
 const ids=new Set(Array.isArray(selected)?selected:[]);
 // Credit only distinctly planned functions in this conservative illustration.
 // Detector and alarm form one group; isolation requires planned detection.
 const ventilation=ids.has("VENTILATION"),detection=ids.has("GAS_DETECTION");
 const alarm=detection&&ids.has("ALARM"),isolation=detection&&ids.has("ISOLATION");
 const plannedGroups=Number(ventilation)+Number(alarm)+Number(isolation);
 const lowest=floor==="LOWEST_UNDERGROUND";
 const baselineKg=floor==="GROUND_LOWEST"?qlmv:rcl;
 const scenarioKg=lowest?(plannedGroups>=2&&ventilation?qlav:plannedGroups>=1?qlmv:baselineKg):ventilation?(plannedGroups>=2?150:qlav):baselineKg;
 const m=limit.massKg,requiredGroups=m<=baselineKg?0:lowest?(m<=qlmv?1:m<=qlav?2:null):m<=qlav?1:2;
 const ventilationNeeded=m>baselineKg&&(lowest?m>qlmv:true);
 const building=assessLowestFloor(limit,arrangement);
 // C.3.2.4 is independent of the room measure groups. A room ventilation
 // checkbox cannot establish ventilation of the lowest building floor.
 const status=requiredGroups===null?"OUTSIDE_SCENARIO":m>scenarioKg?"MEASURES_OPEN":building.status==="INVALID"?"BUILDING_INPUT_INVALID":building.status==="OPEN"?"BUILDING_REVIEW_OPEN":building.status==="ABOVE"?"BUILDING_VENTILATION_REVIEW":"SCENARIO_COVERED";
 let message=status==="OUTSIDE_SCENARIO"?"Die Füllmenge übersteigt die QLAV-Rechenreferenz im tiefsten Untergeschoss; diese Alternative deckt sie nicht ab.":status==="MEASURES_OPEN"?"Weitere geeignete Massnahmen bzw. ein anderes Aufstellungskonzept prüfen.":"Die Raum-Rechenreferenz deckt die Füllmenge ab; Hersteller-, Raum- und Massnahmennachweise bleiben offen.";
 if(building.status==="INVALID")message+=" "+building.reason;
 if(building.status==="OPEN")message+=" Gebäudebetrachtung nach C.3.2.4 noch offen.";
 if(building.status==="ABOVE")message+=" QLMV im tiefsten Geschoss überschritten: separate mechanische Lüftung nachweisen; die Raum-Auswahl allein genügt nicht.";
 return {...base,status,message,baselineKg,scenarioKg,volumeM3,rcl,qlmv,qlav,plannedGroups,requiredGroups,ventilationNeeded};
}

return {c3MeasurePathVersion,assessC3MeasurePath};
})();

// planner-measure-selection.mjs
const planner_measure_selection=(()=>{
const {assessSuvaReview}=planner_suva_review;
const {assessC3MeasurePath}=planner_c3_measure_path;
const {assessLowestFloor}=planner_lowest_floor;



const measureSelectionVersion="2026-12-06-selection-v5";
const measureIds=["VENTILATION","GAS_DETECTION","ALARM","ISOLATION","DOCUMENTATION"];
function assessMeasureSelection(site,limit,selected=[],arrangement={}){
 const suva=assessSuvaReview(site,limit);
 const detector=suva.gasWarning||limit.detection==="PLAN_REQUIRED_IF_SCENARIO_CONFIRMED";
 const c3=assessC3MeasurePath(limit,arrangement,selected,site),lowest=assessLowestFloor(limit,arrangement);
 const deviceScope=limit.locationClass==="II"&&arrangement.equipmentKind==="DEVICE";
 const buildingVentilation=deviceScope&&lowest.status==="ABOVE";
 const ventilation=suva.emergencyVentilation||(site.location==="MACHINERY_ROOM"&&detector)||c3.ventilationNeeded||buildingVentilation;
 // EN 378-3 5.13.1: mechanical exhaust to outdoors on release, independent of the site's other ventilation.
 // Do not confuse this requirement with detector-triggered emergency ventilation (5.13.3, 9.1).
 const machinery=site.location==="MACHINERY_ROOM"&&limit.locationClass==="III";
 const reason=suva.gasWarning?suva.triggers.join("; "):limit.detection==="PLAN_REQUIRED_IF_SCENARIO_CONFIRMED"?"Raumbezogene PL-Referenz überschritten.":"";
 const definitions=[
 ["VENTILATION",machinery?"Mechanische Maschinenraumlüftung":"Mechanische Notlüftung",machinery||ventilation,buildingVentilation?"Bei anwendbarem C.3.2.4: QLMV im tiefsten Geschoss überschritten.":c3.ventilationNeeded?"Für das gewählte bedingte Geräte-Szenario mechanische Lüftung einplanen.":suva.scope==="HALF_ATEL_REVIEW"?"Mechanische Abluft und Grundlüftung einplanen. 50 % ATEL/ODL erreicht: Notlüftung nach Suva 3.3.1.1 b vordringlich prüfen.":ventilation&&reason?reason+" – mechanische Notlüftung einplanen; Luftführung, Grundlüftung und Leistung festlegen.":machinery?"Unabhängige mechanische Abluft ins Freie bei Kältemittelaustritt und Grundlüftung einplanen (EN 378-3, 5.13.1–2). Keine automatische Detektionspflicht oder Befreiung von Notlüftung aus diesem Vergleich.":"Keine Notlüftungspflicht aus dieser Vorprüfung abgeleitet; Geltungsbereich und Lüftungskonzept fachlich prüfen."],
 ["GAS_DETECTION","CO₂-Gasdetektion",detector,detector?reason+" – CO₂-Melder einplanen; Position und Alarmwerte festlegen.":"Keine Detektionspflicht aus dieser Vorprüfung abgeleitet; weitere Anforderungen fachlich prüfen."],
 ["ALARM","Akustische und optische Alarmierung",detector,detector?reason+" – Warnung und Alarmorte einplanen; Anlagenreaktion abstimmen.":"Keine zusätzliche Alarmierungspflicht aus dieser Vorprüfung abgeleitet; Bedarf fachlich prüfen."],
 ["ISOLATION","Sicherheitsabsperrventile",false,"Nur bei geeignetem Konzept; Freisetzungsmasse und eingeschlossene Flüssigkeit nachweisen."],
 ["DOCUMENTATION","Bedienungshinweise und Prüfungen",Boolean(site.location),"Dokumentation und Funktionsprüfungen projektspezifisch festlegen."]
 ];
 return definitions.filter(([id])=>id!=="ISOLATION"||limit.locationClass==="II"||arrangement.releaseMassReview?.concept==="YES"||(Array.isArray(selected)&&selected.includes(id))).map(([id,label,required,note])=>({id,label,required,planned:Array.isArray(selected)&&selected.includes(id),note,emergencyTriggered:id==="VENTILATION"&&ventilation}));
}

return {measureSelectionVersion,measureIds,assessMeasureSelection};
})();

// planner-components.mjs
const planner_components=(()=>{

// Preliminary R744 group-2 gas-branch calculation only, restricted to standard design classes.
// DGRL 2014/68/EU Art. 4 and Annex II, diagrams 2 and 7; graphic cross-check:
// TUEV SUED, Carsten Hoch, Refrigerating systems PED & EN 378, 2016, pp. 9 and 11.
// No legal scope decision, confirmed equipment rating, assembly assessment or release.
const componentRuleVersion="2026-12-04-r744-standard-v1";
const categories=["SEP","I","II","III","IV"];
function scaled(v){
 const s=String(v??"").trim().replace(",",".");
 if(!/^\d{1,8}(?:\.\d{1,4})?$/.test(s))return null;
 const [w,f=""]=s.split(".");return BigInt(w)*10000n+BigInt(f.padEnd(4,"0"));
}
function decimal(n){const f=(n%10000n).toString().padStart(4,"0").replace(/0+$/,"");return String(n/10000n)+(f?"."+f:"");}
function classifyPlannerComponent(row={},zones=[]){
 const base={version:componentRuleVersion,status:"OPEN",category:null,diagram:null,psBarG:null,product:null,approval:false,verified:false,reason:""};
 if(!["VESSEL","PIPING"].includes(row.kind))return {...base,status:"SPECIAL_REVIEW",reason:"Gerät anhand Herstellerunterlagen separat beurteilen."};
 const zone=zones.find(z=>z.id===row.zone);
 if(!zone||zone.applicability==="NO")return {...base,reason:"Aktive Druckzone zuordnen."};
 const p=zone.targetPSBarG;
 if(![80,120,130].includes(p))return {...base,reason:"Standard-Druckstufe fehlt."};
 const diagram=row.kind==="VESSEL"?2:7;
 const result={...base,diagram,psBarG:p};
 const d=scaled(row.dimension);
 if(d===null||d<=0n||row.kind==="PIPING"&&d%10000n!==0n)return {...result,reason:row.kind==="VESSEL"?"Innenvolumen in Litern ergänzen.":"Gültige ganzzahlige Nennweite DN ergänzen."};
 const product=BigInt(p)*d;
 let category;
 if(row.kind==="VESSEL"){
  category=d<=10000n||product<=500000n?"SEP":product<=2000000n?"I":product<=10000000n?"II":product<=30000000n?"III":"IV";
 }else{
  // At 80/120/130 bar the vertical DN limits govern (all above 35 bar).
  category=d<=320000n?"SEP":d<=1000000n?"I":d<=2500000n?"II":"III";
 }
 return {...result,status:"PROVISIONAL",category,product:decimal(product),reason:"Rechnerisch für vorgesehenen PS; tatsächliche PS/TS, Fluid, Geräteart, Sonderfälle und Herstellerangaben bestätigen."+ (zone.applicability==="UNKNOWN"?" Mitteldruckkonzept noch offen.":"")};
}
function summarizePlannerComponents(rows=[],zones=[]){
 const results=rows.map(r=>({id:r.id,...classifyPlannerComponent(r,zones)}));
 const known=results.filter(r=>r.category!==null);
 const highest=known.reduce((h,r)=>h===null||categories.indexOf(r.category)>categories.indexOf(h)?r.category:h,null);
 return {results,highestCalculatedCategory:highest,openCount:results.length-known.length,approval:false,assemblyCategory:null,inventoryComplete:false};
}

return {componentRuleVersion,classifyPlannerComponent,summarizePlannerComponents};
})();

// planner-dgvv-review.mjs
const planner_dgvv_review=(()=>{

// DGVV Art. 1(2), Art. 10; SVTI Meldestelle für Druckgeräte, Suva DGVV.
// Only ordinary non-overheating-risk R744 vessels. EKAS 6516 p.7 includes liquefied gases in gas contents.
// PC must not be inferred from proposed PS; actual PC <= actual manufacturer PS.
const dgvvReviewVersion="2026-12-06-dgvv-r744-v2";
const scaled=v=>{const s=String(v??"").trim().replace(",",".");if(!/^\d{1,8}(?:\.\d{1,4})?$/.test(s))return null;const [w,f=""]=s.split(".");return BigInt(w)*10000n+BigInt(f.padEnd(4,"0"));};
function assessDgvvVessel(row){
 const base={version:dgvvReviewVersion,approval:false,pc:null,volume:null,product:null};
 if(row.kind!=="VESSEL")return {...base,status:"OTHER_REVIEW"};
 const pc=scaled(row.pcBarG),v=scaled(row.dimension);
 if(pc===null||v===null||pc<=0n||v<=0n)return {...base,status:"OPEN"};
 const result={...base,pc:Number(pc)/10000,volume:Number(v)/10000,product:Number(pc*v)/1e8};
 if(row.dgvvContent!=="GAS"||row.overheatingRisk!=="NO")return {...result,status:"SCOPE_OPEN"};
 const above=pc>20000n&&pc*v>3000n*100000000n;
 return {...result,status:above?"THRESHOLD_EXCEEDED":"THRESHOLD_NOT_EXCEEDED"};
}

return {dgvvReviewVersion,assessDgvvVessel};
})();

// planner-system-review.mjs
const planner_system_review=(()=>{

// Swiss stationary R744 planning only. No automatic safety approval.
// BAFU UV-0615 (2025), chapters 2,4; BAFU FAQ September 2025 section 4.
// SVK Sekundärmedien September 2021, pp. 1–2.
const systemReviewVersion="2026-12-06-system-ch-v2";
const positive=v=>{const s=String(v??"").trim().replace(",",".");return /^\d{1,7}(?:\.\d{1,3})?$/.test(s)&&Number(s)>0?Number(s):null;};
const temperature=v=>{const s=String(v??"").trim().replace(",",".");return /^-?\d{1,4}(?:\.\d{1,3})?$/.test(s)&&Number(s)>-273.15?Number(s):null;};
function assessSystemReview(charge,input={}){
 const mass=Number.isFinite(charge?.planningScenarioKg)&&charge.planningScenarioKg>0?charge.planningScenarioKg:null;
 const actual=charge?.source==="MANUFACTURER_INPUT";
 const chemStatus=mass===null?"OPEN":mass>3?"ABOVE_THRESHOLD":actual?"AT_OR_BELOW_THRESHOLD":"ESTIMATE_BELOW_THRESHOLD";
 const configuration=["DIRECT","INDIRECT","MIXED"].includes(input.systemType)?input.systemType:"UNKNOWN";
 const secondary=configuration==="INDIRECT"||configuration==="MIXED";
 const ps=positive(input.exchangerPSBarG),kw=positive(input.exchangerPowerKw),temp=temperature(input.exchangerMaxWaterTempC);
 const scope=secondary&&input.exchangerMedium==="WATER"&&temp!==null&&temp<110;
 const pzah=configuration==="DIRECT"?"CHECK_OTHER_EXCHANGERS":!scope||ps===null||kw===null?"OPEN":ps>20&&kw>50?"SVK_RECOMMENDS":"THRESHOLD_NOT_MET";
 const actions=configuration==="UNKNOWN"?["Systemkonzept und sämtliche Wärmeübertrager erfassen."]:configuration==="DIRECT"?["Alle kältemittelführenden Leitungen und Freisetzungsräume erfassen; weitere Wasser-/Solekreise prüfen."]:["Alle Wärmeübertrager einzeln prüfen; Druckübertritt, Entlastung, sichere Ableitung und Ausbreitung über Wasser-/Solekreise beurteilen.","R744: Verdichterstillstand allein garantiert keine sichere Druckabsenkung; Nachströmen verhindern und Wirkung nachweisen."];
 if(secondary){
  actions.push("Wärmeträgerseitiges Sicherheitsventil am jeweiligen Wärmeübertrager vorsehen und für Medium, Betriebsbedingungen und Wärmeleistung auslegen; SVK-Merkblatt S.1 / SWKI HE301-01. Druckübertritt und Abblaseleistung gesondert nachweisen.");
  actions.push("Bei möglicher Temperatur über 100 °C bei Pumpenausfall Strömungs- und/oder Temperaturüberwachung nach SVK prüfen; sichere Wärmeabfuhr oder Wärmezufuhrstopp nachweisen.");
 }
 if(pzah==="SVK_RECOMMENDS")actions.push("Zusätzlichen PZAH mit lokaler manueller Rückstellung, Alarm und nachgewiesener Druckabsenkung am betroffenen Kältemittel-Wärmeübertrager vorsehen (SVK-Empfehlung). Keine automatische Einstellung.");
 if(secondary&&temp!==null&&temp>=110)actions.push("Heisswasser-/Dampfanwendung gesondert nach anwendbaren Vorschriften prüfen.");
 return {version:systemReviewVersion,approval:false,mass,actual,chemStatus,configuration,secondary,ps,kw,temp,pzah,actions};
}

return {systemReviewVersion,assessSystemReview};
})();

// planner-alarm-matrix.mjs
const planner_alarm_matrix=(()=>{

// Source: EN 378-3 5.6, 5.13.2–4, clauses 8/9; Danfoss AB272556000550en-000201 (June 2025), pp.18,20.
// Design review, NOT PLC commands, commissioning settings or an approval.
const alarmMatrixVersion="2026-12-05-alarm-v1";
function assessAlarmMatrix(site,limit){
 const machinery=site.location==="MACHINERY_ROOM",enclosure=site.location==="ENCLOSURE";
 const standardPath=(machinery||site.location==="OTHER_INDOOR")&&!enclosure&&limit.locationClass!=="II";
 const ref=standardPath?20000:null;
 const rows=[];
 if(site.indoor||site.location==="OUTDOOR"){
  rows.push({event:"Gaswarnung erforderlich / Leck erkannt",action:"Akustische und optische Warnung im betroffenen Raum; befugte Stelle informieren; sichere Räumung ermöglichen.",basis:"EN 378-3 Abschnitte 8/9; konkrete Auslösung und Alarmorte bestätigen."});
  if(machinery||site.access==="PUBLIC")rows.push({event:"Gasalarm",action:"Zusätzliche Alarmierung ausserhalb des Raums und Weiterleitung an überwachte Stelle vorsehen.",basis:"EN 378-3 / Danfoss Anwendungshilfe; konkrete Zugänge prüfen."});
  if(machinery){
   rows.push({event:"Detektor meldet Gas bei erforderlicher Detektion",action:"Mechanische Notlüftung anfordern; Volumenstrom und Rückmeldung nachweisen.",basis:"EN 378-3 5.13.3/4"});
   rows.push({event:"Manuelle Notbetätigung Lüftung",action:"Unabhängige Betätigung innen und aussen vorsehen.",basis:"EN 378-3 5.13.3"});
   rows.push({event:"Betriebslüftung erreicht erforderlichen Volumenstrom nicht",action:"Warnung auslösen; soweit erforderlich elektrische Versorgung betroffener Betriebsmittel sicher unterbrechen.",basis:"EN 378-3 5.13.2; sichere Schutzfunktionen erhalten."});
   rows.push({event:"Manueller Not-Halt Kälteanlage",action:"Bedienstellen innen und nahe Zugang aussen vorsehen; sichere Anlagenreaktion festlegen.",basis:"EN 378-3 5.6"});
  }
  rows.push({event:"Gasdetektor-, Lüfter- oder Energieausfall",action:"Störung melden; sichere Reaktion, unabhängige Schutzfunktionen und Wiederanlauf mit Fachplaner nachweisen.",basis:"Projektspezifische Risikoanalyse"});
  rows.push({event:"Kältemittelabsperrung / Verdichterabschaltung",action:"R744-Nachströmung, eingeschlossene Flüssigkeit, Stillstandsdruck und Druckentlastung prüfen. Keine pauschale Abschalt- oder Ventilsequenz.",basis:"Hersteller-Sicherheitskonzept"});
  rows.push({event:"Rückstellung / Wiederanlauf",action:"Freigabebedingungen, Funktionsprüfung und befugte Rückstellung dokumentieren.",basis:"Projektspezifische Risikoanalyse"});
 }
 return {version:alarmMatrixVersion,approval:false,referencePpm:ref,referenceKgM3:ref===null?null:.036,settingPpm:null,rows};
}

return {alarmMatrixVersion,assessAlarmMatrix};
})();
export const assessPlannerConditions=planner_pressure.assessPlannerConditions;
export const assessPlannerSite=planner_site.assessPlannerSite;
export const assessChargeLimit=planner_charge_limit.assessChargeLimit;
export const assessSiteProtection=planner_site_protection.assessSiteProtection;
export const assessMeasureSelection=planner_measure_selection.assessMeasureSelection;
export const classifyPlannerComponent=planner_components.classifyPlannerComponent;
export const assessDgvvVessel=planner_dgvv_review.assessDgvvVessel;
export const assessSystemReview=planner_system_review.assessSystemReview;
export const assessAlarmMatrix=planner_alarm_matrix.assessAlarmMatrix;
export const sourceRevision="d44515dbf5a53d75f8928e098e1b3f4c3b59a91e";
