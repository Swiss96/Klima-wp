"""Expanded beta audit: native EOS reconstruction and independent local search.
Same EOS as the application, NOT independent manufacturer or experimental validation.
Never deploys. Retain findings even when acceptance criteria fail."""
import json, math, os
from pathlib import Path
from CoolProp.CoolProp import PropsSI
from playwright.sync_api import sync_playwright

SHARD=int(os.environ.get("AUDIT_SHARD","0"))
SHARDS=5
CASES=[
 ("BWW",dict(sourceIn=10,sourceOut=5,sinkIn=10,sinkOut=65,power=100)),
 ("Hochtemperatur",dict(sourceIn=15,sourceOut=10,sinkIn=15,sinkOut=90,power=220)),
 ("Prozess",dict(sourceIn=25,sourceOut=20,sinkIn=20,sinkOut=105,power=2000)),
 ("Fussboden",dict(sourceIn=10,sourceOut=5,sinkIn=30,sinkOut=35,power=10)),
 ("Radiatoren",dict(sourceIn=10,sourceOut=5,sinkIn=45,sinkOut=65,power=100)),
 ("Kaltwasser",dict(mode="cold",sourceIn=12,sourceOut=7,sinkIn=25,sinkOut=35,power=500,powerType="q0")),
 ("Sole",dict(mode="cold",sourceIn=-5,sourceOut=-10,sourceFluid="MEG",sinkIn=25,sinkOut=35,power=100,powerType="q0")),
 ("Hotel",dict(mode="energy",sourceIn=12,sourceOut=7,sinkIn=10,sinkOut=65,power=220)),
 ("Industrie",dict(mode="energy",sourceIn=20,sourceOut=15,sinkIn=20,sinkOut=90,power=1000)),
 ("Abwaerme",dict(sourceIn=30,sourceOut=25,sinkIn=10,sinkOut=80,power=2000)),
 ("Live-220",dict(sourceIn=10,sourceOut=5,sinkIn=15,sinkOut=80.5,power=220)),
 ("Subkritisch",dict(evapMode="manual",highMode="manual",sourceKnown=False,sinkKnown=False,evap=-10,high=60,outlet=15,power=100)),
 ("Kritisch",dict(evapMode="manual",highMode="manual",sourceKnown=False,sinkKnown=False,evap=0,high=74,outlet=28,power=100)),
 ("Tiefkalt",dict(mode="cold",evapMode="manual",highMode="manual",sourceKnown=False,sinkKnown=False,evap=-35,high=95,outlet=35,power=10,powerType="q0")),
 ("Warmquelle",dict(evapMode="manual",highMode="manual",sourceKnown=False,sinkKnown=False,evap=25,high=120,outlet=35,power=2000)),
 ("110C",dict(sourceIn=25,sourceOut=20,sinkIn=5,sinkOut=110,power=200)),
 ("90C-Ruecklauf",dict(sourceIn=15,sourceOut=10,sinkIn=90,sinkOut=100,power=100)),
 ("Festlast",dict(mode="energy",demandMode="absolute",coldDemand=100,heatDemand=60,sourceIn=12,sourceOut=7,sinkIn=15,sinkOut=45,power=1,aux=2)),
 ("Konservativ",dict(etaIs=.65,etaMotor=.92,etaVol=.70,power=100,aux=5)),
 ("Guenstig",dict(etaIs=.85,etaMotor=.96,etaVol=.85,power=100,aux=0)),
 ("Ohne-kW",dict(power=0)),
 ("Unmoeglicher-HD",dict(evapMode="manual",highMode="manual",sourceKnown=False,sinkKnown=False,evap=5,high=6,outlet=30,power=100)),
 ("Unmoegliche-Nutzlast",dict(mode="energy",demandMode="absolute",coldDemand=100,heatDemand=10000,sourceIn=12,sourceOut=7,sinkIn=15,sinkOut=45,power=1)),
 ("Pel-Vorgabe",dict(power=100,powerType="pel",aux=3)),
 ("Ejektor-aus",dict(power=100,enableEjector=False)),
 ("Prozess105-130bar",dict(sourceIn=25,sourceOut=20,sinkIn=20,sinkOut=105,power=100,maxHigh=130))
]
BASE=dict(suctionDrop=.2,dischargeDrop=.5,iwtSuctionDrop=.1,maxMid=80,pinchInternal=3,etaEjector=.21)
def close(a,b,atol=1e-5,rtol=1e-7):
    return math.isclose(a,b,abs_tol=atol,rel_tol=rtol)
