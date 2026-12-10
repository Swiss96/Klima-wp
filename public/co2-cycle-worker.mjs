import {createModel} from "./co2-cycle-engine.mjs";
let model;
async function init(){
  if(!model){
    const {default:load}=await import("./vendor/coolprop-8.1.0/coolprop.js");
    model=createModel(await load());
  }
  return model;
}
self.onmessage=async ({data})=>{
  const {id,input}=data;
  try{
    const m=await init();
    const result=m.solve(input);
    self.postMessage({id,result});
  }catch(e){self.postMessage({id,error:String(e?.message||e)});}
};
