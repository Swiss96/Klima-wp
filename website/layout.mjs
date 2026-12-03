import { pages, primary, systems, serviceSections, menuLabels } from "./pages.mjs";
const escape = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function link(path,page,label,cls=""){const item=pages.find(p=>p.path===path);if(!item)throw Error("Unknown page "+path);return '<a href="'+path+'"'+(cls?' class="'+cls+'"':'')+(page.path===path?' aria-current="page"':'')+'>'+escape(label??item.title)+'</a>'}
export function renderPreview(page, content){
 if(!pages.some(p=>p.path===page.path))throw Error("Unknown page");
 const nav=primary.map(path=>{
  if(path!=="/co2"&&path!=="/service")return link(path,page,menuLabels[path]);
  const active=path==="/co2"?page.group==="systems":page.path==="/service";
  const children=path==="/co2"?systems.map(p=>link(p,page)).join(""):serviceSections.map(([id,label])=>'<a href="/service#'+id+'">'+escape(label)+'</a>').join("");
  return '<details class="nav-group'+(active?' current-group':'')+'"><summary>'+escape(menuLabels[path])+' <span aria-hidden="true">⌄</span></summary><div class="nav-dropdown">'+link(path,page,"Übersicht")+children+'</div></details>';
 }).join("");
 const footerSystems=systems.map(path=>link(path,page)).join("");
 const footerInfo=["/anwendungen","/wissen","/fachpartner","/ueber-uns"].map(path=>link(path,page)).join("");
 const title=escape(page.description?page.title:page.title+" | KLIMA-WP");
 const description=page.description?'<meta name="description" content="'+escape(page.description)+'">':"";
 const extraStyle=["/home.css","/heat.css"].includes(page.stylesheet)?'<link rel="stylesheet" href="'+page.stylesheet+'">':"";
 return `<!doctype html>
<html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0B2534"><title>${title}</title>${description}<link rel="stylesheet" href="/foundation.css">${extraStyle}<script src="/foundation.js" defer></script>${page.path==="/co2/anfrage"?'<script src="/inquiry-preview.js" defer></script>':""}${page.path==="/planungsrechner"?'<script type="module" src="/planungsrechner.mjs"></script>':page.path==="/projektcheckliste"?'<script src="/projektcheckliste.js" defer></script>':""}</head>
<body><a class="skip" href="#main">Zum Inhalt</a>
<header class="site-header"><div class="container header-inner"><a class="brand" href="/" aria-label="KLIMA-WP Startseite"><img src="/assets/klima-wp-logo-header.png" width="936" height="153" alt="KLIMA-WP"></a><button class="menu-toggle" type="button" aria-controls="navigation" aria-expanded="false" hidden>Menü <span aria-hidden="true">☰</span></button><nav class="navigation" id="navigation" aria-label="Hauptnavigation">${nav}${link("/co2/anfrage",page,"Projekt anfragen","button primary")}</nav></div></header>
<div class="preview-note">Entwicklungsansicht · Kein Tracking oder Versand.</div>
<main id="main" tabindex="-1">${content}</main>
<footer class="site-footer"><div class="container footer-grid"><div><a class="brand" href="/" aria-label="KLIMA-WP Startseite"><img src="/assets/klima-wp-logo-header.png" width="936" height="153" alt="KLIMA-WP"></a><p>CO₂-Wärme- und Kältetechnologie<br>Schweizweit.</p></div><div><h2>Unsere Anlagen</h2>${footerSystems}${link("/service",page)}</div><div><h2>Information &amp; Zusammenarbeit</h2>${footerInfo}</div><div><h2>Kontakt</h2>${link("/co2/anfrage",page)}<a href="mailto:info@klima-wp.ch">info@klima-wp.ch</a><a class="footer-whatsapp" href="https://wa.me/41794181889" aria-label="Nachricht über WhatsApp schreiben">WhatsApp <span aria-hidden="true">↗</span></a></div></div></footer>
</body></html>`;
}
export {escape};
