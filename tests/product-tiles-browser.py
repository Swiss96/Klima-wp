from playwright.sync_api import sync_playwright
from pathlib import Path
base="http://127.0.0.1:8765"
out=Path("test-output/product-tiles");out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in (320,390,768,1024,1440):
        page=browser.new_page(viewport={"width":width,"height":900},reduced_motion="reduce")
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base+"/") else r.abort())
        page.goto(base+"/")
        page.locator('button.audience-business').click()
        page.wait_for_function("Array.from(document.querySelectorAll('.app-photo img')).every(i=>i.complete&&i.naturalWidth>0)")
        assert page.locator(".app-tile").count()==3
        assert page.locator(".app-tile-category").count()==3
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),width
        for card in page.locator(".app-tile").all():
            assert card.locator(".app-photo").evaluate("e=>e.getBoundingClientRect().width")>=75
            assert card.locator(".app-tile-copy").evaluate("e=>e.scrollWidth<=e.clientWidth+1"),width
            assert card.locator(".app-chevron").evaluate("e=>e.getBoundingClientRect().width")>=25
            assert card.locator(".app-tile-copy").evaluate("e=>e.getBoundingClientRect().right<=e.nextElementSibling.getBoundingClientRect().left+1"),width
        rects=page.locator(".app-tile").evaluate_all("els=>els.map(e=>({x:e.offsetLeft,y:e.offsetTop}))")
        if width>900: assert len({r["y"] for r in rects})==1,rects
        else: assert rects[0]["y"]<rects[1]["y"]<rects[2]["y"],rects
        page.screenshot(path=str(out/f"home-{width}.png"),full_page=True)
        for kind,mode,system in (("heat","heat","HEAT"),("cold","cold","COOL"),("energy","energy","ENERGY")):
            tile=page.locator(".app-"+kind)
            tile.locator("summary").focus()
            page.keyboard.press("Enter")
            assert tile.locator("details").evaluate("e=>e.open")
            assert tile.locator('a[href="/co2-planungsrechner?mode='+mode+'&start=1"]').is_visible()
            assert tile.locator('a[href="/co2/anfrage?system='+system+'&flow=app"]').is_visible()
            assert page.locator(".app-tile details[open]").count()==1
        assert page.locator(".app-home-overview").count()==1
        page.close()
    browser.close()
