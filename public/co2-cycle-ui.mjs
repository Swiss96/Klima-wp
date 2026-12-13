import {defaults,couple,temperatureBounds} from "./co2-cycle-engine.mjs";
import {makeConceptUI} from "./co2-cycle-concept-ui.mjs";
import {parseManufacturerMaps} from "./co2-cycle-manufacturer-maps.mjs";
const $=id=>document.getElementById(id), f=(n,d=1)=>Number.isFinite(n)?n.toLocaleString("de-CH",{minimumFractionDigits:d,maximumFractionDigits:d}):"–";
let input={...defaults},result=null,reference=null,diagram=null,revision=0,busy=false,pending=null,timer;
let study=null,studyWorker=null,studyPending=false,studyError=null,studyCurve=false;
const conceptUI=makeConceptUI(()=>({...input}));
let localMaps={schema:"klima-wp.bitzer-map.v1",maps:[]},importRevision=0;
$("map-file").onchange=async e=>{
 const ticket=++importRevision,file=e.target.files[0];if(!file)return;
 localMaps={schema:"klima-wp.bitzer-map.v1",maps:[]};
 schedule();
 try{
  if(file.size>2e6)throw Error("Datei grösser als 2 MB.");
  const raw=await file.text();if(ticket!==importRevision)return;
  localMaps.maps=parseManufacturerMaps(raw);
  $("map-status").textContent=localMaps.maps.length+" Kennfelder lokal geladen. Herkunft und Herstellerfreigabe nicht automatisch verifiziert.";
 }catch(err){if(ticket!==importRevision)return;$("map-status").textContent=String(err.message||err)}
 schedule();
};
$("map-clear").onclick=()=>{importRevision++;localMaps.maps=[];$("map-file").value="";$("map-status").textContent="Keine Kennfelddatei geladen.";schedule()};
$("map-voltage").onchange=$("map-connection").onchange=()=>schedule();
const presets=[["Brauchwarmwasser","heat",10,5,10,65],["Hochtemperatur-WP","heat",15,10,15,90],["Prozesswärme","heat",25,20,20,105],["Fussbodenheizung","heat",10,5,30,35],["Radiatorenheizung","heat",10,5,45,65],["Kaltwassersatz","cold",12,7,25,35],["Tiefkälte / Sole","cold",-5,-10,25,35],["Hotel-Energiezentrale","energy",12,7,10,65],["Industrielle Energiezentrale","energy",20,15,20,90],["Abwärmenutzung","heat",30,25,10,80]];
const cfg={
 sourceIn:["Eintritt","°C",-15,35,.5],sourceOut:["Austritt","°C",-18,32,.5],sinkIn:["Eintritt","°C",5,90,.5],sinkOut:["Austritt","°C",8,110,.5],
 evap:["Verdampfung","°C",-40,30,.5],high:["Hochdruck","bar(a)",6,130,.5],outlet:["CO₂-Austritt","°C",-30,100,.5],
 power:["Leistung","kW",0,1000,1],superheat:["Überhitzung","K",10,10,1],etaIs:["Isentroper Wirkungsgrad","%",.3,1,.01,100],etaMotor:["Motorwirkungsgrad","%",.3,1,.01,100],etaVol:["Volumetrischer Wirkungsgrad","%",.3,1,.01,100],pinchEvap:["Pinch Verdampfer","K",.5,15,.5],pinchHigh:["Pinch Gaskühler","K",.5,15,.5],spread:["Min. Fluidspreizung","K",.5,15,.5],maxHigh:["Max. Hochdruck","bar(a)",40,130,1],maxDischarge:["Max. Heissgas","°C",60,140,5],maxRatio:["Max. Druckverhältnis","",1.1,20,.1],aux:["Hilfsleistung","kW",0,100,.1],heatUse:["Nutzungsanteil Wärme","%",0,1,.01,100],coldUse:["Nutzungsanteil Kälte","%",0,1,.01,100],sourceGlycol:["Glykol Quelle","%",.1,.6,.01,100],sinkGlycol:["Glykol Senke","%",.1,.6,.01,100]};
