export function volume(power,delta){if(!Number.isFinite(power)||power<=0||!Number.isFinite(delta)||delta<=0)throw new RangeError("Ungültige Leistung oder Spreizung");return {mass:power/(4.18*delta),volume:3.6*power/(4.18*delta)};}
export function energy(heat,spf,electricity,efficiency,fuel){if(![heat,spf,electricity,efficiency,fuel].every(Number.isFinite)||heat<=0||spf<=0||electricity<0||efficiency<=0||efficiency>100||fuel<0)throw new RangeError("Ungültige Eingaben");const electricMWh=heat/spf,fuelMWh=heat/(efficiency/100),electricCost=electricMWh*1000*electricity,fuelCost=fuelMWh*1000*fuel;return {electricMWh,fuelMWh,electricCost,fuelCost,difference:fuelCost-electricCost,breakEven: fuel/(efficiency/100)*spf};}
export function recovery(cooling,compressor,fraction,hours){if(![cooling,compressor,fraction,hours].every(Number.isFinite)||cooling<0||compressor<0||fraction<0||fraction>100||hours<0||hours>8760)throw new RangeError("Ungültige Eingaben");const rejected=cooling+compressor,useful=rejected*fraction/100;return {rejected,useful,annual:useful*hours/1000};}
const fmt=(n,d=1)=>new Intl.NumberFormat("de-CH",{maximumFractionDigits:d}).format(n);
const money=n=>"CHF "+fmt(n,0);
function rows(values){return "<dl>"+values.map(([k,v])=>"<div><dt>"+k+"</dt><dd>"+v+"</dd></div>").join("")+"</dl>";}
if(typeof document!=="undefined")for(const form of document.querySelectorAll("[data-calculator]")){
 const target=form.querySelector(".kw-calc-result");
 function calculate(){
 if(!form.checkValidity()){target.textContent="Bitte alle Werte im zulässigen Bereich eingeben.";return;}
 const n=k=>form.elements.namedItem(k).valueAsNumber;
 try{
 if(form.dataset.calculator==="volumenstrom"){const r=volume(n("power"),n("delta"));target.innerHTML=rows([["Volumenstrom",fmt(r.volume,2)+" m³/h"],["Massenstrom",fmt(r.mass,2)+" kg/s"]]);}
 if(form.dataset.calculator==="energiekosten"){const r=energy(n("heat"),n("spf"),n("electricity"),n("efficiency"),n("fuel"));target.innerHTML=rows([["Strombedarf",fmt(r.electricMWh)+" MWh/a"],["Brennstoffbedarf",fmt(r.fuelMWh)+" MWh/a"],["Stromkosten",money(r.electricCost)+"/a"],["Brennstoffkosten",money(r.fuelCost)+"/a"],[r.difference>=0?"Energiekostenvorteil Wärmepumpe":"Energiekostenmehrbedarf Wärmepumpe",money(Math.abs(r.difference))+"/a"],["Strompreis bei gleichen Energiekosten","CHF "+fmt(r.breakEven,4)+"/kWh"]]);}
 if(form.dataset.calculator==="waermerueckgewinnung"){const r=recovery(n("cooling"),n("compressor"),n("fraction"),n("hours"));target.innerHTML=rows([["Abzuführende Wärme",fmt(r.rejected)+" kW"],["Nutzbare Wärme (Annahme)",fmt(r.useful)+" kW"],["Nutzwärme pro Jahr",fmt(r.annual)+" MWh/a"]]);}
 }catch{target.textContent="Bitte prüfen Sie die Eingaben.";}
 }
 form.addEventListener("submit",event=>{event.preventDefault();calculate();});
 form.addEventListener("input",calculate);calculate();
}
