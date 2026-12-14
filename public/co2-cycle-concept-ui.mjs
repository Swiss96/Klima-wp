import {concepts} from "./co2-cycle-concepts.mjs";
import {compareAnnual} from "./co2-cycle-economics.mjs";
const $=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
const fmt=(v,n=2)=>Number.isFinite(v)?v.toLocaleString("de-CH",{maximumFractionDigits:n,minimumFractionDigits:n}):"–";
const label={compression:"Verdichtung",rejection:"Wärmeabgabe",expansion:"Expansion",evaporation:"Verdampfung",internal:"IWT",separation:"Trennung",mixing:"Mischung",split:"Aufteilung",connection:"Verbindung",ejector:"Ejektor / Zustandsverbindung","pressure-loss":"Druckverlust"};
const colors={compression:"#d97706",rejection:"#bb3a38",expansion:"#26805d",evaporation:"#1977b2",internal:"#7c4eb2",separation:"#697e87",mixing:"#697e87",split:"#697e87",connection:"#697e87",ejector:"#008c91","pressure-loss":"#64748b"};
function html(parent,tag,t){const n=document.createElement(tag);if(t!==undefined)n.textContent=t;parent.append(n);return n}
function svg(parent,tag,attrs={},t){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(t!==undefined)n.textContent=t;parent.append(n);return n}
function table(parent,heads,rows){
 const wrap=html(parent,"div");wrap.style.overflowX="auto";const t=html(wrap,"table");t.className="concept-table";
 const head=html(html(t,"thead"),"tr");for(const h of heads)html(head,"th",h);
 const body=html(t,"tbody");for(const row of rows){const tr=html(body,"tr");for(const v of row)html(tr,"td",String(v??"–"))}
}
function metrics(parent,entries){const grid=html(parent,"dl");grid.className="concept-key-metrics";for(const [key,value] of entries){const cell=html(grid,"div");html(cell,"dt",key);html(cell,"dd",value)}}
const X=h=>65+(h+50)/850*625,Y=p=>455-Math.log(p/5)/Math.log(145/5)*415;
export function makeConceptUI(getInput){
 let worker=null,seq=0,previous=null,previousSnapshot=null,data=null,background=null,lastInput=null,preview=null;
 const mode=$("concept-mode"),fixed=$("concept-fixed");
 for(const spec of concepts){const o=html(fixed,"option",spec.name);o.value=spec.id}
 function clear(){
  seq++;if(worker)worker.terminate();worker=null;data=null;preview=null;lastInput=null;$("concept-print").replaceChildren();$("concept-report").disabled=true;$("concept-economics-result").replaceChildren();
  $("concept-status").dataset.phase="pending";$("concept-status").textContent="Konzeptsuche läuft – keine aktuellen Endergebnisse.";
  for(const id of ["concept-summary","concept-technical","concept-comparison","concept-state","concept-plot","concept-schematic","concept-components"])$(id).replaceChildren();
 }
 function run(input,baseline=null){
  const energy=input.mode==="energy";
  $("concept-energy-demands").hidden=!energy;
  const absolute=energy&&$("concept-demand-mode").value==="absolute";
  $("concept-absolute-demands").hidden=!absolute;
  input={...input,maxMid:Number($("concept-max-mid").value),pinchInternal:Number($("concept-pinch").value),enableEjector:$("concept-ejector-enabled").checked,etaEjector:$("concept-ejector-eta").valueAsNumber/100,suctionDrop:$("concept-suction-drop").valueAsNumber,dischargeDrop:$("concept-discharge-drop").valueAsNumber,iwtSuctionDrop:$("concept-iwt-drop").valueAsNumber,demandMode:absolute?"absolute":"fractions",coldDemand:$("concept-cold-demand").valueAsNumber,heatDemand:$("concept-heat-demand").valueAsNumber};
  for(const o of fixed.options)o.disabled=!input.enableEjector&&concepts.some(c=>c.id===o.value&&c.ejector);
  if(fixed.selectedOptions[0]?.disabled)fixed.value="direct";
  clear();lastInput=structuredClone(input);const ticket=seq,w=new Worker("/co2-cycle-concept-worker.mjs",{type:"module"});worker=w;
  w.onmessage=({data:d})=>{
   if(seq!==ticket||worker!==w||d.id!==ticket)return;
   if(d.progress){renderProgress(d.progress);return}
   w.terminate();worker=null;preview=null;
   if(d.error){$("concept-summary").replaceChildren();for(const id of ["concept-state","concept-plot","concept-schematic","concept-components"])$(id).replaceChildren();$("concept-status").textContent=d.error;return}
   data=d.result;render();
  };
  w.onerror=()=>{if(seq!==ticket||worker!==w)return;clear();$("concept-status").textContent="Konzeptmodul konnte nicht berechnet werden."};
  w.postMessage({id:ticket,input,mode:mode.value,fixedId:fixed.value,previousId:previous,baseline});
 }
 let lastBaseline=null,ready=false;
 const rerun=()=>{if(ready)run(getInput(),lastBaseline)};
 mode.onchange=()=>{$("concept-fixed-label").hidden=mode.value!=="fixed";if(mode.value==="fixed"&&previous)fixed.value=previous;rerun()};
 fixed.onchange=rerun;
 for(const id of ["concept-max-mid","concept-pinch","concept-ejector-enabled","concept-ejector-eta","concept-suction-drop","concept-discharge-drop","concept-iwt-drop","concept-demand-mode","concept-cold-demand","concept-heat-demand"])$(id).onchange=rerun;
 function start(input,baseline){ready=true;lastBaseline=baseline;run(input,baseline)}
 function invalidate(){ready=false;lastBaseline=null;clear()}
 function setBackground(bg){background=bg;if(data?.selected||preview)draw(data?.selected||preview)}
 function renderProgress(p){
  const box=$("concept-summary");box.replaceChildren();preview=p.selected;
  $("concept-status").textContent="Konzeptsuche läuft: "+p.completed+" / "+p.total+" Varianten untersucht. "+(preview?"Vorläufiger thermodynamisch geprüfter Betriebspunkt, kein Gesamtergebnis.":"Noch kein zulässiger Betriebspunkt gefunden.");
  $("concept-status").dataset.phase=preview?"preview":"search";
  if(!preview){document.dispatchEvent(new CustomEvent("co2-concept-progress",{detail:{completed:p.completed,total:p.total,hasPreview:false}}));return}
  const objective=lastInput.mode==="cold"?"EER":lastInput.mode==="energy"?"TER":"Heiz-COP";
  html(box,"h3","Vorläufig: "+preview.name+" · "+objective+" "+fmt(preview.score));
  metrics(box,[["Hochdruck",fmt(preview.high)+" bar(a)"],["Verdampfung",fmt(preview.te)+" °C"],["Qc",fmt(preview.qc)+" kW"],["Q₀",fmt(preview.q0)+" kW"],["Pel gesamt",fmt(preview.pTotal)+" kW"]]);
  html(box,"p","Nur die bisher untersuchten Konzepte sind berücksichtigt. Bericht und Wirtschaftlichkeitsvergleich bleiben bis zum Abschluss gesperrt.");
  draw(preview);
  document.dispatchEvent(new CustomEvent("co2-concept-progress",{detail:{completed:p.completed,total:p.total,hasPreview:true}}));
 }
 function draw(r){
  const plot=$("concept-plot"),scheme=$("concept-schematic"),stateBox=$("concept-state"),componentBox=$("concept-components");
  plot.replaceChildren();scheme.replaceChildren();stateBox.replaceChildren();componentBox.replaceChildren();
  svg(plot,"rect",{x:0,y:0,width:720,height:510,fill:"#fff"});
  for(let h=0;h<=800;h+=100){svg(plot,"line",{x1:X(h),x2:X(h),y1:40,y2:455,stroke:"#e3e9eb"});svg(plot,"text",{x:X(h),y:475,"text-anchor":"middle","font-size":12},h)}
  for(const p of [5,10,20,30,40,60,80,100,120,140]){svg(plot,"line",{x1:65,x2:690,y1:Y(p),y2:Y(p),stroke:"#e3e9eb"});svg(plot,"text",{x:55,y:Y(p)+4,"text-anchor":"end","font-size":12},p)}
  svg(plot,"text",{x:380,y:500,"text-anchor":"middle","font-size":13},"Enthalpie h [kJ/kg]");svg(plot,"text",{x:12,y:250,transform:"rotate(-90 12 250)","text-anchor":"middle","font-size":13},"Druck [bar(a)]");
  if(background)for(const l of background.lines||[]){if(!l.points?.length)continue;svg(plot,"polyline",{points:l.points.map(([h,p])=>X(h)+","+Y(p)).join(" "),stroke:l.kind==="sat"?"#718590":"#d6dfe2","stroke-width":l.kind==="sat"?1.8:.6,fill:"none"})}
  const map=new Map(r.nodes.map((s,i)=>[s.id,{...s,num:i+1}]));
  for(const e of r.edges){const a=map.get(e.from),b=map.get(e.to);if(!a||!b)continue;
   const x1=X(a.h/1000),y1=Y(a.p/1e5),x2=X(b.h/1000),y2=Y(b.p/1e5);
   if(Math.hypot(x2-x1,y2-y1)<1)continue;
   const l=svg(plot,"line",{x1,y1,x2,y2,stroke:colors[e.kind]||"#667","stroke-width":2.4,"stroke-dasharray":["mixing","separation","split","connection"].includes(e.kind)?"4 3":""});svg(l,"title",{},label[e.kind]+" "+a.num+" → "+b.num);
  }
  const show=s=>{stateBox.replaceChildren();html(stateBox,"h3",s.num+" · "+s.label);table(stateBox,["T °C","p bar(a)","h kJ/kg","s kJ/(kg·K)","ρ kg/m³","Dampfgehalt","Massenstrom kg/h","Zustand"],[[fmt(s.t-273.15),fmt(s.p/1e5),fmt(s.h/1000),fmt(s.s/1000,3),fmt(s.rho),s.q===null?"–":fmt(s.q*100)+" %",r.mass===null?"–":fmt(r.mass*s.m*3600),s.phase]])};
  // Multiple states can coincide physically. The state table below lists every ID.
  for(const s of map.values()){const c=svg(plot,"circle",{cx:X(s.h/1000),cy:Y(s.p/1e5),r:4.5,fill:"#153745",stroke:"#fff",tabindex:0,role:"button","aria-label":s.num+" "+s.label});svg(c,"title",{},s.num+" "+s.label);c.addEventListener("click",()=>show(s));c.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")show(s)});svg(plot,"text",{x:X(s.h/1000)+7,y:Y(s.p/1e5)-6,"font-size":10,fill:"#153745"},s.num)}
  const groups=new Map();for(const s of map.values()){const key=Math.round(s.p);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(s)}
  const levels=[...groups.entries()].sort((a,b)=>b[0]-a[0]),positions=new Map();
  svg(scheme,"rect",{x:0,y:0,width:900,height:340,fill:"#fff"});
  levels.forEach(([p,states],i)=>{const y=55+i*(220/Math.max(1,levels.length-1));const color=["#bb3a38","#aa7825","#1977b2"][i]||"#697e87";svg(scheme,"text",{x:12,y:y-22,fill:color,"font-size":13},fmt(p/1e5)+" bar(a)");svg(scheme,"line",{x1:12,x2:888,y1:y+17,y2:y+17,stroke:color,"stroke-opacity":.16});states.forEach((s,j)=>positions.set(s.id,{x:65+j*770/Math.max(1,states.length-1),y,color}))});
  const defs=svg(scheme,"defs");const marker=svg(defs,"marker",{id:"concept-arrow",markerWidth:7,markerHeight:7,refX:6,refY:3.5,orient:"auto"});svg(marker,"path",{d:"M0 0 L7 3.5 L0 7 Z",fill:"#607681"});
  r.edges.forEach((e,i)=>{const a=positions.get(e.from),b=positions.get(e.to);if(!a||!b)return;const offset=(i%3-1)*9;
   const bend=a.y===b.y?Math.min(315,a.y+27+offset):(a.y+b.y)/2+offset;
   const line=svg(scheme,"path",{d:"M"+a.x+" "+a.y+" L"+a.x+" "+bend+" L"+b.x+" "+bend+" L"+b.x+" "+b.y,fill:"none",stroke:colors[e.kind]||"#607681","stroke-width":1.5,"marker-end":"url(#concept-arrow)"});svg(line,"title",{},map.get(e.from).num+" → "+map.get(e.to).num+" · "+label[e.kind]);
  });
  for(const s of map.values()){const p=positions.get(s.id);svg(scheme,"rect",{x:p.x-16,y:p.y-12,width:32,height:24,rx:5,fill:p.color});svg(scheme,"text",{x:p.x,y:p.y+4,"text-anchor":"middle","font-size":12,fill:"#fff"},s.num)}
  html(componentBox,"h3","Komponenten und Zustandspunkte");
  table(componentBox,["Komponente","Zustandspunkte"],r.components.map(c=>[c.label,c.ports.map(p=>map.get(p)?.num??"–").join(" → ")]));
  html(componentBox,"h3","Alle Zustandspunkte");table(componentBox,["Nr.","Bezeichnung","p bar(a)","T °C","h kJ/kg","kg/h"],[...map.values()].map(s=>[s.num,s.label,fmt(s.p/1e5),fmt(s.t-273.15),fmt(s.h/1000),r.mass===null?"–":fmt(r.mass*s.m*3600)]));
 }
 function renderEconomics(){
  const target=$("concept-economics-result");target.replaceChildren();
  if(!data?.selected){html(target,"p","Zuerst einen gültigen Betriebspunkt berechnen.");return}
  const reference=data.rows.find(q=>q.id===$("concept-economic-reference").value);
  const hours=$("concept-hours").valueAsNumber,tariff=$("concept-tariff").valueAsNumber,extraInvestment=$("concept-investment").valueAsNumber;
  const e=compareAnnual({selected:data.selected,reference,mode:lastInput.mode,basis:data.basis,hours,tariff,extraInvestment});
  if(!e){html(target,"p","Absolute Anlagenleistung und gültige Kostenparameter erforderlich.");return}
  table(target,["Jährlicher Modellstrombedarf","Stromkosten pro Jahr"],[[fmt(e.current.kwh,0)+" kWh",fmt(e.current.cost,0)+" CHF"]]);
  if(e.comparable)table(target,["Vergleichsstrombedarf","Einsparung kWh/a","Einsparung CHF/a","Einfache Amortisation"],[[fmt(e.reference.kwh,0)+" kWh",fmt(e.kwhSaved,0),fmt(e.saving,0),e.payback===null?"–":fmt(e.payback,1)+" Jahre"]]);
  else html(target,"p","Kein Einsparvergleich: Referenz fehlt oder Nutzleistungen sind nicht identisch. Bei Wärmepumpen Qc, bei Kälteanlagen Q₀, bei Energiezentralen feste Nutzlasten vorgeben.");
  html(target,"p","Konstanter berechneter Betriebspunkt × äquivalente Betriebsstunden. Keine JAZ, keine Teillast, keine Tarife mit Leistungspreis. Amortisation ohne Zins, Wartung und Restwert.");
 }
 for(const id of ["concept-hours","concept-tariff","concept-investment","concept-economic-reference"])$(id).addEventListener("change",renderEconomics);
 $("concept-report").onclick=()=>{
  if(!data?.selected||!lastInput)return;
  const report=$("concept-print");
  report.replaceChildren();
  html(report,"h1","KLIMA-WP · R744 Konzeptbericht");
  html(report,"p","Thermodynamische Vorprüfung · "+new Date().toLocaleString("de-CH")+" · Keine verbindliche Anlagen- oder Sicherheitsauslegung.");
  const x=lastInput;
  table(report,["Eingabe","Wert"],[
   ["Betriebsart",x.mode==="heat"?"Wärmepumpe":x.mode==="cold"?"Kälteanlage":"Energiezentrale"],
   ["Quelle",x.sourceKnown?fmt(x.sourceIn)+" → "+fmt(x.sourceOut)+" °C ("+x.sourceFluid+")":"Unbekannt"],["Senke",x.sinkKnown?fmt(x.sinkIn)+" → "+fmt(x.sinkOut)+" °C ("+x.sinkFluid+")":"Unbekannt"],
   ["Verdampfung / Hochdruck",x.evapMode+" / "+x.highMode],["Leistungsvorgabe",data.basis==="fixed-useful-demands"?"Nutzkälte "+fmt(x.coldDemand)+" kW / Nutzwärme "+fmt(x.heatDemand)+" kW":x.powerType+" "+fmt(x.power)+" kW"],
   ["Wirkungsgrade isentrop / Motor / volumetrisch",fmt(x.etaIs*100,0)+" / "+fmt(x.etaMotor*100,0)+" / "+fmt(x.etaVol*100,0)+" %"],
   ["Pinch Verdampfer / Gaskühler / IWT",fmt(x.pinchEvap)+" / "+fmt(x.pinchHigh)+" / "+fmt(x.pinchInternal)+" K"],
   ["Gas-Ejektor Modell",x.enableEjector?"Aktiv · "+fmt(x.etaEjector*100,0)+" % Arbeitsrückgewinnung":"Aus"],["Druckobergrenzen HD / MD",fmt(x.maxHigh)+" / "+fmt(x.maxMid)+" bar(a)"],["Hilfsenergie",fmt(x.aux)+" kW"],["Saugleitung / Druckleitung / zusätzlicher IWT-Verlust",fmt(x.suctionDrop,2)+" / "+fmt(x.dischargeDrop,2)+" / "+fmt(x.iwtSuctionDrop,2)+" bar"]
  ]);
  for(const id of ["concept-summary","concept-plot","concept-technical","concept-schematic","concept-components","concept-comparison","concept-economics-result"]){const clone=$(id).cloneNode(true);clone.removeAttribute("id");report.append(clone);}
  html(report,"p","Stoffdaten: CoolProp HEOS R744, v8.1.0. BITZER KP-130-11 DE: approximierte Vorprüfungsgrenzen und Katalog-Fördervolumen. Keine Hersteller-Leistungsfreigabe. Äquivalente Leitungsdruckverluste als Modellannahmen; keine bestätigten Wärmeübertrager-Druckverlust-, Teillast- oder Komponentenkennfelder. Verdichter: geometrische Frequenzvorauswahl gemäss AT-744-2, maximal 50 Hz, keine Betriebspunktfreigabe. Ejektor: theoretische Arbeitsrückgewinnung, kein Gerätekennfeld. Zweistufenmodell mit nutzbarer Zwischenkühlung theoretisch. Separater Rückkühler nicht ausgelegt. Alle Ergebnisse numerische Modellwerte.");
  window.print();
 };
 function render(){
  const overview=$("concept-summary"),box=$("concept-technical"),comparison=$("concept-comparison");overview.replaceChildren();box.replaceChildren();comparison.replaceChildren();
  const {selected:r,best,rows}=data;
  if(!r)for(const id of ["concept-state","concept-plot","concept-schematic","concept-components"])$(id).replaceChildren();
  $("concept-status").dataset.phase="complete";
  $("concept-status").textContent=r?"Beste gefundene thermodynamische Variante – keine komponentenvalidierte Freigabe.":"Kein konvergierter Betriebspunkt im untersuchten Raster.";
  const objective=getInput().mode==="cold"?"EER":getInput().mode==="energy"?"TER":"Heiz-COP";
  if(r){
   html(overview,"h3",r.name+" · "+objective+" "+fmt(r.score));
   metrics(overview,[[objective,fmt(r.score)],["Pel gesamt",fmt(r.pTotal)+" kW"],["Qc Wärme",fmt(r.qc)+" kW"],["Q₀ Kälte",fmt(r.q0)+" kW"],["Hochdruck",fmt(r.high)+" bar(a)"],["Verdampfung",fmt(r.te)+" °C"]]);
   if(r.ejector)html(overview,"p","Theoretisches Ejektor-Modell, keine Herstellerfreigabe."+ (data.fallback?" Beste Variante ohne Ejektor: "+data.fallback.name+" · "+objective+" "+fmt(data.fallback.score)+".":""));
   table(box,["Hochdruck","Mitteldruck","Verdampfung","Flashgas","Heissgas","Pel gesamt"],[[fmt(r.high)+" bar(a)",r.mid===null?"–":fmt(r.mid)+" bar(a)",fmt(r.te)+" °C",fmt(r.flash*100,1)+" %",fmt(r.discharge,1)+" °C",r.pTotal===null?"–":fmt(r.pTotal)+" kW"]]);
   table(box,["Qc","Q₀","Rückkühlung","Gesamtmassenstrom","Flashgasmassenstrom","Parallelanteil am Flashgas"],[[fmt(r.qc)+" kW",fmt(r.q0)+" kW",fmt(r.rejectedHeat)+" kW",r.mass===null?"–":fmt(r.mass*3600)+" kg/h",r.mass===null?"–":fmt(r.mass*(r.ejector?.receiverVapour??r.flash)*3600)+" kg/h",r.ejector?"–":fmt(r.alpha*100,1)+" %"]]);
   if(r.demandMode==="absolute"){table(box,["Nutzwärme","Nutzkälte","Nutzwärme-COP","Nutzkälte-EER"],[[fmt(r.usefulHeat)+" kW",fmt(r.usefulCold)+" kW",fmt(r.usefulHeatCOP),fmt(r.usefulColdEER)]]);html(box,"p","Feste Nutzlasten; Rückkühlung ohne separates Temperaturprofil noch nicht verifiziert.");}
   table(box,["Heiz-COP brutto","EER brutto","TER","Pel Verdichter"],[[fmt(r.heat),fmt(r.cold),fmt(r.total),r.pel===null?"–":fmt(r.pel)+" kW"]]);
   if(r.id!==best.id)html(box,"p","Einfacheres bzw. gleich komplexes Konzept innerhalb der Toleranz von 0,2 % gewählt; numerisch bester Punkt: "+best.name+" ("+fmt(best.score)+").");
   if(previousSnapshot&&previousSnapshot.id!==r.id){const old=rows.find(q=>q.id===previousSnapshot.id&&Number.isFinite(q.score));html(box,"p",old?"Konzeptwechsel: "+r.name+" erreicht unter den aktuellen Eingaben "+fmt((r.score/old.score-1)*100)+" % mehr "+objective+" als "+old.name+".":"Konzeptwechsel: Für die vorherige Variante wurde unter den aktuellen Eingaben kein konvergierter Punkt gefunden.");}
   previous=r.id;previousSnapshot={id:r.id};
   if(r.ejector){
    const e=r.ejector;
    html(box,"p","Theoretischer Ejektor-Betriebspunkt. Keine bestätigte Baugrösse, Kennfeldfreigabe oder Teillastregelung. Konventionellen Rückfallbetrieb separat auslegen.");
    table(box,["Druckanhebung","Entrainment Ratio","Treibanteil","Ansauganteil Verdampfer","Treibmassenstrom","Ansaugmassenstrom"],[[fmt(e.liftBar)+" bar",fmt(e.entrainment,3),fmt(e.beta*100,1)+" %",fmt(e.suctionFraction*100,1)+" %",e.motiveMass===null?"–":fmt(e.motiveMass)+" kg/h",e.suctionMass===null?"–":fmt(e.suctionMass)+" kg/h"]]);
    if(data.fallback)html(box,"p","Beste gefundene Variante ohne Ejektor: "+data.fallback.name+" · "+objective+" "+fmt(data.fallback.score)+". Modellvorteil "+fmt((r.score/data.fallback.score-1)*100)+" %.");
    html(box,"p","Arbeitsrückgewinnung: "+fmt(e.etaRecovery*100,0)+" % Modellannahme, kein pauschaler Effizienzbonus. Flashgasanteil bezogen auf den Sammlereintritt inklusive rezirkuliertem Ansaugstrom.");
   }
   if(r.pressureLosses)html(box,"p","Modell-Druckverluste je Verdichter: Saug "+fmt(r.pressureLosses.suction,2)+" bar, Druck "+fmt(r.pressureLosses.discharge,2)+" bar, zusätzlich IWT saugseitig "+fmt(r.pressureLosses.iwtSuction,2)+" bar. Keine hydraulische Dimensionierung.");
   if(r.intercooling)table(box,["Zwischenkühlung","Wasseraustritt Zwischenkühler","Min. Pinch"],[[r.mass===null?fmt(r.intercooling.specific/1000)+" kJ/kg":fmt(r.intercooling.kw)+" kW",fmt(r.intercooling.sinkBetween)+" °C",fmt(r.intercooling.pinch)+" K"]]);
   if(r.exchangers.length)table(box,["IWT","Wärmeleistung","Min. Pinch"],r.exchangers.map(e=>[e.id==="flash"?"Flashgas-IWT":"Sauggas-IWT",r.mass===null?fmt(e.duty/1000)+" kJ/kg":fmt(e.duty*r.mass/1000)+" kW",fmt(e.profile.min)+" K"]));
   table(box,["Verdichterstufe","Saug-/Druckstutzen bar(a)","Massenstrom kg/h","Hubvolumen m³/h","Theoretische Vorauswahl","Alternativen"],r.stages.map(s=>[s.name,fmt(s.pIn/1e5)+" / "+fmt(s.pOut/1e5),fmt(s.mass),fmt(s.required),s.frequencyOptions?.length?s.frequencyOptions[0].count+" × "+s.frequencyOptions[0].model+" · "+fmt(s.frequencyOptions[0].frequency,1)+" Hz":"Leistung eingeben",s.frequencyOptions?.slice(1,4).map(o=>o.count+" × "+o.model+" · "+fmt(o.frequency,1)+" Hz").join(" / ")||"–"]));
   html(box,"p","Modell-Hubvolumen exakt auf den berechneten Massenstrom abgestimmt: gleiche Verdichter je Stufe, alle aktiv, Drehzahl proportional zum Fördervolumen. Vorauswahl bis 50 Hz. Mechanische Mindestfrequenz nach BITZER AT-744-2. Keine bestätigte Motorstrom-, Temperatur- oder Teillastfreigabe; keine frequenzabhängige Effizienzannahme.");
   draw(r);
  }
  table(comparison,["Anlagenkonzept",objective,"Pel gesamt kW","HD bar(a)","MD bar(a)","Flashgas %","Heissgas °C","Abweichung zum Besten","Komponenten","Verdichterstufen","Validierungsstatus"],rows.map(q=>[q.name,fmt(q.score),fmt(q.pTotal),fmt(q.high),fmt(q.mid),Number.isFinite(q.flash)?fmt(q.flash*100,1):"–",fmt(q.discharge,1),best&&Number.isFinite(q.score)?fmt(100*(1-q.score/best.score))+" %":"–",q.components?.length??"–",q.stages?.length??"–",q.status==="thermodynamic-screened"?(q.ejector?"Theoretisches Ejektormodell; Kennfeld fehlt":"Thermodynamisch geprüft, Herstellerdaten fehlen"):q.reason]));
  html(comparison,"p","Nur berechnete Varianten werden energetisch sortiert. Fehlende Kennfelder erhalten keine geschätzte Effizienz. Kein globaler Optimalitätsnachweis.");
  const select=$("concept-economic-reference"),oldReference=select.value;select.replaceChildren();
  for(const q of rows.filter(q=>Number.isFinite(q.score))){const o=html(select,"option",q.name);o.value=q.id}
  if([...select.options].some(o=>o.value===oldReference))select.value=oldReference;else if([...select.options].some(o=>o.value==="direct"))select.value="direct";
  $("concept-report").disabled=!r;renderEconomics();
  if(data.sensitivity?.length){
   const eff=data.efficiencies;
   html(comparison,"h3","Sensitivität der Modellwirkungsgrade");
   html(comparison,"p","Aktuelles Modell: ηis "+fmt(eff.etaIs*100,0)+" %, ηMotor "+fmt(eff.etaMotor*100,0)+" %, ηvol "+fmt(eff.etaVol*100,0)+" %.");
   table(comparison,["Konzept","Aktuelles "+objective,...data.sensitivity.map(s=>s.name+" "+objective)],rows.filter(q=>Number.isFinite(q.score)).map(q=>[q.name,fmt(q.score),...data.sensitivity.map(s=>{const p=s.results.find(v=>v.id===q.id);return Number.isFinite(p?.score)?fmt(p.score):"Punkt nicht zulässig"})]));
   for(const s of data.sensitivity)html(comparison,"p",s.name+": ηis "+fmt(s.etaIs*100,0)+" %, ηMotor "+fmt(s.etaMotor*100,0)+" %, ηvol "+fmt(s.etaVol*100,0)+" %.");
   html(comparison,"p","Szenarien bei den unveränderten, zuvor optimierten Drücken und IWT-Einstellungen. Verdichtertemperaturen, Energiebilanz und Pinch werden neu gerechnet. Keine erneute Optimierung und kein statistischer Vertrauensbereich; keine Hersteller-Leistungsgarantie.");
  }
 }
 return {start,invalidate,setBackground};
}
