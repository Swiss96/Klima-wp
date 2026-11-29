import worker from "./index.js";

const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"};
const json=(data,status=200)=>Response.json(data,{status,headers});
async function authorized(request,env){
  if(typeof env.MAILTEST_TOKEN!=="string" || env.MAILTEST_TOKEN.length<32)return false;
  const supplied=request.headers.get("Authorization")||"";
  const enc=new TextEncoder();
  const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",enc.encode(supplied)),crypto.subtle.digest("SHA-256",enc.encode("Bearer "+env.MAILTEST_TOKEN))]);
  let diff=0;const aa=new Uint8Array(a),bb=new Uint8Array(b);
  for(let i=0;i<aa.length;i++)diff|=aa[i]^bb[i];
  return diff===0;
}
// This Worker has no public assets, customer submission endpoint or calendar bindings.
export default {
  async fetch(request,env){
    if(new URL(request.url).pathname!=="/test"||request.method!=="POST")return json({success:false},404);
    if(!await authorized(request,env))return json({success:false,error:"Nicht autorisiert"},401);
    const form=new FormData();
    const example={_form_type:"co2_projekt",system:"HEAT",projektart:"Neuanlage",firma:"TEST – keine echte Kundenanfrage",vorname:"Test",name:"Test",standort_ort:"7000 Chur (Test)",email:"info@klima-wp.ch",datennutzung:"Ja",waermequelle:"Grundwasser",waermeanwendung:"Gebäudeheizung",heizleistung_kw:"120",heizwasser_vorlauf_c:"70",heizwasser_ruecklauf_c:"35",bemerkungen:"Automatisierte technische Versandprüfung. Kein Kundenprojekt und kein Auftrag."};
    for(const [k,v] of Object.entries(example))form.append(k,v);
    form.append("lieferumfang","Maschinenlieferung");
    form.append("lieferumfang","Inbetriebnahme");
    const png=Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII="),c=>c.charCodeAt(0));
    form.append("unterlagen",new File([png],"test-anhang.png",{type:"image/png"}));
    const response=await worker.fetch(new Request("https://mailtest.invalid/api/form",{method:"POST",body:form}),{
      EMAIL:{send:async message=>{
        if(message.to!=="info@klima-wp.ch"||message.from?.email!=="auftraege@klima-wp.ch")throw Error("Unerwarteter Absender oder Empfänger");
        return env.EMAIL.send({...message,subject:"[TEST – KEIN AUFTRAG] "+message.subject});
      }}
    });
    return json(await response.json(),response.status);
  }
};
