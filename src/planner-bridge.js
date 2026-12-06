// Same-origin bridge to the existing ERP worker. No arbitrary forwarding, no credentials in the browser.
const origin="https://klima-wp.ch";
const publicOrigins=new Set([origin,"https://www.klima-wp.ch"]);
const paths=new Set(["/api/planner/status","/api/planner/verify","/api/planner/report"]);
const reply=(body,status)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export async function plannerBridge(request,env){
 const url=new URL(request.url);
 if(!paths.has(url.pathname))return null;
 if(!publicOrigins.has(url.origin)||url.search||env.PLANNER_REPORT_BRIDGE_ENABLED!=="true"||typeof env.PLANNER_BACKEND?.fetch!=="function")return reply({ok:false},503);
 const status=url.pathname==="/api/planner/status";
 if(request.method!==(status?"GET":"POST"))return reply({ok:false},405);
 if(request.headers.get("sec-fetch-site")==="cross-site"||(!status&&request.headers.get("origin")!==url.origin))return reply({ok:false},403);
 const headers=new Headers({"Accept":"application/json","Origin":origin});
 if(!status){
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")??""))return reply({ok:false},400);
  const ip=request.headers.get("CF-Connecting-IP");
  if(!ip||ip.length>128)return reply({ok:false},403);
  headers.set("CF-Connecting-IP",ip);headers.set("Origin",origin);headers.set("Content-Type","application/json");
 }
 if(request.headers.has("sec-fetch-site"))headers.set("sec-fetch-site",request.headers.get("sec-fetch-site"));
 try{
  let body;
  if(!status){
   const len=request.headers.get("content-length");
   if(len!==null&&(!/^\d+$/.test(len)||Number(len)>65536))return reply({ok:false},413);
   if(!request.body)return reply({ok:false},400);
   const reader=request.body.getReader(),chunks=[];let size=0;
   try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>65536){await reader.cancel();return reply({ok:false},413);}chunks.push(value);}}finally{reader.releaseLock();}
   body=new Uint8Array(size);let offset=0;for(const c of chunks){body.set(c,offset);offset+=c.byteLength;}
  }
  const upstream=await env.PLANNER_BACKEND.fetch(new Request(origin+url.pathname,{method:request.method,headers,...(body?{body}:{}),redirect:"manual"}));
  if(upstream.status>=300&&upstream.status<400)return reply({ok:false},503);
  const result=await upstream.json();
  return reply(result,upstream.status);
 }catch{return reply({ok:false},503);}
}
