from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in (390,1440):
        page=browser.new_page(viewport={"width":width,"height":900},accept_downloads=True)
        errors=[]; external=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith("http://127.0.0.1:8765/") else (external.append(r.request.url),r.abort()))
        page.goto("http://127.0.0.1:8765/co2-ausschreibungsplaner.html")
        page.locator("#td-step-title").wait_for()
        page.locator("#example").click()
        assert "BEISPIEL" in page.locator('[data-path="name"]').input_value()
        page.locator('[data-step="1"]').click()
        assert page.locator('[data-path^="circuits."][data-path$=".name"]').count()==3
        page.locator('[data-step="2"]').click()
        assert page.locator('[data-path$=".kw"]').count()==3
        page.locator('[data-path="points.0.electricKw"]').fill("10")
        assert "Geschlossene Energiebilanz nicht erfüllt" in page.locator("#td-issues").text_content()
        page.locator('[data-path="points.0.electricKw"]').fill("65")
        assert "Geschlossene Energiebilanz nicht erfüllt" not in page.locator("#td-issues").text_content()
        page.locator('[data-step="4"]').click()
        page.locator('[data-action="add-guarantee"]').click()
        page.locator('[data-path="guarantees.0.target"]').fill("300")
        page.locator('[data-path="guarantees.0.boundary"]').fill("Nutzwärme")
        page.locator('[data-path="guarantees.0.method"]').fill("Messplan")
        page.locator('[data-path="guarantees.0.uncertaintyRule"]').fill("Vereinbarte Regel")
        page.locator('[data-step="5"]').click()
        page.locator("#td-editor details").first.locator("summary").click()
        page.locator('[data-path="interfaceOverrides.IF-01.owner"]').select_option("Anlagenlieferant")
        page.locator("#td-preview").click()
        assert "300 kW" in page.locator("#td-editor").inner_text()
        assert "ENTWURF" in page.locator("#td-editor").inner_text()
        assert "Anlagenlieferant" in page.locator("#td-editor").inner_text()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(width,page.evaluate("Array.from(document.querySelectorAll(\'body *\')).filter(e=>e.getBoundingClientRect().right>innerWidth+2&&!e.closest(\'.td-table-wrap\')).slice(0,20).map(e=>[e.tagName,e.className,e.getBoundingClientRect().right])"))
        for action,ext in (("docx","docx"),("xlsx","xlsx")):
            with page.expect_download() as office_info: page.locator('[data-action="'+action+'"]').click()
            office_file=office_info.value.path()
            assert office_info.value.suggested_filename.endswith("."+ext)
            from zipfile import ZipFile
            with ZipFile(office_file) as z:
                assert z.testzip() is None
                assert ("word/document.xml" if ext=="docx" else "xl/workbook.xml") in z.namelist()
        with page.expect_download() as info: page.locator("#save-project").click()
        downloaded=info.value.path()
        page.locator("#import-project").set_input_files(str(downloaded))
        page.wait_for_function("document.getElementById('td-message').textContent.includes('Projektdatei geladen.')")
        for sample,points in (("heat",2),("cold",2),("energy",4)):
            page.on("dialog",lambda d:d.accept()) if sample=="heat" else None
            page.locator("#example-type").select_option(sample)
            page.locator("#example").click()
            assert "MUSTER" in page.locator('[data-path="name"]').input_value()
            page.locator('[data-step="2"]').click()
            assert page.locator('[data-path^="points."][data-path$=".name"]').count()==points
            page.locator("#td-preview").click()
            assert "ENTWURF" in page.locator("#td-editor").inner_text()
        page.locator("#td-editor details").first.locator("summary").click()
        page.locator("#ct-ref").fill("MUSTER-V")
        page.locator("#ct-by").fill("Testperson")
        page.locator("#ct-date").fill("2026-12-15")
        page.locator("#ct-confirm").check()
        with page.expect_download() as ct: page.locator('[data-action="contract"]').click()
        contract_path=ct.value.path()
        page.goto("http://127.0.0.1:8765/co2-inbetriebnahme-abnahme.html")
        page.locator("#cm-title").wait_for()
        page.locator("#cm-contract").set_input_files(str(contract_path))
        page.wait_for_function("document.getElementById('cm-message').textContent.includes('Datei geladen.')")
        assert "MUSTER" in page.locator('[data-path="project/name"]').input_value()
        page.locator('[data-step="2"]').click()
        assert page.locator("details.cm-item").count()==7
        assert not errors,errors
        assert not external,external
        page.close()
    browser.close()
