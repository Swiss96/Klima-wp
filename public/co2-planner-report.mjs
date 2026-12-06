// Public report form, enabled only by a successful server readiness response.
// No contact or project data are transmitted by simply opening the calculator.
export function reportPayload(f,r,selected,email,project){
 const pick=keys=>Object.fromEntries(keys.map(k=>[k,String(f[k]??"")]));
 const arrangement={arrangement:f.location==="MACHINERY_ROOM"?"ALL_MACHINERY_OR_OUTDOOR":f.location==="OTHER_INDOOR"?"MECHANICAL_IN_OCCUPIED":"UNKNOWN",smallestOccupiedVolumeM3:f.location==="OTHER_INDOOR"&&r.site.volumeUsedM3!==null?String(Math.floor(r.site.volumeUsedM3*1000)/1000):"",occupiedAccess:f.access??"",occupiedLevel:f.level??"",occupiedEmergencyExit:"UNKNOWN",systemReview:{...pick(["exchangerPSBarG","exchangerPowerKw","exchangerMaxWaterTempC"]),systemType:f.systemType??"UNKNOWN",exchangerMedium:f.exchangerMedium??"UNKNOWN"}};
 return {email,privacyAcknowledged:true,project,conditions:{...pick(["application","mediumPressure","primaryVL","primaryRL","secondaryVL","secondaryRL","heatKw","manufacturerChargeKg"]),hdTargetBarG:Number(f.hdTargetBarG||120)},site:pick(["location","access","level","lowPoints","roomAreaM2","roomHeightM","netVolumeM3"]),arrangement,largestCircuitKg:String(f.largestCircuitKg??""),selectedMeasures:[...new Set(selected)],components:f.componentDimension?[{id:"1",name:"",kind:f.componentKind,zone:f.componentZone,dimension:f.componentDimension,pcBarG:f.pcBarG??"",dgvvContent:"GAS",overheatingRisk:f.overheatingRisk??"UNKNOWN"}]:[]};
}
export async function mountReport(node,getPayload){
 if(node.dataset.checked)return;
 node.dataset.checked="true";
 if(location.origin!=="https://klima-wp.ch")return;
 const call=async(path,body)=>{const res=await fetch("/api/planner/"+path,body===undefined?{cache:"no-store",credentials:"omit"}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",credentials:"omit"});const data=await res.json();if(!res.ok||!data.ok)throw Error("unavailable");return data;};
 let ready;try{ready=await call("status");const u=new URL(ready.privacyUrl);if(u.origin!==location.origin||u.pathname==="/"||u.search||u.hash)throw Error("privacy");}catch{return;}
 node.innerHTML='<h4>Technischer Vorplanungsbericht per E-Mail</h4><p>Kostenlos. Keine Registrierung und keine Newsletter-Anmeldung.</p><form autocomplete="off"><fieldset><label>Firma / Planungsbüro (optional)<input name="company" maxlength="160"></label><label>Projektbezeichnung (optional)<input name="name" maxlength="160"></label><label>Projektort (optional)<input name="place" maxlength="160"></label><label>E-Mail-Adresse<input name="email" type="email" maxlength="254" autocomplete="email" required></label><label class="cp-measure"><input name="privacy" type="checkbox" required><span>Ich habe die <a data-privacy target="_blank" rel="noopener noreferrer">Datenschutzbestimmungen</a> zur Kenntnis genommen und fordere den Bericht an.</span></label><p class="cp-note">Die Daten werden für den Bericht und die projektbezogene Bearbeitung verwendet. Keine automatische Werbung. Widerspruch: info@klima-wp.ch.</p><label data-code hidden>Bestätigungscode<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}"></label><button type="submit" class="button primary">Bestätigungscode anfordern</button><button data-reset type="button" class="button secondary" hidden>E-Mail ändern</button></fieldset><p role="status" aria-live="polite"></p></form>';
 node.querySelector("[data-privacy]").href=ready.privacyUrl;
 const form=node.querySelector("form"),fields=form.elements,fieldset=form.querySelector("fieldset"),submit=form.querySelector("[type=submit]"),reset=form.querySelector("[data-reset]"),status=form.querySelector("[role=status]"),codeLabel=form.querySelector("[data-code]");
 let challenge=null,busy=false,finished=false;
 function resetForm(){challenge=null;fields.email.readOnly=false;fields.code.required=false;fields.code.value="";codeLabel.hidden=true;reset.hidden=true;submit.textContent="Bestätigungscode anfordern";status.textContent="";}
 reset.addEventListener("click",()=>{if(!busy&&!finished)resetForm();});
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(busy||finished||!fields.privacy.checked||!form.reportValidity())return;
  const project={company:fields.company.value,name:fields.name.value,place:fields.place.value};
  const email=fields.email.value,code=fields.code.value;
  const request=challenge?getPayload(challenge.email,project):null;
  busy=true;fieldset.disabled=true;status.textContent="Anfrage wird verarbeitet…";
  try{
   if(!challenge){const x=await call("verify",{action:"issue",email});if(typeof x.id!=="string"||typeof x.email!=="string")throw Error("challenge");challenge={id:x.id,email:x.email};fields.email.value=x.email;fields.email.readOnly=true;codeLabel.hidden=false;fields.code.required=true;reset.hidden=false;submit.textContent="Code bestätigen und PDF erhalten";status.textContent="Bitte prüfen Sie Ihr Postfach. Der Code ist 10 Minuten gültig.";}
   else{
    const v=await call("verify",{action:"redeem",email:challenge.email,id:challenge.id,code});
    if(typeof v.proof!=="string"||v.email!==challenge.email)throw Error("proof");
    // A redeemed code cannot be reused. On an uncertain send, do not automatically retry.
    finished=true;
    try{await call("report",{proof:v.proof,request});status.textContent="Der Maildienst hat Ihren Bericht angenommen. Bitte prüfen Sie Ihr Postfach.";}
    catch{status.textContent="Versand nicht bestätigt. Bitte keine erneute Anfrage auslösen; kontaktieren Sie info@klima-wp.ch.";}
   }
  }catch{status.textContent=challenge?"Code nicht bestätigt oder abgelaufen. Prüfen Sie den Code oder fordern Sie einen neuen an.":"Bestätigungscode konnte nicht angefordert werden. Bitte versuchen Sie es später erneut.";}
  finally{busy=false;fieldset.disabled=finished;}
 });
}
