// Preliminary report eligibility, never a normative or safety approval.
// Public calculator covers indoor monoblocks (location classes I and III).
export function plannerReportEligibility({pressure,site,limit,protection,measureSelection=[]}){
 const issues=[...(pressure.issues??[]),...(pressure.charge?.issues??[]),...(site.issues??[]),...(limit.issues??[]),...(protection.issues??[])];
 const missing=site.missing??[];
 if(issues.length)return {allowed:false,status:"INVALID",message:"Eingaben oder Aufstellung korrigieren."};
 if(!["I","III"].includes(limit.locationClass)||limit.limitStatus==="REVIEW_REQUIRED"||!Number.isFinite(limit.massKg)||limit.massKg<=0||site.indoor!==true||!Number.isFinite(site.volumeUsedM3)||site.volumeUsedM3<=0||missing.length)return {allowed:false,status:"REVIEW",message:"Aufstellungsdaten und Füllmengenbeurteilung vervollständigen oder fachlich klären."};
 // The public monoblock tool does not establish a valid alternative to a C.1 cap.
 if(limit.limitStatus==="C1_BASE_REFERENCE_ONLY"&&(!Number.isFinite(limit.referenceKg)||limit.massKg>limit.referenceKg))return {allowed:false,status:"LIMIT",message:"Füllmengen-Grundreferenz überschritten oder nicht bestimmbar. Füllmenge bzw. Aufstellung anpassen; kein PDF für dieses Szenario."};
 const open=measureSelection.filter(m=>m.required&&!m.planned);
 if(open.length)return {allowed:false,status:"MEASURES",message:"Alle erforderlichen Schutzmassnahmen einplanen, bevor der PDF-Bericht angefordert werden kann."};
 return {allowed:true,status:"PRELIMINARY",message:"Vorplanung mit den eingeplanten Massnahmen möglich. Fachliche Nachweise und Sicherheitsfreigabe bleiben offen."};
}
