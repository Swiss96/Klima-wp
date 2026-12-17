import {PART_HEADERS,partLoadRows} from "./tender-partload.mjs";
import {SIM_HEADERS,simulationRows} from "./cycle-tender-bridge.mjs";
import {SOURCES,NORM_STATUS} from "./tender-norms.mjs";
import {compileComplex} from "./tender-complex.mjs";
import {interfaceCandidates,gltCandidates} from "./tender-interfaces.mjs";
import {TYPE,ROLE,MEDIUM,TOPOLOGY,METRIC_LABEL} from "./tender-state.mjs";
const key=id=>encodeURIComponent(id).replace(/\./g,"%2E");
const pick=(r,override,keys)=>{const result={...r};for(const k of keys)if(Object.hasOwn(override??{},k))result[k]=override[k];return result;};
const mode={heat:"Heizen",cold:"Kühlen",energy:"Kombiniert"};
const policy={permitted:"Zulässig, Nachweis falls angeboten",required:"Gefordert",excluded:"Ausgeschlossen"};
const scope={offen:"Offen",included:"Im Lieferumfang",external:"Bauseits / anderes Gewerk",excluded:"Nicht erforderlich"};
const status={open:"Vorschlag",confirmed:"Gefordert",excluded:"Nicht erforderlich"};
const val=v=>v===null||v===undefined||v===""?"Offen":v;
const tab=(name,headers,rows,widths)=>({name,headers,rows,widths});
export function buildTenderData(p){
 const d=compileComplex(p);
 const interfaces=interfaceCandidates(p).map(r=>pick(r,p.interfaceOverrides?.[key(r.id)],["owner","scope","handoverPoint","verificationOwner"]));
 const glt=gltCandidates(p).map(r=>pick(r,p.gltOverrides?.[key(r.id)],["status","protocol","address","scaling","update","fallback","authorization"]));
 const notes=[["Status","ENTWURF – fachlich und normativ ungeprüft"],["Projekt",val(p.name)],["Referenz",val(p.reference)],["Revision",val(p.revision)],["Anlagenart",TYPE[p.type]],["Kältemittel","R744"],["Standort",val(p.location)],["Auftraggeber",val(p.client)],["Fachplaner",val(p.planner)],["Bibliotheksversion",d.libraryVersion],["Projektbeschrieb",val(p.description)],["Aufstellung",p.options?.indoor&&p.options?.outdoor?"Widersprüchlich":p.options?.indoor?"Innen":p.options?.outdoor?"Aussen":"Offen"],["Ausfallkonzept",val(p.failureScenario)]];
 const warnings=d.issues.map(i=>[i.severity==="error"?"Fehler":"Hinweis",i.field,i.message]);
 for(const r of interfaces)if(!["included","external","excluded"].includes(r.scope)||(r.scope!=="excluded"&&(!r.owner||r.owner==="offen"||!r.verificationOwner||r.verificationOwner==="offen"||!r.handoverPoint)))warnings.push(["Hinweis",r.id,"Schnittstelle noch nicht vollständig zugeordnet."]);
 for(const r of glt)if(!["confirmed","excluded"].includes(r.status)||(r.status==="confirmed"&&[r.protocol,r.address,r.authorization,r.fallback].some(v=>!v||v==="offen")))warnings.push(["Hinweis",r.id,"GLT-Punkt noch nicht vollständig bestätigt."]);
 const sheets=[
 tab("Projekt",["Feld","Angabe"],notes,[26,90]),
 tab("Prüfhinweise",["Art","Feld / ID","Beschreibung"],warnings,[15,30,90]),
 tab("Kreisläufe",["ID","Bezeichnung","Funktion","Medium","Spezifikation","Glykol %","Max. bar(g)"],p.circuits.map(c=>[c.id,c.name,ROLE[c.role],MEDIUM[c.medium],val(c.mediumSpec),c.concentrationPct,c.maxPressureBarG]),[15,30,22,20,35,15,17]),
 tab("Betriebspunkte",["BP","Bezeichnung","Betriebsart","Teillast %","Pel kW","Bilanz","Bilanzgrenze","Verluste kW","Toleranz kW"],p.points.map(b=>[b.id,b.name,mode[b.mode],b.loadPct,b.electricKw,b.balance,b.balanceBoundary,b.lossKw,b.balanceToleranceKw]),[15,30,20,15,15,15,30,16,16]),
 tab("Kreislasten",["BP","Kreislauf","Leistung kW","Eintritt °C","Austritt °C","Volumenstrom m³/h","Max. Δp kPa","Anbieter kW","Anbieter m³/h","Anbieter Δp kPa"],p.points.flatMap(b=>b.loads.map(l=>[b.id,l.circuitId,l.kw,l.inletC,l.outletC,l.flowM3h,l.maxPressureDropKpa,null,null,null])),[15,17,17,16,16,22,18,17,20,20]),
 tab("Konzept",["Bauart","Vorgabe","Begründung","Anbieterangabe"],p.topology.map(t=>[TOPOLOGY[t.feature],policy[t.policy],t.reason,null]),[32,38,60,55]),
 tab("Garantien",["ID","BP","Kennzahl","Kreislauf","Grenze","Soll","Einheit","Systemgrenze","Prüfverfahren","Messunsicherheit","Anbieterwert","Abweichung / Nachweis"],d.guarantees.map(g=>[g.id,g.pointId,METRIC_LABEL[g.metric],g.circuitId??"Gesamtanlage",g.direction==="min"?"Minimum":"Maximum",g.target,g.unit,g.boundary,g.method,g.uncertaintyRule,null,null]),[12,13,26,20,14,13,12,40,45,45,16,50]),
 tab("Restleistung",["BP","Nutzungsart","Restleistung kW","Ausfallszenario","Anbieterwert kW","Nachweis"],p.residualRequirements.map(r=>[r.pointId,ROLE[r.role],r.kw,r.scenario,null,null]),[15,20,20,60,20,50]),
 tab("Unternehmerantworten",["ID","Kapitel","Verbindlichkeit","Technische Anforderung","Prüfnachweis","Erfüllung","Abweichung / Nachweis"],d.requirements.map(r=>[r.id,r.chapter,r.classification==="required"?"Muss":"Bedingt bei angebotener Bauart",r.text,r.verification,null,null]),[12,26,28,95,55,22,55]),
 tab("Schnittstellen",["ID","Leistung","Vorschlag Gewerk","Ausführung bestätigt","Umfang","Übergabepunkt","Prüfverantwortung","Nachweis"],interfaces.map(r=>[r.id,r.description,r.suggestedTrade,r.owner,scope[r.scope]??"Offen",r.handoverPoint,r.verificationOwner,r.evidence]),[18,65,25,25,29,42,25,50]),
 tab("GLT",["ID","Signal","Typ","Einheit","Richtung","Status","Protokoll","Adresse","Skalierung","Aktualisierung","Rückfall","Berechtigung"],glt.map(r=>[r.id,r.name,r.type,r.unit,r.direction==="read"?"Lesen":"Schreiben nur nach Freigabe",status[r.status]??"Vorschlag",r.protocol,r.address,r.scaling,r.update,r.fallback,r.authorization]),[19,44,15,12,30,20,22,22,20,20,35,35])
 ];
 // Price positions are intentionally unquantified proposals; no component counts are inferred.
 const lv=[["LV-001","Grundofferte","CO₂-Anlage gemäss technischer Leistungsbeschreibung","pauschal",null,null,null,"Menge und Umfang bestätigen"]];
 for(const r of interfaces.filter(r=>r.scope==="included"&&r.id!=="IF-01"))lv.push(["LV-"+r.id,"Grundofferte",r.description,"",null,null,null,"Separat ausweisen nur wenn nicht in Anlagenpreis enthalten"]);
 for(const r of interfaces.filter(r=>r.scope==="offen"||!r.scope))lv.push(["LV-"+r.id,"Offen – nicht summieren",r.description,"",null,null,null,"Leistungsabgrenzung vor Preisbildung bestätigen"]);
 sheets.push(tab("Leistungsverzeichnis",["Position","Kategorie","Leistung","Einheit","Menge","EP CHF exkl. MWST","GP CHF exkl. MWST","Hinweis"],lv,[18,28,70,15,13,25,25,65]));
 sheets.push(tab("Normenregister",["ID","Referenz","Thema","Ausgabe / Stand","Anwendbarkeit","Verantwortlich","Nachweis","Begründung","Orientierungshilfe"],(p.normRegister??[]).map(n=>[n.id,n.reference,n.topic,n.edition,NORM_STATUS[n.status],n.responsible,n.evidence,n.reason,SOURCES.find(s=>s.id===n.id)?.url]),[14,30,55,25,23,25,55,55,65]));
 const partial=partLoadRows(p);if(partial.length)sheets.push(tab("Teillast",PART_HEADERS,partial,[15,15,14,25,17,15,15,17,22,22,22,70]));
 const sim=simulationRows(p);if(sim.length)sheets.push(tab("Simulationsreferenz",SIM_HEADERS,sim,SIM_HEADERS.map((_,i)=>[1,3,49,50].includes(i)?46:22)));
 return {draft:d,notes,sheets,warnings};
}
