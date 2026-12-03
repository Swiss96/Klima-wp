import {placeholderPhoto} from "./placeholder-photo.mjs";
import {articleSources} from "./article-sources.mjs";
const decode=s=>s.replace(/&(amp|quot|lt|gt|#39);/g,(_,x)=>({amp:"&",quot:'"',lt:"<",gt:">","#39":"'"}[x]));
export function renderArticle(path){
 const source=articleSources[path];
 if(!source)throw Error("Unknown editorial article "+path);
 const hero=source.body.match(/^<section class="kw-editorial-hero"><div class="kw-wrap">([\s\S]*?)<\/div><\/section>/);
 if(!hero)throw Error("Unexpected editorial hero "+path);
 const content='<div class="article-page"><section class="section dark heat-hero article-hero"><div class="container"><div class="heat-split"><div>'+hero[1]+'</div><div>'+placeholderPhoto+'</div></div></div></section>'+source.body.slice(hero[0].length)
  .replaceAll('href="/co2-waermepumpen#anwendung"','href="/co2-waermepumpen#anwendungen"')
  .replaceAll('<div class="kw-knowledge-table">','<div class="kw-knowledge-table" role="region" aria-label="Technische Vergleichstabelle" tabindex="0">')+'</div>';
 return {content,meta:{title:decode(source.title),description:decode(source.description)}};
}
