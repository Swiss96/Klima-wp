// Local preview photography. Never store the private assets in public Git history.
export const images={
verdichter:[960,600,"Seitliche Ansicht einer industriellen Verdichterreihe","Beispielhafte Verdichtertechnik."],
anlage:[900,1200,"Anlagenverbund mit Schaltschrank, Verdichtern und Rohrleitungen","Illustrative Anlagenansicht, digital neutralisiert."],
regelung:[960,600,"Bedienpanels und Schaltelemente einer Anlagensteuerung","Illustrative Regelungstechnik, digital neutralisiert."],
manometer:[960,600,"Manometer und Anschlüsse einer technischen Anlage","Detailansicht der Messtechnik."],
waermetauscher:[960,600,"Isolierte Wärmetauscher und Rohrleitungsanschlüsse","Beispielhafte Wärmetauschertechnik."],
sensorik:[960,600,"Isolierte Rohrleitungen mit Sensoranschlüssen","Detailansicht von Rohrleitungen und Sensorik."]
};
export function imageFor(path){
if(path==="/"||path==="/ueber-uns"||path==="/co2/anfrage")return "verdichter";
if(["/co2","/co2-kaelteanlagen","/anwendungen"].includes(path))return "anlage";
if(["/co2-waermepumpen","/co2-energiezentralen"].includes(path))return "waermetauscher";
if(path==="/service")return "regelung";
if(["/fachpartner","/fachplanung","/projektcheckliste","/projektbeispiel"].includes(path))return "manometer";
return "sensorik";
}
export function applyPhotography(path,content,available){
const key=imageFor(path);if(!available.has(key))return content;
const [w,h,alt,caption]=images[key];
const re=/<figure class="(hero-photo|shared-plant-photo)"><img src="\/assets\/home-plant\.jpg"[^>]*><figcaption>[\s\S]*?<\/figcaption><\/figure>/;
if(!re.test(content))throw Error("Expected image on "+path);
return content.replace(re,(_,cls)=>'<figure class="'+cls+' selected-photo selected-photo-'+key+'"><img src="/assets/'+key+'.webp" width="'+w+'" height="'+h+'" alt="'+alt+'" decoding="async"><figcaption>'+caption+'</figcaption></figure>');
}
