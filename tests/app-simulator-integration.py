"""Actual local planner → thermodynamic solver → tender. No live requests or deployment."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
from pathlib import Path
from zipfile import ZipFile
import json
base="http://127.0.0.1:8765"
out=Path("test-output/app-integration");out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":390,"height":844},accept_downloads=True,has_touch=True)
    errors=[];posts=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda r:posts.append(r.url) if r.method=="POST" else None)
    def route(r):
        u=urlsplit(r.request.url)
        if u.netloc!="127.0.0.1:8765": return r.abort()
        if r.request.method!="GET" and r.request.method!="HEAD": return r.abort()
        if r.request.is_navigation_request() and u.path!="/" and "." not in u.path.split("/")[-1]:
            return r.fulfill(response=r.fetch(url=base+u.path+".html"))
        return r.continue_()
    page.route("**/*",route)
    page.goto(base+"/")
    page.locator('button.audience-business').click()
    page.locator(".app-heat summary").click()
    page.get_by_role("link",name="Wärmepumpe auslegen").click()
    page.locator('[data-field="heatKw"]').fill("350")
    page.locator('[data-action="skip"]').click()
    assert page.url.endswith("mode=heat&power=350"),page.url
    page.locator("#n-power").wait_for()
    assert float(page.locator("#n-power").input_value())==350
    assert page.locator("[data-mode=heat][aria-pressed=true]").count()==1
    page.wait_for_function("document.getElementById('cycle-tender-open')?.disabled===false",timeout=180000)
    assert page.locator("#cycle-print-report").is_enabled()
    page.screenshot(path=str(out/"01-simulator.png"),full_page=True)
    page.evaluate("window.print=()=>{window.printed=true}")
    page.locator("#cycle-print-report").click()
    assert page.evaluate("window.printed")
    assert "R744 Konzeptbericht" in page.locator("#concept-print").text_content()
    with page.expect_download() as d:
        page.locator(".cycle-tender details summary").click()
        page.locator("#cycle-tender-save").click()
    draft=json.loads(d.value.path().read_text())
    assert len(draft["points"])==1
    assert draft["points"][0]["loadPct"]==100
    assert draft["points"][0]["simulation"]["input"]["power"]==350
    page.locator("#cycle-tender-open").click()
    page.locator("#td-step-title").wait_for()
    assert "Teillast und Redundanz" in page.locator("#td-step-title").inner_text()
    page.locator('[data-action="toggle-partload"][data-extra="50"]').click()
    page.locator("#td-redundancy").select_option("none")
    page.screenshot(path=str(out/"02-tender-technical.png"),full_page=True)
    page.locator("#td-prev").click()
    page.locator('[data-path="name"]').fill("App-Integrationstest")
    page.locator("#td-next").click()
    page.locator("#td-next").click()
    page.locator("#td-next").click()
    assert "Teillastanforderungen" in page.locator("#td-editor").inner_text()
    for action in ("docx","xlsx"):
        with page.expect_download() as d: page.locator('[data-action="'+action+'"]').click()
        with ZipFile(d.value.path()) as z: assert z.testzip() is None
    page.screenshot(path=str(out/"03-tender-preview.png"),full_page=True)
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
    assert not posts,posts
    assert not errors,errors
    page.close();browser.close()
