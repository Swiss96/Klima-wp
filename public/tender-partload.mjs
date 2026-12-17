// Tender requests, not a thermodynamic part-load model.
const list=v=>Array.isArray(v)?v:[];
const finite=Number.isFinite;
const round=v=>Math.round(v*1000)/1000;
export function usefulLoads(p,b){return list(b?.loads).map(l=>({...l,circuit:list(p.circuits).find(c=>c.id===l.circuitId)})).filter(l=>["heat","cold"].includes(l.circuit?.role)&&finite(l.kw)&&l.kw>0);}
export function partLoadIssues(p){
 const out=[],seen=new Set();const add=(field,message,severity="error")=>out.push({field,message,severity});
 if(p.partLoadRequirements!==undefined&&!Array.isArray(p.partLoadRequirements))add("partLoadRequirements","Ungültige Teillastliste.");
 const rows=list(p.partLoadRequirements);
 if(rows.length>50)add("partLoadRequirements","Maximal 50 Teillastvorgaben.");
 for(const [i,r] of rows.entries()){
  const b=list(p.points).find(b=>b.id===r?.pointId),key=r?.pointId+"|"+r?.percent;
  if(!b||!finite(r?.percent)||r.percent<=0||r.percent>=100||seen.has(key)||!usefulLoads(p,b).length)add("partLoadRequirements."+i,"Eindeutigen Bezugsbetriebspunkt und Lastanteil über 0 und unter 100 % angeben.");
  seen.add(key);
 }
 if(p.simulationTransfer?.nominal===true){
  if(!["none","required"].includes(p.redundancySelection))add("redundancySelection","Redundanzbedarf ausdrücklich festlegen.","warning");
  if(p.redundancySelection==="required"&&p.options?.redundancy!==true||p.redundancySelection==="none"&&(p.options?.redundancy===true||list(p.residualRequirements).length))add("redundancySelection","Redundanzauswahl und Restleistungsanforderungen widersprechen sich.");
  if(p.options?.redundancy){const b=list(p.points)[0],roles=[...new Set(usefulLoads(p,b).map(l=>l.circuit.role))];for(const role of roles)if(!list(p.residualRequirements).some(r=>r.pointId===b?.id&&r.role===role&&finite(r.kw)&&r.kw>0))add("residualRequirements","Restleistung für "+(role==="heat"?"Nutzwärme":"Nutzkälte")+" am Nennbetriebspunkt festlegen.");}
 }
 return out;
}
export function partLoadRows(p){
 return list(p.partLoadRequirements).flatMap((r,i)=>{const b=list(p.points).find(b=>b.id===r?.pointId);if(!b||!finite(r.percent)||r.percent<=0||r.percent>=100)return [];
 return usefulLoads(p,b).map(l=>["PL-"+String(i+1).padStart(2,"0"),b.id,r.percent,l.circuit.name,round(l.kw*r.percent/100),l.inletC,l.outletC,null,null,null,null,"Anbieter: stabilen Betrieb, elektrische Aufnahme, Effizienz und alle übrigen Kreislaufdaten nachweisen."]);
 });
}
export const PART_HEADERS=["ID","Bezug BP","Last %","Nutzkreis","Soll kW","Ein °C","Aus °C","Anbieter kW","Anbieter Pel kW (gesamt)","Anbieter COP/EER/TER","Anbieter Volumenstrom m³/h","Nachweis"];
export function performanceRequirements(p){
 const out=[];
 for(const [i,r] of list(p.partLoadRequirements).entries()){
  const b=list(p.points).find(b=>b.id===r?.pointId);if(!b||!finite(r.percent)||r.percent<=0||r.percent>=100)continue;
  const loads=usefulLoads(p,b);if(!loads.length)continue;
  const detail=loads.map(l=>l.circuit.name+": "+round(l.kw*r.percent/100)+" kW bei "+(l.inletC??"offen")+" → "+(l.outletC??"offen")+" °C am Maschinenanschluss").join("; ");
  out.push({id:"04.PL"+String(i+1).padStart(3,"0"),chapter:"Betriebspunkte und Teillast",condition:"project",classification:"required",critical:false,reason:"Explizite Planervorgabe",text:"Teillast "+r.percent+" % von "+b.id+": "+detail+". Bei kombinierter Nutzung gilt der Lastanteil gleichzeitig für alle Nutzkreise. Bezugs-Temperaturbedingungen gemäss Nennbetriebspunkt. Der Anbieter weist stabilen Betrieb, Regelbereich, tatsächliche elektrische Gesamtaufnahme, COP/EER/TER, alle Quellen-/Abfuhrleistungen, Temperaturen und Volumenströme nach. Keine lineare Hochrechnung der elektrischen Leistung oder des COP.",verification:"Hersteller-Leistungsnachweis und projektspezifisch vereinbarter Teillast-Prüfpunkt mit Messwerten, Bedingungen und dokumentierter Bewertung."});
 }
 if(p.options?.redundancy&&p.simulationTransfer?.nominal)for(const [i,r] of list(p.residualRequirements).entries()){
  if(!finite(r?.kw)||r.kw<=0||!r.scenario||!["heat","cold"].includes(r.role))continue;
  out.push({id:"04.RD"+String(i+1).padStart(3,"0"),chapter:"Betriebspunkte und Teillast",condition:"project",classification:"required",critical:false,reason:"Explizite Planervorgabe",text:"Ausfallbetrieb "+r.pointId+": mindestens "+r.kw+" kW "+(r.role==="heat"?"Nutzwärme":"Nutzkälte")+" bei "+r.scenario+". Gemeinsame Komponenten und Umschaltverhalten im Ausfallkonzept berücksichtigen.",verification:"Anbieter-Ausfallanalyse und vereinbarter Funktions-/Leistungsnachweis der verbleibenden Anlage unter definierten Betriebsbedingungen."});
 }
 return out;
}
