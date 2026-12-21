import test from "node:test";import assert from "node:assert/strict";import {holiday,instructions,validateLead,swissDay} from "./agent.mjs";
const valid={customer_type:"Privatkunde",topic:"Nulite/R290",name:"Test",phone:"+41 79 000 00 00",summary:"Rückruf zu Wärmepumpe",consent:true};
test("explicit consent and number validation",()=>{assert.ok(validateLead(valid));assert.equal(validateLead({...valid,consent:false}),null);assert.equal(validateLead({...valid,phone:"invalid"}),null);assert.equal(validateLead({...valid,summary:"x".repeat(1201)}),null);});
test("holiday through January 11 Swiss time",()=>{assert.equal(holiday(new Date("2027-01-11T22:59:59Z")),true);assert.equal(holiday(new Date("2027-01-11T23:00:00Z")),false);assert.match(instructions(new Date("2026-12-21")),/12. Januar 2027/);});
test("prompt prohibits false confirmation and unsafe diagnosis",()=>{assert.match(instructions(),/Keine Rückrufzeit garantieren/);assert.match(instructions(),/Notruf 112/);});
test("Zurich day boundary",()=>{assert.notEqual(swissDay(new Date("2027-01-11T22:59:59Z")),swissDay(new Date("2027-01-11T23:00:00Z")));});
