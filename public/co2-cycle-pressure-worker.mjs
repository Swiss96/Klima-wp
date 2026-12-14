// Run potentially expensive pressure comparisons independently of the live cycle.
import {createModel} from "./co2-cycle-engine.mjs";
self.onmessage=async ({data})=>{
 const {id,input,current,curve}=data;
 try{
  const {default:load}=await import("./vendor/coolprop-8.1.0/coolprop.js");
  const m=createModel(await load());
  const study=m.pressureStudy(input,current,{curve});
  self.postMessage({id,study});
 }catch(e){self.postMessage({id,error:String(e?.message||e)})}
};
