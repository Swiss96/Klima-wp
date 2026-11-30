import test from "node:test";import assert from "node:assert/strict";import {volume,energy,recovery} from "../public/planungsrechner.mjs";
test("Wasser 500 kW, 20 K",()=>assert.ok(Math.abs(volume(500,20).volume-21.5311)<.001));
test("Energiekosten und Break-even",()=>{const r=energy(1500,3,.2,90,.09);assert.ok(Math.abs(r.difference-50000)<.01);assert.ok(Math.abs(r.breakEven-.3)<.000001);assert.equal(energy(1500,3,0,90,0).difference,0);});
test("WRG",()=>{assert.deepEqual(recovery(300,100,75,2000),{rejected:400,useful:300,annual:600});assert.equal(recovery(300,100,0,8760).annual,0);});
test("Grenzwerte",()=>{assert.throws(()=>volume(1,0));assert.throws(()=>energy(1,0,1,90,1));assert.throws(()=>recovery(1,1,101,1));assert.throws(()=>recovery(1,1,1,8761));});