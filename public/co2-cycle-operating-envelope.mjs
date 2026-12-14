// Conservative preliminary operating envelope. Provenance and limitations in development documentation.
// Approximate pressure boundaries for a nominal 10 K suction superheat, 50 Hz.
// No component selection, power map or certified equipment approval.
export const NOMINAL_SUPERHEAT=10;
const windows=[
 {min:21,max:56,low:p=>42+2.5*Math.max(0,p-25),high:p=>Math.min(138,95+3.2*(p-20))},
 {min:21,max:63,low:p=>62+.93*Math.max(0,p-30),high:p=>Math.min(128,98+3.1*(p-20))}
];
export function withinPressureEnvelope(low,high){
 return Number.isFinite(low)&&Number.isFinite(high)&&high>low&&windows.some(w=>low>=w.min&&low<=w.max&&high>=w.low(low)&&high<=w.high(low));
}
export function withinOperatingEnvelope({low,high,superheat,discharge,condensing=null,maxDischarge=140}){
 if(superheat!==NOMINAL_SUPERHEAT||!Number.isFinite(discharge)||!Number.isFinite(maxDischarge)||condensing!==null&&!Number.isFinite(condensing))return false;
 return withinPressureEnvelope(low,high)&&discharge>=Math.max(50,condensing===null?50:condensing+40)&&discharge<=Math.min(maxDischarge,140);
}
