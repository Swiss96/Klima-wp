// Counterflow temperature profiles, increasing in the enthalpy coordinate u.
 // On each interval [a,b], monotone warm/cold temperatures imply
 // T_warm(a) - T_cold(b) <= min(delta T) <= min(sampled delta T).
 // Refine the interval until the global lower/upper bound is within tolerance.
export const PINCH_TOLERANCE_K=.05;
export function adaptivePinch(sample,{breakpoints=[],intervals=16,tolerance=PINCH_TOLERANCE_K,limit=4096,required=null,keep=false}={}){
 if(!Number.isFinite(tolerance)||tolerance<=0||!Number.isInteger(intervals)||intervals<1||!Number.isInteger(limit)||limit<intervals+1)throw Error("Ungültige Pinch-Auflösung.");
 const cache=new Map();let min=Infinity,at=0,lower=Infinity;
 function get(u){
  if(cache.has(u))return cache.get(u);
  if(cache.size>=limit)throw Error("Pinch-Point numerisch nicht ausreichend aufgelöst.");
  const s=sample(u);
  if(!s||![s.warm,s.cold,s.ref,s.fluid].every(Number.isFinite))throw Error("Ungültiges Temperaturprofil.");
  const d=s.warm-s.cold,v={u,...s,d};cache.set(u,v);
  if(d<min){min=d;at=u}
  return v;
 }
 const seeds=[...new Set([...Array.from({length:intervals+1},(_,i)=>i/intervals),...breakpoints.filter(u=>Number.isFinite(u)&&u>0&&u<1)])].sort((a,b)=>a-b).map(get);
 const pack=(converged,bound)=>({min,at,lowerBound:bound,uncertainty:bound===null?null:Math.max(0,min-bound),converged,evaluations:cache.size,points:keep?[...cache.values()].sort((a,b)=>a.u-b.u).map(({u,ref,fluid,d})=>({u,ref,fluid,d})):[]});
 if(required!==null&&min<required-1e-5)return pack(false,null);
 const stack=[];
 const bound=(a,b)=>{
   if(b.warm<a.warm-1e-6||b.cold<a.cold-1e-6)throw Error("Nicht monotones Temperaturprofil; Phasenzustand prüfen.");
   return a.warm-b.cold-1e-6;
 };
 for(let i=1;i<seeds.length;i++)stack.push([seeds[i-1],seeds[i]]);
 while(stack.length){
  const [a,b]=stack.pop(),lb=bound(a,b);
  if(lb>=min-tolerance){lower=Math.min(lower,lb);continue}
  const mid=(a.u+b.u)/2;
  if(mid===a.u||mid===b.u)throw Error("Pinch-Auflösung nicht konvergiert.");
  const m=get(mid);
  if(required!==null&&min<required-1e-5)return pack(false,null);
  const l=bound(a,m),r=bound(m,b);
  // Visit more promising interval first, reducing the upper bound early.
  if(l<r)stack.push([m,b],[a,m]);else stack.push([a,m],[m,b]);
 }
 return pack(true,lower);
}
