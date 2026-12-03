import { mkdir, writeFile, copyFile, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "./pages.mjs";
import { renderPreview } from "./layout.mjs";
import {renderHomeContent,homeMeta} from "./home.mjs";
import {heatContent,heatMeta} from "./heat.mjs";
import {coldContent,coldMeta} from "./cold.mjs";
import {energyContent,energyMeta} from "./energy.mjs";
import {overviewContent,overviewMeta} from "./overview.mjs";
import {serviceContent,serviceMeta} from "./service.mjs";
import {appsContent,appsMeta} from "./applications.mjs";
import {partnerContent,partnerMeta} from "./partners.mjs";
import {aboutContent,aboutMeta} from "./about.mjs";
import {knowledgeContent,knowledgeMeta} from "./knowledge.mjs";
import {inquiryContent,inquiryMeta} from "./inquiry.mjs";
import {renderArticle} from "./articles.mjs";
import {renderPlanning} from "./planning.mjs";
import {preserveLegacyAnchors} from "./legacy-anchors.mjs";
import {auditPreview} from "./audit-preview.mjs";
import {images,applyPhotography,removePhotoCaptions} from "./photography.mjs";
import {loadReviewPhotos} from "./photo-set.mjs";
const root=fileURLToPath(new URL("../.rebuild-preview/",import.meta.url));
const here=fileURLToPath(new URL("./",import.meta.url));
await rm(root,{recursive:true,force:true});
await mkdir(join(root,"assets"),{recursive:true});
for(const file of ["foundation.css","foundation.js","home.css","heat.css","inquiry-preview.js"])await copyFile(join(here,file),join(root,file));
await copyFile(join(here,"assets/klima-wp-logo-header.png"),join(root,"assets/klima-wp-logo-header.png"));
// The user-supplied image can be added locally, after permission to publish is verified.
const photoSource=join(here,"assets/home-plant.jpg");
await copyFile(photoSource,join(root,"assets/home-plant.jpg"));
for(const file of ["planungsrechner.mjs","projektcheckliste.js"])await copyFile(join(here,"../public",file),join(root,file));
const available=new Set();
const privateImages=process.env.KWP_PRIVATE_IMAGE_DIR;
if(privateImages){
 const verified=await loadReviewPhotos(privateImages);
 for(const key of Object.keys(images)){
  if(!verified.has(key))throw Error("Missing reviewed photo: "+key);
  await writeFile(join(root,"assets",key+".webp"),verified.get(key));available.add(key);
 }
}
const hasPlantPhoto=true;
const mainPages=new Map([
 ["/",{content:renderHomeContent({hasPlantPhoto}),meta:homeMeta,stylesheet:"/home.css"}],
 ["/co2",{content:overviewContent,meta:overviewMeta}],
 ["/co2-waermepumpen",{content:heatContent,meta:heatMeta}],
 ["/co2-kaelteanlagen",{content:coldContent,meta:coldMeta}],
 ["/co2-energiezentralen",{content:energyContent,meta:energyMeta}],
 ["/service",{content:serviceContent,meta:serviceMeta}],
 ["/anwendungen",{content:appsContent,meta:appsMeta}],
 ["/fachpartner",{content:partnerContent,meta:partnerMeta}],
 ["/ueber-uns",{content:aboutContent,meta:aboutMeta}],
 ["/wissen",{content:knowledgeContent,meta:knowledgeMeta}],
 ["/co2/anfrage",{content:inquiryContent,meta:inquiryMeta}]
]);
const planningPaths=new Set(["/fachplanung","/planungsrechner","/projektcheckliste","/projektbeispiel"]);
for(const page of pages){
 const entry=mainPages.get(page.path)??(page.path.startsWith("/wissen/")?renderArticle(page.path):planningPaths.has(page.path)?renderPlanning(page.path):null);
 if(!entry)throw Error("Missing page content: "+page.path);
 const target=page.path==="/"?join(root,"index.html"):join(root,page.path.slice(1),"index.html");
 await mkdir(dirname(target),{recursive:true});
 await writeFile(target,renderPreview({...page,...entry.meta,stylesheet:entry.stylesheet??"/heat.css"},preserveLegacyAnchors(page.path,removePhotoCaptions(applyPhotography(page.path,entry.content,available)))));
}
await writeFile(join(root,"robots.txt"),"User-agent: *\nDisallow: /\n");
console.log("Isolierte Designvorschau:",root,await auditPreview(root));
