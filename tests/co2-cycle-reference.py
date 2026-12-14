"""Cross-runtime check of fixed-pressure, known-temperature states.
Same EOS via native CoolProp; independent implementation, not independent EOS validation."""
from CoolProp.CoolProp import PropsSI
from playwright.sync_api import sync_playwright
import math
def cp(o,k,v,l,w): return PropsSI(o,k,v,l,w,"CO2")
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page()
    page.goto("http://127.0.0.1:8765/co2-kreisprozess-simulator.html")
    values=page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const m=createModel(await load());
      return [[-10,60,15],[0,95,25],[5,120,25]].map(([t,p,o])=>m.solve({evapMode:'manual',highMode:'manual',sourceKnown:false,sinkKnown:false,evap:t,high:p,outlet:o,power:100}));
    }""")
    for (te,pbar,outlet),r in zip([(-10,60,15),(0,95,25),(5,120,25)],values):
        p1=cp("P","T",te+273.15,"Q",1); p2=pbar*1e5
        h1=cp("H","T",te+283.15,"P",p1); s1=cp("S","T",te+283.15,"P",p1)
        h2s=cp("H","P",p2,"S",s1); h2=h1+(h2s-h1)/.75
        h3=cp("H","P",p2,"T",273.15+outlet)
        for s,h in zip(r["states"],[h1,h2,h3,h3]):
            assert math.isclose(s["h"],h,rel_tol=1e-6,abs_tol=.1),(s,h)
        assert abs(r["qc"]-r["q0"]-r["w"])<1e-6
        assert abs(r["m"]["qc"]-100)<1e-8
        assert abs(r["m"]["qc"]-r["m"]["q0"]-r["m"]["pverd"])<1e-8
    # Real WASM pressure study. Unknown fluid side must preserve the specified
    # gas cooler outlet, not silently substitute the default water temperatures.
    study=page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const m=createModel(await load());
      const x={evapMode:'manual',highMode:'manual',sourceKnown:false,sinkKnown:false,evap:0,high:95,outlet:25,power:100};
      const r=m.solve(x);
      const a=m.pressureStudy(x,r,{curve:true});
      return {a,score:r.score,ref:m.solve({...x,high:a.best.p}).score,points:a.points.filter(p=>p.score!==null).map(p=>({p:p.p,score:p.score,checked:m.solve({...x,high:p.p}).score}))};
    }""")
    a=study["a"]
    assert a["fixedOutlet"] is True and a["comparisonBasis"]=="fixed-evaporation"
    assert a["current"]["p"]==95 and a["current"]["te"]==0
    assert a["best"]["te"]==0 and a["best"]["score"]>=study["score"]-1e-9
    assert math.isclose(a["best"]["score"],study["ref"],rel_tol=1e-8)
    assert math.isclose(a["efficiencyLoss"],100*(1-study["score"]/a["best"]["score"]),abs_tol=1e-8)
    assert any(p["score"] is None for p in a["points"])
    assert any(p["p"]==95 and p["score"] is not None for p in a["points"])
    for pt in study["points"]:
        assert math.isclose(pt["score"],pt["checked"],rel_tol=1e-8)
    # Exercise the joint search with an automatic evaporator; reference is
    # allowed to change evaporating temperature but never the manual outlet.
    joint=page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const m=createModel(await load());
      const x={evapMode:'auto',highMode:'manual',sourceKnown:true,sinkKnown:false,sourceIn:15,sourceOut:10,high:95,outlet:25,power:100};
      const r=m.solve(x);const a=m.pressureStudy(x,r);
      return {a,score:r.score};
    }""")
    assert joint["a"]["comparisonBasis"]=="joint-automatic-raster"
    assert joint["a"]["fixedOutlet"] is True
    assert joint["a"]["best"]["score"]>=joint["score"]-1e-9
    # Dense native EOS scan independently checks the adaptive WASM interval.
    # Pseudocritical region, subcritical condensation, evaporation + superheat.
    checks=page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const m=createModel(await load()), P=m.props;
      const cases=[
        [74e5,20,85,15,65,'high'],
        [90e5,20,100,15,65,'high'],
        [60e5,15,80,10,20,'high'],
        [P('P','T',263.15,'Q',1),null,0,1,5,'low']
      ];
      return cases.map(([p,tlo,thi,fc,fw,side])=>{
        const hlo=tlo===null?P('H','P',p,'Q',.25):P('H','P',p,'T',tlo+273.15);
        const hhi=P('H','P',p,'T',thi+273.15);
        const ctx=m.prepare({sourceIn:fw,sourceOut:fc,sinkIn:fc,sinkOut:fw,spread:1});
        const a=m.profile(p,hlo,hhi,side==='high'?ctx.sink:ctx.source,128,side,true);
        return {p,hlo,hhi,fc,fw,side,a};
      });
    }""")
    for c in checks:
        a=c["a"]
        hf0=PropsSI("H","T",c["fc"]+273.15,"P",3e5,"Water")
        hf1=PropsSI("H","T",c["fw"]+273.15,"P",3e5,"Water")
        points=[]
        for i in range(2001):
            u=i/2000
            ref=cp("T","P",c["p"],"H",c["hlo"]+u*(c["hhi"]-c["hlo"]))
            fluid=PropsSI("T","P",3e5,"H",hf0+u*(hf1-hf0),"Water")
            points.append((ref-fluid) if c["side"]=="high" else (fluid-ref))
        d=min(points)
        assert a["converged"] and a["uncertainty"]<=0.050001,(c["p"],a["uncertainty"])
        assert a["lowerBound"]<=d+1e-5,(c["p"],a["lowerBound"],d)
        assert a["min"]<=d+0.050001,(c["p"],a["min"],d)
        assert d-a["min"]<0.1,(c["p"],a["min"],d)
    # Actual CoolProp receiver mass/energy and component graph checks.
    concepts=page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {createConceptEngine,concepts}=await import('/co2-cycle-concepts.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const m=createModel(await load()),e=createConceptEngine(m);
      const found={};
      for(const spec of concepts.filter(s=>s.receiver&&!s.ejector)){
        outer: for(const te of [-10,-5,0])for(const high of [90,95,105])for(const mid of [35,40,45,50])for(const outlet of [25,30,35,40])for(const alpha of spec.parallel?[.5,1]:[0])for(const evapSH of spec.suction?[0,5]:[0]){
          const ctx=m.prepare({evapMode:'manual',highMode:'manual',sourceKnown:false,sinkKnown:false,evap:te,high,outlet,power:100,maxMid:80,pinchInternal:3});
          try{
            const r=e.evaluate(ctx,spec,{te,high,mid,outlet,alpha,evapSH},128,true);
            if(r){found[spec.id]=r;break outer;}
          }catch{}
        }
      }
      const x={evapMode:'manual',highMode:'manual',sourceKnown:false,sinkKnown:false,evap:-10,high:95,outlet:35,power:100};
      const progress=[];
      const result=e.optimize(x,{onProgress:p=>progress.push({completed:p.completed,total:p.total,selected:p.selected?.id??null})});
      if(!progress.length || progress.length!==progress.at(-1).total || !progress.some(p=>p.selected))throw Error("Concept engine did not report valid provisional results: "+JSON.stringify(progress));
      const fixed=e.optimize(x,{mode:'fixed',fixedId:'receiver-bypass'});
      return {found,result,fixed};
    }""")
    found=concepts["found"]
    assert "receiver-bypass" in found, list(found)
    assert "receiver-parallel" in found, list(found)
    for key,r in found.items():
        assert abs(r["qcSpecific"]-r["q0Specific"]-r["wSpecific"])<.02
        assert math.isclose(r["qcSpecific"]*r["mass"]/1000,100,abs_tol=1e-8)
        assert math.isclose(r["qc"],100,abs_tol=1e-8)
        assert math.isclose(r["qc"]-r["q0"],r["wSpecific"]*r["mass"]/1000,abs_tol=1e-8)
        assert all(abs(v)<.02 for v in r["balances"].values())
        assert math.isclose(sum(s["flow"] for s in r["stages"]),1,abs_tol=1e-8)
        nodes={s["id"]:s for s in r["nodes"]}
        assert math.isclose(nodes["receiver-in"]["m"],nodes["receiver-liquid"]["m"]+nodes["receiver-vapor"]["m"],abs_tol=1e-9)
        assert math.isclose(nodes["receiver-in"]["h"],sum(nodes[k]["m"]*nodes[k]["h"] for k in ["receiver-liquid","receiver-vapor"]),abs_tol=.02)
        for e in r["edges"]:
            assert e["from"] in nodes and e["to"] in nodes
            if e["kind"]=="expansion":
                assert math.isclose(nodes[e["from"]]["h"],nodes[e["to"]]["h"],abs_tol=.02)
        for ex in r["exchangers"]:
            assert ex["profile"]["converged"] and ex["profile"]["min"]>=3-1e-5
        assert r["status"]=="thermodynamic-screened"
    result=concepts["result"]
    assert result["best"] and result["selected"] and not result["componentValidated"]
    assert all(result["best"]["score"]>=r["score"] for r in result["rows"] if r.get("score") is not None)
    assert all(r.get("ejector",{}).get("deviceValidated") is False for r in result["rows"] if r.get("ejector"))
    assert result["fallback"] and not result["fallback"].get("ejector")
    assert len(result["sensitivity"])==2
    assert result["efficiencies"]=={"etaIs":.75,"etaMotor":.95,"etaVol":.8}
    for scenario in result["sensitivity"]:
        assert {r["id"] for r in scenario["results"]}=={r["id"] for r in result["rows"] if r.get("score") is not None}
        for row in scenario["results"]:
            if row["score"] is None:
                assert row["status"]=="not-found" and row["pTotal"] is None
            else:
                assert row["score"]>0 and row["discharge"]<=140
    fixed=concepts["fixed"]
    assert all(r["id"]=="receiver-bypass" or r["status"] in ["missing-model","not-implemented"] for r in fixed["rows"])
    demand=page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {createConceptEngine}=await import('/co2-cycle-concepts.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const e=createConceptEngine(createModel(await load()));
      const x={mode:'energy',demandMode:'absolute',coldDemand:100,heatDemand:60,evapMode:'manual',highMode:'manual',evap:-10,high:95,sourceIn:12,sourceOut:7,sinkIn:15,sinkOut:45,power:1,aux:2};
      return {r:e.optimize(x,{mode:'fixed',fixedId:'direct'}),impossible:e.optimize({...x,heatDemand:10000},{mode:'fixed',fixedId:'direct'})};
    }""")
    d=demand["r"]["best"]
    assert d and demand["r"]["basis"]=="fixed-useful-demands"
    assert math.isclose(d["q0"],100,abs_tol=1e-8)
    assert d["usefulCold"]==100 and d["usefulHeat"]==60
    assert math.isclose(d["qc"],d["usefulHeat"]+d["rejectedHeat"],abs_tol=1e-8)
    assert math.isclose(d["total"],160/d["pTotal"],abs_tol=1e-8)
    assert demand["impossible"]["best"] is None
    staged=page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {createConceptEngine,concepts}=await import('/co2-cycle-concepts.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const m=createModel(await load()),e=createConceptEngine(m),spec=concepts.find(s=>s.staged);
      let found=null;
      outer: for(const te of [-18,-15,-10,-5])for(const high of [90,95,105,115,120])for(const mid of [43,45,48,50,52,55])for(const outlet of [13,18,23,28,33]) {
        const x={evapMode:'manual',highMode:'manual',evap:te,high,sourceKnown:false,sinkKnown:true,sinkIn:10,sinkOut:45,power:100,maxMid:80,pinchInternal:3};
        try{const r=e.evaluate(m.prepare(x),spec,{te,high,mid,outlet},128,true);if(r){found=r;break outer;}}catch{}
      }
      return found;
    }""")
    assert staged is not None,"No converged two-stage model point found"
    assert staged["mid"]<staged["high"]
    assert len(staged["stages"])==2 and all(s["flow"]==1 for s in staged["stages"])
    assert abs(staged["qcSpecific"]-staged["q0Specific"]-staged["wSpecific"])<.02
    assert math.isclose(staged["qc"],100,abs_tol=1e-8)
    assert staged["intercooling"]["kw"]>0
    assert staged["midProfile"]["converged"] and staged["highProfile"]["converged"]
    assert staged["midProfile"]["min"]>=3-1e-5 and staged["highProfile"]["min"]>=3-1e-5
    assert math.isclose(staged["midProfile"]["points"][-1]["fluid"],staged["highProfile"]["points"][0]["fluid"],abs_tol=1e-6)
    assert math.isclose(staged["intercooling"]["sinkBetween"],staged["midProfile"]["points"][-1]["fluid"],abs_tol=1e-6)
    nodes={s["id"]:s for s in staged["nodes"]}
    assert math.isclose(staged["qcSpecific"],nodes["low-out"]["h"]-nodes["mid-in"]["h"]+nodes["high-out"]["h"]-nodes["gc-out"]["h"],abs_tol=.02)
    ej=page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {ejectorPoint,reference}=await import('/co2-cycle-ejector.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const m=createModel(await load());
      return {r:ejectorPoint(m.props,reference),ref:reference,invalid:ejectorPoint(m.props,{...reference,pReceiver:reference.pSuction})};
    }""")
    assert ej["invalid"] is None
    r=ej["r"]
    assert r is not None and r["deviceValidated"] is False
    assert abs(r["energyResidual"])<1e-6 and abs(r["massResidual"])<1e-9
    assert r["entropy"]>=-.001 and 0<r["quality"]<1
    assert abs(r["recovered"]/r["available"]-.21)<1e-9
    # Published rounded measurements are comparison data, not fitted device maps.
    print("Ejector reference: calculated versus observed entrainment",r["entrainment"],ej["ref"]["observedEntrainment"])
    print("Ejector reference: calculated versus observed outlet enthalpy",r["hOut"],ej["ref"]["observedHOut"])
    loops=page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {createConceptEngine,concepts}=await import('/co2-cycle-concepts.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const m=createModel(await load()),e=createConceptEngine(m);
      const found={};
      for(const spec of concepts.filter(s=>s.ejector)){
        outer: for(const te of [-10,-5,0,5])for(const high of [90,96,105,115])for(const lift of [1,2,3,4,6,8,10])for(const outlet of [30,35,40,45])for(const alpha of spec.parallel?[.5,1]:[1]) {
          const mid=m.props('P','T',te+273.15,'Q',1)/1e5+lift;
          const x={evapMode:'manual',highMode:'manual',sourceKnown:false,sinkKnown:false,evap:te,high,outlet,power:100,maxMid:80,pinchInternal:3,etaEjector:.21};
          try{const r=e.evaluate(m.prepare(x),spec,{te,high,mid,outlet,alpha,evapSH:spec.parallel?10:5},128,true);if(r){found[spec.id]=r;break outer;}}catch{}
        }
      }
      return found;
    }""")
    assert "ejector-low" in loops and "ejector-parallel" in loops,list(loops)
    for key,r in loops.items():
        assert not r["ejector"]["deviceValidated"]
        assert abs(r["qcSpecific"]-r["q0Specific"]-r["wSpecific"])<.02
        assert all(abs(v)<.02 for v in r["balances"].values()),r["balances"]
        assert math.isclose(sum(s["flow"] for s in r["stages"]),1,abs_tol=1e-9)
        assert 0<r["ejector"]["beta"]<=1 and r["ejector"]["liftBar"]>0
        assert r["exchangers"][0]["profile"]["converged"]
        nodes={s["id"]:s for s in r["nodes"]}
        a,b,c=[nodes[k] for k in ["ejector-motive","ejector-suction","ejector-out"]]
        assert math.isclose(a["m"]+b["m"],c["m"],abs_tol=1e-9)
        assert math.isclose(a["m"]*a["h"]+b["m"]*b["h"],c["m"]*c["h"],abs_tol=.02)
        for e in r["edges"]:
            assert e["from"] in nodes and e["to"] in nodes
        print("Closed ejector concept",key,r["score"],r["high"],r["mid"])
    losses=page.evaluate("""async () => {
      const {createModel}=await import('/co2-cycle-engine.mjs');
      const {createConceptEngine,concepts}=await import('/co2-cycle-concepts.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const m=createModel(await load()),e=createConceptEngine(m);
      const x={mode:'cold',powerType:'q0',evapMode:'manual',highMode:'manual',sourceKnown:false,sinkKnown:false,evap:-10,high:95,outlet:35,power:100};
      const spec=concepts.find(c=>c.id==='direct'),v={te:-10,high:95,mid:0,outlet:35,alpha:0,evapSH:0,order:'flash-first'};
      const a=e.evaluate(m.prepare(x),spec,v,128,true);
      const b=e.evaluate(m.prepare({...x,suctionDrop:.2,dischargeDrop:.5,iwtSuctionDrop:.1}),spec,v,128,true);
      const c=e.optimize({...x,suctionDrop:.2,dischargeDrop:.5,iwtSuctionDrop:.1},{mode:'fixed',fixedId:'direct'});
      return {a,b,c:c.best};
    }""")
    a,b,c=[losses[k] for k in ["a","b","c"]]
    assert a and b and c
    assert b["pTotal"]>a["pTotal"] and b["score"]<a["score"]
    assert math.isclose(b["stages"][0]["pIn"],a["stages"][0]["pIn"]-20000,abs_tol=1e-4)
    assert math.isclose(b["stages"][0]["pOut"],9550000,abs_tol=1e-4)
    assert math.isclose(b["q0"],100,abs_tol=1e-8)
    assert abs(b["balances"]["energy"])<.02
    nodes={n["id"]:n for n in b["nodes"]}
    lines=[e for e in b["edges"] if e["kind"]=="pressure-loss"]
    assert len(lines)==2
    for line in lines:
        u,v=[nodes[line[k]] for k in ["from","to"]]
        assert u["p"]>v["p"] and math.isclose(u["h"],v["h"],abs_tol=.001) and v["s"]>=u["s"]-1e-5
    assert c["pressureLosses"]["suction"]==.2
    # Actual public template temperatures and standard settings, not just UI selection.
    # Reuse the production optimiser; fail if even one example has no verified point.
    templates=page.evaluate("""async () => {
      const {createModel,defaults,highPressureDefault}=await import('/co2-cycle-engine.mjs');
      const {createConceptEngine}=await import('/co2-cycle-concepts.mjs');
      const {default:load}=await import('/vendor/coolprop-8.1.0/coolprop.js');
      const engine=createConceptEngine(createModel(await load()));
      return [...document.querySelectorAll('#cycle-preset option[data-preset-mode]')].map(o=>{
        const [sourceIn,sourceOut,sinkIn,sinkOut]=o.dataset.temperatures.split(',').map(Number),mode=o.dataset.presetMode;
        const x={...defaults,mode,sourceIn,sourceOut,sinkIn,sinkOut,sourceFluid:sourceOut<0?'MEG':'Water',sinkFluid:'Water',powerType:mode==='cold'?'q0':'qc',power:100,maxHigh:highPressureDefault(mode,sinkOut),maxMid:80,pinchInternal:3,etaEjector:.21,suctionDrop:.2,dischargeDrop:.5,iwtSuctionDrop:.1,enableEjector:true,demandMode:'fractions'};
        const r=engine.optimize(x);
        return {name:o.textContent,maxHigh:x.maxHigh,best:r.selected?{score:r.selected.score,id:r.selected.id,discharge:r.selected.discharge,high:r.selected.high,low:r.selected.low?.min,pinch:r.selected.highProfile?.min}:null};
      });
    }""")
    assert len(templates)==10
    for item in templates:
        print("Public preset",item,flush=True)
        r=item["best"]
        assert r and r["score"]>0 and r["high"]<=item["maxHigh"] and r["discharge"]<=140,item
        assert r["low"] is not None and r["low"]>=3-1e-5,item
        assert r["pinch"] is not None and r["pinch"]>=3-1e-5,item
    browser.close()
