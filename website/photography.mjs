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
if(path==="/")return "verdichter";
if(path==="/co2-kaelteanlagen")return "anlage";
if(path==="/co2-energiezentralen")return "waermetauscher";
if(path==="/service")return "regelung";
if(path==="/fachplanung")return "manometer";
if(path==="/wissen")return "sensorik";
return null;
}
export function applyPhotography(path,content,available){
const key=imageFor(path);
const re=/<figure class="(hero-photo|shared-plant-photo)"><img src="\/assets\/home-plant\.jpg"[^>]*><figcaption>[\s\S]*?<\/figcaption><\/figure>/;
if(!re.test(content))throw Error("Expected image on "+path);
if(!key||!available.has(key)){if(path==="/")return content;return content.replace(new RegExp("<div>"+re.source+"</div>"),"").replace(re,"");}
const [w,h,alt,caption]=images[key];
return content.replace(re,(_,cls)=>'<figure class="'+cls+' selected-photo selected-photo-'+key+'"><img src="/assets/'+key+'.webp" width="'+w+'" height="'+h+'" alt="'+alt+'" decoding="async"><figcaption>'+caption+'</figcaption></figure>');
}

// No visible captions on photographs; alt text and technical image semantics remain.
export function removePhotoCaptions(content){
 return content.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/g,figure=>/<img\b/.test(figure)?figure.replace(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/g,""):figure);
}
