// Preserve historical deep links without changing the new navigation or copy.
export const legacyAnchors={
  "/": {
    "start": "positionierung",
    "co2-systeme": "leistungskatalog",
    "anwendungen": "anwendungsbereiche",
    "kontakt-projekt": "kontakt"
  },
  "/co2": {
    "fachgebiete": "leistungen",
    "service": "leistungen",
    "stoerung": "leistungen",
    "inbetriebnahme": "leistungen",
    "wartung": "leistungen",
    "waermepumpen": "waerme",
    "klima": "kaelte",
    "ablauf": "leistungen"
  },
  "/co2-waermepumpen": {
    "anwendung": "anwendungen"
  },
  "/co2-kaelteanlagen": {
    "anwendung": "anwendungen",
    "nutzen": "vorteile",
    "technik": "auslegung"
  },
  "/co2-energiezentralen": {
    "anwendung": "anwendungen",
    "nutzen": "vorteile",
    "technik": "auslegung"
  }
};
export function preserveLegacyAnchors(path,content){
 for(const [alias,target] of Object.entries(legacyAnchors[path]||{})){
  if(content.includes('id="'+alias+'"'))throw Error("Duplicate legacy anchor "+path+"#"+alias);
  const pattern=new RegExp('<[^>]+\\bid="'+target+'"[^>]*>');
  if(!pattern.test(content))throw Error("Missing legacy target "+path+"#"+target);
  content=content.replace(pattern,tag=>tag+'<span class="legacy-anchor" id="'+alias+'" aria-hidden="true"></span>');
 }
 return content;
}
