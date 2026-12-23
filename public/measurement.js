// Voluntary browser-local internal traffic opt-out. Does not change consent or form delivery.
// Enable once with ?kwp_internal=1, disable with ?kwp_internal=0.
(() => {
  const internalKey="kwp-internal-traffic-v1";
  let internal=false;
  try { internal=localStorage.getItem(internalKey)==="1"; } catch {}
  const mode=/(?:^\?|&)kwp_internal=([01])(?:&|$)/.exec(location.search||"")?.[1];
  if(mode==="1"||mode==="0"){
    internal=mode==="1";
    try { if(internal)localStorage.setItem(internalKey,"1");else localStorage.removeItem(internalKey); } catch {}
  }
  if(internal)return;
(() => {
  "use strict";
  function footerSettingsTarget(){const footer=document.querySelector("footer");if(!footer)return document.body;const existing=footer.querySelector("[data-footer-privacy]");if(existing)return existing;const row=document.createElement("div");row.className="kwp-footer-legacy-utility";row.setAttribute("data-footer-privacy","");footer.append(row);return row;}
  if (!["klima-wp.ch","www.klima-wp.ch"].includes(location.hostname)) return;
  const key="kwp-measurement-v1", ga="G-W1M8VEWW8C", ads="AW-18603099184";
  const denied={ad_storage:"denied",analytics_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"};
  const granted={...denied,ad_storage:"granted",analytics_storage:"granted",ad_user_data:"granted"};
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  const gtag=window.gtag;
  gtag("consent","default",denied);
  let choice=null, loaded=false;
  try{choice=localStorage.getItem(key);}catch{}
  const counted=new Set(), plannerCounted=new Set();
  const plannerPage=/^\/co2-planungsrechner(?:\.html)?\/?$/.test(location.pathname||"");
  const plannerEvents=new Set(["planner_view","planner_start","planner_site_step","planner_result_step","planner_measures_selected","planner_report_ready","planner_report_blocked","planner_pdf_request","planner_pdf_accepted","planner_pdf_failed","planner_cta_click","project_cta_click"]);
  function trackPlanner(name){
    if(choice!=="allow"||!loaded||!plannerEvents.has(name)||plannerCounted.has(name))return false;
    if(!plannerPage&&!["planner_cta_click","project_cta_click"].includes(name))return false;
    plannerCounted.add(name);gtag("event",name,{send_to:ga});return true;
  }
  const inquiryPage=/^\/co2\/anfrage(?:\.html)?\/?$/.test(location.pathname||"");
  const inquiryEvents=new Set(["inquiry_view","inquiry_start","inquiry_submit_attempt","inquiry_request_sent","inquiry_send_failed","inquiry_mail_accepted","inquiry_response_unconfirmed"]);
  const inquiryFields=new Set(["system","projektart","firma","vorname","name","email","datennutzung","unterlagen","technical","other"]);
  const inquiryCounted=new Set();
  function trackInquiry(name,field){
    if(choice!=="allow"||!loaded||!inquiryPage)return false;
    const validation=name==="inquiry_validation_error";
    if(!validation&&!inquiryEvents.has(name))return false;
    if(validation&&!inquiryFields.has(field))return false;
    const dedupe=validation?name+":"+field:name;
    if(inquiryCounted.has(dedupe))return false;
    inquiryCounted.add(dedupe);
    gtag("event",name,validation?{send_to:ga,field_group:field}:{send_to:ga});
    return true;
  }
  function start(){
    if(loaded)return;
    loaded=true;
    gtag("consent","update",granted);
    gtag("js",new Date());
    gtag("config",ga,{allow_google_signals:false,allow_ad_personalization_signals:false});
    gtag("config",ads,{allow_ad_personalization_signals:false});
    const tag=document.createElement("script");
    tag.async=true;tag.src="https://www.googletagmanager.com/gtag/js?id="+ga;document.head.append(tag);
    if(plannerPage)trackPlanner("planner_view");
    if(inquiryPage)trackInquiry("inquiry_view");
  }
  window.kwpMeasurement={
    trackPlanner,
    trackInquiry,
    trackQuote(data){
      if(choice!=="allow"||!loaded||!data||data.success!==true||data.conversionEligible!==true||data.preview||typeof data.reference!=="string"||!/^KWP-ANF-[A-Z0-9-]+$/.test(data.reference)||counted.has(data.reference))return false;
      counted.add(data.reference);
      gtag("event","conversion",{send_to:"AW-18603099184/pSDYCPL09MEdELCI06ZF",value:1.0,currency:"CHF",transaction_id:data.reference});
      gtag("event","generate_lead",{send_to:ga});
      return true;
    }
  };
  if(choice==="allow")start();
  document.addEventListener("click",event=>{const a=event.target.closest?.("a[href]");if(!a)return;let u;try{u=new URL(a.href,location.href);}catch{return;}if(u.origin!==location.origin)return;const p=u.pathname.replace(/\/$/,"");if(p==="/co2-planungsrechner"&&!plannerPage)trackPlanner("planner_cta_click");if(p==="/co2/anfrage")trackPlanner("project_cta_click");});
  function clearMeasurementCookies(){
    for(const item of document.cookie.split(";")){
      const name=item.split("=")[0].trim();
      if(!/^(_ga($|_)|_gcl_|_gid$|_gat($|_))/.test(name))continue;
      for(const domain of ["","; domain="+location.hostname,"; domain=.klima-wp.ch"])document.cookie=name+"=; Max-Age=0; path=/"+domain+"; SameSite=Lax; Secure";
    }
  }
  function mount(){
    const style=document.createElement("style");
    style.textContent=".kwp-measurement-panel{position:fixed;left:16px;bottom:16px;z-index:10000;width:min(480px,calc(100% - 32px));box-sizing:border-box;padding:18px;background:#fff;color:#102b38;border:1px solid #d8dfe2;border-radius:12px;box-shadow:0 6px 28px #071b2430;font:14px/1.5 system-ui,sans-serif}.kwp-measurement-panel[hidden]{display:none!important}.kwp-measurement-panel p{margin:7px 0 12px;color:#344c58}.kwp-measurement-panel a{color:#126b88;text-decoration:underline}.kwp-measurement-actions{display:flex;flex-wrap:wrap;gap:8px}.kwp-measurement-actions button{flex:1;min-width:120px;border:1px solid #126b88;border-radius:7px;background:#fff;color:#126b88;padding:10px;font:600 14px system-ui;cursor:pointer}.kwp-measurement-settings{display:block;margin:12px 0;background:none;border:0;padding:0;font:inherit;font-size:12px;color:inherit;text-decoration:underline;cursor:pointer}.kwp-measurement-settings:focus-visible,.kwp-measurement-actions button:focus-visible{outline:2px solid #1784a6;outline-offset:3px}";
    document.head.append(style);
    const panel=document.createElement("section");
    panel.className="kwp-measurement-panel";panel.setAttribute("aria-label","Einstellungen zur Erfolgsmessung");
    panel.innerHTML='<strong>Optionale Erfolgsmessung</strong><p>Mit Ihrer Einwilligung verwenden wir Google Analytics und Google Ads zur Reichweiten- und Werbeerfolgsmessung. Google kann dafür Cookies und Nutzungsdaten verarbeiten. Keine personalisierte Werbung durch unsere Einstellungen. Sie können die Website und alle Formulare auch ohne Einwilligung nutzen. <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener noreferrer">Datenschutz bei Google</a>.</p><div class="kwp-measurement-actions"><button type="button" data-choice="deny">Ablehnen</button><button type="button" data-choice="allow">Zustimmen</button></div>';
    panel.hidden=choice==="allow"||choice==="deny";
    const settings=document.createElement("button");
    settings.type="button";settings.className="kwp-measurement-settings";settings.textContent="Datenschutz · Google";
    settings.addEventListener("click",()=>{panel.hidden=false;panel.querySelector("button").focus();});
    panel.addEventListener("click",event=>{
      const value=event.target.closest("button[data-choice]")?.dataset.choice;
      if(value!=="allow"&&value!=="deny")return;
      const wasLoaded=loaded;choice=value;try{localStorage.setItem(key,value);}catch{}
      panel.hidden=true;
      if(value==="allow")start();
      else{gtag("consent","update",denied);clearMeasurementCookies();if(wasLoaded)location.reload();}
    });
    document.body.append(panel);
    footerSettingsTarget().append(settings);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();

// Clarity is enabled only after independent consent.
// Independent consent; never replay the planner, inquiry, checklists or ERP.
(()=>{
  "use strict";
  function footerSettingsTarget(){const footer=document.querySelector("footer");if(!footer)return document.body;const existing=footer.querySelector("[data-footer-privacy]");if(existing)return existing;const row=document.createElement("div");row.className="kwp-footer-legacy-utility";row.setAttribute("data-footer-privacy","");footer.append(row);return row;}
  const projectId="zpu12iz8cz"; // KLIMA-WP Clarity project.
  if(!/^[a-z0-9]{5,32}$/i.test(projectId)||!["klima-wp.ch","www.klima-wp.ch"].includes(location.hostname))return;
  const key="kwp-clarity-consent-v1";
  const path=(location.pathname||"/").replace(/\.html$/,"").replace(/\/$/,"")||"/";
  const marketing=new Set(["/","/index","/co2","/co2-waermepumpen","/co2-kaelteanlagen","/co2-energiezentralen","/fachpartner","/fachplanung","/wissen","/anwendungen","/service","/ueber-uns"]);
  let choice=null,started=false;
  try{choice=localStorage.getItem(key);}catch{}
  function mount(){
    const eligible=marketing.has(path)&&!location.search&&!location.hash&&!document.querySelector("form, textarea, [contenteditable], input:not([type=hidden])");
    function start(){
      if(!eligible||choice!=="allow"||started)return;
      started=true;
      window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments);};
      window.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"granted"});
      const tag=document.createElement("script");tag.async=true;tag.src="https://www.clarity.ms/tag/"+projectId;document.head.append(tag);
    }
    function clearCookies(){
      for(const name of ["_clck","_clsk"])for(const domain of ["","; domain="+location.hostname,"; domain=.klima-wp.ch"])document.cookie=name+"=; Max-Age=0; path=/"+domain+"; SameSite=Lax; Secure";
    }
    const panel=document.createElement("section");panel.className="kwp-measurement-panel";panel.hidden=true;panel.style.bottom="auto";panel.style.top="16px";panel.setAttribute("aria-label","Optionale Nutzungsanalyse");
    panel.innerHTML='<strong>Optionale Nutzungsanalyse (Microsoft Clarity)</strong><p>Mit Ihrer gesonderten Einwilligung können Klicks, Scrollverhalten und Sitzungen auf ausgewählten Informationsseiten aufgezeichnet werden. Auslegungshilfe, Projektanfragen und Formulare sind ausgeschlossen. Microsoft kann Nutzungs- und Verbindungsdaten international verarbeiten. Keine Pflicht zur Zustimmung. <a href="https://privacy.microsoft.com/de-de/privacystatement" target="_blank" rel="noopener noreferrer">Datenschutz bei Microsoft</a>.</p><div class="kwp-measurement-actions"><button type="button" data-clarity-choice="deny">Ablehnen</button><button type="button" data-clarity-choice="allow">Zustimmen</button></div>';
    const settings=document.createElement("button");settings.className="kwp-measurement-settings";settings.type="button";settings.textContent="Datenschutz · Clarity";
    settings.addEventListener("click",()=>{panel.hidden=false;panel.querySelector("button").focus();});
    panel.addEventListener("click",e=>{const next=e.target.closest("[data-clarity-choice]")?.dataset.clarityChoice;if(!["allow","deny"].includes(next))return;choice=next;try{localStorage.setItem(key,next);}catch{}panel.hidden=true;if(next==="allow")start();else{if(started)window.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"denied"});clearCookies();if(started)location.reload();}});
    document.body.append(panel);footerSettingsTarget().append(settings);
    // Never reuse the existing Google consent for Clarity.
    if(eligible&&choice!== "allow"&&choice!=="deny")panel.hidden=false;
    start();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();

})();
