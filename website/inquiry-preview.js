(() => {
  const form = document.getElementById("kw-project");
  if (!form) return;
  const system = document.getElementById("kw-system");
  const result = document.getElementById("kw-result");
  const button = document.getElementById("preview-submit");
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
    if(preset!=="HEAT") return;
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
  const clearResult=()=>{result.textContent="";};
  form.addEventListener("input",clearResult);
  form.addEventListener("change",clearResult);
  form.addEventListener("invalid",e=>{clearResult();const details=e.target.closest("details");if(details)details.open=true;},true);
  // Development only: no network, no storage and no conversion.
  form.addEventListener("submit", e=>e.preventDefault());
  button.addEventListener("click",()=>{
    if(!form.reportValidity()) return;
    const files=Array.from(form.elements.unterlagen.files);
    if(files.length>5 || files.some(f=>f.size>3*1024*1024) || files.reduce((s,f)=>s+f.size,0)>5*1024*1024){result.textContent="Bitte beachten Sie die Dateigrössen und die maximale Anzahl Anhänge.";return;}
    result.textContent="Formulartest erfolgreich. Es wurde keine Anfrage gesendet oder gespeichert.";
  });
  button.disabled=false;
})();
