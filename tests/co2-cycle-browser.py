"""Actual UI smoke test; no external form submissions or deployment."""
from playwright.sync_api import sync_playwright
from time import monotonic
from os import environ

URL="http://127.0.0.1:8765/co2-kreisprozess-simulator.html"
with sync_playwright() as p:
    engine=environ.get("CO2_TEST_BROWSER","chromium")
    assert engine in ("chromium","webkit"),engine
    print("Browser engine:",engine)
    browser=getattr(p,engine).launch()
    page=browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,device_scale_factor=2)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(URL,wait_until="domcontentloaded")
    page.wait_for_selector("#n-power")
    # Native select options are present and each example updates the visible controls.
    assert page.locator("#cycle-preset option").count()==11
    expected=[("heat",10,5,10,65),("heat",15,10,15,90),("heat",20,15,20,90),("heat",10,5,30,35),("heat",10,5,45,65),("cold",12,7,25,35),("cold",-5,-10,25,35),("energy",12,7,10,65),("energy",20,15,20,90),("heat",30,25,10,80)]
    page.evaluate("""() => {const e=document.getElementById("concept-max-mid");e.value="1";e.dispatchEvent(new Event("change"));const p=document.getElementById("n-maxHigh");p.value="40";p.dispatchEvent(new Event("change"))}""")
    for i,(mode,si,so,hi,ho) in enumerate(expected):
        page.locator("#cycle-preset").select_option(str(i))
        assert page.locator("#cycle-preset").input_value()==str(i)
        assert page.locator(f"[data-mode='{mode}'][aria-pressed=true]").count()==1
        for key,value in [("sourceIn",si),("sourceOut",so),("sinkIn",hi),("sinkOut",ho)]:
            assert float(page.locator("#n-"+key).input_value())==value
        assert page.locator("#sourceFluid").input_value()==("MEG" if so<0 else "Water")
        assert page.locator("#concept-max-mid").input_value()=="80"
        assert float(page.locator("#n-maxHigh").input_value())==(130 if mode!="cold" and ho>=80 else 120)
        assert float(page.locator("#n-power").input_value())==100
    page.locator("#cycle-preset").select_option("0")
    page.locator("#n-sinkOut").fill("70")
    page.locator("#n-sinkOut").press("Tab")
    assert page.locator("#cycle-preset").input_value()==""
    page.evaluate("""() => {const e=document.getElementById("n-sinkOut");e.value="105";e.dispatchEvent(new Event("change"))}""")
    assert float(page.locator("#n-maxHigh").input_value())==130
    page.evaluate("""() => {const e=document.getElementById("n-maxHigh");e.value="115";e.dispatchEvent(new Event("change"))}""")
    assert float(page.locator("#n-maxHigh").input_value())==115
    page.locator("#cycle-preset").select_option("0")
    assert "Die Berechnung bleibt lokal." not in page.locator(".concept-project").inner_text()
    assert "Kopie des Berichts" in page.locator(".cycle-report-consent").inner_text()
    # Check linked temperature controls, including hard limits, via both UI input paths.
    page.evaluate("""() => {
      const change=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change'))};
      const slide=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input'))};
      change('n-sourceOut','12');
      if (+document.getElementById('n-sourceIn').value!==15) throw Error('Source coupling');
      slide('r-sinkOut','8');
      if (+document.getElementById('n-sinkIn').value!==5) throw Error('Sink coupling');
      change('n-spread','15');
      slide('r-sinkOut','8');
      if (+document.getElementById('n-sinkOut').value!==20 || +document.getElementById('n-sinkIn').value!==5) throw Error('Coupling at hard bound');
      change('n-spread','3');
      change('n-sourceIn','10');change('n-sourceOut','5');
      change('n-sinkIn','15');change('n-sinkOut','65');
      for(const mode of ['cold','energy','heat']){
        const b=document.querySelector('[data-mode="'+mode+'"]');b.click();
        if(b.getAttribute('aria-pressed')!=='true')throw Error('Mode selection '+mode);
      }
      change('n-power','1500');
      if (+document.getElementById('n-power').value!==1500) throw Error('Numeric power above slider range');
      change('n-power','100');
    }""")
    # Set a small deterministic manual case instead of waiting for every prior
    # slider event. This also exercises cancellation of obsolete requests.
    page.evaluate("""() => {
      const select=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change'))};
      const check=(id,v)=>{const e=document.getElementById(id);e.checked=v;e.dispatchEvent(new Event('change'))};
      select('evapMode','manual');select('highMode','manual');
      check('sourceKnown',false);check('sinkKnown',false);
      select('n-evap','-10');select('n-high','95');select('n-outlet','35');select('n-power','100');select('n-aux','5');
      select('concept-mode','fixed');select('concept-fixed','direct');
    }""")
    page.wait_for_function("document.getElementById('concept-report').disabled===false && document.getElementById('concept-summary').innerText.includes('Direktexpansion')",timeout=180000)
    assert "100" in page.locator("#concept-summary").inner_text()
    assert page.locator("#concept-summary .concept-key-metrics > div").count()==6
    assert page.locator("#concept-technical-details").evaluate("(e)=>!e.open")
    assert page.locator("#concept-plot").is_visible()
    page.wait_for_selector("#concept-plot .concept-curve-label[data-kind=temp]",timeout=60000,state="attached")
    assert page.locator("#concept-plot .concept-curve-label[data-kind=entropy]").count()>0
    assert page.locator("#concept-plot .concept-point-label").count()>=4
    assert page.locator("#concept-symbols [data-symbol=compressor]").count()>=1
    assert page.locator("#concept-symbols [data-symbol=valve]").count()>=1
    flow=page.locator("#concept-energy-flow svg").evaluate("(e)=>Object.fromEntries(Object.entries(e.dataset).map(([k,v])=>[k,Number(v)]))")
    assert abs(flow["q0"]+flow["pel"]-flow["qc"]-flow["loss"])<1e-5,flow
    assert flow["loss"]>=5,flow
    assert page.locator("#concept-plot").evaluate("(e)=>!!(e.compareDocumentPosition(document.getElementById('concept-technical')) & Node.DOCUMENT_POSITION_FOLLOWING)")
    assert "Bestes gefundenes Anlagenkonzept" in page.locator("#concept-status").inner_text()
    assert "Testversion" not in page.locator("main").inner_text()
    assert page.locator("meta[name=robots]").get_attribute("content").startswith("index,follow")
    assert page.locator("#direct-reference, #bitzerProfile, #map-file").count()==0
    assert page.locator("#concept-plot circle[role=button]").count()>=4
    assert page.locator("#concept-graphs").evaluate("(e)=>e.open")
    page.locator("#concept-plot circle[role=button]").first.focus()
    page.keyboard.press("Enter")
    assert "kJ/kg" in page.locator("#concept-state").inner_text()
    page.locator("#concept-economics summary").click()
    assert "CHF" in page.locator("#concept-economics-result").inner_text()
    page.locator("#project-name").fill("Hotel Test · Referenzprojekt")
    page.locator("#project-ref").fill("KWP-TEST-001")
    page.locator("#project-location").fill("Chur")
    page.locator("#project-client").fill("Planungsbüro Test")
    page.locator("#project-notes").fill("Wärmebereitstellung für Brauchwarmwasser")
    assert page.locator("#concept-report").is_enabled()
    calls=[]
    def report_route(route):
        calls.append(route.request.post_data_json)
        route.fulfill(status=200,content_type="application/json",body='{"success":true}')
    page.route("**/api/cycle/report",report_route)
    assert page.locator("#cycle-print-report").is_enabled()
    page.evaluate("window.__printed=false;window.print=()=>{window.__printed=true}")
    page.locator("#cycle-print-report").click()
    assert page.evaluate("window.__printed")
    page.locator(".concept-report-actions > summary").click()
    page.locator("#cycle-report-email").fill("test@example.org")
    page.locator("#cycle-report-consent").check()
    page.locator("#concept-inquiry").click()
    page.wait_for_function("document.getElementById(\'cycle-report-status\').textContent.includes(\'Maildienst angenommen\')",timeout=20000)
    assert len(calls)==1 and calls[0]["action"]=="inquiry" and calls[0]["privacyAcknowledged"] is True
    assert calls[0]["project"]=="Hotel Test · Referenzprojekt" and any(b["kind"]=="image" for b in calls[0]["blocks"])
    assert "R744 Konzeptbericht" in page.locator("#concept-print").text_content()
    assert "keine verbindliche" in page.locator("#concept-print").text_content()
    assert "KWP-TEST-001" in page.locator("#concept-print").text_content()
    assert "Hotel Test · Referenzprojekt" in page.locator("#concept-print").text_content()
    assert "Planungsbüro Test" in page.locator("#concept-print").text_content()
    assert page.locator("#concept-print img").evaluate("(e)=>e.getAttribute(\'src\').includes(\'klima-wp-logo-header\')")
    assert "BITZER" not in page.locator("#concept-print").text_content()
    assert page.locator("#concept-inquiry").is_enabled()
    page.unroute("**/api/cycle/report",report_route)
    def export_route(route):
        calls.append(route.request.post_data_json)
        route.fulfill(status=200,content_type="application/pdf",body="%PDF-1.4 test response")
    page.route("**/api/cycle/report",export_route)
    page.locator("#concept-report").click()
    page.wait_for_function("document.getElementById(\'cycle-report-status\').textContent.includes(\'Bericht erstellt\')",timeout=20000)
    assert len(calls)==2 and calls[1]["action"]=="export"
    assert page.locator("#cycle-report-download").is_visible()
    # No document-wide horizontal scroll; tables scroll inside their wrappers.
    widths=page.evaluate("({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth})")
    assert widths["content"]<=widths["viewport"]+2,widths
    page.evaluate("""() => {const e=document.getElementById('n-high');e.value='6';e.dispatchEvent(new Event('change'))}""")
    assert page.locator("#concept-report").is_disabled()
    assert page.locator("#concept-summary").text_content()==""
    # Invalid and empty concept inputs are identified individually, not silently clamped.
    page.evaluate("""() => {const e=document.getElementById('concept-max-mid');e.value='81';e.dispatchEvent(new Event('change'))}""")
    page.wait_for_selector("#concept-max-mid[aria-invalid=true]",timeout=10000,state="visible")
    assert "80" in page.locator("#concept-guidance").inner_text()
    assert page.locator("#concept-limits").evaluate("(e)=>e.open")
    assert page.locator("#concept-report").is_disabled()
    page.locator("#concept-guidance button").filter(has_text="Standardwert").first.click()
    assert page.locator("#concept-max-mid").input_value()=="80"
    page.evaluate("""() => {const e=document.getElementById('concept-pinch');e.value='';e.dispatchEvent(new Event('change'))}""")
    page.wait_for_selector("#concept-pinch[aria-invalid=true]",timeout=10000,state="visible")
    assert "IWT-Pinch" in page.locator("#concept-guidance").inner_text()
    assert not errors,errors
    # Actual default automatic concept selection at mobile viewport.
    page.close()
    page=browser.new_page(viewport={"width":820,"height":1180},has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.add_init_script("""(() => {
      window.__conceptProgress=[];
      document.addEventListener("co2-concept-progress",e=>{
        window.__conceptProgress.push({...e.detail,ms:performance.now(),
          reportDisabled:document.getElementById("concept-report").disabled,
          points:document.querySelectorAll("#concept-plot circle[role=button]").length});
      });
    })()""")
    start=monotonic()
    page.goto(URL,wait_until="domcontentloaded")
    assert page.evaluate("Array.isArray(window.__conceptProgress)"), "Progress instrumentation was not initialized"
    page.wait_for_function("document.getElementById('concept-report').disabled===false",timeout=180000)
    assert page.locator("#concept-summary h3").count()>0
    assert page.locator("#concept-comparison tbody tr").count()>=9
    assert page.locator("#concept-status").inner_text().startswith("Bestes gefundene")
    assert page.locator("#concept-plot circle[role=button]").count()>=4
    assert page.locator("#concept-plot").is_visible()
    progress=page.evaluate("window.__conceptProgress")
    assert progress, "No concept progress events reached the UI"
    assert [p["completed"] for p in progress]==list(range(1,progress[-1]["total"]+1)),progress
    preview=next((p for p in progress if p["hasPreview"]),None)
    assert preview and preview["reportDisabled"] and preview["points"]>=4,progress
    assert preview["ms"]<page.evaluate("performance.now()"),progress
    print("First verified provisional cycle in",round(preview["ms"]/1000,2),"seconds")
    print("Automatic default concept UI completed in",round(monotonic()-start,2),"seconds")
    assert not errors,errors
    browser.close()
