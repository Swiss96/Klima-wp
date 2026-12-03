import { mkdir, writeFile, copyFile, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages, homeSections, serviceSections } from "./pages.mjs";
import { renderPreview, escape } from "./layout.mjs";
import {renderHomeContent,homeMeta} from "./home.mjs";
import {heatContent,heatMeta} from "./heat.mjs";
import {coldContent,coldMeta} from "./cold.mjs";
import {energyContent,energyMeta} from "./energy.mjs";
import {overviewContent,overviewMeta} from "./overview.mjs";
import {serviceContent,serviceMeta} from "./service.mjs";
import {appsContent,appsMeta} from "./applications.mjs";
import {partnerContent,partnerMeta} from "./partners.mjs";
import {aboutContent,aboutMeta} from "./about.mjs";
import {knowledgeContent,knowledgeMeta} from "./knowledge.mjs";
import {inquiryContent,inquiryMeta} from "./inquiry.mjs";
import {renderArticle} from "./articles.mjs";
import {renderPlanning} from "./planning.mjs";
import {placeholderPhoto} from "./placeholder-photo.mjs";
const root=fileURLToPath(new URL("../.rebuild-preview/",import.meta.url));
const here=fileURLToPath(new URL("./",import.meta.url));
await rm(root,{recursive:true,force:true});
await mkdir(join(root,"assets"),{recursive:true});
for(const file of ["foundation.css","foundation.js","home.css","heat.css","inquiry-preview.js"])await copyFile(join(here,file),join(root,file));
await copyFile(join(here,"assets/klima-wp-logo-header.png"),join(root,"assets/klima-wp-logo-header.png"));
// The user-supplied image can be added locally, after permission to publish is verified.
const photoSource=join(here,"assets/home-plant.jpg");
await copyFile(photoSource,join(root,"assets/home-plant.jpg"));
for(const file of ["planungsrechner.mjs","projektcheckliste.js"])await copyFile(join(here,"../public",file),join(root,file));
const hasPlantPhoto=true;
for(const page of pages){
 const article=page.path.startsWith("/wissen/")?renderArticle(page.path):null;
 const planning=["/fachplanung","/planungsrechner","/projektcheckliste","/projektbeispiel"].includes(page.path)?renderPlanning(page.path):null;
 const content=page.path==="/"?renderHomeContent({hasPlantPhoto}):page.path==="/co2-waermepumpen"?heatContent:page.path==="/co2-kaelteanlagen"?coldContent:page.path==="/co2-energiezentralen"?energyContent:page.path==="/co2"?overviewContent:page.path==="/service"?serviceContent:page.path==="/anwendungen"?appsContent:page.path==="/fachpartner"?partnerContent:page.path==="/ueber-uns"?aboutContent:page.path==="/wissen"?knowledgeContent:page.path==="/co2/anfrage"?inquiryContent:article?article.content:planning?planning.content:'<section class="section dark"><div class="container placeholder-page-hero"><div><p class="kicker">KLIMA-WP · Seitenstruktur</p><h1>'+escape(page.title)+'</h1></div>'+placeholderPhoto+'</div></section><section class="section container"><p class="preview-placeholder">Die Inhalte dieser Seite werden in einem eigenen, abgestimmten Schritt entwickelt.</p></section>';
 const pageContent=content;
 const file=join(root,page.path==="/"?"index.html":page.path.slice(1),"index.html");
 // Root is a file, other routes use directory index files.
 const target=page.path==="/"?join(root,"index.html"):file;
 await mkdir(dirname(target),{recursive:true});
 await writeFile(target,renderPreview(page.path==="/"?{...page,...homeMeta,stylesheet:"/home.css"}:page.path==="/co2-waermepumpen"?{...page,...heatMeta,stylesheet:"/heat.css"}:page.path==="/co2-kaelteanlagen"?{...page,...coldMeta,stylesheet:"/heat.css"}:page.path==="/co2-energiezentralen"?{...page,...energyMeta,stylesheet:"/heat.css"}:page.path==="/co2"?{...page,...overviewMeta,stylesheet:"/heat.css"}:page.path==="/service"?{...page,...serviceMeta,stylesheet:"/heat.css"}:page.path==="/anwendungen"?{...page,...appsMeta,stylesheet:"/heat.css"}:page.path==="/fachpartner"?{...page,...partnerMeta,stylesheet:"/heat.css"}:page.path==="/ueber-uns"?{...page,...aboutMeta,stylesheet:"/heat.css"}:page.path==="/wissen"?{...page,...knowledgeMeta,stylesheet:"/heat.css"}:page.path==="/co2/anfrage"?{...page,...inquiryMeta,stylesheet:"/heat.css"}:article?{...page,...article.meta,stylesheet:"/heat.css"}:planning?{...page,...planning.meta,stylesheet:"/heat.css"}:page,pageContent));
}
await writeFile(join(root,"robots.txt"),"User-agent: *\nDisallow: /\n");
console.log("Isolierte Designvorschau: "+root+" (23 Seiten, noindex, keine Produktionsskripte).");
