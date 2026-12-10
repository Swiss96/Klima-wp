// Conservative screening polygons inside BITZER KP-130-11 DE p.8, 50 Hz, 10 K.
 // Manually digitised with inward margin; NOT manufacturer-certified model maps.
export const source="https://www.bitzer.de/shared_media/documentation/kp-130-11-de.pdf#page=8";
export const guide="https://www.bitzer.de/shared_media/html/at-744/de-DE/672738955672740747.html";
export const profiles=Object.freeze({
 motor1:Object.freeze({models:["2MTE-5K","2KTE-7K","4MTE-10K","4JTE-15K","4HTE-20K","4GTE-30K","4FTE-30K","6FTE-50K"],label:"ECOLINE Motor 1 · 2–6 Zylinder",minSuction:21,maxSuction:56,low:p=>42+2.5*Math.max(0,p-25),high:p=>Math.min(138,95+3.2*(p-20))}),
 eight:Object.freeze({models:["8FTE-140K"],label:"ECOLINE 8FTE-140K",minSuction:21,maxSuction:63,low:p=>62+.93*Math.max(0,p-30),high:p=>Math.min(128,98+3.1*(p-20))})
});
export const SCREEN=Object.freeze({superheat:10,frequency:50,minDischarge:50,maxDischarge:140,oilMin:30});
export function pressureMatches(selection,lowBar,highBar){
 if(!Number.isFinite(lowBar)||!Number.isFinite(highBar)||highBar<=lowBar)return [];
 const choices=selection==="auto"?Object.keys(profiles):[selection];
 return choices.filter(key=>{const a=profiles[key];return a&&lowBar>=a.minSuction&&lowBar<=a.maxSuction&&highBar>=a.low(lowBar)&&highBar<=a.high(lowBar)});
}
export function checkBitzer({selection,lowBar,highBar,superheat,discharge,condensing=null,maxDischarge=140}){
 if(superheat!==SCREEN.superheat)return {ok:false,reason:"Für die hinterlegten BITZER-Kennfelder sind genau 10 K Sauggasüberhitzung erforderlich."};
 if(!Number.isFinite(discharge)||!Number.isFinite(maxDischarge)||condensing!==null&&!Number.isFinite(condensing))return {ok:false,reason:"Temperaturprüfung nicht möglich."};
 const keys=pressureMatches(selection,lowBar,highBar);
 if(!keys.length)return {ok:false,reason:"Saug- und Hochdruck ausserhalb der konservativen BITZER-Kennfelder."};
 const min=Math.max(SCREEN.minDischarge,condensing===null?SCREEN.minDischarge:condensing+40);
 if(discharge<min||discharge>Math.min(maxDischarge,SCREEN.maxDischarge))return {ok:false,reason:"Druckgastemperatur ausserhalb des Temperaturfensters."};
 return {ok:true,keys,models:keys.flatMap(k=>profiles[k].models),minDischarge:min,maxDischarge:Math.min(maxDischarge,SCREEN.maxDischarge),frequency:50,superheat:10,
 oilRecommendation:lowBar>40||highBar>120?"BSG68K gemäss Katalog für diesen Druckbereich empfohlen; Ölkonzept prüfen.":null,
 status:"preliminary-envelope-only"};
}
