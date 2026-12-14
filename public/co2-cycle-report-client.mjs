// User-initiated, local snapshot. No network request during calculation.
const $=id=>document.getElementById(id);
async function chartImage(svg){
 const copy=svg.cloneNode(true);copy.setAttribute("xmlns","http://www.w3.org/2000/svg");
 const v=svg.viewBox.baseVal,w=1200,h=Math.max(1,Math.round(w*v.height/v.width));copy.setAttribute("width",w);copy.setAttribute("height",h);
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:"image/svg+xml;charset=utf-8"}));
 try{const im=new Image();im.src=url;await im.decode();const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);ctx.drawImage(im,0,0,w,h);return {kind:"image",jpeg:c.toDataURL("image/jpeg",.86).split(",")[1],ratio:h/w};}finally{URL.revokeObjectURL(url)}
}
async function blocksFrom(report){
 const out=[];
 async function visit(n){
  if(n.nodeType!==1)return;
  const tag=n.tagName.toLowerCase(),t=n.textContent.trim();
  if(tag==="svg"){if(n.closest(".concept-symbol-card"))return;if(n.childElementCount)out.push(await chartImage(n));return}
  if(tag==="table"){out.push({kind:"table",rows:[...n.rows].map(r=>[...r.cells].map(c=>c.textContent.trim()))});return}
  if(tag==="dl"){out.push({kind:"metrics",rows:[...n.querySelectorAll(":scope > div")].map(d=>[d.querySelector("dt")?.textContent||"",d.querySelector("dd")?.textContent||""])});return}
  if(tag==="h1"||tag==="h2"||tag==="h3"){out.push({kind:"heading",text:t});return}
  if(tag==="p"){if(t)out.push({kind:"text",text:t});return}
  if(n.classList.contains("concept-symbol-card")){if(t)out.push({kind:"text",text:[...n.querySelectorAll("strong,small")].map(e=>e.textContent).join(" · ")});return}
  for(const c of n.children)await visit(c);
 }
 for(const n of report.querySelector(".kwp-report-body").children)if(!n.classList.contains("kwp-report-footer"))await visit(n);
 return out;
}
export function mountCycleReport({buildReport,isCurrent}){
 const form=$("cycle-report-form"),status=$("cycle-report-status"),download=$("cycle-report-download");
 let busy=false,ready=false,url=null,lastAction=null;
 function setReady(value){ready=value;for(const id of ["concept-report","concept-inquiry"])$(id).disabled=busy||!ready}
 function invalidate(){setReady(false);lastAction=null;status.textContent="";if(url){URL.revokeObjectURL(url);url=null}download.hidden=true}
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(busy||!ready||!form.reportValidity())return;
  const action=e.submitter?.value;if(!["inquiry","export"].includes(action))return;
  const email=$("cycle-report-email").value.trim(),consent=$("cycle-report-consent").checked,key=action+"|"+email+"|"+["project-name","project-ref","project-location","project-client","project-notes"].map(id=>$(id).value).join("|");
  if(key===lastAction){status.textContent="Diese Aktion wurde bereits ausgeführt. Für einen neuen Bericht ändern Sie die Projektdaten oder Betriebsbedingungen.";return}
  busy=true;setReady(ready);status.textContent="Bericht wird erstellt und übermittelt …";
  try{
   const snap=buildReport();if(!snap)throw Error("Keine aktuelle Berechnung.");
   const blocks=await blocksFrom(snap.report);if(!isCurrent(snap.revision))throw Error("Berechnung geändert. Bitte erneut ausführen.");
   const res=await fetch("/api/cycle/report",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",cache:"no-store",body:JSON.stringify({action,email,privacyAcknowledged:consent,website:$("cycle-report-trap").value,project:snap.project,reference:snap.ref,concept:snap.concept,mode:snap.mode,objective:snap.objective,score:snap.score,blocks})});
   if(!res.ok){let msg="Versand nicht bestätigt. Bitte keine unmittelbare Mehrfachanfrage auslösen.";try{msg=(await res.json()).error||msg}catch{}throw Error(msg)}
   lastAction=key;
   if(action==="export"){
    if(!res.headers.get("Content-Type")?.includes("application/pdf"))throw Error("PDF-Antwort ungültig.");
    if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(await res.blob());download.href=url;download.download="KLIMA-WP-R744-Bericht.pdf";download.hidden=false;download.click();
    status.textContent="Bericht erstellt. Klima-WP hat eine Kopie erhalten. Falls der Download nicht startet, verwenden Sie den PDF-Link.";
   }else{status.textContent="Ihre Projektanfrage wurde vom Maildienst angenommen. Vielen Dank."}
  }catch(err){status.textContent=err.message||"Versand nicht bestätigt."}
  finally{busy=false;setReady(ready)}
 });
 return {setReady,invalidate};
}
