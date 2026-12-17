import {mountTenderPoints} from "./co2-cycle-tender-ui.mjs";
import {mountCycleReport} from "./co2-cycle-report-client.mjs";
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

function drawEnergy(parent,r,x){
 parent.replaceChildren();
 const absolute=r.mass!==null,unit=absolute?"kW":"kJ/kg";
 const q0=absolute?r.q0:r.q0Specific/1000,qc=absolute?r.qc:r.qcSpecific/1000;
 const pel=absolute?r.pTotal:r.wSpecific/1000/x.etaMotor;
 const loss=pel-(absolute?r.mass*r.wSpecific/1000:r.wSpecific/1000);
 if(![q0,qc,pel,loss].every(Number.isFinite)||loss< -1e-6)return;
 const v=svg(parent,"svg",{viewBox:"0 0 360 220",role:"img","aria-label":"Energieflussbilanz des ausgewählten Konzepts","data-q0":q0,"data-qc":qc,"data-pel":pel,"data-loss":Math.max(0,loss)});
 const scale=38/Math.max(qc,q0+pel),f=(a,b,c,d,w,color)=>svg(v,"path",{d:"M"+a+" "+b+" L"+c+" "+d,stroke:color,"stroke-width":Math.max(0,w*scale),fill:"none"});
 f(15,66,135,66,q0,"#1977b2");f(15,150,135,150,pel,"#d69a25");f(225,66,345,66,qc,"#bb3a38");f(225,150,345,150,loss,"#718590");
 svg(v,"rect",{x:135,y:42,width:90,height:130,rx:9,fill:"#153745"});
 svg(v,"text",{x:180,y:101,fill:"#fff","font-size":16,"font-weight":700,"text-anchor":"middle"},"R744");
 svg(v,"text",{x:180,y:119,fill:"#fff","font-size":10,"text-anchor":"middle"},"Kreisprozess");
 for(const [a,b,name,w,color] of [[15,32,"Q₀ Kälte",q0,"#1977b2"],[15,119,"P elektrisch",pel,"#986713"],[345,32,"Qc Wärme",qc,"#bb3a38"],[345,119,"Verluste",loss,"#536570"]]){
  const align=a<180?"start":"end";svg(v,"text",{x:a,y:b,"text-anchor":align,fill:color,"font-size":11},name);svg(v,"text",{x:a,y:b+15,"text-anchor":align,fill:color,"font-size":12,"font-weight":700},fmt(w)+" "+unit);
 }
 svg(v,"text",{x:180,y:202,"text-anchor":"middle","font-size":11,fill:"#42616f"},"Q₀ + P elektrisch = Qc + Verluste");
 if(absolute&&x.mode==="energy")html(parent,"p","Nutzwärme "+fmt(r.usefulHeat)+" kW · Nutzkälte "+fmt(r.usefulCold)+" kW · nicht genutzte Wärme "+fmt(r.rejectedHeat)+" kW. Qc und Q₀ im Diagramm sind Bruttoleistungen.");
 html(parent,"p",absolute?"Verluste = Motorverluste und separat modellierte Hilfsenergie; keine zusätzliche Nutzwärme.":"Spezifische Bilanz ohne absolute Leistungsvorgabe und ohne Hilfsenergie.");
}
function componentSymbol(parent,c,map){
 const card=html(parent,"div");card.className="concept-symbol-card";
 const v=svg(card,"svg",{viewBox:"0 0 100 65",role:"img","aria-label":c.label});
 const stroke="#153745",base={stroke,fill:"#fff","stroke-width":2,"stroke-linejoin":"round"};
 const line=(x1,y1,x2,y2)=>svg(v,"line",{x1,y1,x2,y2,stroke,"stroke-width":2});
 const path=d=>svg(v,"path",{...base,d});
 const name=c.label.toLowerCase();
 let type="line";
 if(/^(suction|discharge)-loss-/.test(c.id)){type="line";line(8,32,92,32);path("M43 24 L57 32 L43 40")}
 else if(name.includes("verdichter")){type="compressor";line(7,32,30,32);line(70,32,93,32);svg(v,"circle",{...base,cx:50,cy:32,r:20});path("M39 19 L62 32 L39 45 Z")}
 else if(name.includes("sammler")){type="receiver";line(7,32,32,32);line(50,4,50,13);line(50,52,50,61);svg(v,"rect",{...base,x:32,y:12,width:36,height:42,rx:12});line(33,38,67,38)}
 else if(name.includes("ejektor")){type="ejector";line(4,32,20,32);line(47,4,47,22);line(80,32,96,32);path("M20 17 L50 27 L80 17 L80 47 L50 37 L20 47 Z");path("M20 26 L43 32 L20 38 Z")}
 else if(/ventil|bypass/.test(name)){type="valve";line(7,32,27,32);line(73,32,93,32);path("M27 18 L50 32 L27 46 Z M73 18 L50 32 L73 46 Z")}
 else if(/iwt|kühler|kondensator|verdampfer/.test(name)){type="exchanger";line(7,32,28,32);line(72,32,93,32);svg(v,"rect",{...base,x:28,y:12,width:44,height:40,rx:3});path("M34 42 L42 22 L50 42 L58 22 L66 42");if(name.includes("iwt")){line(40,3,40,12);line(60,52,60,62)}}
 else if(name.includes("mischung")){type="junction";line(8,32,92,32);line(50,8,50,32);svg(v,"circle",{cx:50,cy:32,r:4,fill:stroke})}
 else{line(8,32,92,32);path("M43 24 L57 32 L43 40")}
 card.dataset.symbol=type;
 html(card,"strong",c.label);
 html(card,"small","Zustände: "+c.ports.map(p=>map.get(p)?.num??"–").join(" · "));
}
function curveLabels(plot,background,occupied){
 if(!background)return;
 const seen=new Set();
 const free=(x,y,w,h)=>x>68&&x+w<690&&y-h>40&&y<455&&!occupied.some(o=>x<o.x+o.w+2&&x+w+2>o.x&&y-h<o.y+o.h+2&&y+2>o.y);
 for(const l of background.lines||[]){
  if(!["temp","entropy","quality"].includes(l.kind))continue;
  const key=l.kind+l.label;if(seen.has(key))continue;
  const caption=l.kind==="entropy"?"s "+l.label:l.kind==="quality"?"x "+l.label:l.label;
  const w=caption.length*5.5;
  const points=[...l.points].filter(([h,p])=>Number.isFinite(h)&&Number.isFinite(p)&&p>5&&p<145);
  const target=l.kind==="temp"?105:l.kind==="entropy"?12:22;
  points.sort((a,b)=>Math.abs(Math.log(a[1]/target))-Math.abs(Math.log(b[1]/target)));
  for(const [h,p] of points){const x=X(h)+3,y=Y(p)-3;if(!free(x,y,w,10))continue;
   svg(plot,"text",{x,y,"font-size":10,fill:l.kind==="temp"?"#866444":l.kind==="entropy"?"#55788b":"#64748b",stroke:"#fff","stroke-width":2,"paint-order":"stroke",class:"concept-curve-label","data-kind":l.kind},caption);
   occupied.push({x,y:y-10,w,h:10});seen.add(key);break;
  }
 }
}

