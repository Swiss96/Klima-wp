// Suggested interfaces and GLT signals: candidates, not a statement of actual scope or addresses.
export const TRADES=Object.freeze(["Anlagenlieferant","Heizung/Kälte","Elektro","MSRL/GLT","Lüftung","Bau","Bauherr/Betreiber","Fachplaner"]);
export function interfaceCandidates(project){
 const result=[
 ["IF-01","Maschinenauslegung und freigegebene Zeichnungen","Anlagenlieferant","Dokumentierte Auslegungsdaten"],
 ["IF-02","Transport bis vereinbarter Übergabepunkt","Anlagenlieferant","Liefernachweis"],
 ["IF-03","Ablad, Einbringung und Aufstellung","Bau","Einbringungs- und Aufstellfreigabe"],
 ["IF-04","Fundament, Befestigung, Schwingungsentkopplung","Bau","Bauliche Freigabe"],
 ["IF-05","Elektrische Hauptzuleitung und Schutz","Elektro","Elektrischer Prüfbericht"],
 ["IF-06","Schaltschrank und interne Anlagenverdrahtung","Anlagenlieferant","Elektroschema"],
 ["IF-07","Druckentlastungsführung bis sicherer Austrittsstelle","Fachplaner","Abgestimmtes Schutzkonzept"],
 ["IF-08","Inbetriebnahme und Funktionsprüfung","Anlagenlieferant","Freigegebener Prüfplan"],
 ["IF-09","Betreiberinstruktion und Übergabe","Anlagenlieferant","Übergabeprotokoll"]
 ];
 if(project.options?.glt)result.push(["IF-10","GLT-Kommunikation und Integration","MSRL/GLT","Punkt-zu-Punkt-Protokoll"]);
 if(project.options?.gasDetection)result.push(["IF-11","Gasdetektion und Alarmierung","Fachplaner","Freigegebenes Sicherheitskonzept"]);
 if(project.options?.ventilation)result.push(["IF-12","Sicherheitsrelevante Lüftung","Lüftung","Lüftungs- und Funktionsnachweis"]);
 for(const c of project.circuits??[])if(c?.id&&c.medium!=="air"){
  result.push(["IF-H-"+c.id,"Hydraulischer Anschluss, Dämmung, Spülung und Befüllung · "+c.name,"Heizung/Kälte","Anschluss- und Medienfreigabe"]);
 }
 return result.map(([id,description,suggestedTrade,evidence])=>({id,description,suggestedTrade,evidence,owner:"offen",scope:"offen",handoverPoint:"",verificationOwner:"offen"}));
}
export function gltCandidates(project){
 if(!project.options?.glt)return [];
 const base=[
 ["ST01","Anlage betriebsbereit","bool","1","read"],["ST02","Anlage in Betrieb","bool","1","read"],
 ["ST03","Betriebsart Ist","enum","1","read"],["ST04","Sammelstörung","bool","1","read"],
 ["ST05","Leistung begrenzt","bool","1","read"],["ST06","Verfügbare Leistung","number","kW","read"],
 ["EL01","Elektrische Wirkleistung","number","kW","read"],["EL02","Elektrische Energie","number","kWh","read"],
 ["CMD01","Externe Betriebsfreigabe","bool","1","write-proposed"],["CMD02","Leistungsanforderung","number","%","write-proposed"]
 ];
 for(const c of project.circuits??[])if(c?.id){
  base.push(["T-IN-"+c.id,c.name+" Eintritt","number","°C","read"],["T-OUT-"+c.id,c.name+" Austritt","number","°C","read"],["Q-"+c.id,c.name+" thermische Leistung","number","kW","read"]);
  if(c.medium!=="air")base.push(["FLOW-"+c.id,c.name+" Volumenstrom","number","m³/h","read"]);
 }
 return base.map(([id,name,type,unit,direction])=>({id,name,type,unit,direction,address:"offen",protocol:"offen",scaling:"offen",update:"offen",fallback:"offen",authorization:"offen",status:"Vorschlag – projektspezifisch bestätigen"}));
}
