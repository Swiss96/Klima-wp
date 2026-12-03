// Generate a separate release candidate. Never writes to public/ or deploys.
import "./build-preview.mjs";
import {cp,mkdir,writeFile,readFile,rm,stat} from "node:fs/promises";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {pages} from "./pages.mjs";
import {renderRelease} from "./release.mjs";
import {reviewPhotoSet} from "./photo-set.mjs";
import {imageFor} from "./photography.mjs";
const repo=fileURLToPath(new URL("../",import.meta.url));
const source=join(repo,"public"),preview=join(repo,".rebuild-preview"),root=join(repo,".rebuild-release");
const output=join(root,"public");
const hasReviewedPhotos=Boolean(process.env.KWP_PRIVATE_IMAGE_DIR);
await rm(root,{recursive:true,force:true});
await mkdir(root,{recursive:true});
await cp(source,output,{recursive:true});
for(const file of ["foundation.css","foundation.js","home.css","heat.css","assets/home-plant.jpg","assets/klima-wp-logo-header.png"])await cp(join(preview,file),join(output,file));
if(hasReviewedPhotos)for(const key of Object.keys(reviewPhotoSet))await cp(join(preview,"assets",key+".webp"),join(output,"assets",key+".webp"));
const formSource=await readFile(join(source,"co2-form.js"),"utf8");
// Keep existing POST, validation and tracking; only enable the initially disabled button after initialization.
const before='  system.addEventListener("change",update); update();';
if(formSource.split(before).length!==2)throw Error("Unexpected production form script");
await writeFile(join(output,"co2-form.js"),formSource.replace(before,before+'\n  button.disabled=false;'));
const entries=[];
for(const page of pages){
 const path=page.path;
 const file=path==="/"?"index.html":path.slice(1)+".html";
 const old=await readFile(join(source,file),"utf8");
 const canonical='href="https://klima-wp.ch'+path+'"';
 if(!old.includes(canonical))throw Error("Existing canonical mismatch: "+path);
 const html=renderRelease(page,await readFile(join(preview,path==="/"?"index.html":path.slice(1)+"/index.html"),"utf8"));
 await mkdir(dirname(join(output,file)),{recursive:true});
 await writeFile(join(output,file),html);
 entries.push({path,file});
}
const map=await readFile(join(output,"sitemap.xml"),"utf8");
const sitemap=[...map.matchAll(/<loc>https:\/\/klima-wp\.ch([^<]*)<\/loc>/g)].map(m=>m[1]).sort();
if(JSON.stringify(sitemap)!==JSON.stringify(pages.map(p=>p.path).sort()))throw Error("Sitemap mismatch");
const required=s=>[...s.matchAll(/<(?:input|textarea|select)\b[^>]*\brequired\b[^>]*>/g)].map(m=>m[0].match(/\bname="([^"]+)"/)[1]).sort();
const fields=s=>[...s.match(/<form id="kw-project"[\s\S]*?<\/form>/)[0].matchAll(/\bname="([^"]+)"/g)].map(m=>m[1]).sort();
const oldForm=await readFile(join(source,"co2/anfrage.html"),"utf8"),newForm=await readFile(join(output,"co2/anfrage.html"),"utf8");
if(JSON.stringify(fields(oldForm))!==JSON.stringify(fields(newForm))||JSON.stringify(required(oldForm))!==JSON.stringify(required(newForm)))throw Error("Form contract changed");
for(const {path,file} of entries){
 const html=await readFile(join(output,file),"utf8");
 if(!html.includes('href="https://klima-wp.ch'+path+'"')||!html.includes('content="index,follow,max-image-preview:large"')||(html.match(/<h1\b/g)||[]).length!==1)throw Error("Release metadata "+path);
 for(const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){const p=m[1].split(/[?#]/)[0];if(p.startsWith("/")&&/\.(?:css|js|mjs|png|jpg|jpeg|webp|svg|ico|woff2)$/.test(p)&&!(await stat(join(output,p.slice(1)))).isFile())throw Error("Missing asset "+p)}
 JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 if(hasReviewedPhotos){const photo=imageFor(path);if(photo&&!html.includes('src="/assets/'+photo+'.webp"'))throw Error("Missing reviewed photo: "+path);if(html.includes('src="/assets/home-plant.jpg"'))throw Error("Unreviewed placeholder: "+path);}
 if(/href="tel:|079\s*418\s*18\s*89|Lieber direkt Kontakt aufnehmen\?/i.test(html))throw Error("Unwanted phone contact: "+path);
}
await writeFile(join(root,"RELEASE-NOT-APPROVED.json"),JSON.stringify({approved:false,entries,imageSet:hasReviewedPhotos?"reviewed-six-local-photos":"placeholder-only",blockers:[...(hasReviewedPhotos?["Bildrechte bestätigen"]:["Geprüften Bildsatz einsetzen","Bildrechte bestätigen"]),"Datenschutz-/Anbieterpflichten nicht abschliessend geklärt","Echter Versand und Tracking","Explizite Nutzerfreigabe"],notes:"Nur lokales Artefakt. Nicht öffentlich bereitstellen oder deployen. Worker und Routing bleiben unverändert."},null,2));
console.log("Lokaler Release-Kandidat (nicht freigegeben):",root,entries.length,"Seiten");
