import {TRANSFER_KEY,snapshotPoint,buildTenderFromPoints} from "./cycle-tender-bridge.mjs";
const $=id=>document.getElementById(id);
export function mountTenderPoints(getCurrent){
 const status=$("cycle-tender-status"),open=$("cycle-tender-open"),save=$("cycle-tender-save");
 function say(t){status.textContent=t;}
 function current(){const c=getCurrent();return snapshotPoint(c?.input,c?.result,"Nennbetriebspunkt");}
 function setReady(){let valid=false;try{current();valid=true;say("");}catch(e){say(getCurrent()?e.message:"");}open.disabled=save.disabled=!valid;}
 function makeProject(){const p=buildTenderFromPoints([current()],{name:$("project-name").value,reference:$("project-ref").value,location:$("project-location").value,client:$("project-client").value,description:$("project-notes").value});p.points[0].loadPct=100;p.simulationTransfer.nominal=true;return p;}
 open.onclick=()=>{try{sessionStorage.setItem(TRANSFER_KEY,JSON.stringify(makeProject()));location.href="/co2-ausschreibungsplaner?import=simulation";}catch(e){say("Direkte Übergabe nicht möglich: "+e.message+". Projektdatei herunterladen.");}};
 save.onclick=()=>{try{const p=makeProject(),url=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="klima-wp-ausschreibung.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);say("Projektdatei erstellt. Im Ausschreibungsplaner öffnen.");}catch(e){say(e.message);}};
 setReady();return {setReady};
}
