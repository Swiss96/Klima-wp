from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
base="http://127.0.0.1:8765"
out=Path("test-output/orientation");out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in (390,1440):
        page=browser.new_page(viewport={"width":width,"height":900})
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        def route(r):
            u=urlsplit(r.request.url)
            if u.netloc!="127.0.0.1:8765": return r.abort()
            if r.request.is_navigation_request() and u.path!="/" and "." not in u.path.split("/")[-1]:
                return r.fulfill(response=r.fetch(url=base+u.path+".html"))
            return r.continue_()
        page.route("**/*",route)
        def width_ok():
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),(width,page.url)
        page.goto(base+"/fachplanung")
        assert page.locator(".fp-tools>a").count()==5
        assert page.locator(".fp-phases article").count()==6
        assert page.locator(".fp-phase-more[open]").count()==0
        page.locator("#phase-3 summary").click()
        assert page.locator("#phase-3 .fp-phase-more").evaluate("e=>e.open")
        page.locator("#phase-3 summary").click()
        width_ok()
        page.screenshot(path=str(out/f"portal-{width}.png"),full_page=True)
        page.locator('.fp-tools a[href="/co2-ausschreibungsplaner"]').click()
        page.locator("#td-step-title").wait_for()
        width_ok()
        if width==390:
            page.locator(".menu-toggle").click()
            assert page.locator("#navigation").is_visible()
            page.keyboard.press("Escape")
            assert not page.locator("#navigation").is_visible()
        page.locator('.fp-context a[href="/fachplanung#phase-4"]').click()
        assert page.url.endswith("#phase-4")
        page.locator("#phase-4 .fp-phase-primary").wait_for()
        page.goto(base+"/wissen")
        assert page.locator(".knowledge-grid article").count()==8
        width_ok()
        page.screenshot(path=str(out/f"wissen-{width}.png"),full_page=True)
        page.locator('a.knowledge-read[href="/wissen/co2-ruecklauftemperatur"]').click()
        assert page.locator(".fp-related").is_visible()
        page.locator('.fp-related a[href="/planungsrechner#volumenstrom"]').click()
        page.locator("#volumenstrom form").wait_for()
        width_ok()
        page.locator("#volumenstrom button").click()
        assert "m³/h" in page.locator("#volumenstrom .kw-calc-result").inner_text()
        page.goto(base+"/co2-planungsrechner")
        page.locator("#cp-fields").wait_for()
        width_ok()
        assert page.locator(".fp-context a").count()==2
        page.goto(base+"/co2-inbetriebnahme-abnahme")
        page.locator("#cm-title").wait_for()
        width_ok()
        assert not errors,errors
        page.close()
    browser.close()
