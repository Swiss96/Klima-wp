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
    browser.close()
