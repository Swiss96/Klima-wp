from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
base="http://127.0.0.1:8765"
out=Path("test-output/app-preview");out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in (390,1440):
        page=browser.new_page(viewport={"width":width,"height":900},accept_downloads=True)
        errors=[];posts=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.on("request",lambda r:posts.append(r.url) if r.method=="POST" else None)
        def route(r):
            u=urlsplit(r.request.url)
            if u.netloc!="127.0.0.1:8765": return r.abort()
            if r.request.is_navigation_request() and u.path!="/" and "." not in u.path.split("/")[-1]:
                if u.path=="/fachplanung": return r.fulfill(status=301,headers={"location":base+"/co2-planungsrechner"})
                if u.path=="/co2-kreisprozess-simulator":
                    # Actual simulator browser regression is a separate workflow; here verify navigation and handoff.
                    return r.fulfill(status=200,content_type="text/html",body="<h1>Simulator handoff target</h1>")
                return r.fulfill(response=r.fetch(url=base+u.path+".html"))
            return r.continue_()
        page.route("**/*",route)
        def width_ok():
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),(width,page.url)
        for slug,mode in (("co2-waermepumpen","heat"),("co2-kaelteanlagen","cold"),("co2-energiezentralen","energy")):
            page.goto(base+"/"+slug)
            page.locator('main a[href="/co2-planungsrechner?mode='+mode+'&start=1"]').first.click()
            page.locator("#app-question").wait_for()
            assert "Schritt 1" in page.locator(".app-progress-meta").inner_text()
            assert page.evaluate("JSON.parse(sessionStorage.getItem('kwp-app-planning-v1')).mode")==mode
        page.goto(base+"/")
        page.locator('button.audience-business').click()
        assert page.locator(".app-tile").count()==3
        assert page.locator(".app-photo img").count()==3
        page.wait_for_function("Array.from(document.querySelectorAll('.app-photo img')).every(i=>i.complete&&i.naturalWidth>0)")
        assert page.locator("main .section").count()==0
        height=page.locator(".app-launch").evaluate("e=>e.getBoundingClientRect().height")
        assert height < (650 if width==390 else 800),(width,height)
        positions=page.locator(".app-tile").evaluate_all("els=>els.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y}))")
        if width==1440:
            assert len({round(p["y"]) for p in positions})==1,positions
            assert positions[0]["x"]<positions[1]["x"]<positions[2]["x"],positions
        else:
            assert positions[0]["y"]<positions[1]["y"]<positions[2]["y"],positions
        assert page.locator(".app-overview-steps li").count()==3
        assert page.locator(".app-home-background article").count()==2
        assert page.locator(".app-home-contact").count()==1
        assert page.locator("main").evaluate("e=>e.getBoundingClientRect().height") > page.locator(".app-launch").evaluate("e=>e.getBoundingClientRect().height")
        assert page.locator("main .app-home-links a").count()==5
        width_ok()
        page.screenshot(path=str(out/f"01-start-{width}.png"),full_page=True)
        page.locator(".app-heat summary").click()
        assert page.get_by_role("link",name="Wärmepumpe anfragen").is_visible()
        page.screenshot(path=str(out/f"02-choice-{width}.png"),full_page=True)
        page.get_by_role("link",name="Wärmepumpe anfragen").click()
        page.wait_for_selector("body.app-inquiry")
        assert page.locator("#kw-system").input_value()=="HEAT"
        assert not page.locator("#kw-technische-angaben").is_visible()
        assert page.locator('[name="bemerkungen"]').evaluate("e=>e.required")
        width_ok()
        page.screenshot(path=str(out/f"03-inquiry-{width}.png"),full_page=True)
        page.goto(base+"/co2-planungsrechner?mode=heat&start=1")
        page.locator("#app-question").wait_for()
        next=page.locator('[data-action="next"]')
        def choose(key,val):page.locator(f'[data-choice="{key}"][data-value="{val}"]').click()
        next.click()
        assert "Bitte Angaben" in page.locator("#app-error").inner_text()
        page.locator('[data-field="heatKw"]').fill("350")
        next.click()
        choose("chargeChoice","actual")
        page.locator('[data-field="manufacturerChargeKg"]').fill("100")
        next.click()
        choose("location","MACHINERY_ROOM");next.click()
        choose("access","SPECIALISTS");next.click()
        choose("level","BELOW");next.click()
        choose("lowest","YES");next.click()
        choose("lowPoints","NO");next.click()
        page.locator('[data-field="roomAreaM2"]').fill("40")
        page.locator('[data-field="roomHeightM"]').fill("3")
        assert "88" in page.locator("#app-room-result").inner_text()
        width_ok()
        page.screenshot(path=str(out/f"04-room-{width}.png"),full_page=True)
        next.click()
        assert page.locator(".app-red").count()==4
        page.locator('[data-measure="VENTILATION"]').check()
        assert page.locator(".app-green").count()==1
        assert page.locator(".app-red").count()==3
        width_ok()
        page.screenshot(path=str(out/f"05-measures-{width}.png"),full_page=True)
        next.click()
        assert page.locator(".app-check").count()>=10
        assert "Raumabtrennung und Türen" in page.locator(".app-checklist").inner_text()
        page.locator('[data-check="door"]').select_option("planned")
        page.reload()
        assert page.locator('[data-check="door"]').input_value()=="planned"
        page.screenshot(path=str(out/f"06-checklist-{width}.png"),full_page=True)
        page.evaluate("window.print=()=>{window.printed=true}")
        page.locator('[data-action="print"]').click()
        assert page.evaluate("window.printed")
        assert "88" in page.locator("#app-print").inner_text()
        page.evaluate("window.dispatchEvent(new Event('afterprint'))")
        next.click()
        assert "mode=heat&power=350" in page.url
        assert page.evaluate("JSON.parse(sessionStorage.getItem('kwp-app-planning-v1')).status")=="draft-complete"
        page.goto(base+"/co2-planungsrechner?mode=cold&start=1")
        assert page.locator('[data-field="heatKw"]').input_value()==""
        page.locator('[data-action="skip"]').click()
        assert page.url.endswith("?mode=cold")
        assert page.evaluate("JSON.parse(sessionStorage.getItem('kwp-app-planning-v1')).status")=="skipped"
        assert not posts,posts
        assert not errors,errors
        page.close()
    browser.close()
