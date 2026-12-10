// Theoretical adiabatic gas ejector screening kernel; NOT a device map.
// Work recovery efficiency definition: Elbel (2011), also Eq. (1) in
// https://www.sciencedirect.com/science/article/pii/S0140700716303425
// Measured low-lift heat pump reference: IEA HPT 42(3), 2024, Table 3.
// https://doi.org/10.23697/n1rc-8k91
// SI inputs: Pa, J/kg, J/(kg K). Unit motive mass, no external work/heat.
// The selected etaRecovery is an explicit hypothesis, not a catalogue curve.
export function ejectorPoint(props,{pMotive,hMotive,pSuction,hSuction,pReceiver,etaRecovery}){
 const v=[pMotive,hMotive,pSuction,hSuction,pReceiver,etaRecovery];
 if(!v.every(Number.isFinite)||!(pMotive>pReceiver&&pReceiver>pSuction&&pSuction>0&&pReceiver<7377300&&etaRecovery>0&&etaRecovery<=1))return null;
 try{
  const sm=props("S","P",pMotive,"H",hMotive);
  const ss=props("S","P",pSuction,"H",hSuction);
  // Dry vapour suction only. Liquid ejector is outside this kernel's scope.
  if(pSuction>=7377300||hSuction<props("H","P",pSuction,"Q",1)-.01)return null;
  const hmIs=props("H","P",pReceiver,"S",sm),hsIs=props("H","P",pReceiver,"S",ss);
  const available=hMotive-hmIs,required=hsIs-hSuction;
  if(!(available>0&&required>0))return null;
  const mu=etaRecovery*available/required;
  if(!Number.isFinite(mu)||mu<=0)return null;
  const hOut=(hMotive+mu*hSuction)/(1+mu),sOut=props("S","P",pReceiver,"H",hOut);
  const entropy=(1+mu)*sOut-sm-mu*ss;
  if(entropy<-.001)return null;
  const hL=props("H","P",pReceiver,"Q",0),hV=props("H","P",pReceiver,"Q",1);
  if(!(hOut>hL&&hOut<hV))return null;
  const q=(hOut-hL)/(hV-hL);
  const liquid=(1+mu)*(1-q),vapor=(1+mu)*q;
  return {entrainment:mu,liftBar:(pReceiver-pSuction)/1e5,etaRecovery,hOut,quality:q,liquid,vapor,available,required,recovered:mu*required,entropy,
   energyResidual:(1+mu)*hOut-hMotive-mu*hSuction,massResidual:liquid+vapor-1-mu,
   // For a simple closed low-lift loop without bypass or liquid pump,
   // liquid returned by receiver must equal evaporator suction mass.
   lowLiftLiquidResidual:liquid-mu,
   status:"theoretical-component-only",deviceValidated:false};
 }catch{return null}
}
export const reference=Object.freeze({source:"https://doi.org/10.23697/n1rc-8k91",pMotive:96e5,hMotive:260600,pSuction:35.5e5,hSuction:437600,pReceiver:38.1e5,etaRecovery:.21,observedEntrainment:.689,observedLiftBar:2.7,observedHOut:332800,observedQuality:.565});
