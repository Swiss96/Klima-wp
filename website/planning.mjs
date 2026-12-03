import {placeholderPhoto} from "./placeholder-photo.mjs";
import {planningSources} from "./planning-sources.mjs";
const decode=s=>s.replace(/&(amp|quot|lt|gt|#39);/g,(_,x)=>({amp:"&",quot:'"',lt:"<",gt:">","#39":"'"}[x]));
export function renderPlanning(path){
 const source=planningSources[path];if(!source)throw Error("Unknown planning resource "+path);
 const hero=source.body.match(/^<section class="kw-editorial-hero"><div class="kw-wrap">([\s\S]*?)<\/div><\/section>/);
 if(!hero)throw Error("Unexpected planning hero "+path);
 const body=source.body.slice(hero[0].length).replaceAll('<div class="kw-knowledge-table">','<div class="kw-knowledge-table" role="region" aria-label="Technische Tabelle" tabindex="0">');
 return {content:'<div class="article-page planning-page'+(path==="/projektcheckliste"?' print-checklist':'')+'"><section class="section dark heat-hero article-hero"><div class="container"><div class="heat-split"><div>'+hero[1]+'</div><div>'+placeholderPhoto+'</div></div></div></section>'+body+'</div>',meta:{title:decode(source.title),description:decode(source.description)}};
}
