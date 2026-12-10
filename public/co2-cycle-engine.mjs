// First-stage model: SI internally, R744 HEOS (Span–Wagner), four states.
import {checkBitzer,pressureMatches,profiles,SCREEN} from "./co2-cycle-bitzer.mjs";
import {sizeByDisplacement,exactCataloguePoint} from "./co2-cycle-compressors.mjs";
export const defaults=Object.freeze({mode:"heat",sourceIn:10,sourceOut:5,sinkIn:15,sinkOut:65,evapMode:"auto",highMode:"auto",sourceKnown:true,sinkKnown:true,evap:-2,high:95,outlet:20,superheat:10,bitzerProfile:"auto",etaIs:.75,etaMotor:.95,etaVol:.8,pinchEvap:3,pinchHigh:3,spread:3,maxHigh:120,maxDischarge:140,maxRatio:12,sourceFluid:"Water",sinkFluid:"Water",sourceGlycol:.3,sinkGlycol:.3,heatUse:1,coldUse:1,powerType:"qc",power:0,aux:0});
const K=273.15,BAR=1e5,PC=7377300,TC=304.1282;
export const temperatureBounds={sourceIn:[-15,35],sourceOut:[-18,32],sinkIn:[5,90],sinkOut:[8,110]};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function couple(x,key,value){
  const b=temperatureBounds[key]; if(!b||!Number.isFinite(value))return {...x};
  const n={...x,[key]:clamp(value,...b)}, gap=n.spread;
  const pair=key.startsWith("source")?["sourceIn","sourceOut"]:["sinkOut","sinkIn"];
  const [warm,cold]=pair, wb=temperatureBounds[warm],cb=temperatureBounds[cold];
  if(n[warm]-n[cold]<gap){
    if(key===warm){n[cold]=clamp(n[warm]-gap,...cb);n[warm]=clamp(n[cold]+gap,...wb)}
    else{n[warm]=clamp(n[cold]+gap,...wb);n[cold]=clamp(n[warm]-gap,...cb)}
  }
  return n;
}
export function createModel(CP){
  const props=(o,k1,v1,k2,v2,f="CO2")=>{
    const v=CP.PropsSI(o,k1,v1,k2,v2,f);
    if(!Number.isFinite(v)||Math.abs(v)>1e18)throw Error("Stoffdaten ausserhalb des gültigen Bereichs");
    return v;
  };
  const satP=t=>props("P","T",t,"Q",1);
  const st=(p,h)=>{const q=props("Q","P",p,"H",h);return {p,h,t:props("T","P",p,"H",h),s:props("S","P",p,"H",h),rho:props("D","P",p,"H",h),q:q>=0&&q<=1?q:null}};
  // Reference pressure for secondary liquid: 3 bar(a), not a system sizing assumption.
  const fp=3e5;
  function fluid(type,glycol,cold,warm){
    const f=type==="Water"?"Water":"INCOMP::"+type+"["+glycol+"]";
    const a=cold+K,b=warm+K;
    if(type==="Water"&&a<273.16)throw Error("Wasser unter dem Gefrierpunkt: Glykol auswählen.");
    const lo=props("H","T",a,"P",fp,f),hi=props("H","T",b,"P",fp,f);
    if(!(hi>lo))throw Error("Ungültiger Wärmeträger");
    const rho=props("D","T",(a+b)/2,"P",fp,f);
    // Use exact fluid enthalpy, then invert the profile once per resolution.
    const cache=new Map();
    return {dh:hi-lo,rho,t:u=>{
      if(u===0)return a;if(u===1)return b;
      if(!cache.has(u))cache.set(u,props("T","P",fp,"H",lo+u*(hi-lo),f));
      return cache.get(u);
    }};
  }
  function prepare(input){
    const x={...defaults,...input};
    for(const key of ["superheat","etaIs","etaMotor","etaVol","pinchEvap","pinchHigh","spread","maxHigh","maxDischarge","maxRatio","heatUse","coldUse","power","aux","evap","high","outlet",...Object.keys(temperatureBounds)]){
      if(!Number.isFinite(x[key]))throw Error("Ungültige Eingabe: "+key);
    }
    if(!(x.etaIs>0&&x.etaIs<=1&&x.etaMotor>0&&x.etaMotor<=1&&x.etaVol>0&&x.etaVol<=1&&x.maxHigh>0&&x.maxHigh<=130&&x.superheat>=0&&x.pinchHigh>0&&x.pinchEvap>0&&x.spread>0&&x.power>=0&&x.aux>=0&&x.heatUse>=0&&x.heatUse<=1&&x.coldUse>=0&&x.coldUse<=1))throw Error("Modellgrenzen oder Wirkungsgrade ungültig.");
    if(x.bitzerProfile!=="auto"&&!Object.hasOwn(profiles,x.bitzerProfile))throw Error("Unbekanntes BITZER-Einsatzprofil.");
    if(x.superheat!==SCREEN.superheat)throw Error("BITZER-Kennfelder sind für 10 K Sauggasüberhitzung hinterlegt. Andere Überhitzungen benötigen ein separates Kennfeld.");
    if(x.evapMode==="auto")x.sourceKnown=true;
    if(x.highMode==="auto")x.sinkKnown=true;
    if(x.sourceKnown&&x.sourceIn-x.sourceOut<x.spread-1e-9||x.sinkKnown&&x.sinkOut-x.sinkIn<x.spread-1e-9)throw Error("Minimale Fluidspreizung unterschritten.");
    const source=x.sourceKnown?fluid(x.sourceFluid,x.sourceGlycol,x.sourceOut,x.sourceIn):null;
    const sink=x.sinkKnown?fluid(x.sinkFluid,x.sinkGlycol,x.sinkIn,x.sinkOut):null;
    return {x,source,sink};
  }
  function suction(te,ctx){
    const {x}=ctx,t=te+K;
    if(te< -40||te>30||t>=TC)return null;
    const p=satP(t),h=x.superheat===0?props("H","P",p,"Q",1):props("H","P",p,"T",t+x.superheat);
    const s=x.superheat===0?props("S","P",p,"Q",1):props("S","P",p,"H",h);
    if(ctx.source&&(t>x.sourceOut+K-x.pinchEvap+1e-7||t+x.superheat>x.sourceIn+K-x.pinchEvap+1e-7))return null;
    return {p,h,s,te,t:t+x.superheat,hg:props("H","P",p,"Q",1)};
  }
  function profile(p,hlo,hhi,f,n,side,keep=false){
    if(!f)return {min:null,points:[]};
    let min=Infinity,at=0;const points=[];
    for(let i=0;i<=n;i++){
      const u=i/n,ref=props("T","P",p,"H",hlo+u*(hhi-hlo)),other=f.t(u);
      const d=side==="high"?ref-other:other-ref;
      if(d<min){min=d;at=u}
      if(keep)points.push({u,ref:ref-K,fluid:other-K,d});
    }
    return {min,at,points};
  }
  function metrics(x,q0,qc,w){
    const per=w/x.etaMotor;
    let m=null;
    if(x.power>0)m=x.power*1000/(x.powerType==="q0"?q0:x.powerType==="pel"?per:qc);
    const auxPer=m===null?0:x.aux*1000/m;
    const denom=per+auxPer;
    return {m,heat:qc/denom,cold:q0/denom,total:(qc*x.heatUse+q0*x.coldUse)/denom,thermoHeat:qc/w,thermoCold:q0/w,
      qc:m===null?null:m*qc/1000,q0:m===null?null:m*q0/1000,pel:m===null?null:m*per/1000,pverd:m===null?null:m*w/1000,pTotal:m===null?null:m*per/1000+x.aux};
  }
  const score=(x,m)=>x.mode==="cold"?m.cold:x.mode==="energy"?m.total:m.heat;
  function candidate(ctx,su,p,n,keep=false){
    const {x,sink,source}=ctx;
    if(!su||p<=su.p*1.001||p>x.maxHigh*BAR+1||p/su.p>x.maxRatio||Math.abs(p-PC)<20)return null;
    if(!pressureMatches(x.bitzerProfile,su.p/BAR,p/BAR).length)return null;
    const h2s=props("H","P",p,"S",su.s),h2=su.h+(h2s-su.h)/x.etaIs;
    const t2=props("T","P",p,"H",h2);
    if(t2-K>x.maxDischarge||h2<=su.h||sink&&t2<x.sinkOut+K+x.pinchHigh)return null;
    const sub=p<PC;
    const bitzer=checkBitzer({selection:x.bitzerProfile,lowBar:su.p/BAR,highBar:p/BAR,superheat:x.superheat,discharge:t2-K,condensing:sub?props("T","P",p,"Q",0)-K:null,maxDischarge:x.maxDischarge});
    if(!bitzer.ok)return null;
    const hl=sub?props("H","P",p,"Q",0):Infinity;
    let h3;
    if(!sink){
      const t=x.outlet+K;
      if(sub&&t>=props("T","P",p,"Q",0)-1e-5)return null;
      h3=props("H","P",p,"T",t);
    }else{
      const t=x.sinkIn+K+x.pinchHigh;
      if(sub&&t>props("T","P",p,"Q",0)+1e-5)return null;
      h3=sub&&Math.abs(t-props("T","P",p,"Q",0))<1e-4?hl:props("H","P",p,"T",t);
      const cap=Math.min(hl,su.hg-1,h2-1);
      if(h3>cap)return null;
      const valid=h=>profile(p,h,h2,sink,n,"high").min>=x.pinchHigh-1e-5;
      if(!valid(h3)){
        if(!valid(cap))return null;
        let a=h3,b=cap;
        for(let i=0;i<15&&b-a>2;i++){const mid=(a+b)/2;if(valid(mid))b=mid;else a=mid}
        h3=b;
      }
    }
    if(h3>=su.hg||h3>hl)return null;
    const q0=su.h-h3,qc=h2-h3,w=h2-su.h;
    if(!(q0>0&&qc>0&&w>0))return null;
    const lo=profile(su.p,h3,su.h,source,n,"low",keep);
    if(lo.min!==null&&lo.min<x.pinchEvap-1e-5)return null;
    const hi=profile(p,h3,h2,sink,n,"high",keep);
    if(hi.min!==null&&hi.min<x.pinchHigh-1e-5)return null;
    const m=metrics(x,q0,qc,w),res={te:su.te,p,h3,h2,h2s,score:score(x,m),m,bitzer};
    if(!keep)return res;
    const states=[st(su.p,su.h),st(p,h2),st(p,h3),st(su.p,h3)];
    return {...res,states,ideal:st(p,h2s),low:lo,high:hi,regime:sub?"subkritisch":"transkritisch",q0,qc,w,ratio:p/su.p,
      flows:{mass:m.m===null?null:m.m*3600,suction:m.m===null?null:m.m*3600/states[0].rho,
      displacement:m.m===null?null:m.m*3600/states[0].rho/x.etaVol,
      source:m.m===null||!source?null:m.m*q0/source.dh/source.rho*3600,
      sink:m.m===null||!sink?null:m.m*qc/sink.dh/sink.rho*3600}};
  }
  function solve(input,options={}){
    const ctx=prepare(input),{x}=ctx;
    const maxTe=Math.min(30,x.sourceOut-x.pinchEvap,x.sourceIn-x.superheat-x.pinchEvap);
    const grid=(a,b,step)=>{if(b<a)return [];let r=[a,b];for(let v=a+step;v<b;v+=step)r.push(v);return [...new Set(r)]};
    if(x.evapMode==="manual"&&x.highMode==="manual"){
      const su=suction(x.evap,ctx);
      if(su&&!pressureMatches(x.bitzerProfile,su.p/BAR,x.high).length)throw Error("Manueller Betriebspunkt ausserhalb der BITZER-Druckkennfelder.");
    }
    const ts=x.evapMode==="manual"?[x.evap]:grid(-40,maxTe,5);
    const ps=x.highMode==="manual"?[x.high*BAR]:[...grid(6*BAR,x.maxHigh*BAR,5*BAR),PC-1000,PC+1000].filter(p=>p<=x.maxHigh*BAR);
    const best=[],seen=new Set(),suCache=new Map();
    function evalAt(te,p,n){
      const key=te.toFixed(5)+":"+p.toFixed(0)+":"+n;
      if(seen.has(key))return;seen.add(key);
      try{
        if(!suCache.has(te))suCache.set(te,suction(te,ctx));
        const c=candidate(ctx,suCache.get(te),p,n);
        if(c&&Number.isFinite(c.score)){best.push(c);best.sort((a,b)=>b.score-a.score);if(best.length>24)best.pop()}
      }catch(e){if(e instanceof RangeError)throw e}
    }
    for(const t of ts)for(const p of ps)evalAt(t,p,8);
    for(const [dt,dp] of [[1,BAR],[.25,.25*BAR]]){
      const seeds=best.slice(0,8);
      for(const c of seeds)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
        const t=x.evapMode==="manual"?x.evap:c.te+i*dt,p=x.highMode==="manual"?x.high*BAR:c.p+j*dp;
        if(t>=-40&&t<=30&&(x.evapMode==="manual"||t<=maxTe+1e-8))evalAt(t,p,20);
      }
    }
    const finals=[];
    for(const c of best){
      try{const r=candidate(ctx,suction(c.te,ctx),c.p,options.samples||128,true);if(r)finals.push(r)}catch{}
    }
    finals.sort((a,b)=>b.score-a.score);
    if(!finals.length)throw Error("Kein Betriebspunkt im untersuchten Suchraster innerhalb der BITZER-Einsatzgrenzen und Pinch-Points. Andere Temperaturen oder ein anderes Anlagenkonzept prüfen.");
    const chosen=finals[0];
    const compressors=sizeByDisplacement({models:chosen.bitzer.models,required:chosen.flows.displacement,suction:chosen.flows.suction,etaVol:x.etaVol});
    const catalogueReference=chosen.bitzer.models.flatMap(model=>{const point=exactCataloguePoint(model,{frequency:50,superheat:x.superheat,high:chosen.p/BAR,outlet:chosen.states[2].t-K,evap:chosen.te});return point?[point]:[]});
    return {...chosen,compressors,catalogueReference,input:x,search:{globalProof:false,finalSamples:options.samples||128,attempts:seen.size},warnings:["BITZER-Vorprüfung bei 50 Hz und 10 K: geometrische Verdichter-Vorauswahl, keine Herstellerfreigabe. Öltemperatur, Motorstrom, Leistungskennfelder und Teillast separat prüfen.",...(finals[0].bitzer.oilRecommendation?[finals[0].bitzer.oilRecommendation]:[]),...(x.power===0&&x.aux>0?["Hilfsenergie ohne absolute Leistung nicht eingerechnet."]:[]),...(!ctx.source||!ctx.sink?["Pinch-Prüfung ohne bekannte Fluidtemperaturen teilweise nicht möglich."]:[])]};
  }
  return {props,solve,prepare,suction,candidate};
}
