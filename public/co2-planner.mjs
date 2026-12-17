import {reportPayload,mountReport} from "./co2-planner-report.mjs?v=20261207-1";
import {plannerReportEligibility} from "./co2-planner-eligibility.mjs";
import {assessPlannerConditions,assessPlannerSite,assessChargeLimit,assessSiteProtection,assessMeasureSelection,classifyPlannerComponent,assessDgvvVessel,assessSystemReview,assessAlarmMatrix} from "./co2-planner-engine.mjs";

export function calculate(fields={},selected=[]){
 const pressure=assessPlannerConditions({...fields,hdTargetBarG:Number(fields.hdTargetBarG||120)});
 const site=assessPlannerSite(fields,pressure.charge);
 const arrangement={arrangement:fields.location==="MACHINERY_ROOM"?"ALL_MACHINERY_OR_OUTDOOR":fields.location==="OTHER_INDOOR"?"MECHANICAL_IN_OCCUPIED":"UNKNOWN",smallestOccupiedVolumeM3:fields.location==="OTHER_INDOOR"&&site.volumeUsedM3!==null?String(Math.floor(site.volumeUsedM3*1000)/1000):"",occupiedAccess:fields.access??"",occupiedLevel:fields.level??"",occupiedEmergencyExit:"UNKNOWN"};
 const largestCircuitKg=fields.largestCircuitKg??"";
 const limit=assessChargeLimit(site,{...arrangement,largestCircuitKg});
 const protection=assessSiteProtection(site,{largestCircuitKg});
 const rows=assessMeasureSelection(site,limit,selected,arrangement);
 const issues=[...new Set([...pressure.issues,...pressure.charge.issues,...site.issues,...limit.issues,...protection.issues])];
 const missing=[...new Set([...site.missing,...(limit.massKg===null?["Massgebende Füllmenge ergänzen oder korrigieren."]:[])])];
 const exceeds=limit.limitStatus==="C1_BASE_REFERENCE_ONLY"&&limit.massKg!==null&&limit.referenceKg!==null&&limit.massKg>limit.referenceKg;
 const roomExceeds=site.indoor===true&&Number.isFinite(limit.massKg)&&Number.isFinite(limit.roomPracticalReferenceKg)&&limit.roomPracticalReferenceKg>0&&limit.massKg>limit.roomPracticalReferenceKg;
 const referenceCritical=exceeds||roomExceeds||(site.indoor===true&&Number.isFinite(limit.massKg)&&Number.isFinite(limit.roomPracticalReferenceKg)&&limit.roomPracticalReferenceKg>0&&limit.massKg===limit.roomPracticalReferenceKg)||["AT_REFERENCE","ABOVE_REFERENCE"].includes(protection.referenceComparison);
 const unresolved=limit.limitStatus==="REVIEW_REQUIRED"||!limit.locationClass;
 return {pressure,site,limit,protection,rows,eligibility:plannerReportEligibility({pressure,site,limit,protection,measureSelection:rows}),issues,missing,exceeds,roomExceeds,referenceCritical,unresolved,open:rows.filter(r=>r.required&&!r.planned),system:assessSystemReview(pressure.charge,fields),alarm:assessAlarmMatrix(site,limit)};
}

