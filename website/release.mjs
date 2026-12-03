import {pages,systems,menuLabels} from "./pages.mjs";
import {escape} from "./layout.mjs";
const origin="https://klima-wp.ch";
const organization=origin+"/#organization",website=origin+"/#website";
const decode=s=>s.replace(/&(amp|quot|lt|gt|#39);/g,(_,x)=>({amp:"&",quot:'"',lt:"<",gt:">","#39":"'"}[x]));
function exactly(html,from,to){if(html.split(from).length!==2)throw Error("Expected one release marker: "+from);return html.replace(from,to)}
function schema(page,title,description){
 const url=origin+page.path;
 const name=title.replace(/\s*\|\s*KLIMA-WP(?: Schweiz)?$/,"");
 const author={"@id":organization};
 const graph=[];
 if(page.path==="/"){
  graph.push({"@type":"Organization","@id":organization,name:"KLIMA-WP",url:origin+"/",logo:origin+"/assets/klima-wp-logo.png",email:"info@klima-wp.ch",telephone:"+41794181889",areaServed:{"@type":"Country",name:"Schweiz"},description});
  graph.push({"@type":"WebSite","@id":website,url:origin+"/",name:"KLIMA-WP",publisher:author,inLanguage:"de-CH"});
  graph.push({"@type":"ItemList",name:"CO₂-Produkte und Systeme",itemListElement:systems.map((path,i)=>({"@type":"ListItem",position:i+1,item:{"@type":"Service",name:pages.find(p=>p.path===path).title,url:origin+path,provider:author,areaServed:{"@type":"Country",name:"Schweiz"}}}))});
 }
 const article=page.path.startsWith("/wissen/");
 graph.push(article?{"@type":"Article","@id":url+"#content",url,headline:name,description,inLanguage:"de-CH",author,publisher:author,mainEntityOfPage:url}:{"@type":"WebPage","@id":url+"#webpage",url,name,description,inLanguage:"de-CH",isPartOf:{"@id":website},about:author});
 if(systems.includes(page.path)||page.path==="/service")graph.push({"@type":"Service","@id":url+"#service",name:page.title,url,description,provider:author,areaServed:{"@type":"Country",name:"Schweiz"}});
 if(page.path!=="/"){
  const crumbs=[["/","Startseite"]];
  if(article)crumbs.push(["/wissen","CO₂-Wissen"]);
  else if(systems.includes(page.path))crumbs.push(["/co2","Produkte & Systeme"]);
  else if(["/planungsrechner","/projektcheckliste","/projektbeispiel"].includes(page.path))crumbs.push(["/fachplanung","Fachplanung"]);
  crumbs.push([page.path,name]);
  graph.push({"@type":"BreadcrumbList",itemListElement:crumbs.map(([path,label],i)=>({"@type":"ListItem",position:i+1,name:label,item:origin+path}))});
 }
 return {"@context":"https://schema.org","@graph":graph};
}
export function renderRelease(page,html){
 if(!pages.some(p=>p.path===page.path))throw Error("Unknown route");
 const title=decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1]||"");
 const description=decode(html.match(/<meta name="description" content="([^"]*)">/)?.[1]||"");
 if(!title||!description)throw Error("Missing SEO metadata");
 const url=origin+page.path;
 const data=JSON.stringify(schema(page,title,description)).replace(/</g,"\\u003c");
 const metadata='<link rel="canonical" href="'+url+'"><meta property="og:type" content="'+(page.path.startsWith("/wissen/")?"article":"website")+'"><meta property="og:locale" content="de_CH"><meta property="og:site_name" content="KLIMA-WP"><meta property="og:title" content="'+escape(title)+'"><meta property="og:description" content="'+escape(description)+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+origin+'/assets/klima-wp-logo.png"><script type="application/ld+json">'+data+'</script><script src="/measurement.js" defer></script>';
 html=exactly(html,'<meta name="robots" content="noindex,nofollow">','<meta name="robots" content="index,follow,max-image-preview:large">'+metadata);
 html=exactly(html,'<div class="preview-note">Entwicklungsansicht · Kein Tracking oder Versand.</div>',"");
 if(page.path==="/co2/anfrage"){
  html=exactly(html,'<script src="/inquiry-preview.js" defer></script>','<script src="/co2-form.js" defer></script>');
  html=exactly(html,'<form id="kw-project" class="kw-form inquiry-form" method="dialog" enctype="multipart/form-data">','<form id="kw-project" class="kw-form inquiry-form" action="/api/form" method="post" enctype="multipart/form-data">');
  html=exactly(html,'<button class="button primary" type="button" id="preview-submit" disabled>Projektanfrage testen ↗</button>','<button class="button primary" type="submit" disabled>Unverbindliche Projektanfrage senden ↗</button>');
  html=exactly(html,'<p class="inquiry-preview-note">Entwicklungsvorschau: Bitte nur Testdaten eingeben. Kein Versand, keine Speicherung, kein Tracking.</p>',"");
  html=exactly(html,'<noscript>JavaScript ist für den lokalen Formulartest erforderlich. In dieser Vorschau werden keine Anfragen versendet.</noscript>','<noscript>Für das Formular muss JavaScript aktiviert sein. Alternativ: <a href="mailto:info@klima-wp.ch">info@klima-wp.ch</a>.</noscript>');
 }
 if(/noindex,nofollow|inquiry-preview\.js|Entwicklungsansicht|Entwicklungsvorschau|preview-submit|Projektanfrage testen/.test(html))throw Error("Preview marker in release "+page.path);
 return html;
}