def check_row(r,x):
    issues=[]
    def ck(ok,msg):
        if not ok: issues.append(msg)
    m=r["mass"]
    ck(r["score"]>0 and math.isfinite(r["score"]),"invalid score")
    ck(close(r["qcSpecific"],r["q0Specific"]+r["wSpecific"],.02),"specific energy")
    ck(all(abs(v)<.021 for v in r["balances"].values()),"reported residual")
    if m is not None:
        w=m*r["wSpecific"]/1000
        ck(close(r["qc"],r["q0"]+w),"absolute energy")
        ck(close(r["pel"],w/x.get("etaMotor",.95)),"electrical work")
        ck(close(r["pTotal"],r["pel"]+x.get("aux",0)),"auxiliary power")
        if x.get("demandMode")=="absolute":
            ck(close(r["q0"],x["coldDemand"]) and close(r["usefulHeat"],x["heatDemand"]),"fixed useful loads")
        else:
            ck(close(r[x.get("powerType","qc")],x.get("power",0)),"power target")
        ck(close(r["heat"],r["qc"]/r["pTotal"]) and close(r["cold"],r["q0"]/r["pTotal"]),"COP/EER")
    nodes={n["id"]:n for n in r["nodes"]}
    ck(len(nodes)==len(r["nodes"]),"unique state IDs")
    for k,n in nodes.items():
        try:
            t=PropsSI("T","P",n["p"],"H",n["h"],"CO2")
            s=PropsSI("S","P",n["p"],"H",n["h"],"CO2")
            rho=PropsSI("D","P",n["p"],"H",n["h"],"CO2")
            ck(close(t,n["t"],.003) and close(s,n["s"],.03) and close(rho,n["rho"],.005),"native EOS "+k)
        except Exception as exc:
            issues.append("native EOS "+k+": "+str(exc))
        ck(n["m"]>=0 and n["p"]>0 and n["p"]<=x.get("maxHigh",120)*1e5+1,"state bounds "+k)
    w=q0=qc=0
    for e in r["edges"]:
        a,b=nodes[e["from"]],nodes[e["to"]]
        kind=e["kind"]
        if kind=="compression":
            w+=a["m"]*(b["h"]-a["h"])
            ck(b["p"]>a["p"] and b["h"]>a["h"] and b["s"]>=a["s"]-1e-3,"compression direction")
            try:
                hs=PropsSI("H","P",b["p"],"S",a["s"],"CO2")
                ck(close(b["h"],a["h"]+(hs-a["h"])/x.get("etaIs",.75),.05),"independent compression work")
            except Exception as exc: issues.append("compression reference "+str(exc))
        elif kind=="evaporation": q0+=a["m"]*(b["h"]-a["h"])
        elif kind=="rejection": qc+=a["m"]*(a["h"]-b["h"])
        elif kind in ("expansion","pressure-loss"):
            ck(close(a["h"],b["h"],.02) and b["p"]<=a["p"]+1,"throttle/line")
    ck(close(w,r["wSpecific"],.05) and close(q0,r["q0Specific"],.05) and close(qc,r["qcSpecific"],.05),"independent graph energy")
    for k,limit in [("low",x.get("pinchEvap",3)),("highProfile",x.get("pinchHigh",3)),("midProfile",x.get("pinchHigh",3))]:
        p=r.get(k)
        if p and p.get("min") is not None:
            ck(p.get("converged") and p["min"]>=limit-1e-5 and p["lowerBound"]>=limit-.05001,"pinch "+k)
    for ex in r["exchangers"]:
        p=ex["profile"]
        ck(p.get("converged") and p["min"]>=x["pinchInternal"]-1e-5 and p["lowerBound"]>=x["pinchInternal"]-.05001,"IWT pinch")
    if r.get("ejector"):
        a,b,c=(nodes[k] for k in ("ejector-motive","ejector-suction","ejector-out"))
        ck(close(a["m"]+b["m"],c["m"]) and close(a["m"]*a["h"]+b["m"]*b["h"],c["m"]*c["h"],.02),"ejector mixing")
        ck(a["p"]>c["p"]>b["p"],"ejector pressure lift")
    return issues