const root=typeof document!=="undefined"?document.querySelector("#co2-planner-app"):null;
if(root&&new URLSearchParams(location.search).get("view")==="expert"){root.hidden=false;start(root);}
function start(root){
 const select=(name,label,options)=>'<label>'+label+'<select name="'+name+'">'+options.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join("")+'</select></label>';
 const input=(name,label,placeholder="")=>'<label>'+label+'<input name="'+name+'" inputmode="decimal" autocomplete="off" placeholder="'+placeholder+'"></label>';
 root.innerHTML=`
 <nav class="cp-steps" aria-label="Planungsschritte">${["Anlage","Aufstellung","Ergebnis","Abschluss"].map((s,i)=>'<button type="button" data-step="'+i+'">'+(i+1)+' · '+s+'</button>').join("")}</nav>
 <h3 id="cp-heading" tabindex="-1">1 · Anlage</h3>
 <form id="cp-fields" autocomplete="off" novalidate>
 <section data-panel="0"><div class="cp-panel"><h4>Anlagentyp · R744</h4>
 ${select("application","Anwendung",[["HEAT_PUMP","Wärmepumpe"],["CHILLER","Kaltwassersatz"]])}
 ${select("mediumPressure","Mitteldruckstufe",[["UNKNOWN","Noch nicht festgelegt"],["YES","Mit Mitteldruck"],["NO","Ohne Mitteldruck"]])}</div>
 <div class="cp-panel"><h4>Füllmenge und Leistung</h4><div class="cp-grid">${input("heatKw","Leistung (kW)","z. B. 250")}${input("manufacturerChargeKg","Herstellerfüllmenge (kg, falls bekannt)","z. B. 100")}</div><div id="cp-charge"></div><p class="cp-note">Schätzung 0,5 bzw. 1,2 kg/kW als internes Planungsszenario, keine garantierte Obergrenze.</p></div>
 <div class="cp-panel"><h4>Vorgesehene Druckstufen</h4>${select("hdTargetBarG","HD-Planungsdruck",[["120","120 bar(g)"],["130","130 bar(g)"]])}<div id="cp-zones"></div><p class="cp-note">Interne Druckstufen, kein bestätigter Hersteller-PS.</p></div>
 <details class="cp-panel"><summary>Weitere technische Angaben (optional)</summary><div class="cp-grid">${input("primaryVL","Primär: Eintritt (°C)")}${input("primaryRL","Primär: Austritt (°C)")}${input("secondaryVL","Sekundär: Vorlauf (°C)")}${input("secondaryRL","Sekundär: Rücklauf (°C)")}</div>${select("systemType","Systemkonzept",[["UNKNOWN","Offen"],["INDIRECT","Indirekt (Wasser/Sole)"],["DIRECT","Direkt"],["MIXED","Kombiniert"]])}${select("exchangerMedium","Wärmeträger",[["UNKNOWN","Offen"],["WATER","Wasser / Wassergemisch"],["OTHER","Anderes Medium"]])}<div class="cp-grid">${input("exchangerPSBarG","Wärmeübertrager Hersteller-PS (bar(g))")}${input("exchangerPowerKw","Wärmeübertragerleistung (kW)")}${input("exchangerMaxWaterTempC","Max. Wärmeträgertemperatur (°C)")}</div><div id="cp-design"></div></details></section>
 <section data-panel="1" hidden><div class="cp-panel"><h4>Aufstellungsraum</h4>${select("location","Aufstellungsart",[["","Bitte wählen"],["MACHINERY_ROOM","Separater Maschinenraum"],["OTHER_INDOOR","Anderer Innenraum"]])}${select("access","Zugang",[["","Bitte wählen"],["SPECIALISTS","Nur befugtes Fachpersonal"],["RESTRICTED","Beschränkter Zugang"],["PUBLIC","Allgemeiner Zugang"]])}${select("level","Geschoss",[["","Bitte wählen"],["GROUND","Erdgeschoss"],["BELOW","Untergeschoss"],["ABOVE","Obergeschoss"]])}${select("lowPoints","Vertiefungen oder Schächte",[["UNKNOWN","Noch offen"],["NO","Nein"],["YES","Ja"]])}<div class="cp-grid">${input("roomAreaM2","Raumfläche (m²)")}${input("roomHeightM","Raumhöhe (m)")}${input("netVolumeM3","Freies Raumvolumen (m³, optional)")}${input("largestCircuitKg","Grösster unabhängiger Kältekreis (kg, optional)")}</div><p class="cp-note">Nur Monoblocks mit vollständigem Kältekreis im selben Raum. Bei verbundenen Systemen die Gesamtfüllmenge verwenden; Unabhängigkeit bestätigen lassen.</p><div id="cp-room"></div></div></section>
 <section data-panel="2" hidden><div id="cp-result"></div><details class="cp-panel"><summary>Vertiefte technische Hinweise</summary><div id="cp-details"></div></details><details class="cp-panel"><summary>Druckgerät prüfen (optional)</summary>${select("componentKind","Komponentenart",[["VESSEL","Druckbehälter"],["PIPING","Rohrleitung"]])}${select("componentZone","Druckzone",[["HD","HD"],["MD","MD"],["ND","ND"]])}${input("componentDimension","Innenvolumen (Liter) bzw. Nennweite DN")}${input("pcBarG","Konzessionsdruck PC (bar(g), falls festgelegt)")}${select("overheatingRisk","Überhitzungsgefährdet",[["UNKNOWN","Offen"],["NO","Nein"],["YES","Ja"]])}<div id="cp-component"></div></details></section>
 <section data-panel="3" hidden><div id="cp-end"></div><div class="cp-panel"><h4>Vorplanungsbericht anfordern</h4><p>Fordern Sie Ihren PDF-Bericht unten an. Nur beim Anfordern werden die Eingaben und Ihre E-Mail-Adresse für den Versand und die projektbezogene Bearbeitung übermittelt.</p><p>Herstellerdaten, tatsächliche Füllmengenbegrenzung, bauliche Situation und Schutzkonzept vor Ausführung fachlich bestätigen lassen.</p><button type="button" class="button secondary" data-step="2">Ergebnis ansehen</button></div></section>
 <div class="cp-actions"><button type="button" id="cp-back" class="button secondary" hidden>Zurück</button><button type="button" id="cp-next" class="button primary">Weiter zur Aufstellung</button></div>
 </form><section id="cp-report" class="cp-panel" hidden><h4>PDF-Bericht per E-Mail</h4><p>Verfügbarkeit des PDF-Versands wird geprüft…</p></section>`;
 const form=root.querySelector("form"),q=id=>root.querySelector("#"+id),panels=[...root.querySelectorAll("[data-panel]")];
 const names=["Anlage","Aufstellung","Ergebnis","Abschluss"];let step=0,selected=[],context="";
 const get=()=>Object.fromEntries(new FormData(form));
 const track=name=>globalThis.kwpMeasurement?.trackPlanner?.(name);
 const fmt=(v,unit="")=>v===null||v===undefined?"Offen":Number(v).toLocaleString("de-CH",{maximumFractionDigits:3})+(unit?" "+unit:"");
 function el(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
 function put(node,...items){node.replaceChildren(...items);}
 function line(title,value){const e=el("div",undefined,"cp-line");e.append(el("span",title),el("strong",value));return e;}
 function notes(list){const box=el("div",undefined,"cp-notes");for(const t of [...new Set(list)])box.append(el("p",t));return box;}
 function panel(title,...children){const e=el("div",undefined,"cp-panel");e.append(el("h4",title),...children);return e;}
 function render(){
  const f=get(),key=JSON.stringify(Object.fromEntries(Object.entries(f).filter(([k])=>!["componentKind","componentZone","componentDimension","pcBarG","overheatingRisk"].includes(k))));if(key!==context){selected=[];context=key;}
  const r=calculate(f,selected),{pressure:p,site:s,limit:l,protection:v}=r;
  put(q("cp-charge"),line("Grobe Schätzung",fmt(p.charge.estimatedKg,"kg")),line("Erhöhtes Planungsszenario",fmt(p.charge.elevatedScenarioKg,"kg")),line("Füllmenge für Vorprüfung",fmt(p.charge.planningScenarioKg,"kg")),notes(p.charge.issues));
  put(q("cp-zones"),...p.zones.map(z=>line(z.id,z.applicability==="NO"?"Nicht vorgesehen":fmt(z.targetPSBarG,"bar(g)")+(z.applicability==="UNKNOWN"?" · falls vorhanden":""))));
  put(q("cp-design"),notes([...p.designIssues,...r.system.actions]),line("ChemRRV (> 3 kg)",r.system.chemStatus==="ABOVE_THRESHOLD"?"Meldung und Wartungsheft bei bestätigter Füllmenge":r.system.chemStatus==="OPEN"?"Offen":"Tatsächliche Gesamtfüllmenge bestätigen"),line("PZAH",r.system.pzah==="SVK_RECOMMENDS"?"SVK-Empfehlung: einplanen":"Anwendbarkeit klären"));
  put(q("cp-room"),line("Geometrisches Raumvolumen",fmt(s.volumeGrossM3,"m³")),line("Verwendetes Raumvolumen",fmt(s.volumeUsedM3,"m³")),notes([...s.issues,...s.missing]));
  const todo=panel("Was ist zu tun?");
  todo.classList.add(r.eligibility.allowed?"cp-planned":r.eligibility.status==="REVIEW"?"cp-warn":"cp-danger");
  todo.append(el("strong",r.eligibility.allowed?"Vorplanung möglich – PDF verfügbar":"PDF-Bericht noch gesperrt"),el("p",r.eligibility.message));
  if(r.roomExceeds)todo.append(el("p",fmt(l.massKg-l.roomPracticalReferenceKg,"kg")+" über dem praktischen Grenzwert im Raum. Der PL ist bei Klasse III keine absolute Füllmengenobergrenze."));
  todo.append(notes([...r.issues,...r.missing]),el("p",r.open.length+" erforderliche Massnahmen noch nicht eingeplant. Nachweise bleiben offen."));
  const calculation=panel("Berechnung",line("Aufstellung / Zugang",(l.locationClass??"Offen")+" / "+(l.accessClass??"Offen")),line("Massgebende Systemfüllmenge",fmt(l.massKg,"kg")),line("PL-Referenz im Raum",fmt(l.roomPracticalReferenceKg,"kg")),line("C.1-Grundreferenz",l.limitStatus==="C1_BASE_REFERENCE_ONLY"?fmt(l.referenceKg,"kg"):l.limitStatus.startsWith("NO_FIXED")||l.limitStatus==="C1_NO_FIXED_TOXICITY_CAP_REFERENCE_ONLY"?"Keine feste toxizitätsbedingte Grenze":"Fachlich zu klären"),el("p","Keine abschliessend zulässige Füllmenge ermittelt. Die Referenzwerte sind keine Aufstellungsfreigabe.","cp-note"));
  if(v.ventilation){const x=v.ventilation;calculation.append(line("Grundlüftung bei Belegung · 4/h",fmt(x.normalOccupiedM3h,"m³/h")),line("Notlüftung · Massenformel",fmt(x.emergencyFormulaM3h,"m³/h")),line("Alternative 15/h",fmt(x.emergency15AchM3h,"m³/h")),line("Interner Reserve-Planungswert",fmt(x.emergencyPlanningM3h,"m³/h")),el("p","Die höhere Reserve ist keine normative Mindestleistung. Mechanische Abluft und Ansteuerung fachlich auslegen.","cp-note"));}
  const measures=panel("Massnahmen einplanen",el("p","Rot: einplanen. Grün: eingeplant. Grau: Bedarf fachlich klären.","cp-note"));
  for(const row of r.rows){const label=el("label",undefined,"cp-measure "+(row.planned?"cp-planned":row.required?"cp-danger":"cp-neutral"));const cb=el("input");cb.type="checkbox";cb.checked=row.planned;cb.dataset.measure=row.id;const text=el("span");text.append(el("strong",row.label),el("span",row.planned?"Eingeplant":row.required?"Einplanen – offen":"Bedarf fachlich klären","cp-state"),el("span",row.note,"cp-note"));label.append(cb,text);measures.append(label);}
  measures.append(el("p","Die Auswahl dokumentiert geplante Massnahmen. Sie verändert keine zulässige Füllmenge und bestätigt keine Sicherheit.","cp-note"));
  put(q("cp-result"),todo,calculation,measures);
  put(q("cp-details"),notes([...s.actions,...l.actions,...v.actions,...p.engineeringOpen,...r.system.actions,...r.alarm.rows.map(a=>a.event+": "+a.action)]));
  const row={kind:f.componentKind,zone:f.componentZone,dimension:f.componentDimension,pcBarG:f.pcBarG,dgvvContent:"GAS",overheatingRisk:f.overheatingRisk},c=classifyPlannerComponent(row,p.zones),d=assessDgvvVessel(row);
  put(q("cp-component"),line("Vorläufige Kategorie",c.category==="SEP"?"Art. 4 Abs. 3":c.category??"Offen"),line("PS × V oder DN",c.product??"Offen"),el("p",c.reason),line("PC × V",fmt(d.product,"bar·l")),el("p",d.status==="THRESHOLD_EXCEEDED"?"Meldeschwelle überschritten – Meldung vor Inbetriebnahme prüfen":d.status==="THRESHOLD_NOT_EXCEEDED"?"Schwelle dieser Behältergruppe nicht überschritten; keine Befreiung":"DGVV-Anwendbarkeit offen"),el("p","Keine bestätigte Baugruppenkategorie. PC nicht automatisch aus PS ableiten.","cp-note"));
  const end=panel(r.eligibility.allowed?"Vorplanung möglich – PDF verfügbar":"PDF-Bericht noch gesperrt",el("p",r.eligibility.message),notes([...r.issues,...r.missing,...r.open.map(a=>"Einplanen: "+a.label),"Normen, Herstellerdaten und Schutzkonzept fachlich bestätigen."]));end.classList.add(r.eligibility.allowed?"cp-planned":r.eligibility.status==="REVIEW"?"cp-warn":"cp-danger");put(q("cp-end"),end);
  q("cp-report").hidden=step!==3||!r.eligibility.allowed;
  const info=root.querySelector("[data-panel='3'] > .cp-panel");
  if(info)info.hidden=!r.eligibility.allowed;

 }
 function go(n){track("planner_start");step=Math.max(0,Math.min(3,n));panels.forEach((p,i)=>p.hidden=i!==step);for(const b of root.querySelectorAll(".cp-steps button")){if(Number(b.dataset.step)===step)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current");}q("cp-heading").textContent=(step+1)+" · "+names[step];q("cp-back").hidden=step===0;q("cp-next").hidden=step===3;q("cp-next").textContent=["Weiter zur Aufstellung","Ergebnis ansehen","Zum Abschluss",""][step];render();if(step===1)track("planner_site_step");if(step===2)track("planner_result_step");if(step===3)track(q("cp-report").hidden?"planner_report_blocked":"planner_report_ready");if(step===3&&!q("cp-report").hidden)void mountReport(q("cp-report"),(email,project)=>{const f=get();return reportPayload(f,calculate(f,selected),selected,email,project);});q("cp-heading").focus();}
 form.addEventListener("submit",e=>e.preventDefault());
 form.addEventListener("input",e=>{if(e.target.dataset.measure)return;track("planner_start");render();});
 form.addEventListener("change",e=>{const id=e.target.dataset.measure;if(id){selected=e.target.checked?[...selected,id]:selected.filter(x=>x!==id);track("planner_start");if(e.target.checked)track("planner_measures_selected");render();const cb=[...root.querySelectorAll("[data-measure]")].find(x=>x.dataset.measure===id);cb?.focus();}else render();});
 root.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.step!==undefined)go(Number(b.dataset.step));else if(b.id==="cp-back")go(step-1);else if(b.id==="cp-next")go(step+1);});
 render();panels.forEach((p,i)=>p.hidden=i!==0);root.querySelector(".cp-steps button").setAttribute("aria-current","step");
}
