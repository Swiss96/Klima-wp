import {readFile,readdir,stat} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {pages} from "./pages.mjs";
import {legacyAnchors} from "./legacy-anchors.mjs";
export const previewRoot=fileURLToPath(new URL("../.rebuild-preview/",import.meta.url));
export async function auditPreview(root=previewRoot){
 const docs=new Map(),errors=[],expected=new Set(pages.map(p=>p.path));
 const fail=(path,reason)=>errors.push(path+": "+reason);
 const load=async path=>readFile(join(root,path==="/"?"index.html":path.slice(1)+"/index.html"),"utf8");
 for(const {path} of pages){
  let html;try{html=await load(path)}catch{fail(path,"Missing page");continue}
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  if(new Set(ids).size!==ids.length)fail(path,"Duplicate IDs");
  if((html.match(/<h1\b/g)||[]).length!==1)fail(path,"Expected exactly one h1");
  if((html.match(/<main\b/g)||[]).length!==1)fail(path,"Expected exactly one main");
  if(!html.includes('content="noindex,nofollow"'))fail(path,"Missing noindex");
  if(/preview-placeholder|placeholder-page-hero|measurement\.js|\/api\/form/.test(html))fail(path,"Placeholder or production integration");
  if(path==="/"&&!/src="\/assets\/(?:home-plant\.jpg|verdichter\.webp)"/.test(html))fail(path,"Missing home photo");
  if(path!=="/"&&html.includes('src="/assets/home-plant.jpg"'))fail(path,"Repeated generic photograph");
  if(/<figcaption\b/.test(html))fail(path,"Visible image caption");
  if(/href="tel:|079\s*418\s*18\s*89|Lieber direkt Kontakt aufnehmen\?/i.test(html))fail(path,"Unwanted direct phone contact");
  if(!html.includes('name="description"'))fail(path,"Missing description");
  for(const id of Object.keys(legacyAnchors[path]||{}))if(!ids.includes(id))fail(path,"Missing legacy anchor "+id);
  docs.set(path,{html,ids:new Set(ids)});
 }
 let links=0,assets=new Set();
 for(const [path,{html,ids}] of docs){
  for(const m of html.matchAll(/\b(href|src)="([^"]+)"/g)){
   const url=m[2].replaceAll("&amp;","&");
   if(m[1]==="href")links++;
   if(url.startsWith("#")){if(!ids.has(url.slice(1)))fail(path,"Broken anchor "+url);continue}
   if(!url.startsWith("/"))continue;
   const [base,fragment]=url.split("#"),dest=base.split("?")[0];
   if(expected.has(dest)){if(!docs.has(dest))fail(path,"Missing link target "+url);else if(fragment&&!docs.get(dest).ids.has(fragment))fail(path,"Broken cross-page anchor "+url)}
   else if(m[1]==="src"||/\.(?:css|js|mjs|png|jpg|jpeg|webp|svg|ico|woff2)$/.test(dest))assets.add(dest);
   else fail(path,"Unknown internal path "+url);
  }
 }
 for(const file of assets)try{if(!(await stat(join(root,file.slice(1)))).isFile())throw Error("not file")}catch{fail(file,"Missing asset")}
 const found=[];async function walk(dir,prefix=""){for(const e of await readdir(dir,{withFileTypes:true})){if(e.isDirectory())await walk(join(dir,e.name),prefix+"/"+e.name);else if(e.name==="index.html")found.push(prefix||"/");}}
 await walk(root);if(found.length!==expected.size||found.some(p=>!expected.has(p)))fail("/","Unexpected generated page set");
 const robots=await readFile(join(root,"robots.txt"),"utf8");if(!robots.includes("Disallow: /"))fail("/robots.txt","Preview must disallow crawling");
 if(errors.length)throw Error(errors.join("\n"));
 return {pages:docs.size,links,assets:assets.size,legacyAnchors:Object.values(legacyAnchors).reduce((n,v)=>n+Object.keys(v).length,0)};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])console.log("Preview audit:",await auditPreview());
