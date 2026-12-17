import {defaults,couple,temperatureBounds,highPressureDefault} from "./co2-cycle-engine.mjs";
import {makeConceptUI} from "./co2-cycle-concept-ui.mjs";
const $=id=>document.getElementById(id), f=(n,d=1)=>Number.isFinite(n)?n.toLocaleString("de-CH",{minimumFractionDigits:d,maximumFractionDigits:d}):"–";
let input={...defaults},timer,pressureOverride=false;
const conceptUI=makeConceptUI(()=>({...input}));
const presetSelect=$("cycle-preset");
const cfg={
 sourceIn:["Eintritt","°C",-15,35,.5],sourceOut:["Austritt","°C",-18,32,.5],sinkIn:["Eintritt","°C",5,90,.5],sinkOut:["Austritt","°C",8,110,.5],
 evap:["Verdampfung","°C",-40,30,.5],high:["Hochdruck","bar(a)",6,130,.5],outlet:["CO₂-Austritt","°C",-30,100,.5],
 power:["Leistung","kW",0,1000,1],superheat:["Sauggasüberhitzung","K",10,10,1],etaIs:["Isentroper Wirkungsgrad","%",.3,1,.01,100],etaMotor:["Motorwirkungsgrad","%",.3,1,.01,100],pinchEvap:["Min. Temperaturabstand Verdampfer","K",.5,15,.5],pinchHigh:["Min. Temperaturabstand Gaskühler","K",.5,15,.5],spread:["Min. Fluidspreizung","K",.5,15,.5],maxHigh:["Hochdruck-Obergrenze","bar(a)",40,130,1],maxDischarge:["Heissgas-Obergrenze","°C",60,140,5],maxRatio:["Druckverhältnis-Obergrenze","",1.1,20,.1],aux:["Hilfsleistung","kW",0,100,.1],heatUse:["Nutzungsanteil Wärme","%",0,1,.01,100],coldUse:["Nutzungsanteil Kälte","%",0,1,.01,100],sourceGlycol:["Glykol Quelle","%",.1,.6,.01,100],sinkGlycol:["Glykol Senke","%",.1,.6,.01,100]};