out=Path("audit-results");out.mkdir(exist_ok=True)
report=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page()
    page.goto("http://127.0.0.1:8765/co2-kreisprozess-simulator.html",wait_until="domcontentloaded")
    page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {createConceptEngine,concepts}=await import('/co2-cycle-concepts.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const m=createModel(await load());
      window.auditRun=x=>{
       const e=createConceptEngine(m),result=e.optimize(x),ctx=m.prepare(x);
       let tested=0,valid=0;const better=[],errors=[];
       // Deterministic multidimensional perturbations, including coupled directions
       // absent from the production coordinate-only refinement. Full pinch check
       // for every improvement candidate; never promote a coarse score.
       let seed=0x7442026;const d=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return 2*seed/4294967296-1};
       for(const r of result.rows.filter(r=>r.status==='thermodynamic-screened')){
        const spec=concepts.find(s=>s.id===r.id),v=r.parameters;
        let best=r.score;
        for(let i=0;i<48;i++){
         const w={...v,te:v.te+(x.evapMode==='manual'?0:2*d()),high:v.high+(x.highMode==='manual'?0:5*d()),
           mid:spec.receiver||spec.staged?v.mid+3*d():0,outlet:v.outlet+(ctx.sink?2*d():0),
           alpha:spec.parallel||spec.ejector?Math.max(0,Math.min(1,v.alpha+.2*d())):v.alpha,
           evapSH:Math.max(0,Math.min(ctx.x.superheat,v.evapSH+2*d()))};
         if(!spec.suction&&spec.ejector!=='low-lift')w.evapSH=v.evapSH;
         tested++;
         let c;try{c=e.evaluate(ctx,spec,w,8,false)}catch{continue}
         if(!c)continue;valid++;
         if(c.score<=best*1.00001)continue;
         try{const f=e.evaluate(ctx,spec,w,128,true);if(f&&f.score>best){best=f.score;better.push({id:r.id,score:f.score,base:r.score,parameters:w})}}catch(err){errors.push(String(err))}
        }
       }
       return {result,tested,valid,better,errors};
      };
    }""")
    for index,(name,params) in enumerate(CASES):
        if index%SHARDS!=SHARD: continue
        x={**BASE,**params}
        item={"name":name,"input":x,"issues":[]}
        try:
            a=page.evaluate("x=>window.auditRun(x)",x)
            r=a["result"]
            rows=[v for v in r["rows"] if v["status"]=="thermodynamic-screened"]
            item["selected"]=({k:r["selected"].get(k) for k in ["id","score","te","high","mid","discharge","pTotal","parameters"]} if r["selected"] else None)
            item.update(tested=a["tested"],coarse_valid=a["valid"],concepts=[{"id":v["id"],"score":v["score"],"attempts":v.get("attempts")} for v in rows],attempts=sum(v.get("attempts",0) for v in r["rows"]),improvements=a["better"],search_errors=a["errors"])
            for row in rows:
                item["issues"] += [row["id"]+": "+s for s in check_row(row,x)]
            if r["best"]:
                if not close(r["best"]["score"],max(v["score"] for v in rows)):item["issues"].append("ranking")
            if name in ("Unmoeglicher-HD","Unmoegliche-Nutzlast") and rows:item["issues"].append("impossible case accepted")
            if name in ("BWW","Live-220","Subkritisch","Festlast") and not rows:item["issues"].append("expected feasible case not found")
            if any(v["score"]>1.005*v["base"] for v in a["better"]):item["issues"].append("local alternative improves score by >0.5%")
        except Exception as exc:
            item["issues"].append(str(exc))
        report.append(item)
        print(json.dumps(item,ensure_ascii=False),flush=True)
        (out/f"shard-{SHARD}.json").write_text(json.dumps(report,indent=2,ensure_ascii=False))
    browser.close()
assert not any(i["issues"] for i in report),"Audit findings: see retained JSON report and logs"
