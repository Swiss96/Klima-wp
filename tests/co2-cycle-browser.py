"""Actual UI smoke test; no external form submissions or deployment."""
from playwright.sync_api import sync_playwright
from time import monotonic

URL="http://127.0.0.1:8765/co2-kreisprozess-simulator.html"
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,device_scale_factor=2)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(URL,wait_until="domcontentloaded")
    page.wait_for_selector("#n-power")
    # Set a small deterministic manual case instead of waiting for every prior
    # slider event. This also exercises cancellation of obsolete requests.
    page.evaluate("""() => {
      const select=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change'))};
      const check=(id,v)=>{const e=document.getElementById(id);e.checked=v;e.dispatchEvent(new Event('change'))};
      select('evapMode','manual');select('highMode','manual');
      check('sourceKnown',false);check('sinkKnown',false);
      select('n-evap','-10');select('n-high','95');select('n-outlet','35');select('n-power','100');
      select('concept-mode','fixed');select('concept-fixed','direct');
    }""")
    page.wait_for_function("document.getElementById('concept-report').disabled===false && document.getElementById('concept-summary').innerText.includes('Direktexpansion')",timeout=180000)
    assert "100" in page.locator("#concept-summary").inner_text()
    assert "Freigabe" in page.locator("#concept-status").inner_text()
    assert page.locator("#concept-plot circle[role=button]").count()>=4
    page.locator("#concept-graphs summary").click()
    page.locator("#concept-plot circle[role=button]").first.focus()
    page.keyboard.press("Enter")
    assert "kJ/kg" in page.locator("#concept-state").inner_text()
    page.locator("#concept-economics summary").click()
    assert "CHF" in page.locator("#concept-economics-result").inner_text()
    page.evaluate("window.print=()=>{window.__printed=true}")
    page.locator("#concept-report").click()
    assert page.evaluate("window.__printed===true")
    assert "R744 Konzeptbericht" in page.locator("#concept-print").text_content()
    assert "Keine verbindliche" in page.locator("#concept-print").text_content()
    # No document-wide horizontal scroll; tables scroll inside their wrappers.
    widths=page.evaluate("({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth})")
    assert widths["content"]<=widths["viewport"]+2,widths
    page.evaluate("""() => {const e=document.getElementById('n-high');e.value='6';e.dispatchEvent(new Event('change'))}""")
    assert page.locator("#concept-report").is_disabled()
    assert page.locator("#concept-summary").text_content()==""
    assert not errors,errors
    # Actual default automatic concept selection at mobile viewport.
    page.close()
    page=browser.new_page(viewport={"width":820,"height":1180},has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    start=monotonic()
    page.goto(URL,wait_until="domcontentloaded")
    page.wait_for_function("document.getElementById('concept-report').disabled===false",timeout=180000)
    assert page.locator("#concept-summary h3").count()>0
    assert page.locator("#concept-comparison tbody tr").count()>=9
    assert page.locator("#concept-status").inner_text().startswith("Beste gefundene")
    assert page.locator("#concept-plot circle[role=button]").count()>=4
    print("Automatic default concept UI completed in",round(monotonic()-start,2),"seconds")
    assert not errors,errors
    browser.close()
