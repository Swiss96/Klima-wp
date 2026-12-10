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
    browser.close()
