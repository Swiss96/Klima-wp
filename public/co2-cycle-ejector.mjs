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

// Closed receiver balance with 1 kg/s (relative) at the high-pressure cooler.
// Flash vapour is compressed from receiver pressure. Its superheat is supplied
// by a counterflow IWT on the motive side. A high-pressure valve may carry
// the remaining motive flow; residual evaporator vapour goes to ND compressor.
export function closeEjectorLoop({point,hgc,hL,hV,hP,hE,mode,beta=1}){
 if(![hgc,hL,hV,hP,hE,beta].every(Number.isFinite)||!(hV>hL&&hP>hV&&hE>hL))return null;
 const f=V=>{
  const motiveH=hgc-V*(hP-hV),e=point(motiveH);
  if(!e||!(e.entrainment>0))return null;
  const R=beta*e.entrainment,L=1+R-V;
  return {V,R,L,motiveH,e,residual:hgc+R*hE-L*hL-V*hP};
 };
 let row;
 if(mode==="low-lift"){
  const motiveH=hgc-(hP-hV),e=point(motiveH);
  if(!e||!(e.entrainment>0))return null;
  const L=(hP-hV+hV-hgc)/(hE-hL);
  beta=L/e.entrainment;
  if(!(beta>1e-8&&beta<=1+1e-10))return null;
  beta=Math.min(1,beta);row=f(1);
 }else if(mode==="parallel"){
  if(!(beta>0&&beta<=1))return null;
  // Bracket only intervals with valid ejector states; never bridge invalid samples.
  let prior=null;
  for(let i=0;i<=8;i++){
   const curr=f(i/8);
   if(!curr){prior=null;continue}
   if(Math.abs(curr.residual)<.005){row=curr;break}
   if(prior&&prior.residual*curr.residual<0){
    let a=prior,b=curr;
    for(let k=0;k<34;k++){
     const m=f((a.V+b.V)/2);if(!m)break;
     if(Math.abs(m.residual)<.005){row=m;break}
     if(a.residual*m.residual<=0)b=m;else a=m;
    }
    if(row)break;
   }
   prior=curr;
  }
 }else return null;
 if(!row||Math.abs(row.residual)>.02)return null;
 const {V,R,L,motiveH,e}=row,main=1-V,receiverMass=1+R;
 if(!(V>1e-8&&L>1e-8&&R>1e-8&&R<=L+1e-8&&main>=-1e-8))return null;
 if(mode==="parallel"&&main<=1e-6)return null;
 const receiverH=(motiveH+R*hE)/receiverMass;
 if(!(receiverH>hL&&receiverH<hV))return null;
 return {...row,beta,main,receiverMass,receiverH,flash:V/receiverMass,qIwt:V*(hP-hV),
  receiverMassResidual:L+V-receiverMass,
  receiverEnergyResidual:receiverMass*receiverH-L*hL-V*hV,
  evaporatorResidual:L-R-main};
}
