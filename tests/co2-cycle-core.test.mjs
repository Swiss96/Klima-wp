import test from "node:test";
import assert from "node:assert/strict";
import {defaults,couple,createModel} from "../public/co2-cycle-engine.mjs";
test("linked source and sink sliders",()=>{
  assert.equal(couple(defaults,"sourceOut",12).sourceIn,15);
  assert.equal(couple({...defaults,sinkIn:30},"sinkOut",25).sinkIn,22);
  assert.equal(couple(defaults,"sourceOut",50).sourceIn,35);
});
test("invalid stofdata never become a valid result",()=>{
  const model=createModel({PropsSI:()=>Infinity});
  assert.throws(()=>model.solve(defaults));
});