const groups={"source-controls":["sourceIn","sourceOut"],"sink-controls":["sinkIn","sinkOut"],"evap-controls":["evap"],"high-controls":["high","outlet"],"power-controls":["power"],"advanced-controls":["superheat","etaIs","etaMotor","etaVol","pinchEvap","pinchHigh","spread","maxHigh","maxDischarge","maxRatio","aux","heatUse","coldUse"],"glycol-controls":["sourceGlycol","sinkGlycol"]};
for(const [id,keys] of Object.entries(groups)){
 $(id).innerHTML=keys.map(k=>{const [name,unit,min,max,step,scale=1]=cfg[k];return '<div class="cycle-field" id="field-'+k+'"><label for="r-'+k+'">'+name+' <span>'+unit+'</span></label><div><input aria-label="'+name+' Schieberegler" id="r-'+k+'" type="range" min="'+min*scale+'" max="'+max*scale+'" step="'+step*scale+'"><input aria-label="'+name+' Zahlenwert" id="n-'+k+'" type="number" min="'+min*scale+'" '+(k==="power"?"":'max="'+max*scale+'"')+' step="'+step*scale+'"></div></div>'}).join("");
 if(id==="source-controls"||id==="sink-controls")$(id).insertAdjacentHTML("beforeend",'<p class="cycle-spread" id="'+id+'-spread"></p>');
}
for(const [k,c] of Object.entries(cfg)){
 const scale=c[5]||1;
 const set=v=>{v=Number(v)/scale;if(!Number.isFinite(v))return;v=Math.max(c[2],k==="power"?v:Math.min(c[3],v));if(k in temperatureBounds)input=couple(input,k,v);else{input[k]=v;if(k==="spread"){input=couple(input,"sourceIn",input.sourceIn);input=couple(input,"sinkOut",input.sinkOut);}if(k==="maxHigh")input.high=Math.min(input.high,input.maxHigh);if(k==="high")input.high=Math.min(input.high,input.maxHigh)}refresh();schedule()};
 $("r-"+k).addEventListener("input",e=>set(e.target.value));$("n-"+k).addEventListener("change",e=>{if(e.target.value!=="")set(e.target.value);else refresh()});
}
$("cycle-preset").innerHTML='<option value="">Individuelle Bedingungen</option>'+presets.map((p,i)=>'<option value="'+i+'">'+p[0]+'</option>').join("");
$("cycle-preset").onchange=e=>{if(e.target.value==="")return;const [,mode,sourceIn,sourceOut,sinkIn,sinkOut]=presets[+e.target.value];input={...input,mode,sourceIn,sourceOut,sinkIn,sinkOut,evapMode:"auto",highMode:"auto",sourceKnown:true,sinkKnown:true,spread:3,sourceFluid:sourceOut<0?"MEG":"Water",powerType:mode==="cold"?"q0":"qc"};refresh();schedule()};
for(const k of ["evapMode","highMode","sourceFluid","sinkFluid","powerType","bitzerProfile"]){$(k).onchange=e=>{input[k]=e.target.value;if(input.evapMode==="auto")input.sourceKnown=true;if(input.highMode==="auto")input.sinkKnown=true;refresh();schedule()}}
for(const k of ["sourceKnown","sinkKnown"]){$(k).onchange=e=>{input[k]=e.target.checked;refresh();schedule()}}
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{input.mode=b.dataset.mode;input.powerType=input.mode==="cold"?"q0":"qc";refresh();schedule()});
function refresh(){
 $("r-superheat").disabled=$("n-superheat").disabled=true;
 for(const [k,c] of Object.entries(cfg)){const v=input[k]*(c[5]||1);$("r-"+k).value=v;$("n-"+k).value=+v.toFixed(4)}
 for(const k of ["evapMode","highMode","sourceFluid","sinkFluid","powerType","bitzerProfile"])$(k).value=input[k];
 for(const k of ["sourceKnown","sinkKnown"])$(k).checked=input[k];
 $("source-known-wrap").hidden=input.evapMode!=="manual";$("sink-known-wrap").hidden=input.highMode!=="manual";
 $("source-controls").hidden=!input.sourceKnown;$("sink-controls").hidden=!input.sinkKnown;$("evap-controls").hidden=input.evapMode!=="manual";
 $("high-controls").hidden=input.highMode!=="manual";$("field-outlet").hidden=input.sinkKnown;
 $("field-sourceGlycol").hidden=input.sourceFluid==="Water";$("field-sinkGlycol").hidden=input.sinkFluid==="Water";
 $("field-heatUse").hidden=$("field-coldUse").hidden=input.mode!=="energy";
 $("source-controls-spread").textContent="Spreizung: "+f(input.sourceIn-input.sourceOut)+" K";$("sink-controls-spread").textContent="Spreizung: "+f(input.sinkOut-input.sinkIn)+" K";
 $("source-title").textContent=input.mode==="heat"?"Wärmequelle":"Kaltwasser / Sole";$("sink-title").textContent=input.mode==="cold"?"Rückkühlwasser":"Heizwasser / Warmwasser";
 document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===input.mode)));
}
const worker=new Worker("/co2-cycle-worker.mjs",{type:"module"});
worker.onmessage=({data})=>{
 if(data.diagram){diagram=data.diagram;draw();conceptUI.setBackground(diagram);if(data.diagramOnly){busy=false;dispatch()}return}
 if(data.diagramError){if(data.diagramOnly){busy=false;dispatch()}return}
 busy=false;
 if(data.id===revision){result=data.result||null;$("cycle-status").textContent=data.error||"Berechnet · "+result.regime+" · BITZER-Vorprüfung bestanden, keine Herstellerfreigabe";render();startStudy()}
 dispatch();
};
worker.onerror=()=>{busy=false;pending=null;result=null;$("cycle-status").textContent="Berechnungsmodul konnte nicht geladen werden.";render()};
function dispatch(){if(busy||!pending)return;busy=true;worker.postMessage(pending);pending=null}
let referenceRequested=-1;
function requestReference(){
 if(!$("direct-reference").open||referenceRequested===revision)return;
 referenceRequested=revision;$("cycle-status").textContent="Berechnung läuft …";
 pending={id:revision,input:{...input},maps:localMaps,supply:{voltageV:Number($("map-voltage").value),connection:$("map-connection").value.trim()}};dispatch();
}
$("direct-reference").addEventListener("toggle",()=>{if($("direct-reference").open)requestReference()});
function schedule(){revision++;cancelStudy();conceptUI.invalidate();result=null;$("cycle-status").textContent=$("direct-reference").open?"Berechnung läuft …":"Referenzrechnung beim Öffnen verfügbar.";render();clearTimeout(timer);pending=null;timer=setTimeout(()=>{conceptUI.start({...input},null);requestReference()},200)}
// Generate the common EOS chart once; do not solve a hidden reference cycle.
busy=true;worker.postMessage({diagramOnly:true});
function cancelStudy(){
 if(studyWorker)studyWorker.terminate();
 studyWorker=null;study=null;studyPending=false;studyError=null;studyCurve=false;
}
function startStudy(){
 const curve=$("pressure-details").open;
 if(!result||(!curve&&input.highMode!=="manual"))return;
 if(study&&(!curve||study.points.length))return;
 if(studyPending&&(!curve||studyCurve))return;
 if(studyWorker)studyWorker.terminate();
 studyPending=true;studyCurve=curve;studyError=null;
 const ticket=revision,w=new Worker("/co2-cycle-pressure-worker.mjs",{type:"module"});
 studyWorker=w;renderPressure();
 const finish=(data)=>{
  w.terminate();
  if(ticket!==revision||studyWorker!==w)return;
  studyWorker=null;studyPending=false;study=data.study||null;studyError=data.error||null;renderPressure();
 };
 w.onmessage=({data})=>finish(data);
 w.onerror=()=>finish({error:"Hochdruckanalyse konnte nicht geladen werden."});
 w.postMessage({id:ticket,input:{...input},current:result,curve});
}
$("pressure-details").addEventListener("toggle",()=>{if($("pressure-details").open)startStudy()});
function renderPressure(){
 const panel=$("cycle-pressure-summary"),caption=$("pressure-caption"),svg=$("pressure-plot");
 panel.replaceChildren();svg.replaceChildren();
 caption.textContent=!result?"Kein gültiger aktueller Betriebspunkt.":studyPending?"Kennlinie wird berechnet …":studyError||"Für die Kennlinie diesen Bereich öffnen.";
 const label=input.mode==="heat"?"Heiz-COP":input.mode==="cold"?"EER":"Gesamt-COP";
 if(result&&(input.highMode==="manual"||study)){
  const heading=document.createElement("h3");heading.textContent="Hochdruckvergleich";panel.append(heading);
  if(!study||!study.best){
   const p=document.createElement("p");p.textContent=studyPending?"Automatischer Referenzpunkt wird berechnet …":studyError||study?.notice||"Automatischer Referenzpunkt noch nicht bestimmbar.";panel.append(p);
  }else{
   panel.insertAdjacentHTML("beforeend",details([["Aktueller Hochdruck",study.current.p,"bar(a)",2],["Bester gefundener Hochdruck",study.best.p,"bar(a)",2],["Druckabweichung (Ist − Referenz)",study.pressureDifference,"bar",2],["Aktuell "+label,study.current.score,"",2],["Referenz "+label,study.best.score,"",2],["Relativer Effizienzverlust",study.efficiencyLoss,"%",2],["Verdampfung Ist / Referenz",study.current.te,"°C",2],["Verdampfung Referenz",study.best.te,"°C",2]]));
   const p=document.createElement("p");p.className="cycle-note";p.textContent=(study.fixedOutlet?"CO₂-Austrittstemperatur konstant. ":"Gleiche Wärmeträgertemperaturen. ")+(study.comparisonBasis==="fixed-evaporation"?"Verdampfung konstant. ":"Automatische ND-Suche berücksichtigt. ")+"Numerisches Rasteroptimum, keine globale Garantie; kein Hersteller-Leistungskennfeld.";
   panel.append(p);
  }
 }
 if(!study?.points?.length)return;
 const pts=study.points,good=pts.filter(p=>Number.isFinite(p.score));
 caption.textContent="Verdampfung konstant bei "+f(study.curveTe,2)+" °C · "+label+" · "+good.length+" von "+pts.length+" geprüften Druckpunkten zulässig.";
 if(!good.length){caption.textContent+=" Keine darstellbare Kennlinie.";return}
 const xmin=pts[0].p,xmax=pts[pts.length-1].p;
 const ymax=Math.max(1,...good.map(p=>p.score),study.current.score)*1.12;
 const px=p=>55+(p-xmin)/Math.max(1,xmax-xmin)*620,py=v=>255-v/ymax*220;
 add(svg,"rect",{x:0,y:0,width:700,height:310,fill:"#fff"});
 for(let i=0;i<=4;i++){
  const y=ymax*i/4;
  add(svg,"line",{x1:55,x2:675,y1:py(y),y2:py(y),stroke:"#dce5e8"});
  add(svg,"text",{x:48,y:py(y)+4,"text-anchor":"end","font-size":12,fill:"#536570"},f(y,1));
 }
 for(let i=0;i<=5;i++){
  const p=xmin+(xmax-xmin)*i/5;
  add(svg,"line",{x1:px(p),x2:px(p),y1:35,y2:255,stroke:"#e4eaed"});
  add(svg,"text",{x:px(p),y:274,"text-anchor":"middle","font-size":12,fill:"#536570"},f(p,0));
 }
 add(svg,"text",{x:365,y:300,"text-anchor":"middle","font-size":13},"Hochdruck [bar(a)]");
 add(svg,"text",{x:55,y:19,"font-size":13,fill:"#153745"},label);
 let run=[];
 const flush=()=>{if(run.length>1)add(svg,"polyline",{points:run.map(p=>px(p.p)+","+py(p.score)).join(" "),fill:"none",stroke:"#146e85","stroke-width":2});run=[]};
 for(const p of pts){
  if(!Number.isFinite(p.score)){
   flush();const x=px(p.p),y=255;add(svg,"path",{d:"M"+(x-2.5)+" "+(y-2.5)+" l5 5 m-5 0 l5 -5",stroke:"#aab4b9",fill:"none"});continue;
  }
  if(run.length&&run.at(-1).p<73.773&&p.p>73.773)flush();
  run.push(p);
  const dot=add(svg,"circle",{cx:px(p.p),cy:py(p.score),r:2.2,fill:"#146e85"});add(dot,"title",{},f(p.p,2)+" bar(a): "+f(p.score,3));
 }
 flush();
 const peak=good.reduce((a,b)=>a.score>=b.score?a:b);
 const marker=(v,color,name,radius)=>{
  const x=px(v.p),y=py(v.score);
  add(svg,"line",{x1:x,x2:x,y1:y,y2:255,stroke:color,"stroke-dasharray":"4 4"});
  const c=add(svg,"circle",{cx:x,cy:y,r:radius,fill:color,stroke:"#fff","stroke-width":1.5});add(c,"title",{},name+" · "+f(v.p,2)+" bar(a) · "+f(v.score,3));
 };
 marker(peak,"#24835e","Bester Punkt der Kennlinie",7);
 marker(study.current,"#e68a23","Aktueller Punkt",4.5);
 caption.textContent+=" · Grün: bester Punkt bei konstantem ND ("+f(peak.p,2)+" bar(a)) · Orange: Ist.";
 if(study.best&&Math.abs(study.best.te-study.curveTe)>1e-7)caption.textContent+=" Die gemeinsame ND-/HD-Referenz liegt bei anderer Verdampfung und deshalb nicht auf dieser Kennlinie.";
}
function metric(name,val,unit,d=1){return '<div><span>'+name+'</span><strong>'+f(val,d)+' <small>'+unit+'</small></strong></div>'}
function details(rows){return '<dl class="cycle-dl">'+rows.map(([label,v,u,d=1])=>'<div><dt>'+label+'</dt><dd>'+f(v,d)+' '+u+'</dd></div>').join("")+'</dl>'}
const NS="http://www.w3.org/2000/svg";
function el(name,attrs={},text){const n=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(text!==undefined)n.textContent=text;return n}
function add(svg,name,attrs,text){const n=el(name,attrs,text);svg.append(n);return n}
let view=[0,0,720,510];
const X=h=>65+(h+50)/850*625,Y=p=>455-Math.log(p/5)/Math.log(145/5)*415;
function path(svg,points,stroke,width=1,dash="",marker=""){if(points.length<2)return;add(svg,"path",{d:points.map(([h,p],i)=>(i?"L":"M")+X(h)+" "+Y(p)).join(" "),fill:"none",stroke,"stroke-width":width,"stroke-dasharray":dash,...(marker?{"marker-end":"url(#"+marker+")"}:{})})}
function draw(){
 const svg=$("cycle-plot");svg.replaceChildren();svg.setAttribute("viewBox",view.join(" "));
 add(svg,"rect",{x:0,y:0,width:720,height:510,fill:"#fff"});
 for(let h=0;h<=800;h+=100){add(svg,"line",{x1:X(h),x2:X(h),y1:40,y2:455,stroke:"#e2e8ed"});add(svg,"text",{x:X(h),y:473,"text-anchor":"middle",fill:"#536570","font-size":12},h)}
 for(const p of [5,10,20,30,40,60,80,100,120,140]){add(svg,"line",{x1:65,x2:690,y1:Y(p),y2:Y(p),stroke:"#e2e8ed"});add(svg,"text",{x:57,y:Y(p)+4,"text-anchor":"end","font-size":12,fill:"#536570"},p)}
 add(svg,"text",{x:380,y:498,"text-anchor":"middle","font-size":13},"Enthalpie h [kJ/kg]");add(svg,"text",{x:12,y:260,transform:"rotate(-90 12 260)","text-anchor":"middle","font-size":13},"Druck p [bar(a)]");
 if(diagram){for(const l of diagram.lines){const color={sat:"#61788b",quality:"#b8c5cc",temp:"#d9b7ad",entropy:"#a9bec7"}[l.kind];path(svg,l.points,color,l.kind==="sat"?1.8:.7,l.kind==="quality"?"3 3":"");}if(diagram.critical)add(svg,"circle",{cx:X(diagram.critical[0]),cy:Y(diagram.critical[1]),r:4,fill:"#536570"})}
 const statePoint=s=>[s.h/1000,s.p/1e5];
 if(reference){const v=reference.states.map(statePoint);path(svg,[...v,v[0]],"#888",2,"6 4")}
 if(!result)return;
 const v=result.states.map(statePoint),colors=["#e68a23","#ca3840","#2b996b","#1577ba"],defs=add(svg,"defs",{});
 for(let i=0;i<4;i++){const m=add(defs,"marker",{id:"arr"+i,markerWidth:6,markerHeight:6,refX:5,refY:3,orient:"auto"});add(m,"path",{d:"M0 0 L6 3 L0 6 Z",fill:colors[i]})}
 path(svg,[v[0],statePoint(result.ideal)],"#888",1.5,"5 4");
 for(let i=0;i<4;i++){const j=(i+1)%4;path(svg,[v[i],v[j]],colors[i],3,"","arr"+i);const mid=[(v[i][0]+v[j][0])/2,Math.sqrt(v[i][1]*v[j][1])];const watts=[result.m.pel,result.m.qc,null,result.m.q0][i];if(watts!==null)add(svg,"text",{x:X(mid[0]),y:Y(mid[1])-10,fill:colors[i],"text-anchor":"middle","font-size":12},["Pel ","Qc ","","Q₀ "][i]+f(watts)+" kW");}
 v.forEach(([h,p],i)=>{const c=add(svg,"circle",{cx:X(h),cy:Y(p),r:7,fill:"#153745",stroke:"#fff","stroke-width":1.5,tabindex:0,role:"button","aria-label":"Zustandspunkt "+(i+1)});const s=result.states[i];add(c,"title",{},(i+1)+": "+f(s.t-273.15)+" °C, "+f(s.p/1e5)+" bar(a), "+f(s.h/1000)+" kJ/kg");c.onclick=()=>showState(i);c.onkeydown=e=>{if(e.key==="Enter"||e.key===" ")showState(i)};add(svg,"text",{x:X(h)+10,y:Y(p)+15,fill:"#153745","font-size":13,"font-weight":"bold"},i+1)});
}
function showState(i){const s=result?.states[i];if(!s)return;$("cycle-state").innerHTML="<h3>Zustandspunkt "+(i+1)+"</h3>"+details([["Temperatur",s.t-273.15,"°C"],["Druck",s.p/1e5,"bar(a)"],["Enthalpie",s.h/1000,"kJ/kg"],["Entropie",s.s/1000,"kJ/(kg·K)",3],["Dichte",s.rho,"kg/m³"],["Dampfgehalt",s.q===null?null:s.q*100,"%",1]])}
function profile(id,profile){const svg=$(id);svg.replaceChildren();if(!profile?.points?.length){add(svg,"text",{x:20,y:30},"Keine Fluidtemperaturen verfügbar.");return}const a=profile.points,min=Math.min(...a.flatMap(p=>[p.ref,p.fluid]))-2,max=Math.max(...a.flatMap(p=>[p.ref,p.fluid]))+2;const x=u=>45+u*620,y=t=>210-(t-min)/(max-min)*180;for(const key of ["ref","fluid"])add(svg,"polyline",{points:a.map(p=>x(p.u)+","+y(p[key])).join(" "),stroke:key==="ref"?"#bd4840":"#1577ba",fill:"none","stroke-width":2.5});const p=a.reduce((a,b)=>a.d<b.d?a:b);add(svg,"line",{x1:x(p.u),x2:x(p.u),y1:y(p.ref),y2:y(p.fluid),stroke:"#172c39","stroke-width":2});add(svg,"text",{x:45,y:20,"font-size":13},"CO₂ (rot) · Fluid (blau) · min. ΔT "+f(p.d,2)+" K");if(profile.converged)add(svg,"text",{x:45,y:35,"font-size":11,fill:"#536570"},"Untergrenze "+f(profile.lowerBound,3)+" K · "+profile.evaluations+" Stützstellen");for(let i=0;i<=4;i++)add(svg,"text",{x:x(i/4),y:235,"text-anchor":"middle","font-size":12},i*25+" %");}
function energy(){const svg=$("cycle-energy");svg.replaceChildren();if(!result){return}const m=result.m,absolute=m.m!==null,q0=absolute?m.q0:result.q0/1000,qc=absolute?m.qc:result.qc/1000,pel=absolute?m.pTotal:result.w/1000/input.etaMotor,loss=pel-(absolute?m.pverd:result.w/1000),scale=70/Math.max(qc,q0+pel);const unit=absolute?" kW":" kJ/kg";for(const [x1,y1,x2,y2,q,color,label] of [[25,65,320,95,q0,"#1577ba","Q₀"],[25,155,320,115,pel,"#d6a326",absolute?"P gesamt":"Pel"],[380,100,675,75,qc,"#ca3840","Qc"],[380,135,675,170,loss,"#8b969b","Verluste"]]){add(svg,"line",{x1,y1,x2,y2,stroke:color,"stroke-width":Math.max(0,q*scale),opacity:.82});add(svg,"text",{x:(x1+x2)/2,y:(y1+y2)/2-18,"text-anchor":"middle","font-size":13},label+" "+f(q)+unit)}add(svg,"rect",{x:320,y:55,width:60,height:100,rx:6,fill:"#163745"});add(svg,"text",{x:350,y:108,fill:"white","text-anchor":"middle","font-size":15},"R744")}
function renderManufacturer(r){
 const target=$("map-results");target.replaceChildren();
 const addText=(tag,t)=>{const node=document.createElement(tag);node.textContent=t;target.append(node)};
 if(!localMaps.maps.length)return;
 if(!r){addText("p","Keine aktuellen Vergleichsergebnisse.");return}
 const rows=r.manufacturerComparison||[];
 if(!rows.length){addText("p","Kein passendes Kennfeld innerhalb der dokumentierten Bedingungen und Plausibilitätsgrenzen. Keine Extrapolation.");return}
 addText("p","Lokaler Vollastvergleich je Einzelverdichter. Keine geprüfte Herstellerfreigabe, keine neue Pinch-Prüfung und kein Ersatz des Modell-COP.");
 for(const m of rows){
  addText("h3",m.model+" · "+m.motor+" · "+m.voltageV+" V · "+m.connection);
  addText("p","Qc "+f(m.qc)+" kW · Q₀ "+f(m.q0)+" kW · Pel "+f(m.pel)+" kW · COP "+f(m.heatCOP,2)+" · EER "+f(m.eer,2));
  addText("p","Strom "+f(m.current)+" / "+f(m.maxCurrent)+" A · Heissgas "+f(m.discharge)+" °C · Massenstrom "+f(m.mass)+" kg/h"+(m.count===null?"":" · "+m.count+" Verdichter (Vollast-Deckung)"));
  addText("p","Quelle: "+m.source+" · Software "+m.softwareVersion+" · Dokument "+m.documentId);
 }
}
function renderCompressors(r){
 const target=$("cycle-compressors");
 if(!r){target.textContent="Kein gültiger Betriebspunkt.";return;}
 const options=r.compressors||[],refs=r.catalogueReference||[];
 let html='<p>Erforderliches Hubvolumen: <strong>'+f(r.flows.displacement)+' m³/h</strong> · Modell-ηvol '+f(r.input.etaVol*100,0)+' %.</p>';
 if(!options.length)html+='<p>Für eine geometrische Vorauswahl eine Anlagenleistung eingeben.</p>';
 else html+='<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.82rem"><thead><tr><th scope="col">Verdichter</th><th scope="col">Anzahl</th><th scope="col">m³/h je</th><th scope="col">m³/h gesamt</th><th scope="col">Hubvolumenreserve</th></tr></thead><tbody>'+options.map(o=>'<tr><td>'+o.model+(o.provisional?' *':'')+'</td><td>'+o.count+'</td><td>'+f(o.volume)+'</td><td>'+f(o.installed)+'</td><td>'+f(o.reserve)+'</td></tr>').join("")+'</tbody></table></div><p>Je Variante identische Verdichter. Reserve ist geometrisch und keine bestätigte Leistungsreserve. Teillast, Regelung, Motorstrom und Auslegung in BITZER SOFTWARE prüfen.'+(options.some(o=>o.provisional)?' * Katalogdaten vorläufig.':'')+'</p>';
 if(refs.length)html+='<p><strong>Katalog-Referenzwerte je Einzelverdichter</strong> (nur exakt bei 90 bar(a), 35 °C CO₂-Austritt, 50 Hz und 10 K):</p><div style="overflow-x:auto"><table style="width:100%;font-size:.82rem"><thead><tr><th>Modell</th><th>Q₀ kW</th><th>Pel kW</th><th>EER</th></tr></thead><tbody>'+refs.map(c=>'<tr><td>'+c.model+'</td><td>'+f(c.q0)+'</td><td>'+f(c.pel)+'</td><td>'+f(c.eer,2)+'</td></tr>').join("")+'</tbody></table></div>';
 else html+='<p>Keine Hersteller-Leistungsdaten für diesen exakten Betriebspunkt verfügbar. COP und Stromaufnahme bleiben Modellwerte.</p>';
 target.innerHTML=html;
}
function render(){
 const r=result,m=r?.m;renderCompressors(r);renderManufacturer(r);const key=input.mode==="heat"?"heat":input.mode==="cold"?"cold":"total";
 $("cycle-metrics").innerHTML=metric(input.mode==="heat"?"Heiz-COP":input.mode==="cold"?"EER":"Gesamt-COP",m?.[key],"",2)+metric(input.highMode==="auto"?"Hochdruck · Auto":"Hochdruck · Manuell",r?.p/1e5,"bar(a)")+metric("Qc Wärme",m?.qc,"kW")+metric("Q₀ Kälte",m?.q0,"kW")+metric("Pel Verdichter",m?.pel,"kW");
 $("cycle-results").innerHTML=r?details([["Verdampfung",r.te,"°C"],["Verdampfungsdruck",r.states[0].p/1e5,"bar(a)"],["Heissgas",r.states[1].t-273.15,"°C"],["CO₂-Austritt",r.states[2].t-273.15,"°C"],["Druckverhältnis",r.ratio,"",2],["Pinch Verdampfer",r.low.min,"K"],["Pinch Gaskühler",r.high.min,"K"],["Pinch-Untergrenze Verdampfer",r.low.lowerBound,"K",3],["Pinch-Untergrenze Gaskühler",r.high.lowerBound,"K",3],["Heiz-COP elektrisch",m.heat,"",2],["EER elektrisch",m.cold,"",2],["Gesamt-COP",m.total,"",2],["Heiz-COP Kreisprozess",m.thermoHeat,"",2],["EER Kreisprozess",m.thermoCold,"",2],["Verdichter an Kältemittel",m.pverd,"kW"],["Gesamtleistung",m.pTotal,"kW"],["Massenstrom",r.flows.mass,"kg/h"],["Sauggasvolumenstrom",r.flows.suction,"m³/h"],["Hubvolumen",r.flows.displacement,"m³/h"],["Wärmeträger Quelle",r.flows.source,"m³/h"],["Wärmeträger Senke",r.flows.sink,"m³/h"]])+("<p><strong>Passende Druckkennfelder:</strong> "+r.bitzer.models.join(" / ")+" · 50 Hz / 10 K</p>")+r.warnings.map(w=>"<p>"+w+"</p>").join("")+(input.power===0?"<p>Keine absolute Leistung vorgegeben.</p>":""):"<p>Keine aktuellen Ergebnisse.</p>";
 $("cycle-state").replaceChildren();$("save-reference").disabled=$("export-svg").disabled=!r;
 $("cycle-reference").innerHTML=r&&reference?details([["Δ Heiz-COP",m.heat-reference.m.heat,"",2],["Δ EER",m.cold-reference.m.cold,"",2],["Δ Hochdruck",(r.p-reference.p)/1e5,"bar(a)"],["Δ Verdampfung",r.te-reference.te,"K"],["Δ Heissgas",r.states[1].t-reference.states[1].t,"K"]]):"";
 draw();energy();profile("profile-high",r?.high);profile("profile-low",r?.low);renderPressure();
}
$("save-reference").onclick=()=>{if(result){reference=structuredClone(result);render()}};$("clear-reference").onclick=()=>{reference=null;render()};
$("export-svg").onclick=()=>{const blob=new Blob([new XMLSerializer().serializeToString($("cycle-plot"))],{type:"image/svg+xml"}),url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="R744-Kreisprozess.svg";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$("cycle-plot").addEventListener("wheel",e=>{if(!e.ctrlKey)return;e.preventDefault();const factor=e.deltaY>0?1.15:.87,w=Math.min(1440,Math.max(180,view[2]*factor)),h=w*510/720;view=[view[0]+(view[2]-w)/2,view[1]+(view[3]-h)/2,w,h];draw()},{passive:false});
$("cycle-plot").addEventListener("dblclick",()=>{view=[0,0,720,510];draw()});
refresh();schedule();
