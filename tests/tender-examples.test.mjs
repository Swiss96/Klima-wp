import test from "node:test";import assert from "node:assert/strict";import {EXAMPLES} from "../public/tender-examples.mjs";import {compileComplex,createContractSnapshot} from "../public/tender-complex.mjs";import {buildTenderData} from "../public/tender-export-data.mjs";import {fromContract,requirements,guarantees,reportSummary} from "../public/commissioning-core.mjs";import {parseProject} from "../public/tender-state.mjs";
for(const [name,factory] of Object.entries(EXAMPLES))test("end-to-end sample "+name,()=>{
 const p=factory();assert.deepEqual(parseProject(JSON.stringify(p)),p);
 const d=compileComplex(p);assert.deepEqual(d.issues.filter(x=>x.severity==="error"),[]);
 assert.equal(d.guarantees.length,p.guarantees.length);
 assert.ok(d.issues.some(x=>x.field.startsWith("normRegister")));
 const data=buildTenderData(p);
 assert.equal(data.sheets.length,13);
 assert.equal(data.sheets.find(s=>s.name==="Kreislasten").rows.length,p.points.reduce((n,b)=>n+b.loads.length,0));
 assert.deepEqual(data.sheets.find(s=>s.name==="Unternehmerantworten").rows.map(r=>r[0]),d.requirements.map(r=>r.id));
 assert.equal(data.sheets.find(s=>s.name==="Garantien").rows.length,p.guarantees.length);
 assert.ok(data.warnings.some(r=>r[1]==="IF-01"));
 const ids=d.requirements.filter(r=>r.classification==="required").map(r=>r.id);
 const snapshot=createContractSnapshot(d,{reference:p.reference+"-V",confirmedBy:"Fiktiver Prüfplaner",date:"2026-12-15",requirementIds:ids,guaranteeIds:d.guarantees.map(g=>g.id)});
 const r=fromContract(snapshot);assert.equal(guarantees(r).length,p.guarantees.length);
 assert.deepEqual(guarantees(r).map(g=>[g.id,g.circuitId,g.target]),p.guarantees.map(g=>[g.id,g.circuitId,g.target]));
 assert.deepEqual(requirements(r).filter(x=>x.id.startsWith("VT-")).map(x=>x.id.slice(3)),ids);
 assert.ok(requirements(r).filter(x=>x.id.startsWith("VT-11.")).every(x=>x.critical));
 assert.equal(reportSummary(r).passed,0);
 assert.ok(reportSummary(r).criticalOpen>0);
 if(name==="heat"){assert.ok(d.requirements.some(x=>x.id==="04.03"&&x.classification==="required"));assert.ok(!d.requirements.some(x=>x.id==="13.02"));}
 if(name==="cold"){assert.ok(d.requirements.some(x=>x.id==="08.03"));assert.ok(d.requirements.some(x=>x.id==="05.11"));assert.ok(!d.requirements.some(x=>x.id==="04.05"));}
 if(name==="energy"){assert.ok(d.requirements.some(x=>x.id==="08.07"));assert.ok(d.requirements.some(x=>x.id==="13.06"));assert.ok(requirements(r).some(x=>x.id==="IB-03.06"));}
 console.log(JSON.stringify({sample:name,points:p.points.length,circuits:p.circuits.length,clauses:d.requirements.length,guarantees:p.guarantees.length,contractClauses:ids.length,checks:reportSummary(r).total,openWarnings:data.warnings.length}));
});
