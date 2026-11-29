import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { networkInterfaces } from "node:os";
import worker from "../src/index.js";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const lan = process.argv.includes("--lan");
const port = Number(process.env.PORT || 8788);
const max = 8 * 1024 * 1024;
const mime = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json",".xml":"application/xml",".txt":"text/plain; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp"};
const redirects = {"/inbetriebnahme":"/waermepumpen-inbetriebnahme","/wartung":"/waermepumpen-wartung","/stoerung":"/waermepumpen-stoerung"};
const noIndex = {"X-Robots-Tag":"noindex, nofollow","Cache-Control":"no-store"};
const json = (res,status,body) => {res.writeHead(status,{...noIndex,"Content-Type":"application/json; charset=utf-8"});res.end(JSON.stringify(body));};
const previewNotice = '<div role="status" style="padding:8px 14px;background:#fff1c5;color:#382800;text-align:center;font:700 14px system-ui">TESTVORSCHAU – kein echter Versand. · Systemübersicht v4</div>';
function previewHtml(html) {
  // Do not count local preview visits in production analytics.
  return html.replace(/<script\b[^>]*src=["']https:\/\/www\.googletagmanager\.com\/[^"']+["'][^>]*>\s*<\/script>/gi,"")
    .replace(/<script\b[^>]*>\s*window\.dataLayer\s*=[\s\S]*?<\/script>/gi,"")
    .replace(/<section class="kw-example-gallery" hidden>/g,'<section class="kw-example-gallery">')
    .replace(/<figure class="kw-manufacturer-photo" hidden>/g,'<figure class="kw-manufacturer-photo">')
    .replace(/data-preview-src="(https:\/\/www\.advansor\.com\/hs-fs\/hubfs\/[^"]+)"/g,'src="$1"')
    .replace(/<body\b[^>]*>/i,m=>m+previewNotice);
}
const server = http.createServer(async(req,res)=>{
  try {
    const url = new URL(req.url,"http://localhost");
    if (url.pathname === "/api/form") {
      if(req.method!=="POST") return json(res,405,{success:false,error:"Nur POST erlaubt."});
      const chunks=[];let length=0;
      for await(const chunk of req) {
        length+=chunk.length;
        if(length>max) return json(res,413,{success:false,error:"Anfrage zu gross."});
        chunks.push(chunk);
      }
      const request = new Request("https://preview.invalid/api/form",{method:"POST",headers:{"content-type":req.headers["content-type"]||"","content-length":String(length)},body:Buffer.concat(chunks)});
      // Never call calendar services or real e-mail bindings in the preview.
      let form;
      try { form=await request.clone().formData(); } catch { return json(res,400,{success:false,error:"Ungültiges Formular."}); }
      if(form.get("_form_type")!=="co2_projekt") return json(res,400,{success:false,error:"In der Testvorschau kann nur die CO₂-Projektanfrage versendet werden."});
      const reply=await worker.fetch(request,{EMAIL:{send:async()=>({messageId:"local-preview"})}});
      const data=await reply.json();
      return json(res,reply.status,{...data,preview:true});
    }
    if(url.pathname==="/api/availability") return json(res,503,{success:false,error:"Kalender in der Testvorschau deaktiviert."});
    if(url.pathname.startsWith("/api/"))return json(res,404,{success:false});
    if(!["GET","HEAD"].includes(req.method))return json(res,405,{success:false});
    const decoded=decodeURIComponent(url.pathname);
    const clean=decoded.replace(/\/+$/,"")||"/";
    const redirect=redirects[clean.replace(/\.html$/,"")];
    if(redirect){res.writeHead(302,{...noIndex,Location:redirect});return res.end();}
    const target=resolve(root,"."+clean);
    if(target!==resolve(root)&&!target.startsWith(resolve(root)+sep))return json(res,403,{success:false});
    const candidates=clean==="/"?[resolve(root,"index.html")]:[target,target+".html",resolve(target,"index.html")];
    let file;
    for(const c of candidates){try{if((await stat(c)).isFile()){file=c;break;}}catch{}}
    if(!file){res.writeHead(404,noIndex);return res.end("Seite nicht gefunden");}
    let content=await readFile(file);const extension=extname(file);
    if(extension===".html")content=Buffer.from(previewHtml(content.toString("utf8")));
    res.writeHead(200,{...noIndex,"Content-Type":mime[extension]||"application/octet-stream"});
    res.end(req.method==="HEAD"?undefined:content);
  }catch(err){console.error("Preview request failed:",err.message);if(!res.headersSent)json(res,500,{success:false,error:"Vorschaufehler."});else res.end();}
});
server.listen(port,lan?"0.0.0.0":"127.0.0.1",()=>{
  console.log("KLIMA-WP Testvorschau (kein echter Versand): http://localhost:"+port);
  if(lan)for(const entries of Object.values(networkInterfaces()))for(const item of entries||[])if(item.family==="IPv4"&&!item.internal)console.log("Im gleichen WLAN: http://"+item.address+":"+port);
});
