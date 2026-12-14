import {jsPDF} from "jspdf";
// Owner-only modification permissions. Not a confidentiality or signature mechanism.
export async function buildCyclePdf(p,reference,env){
 const doc=new jsPDF({unit:"mm",format:"a4",compress:true,encryption:{userPassword:"",ownerPassword:crypto.randomUUID(),userPermissions:["print"]}});
 const navy="#0B2534",blue="#146A8B",muted="#49616d",line="#cbd7de",surface="#F3F6F8",W=182;
 const norm=s=>String(s??"").replace(/₂/g,"2").replace(/₀/g,"0").replace(/η/g,"eta").replace(/ρ/g,"rho").replace(/Δ/g,"Delta").replace(/→/g," -> ").replace(/–/g,"-").replace(/·/g," - ").replace(/[^\u0020-\u00ff]/g,"?");
 let logo=null;try{const r=await env.ASSETS.fetch(new Request("https://klima-wp.ch/assets/klima-wp-logo-header.png"));if(r.ok)logo=new Uint8Array(await r.arrayBuffer())}catch{}
 let y=0;
 function header(){
  doc.setFillColor(navy);doc.rect(0,0,210,24,"F");
  if(logo){try{doc.addImage(logo,"PNG",14,7,58,9.5)}catch{logo=null}}
  if(!logo){doc.setFont("helvetica","bold");doc.setFontSize(20);doc.setTextColor("#ffffff");doc.text("KLIMA-WP",14,15)}
  doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor("#ffffff");doc.text("TECHNISCHE VORPLANUNG | R744",196,10,{align:"right"});doc.text(reference,196,16,{align:"right"});y=32;
 }
 function footer(){doc.setDrawColor(line);doc.line(14,282,196,282);doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(muted);doc.text("klima-wp.ch | Theoretische Kreisprozessberechnung",14,287);doc.text(String(doc.getNumberOfPages()),196,287,{align:"right"})}
 function space(h){if(y+h>276){footer();doc.addPage();header()}}
 function paragraph(s,size=9,bold=false,color=navy){doc.setFont("helvetica",bold?"bold":"normal");doc.setFontSize(size);doc.setTextColor(color);const ls=doc.splitTextToSize(norm(s),W);for(const l of ls){space(size*.42+1);doc.setFont("helvetica",bold?"bold":"normal");doc.setFontSize(size);doc.setTextColor(color);doc.text(l,14,y);y+=size*.42+1}y+=2}
 function table(rows,metric=false){
  if(!rows.length)return;
  const cols=Math.max(...rows.map(r=>r.length)),cw=W/cols;
  for(let i=0;i<rows.length;i++){
   const row=rows[i];doc.setFont("helvetica",!metric&&i===0?"bold":"normal");doc.setFontSize(cols>6?6.7:8);
   const cells=Array.from({length:cols},(_,j)=>doc.splitTextToSize(norm(row[j]??""),cw-3));
   const h=Math.max(...cells.map(c=>c.length))*3.5+4;
   if(h>220){paragraph(row.join(" | "),8);continue}
   space(h);doc.setFont("helvetica",!metric&&i===0?"bold":"normal");doc.setFontSize(cols>6?6.7:8);if((!metric&&i===0)||i%2===0){doc.setFillColor(surface);doc.rect(14,y-3,W,h,"F")}
   doc.setTextColor(navy);for(let j=0;j<cols;j++)doc.text(cells[j],15+j*cw,y+1,{lineHeightFactor:1.2});
   doc.setDrawColor(line);doc.line(14,y+h-3,196,y+h-3);y+=h;
  }y+=3;
 }
 header();paragraph("R744 Konzeptbericht",23,true);paragraph(p.project,16,true,muted);paragraph(reference+" | "+new Date().toISOString().slice(0,10)+" | "+p.email,8,false,muted);
 for(const b of p.blocks){
  if(b.kind==="heading"){space(20);paragraph(b.text,13,true,blue)}
  else if(b.kind==="text")paragraph(b.text);
  else if(b.kind==="metrics"||b.kind==="table")table(b.rows,b.kind==="metrics");
  else if(b.kind==="image"){const width=Math.min(W,125/b.ratio),height=width*b.ratio;space(height+6);doc.addImage("data:image/jpeg;base64,"+b.jpeg,"JPEG",14+(W-width)/2,y,width,height);y+=height+5}
 }
 paragraph("Theoretische Browserberechnung; nicht serverseitig nachgerechnet. Keine verbindliche Anlagen- oder Sicherheitsauslegung.",8,false,muted);footer();
 return new Uint8Array(doc.output("arraybuffer"));
}
