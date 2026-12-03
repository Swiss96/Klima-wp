// Single-file, offline acceptance preview. No deployment and no real form submission.
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {pages} from "./pages.mjs";
import {auditPreview} from "./audit-preview.mjs";
const root=fileURLToPath(new URL("../.rebuild-preview/",import.meta.url));
const out=fileURLToPath(new URL("../.rebuild-review/",import.meta.url));
if(process.env.KWP_PRIVATE_IMAGE_DIR)throw Error("Do not export private photo material in shared review artifacts.");
await auditPreview(root);
const docs={},assets={};
for(const p of pages)docs[p.path]=await readFile(join(root,p.path==="/"?"index.html":p.path.slice(1)+"/index.html"),"utf8");
for(const f of ["foundation.css","home.css","heat.css","foundation.js","inquiry-preview.js","planungsrechner.mjs","projektcheckliste.js"])assets["/"+f]=await readFile(join(root,f),"utf8");
for(const f of ["assets/home-plant.jpg","assets/klima-wp-logo-header.png"])assets["/"+f]="data:image/"+(f.endsWith(".jpg")?"jpeg":"png")+";base64,"+(await readFile(join(root,f))).toString("base64");
if(Object.values(docs).some(s=>/selected-photo|\/api\/form|measurement\.js/.test(s)))throw Error("Non-review content");
const data=JSON.stringify({docs,assets,pages}).replace(/</g,"\\u003c");
// All routes are rendered into a sandboxed iframe; no external resources can load.
function review(){
 const {docs,assets,pages}=JSON.parse(document.getElementById("review-data").textContent);
 const frame=document.getElementById("site"),picker=document.getElementById("page"),notice=document.getElementById("notice");
 const closeScript="</scr"+"ipt>";
 for(const p of pages){const option=document.createElement("option");option.value=p.path;option.textContent=p.title;picker.append(option)}
 const esc=s=>String(s).replace(/[&<>"]/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[x]);
 let current="/";
 function route(raw){
  let u;try{u=new URL(raw,"https://review.invalid")}catch{return}
  if(u.origin!=="https://review.invalid"||!Object.hasOwn(docs,u.pathname))return;
  const key=u.pathname+u.search+u.hash;current=key;picker.value=u.pathname;
  const q=JSON.stringify(u.search).replace(/</g,"\\u003c"),anchor=JSON.stringify(u.hash.slice(1)).replace(/</g,"\\u003c");
  let html=docs[u.pathname].replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,p)=>"<style>"+assets[p]+"</style>")
    .replace(/<script[^>]* src="([^"]+)"[^>]*><\/script>/g,(_,p)=>"")
    .replace(/src="(\/assets\/[^"]+)"/g,(_,p)=>'src="'+assets[p]+'"');
  html=html.replace("<head>",'<head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">');
  let js=assets["/foundation.js"]+"\n";
  if(u.pathname==="/co2/anfrage")js+=assets["/inquiry-preview.js"].replaceAll("location.search","("+q+")")+"\n";
  if(u.pathname==="/planungsrechner")js+=assets["/planungsrechner.mjs"].replace(/export function /g,"function ")+"\n";
  if(u.pathname==="/projektcheckliste")js+=assets["/projektcheckliste.js"]+"\n";
  js+="\ndocument.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const href=a.getAttribute('href');e.preventDefault();if(href.startsWith('#')){const el=document.getElementById(href.slice(1));if(el)el.scrollIntoView();return;}parent.postMessage({kind:'kwp-review-link',href},'*');});\nconst destination=document.getElementById("+anchor+");if(destination)requestAnimationFrame(()=>destination.scrollIntoView());";
  frame.srcdoc=html.replace("</body>","<script>"+js.replace(/<\/script/gi,"<\\/script")+closeScript+"</body>");
  document.title="KLIMA-WP · "+pages.find(p=>p.path===u.pathname).title+" · Abnahme";
  notice.textContent="Offline-Vorschau · kein Versand oder Tracking";
 }
 function navigate(raw){const u=new URL(raw,"https://review.invalid");if(u.origin!=="https://review.invalid"||!Object.hasOwn(docs,u.pathname))return;const key=u.pathname+u.search+u.hash;const next="#"+encodeURIComponent(key);if(location.hash===next)route(key);else location.hash=next}
 picker.addEventListener("change",()=>navigate(picker.value));
 document.getElementById("start").addEventListener("click",()=>navigate("/"));
 window.addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.data?.kind!=="kwp-review-link"||typeof e.data.href!=="string")return;const href=e.data.href;if(href.startsWith("/")&&!href.startsWith("//"))navigate(href);else notice.textContent="Externer Link in der Offline-Vorschau deaktiviert: "+href;});
 const restore=()=>{try{route(decodeURIComponent(location.hash.slice(1))||"/")}catch{route("/")}};
 window.addEventListener("hashchange",restore);restore();
}
const html='<!doctype html><html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>KLIMA-WP · Abnahme</title><style>html,body{margin:0;height:100%;font:14px system-ui,sans-serif}body{display:flex;flex-direction:column;background:#0b2534;color:#fff}header{padding:8px 12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}header strong{font-size:14px}select{max-width:100%;min-width:0;flex:1;padding:8px;font:inherit}button{padding:8px;font:inherit}#notice{width:100%;font-size:12px;color:#d2e3eb;overflow-wrap:anywhere}iframe{border:0;flex:1;width:100%;min-height:0;background:white}</style></head><body><header><strong>KLIMA-WP · Abnahme</strong><button id="start" type="button">Startseite</button><select id="page" aria-label="Seite wählen"></select><div id="notice" role="status"></div></header><iframe id="site" title="Website-Vorschau" sandbox="allow-scripts allow-modals"></iframe><script id="review-data" type="application/json">'+data+'</script><script>('+review.toString()+')()</script></body></html>';
await mkdir(out,{recursive:true});
await writeFile(join(out,"KLIMA-WP-Abnahme.html"),html);
console.log("Offline-Abnahme:",pages.length,"Seiten,",Buffer.byteLength(html),"Bytes");
