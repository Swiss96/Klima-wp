from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree
from docx import Document
from openpyxl import load_workbook
base=Path("test-output/tender")
for path in [base/"sample.docx",base/"sample.xlsx"]:
    with ZipFile(path) as z:
        assert z.testzip() is None
        for name in z.namelist():
            if name.endswith((".xml",".rels")):
                ElementTree.fromstring(z.read(name))
d=Document(base/"sample.docx")
assert any("Test & <Projekt> – CO₂" in p.text for p in d.paragraphs)
assert any(p.style.name=="Heading 2" for p in d.paragraphs)
assert len(d.tables)>=6
w=load_workbook(base/"sample.xlsx",data_only=False)
assert len(w.sheetnames)==13
assert w["Projekt"]["B2"].value.startswith("ENTWURF")
assert w["Projekt"]["B3"].value=="Test & <Projekt> – CO₂"
assert w["Projekt"]["B12"].data_type=="s"
assert w["Projekt"]["B12"].value.startswith("=HYPERLINK")
assert w["Garantien"]["F2"].value==300
assert w["Kreislasten"]["C2"].value==160
assert w["Leistungsverzeichnis"]["E2"].value is None
assert w["Leistungsverzeichnis"]["G2"].data_type=="f"
assert w["Unternehmerantworten"].freeze_panes=="A2"
print("DOCX and XLSX independently parsed successfully")

for name,title in [("commissioning","Inbetriebnahmecheckliste"),("acceptance","Abnahmeprotokoll")]:
    report=Document(base/(name+".docx"))
    assert any(title in p.text for p in report.paragraphs)
    assert any("IB-01.01" in p.text for p in report.paragraphs)
    assert any("Manuelle Abnahmeentscheidung" in p.text for p in report.paragraphs)==(name=="acceptance")

assert w["Normenregister"]["B2"].value.startswith("SN EN 378")
