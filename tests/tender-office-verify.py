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

for name,point_count,load_count,guarantee_count in [("heat",2,4,5),("cold",2,4,4),("energy",4,11,7)]:
    x=load_workbook(base/(name+".xlsx"),data_only=False)
    assert x["Betriebspunkte"].max_row==point_count+1
    assert x["Kreislasten"].max_row==load_count+1
    assert x["Garantien"].max_row==guarantee_count+1
    ids=[r[0] for r in x["Unternehmerantworten"].iter_rows(min_row=2,values_only=True)]
    assert len(ids)==len(set(ids))
    d=Document(base/(name+".docx"))
    headings=[p.text for p in d.paragraphs if p.style.name=="Heading 3"]
    assert all(any(h.startswith(i+" ·") for h in headings) for i in ids)
    for suffix in ["-check","-accept"]:
        report=Document(base/(name+suffix+".docx"))
        assert any("ENTWURF" in p.text for p in report.paragraphs)
        assert any("G01 · BP01" in p.text for p in report.paragraphs)
        assert any("Kreislauf: " in p.text for p in report.paragraphs)
    print("Independently verified sample:",name,point_count,load_count,guarantee_count,len(ids))
