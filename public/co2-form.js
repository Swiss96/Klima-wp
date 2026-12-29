(() => {
  const form = document.getElementById("kw-project");
  if (!form) return;
  const system = document.getElementById("kw-system");
  const result = document.getElementById("kw-result");
  const button = form.querySelector('button[type="submit"]');
  const valid = Array.from(system.options).map(o=>o.value).filter(Boolean);
  const requested = new URLSearchParams(location.search).get("system");
  const preset = ({COMPACT:"COOL",POWER:"COOL",INDUSTRY:"ENERGY"})[requested] || requested;
  const params = new URLSearchParams(location.search);
  const applications = new Map([["building","Gebäudeheizung"],["process","Prozesswärme"],["water","Brauchwarmwasser"],["network","Fernwärme"]]);
  function applyPreset(){
    if(valid.includes(preset)) system.value = preset;
    const roles=new Map([["heating","Heizungsbauer"],["cooling","Kälteanlagenbauer"],["engineering","Ingenieurbüro"]]);
    const role=roles.get(params.get("role"));
    if(params.get("partner")==="1"&&role) form.elements.kundenrolle.value=role;
    if(preset==="ENERGY"){
      const concept=params.get("concept");
      if(concept==="recovery") form.elements.waermerueckgewinnung.value="Ja";
      if(concept==="combined") form.elements.heizbetrieb.value="Heizen und Kühlen";
    }
    if(preset!=="HEAT") return;
    const sources=new Map([["air","Aussenluft"],["groundwater","Grundwasser"],["brine","Sole"],["waste","Prozessabwärme"],["refrigeration","Kälteanlage"]]);
    const source=sources.get(params.get("source"));
    if(source) form.elements.waermequelle.value=source;
    const application=applications.get(params.get("application"));
    if(application) form.elements.waermeanwendung.value=application;
    if(params.get("project")==="replacement") form.elements.projektart.value="Anlagenersatz";
  }
  applyPreset();
  if(params.get("flow")==="app"&&valid.includes(preset)){
    document.body.classList.add("app-inquiry");
    const label=({HEAT:"Wärmepumpe",COOL:"Kälteanlage",CHILL:"Kälteanlage",ENERGY:"Energiezentrale"})[preset]||"Anlage";
    document.querySelector("main h1").textContent=label+" anfragen";
    const info=document.querySelector(".inquiry-section h2");if(info)info.textContent="Ihre Anfrage";
    const section=form.querySelector("fieldset");if(section)section.hidden=true;
    form.elements.bemerkungen.required=true;
    const text=form.elements.bemerkungen.closest("label");if(text&&text.firstChild.nodeType===3)text.firstChild.textContent="Was benötigen Sie? *";
    form.elements.bemerkungen.placeholder="Beschreiben Sie kurz Ihre Anlage oder Ihr Vorhaben.";
  }
  const role = document.getElementById("kw-role");
  if (role && new URLSearchParams(location.search).get("partner")==="1") { const marker=document.createElement("input"); marker.type="hidden"; marker.name="anfragekanal"; marker.value="Fachpartner"; form.appendChild(marker); }
  const fileInput=form.elements.unterlagen;
  const fileStatus=document.getElementById("kw-file-status");
  const summary=document.getElementById("kw-preset-summary");
  function updateSummary(){
    const names=["waermequelle","waermeanwendung","heizbetrieb","waermerueckgewinnung"];
    const values=names.map(name=>form.elements[name]).filter(el=>el&&el.value&&!el.closest("fieldset")?.disabled).map(el=>el.name==="waermerueckgewinnung"?"Wärmerückgewinnung: "+el.value:el.value);
    summary.hidden=!values.length; summary.textContent=values.length?"Ausgewählt: "+values.join(" · "):"";
  }
  function validateFiles(){
    const files=Array.from(fileInput.files);
    const bytes=files.reduce((sum,f)=>sum+f.size,0);
    const allowed=/\.(pdf|jpg|jpeg|png|webp|heic|heif)$/i;
    const error=files.length>5?"Maximal 5 Dateien auswählen.":files.some(f=>f.size>3*1024*1024)?"Eine Datei überschreitet 3 MB.":bytes>5*1024*1024?"Die Anhänge überschreiten insgesamt 5 MB.":files.some(f=>!allowed.test(f.name))?"Bitte nur PDF- oder Bilddateien auswählen.":"";
    fileInput.setCustomValidity(error);
    fileStatus.textContent=error||(files.length?files.length+" "+(files.length===1?"Datei":"Dateien")+" ausgewählt · "+(bytes/1024/1024).toFixed(2)+" MB":"");
    return !error;
  }
  fileInput.addEventListener("change",validateFiles);
  form.addEventListener("change",updateSummary);
  function update() {
    form.querySelectorAll("[data-systems]").forEach(el=>{
      const show=el.dataset.systems.split(" ").includes(system.value);
      el.hidden=!show; el.disabled=!show;
    });
    updateSummary();
  }
  system.addEventListener("change",update); update(); validateFiles();
  button.disabled=false;
  // Only fixed event names and whitelisted field identifiers; never input values.
  function track(name,field){try{window.kwpMeasurement?.trackInquiry(name,field);}catch{}}
  const namedFields=new Set(["system","projektart","firma","vorname","name","email","datennutzung","unterlagen"]);
  function begin(e){if(e.target.name&&e.target.name!=="website"&&e.target.type!=="hidden")track("inquiry_start");}
  form.addEventListener("input",begin);
  form.addEventListener("change",begin);
  button.addEventListener("click",()=>track("inquiry_submit_attempt"));
  form.addEventListener("invalid",e=>{
    const details=e.target.closest("details");if(details)details.open=true;
    track("inquiry_submit_attempt");
    track("inquiry_validation_error",namedFields.has(e.target.name)?e.target.name:details?"technical":"other");
  },true);
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(button.disabled) return;
    track("inquiry_submit_attempt");
    validateFiles();
    // Hidden project fields must still be valid and included in the payload.
    const projectSection=system.closest("fieldset");
    const projectType=form.elements.projektart;
    if(!valid.includes(system.value)||!["Neuanlage","Anlagenersatz","Erweiterung","Noch offen"].includes(projectType.value)){
      projectSection.hidden=false;
      result.textContent="Bitte wählen Sie Anlagentyp und Projektart.";
      form.reportValidity();
      system.focus();
      return;
    }
    if(!form.reportValidity()) return;
    const payload=new FormData(form);
    payload.set("system",system.value);
    payload.set("projektart",projectType.value);
    button.disabled=true; result.textContent="Anfrage wird gesendet …";
    try{
      track("inquiry_request_sent");
      const response=await fetch(form.action,{method:"POST",body:payload});
      const data=await response.json();
      if(!response.ok||!data.success) throw new Error(data.error||"Die Anfrage konnte nicht gesendet werden.");
      result.textContent=(data.preview?"Test erfolgreich. Es wurde keine E-Mail versendet. Testreferenz: ":"Vielen Dank. Ihre Anfrage ist eingegangen. Referenz: ")+data.reference;
      track(data.conversionEligible===true&&!data.preview?"inquiry_mail_accepted":"inquiry_response_unconfirmed");
      // Tracking must never change the outcome of a successful submission.
      try{window.kwpMeasurement?.trackQuote(data);}catch{}
      form.reset(); applyPreset(); update(); validateFiles(); result.focus();
    }catch(err){if(/Anlagentyp|Projektart|System/.test(err.message||""))system.closest("fieldset").hidden=false;track("inquiry_send_failed");result.textContent=err.message||"Versand fehlgeschlagen. Bitte erneut versuchen."; result.focus();}
    finally{button.disabled=false;}
  });
})();