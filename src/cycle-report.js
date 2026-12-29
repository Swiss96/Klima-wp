import {storeWebsiteInquiry} from "./website-inquiry-bridge.js";
const ORIGINS=new Set(["https://klima-wp.ch","https://www.klima-wp.ch"]);
const MAX=2500000;
const response=(error,status)=>Response.json({success:false,error},{status,headers:{"Cache-Control":"no-store"}});
function clean(v,max){return typeof v==="string"?v.replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,max):""}
async function body(req){
 const reader=req.body?.getReader();if(!reader)throw Error("body");
 let length=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>MAX){await reader.cancel();throw Error("size")}chunks.push(value)}
 const a=new Uint8Array(length);let i=0;for(const c of chunks){a.set(c,i);i+=c.length}return JSON.parse(new TextDecoder().decode(a))
}
export function validateCycleReport(p){
 if(!p||!["inquiry","export"].includes(p.action)||p.privacyAcknowledged!==true||p.website)return null;
 const email=clean(p.email,254);if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)||p.email.length>254)return null;
 if(!Array.isArray(p.blocks)||p.blocks.length<3||p.blocks.length>120||!Number.isFinite(p.score)||p.score<=0)return null;
 const blocks=[];let images=0,textSize=0;
 for(const b of p.blocks){
  if(!b||!["heading","text","metrics","table","image"].includes(b.kind))return null;
  if(b.kind==="image"){
   if(++images>4||typeof b.jpeg!=="string"||b.jpeg.length>600000||!/^\/9j\/[A-Za-z0-9+/=]+$/.test(b.jpeg)||!Number.isFinite(b.ratio)||b.ratio<=0||b.ratio>2)return null;
   blocks.push({kind:b.kind,jpeg:b.jpeg,ratio:b.ratio});
  }else if(b.kind==="table"||b.kind==="metrics"){
   if(!Array.isArray(b.rows)||b.rows.length>100||b.rows.some(r=>!Array.isArray(r)||!r.length||r.length>12||r.some(v=>typeof v!=="string"||v.length>1500)))return null;
   const rows=b.rows.map(r=>r.map(v=>clean(v,1500)));textSize+=rows.flat().join("").length;blocks.push({kind:b.kind,rows});
  }else{if(typeof b.text!=="string"||b.text.length>2000)return null;const text=clean(b.text,2000);textSize+=text.length;blocks.push({kind:b.kind,text})}
 }
 if(textSize>45000||!images)return null;
 return {action:p.action,email,project:clean(p.project,100)||"CO₂-Kreisprozess",reference:clean(p.reference,60),concept:clean(p.concept,160),mode:clean(p.mode,40),objective:clean(p.objective,20),score:p.score,blocks};
}
export async function handleCycleReport(request,env,{buildPdf}={}){
 const url=new URL(request.url);
 if(!ORIGINS.has(url.origin)||request.headers.get("Origin")!==url.origin)return response("Unzulässiger Ursprung.",403);
 if(request.method!=="POST")return response("Nur POST erlaubt.",405);
 if(!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json"))return response("Ungültiges Format.",415);
 if(Number(request.headers.get("Content-Length"))>MAX)return response("Bericht zu gross.",413);
 if(!env.EMAIL?.send||!env.CYCLE_REPORT_LIMIT?.limit)return response("Berichtsdienst derzeit nicht verfügbar.",503);
 try{const rate=await env.CYCLE_REPORT_LIMIT.limit({key:request.headers.get("CF-Connecting-IP")||"unknown"});if(!rate.success)return response("Versandlimit erreicht. Bitte später erneut versuchen.",429)}catch{return response("Berichtsdienst derzeit nicht verfügbar.",503)}
 let p;try{p=validateCycleReport(await body(request))}catch(e){return response(e.message==="size"?"Bericht zu gross.":"Ungültige Projektdaten.",e.message==="size"?413:400)}
 if(!p)return response("Bitte Kontaktdaten, Datenschutzhinweis und Bericht prüfen.",400);
 const ref="KWP-R744-"+crypto.randomUUID().slice(0,8).toUpperCase();
 let pdf;try{const make=buildPdf||(await import("./cycle-report-pdf.js")).buildCyclePdf;pdf=await make(p,ref,env);if(!(pdf instanceof Uint8Array)||pdf.length>3000000||pdf.length<100)throw Error("pdf")}catch{return response("PDF konnte nicht erstellt werden. Es wurde keine E-Mail gesendet.",500)}
 const title=p.action==="inquiry"?"CO₂-Projektanfrage":"CO₂-Berichtsexport – Projektkontakt";
 const filename=ref+".pdf";
 // A PDF export alone is not an active sales inquiry.
 const erpStatus=p.action==="inquiry"?await storeWebsiteInquiry(env,url.hostname,{
  reference:ref,kind:"simulator_projekt",title:p.project,
  fields:{email:p.email,project:p.project,reference:p.reference,concept:p.concept,mode:p.mode,objective:p.objective,score:p.score,
   calculation_note:"Browserberechnung, nicht serverseitig nachgerechnet",blocks:p.blocks.filter(b=>b.kind!=="image")},
  attachments:[{filename,type:"application/pdf"}]
 }):"disabled";
 if(erpStatus==="failed")console.warn("kwp_cycle_erp_failed");

 try{await env.EMAIL.send({to:"info@klima-wp.ch",from:{email:"auftraege@klima-wp.ch",name:"KLIMA-WP Simulator"},replyTo:p.email,subject:title+" · "+ref,text:[title,ref,"Projekt: "+p.project,"Projektreferenz: "+p.reference,"E-Mail: "+p.email,"Betriebsart: "+p.mode,"Konzept: "+p.concept,p.objective+": "+p.score,"Art: "+(p.action==="inquiry"?"Aktive Anfrage":"Berichtsexport, keine verbindliche Anfrage"),"Browserberechnung, nicht serverseitig nachgerechnet. Bericht im Anhang.",...(erpStatus==="failed"?["ERP-Eingang nicht bestätigt. Bitte Anfrage manuell im ERP erfassen."]:[])].join("\n"),attachments:[{content:pdf,filename,type:"application/pdf"}]})}catch{if(erpStatus==="stored"){console.warn("kwp_cycle_mail_failed_after_storage");return Response.json({success:true,reference:ref},{headers:{"Cache-Control":"no-store"}});}return response("Mailversand nicht bestätigt. Bitte keine unmittelbare Mehrfachanfrage auslösen.",502)}
 if(p.action==="inquiry")return Response.json({success:true,reference:ref},{headers:{"Cache-Control":"no-store"}});
 return new Response(pdf,{headers:{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="'+filename+'"',"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
}