const groups={"source-controls":["sourceIn","sourceOut"],"sink-controls":["sinkIn","sinkOut"],"evap-controls":["evap"],"high-controls":["high","outlet"],"power-controls":["power"],"advanced-controls":["superheat","etaIs","etaMotor","pinchEvap","pinchHigh","spread","maxHigh","maxDischarge","maxRatio","aux","heatUse","coldUse"],"glycol-controls":["sourceGlycol","sinkGlycol"]};
for(const [id,keys] of Object.entries(groups)){
 $(id).innerHTML=keys.map(k=>{const [name,unit,min,max,step,scale=1]=cfg[k];return '<div class="cycle-field" id="field-'+k+'"><label for="r-'+k+'">'+name+' <span>'+unit+'</span></label><div><input aria-label="'+name+' Schieberegler" id="r-'+k+'" type="range" min="'+min*scale+'" max="'+max*scale+'" step="'+step*scale+'"><input aria-label="'+name+' Zahlenwert" id="n-'+k+'" type="number" min="'+min*scale+'" '+(k==="power"?"":'max="'+max*scale+'"')+' step="'+step*scale+'"></div></div>'}).join("");
 if(id==="source-controls"||id==="sink-controls")$(id).insertAdjacentHTML("beforeend",'<p class="cycle-spread" id="'+id+'-spread"></p>');
}
for(const [k,c] of Object.entries(cfg)){
 if(!$("r-"+k))continue;
 const scale=c[5]||1;
 const set=v=>{v=Number(v)/scale;if(!Number.isFinite(v))return;clearPreset();v=Math.max(c[2],k==="power"?v:Math.min(c[3],v));if(k in temperatureBounds)input=couple(input,k,v);else{input[k]=v;if(k==="spread"){input=couple(input,"sourceIn",input.sourceIn);input=couple(input,"sinkOut",input.sinkOut);}if(k==="maxHigh"){pressureOverride=true;input.high=Math.min(input.high,input.maxHigh)}if(k==="high")input.high=Math.min(input.high,input.maxHigh)}refresh();schedule()};
 $("r-"+k).addEventListener("input",e=>set(e.target.value));$("n-"+k).addEventListener("change",e=>{if(e.target.value!=="")set(e.target.value);else refresh()});
}
presetSelect.addEventListener("change",()=>{
 const option=presetSelect.selectedOptions[0];if(!option?.dataset.temperatures)return;
 pressureOverride=false;
 const mode=option.dataset.presetMode,[sourceIn,sourceOut,sinkIn,sinkOut]=option.dataset.temperatures.split(",").map(Number);
 input={...defaults,mode,sourceIn,sourceOut,sinkIn,sinkOut,evapMode:"auto",highMode:"auto",sourceKnown:true,sinkKnown:true,spread:3,sourceFluid:sourceOut<0?"MEG":"Water",sinkFluid:"Water",powerType:mode==="cold"?"q0":"qc",power:100};
 $("concept-mode").value="auto";$("concept-fixed-label").hidden=true;
 $("concept-demand-mode").value="fractions";
 for(const [id,value] of Object.entries({"concept-max-mid":80,"concept-pinch":3,"concept-ejector-eta":21,"concept-suction-drop":.2,"concept-discharge-drop":.5,"concept-iwt-drop":.1,"concept-cold-demand":100,"concept-heat-demand":100}))$(id).value=value;
 $("concept-ejector-enabled").checked=true;
 refresh();schedule();
});
function clearPreset(){presetSelect.value=""}
for(const k of ["evapMode","highMode","sourceFluid","sinkFluid","powerType"]){$(k).onchange=e=>{clearPreset();input[k]=e.target.value;if(input.evapMode==="auto")input.sourceKnown=true;if(input.highMode==="auto")input.sinkKnown=true;refresh();schedule()}}
for(const k of ["sourceKnown","sinkKnown"]){$(k).onchange=e=>{clearPreset();input[k]=e.target.checked;refresh();schedule()}}
document.querySelectorAll("button[data-mode]").forEach(b=>b.onclick=()=>{clearPreset();input.mode=b.dataset.mode;input.powerType=input.mode==="cold"?"q0":"qc";refresh();schedule()});
function refresh(){
 if(!pressureOverride){input.maxHigh=highPressureDefault(input.mode,input.sinkOut,input.sinkKnown);input.high=Math.min(input.high,input.maxHigh)}
 $("r-superheat").disabled=$("n-superheat").disabled=true;
 for(const [k,c] of Object.entries(cfg)){if(!$("r-"+k))continue;const v=input[k]*(c[5]||1);$("r-"+k).value=v;$("n-"+k).value=+v.toFixed(4)}
 for(const k of ["evapMode","highMode","sourceFluid","sinkFluid","powerType"])$(k).value=input[k];
 for(const k of ["sourceKnown","sinkKnown"])$(k).checked=input[k];
 $("source-known-wrap").hidden=input.evapMode!=="manual";$("sink-known-wrap").hidden=input.highMode!=="manual";
 $("source-controls").hidden=!input.sourceKnown;$("sink-controls").hidden=!input.sinkKnown;$("evap-controls").hidden=input.evapMode!=="manual";
 $("high-controls").hidden=input.highMode!=="manual";$("field-outlet").hidden=input.sinkKnown;
 $("field-sourceGlycol").hidden=input.sourceFluid==="Water";$("field-sinkGlycol").hidden=input.sinkFluid==="Water";
 $("field-heatUse").hidden=$("field-coldUse").hidden=input.mode!=="energy";
 $("source-controls-spread").textContent="Spreizung: "+f(input.sourceIn-input.sourceOut)+" K";$("sink-controls-spread").textContent="Spreizung: "+f(input.sinkOut-input.sinkIn)+" K";
 $("source-title").textContent=input.mode==="heat"?"Wärmequelle":"Kaltwasser / Sole";$("sink-title").textContent=input.mode==="cold"?"Rückkühlwasser":"Heizwasser / Warmwasser";
 document.querySelectorAll("button[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===input.mode)));
}
const worker=new Worker("/co2-cycle-worker.mjs",{type:"module"});
worker.onmessage=({data})=>{if(data.diagram)conceptUI.setBackground(data.diagram)};
worker.postMessage({diagramOnly:true});
function schedule(){conceptUI.invalidate();clearTimeout(timer);timer=setTimeout(()=>conceptUI.start({...input},null),200)}
const journeyParams=new URLSearchParams(location.search);
const journeyMode=journeyParams.get("mode");
if(["heat","cold","energy"].includes(journeyMode)){input.mode=journeyMode;input.powerType=journeyMode==="cold"?"q0":"qc";if(journeyMode==="cold")Object.assign(input,{sourceIn:12,sourceOut:7,sinkIn:25,sinkOut:35});if(journeyMode==="energy")Object.assign(input,{sourceIn:12,sourceOut:7,sinkIn:10,sinkOut:65});}
const journeyPower=Number(journeyParams.get("power"));if(Number.isFinite(journeyPower)&&journeyPower>0&&journeyPower<=100000)input.power=journeyPower;
try{const s=JSON.parse(sessionStorage.getItem("kwp-app-planning-v1")||"null"),n=$("app-cycle-context");if(n&&s?.mode===journeyMode&&["skipped","draft-complete"].includes(s.status)){n.hidden=false;n.textContent=s.status==="skipped"?"Vorplanung übersprungen – Standort und Schutzkonzept bleiben offen.":"Vorplanungsnotiz vorhanden – Sicherheits- und Herstellernachweise bleiben offen.";}}catch{}
refresh();schedule();
