import {createModel} from "./co2-cycle-engine.mjs";
import {background} from "./co2-cycle-background.mjs";
let model, diagram;
async function init(){
  if(!model){
    const {default:load}=await import("./vendor/coolprop-8.1.0/coolprop.js");
    model=createModel(await load());
  }
  return model;
}
self.onmessage=async ({data})=>{
  const {id,input,maps,supply}=data;
  if(data.diagramOnly){
    try{if(!diagram)diagram=background(await init());self.postMessage({diagram,diagramOnly:true});}
    catch(e){self.postMessage({diagramError:String(e?.message||e),diagramOnly:true});}
    return;
  }
  try{
    const m=await init();
    const result=m.solve(input);
    self.postMessage({id,result});
    if(!diagram){try{diagram=background(m);self.postMessage({diagram});}catch(e){self.postMessage({diagramError:String(e?.message||e)})}}
  }catch(e){self.postMessage({id,error:String(e?.message||e)});}
};
