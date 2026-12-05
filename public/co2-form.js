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
  const role = document.getElementById("kw-role");
  if (role && new URLSearchParams(location.search).get("partner")==="1") { const marker=document.createElement("input"); marker.type="hidden"; marker.name="anfragekanal"; marker.value="Fachpartner"; form.appendChild(marker); }
  function update() {
    form.querySelectorAll("[data-systems]").forEach(el=>{
      const show=el.dataset.systems.split(" ").includes(system.value);
      el.hidden=!show; el.disabled=!show;
    });
  }
  system.addEventListener("change",update); update();
  button.disabled=false;
  form.addEventListener("invalid",e=>{const details=e.target.closest("details");if(details)details.open=true;},true);
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(button.disabled||!form.reportValidity()) return;
    const files=Array.from(form.elements.unterlagen.files);
    if(files.length>5 || files.some(f=>f.size>3*1024*1024) || files.reduce((s,f)=>s+f.size,0)>5*1024*1024){
      result.textContent="Bitte beachten Sie die Dateigrössen und die maximale Anzahl Anhänge."; return;
    }
    button.disabled=true; result.textContent="Anfrage wird gesendet …";
    try{
      const response=await fetch(form.action,{method:"POST",body:new FormData(form)});
      const data=await response.json();
      if(!response.ok||!data.success) throw new Error(data.error||"Die Anfrage konnte nicht gesendet werden.");
      result.textContent=(data.preview?"Test erfolgreich. Es wurde keine E-Mail versendet. Testreferenz: ":"Vielen Dank. Ihre Anfrage ist eingegangen. Referenz: ")+data.reference;
      // Tracking must never change the outcome of a successful submission.
      try{window.kwpMeasurement?.trackQuote(data);}catch{}
      form.reset(); applyPreset(); update();
    }catch(err){result.textContent=err.message||"Versand fehlgeschlagen. Bitte erneut versuchen.";}
    finally{button.disabled=false;}
  });
})();