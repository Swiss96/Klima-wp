// Server-only bridge. No shared secret or database credentials reach browser code.
const HOSTS=new Set(["klima-wp.ch","www.klima-wp.ch"]);
const encoder=new TextEncoder();
export async function storeWebsiteInquiry(env,host,inquiry){
 if(!HOSTS.has(host)||env.WEBSITE_INQUIRY_BRIDGE_ENABLED!=="true")return "disabled";
 const secret=env.WEBSITE_INQUIRY_SHARED_SECRET;
 if(typeof secret!=="string"||secret.length<43||!env.PLANNER_BACKEND?.fetch)return "failed";
 try{
  const body=JSON.stringify({...inquiry,source_host:host});
  if(encoder.encode(body).byteLength>120000)return "failed";
  const timestamp=String(Date.now());
  const key=await crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const signature=Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(timestamp+"."+body))),b=>b.toString(16).padStart(2,"0")).join("");
  for(let attempt=0;attempt<2;attempt++){
   try{
    const response=await env.PLANNER_BACKEND.fetch(new Request("https://klima-wp.ch/api/website-inquiries",{method:"POST",headers:{"Content-Type":"application/json","x-kwp-timestamp":timestamp,"x-kwp-signature":signature},body,redirect:"manual"}));
    if(response.ok&&(await response.json()).ok===true)return "stored";
    if(response.status<500)return "failed";
   }catch{}
  }
 }catch{}
 return "failed";
}
export function inquiryFormFields(form){
 const entries=new Map();
 for(const [key,val] of form.entries()){
  if(typeof val!=="string"||key==="website"||key.startsWith("_")||! /^[a-zA-Z0-9_-]{1,80}$/.test(key))continue;
  const value=val.trim();if(!value)continue;
  const existing=entries.get(key);
  if(existing!==undefined)entries.set(key,Array.isArray(existing)?[...existing,value]:[existing,value]);
  else entries.set(key,value);
 }
 return Object.fromEntries(entries);
}
