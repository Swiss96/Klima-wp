import { mkdir, writeFile, copyFile, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages, homeSections } from "./pages.mjs";
import { renderPreview, escape } from "./layout.mjs";
const root=fileURLToPath(new URL("../.rebuild-preview/",import.meta.url));
const here=fileURLToPath(new URL("./",import.meta.url));
await rm(root,{recursive:true,force:true});
await mkdir(join(root,"assets"),{recursive:true});
for(const file of ["foundation.css","foundation.js"])await copyFile(join(here,file),join(root,file));
await copyFile(join(here,"../public/assets/klima-wp-logo-header.png"),join(root,"assets/klima-wp-logo-header.png"));
for(const page of pages){
 const sections=page.path==="/"?'<section class="section container"><h2>Vereinbarte Startseitenstruktur</h2><ol>'+homeSections.map(s=>'<li>'+escape(s)+'</li>').join("")+'</ol><h2>Seitenstruktur</h2><ul class="preview-routes">'+pages.filter(p=>p.path!=="/").map(p=>'<li><a href="'+p.path+'">'+escape(p.title)+'</a></li>').join("")+'</ul></section>':'<section class="section container"><p class="preview-placeholder">Die Inhalte dieser Seite werden in einem eigenen, abgestimmten Schritt entwickelt.</p></section>';
 const content='<section class="section dark"><div class="container"><p class="kicker">KLIMA-WP · Seitenstruktur</p><h1>'+escape(page.title)+'</h1></div></section>'+sections;
 const file=join(root,page.path==="/"?"index.html":page.path.slice(1),"index.html");
 // Root is a file, other routes use directory index files.
 const target=page.path==="/"?join(root,"index.html"):file;
 await mkdir(dirname(target),{recursive:true});
 await writeFile(target,renderPreview(page,content));
}
await writeFile(join(root,"robots.txt"),"User-agent: *\nDisallow: /\n");
console.log("Isolierte Designvorschau: "+root+" (23 Seiten, noindex, keine Produktionsskripte).");
