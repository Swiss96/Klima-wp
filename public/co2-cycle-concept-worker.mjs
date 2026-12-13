import {createModel} from "./co2-cycle-engine.mjs";
import {createConceptEngine} from "./co2-cycle-concepts.mjs";
self.onmessage=async ({data})=>{
 const {id,input,mode,fixedId,previousId,baseline}=data;
 try{
  const {default:load}=await import("./vendor/coolprop-8.1.0/coolprop.js");
  const model=createModel(await load());
  const result=createConceptEngine(model).optimize(input,{mode,fixedId,previousId,baseline,onProgress:progress=>self.postMessage({id,progress})});
  self.postMessage({id,result});
 }catch(e){self.postMessage({id,error:String(e?.message||e)})}
};
