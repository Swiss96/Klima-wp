from playwright.sync_api import sync_playwright
from zipfile import ZipFile
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in (390,1440):
        page=browser.new_page(viewport={"width":width,"height":900},accept_downloads=True)
        errors=[]; external=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith("http://127.0.0.1:8765/") else (external.append(r.request.url),r.abort()))
        page.goto("http://127.0.0.1:8765/co2-inbetriebnahme-abnahme.html")
        page.locator("#cm-title").wait_for()
        page.locator('[data-path="project/name"]').fill("Testprojekt")
        page.locator('[data-path="options/gasDetection"]').check()
        page.locator('[data-step="1"]').click()
        assert "IB-03.06" in page.locator("#cm-editor").inner_text()
        page.locator("details.cm-item").first.locator("summary").click()
        page.locator('[data-path="results/IB-01.01/status"]').select_option("passed")
        assert "Nachweis für Erfüllung fehlt" in page.locator("#cm-issues").text_content()
        page.locator('[data-path="results/IB-01.01/evidence"]').fill("D-01")
        page.locator('[data-step="4"]').click()
        page.locator('[data-path="decision"]').select_option("accepted")
        assert "Widerspruch" in page.locator("#cm-issues").text_content()
        for action in ("docx-check","docx-accept"):
            with page.expect_download() as info: page.locator('[data-action="'+action+'"]').click()
            with ZipFile(info.value.path()) as z: assert z.testzip() is None
        with page.expect_download() as info: page.locator("#cm-save").click()
        page.locator("#cm-import").set_input_files(str(info.value.path()))
        page.wait_for_function("document.getElementById('cm-message').textContent.includes('Datei geladen.')")
        assert not errors,errors
        assert not external,external
        page.close()
    browser.close()
