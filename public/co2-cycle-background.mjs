// Diagram curves from the same EOS, not hand-drawn refrigerant properties.
export function background(model){
 const P=model.props, lines=[];
 const trace=(kind,label,fn,vals)=>{
   let segment=[];const flush=()=>{if(segment.length>1)lines.push({kind,label,points:segment});segment=[]};
   for(const v of vals){try{const pt=fn(v);if(pt.every(Number.isFinite))segment.push(pt);else flush()}catch{flush()}}flush();
 };
 const temps=Array.from({length:100},(_,i)=>216.6+(304.12-216.6)*i/99);
 for(const q of [0,.2,.4,.6,.8,1])trace(q===0||q===1?"sat":"quality",String(q),t=>[P("H","T",t,"Q",q)/1000,P("P","T",t,"Q",q)/1e5],temps);
 const ps=Array.from({length:75},(_,i)=>6*Math.pow(130/6,i/74));
 for(const t of [-40,-20,0,20,40,60,80,100,120,150,180])trace("temp",t+" °C",p=>[P("H","P",p*1e5,"T",t+273.15)/1000,p],ps);
 for(const s of [.7,1,1.3,1.6,1.9,2.2,2.5,2.8])trace("entropy",s.toFixed(1),p=>[P("H","P",p*1e5,"S",s*1000)/1000,p],ps);
 return {lines,critical:[P("H","T",304.1282,"D",467.6)/1000,73.773]};
}
