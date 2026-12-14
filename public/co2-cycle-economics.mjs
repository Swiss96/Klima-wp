// Fixed design-point annualisation, not a seasonal simulation.
// Equal useful service is required before savings are credited.
const positive=n=>Number.isFinite(n)&&n>0;
export function annualCost({pTotal,hours,tariff}){
 if(!positive(pTotal)||!Number.isFinite(hours)||hours<0||hours>8784||!Number.isFinite(tariff)||tariff<0)return null;
 const kwh=pTotal*hours;return {kwh,cost:kwh*tariff};
}
export function comparableService(a,b,mode,basis){
 if(!a||!b||!positive(a.pTotal)||!positive(b.pTotal))return false;
 const equal=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=Math.max(1e-6,Math.abs(x)*1e-8,Math.abs(y)*1e-8);
 if(mode==="heat"&&basis==="qc")return positive(a.usefulHeat)&&equal(a.usefulHeat,b.usefulHeat);
 if(mode==="cold"&&basis==="q0")return positive(a.usefulCold)&&equal(a.usefulCold,b.usefulCold);
 if(mode==="energy"&&basis==="fixed-useful-demands")return positive(a.usefulCold)&&equal(a.usefulCold,b.usefulCold)&&equal(a.usefulHeat,b.usefulHeat);
 return false;
}
export function compareAnnual({selected,reference,mode,basis,hours,tariff,extraInvestment=0}){
 const current=annualCost({pTotal:selected?.pTotal,hours,tariff});
 if(!current||!Number.isFinite(extraInvestment)||extraInvestment<0)return null;
 const comparable=comparableService(selected,reference,mode,basis);
 const other=comparable?annualCost({pTotal:reference.pTotal,hours,tariff}):null;
 const saving=other?other.cost-current.cost:null,kwhSaved=other?other.kwh-current.kwh:null;
 return {current,reference:other,comparable,saving,kwhSaved,payback:saving>0&&extraInvestment>0?extraInvestment/saving:null};
}