export function makeConceptUI(getInput){
 let worker=null,seq=0,previous=null,previousSnapshot=null,data=null,background=null,lastInput=null,preview=null;
 const mode=$("concept-mode"),fixed=$("concept-fixed");
 for(const spec of concepts){const o=html(fixed,"option",spec.name);o.value=spec.id}

 const limitFields=[
  ["concept-max-mid","Maximaler Mitteldruck",1,80,80,"bar(a)"],
  ["concept-pinch","Minimaler IWT-Pinch",.5,15,3,"K"],
  ["concept-ejector-eta","Ejektor-Arbeitsrückgewinnung",1,40,21,"%"],
  ["concept-suction-drop","Saugleitungs-Druckverlust",0,5,.2,"bar"],
  ["concept-discharge-drop","Druckleitungs-Druckverlust",0,5,.5,"bar"],
  ["concept-iwt-drop","Zusätzlicher IWT-Druckverlust",0,5,.1,"bar"]
 ];
 const loadFields=[["concept-cold-demand","Nutzkälte",.1,Infinity,100,"kW"],["concept-heat-demand","Nutzwärme",0,Infinity,100,"kW"]];
 function clearGuidance(){
  const g=$("concept-guidance");g.hidden=true;g.replaceChildren();
  document.querySelectorAll("[data-concept-invalid]").forEach(el=>{el.removeAttribute("data-concept-invalid");el.removeAttribute("aria-invalid");el.removeAttribute("aria-describedby")});
  document.querySelectorAll(".concept-field-error").forEach(el=>el.remove());
 }
 function reveal(el){
  for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==="DETAILS")p.open=true;
 }
 function guide(title,entries){
  const g=$("concept-guidance");g.hidden=false;g.replaceChildren();html(g,"strong",title);
  for(const entry of entries){
   const {id,message,reset}=entry,el=id?$(id):null;
   const line=html(g,"div");line.className="concept-guide-item";html(line,"p",message);
   if(!el)continue;
   if(reset!==undefined){
    el.dataset.conceptInvalid="true";el.setAttribute("aria-invalid","true");reveal(el);
    const hint=html(el.parentElement,"p",message);hint.className="concept-field-error";hint.id=id+"-error";el.setAttribute("aria-describedby",hint.id);
   }
   const jump=html(line,"button","Eingabe öffnen");jump.type="button";jump.onclick=()=>{reveal(el);el.scrollIntoView({block:"center",behavior:"smooth"});el.focus({preventScroll:true})};
   if(reset!==undefined){const fix=html(line,"button","Standardwert "+String(reset).replace(".",",")+" übernehmen");fix.type="button";fix.onclick=()=>{el.value=reset;el.dispatchEvent(new Event("change",{bubbles:true}))}}
  }
 }
 function validate(input,absolute){
  const issues=[];
  for(const [id,name,min,max,reset,unit] of [...limitFields,...(absolute?loadFields:[])]){
   const el=$(id),v=el.valueAsNumber;
   if(!Number.isFinite(v)||v<min||v>max){
    const range=Number.isFinite(max)?fmt(min,1)+"–"+fmt(max,1):"mindestens "+fmt(min,1);
    issues.push({id,reset,message:name+": "+(Number.isFinite(v)?fmt(v,2)+" "+unit:"kein gültiger Zahlenwert")+". Zulässig: "+range+" "+unit+"."});
   }
  }
  if(issues.length){$("concept-status").textContent="Eingabe korrigieren – Berechnung noch nicht gestartet.";guide("Bitte korrigiere die markierten Werte.",issues);return false}
  if(input.sourceKnown&&input.sourceFluid==="Water"&&input.sourceOut<.01){$("concept-status").textContent="Wärmequelle: Wasser unter dem Gefrierpunkt.";guide("Wärmeträger oder Temperatur ändern.",[{id:"n-sourceOut",message:"Quellenaustritt über den Gefrierpunkt anheben."},{id:"sourceFluid",message:"Oder einen passenden Glykol-Wärmeträger mit geeigneter Konzentration wählen."}]);return false}
  if(absolute&&(!input.sourceKnown||!input.sinkKnown)){$("concept-status").textContent="Temperaturangaben fehlen für feste Nutzlasten.";guide("Beide Medien-Temperaturpaare werden benötigt.",[...(!input.sourceKnown?[{id:"sourceKnown",message:"Quellentemperaturen aktivieren und eingeben."}]:[]),...(!input.sinkKnown?[{id:"sinkKnown",message:"Senkentemperaturen aktivieren und eingeben."}]:[])]);return false}
  return true;
 }
 function noPoint(){
  const entries=[];
  if(lastInput?.highMode==="manual")entries.push({id:"highMode",message:"Hochdruck auf Automatisch stellen oder den manuellen Hochdruck prüfen."});
  if(lastInput?.evapMode==="manual")entries.push({id:"evapMode",message:"Verdampfung auf Fluidtemperaturen stellen oder die Verdampfungstemperatur prüfen."});
  if(mode.value==="fixed")entries.push({id:"concept-mode",message:"Automatische Anlagenkonzept-Suche statt eines festen Konzepts versuchen."});
  if(lastInput?.sinkKnown)entries.push({id:"n-sinkOut",message:"Wasseraustrittstemperatur prüfen; eine tiefere Temperatur kann die Wärmeabgabe erleichtern."});
  if(lastInput?.sourceKnown)entries.push({id:"n-sourceOut",message:"Quellenaustrittstemperatur prüfen; eine höhere Temperatur kann die Verdampfung erleichtern."});
  entries.push({id:"n-maxHigh",message:"Eingestellte Hochdruck-Obergrenze prüfen. Rechengrenzen sind keine Sicherheitsfreigabe."});
  guide("Kein zulässiger Punkt im Suchraster. Mögliche nächste Schritte – keine eindeutige Fehlerursache ermittelt.",entries);
 }

 function clear(){
  clearGuidance();
  seq++;if(worker)worker.terminate();worker=null;data=null;preview=null;lastInput=null;$("concept-print").replaceChildren();$("concept-report").disabled=$("concept-inquiry").disabled=true;reportActions.invalidate();tenderPoints.setReady();$("cycle-print-report").disabled=true;$("concept-economics-result").replaceChildren();
  $("concept-status").dataset.phase="pending";$("concept-status").textContent="Konzeptsuche läuft – keine aktuellen Endergebnisse.";
  for(const id of ["concept-summary","concept-technical","concept-comparison","concept-state","concept-plot","concept-schematic","concept-components","concept-energy-flow","concept-symbols"])$(id).replaceChildren();
 }
 function run(input,baseline=null){
  const energy=input.mode==="energy";
  $("concept-energy-demands").hidden=!energy;
  const absolute=energy&&$("concept-demand-mode").value==="absolute";
  $("concept-absolute-demands").hidden=!absolute;
  input={...input,maxMid:Number($("concept-max-mid").value),pinchInternal:Number($("concept-pinch").value),enableEjector:$("concept-ejector-enabled").checked,etaEjector:$("concept-ejector-eta").valueAsNumber/100,suctionDrop:$("concept-suction-drop").valueAsNumber,dischargeDrop:$("concept-discharge-drop").valueAsNumber,iwtSuctionDrop:$("concept-iwt-drop").valueAsNumber,demandMode:absolute?"absolute":"fractions",coldDemand:$("concept-cold-demand").valueAsNumber,heatDemand:$("concept-heat-demand").valueAsNumber};
  for(const o of fixed.options)o.disabled=!input.enableEjector&&concepts.some(c=>c.id===o.value&&c.ejector);
  if(fixed.selectedOptions[0]?.disabled)fixed.value="direct";
  clear();lastInput=structuredClone(input);if(!validate(input,absolute))return;const ticket=seq,w=new Worker("/co2-cycle-concept-worker.mjs",{type:"module"});worker=w;
  w.onmessage=({data:d})=>{
   if(seq!==ticket||worker!==w||d.id!==ticket)return;
   if(d.progress){renderProgress(d.progress);return}
   w.terminate();worker=null;preview=null;
   if(d.error){$("concept-summary").replaceChildren();for(const id of ["concept-state","concept-plot","concept-schematic","concept-components","concept-energy-flow","concept-symbols"])$(id).replaceChildren();$("concept-status").textContent=d.error;guide("Berechnung nicht möglich.",[{message:"Prüfe die Eingaben oder versuche einen anderen Betriebspunkt. Es wurde kein Ergebnis freigegeben."},{id:"concept-mode",message:"Anlagenkonzept überprüfen."}]);return}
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
  drawEnergy($("concept-energy-flow"),r,lastInput);
  const symbols=$("concept-symbols");symbols.classList.add("concept-symbol-grid");symbols.replaceChildren();
  svg(plot,"rect",{x:0,y:0,width:720,height:510,fill:"#fff"});
  for(let h=0;h<=800;h+=100){svg(plot,"line",{x1:X(h),x2:X(h),y1:40,y2:455,stroke:"#e3e9eb"});svg(plot,"text",{x:X(h),y:475,"text-anchor":"middle","font-size":12},h)}
  for(const p of [5,10,20,30,40,60,80,100,120,140]){svg(plot,"line",{x1:65,x2:690,y1:Y(p),y2:Y(p),stroke:"#e3e9eb"});svg(plot,"text",{x:55,y:Y(p)+4,"text-anchor":"end","font-size":12},p)}
  svg(plot,"text",{x:380,y:500,"text-anchor":"middle","font-size":13},"Enthalpie h [kJ/kg]");svg(plot,"text",{x:12,y:250,transform:"rotate(-90 12 250)","text-anchor":"middle","font-size":13},"Druck [bar(a)]");
  if(background)for(const l of background.lines||[]){if(!l.points?.length)continue;svg(plot,"polyline",{points:l.points.map(([h,p])=>X(h)+","+Y(p)).join(" "),stroke:l.kind==="sat"?"#718590":l.kind==="temp"?"#e1cdb9":l.kind==="entropy"?"#c8dbe3":"#d6dfe2","stroke-width":l.kind==="sat"?1.8:.75,fill:"none"})}
  const map=new Map(r.nodes.map((s,i)=>[s.id,{...s,num:i+1}]));
  for(const e of r.edges){const a=map.get(e.from),b=map.get(e.to);if(!a||!b)continue;
   const x1=X(a.h/1000),y1=Y(a.p/1e5),x2=X(b.h/1000),y2=Y(b.p/1e5);
   if(Math.hypot(x2-x1,y2-y1)<1)continue;
   const l=svg(plot,"line",{x1,y1,x2,y2,stroke:colors[e.kind]||"#667","stroke-width":2.4,"stroke-dasharray":["mixing","separation","split","connection"].includes(e.kind)?"4 3":""});svg(l,"title",{},label[e.kind]+" "+a.num+" → "+b.num);
  }
  const show=s=>{stateBox.replaceChildren();html(stateBox,"h3",s.num+" · "+s.label);table(stateBox,["T °C","p bar(a)","h kJ/kg","s kJ/(kg·K)","ρ kg/m³","Dampfgehalt","Massenstrom kg/h","Zustand"],[[fmt(s.t-273.15),fmt(s.p/1e5),fmt(s.h/1000),fmt(s.s/1000,3),fmt(s.rho),s.q===null?"–":fmt(s.q*100)+" %",r.mass===null?"–":fmt(r.mass*s.m*3600),s.phase]])};
  // Multiple states can coincide physically. The state table below lists every ID.
  const occupied=[];
  for(const s of map.values())occupied.push({x:X(s.h/1000)-6,y:Y(s.p/1e5)-6,w:12,h:12});
  for(const s of map.values()){
   const cx=X(s.h/1000),cy=Y(s.p/1e5);
   const c=svg(plot,"circle",{cx,cy,r:4.5,fill:"#153745",stroke:"#fff",tabindex:0,role:"button","aria-label":s.num+" "+s.label});svg(c,"title",{},s.num+" "+s.label);c.addEventListener("click",()=>show(s));c.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show(s)}});
   const w=String(s.num).length*7+6;
   let pos;
   outer:for(const radius of [12,24,36,48,60,72,84,96,108])for(const angle of [-Math.PI/4,-3*Math.PI/4,Math.PI/4,3*Math.PI/4,0,Math.PI,-Math.PI/2,Math.PI/2]){
    const x=cx+Math.cos(angle)*radius-w/2,y=cy+Math.sin(angle)*radius-7;
    if(x<68||x+w>690||y<40||y+14>455||occupied.some(o=>x<o.x+o.w+2&&x+w+2>o.x&&y<o.y+o.h+2&&y+16>o.y))continue;
    pos={x,y,w,h:14};break outer;
   }
   if(!pos)continue;
   occupied.push(pos);
   svg(plot,"line",{x1:cx,y1:cy,x2:pos.x+w/2,y2:pos.y+7,stroke:"#8295a0","stroke-width":.8,"pointer-events":"none"});
   const group=svg(plot,"g",{class:"concept-point-label",cursor:"pointer"});
   svg(group,"rect",{x:pos.x,y:pos.y,width:w,height:14,rx:3,fill:"#fff",stroke:"#8295a0","stroke-width":.6});
   svg(group,"text",{x:pos.x+w/2,y:pos.y+10.5,"font-size":10,fill:"#153745","text-anchor":"middle"},s.num);
   group.addEventListener("click",()=>show(s));
  }
  curveLabels(plot,background,occupied);
  for(const c of r.components)componentSymbol(symbols,c,map);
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
 function buildReport(){
  if(!data?.selected||!lastInput)return;
  const report=$("concept-print"),r=data.selected,x=lastInput;
  report.replaceChildren();
  const field=id=>$(id).value.trim();
  const project=field("project-name")||"CO₂-Kreisprozess",ref=field("project-ref");
  const generated=new Date().toLocaleDateString("de-CH"),modeLabel=x.mode==="heat"?"Wärmepumpe":x.mode==="cold"?"Kälteanlage":"Energiezentrale",objective=x.mode==="heat"?"Heiz-COP":x.mode==="cold"?"EER":"TER";
  const header=html(report,"header");header.className="kwp-report-header";
  const logo=html(header,"img");logo.src="/assets/klima-wp-logo-header.png";logo.alt="KLIMA-WP";logo.width=936;logo.height=153;
  const meta=html(header,"div");html(meta,"strong","TECHNISCHE VORPLANUNG");html(meta,"small","R744 · "+generated);
  const content=html(report,"div");content.className="kwp-report-body";
  const kicker=html(content,"p","CO₂ · KREISPROZESS-SIMULATION");kicker.className="kwp-report-kicker";
  html(content,"h1","R744 Konzeptbericht");
  const name=html(content,"h2",project);name.className="kwp-report-project";
  const fields=[["Referenz",ref],["Standort",field("project-location")],["Auftraggeber / Planer",field("project-client")],["Betriebsart",modeLabel]].filter(([,v])=>v);
  metrics(content,fields);
  if(field("project-notes")){const notes=html(content,"p",field("project-notes"));notes.className="kwp-report-notes"}
  const hero=html(content,"section");hero.className="kwp-report-result";
  html(hero,"p","AUSGEWÄHLTES ANLAGENKONZEPT").className="kwp-report-kicker";
  html(hero,"h2",r.name);
  metrics(hero,[[objective,fmt(r.score)],["Heizleistung Qc",r.qc===null?"–":fmt(r.qc)+" kW"],["Kälteleistung Q₀",r.q0===null?"–":fmt(r.q0)+" kW"],["Elektrische Leistung",r.pTotal===null?"–":fmt(r.pTotal)+" kW"],["Hochdruck",fmt(r.high)+" bar(a)"],["Verdampfung",fmt(r.te)+" °C"]]);
  function section(title){const s=html(content,"section");s.className="kwp-report-section";html(s,"h2",title);return s}
  function cloneInto(parent,id){const clone=$(id).cloneNode(true);clone.removeAttribute("id");parent.append(clone);return clone}
  const inputs=section("01  Betriebsbedingungen");
  table(inputs,["Parameter","Vorgabe"],[
   ["Wärmequelle",x.sourceKnown?fmt(x.sourceIn)+" → "+fmt(x.sourceOut)+" °C · "+x.sourceFluid:"Nicht vorgegeben"],
   ["Wärmesenke",x.sinkKnown?fmt(x.sinkIn)+" → "+fmt(x.sinkOut)+" °C · "+x.sinkFluid:"Nicht vorgegeben"],
   ["Verdampfung / Hochdruck", (x.evapMode==="manual"?fmt(x.evap)+" °C":"Automatisch")+" / "+(x.highMode==="manual"?fmt(x.high)+" bar(a)":"Automatisch")],
   ["Leistungsvorgabe",data.basis==="fixed-useful-demands"?"Nutzkälte "+fmt(x.coldDemand)+" kW / Nutzwärme "+fmt(x.heatDemand)+" kW":x.power>0?({qc:"Qc",q0:"Q₀",pel:"Pel"}[x.powerType]||x.powerType)+" "+fmt(x.power)+" kW":"Keine absolute Leistung"],
   ["Wirkungsgrade isentrop / Motor",fmt(x.etaIs*100,0)+" / "+fmt(x.etaMotor*100,0)+" %"],
   ["Sauggasüberhitzung",fmt(x.superheat)+" K"],
   ["Minimaler Temperaturabstand Verdampfer / Gaskühler / IWT",fmt(x.pinchEvap)+" / "+fmt(x.pinchHigh)+" / "+fmt(x.pinchInternal)+" K"],
   ["Druckobergrenzen HD / MD",fmt(x.maxHigh)+" / "+fmt(x.maxMid)+" bar(a)"],
   ["Maximale Heissgastemperatur / Druckverhältnis",fmt(x.maxDischarge)+" °C / "+fmt(x.maxRatio)],
   ["Hilfsenergie",fmt(x.aux)+" kW"],
   ["Druckverluste Saug / Druck / zusätzlicher IWT",fmt(x.suctionDrop,2)+" / "+fmt(x.dischargeDrop,2)+" / "+fmt(x.iwtSuctionDrop,2)+" bar"],
   ["Ejektor",x.enableEjector?"Mitverglichen · "+fmt(x.etaEjector*100,0)+" % angenommene Arbeitsrückgewinnung":"Nicht mitverglichen"]
  ]);
  const chart=section("02  Kreisprozess und Energiefluss");chart.classList.add("kwp-report-new-page");
  cloneInto(chart,"concept-plot");html(chart,"p","log(p)-h · R744 · Isothermen, Isentropen und Dampfgehaltslinien").className="kwp-report-caption";
  const energy=html(chart,"div");energy.className="kwp-report-energy";cloneInto(energy,"concept-energy-flow");
  const tech=section("03  Technische Ergebnisse");cloneInto(tech,"concept-technical");
  const scheme=section("04  Anlagenkonzept und Zustandspunkte");scheme.classList.add("kwp-report-new-page");cloneInto(scheme,"concept-symbols");cloneInto(scheme,"concept-schematic");html(scheme,"p","Vereinfachtes Funktionsschema · keine ausführungsreife R&I-Zeichnung.").className="kwp-report-caption";cloneInto(scheme,"concept-components");
  const compare=section("05  Variantenvergleich");compare.classList.add("kwp-report-new-page");
  table(compare,["Anlagenkonzept",objective,"Pel kW","HD bar(a)"],data.rows.map(q=>[q.name,fmt(q.score),fmt(q.pTotal),fmt(q.high)]));
  html(compare,"p","Nur thermodynamisch zulässige gefundene Varianten erhalten einen Effizienzwert. Kein globaler Optimalitätsnachweis.");
  const economy=section("06  Wirtschaftlichkeit");cloneInto(economy,"concept-economics-result");
  const note=html(content,"aside");note.className="kwp-report-note";html(note,"strong","Berechnungsgrundlage");html(note,"p","Theoretische Betriebspunktberechnung auf Basis von CoolProp HEOS R744, vorgegebenen Wirkungsgraden und angenommenen Druckverlusten. Die Ergebnisse ersetzen keine verbindliche Anlagen- oder Sicherheitsauslegung.");
  const footer=html(content,"footer");footer.className="kwp-report-footer";html(footer,"strong","KLIMA-WP");html(footer,"span","klima-wp.ch · CO₂-Systeme");
  return {report,project,ref,concept:r.name,mode:modeLabel,objective,score:r.score,revision:seq};
 }
 const reportActions=mountCycleReport({buildReport,isCurrent:ticket=>ticket===seq&&!!data?.selected});
 const tenderPoints=mountTenderPoints(()=>data?.selected&&lastInput?{input:lastInput,result:data.selected}:null);
 $("cycle-print-report").onclick=()=>{if(buildReport())window.print();};
 function render(){
  const overview=$("concept-summary"),box=$("concept-technical"),comparison=$("concept-comparison");overview.replaceChildren();box.replaceChildren();comparison.replaceChildren();
  const {selected:r,best,rows}=data;
  if(!r)for(const id of ["concept-state","concept-plot","concept-schematic","concept-components","concept-energy-flow","concept-symbols"])$(id).replaceChildren();
  $("concept-status").dataset.phase="complete";
  $("concept-status").textContent=r?"Bestes gefundenes Anlagenkonzept":"Kein konvergierter Betriebspunkt im untersuchten Raster.";
  if(!r)noPoint();
  const objective=getInput().mode==="cold"?"EER":getInput().mode==="energy"?"TER":"Heiz-COP";
  if(r){
   html(overview,"h3",r.name+" · "+objective+" "+fmt(r.score));
   metrics(overview,[[objective,fmt(r.score)],["Pel gesamt",fmt(r.pTotal)+" kW"],["Qc Wärme",fmt(r.qc)+" kW"],["Q₀ Kälte",fmt(r.q0)+" kW"],["Hochdruck",fmt(r.high)+" bar(a)"],["Verdampfung",fmt(r.te)+" °C"]]);
   if(r.ejector)html(overview,"p","Ejektormodell."+ (data.fallback?" Beste Variante ohne Ejektor: "+data.fallback.name+" · "+objective+" "+fmt(data.fallback.score)+".":""));
   table(box,["Hochdruck","Mitteldruck","Verdampfung","Flashgas","Heissgas","Pel gesamt"],[[fmt(r.high)+" bar(a)",r.mid===null?"–":fmt(r.mid)+" bar(a)",fmt(r.te)+" °C",fmt(r.flash*100,1)+" %",fmt(r.discharge,1)+" °C",r.pTotal===null?"–":fmt(r.pTotal)+" kW"]]);
   table(box,["Qc","Q₀","Rückkühlung","Gesamtmassenstrom","Flashgasmassenstrom","Parallelanteil am Flashgas"],[[fmt(r.qc)+" kW",fmt(r.q0)+" kW",fmt(r.rejectedHeat)+" kW",r.mass===null?"–":fmt(r.mass*3600)+" kg/h",r.mass===null?"–":fmt(r.mass*(r.ejector?.receiverVapour??r.flash)*3600)+" kg/h",r.ejector?"–":fmt(r.alpha*100,1)+" %"]]);
   if(r.demandMode==="absolute"){table(box,["Nutzwärme","Nutzkälte","Nutzwärme-COP","Nutzkälte-EER"],[[fmt(r.usefulHeat)+" kW",fmt(r.usefulCold)+" kW",fmt(r.usefulHeatCOP),fmt(r.usefulColdEER)]]);html(box,"p","Feste Nutzlasten; Rückkühlung ohne separates Temperaturprofil noch nicht verifiziert.");}
   table(box,["Heiz-COP brutto","EER brutto","TER","Pel Verdichter"],[[fmt(r.heat),fmt(r.cold),fmt(r.total),r.pel===null?"–":fmt(r.pel)+" kW"]]);
   if(r.id!==best.id)html(box,"p","Einfacheres bzw. gleich komplexes Konzept innerhalb der Toleranz von 0,2 % gewählt; numerisch bester Punkt: "+best.name+" ("+fmt(best.score)+").");
   if(previousSnapshot&&previousSnapshot.id!==r.id){const old=rows.find(q=>q.id===previousSnapshot.id&&Number.isFinite(q.score));html(box,"p",old?"Konzeptwechsel: "+r.name+" erreicht unter den aktuellen Eingaben "+fmt((r.score/old.score-1)*100)+" % mehr "+objective+" als "+old.name+".":"Konzeptwechsel: Für die vorherige Variante wurde unter den aktuellen Eingaben kein konvergierter Punkt gefunden.");}
   previous=r.id;previousSnapshot={id:r.id};
   if(r.ejector){
    const e=r.ejector;
    html(box,"p","Ejektorberechnung mit angenommener Arbeitsrückgewinnung.");
    table(box,["Druckanhebung","Entrainment Ratio","Treibanteil","Ansauganteil Verdampfer","Treibmassenstrom","Ansaugmassenstrom"],[[fmt(e.liftBar)+" bar",fmt(e.entrainment,3),fmt(e.beta*100,1)+" %",fmt(e.suctionFraction*100,1)+" %",e.motiveMass===null?"–":fmt(e.motiveMass)+" kg/h",e.suctionMass===null?"–":fmt(e.suctionMass)+" kg/h"]]);
    if(data.fallback)html(box,"p","Beste gefundene Variante ohne Ejektor: "+data.fallback.name+" · "+objective+" "+fmt(data.fallback.score)+". Modellvorteil "+fmt((r.score/data.fallback.score-1)*100)+" %.");
    html(box,"p","Arbeitsrückgewinnung: "+fmt(e.etaRecovery*100,0)+" % Modellannahme, kein pauschaler Effizienzbonus. Flashgasanteil bezogen auf den Sammlereintritt inklusive rezirkuliertem Ansaugstrom.");
   }
   if(r.pressureLosses)html(box,"p","Modell-Druckverluste je Verdichter: Saug "+fmt(r.pressureLosses.suction,2)+" bar, Druck "+fmt(r.pressureLosses.discharge,2)+" bar, zusätzlich IWT saugseitig "+fmt(r.pressureLosses.iwtSuction,2)+" bar. Keine hydraulische Dimensionierung.");
   metrics(box,[["Kleinster Temperaturabstand Verdampfer",r.low?.min==null?"Nicht prüfbar":fmt(r.low.min)+" K"],["Kleinster Temperaturabstand Gaskühler",r.highProfile?.min==null?"Nicht prüfbar":fmt(r.highProfile.min)+" K"]]);
   if(r.intercooling)table(box,["Zwischenkühlung","Wasseraustritt Zwischenkühler","Min. Pinch"],[[r.mass===null?fmt(r.intercooling.specific/1000)+" kJ/kg":fmt(r.intercooling.kw)+" kW",fmt(r.intercooling.sinkBetween)+" °C",fmt(r.intercooling.pinch)+" K"]]);
   if(r.exchangers.length)table(box,["IWT","Wärmeleistung","Min. Pinch"],r.exchangers.map(e=>[e.id==="flash"?"Flashgas-IWT":"Sauggas-IWT",r.mass===null?fmt(e.duty/1000)+" kJ/kg":fmt(e.duty*r.mass/1000)+" kW",fmt(e.profile.min)+" K"]));
   table(box,["Verdichterstufe","Saug-/Druckstutzen bar(a)","Massenstrom kg/h","Heissgas °C"],r.stages.map(s=>[s.name,fmt(s.pIn/1e5)+" / "+fmt(s.pOut/1e5),fmt(s.mass),fmt(s.discharge)]));
   draw(r);
  }
  table(comparison,["Anlagenkonzept",objective,"Pel gesamt kW","HD bar(a)","MD bar(a)","Flashgas %","Heissgas °C","Abweichung zum Besten","Komponenten","Verdichterstufen","Validierungsstatus"],rows.map(q=>[q.name,fmt(q.score),fmt(q.pTotal),fmt(q.high),fmt(q.mid),Number.isFinite(q.flash)?fmt(q.flash*100,1):"–",fmt(q.discharge,1),best&&Number.isFinite(q.score)?fmt(100*(1-q.score/best.score))+" %":"–",q.components?.length??"–",q.stages?.length??"–",q.status==="thermodynamic-screened"?(q.ejector?"Theoretisches Ejektormodell":"Thermodynamisch geprüft"):q.reason]));
  html(comparison,"p","Nur berechnete Varianten werden energetisch sortiert. Kein globaler Optimalitätsnachweis.");
  const select=$("concept-economic-reference"),oldReference=select.value;select.replaceChildren();
  for(const q of rows.filter(q=>Number.isFinite(q.score))){const o=html(select,"option",q.name);o.value=q.id}
  if([...select.options].some(o=>o.value===oldReference))select.value=oldReference;else if([...select.options].some(o=>o.value==="direct"))select.value="direct";
  reportActions.setReady(!!r);tenderPoints.setReady();$("cycle-print-report").disabled=!r;renderEconomics();
  if(data.sensitivity?.length){
   const eff=data.efficiencies;
   html(comparison,"h3","Sensitivität der Modellwirkungsgrade");
   html(comparison,"p","Aktuelles Modell: ηis "+fmt(eff.etaIs*100,0)+" %, ηMotor "+fmt(eff.etaMotor*100,0)+" %.");
   table(comparison,["Konzept","Aktuelles "+objective,...data.sensitivity.map(s=>s.name+" "+objective)],rows.filter(q=>Number.isFinite(q.score)).map(q=>[q.name,fmt(q.score),...data.sensitivity.map(s=>{const p=s.results.find(v=>v.id===q.id);return Number.isFinite(p?.score)?fmt(p.score):"Punkt nicht zulässig"})]));
   for(const s of data.sensitivity)html(comparison,"p",s.name+": ηis "+fmt(s.etaIs*100,0)+" %, ηMotor "+fmt(s.etaMotor*100,0)+" %.");
   html(comparison,"p","Szenarien bei den unveränderten, zuvor optimierten Drücken und IWT-Einstellungen. Verdichtertemperaturen, Energiebilanz und Pinch werden neu gerechnet. Keine erneute Optimierung und kein statistischer Vertrauensbereich; keine garantierte Anlagenleistung.");
  }
 }
 return {start,invalidate,setBackground};
}
