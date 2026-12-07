// Public report form, enabled only by a successful server readiness response.
// No contact or project data are transmitted by simply opening the calculator.
export function reportPayload(f,r,selected,email,project){
 const pick=keys=>Object.fromEntries(keys.map(k=>[k,String(f[k]??"")]));
 const arrangement={arrangement:f.location==="MACHINERY_ROOM"?"ALL_MACHINERY_OR_OUTDOOR":f.location==="OTHER_INDOOR"?"MECHANICAL_IN_OCCUPIED":"UNKNOWN",smallestOccupiedVolumeM3:f.location==="OTHER_INDOOR"&&r.site.volumeUsedM3!==null?String(Math.floor(r.site.volumeUsedM3*1000)/1000):"",occupiedAccess:f.access??"",occupiedLevel:f.level??"",occupiedEmergencyExit:"UNKNOWN",systemReview:{...pick(["exchangerPSBarG","exchangerPowerKw","exchangerMaxWaterTempC"]),systemType:f.systemType??"UNKNOWN",exchangerMedium:f.exchangerMedium??"UNKNOWN"}};
 return {email,privacyAcknowledged:true,project,conditions:{...pick(["application","mediumPressure","primaryVL","primaryRL","secondaryVL","secondaryRL","heatKw","manufacturerChargeKg"]),hdTargetBarG:Number(f.hdTargetBarG||120)},site:pick(["location","access","level","lowPoints","roomAreaM2","roomHeightM","netVolumeM3"]),arrangement,largestCircuitKg:String(f.largestCircuitKg??""),selectedMeasures:[...new Set(selected)],components:f.componentDimension?[{id:"1",name:"",kind:f.componentKind,zone:f.componentZone,dimension:f.componentDimension,pcBarG:f.pcBarG??"",dgvvContent:"GAS",overheatingRisk:f.overheatingRisk??"UNKNOWN"}]:[]};
}
export async function mountReport(node,getPayload){
 if(node.dataset.checked==="true"||node.dataset.checked==="loading")return;
 node.dataset.checked="loading";
 const unavailable=()=>{node.dataset.checked="false";node.innerHTML='<h4>PDF-Bericht per E-Mail</h4><p role="status">Der Versanddienst ist zurzeit nicht erreichbar. Ihre Berechnung bleibt erhalten.</p><button type="button" class="button secondary" data-retry>Erneut prüfen</button>';node.querySelector("[data-retry]").addEventListener("click",()=>void mountReport(node,getPayload),{once:true});};
 if(!["https://klima-wp.ch","https://www.klima-wp.ch"].includes(location.origin)){unavailable();return;}
 let ready;
 try{
  const res=await fetch("/api/planner/status",{cache:"no-store",credentials:"omit"});
  ready=await res.json();
  const u=new URL(ready.privacyUrl);
  if(!res.ok||!ready.ok||ready.mode!=="direct"||u.origin!=="https://klima-wp.ch"||u.pathname==="/"||u.search||u.hash){unavailable();return;}
 }catch{unavailable();return;}
 node.dataset.checked="true";
 node.innerHTML='<h4>Technischer Vorplanungsbericht per E-Mail</h4><p>Kostenlos. Keine Registrierung, kein Bestätigungscode.</p><form autocomplete="off"><fieldset><label>Firma / Planungsbüro (optional)<input name="company" maxlength="160"></label><label>Projektbezeichnung (optional)<input name="name" maxlength="160"></label><label>Projektort (optional)<input name="place" maxlength="160"></label><label>E-Mail-Adresse<input name="email" type="email" maxlength="254" autocomplete="email" required></label><label class="cp-measure"><input name="privacy" type="checkbox" required><span>Ich akzeptiere die <a data-privacy target="_blank" rel="noopener noreferrer">Datenschutzbestimmungen</a>.</span></label><p class="cp-note">Bitte verwenden Sie Ihre eigene E-Mail-Adresse. Die Daten dienen der Berichtszustellung und projektbezogenen Bearbeitung. Keine automatische Werbung.</p><button type="submit" class="button primary">PDF-Bericht anfordern</button></fieldset><p role="status" aria-live="polite"></p></form>';
 node.querySelector("[data-privacy]").href=ready.privacyUrl;
 const form=node.querySelector("form"),fields=form.elements,fieldset=form.querySelector("fieldset"),status=form.querySelector("[role=status]");
 let busy=false,finished=false;
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(busy||finished||!fields.privacy.checked||!form.reportValidity())return;
  const email=fields.email.value.trim().toLowerCase(),project={company:fields.company.value,name:fields.name.value,place:fields.place.value};
  const request=getPayload(email,project);
  busy=true;fieldset.disabled=true;status.textContent="Bericht wird erstellt…";
  window.kwpMeasurement?.trackPlanner?.("planner_pdf_request");
  try{
   const res=await fetch("/api/planner/report",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({request}),cache:"no-store",credentials:"omit"});
   const result=await res.json();
   window.kwpMeasurement?.trackPlanner?.(res.ok&&result.ok?"planner_pdf_accepted":"planner_pdf_failed");
   if(res.status===422&&result.code==="PLANNING_BLOCKED"){status.textContent="Die Planung erfüllt die Voraussetzungen für den PDF-Bericht noch nicht. Bitte Ergebnis, Aufstellung und Schutzmassnahmen prüfen.";return;}
   if(res.status===429){status.textContent="Versandlimit erreicht. Bitte später erneut versuchen.";return;}
   finished=true;
   status.textContent=res.ok&&result.ok?"Der Maildienst hat Ihren Bericht angenommen. Bitte prüfen Sie Ihr Postfach.":"Versand nicht bestätigt. Bitte keine unmittelbare Mehrfachanfrage auslösen; kontaktieren Sie info@klima-wp.ch.";
  }catch{window.kwpMeasurement?.trackPlanner?.("planner_pdf_failed");finished=true;status.textContent="Versand nicht bestätigt. Bitte keine unmittelbare Mehrfachanfrage auslösen.";}
  finally{busy=false;fieldset.disabled=finished;}
 });
}
