from playwright.sync_api import sync_playwright
from pathlib import Path
from zipfile import ZipFile
import json
base="http://127.0.0.1:8765"
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in (390,1440):
        page=browser.new_page(viewport={"width":width,"height":900},accept_downloads=True)
        errors=[];network=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base+"/") else (network.append(r.request.url),r.abort()))
        page.goto(base+"/co2-ausschreibungsplaner.html")
        # Run the actual collector module with the same DOM controls and deterministic thermodynamic results.
        page.evaluate("""async () => {
          document.body.innerHTML='<input id="project-name" value="Bridge Test"><input id="project-ref" value="P-01"><input id="project-location" value="Chur"><input id="project-client" value="Planer"><input id="project-notes"><input id="cycle-tender-name"><button id="cycle-tender-add"></button><button id="cycle-tender-open"></button><button id="cycle-tender-save"></button><div id="cycle-tender-count"></div><div id="cycle-tender-list"></div><p id="cycle-tender-status"></p>';
          const {mountTenderPoints}=await import('/co2-cycle-tender-ui.mjs');
          const {defaults}=await import('/co2-cycle-engine.mjs');
          const {scaleConcept}=await import('/co2-cycle-concepts.mjs');
          window.setPoint=(power)=>{const input={...defaults,power,aux:5};window.current={input,result:{id:'direct',name:'Direktexpansion',...scaleConcept(input,250000,350000,100000),wSpecific:100000,high:110,te:2,discharge:105}}};
          window.setPoint(350);window.collector=mountTenderPoints(()=>window.current);
        }""")
        with page.expect_download() as info: page.locator("#cycle-tender-save").click()
        draft=json.loads(info.value.path().read_text())
        assert len(draft["points"])==1 and draft["points"][0]["name"]=="Nennbetriebspunkt" and draft["points"][0]["loadPct"]==100
        # Route extensionless static URL in local test server without changing production routing.
        page.route(base+"/co2-ausschreibungsplaner?import=simulation",lambda r:r.fulfill(response=r.fetch(url=base+"/co2-ausschreibungsplaner.html")))
        page.locator("#cycle-tender-open").click()
        page.locator("#td-step-title").wait_for()
        assert page.locator("#td-steps button").count()==4
        assert "Teillast und Redundanz" in page.locator("#td-step-title").inner_text()
        assert "Nennbetriebspunkt" in page.locator("#td-editor").inner_text()
        page.locator('[data-action="toggle-partload"][data-extra="50"]').click()
        page.locator('[data-action="toggle-partload"][data-extra="25"]').click()
        assert "175" in page.locator("#td-editor").inner_text()
        page.locator("#td-redundancy").select_option("required")
        page.locator('[data-path="failureScenario"]').fill("Ausfall einer Verdichtereinheit")
        page.locator('[data-path="residualRequirements.0.kw"]').fill("175")
        page.locator("#td-prev").click()
        assert page.locator('[data-path="name"]').input_value()=="Bridge Test"
        page.locator("#td-next").click()
        page.locator("#td-next").click()
        assert "Lieferumfang" in page.locator("#td-step-title").inner_text()
        page.locator('[data-path="options.glt"]').check()
        page.locator("#td-next").click()
        assert "Ausschreibungsvorschau" in page.locator("#td-step-title").inner_text()
        assert "Simulationsreferenz" in page.locator("#td-editor").inner_text()
        assert "Teillastanforderungen" in page.locator("#td-editor").inner_text()
        assert "04.PL001" in page.locator("#td-editor").inner_text()
        assert "04.RD001" in page.locator("#td-editor").inner_text()
        for action in ("docx","xlsx"):
            with page.expect_download() as d: page.locator('[data-action="'+action+'"]').click()
            with ZipFile(d.value.path()) as z:
                assert z.testzip() is None
                if action=="docx":
                    doc=z.read("word/document.xml").decode(); assert "Simulationsreferenzen" in doc and "Teillastanforderungen" in doc
                else:
                    book=z.read("xl/workbook.xml").decode(); assert "Simulationsreferenz" in book and "Teillast" in book
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),width
        assert not errors,errors
        assert not network,network
        page.close()
    browser.close()
