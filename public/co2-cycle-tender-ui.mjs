import {STORAGE_KEY,TRANSFER_KEY,snapshotPoint,parsePointList,buildTenderFromPoints} from "./cycle-tender-bridge.mjs";
const $=id=>document.getElementById(id),fmt=v=>Number.isFinite(v)?v.toLocaleString("de-CH",{maximumFractionDigits:2}):"–";
export function mountTenderPoints(getCurrent){
 let points=[];
 const status=$("cycle-tender-status"),list=$("cycle-tender-list"),add=$("cycle-tender-add"),open=$("cycle-tender-open"),save=$("cycle-tender-save");
 function say(t){status.textContent=t;}
 try{points=parsePointList(sessionStorage.getItem(STORAGE_KEY));}catch{say("Vorherige Betriebspunktliste konnte nicht geladen werden. Neue Liste beginnen.");}
 function persist(){try{sessionStorage.setItem(STORAGE_KEY,JSON.stringify(points));return true;}catch{say("Browserspeicher nicht verfügbar. Projektdatei herunterladen, bevor Sie die Seite verlassen.");return false;}}
 function draw(){
  list.replaceChildren();
  for(const [i,s] of points.entries()){
   const line=document.createElement("div");line.className="cycle-tender-row";const desc=document.createElement("div");const name=document.createElement("strong");name.textContent="BP"+String(i+1).padStart(2,"0")+" · "+s.name;desc.append(name);
   const text=document.createElement("small");text.textContent=s.result.name+" · "+fmt(s.result.qc)+" kW Wärme brutto / "+fmt(s.result.q0)+" kW Kälte brutto · "+fmt(s.result.pTotal)+" kW el. · "+fmt(s.input.sourceIn)+"/"+fmt(s.input.sourceOut)+" °C → "+fmt(s.input.sinkIn)+"/"+fmt(s.input.sinkOut)+" °C";desc.append(text);line.append(desc);
   const remove=document.createElement("button");remove.type="button";remove.className="button secondary";remove.textContent="Entfernen";remove.setAttribute("aria-label",s.name+" entfernen");remove.onclick=()=>{points.splice(i,1);persist();draw();};line.append(remove);list.append(line);
  }
  $("cycle-tender-count").textContent=points.length+" gespeicherte Betriebspunkte";
  setReady();
 }
 function setReady(){const s=getCurrent();add.disabled=!s||points.length>=50;open.disabled=save.disabled=!points.length&&!s;open.textContent=points.length?"Ausschreibung aus "+points.length+" Betriebspunkt"+(points.length===1?"":"en")+" erstellen ↗":"Aus aktueller Berechnung ausschreiben ↗";}
 function makeProject(){const current=getCurrent();const selected=points.length?points:[snapshotPoint(current?.input,current?.result,$("cycle-tender-name").value||"Betriebspunkt 1")];return buildTenderFromPoints(selected,{name:$("project-name").value,reference:$("project-ref").value,location:$("project-location").value,client:$("project-client").value,description:$("project-notes").value});}
 add.onclick=()=>{try{const s=getCurrent();if(!s)throw Error("Aktuelle Berechnung abwarten.");const name=$("cycle-tender-name");const p=snapshotPoint(s.input,s.result,name.value||"Betriebspunkt "+(points.length+1));points.push(p);name.value="";const ok=persist();draw();if(ok)say("Betriebspunkt gespeichert. Jetzt Bedingungen ändern und nächsten Punkt hinzufügen.");}catch(e){say(e.message);}};
 open.onclick=()=>{try{const p=makeProject();sessionStorage.setItem(TRANSFER_KEY,JSON.stringify(p));location.href="/co2-ausschreibungsplaner?import=simulation";}catch(e){say("Direkte Übergabe nicht möglich: "+e.message+". Projektdatei herunterladen.");}};
 save.onclick=()=>{try{const p=makeProject(),url=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="klima-wp-ausschreibung.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);say("Projektdatei erstellt. Im Ausschreibungsplaner öffnen.");}catch(e){say(e.message);}};
 draw();return {setReady};
}
