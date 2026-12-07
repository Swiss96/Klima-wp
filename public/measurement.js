(() => {
  "use strict";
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
  const plannerPage=/^\/co2-planungsrechner(?:\.html)?\/?$/.test(location.pathname);
  const plannerEvents=new Set(["planner_view","planner_start","planner_site_step","planner_result_step","planner_measures_selected","planner_report_ready","planner_report_blocked","planner_pdf_request","planner_pdf_accepted","planner_pdf_failed","planner_cta_click","project_cta_click"]);
  function trackPlanner(name){
    if(choice!=="allow"||!loaded||!plannerEvents.has(name)||plannerCounted.has(name))return false;
    if(!plannerPage&&!["planner_cta_click","project_cta_click"].includes(name))return false;
    plannerCounted.add(name);gtag("event",name,{send_to:ga});return true;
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
  }
  window.kwpMeasurement={
    trackPlanner,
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
    settings.type="button";settings.className="kwp-measurement-settings";settings.textContent="Datenschutz-Einstellungen";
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
    const footer=document.querySelector("footer");
    if(footer)footer.append(settings);else document.body.append(settings);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
