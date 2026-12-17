function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

const pages = {
  "/": {
    "title": "CO₂-Großwärmepumpen und Kälteanlagen",
    "desc": "Schweizer CO₂-Systemanbieter für Fachbetriebe, TGA-Planer und Industrie. Projektbezogene Auslegung und Anlagenlieferung.",
    "kicker": "Schweizer CO₂-Engineering · B2B",
    "heading": "CO₂-Systeme für anspruchsvolle Wärme- und Kälteprojekte.",
    "lead": "Wir unterstützen Fachunternehmen, Planungsbüros und Betreiber bei der Auswahl, Auslegung und Lieferung von CO₂-Großwärmepumpen, Kälteanlagen und kombinierten Energiezentralen."
  },
  "/co2-waermepumpen": {
    "title": "CO₂-Großwärmepumpen und Hochtemperatur-Wärmepumpen",
    "desc": "R744-Großwärmepumpen für Warmwasser, Prozesswärme und Abwärmenutzung. Technische Auswahl und Lieferung für B2B-Projekte.",
    "kicker": "R744 · Wärme",
    "heading": "CO₂-Großwärmepumpen für Gewerbe und Industrie.",
    "lead": "Projektbezogene Maschinenauslegung für Warmwasser, Prozesswärme, Gebäudewärme und Wärmenetze. Hohe Temperaturspreizungen und geeignete Rücklauftemperaturen werden bei der Auswahl berücksichtigt.",
    "image": "verdichter.webp",
    "sections": [
      [
        "Wärmequellen",
        "Luft, Wasser, Sole und industrielle Abwärme – abhängig vom Betriebspunkt und der verfügbaren Quelle."
      ],
      [
        "Auslegung",
        "Heizleistung, Vor- und Rücklauftemperaturen, Quellentemperaturen, Lastprofil und Schnittstellen bilden die Grundlage für die Maschinenauswahl."
      ],
      [
        "Lieferumfang",
        "Anlage und technische Dokumentation; Inbetriebnahmeunterstützung und Betreuung der gelieferten Anlage nach projektbezogener Vereinbarung."
      ]
    ]
  },
  "/co2-kaelteanlagen": {
    "title": "CO₂-Kälteanlagen und Kaltwassersätze",
    "desc": "CO₂-Verdichterverbunde, Kaltwasser- und Soleanlagen für technische Prozesse und Gebäudekühlung.",
    "kicker": "R744 · Kälte",
    "heading": "CO₂-Kälteanlagen für professionelle Anwendungen.",
    "lead": "Verdichterverbunde, Kaltwassersätze und Soleanlagen für technische Prozesse, Gewerbe und Gebäudekühlung – passend zu Leistung und Betriebsbedingungen.",
    "image": "anlage.webp",
    "sections": [
      [
        "Anlagentypen",
        "Direktverdampfung, Kaltwasser oder Sole; die geeignete Anlagenkonfiguration wird projektbezogen festgelegt."
      ],
      [
        "Technische Auswahl",
        "Kälteleistung, Verdampfungstemperatur, Medium, Lastprofil, Redundanz und Aufstellung."
      ],
      [
        "Wärmerückgewinnung",
        "Verfügbare Abwärme kann für geeignete Wärmeanwendungen genutzt werden. Wir prüfen die erforderlichen Temperatur- und Leistungsdaten."
      ]
    ]
  },
  "/co2-energiezentralen": {
    "title": "CO₂-Energiezentralen und Wärmerückgewinnung",
    "desc": "Kombinierte Wärme- und Kälteerzeugung mit R744 für Gewerbe, Industrie und Energieversorgung.",
    "kicker": "R744 · Wärme und Kälte",
    "heading": "Wärme und Kälte als Gesamtsystem denken.",
    "lead": "CO₂-Energiezentralen verbinden Kälteerzeugung und Wärmenutzung. Wir betrachten beide Lastprofile, die verfügbaren Quellen und die benötigten Temperaturniveaus.",
    "image": "waermetauscher.webp",
    "sections": [
      [
        "Anwendungen",
        "Hotels, gewerbliche Gebäude, technische Prozesse und Energiezentralen mit zeitgleichem Wärme- und Kältebedarf."
      ],
      [
        "Systemauslegung",
        "Wärme- und Kälteleistung, Temperaturspreizungen, Betriebszeiten und hydraulische Schnittstellen."
      ],
      [
        "Integration",
        "Definierte Schnittstellen zur bauseitigen Hydraulik, Elektroinstallation und Gebäudeleittechnik."
      ]
    ]
  },
  "/fachpartner": {
    "title": "CO₂-Systempartner für TGA-Planer und Kältefachbetriebe",
    "desc": "B2B-Zusammenarbeit mit Planungsbüros, Kälteanlagenbauern, SHK- und TGA-Fachunternehmen.",
    "kicker": "Zusammenarbeit auf Augenhöhe",
    "heading": "Ihre Kunden bleiben Ihre Kunden.",
    "lead": "Sie planen oder realisieren ein CO₂-Projekt? Wir unterstützen Sie mit spezialisierter Maschinenauslegung und Anlagenlieferung. Sie behalten die Kundenbeziehung und die vereinbarte Projektverantwortung.",
    "sections": [
      [
        "Für Planungsbüros",
        "Technische Eckdaten, Auslegungsvorschläge, Schnittstellen und Unterstützung bei der Spezifikation."
      ],
      [
        "Für Kälte- und TGA-Fachbetriebe",
        "Projektbezogene Maschinenangebote und technische Abstimmung; Montage und lokale Gewerke durch den vereinbarten Fachbetrieb."
      ],
      [
        "Für Betreiber",
        "Abstimmung mit Ihrem Planer und Installationspartner, klare Leistungsabgrenzung und Angebote für die gelieferten Anlagen."
      ]
    ]
  },
  "/ueber-uns": {
    "title": "Über KLIMA-WP – Schweizer CO₂-Systemanbieter",
    "desc": "KLIMA-WP ist ein Schweizer Anbieter für CO₂-Wärme- und Kältetechnologie mit grenzüberschreitender B2B-Zusammenarbeit.",
    "kicker": "Schweizer Unternehmen",
    "heading": "Spezialisierte CO₂-Technik aus der Schweiz.",
    "lead": "KLIMA-WP konzentriert sich auf CO₂-Systeme für professionelle Wärme- und Kälteanwendungen. Vertragspartner ist das Schweizer Unternehmen – keine deutsche oder österreichische Niederlassung.",
    "sections": [
      [
        "Unser Schwerpunkt",
        "Projektbezogene Maschinenauswahl, technische Beratung und Anlagenlieferung."
      ],
      [
        "Grenzüberschreitende Zusammenarbeit",
        "Lieferung deutschlandweit und österreichweit nach Abstimmung von Lieferbedingungen, Liefertermin und Zuständigkeiten."
      ],
      [
        "Betreuung",
        "Inbetriebnahmeunterstützung, Fernüberwachung und Service für von uns gelieferte Anlagen nach Vereinbarung. Vor-Ort-Leistungen werden projektspezifisch geklärt."
      ]
    ]
  },
  "/co2/anfrage": {
    "title": "B2B-Projektanfrage für CO₂-Systeme",
    "desc": "Unverbindliche Projektanfrage für Unternehmen und Fachplaner in Deutschland und Österreich.",
    "kicker": "Projektanfrage · B2B",
    "heading": "Besprechen wir Ihr CO₂-Projekt.",
    "lead": "Senden Sie uns Ihre Projekt- und Kontaktdaten. Technische Angaben können Sie optional ergänzen."
  }
};


const knowledge = {
 "/wissen/hochtemperatur-waermepumpen": {
 title:"CO₂-Hochtemperatur-Wärmepumpen für Industrie und Gewerbe",
 desc:"Technische Auswahl von R744-Hochtemperatur-Wärmepumpen: Wärmequelle, Vorlauf, Rücklauf und Lastprofil.",
 kicker:"Fachwissen · Hochtemperatur",
 heading:"Wann eignet sich eine CO₂-Hochtemperatur-Wärmepumpe?",
 lead:"Entscheidend ist nicht nur die geforderte Vorlauftemperatur. Wärmequelle, Rücklauftemperatur, Temperaturspreizung und Betriebsstunden bestimmen, ob ein R744-System wirtschaftlich eingesetzt werden kann.",
 sections:[
 ["Temperaturniveau richtig bewerten","Im transkritischen CO₂-Prozess wird Wärme über einen Gaskühler abgegeben. Eine niedrige Wassereintrittstemperatur kann die Wärmeabgabe begünstigen. Hohe Vorlauftemperaturen allein sind kein Nachweis eines guten COP."],
 ["Warmwasser und Prozesswärme","Bei der Erwärmung kalten Wassers auf ein höheres Temperaturniveau kann eine große Spreizung gut zum Temperaturverlauf im Gaskühler passen. Bei Prozesswärme sind Rücklauf und zeitliches Lastprofil ebenso relevant."],
 ["Auslegung statt pauschaler Leistungsversprechen","Für ein belastbares Angebot benötigen wir die gewünschten Vor- und Rücklauftemperaturen, die Wärmequellentemperaturen, Heizleistung, Volumenströme und Betriebszeiten. Die erreichbare Temperatur und Effizienz sind anhand des gewählten Systems zu prüfen."],
 ["Wirtschaftlichkeit vergleichen","Vergleichen Sie Varianten am selben Betriebspunkt und über das erwartete Jahreslastprofil. Neben Verdichterstrom gehören Hilfsenergie, hydraulische Einbindung und Investitionskosten in die Betrachtung."]
 ],related:[["/co2-waermepumpen","CO₂-Großwärmepumpen"],["/wissen/abwaermenutzung","Industrielle Abwärmenutzung"]]
 },
 "/wissen/abwaermenutzung": {
 title:"Industrielle Abwärmenutzung mit CO₂-Wärmepumpen",
 desc:"Planungsgrundlagen für Abwärmenutzung und Prozesswärme mit industriellen R744-Wärmepumpen.",
 kicker:"Fachwissen · Abwärme",
 heading:"Abwärme als nutzbare Wärmequelle erschließen.",
 lead:"Abwärme aus technischen Prozessen, Kälteanlagen oder Kühlkreisläufen kann eine Wärmequelle für industrielle Wärmepumpen sein. Die zeitliche Verfügbarkeit und das Temperaturniveau entscheiden über den Nutzen.",
 sections:[
 ["Quelle erfassen","Ermitteln Sie Eintritts- und Austrittstemperatur, Medium, Volumenstrom, verfügbare Stunden sowie zulässige Abkühlung. Ein einzelner Nennbetriebspunkt reicht für eine Jahresbetrachtung nicht aus."],
 ["Wärmesenke definieren","Warmwasser, Prozesswärme oder ein Wärmenetz können unterschiedliche Vor- und Rücklauftemperaturen erfordern. Die Wärmesenke muss zeitlich und hydraulisch zur Quelle passen."],
 ["Wärme und Kälte gemeinsam betrachten","Bei zeitgleichem Bedarf kann die Kopplung von Kälteerzeugung und Wärmebereitstellung Vorteile bringen. Strombedarf und tatsächlich nutzbare Wärme sind gemeinsam zu bilanzieren, ohne die Wärmerückgewinnung doppelt anzurechnen."],
 ["Projekt vorbereiten","Für die Vorauswahl sind Lastprofile, Quell- und Senkentemperaturen, Leistung, bestehende Hydraulik und der gewünschte Lieferumfang besonders hilfreich."]
 ],related:[["/co2-energiezentralen","CO₂-Energiezentralen"],["/co2-waermepumpen","Industriewärmepumpen mit CO₂"]]
 },
 "/wissen/co2-kaltwassersaetze": {
 title:"CO₂-Kaltwassersätze und R744-Kältetechnik",
 desc:"Auslegung von CO₂-Kaltwassersätzen für Prozesskälte und Gebäudekühlung: Temperaturen, Medium, Lastprofil und Wärmerückgewinnung.",
 kicker:"Fachwissen · Kaltwasser",
 heading:"CO₂-Kaltwassersätze richtig spezifizieren.",
 lead:"Bei einem Kaltwassersatz mit R744 sind die Anforderungen des sekundären Kreislaufs ebenso entscheidend wie die Wärmeabgabe auf der Hochdruckseite.",
 sections:[
 ["Kälteleistung und Temperaturen","Spezifizieren Sie die benötigte Kälteleistung, Kaltwasser-Vor- und Rücklauf, das Medium und gegebenenfalls den Glykolanteil. Teillast und minimale Last sind für die Regelbarkeit relevant."],
 ["Wärmeabgabe","Klären Sie, ob die Wärme über Luft, Wasser oder eine nutzbare Wärmesenke abgeführt werden soll. Die Auslegungsbedingungen beeinflussen die Maschinenwahl und die Effizienz."],
 ["Aufstellung und Schnittstellen","Aufstellungsort, zulässige Abmessungen, Hydraulik, elektrische Versorgung und Regelungsschnittstellen gehören in die Projektdefinition. Sicherheitsanforderungen und Konformität sind für den konkreten Aufstellungsort zu prüfen."],
 ["Anlagenverfügbarkeit","Bei kritischen Anwendungen sollten Redundanz, Teillastverhalten, Wartungszugang und die Betriebsweise bei Ausfall eines Teilsystems bereits in der Ausschreibung geklärt sein."]
 ],related:[["/co2-kaelteanlagen","CO₂-Kälteanlagen"],["/co2-energiezentralen","Wärme und Kälte kombinieren"]]
 }
};
Object.assign(pages,knowledge,{
 "/wissen": {title:"CO₂-Fachwissen für TGA-Planer und Kältefachbetriebe",desc:"Planungswissen zu Hochtemperatur-Wärmepumpen, industrieller Abwärmenutzung und CO₂-Kaltwassersätzen.",kicker:"CO₂-Fachwissen",heading:"Planungswissen für professionelle CO₂-Projekte.",lead:"Technische Grundlagen und relevante Auslegungsdaten für die Auswahl von CO₂-Wärmepumpen und Kälteanlagen."}
});
const marketCopy={
 de:{role:"TGA-Planungsbüros, Kälteanlagenbauer und SHK-Fachbetriebe",coverage:"Lieferung deutschlandweit · Auch nach Österreich",delivery:"Lieferung an den deutschen Projektstandort",location:"Deutschland"},
 at:{role:"HKLS-Planungsbüros, Kälte- und Klimatechnikbetriebe sowie Installationsunternehmen",coverage:"Lieferung österreichweit · Auch nach Deutschland",delivery:"Lieferung an den österreichischen Projektstandort",location:"Österreich"}
};

const sharedCss=":root{color-scheme:light;--navy:#0B2534;--blue:#146A8B;--cyan:#82E9FF;--ink:#132E3B;--muted:#49616d;--line:#cbd7de;--surface:#F3F6F8;--gutter:clamp(20px,4vw,48px);--max:1240px}*,*::before,*::after{box-sizing:border-box}html{scroll-padding-top:96px}body{margin:0;color:var(--ink);background:#fff;font:400 1rem/1.6 Inter,system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif}a{color:var(--blue);text-underline-offset:.2em}a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid var(--blue);outline-offset:4px}.wrap{width:min(calc(100% - 2 * var(--gutter)),var(--max));margin-inline:auto}.narrow{max-width:790px}.header{position:sticky;top:0;z-index:20;background:var(--navy);color:#fff;border-bottom:1px solid #ffffff20}.head{display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:84px;padding-block:12px}.brand{flex-shrink:0;display:block}.brand img{display:block;width:190px;max-width:100%;height:auto}.nav{display:flex;align-items:center;justify-content:flex-end;gap:clamp(12px,1.4vw,22px)}.nav a:not(.button){color:white;text-decoration:none;font-size:.9rem;font-weight:600;white-space:nowrap;min-height:44px;display:inline-flex;align-items:center}.nav a:hover,.nav a[aria-current]{text-decoration:underline;text-underline-offset:6px}.nav a[aria-current]{color:var(--cyan)}.mobile-menu{display:none}.header :focus-visible,.dark :focus-visible,.hero :focus-visible,footer :focus-visible{outline-color:var(--cyan)}.button{display:inline-flex;min-height:50px;align-items:center;justify-content:center;gap:8px;background:var(--blue);color:white;border:1px solid transparent;border-radius:6px;padding:12px 20px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer;white-space:nowrap}.button:hover{background:#0e526e}.button:disabled{opacity:.45;cursor:not-allowed}.hero,.dark{background:var(--navy);color:white}.hero{padding-block:clamp(38px,6vw,76px)}.hero h1{font-size:clamp(2.125rem,4.6vw,3.65rem);line-height:1.08;letter-spacing:-.035em;max-width:23ch;margin:0 0 18px}.lead{max-width:64ch;font-size:clamp(1.05rem,1.7vw,1.25rem);color:#e3edf2;margin:0 0 20px}.eyebrow{font-size:.8125rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;margin:0 0 12px;color:var(--blue)}.hero .eyebrow{color:var(--cyan)}.coverage{font-weight:600;font-size:.92rem;color:#d2e3eb;margin:20px 0 24px}.section{padding-block:clamp(36px,5vw,68px)}.pale{background:var(--surface)}h2,h3{line-height:1.2;letter-spacing:-.025em;margin:0 0 14px}h2{font-size:clamp(1.5rem,3vw,2.25rem)}h3{font-size:clamp(1.2rem,2vw,1.5rem)}p{margin:0 0 16px;max-width:72ch}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,3vw,36px);margin-top:24px}.tile{display:flex;flex-direction:column;min-width:0;text-decoration:none;color:var(--ink)}.tile img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:4px;display:block;margin-bottom:17px}.tile div{display:flex;flex-direction:column;flex:1}.tile p{color:var(--muted)}.tile strong{color:var(--blue);margin-top:auto}.tile:hover strong{text-decoration:underline}.split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(26px,6vw,84px);align-items:start}.plant{width:100%;max-height:500px;object-fit:cover;border-radius:4px}article{margin-bottom:28px}.callout{padding:25px;background:var(--surface);border-radius:6px}.pale ol{padding-left:24px;margin:0}.pale li{padding:0 0 12px 5px;margin-bottom:12px;border-bottom:1px solid var(--line)}footer{background:var(--navy);color:#d2e3eb;border-top:1px solid #ffffff20;padding:38px 0}.foot{display:flex;justify-content:space-between;gap:22px;flex-wrap:wrap}.foot a{color:#d2e3eb;display:inline-block;margin-right:14px;font-size:.94rem}.foot strong{color:#fff}.foot p{margin:12px 0 0}.legal{white-space:pre-wrap;overflow-wrap:anywhere}.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}form label{display:block;font-weight:600;margin:10px 0}form input:not([type=checkbox]),form select,form textarea{width:100%;padding:11px;border:1px solid #aabfc2;border-radius:4px;font:inherit;background:white;color:var(--ink)}form small{display:block;font-weight:400}form details{border:1px solid var(--line);border-radius:6px;padding:15px;margin:18px 0}form summary{cursor:pointer;font-weight:700}.check{font-weight:400;display:block}.notice{background:var(--surface);padding:13px}.skip{position:absolute;left:16px;top:8px;transform:translateY(-200%);z-index:100;background:#fff;padding:12px}.skip:focus{transform:none}@media(max-width:1250px){.desktop-nav{display:none}.head{min-height:72px;position:relative}.brand img{width:180px}.mobile-menu{display:block}.mobile-menu summary{display:flex;align-items:center;gap:10px;border:1px solid #ffffff60;border-radius:6px;padding:8px 12px;min-height:44px;cursor:pointer;font-weight:600;list-style:none}.mobile-menu summary::-webkit-details-marker{display:none}.mobile-menu .nav{position:absolute;top:100%;left:calc(-1 * var(--gutter));right:calc(-1 * var(--gutter));padding:14px var(--gutter) 22px;background:var(--navy);border-top:1px solid #ffffff20;display:flex;align-items:stretch;flex-direction:column;gap:4px;max-height:calc(100dvh - 85px);overflow:auto}.mobile-menu .nav .button{align-self:flex-start}.mobile-menu:not([open]) .nav{display:none}}@media(max-width:760px){.grid,.split,.fields{grid-template-columns:minmax(0,1fr);gap:20px}.tile{padding-bottom:20px;border-bottom:1px solid var(--line)}.tile:last-child{padding-bottom:0;border:0}.tile img{aspect-ratio:16/9;margin-bottom:12px}.brand img{width:164px}.head{min-height:68px}.hero .button{width:100%;white-space:normal}}";


const heatSources=[
 ["air","Außenluft","Ambient air","Winterbetrieb, Abtauung und verfügbare Leistung am Auslegungspunkt.","Winter capacity, defrost and performance at the design ambient temperature.","Aussenluft"],
 ["water","Wasser / Sole","Water / brine","Quellentemperaturen, Medium, Volumenstrom und zulässige Abkühlung.","Source temperatures, fluid, flow and permissible cooling.","Wasser/Sole"],
 ["waste","Abwärme","Waste heat","Nutzbare Abwärme aus Kühlkreisläufen und technischen Prozessen; zeitliche Verfügbarkeit prüfen.","Recoverable heat from cooling circuits and technical processes; assess operating hours.","Prozessabwärme"]
];
const heatUses=[
 ["process","Prozesswärme","Process heat","Temperaturprofil, Lastwechsel und Betriebsstunden.","Temperature profile, load changes and operating hours.","Prozesswärme"],
 ["hotwater","Warmwasser","Commercial hot water","Kaltwassereintritt, Warmwassertemperatur und Spitzenbedarf.","Cold water inlet, hot water temperature and peak demand.","Brauchwarmwasser"],
 ["building","Gebäudewärme","Building heating","Heizkurve, Rücklauf und Teillastbetrieb.","Heating curve, return water and part-load operation.","Gebäudeheizung"],
 ["network","Wärmenetze","District heating","Netztemperaturen, Grundlast, Spitzenlast und Redundanz.","Network temperatures, base load, peak load and redundancy.","Fernwärme"]
];
function heatPreset(params,en){
 const source=heatSources.find(x=>x[0]===params?.get("source")),app=heatUses.find(x=>x[0]===params?.get("application"));
 return {source:source?(en?source[2]:source[5]):"",app:app?(en?app[2]:app[5]):"",system:["HEAT","COOL","CHILL","ENERGY","OPEN"].includes(params?.get("system"))?params.get("system"):""};
}
function heatProduct(en,market,preview=false){
 const t=(de,eng)=>en?eng:de;
 const enquiry=(key,value)=> (en?"/request-quotation":"/co2/anfrage")+"?system=HEAT&"+key+"="+value+(preview?"&market="+market:"");
 const tiles=(items,key)=>items.map(([id,de,eng,dd,ed])=>`<a class="heat-choice" href="${esc(enquiry(key,id))}"><h3>${t(de,eng)}</h3><p>${t(dd,ed)}</p><strong>${t("Für Projekt auswählen","Select for enquiry")} ↗</strong></a>`).join("");
 return `<section class="section" id="heat-selection"><div class="wrap"><p class="eyebrow">${t("Anlagenkonzepte","System concepts")}</p><h2>${t("Welche Wärmequelle steht zur Verfügung?","What heat source is available?")}</h2><p>${t("Wir selektieren die Anlage am konkreten Betriebspunkt. Wählen Sie eine Wärmequelle, um Ihre Anfrage vorzubereiten.","Equipment is selected for your actual operating conditions. Choose a heat source to start your enquiry.")}</p><div class="grid">${tiles(heatSources,"source")}</div><p class="heat-note">${t("Keine festen Modellreihen oder garantierten Leistungswerte: Die Auswahl erfolgt projektspezifisch.","These are application concepts, not fixed model ranges or guaranteed performance ratings.")}</p></div></section>
 <section class="section pale"><div class="wrap"><p class="eyebrow">${t("Anwendungen","Applications")}</p><h2>${t("Wofür benötigen Sie Wärme?","What do you need heat for?")}</h2><div class="heat-four">${tiles(heatUses,"application")}</div></div></section>
 <section class="section"><div class="wrap split"><div><p class="eyebrow">R744 · ${t("Technisches Profil","Technical profile")}</p><h2>${t("Die Anlage passend zum Betriebspunkt.","The right system for your operating point.")}</h2><p>${t("CO₂ ist ein natürliches, nicht brennbares Kältemittel der Sicherheitsklasse A1. Der transkritische Prozess kann insbesondere bei geeigneten Wassereintrittstemperaturen und großen Temperaturspreizungen Vorteile bieten. Hochdruck, Verdampfung und Regelung werden projektspezifisch betrachtet.","CO₂ is a natural, non-flammable A1 refrigerant. Transcritical operation can be advantageous with suitable water inlet temperatures and large water temperature differences. High-side pressure, evaporation and controls are assessed for each project.")}</p><dl class="heat-spec"><dt>${t("Kältemittel","Refrigerant")}</dt><dd>R744 (CO₂)</dd><dt>${t("Heizleistung / Temperaturen","Capacity / temperatures")}</dt><dd>${t("Selektion am Betriebspunkt","Selected at design conditions")}</dd><dt>${t("Hydraulik und Regelung","Hydraulics and controls")}</dt><dd>${t("Definierte Schnittstellen","Defined interfaces")}</dd><dt>${t("Aufstellung / Redundanz","Installation / redundancy")}</dt><dd>${t("Nach Projektanforderung","Project-specific")}</dd></dl></div><img class="plant" src="/assets/anlage.webp" alt="${t("Technik einer CO₂-Anlage","CO₂ equipment technology")}" loading="lazy"></div></section>
 <section class="section pale"><div class="wrap"><p class="eyebrow">${t("Planungsgrundlagen","Engineering fundamentals")}</p><h2>${t("Temperaturen, Energie und Hydraulik","Temperatures, energy and hydraulics")}</h2><div class="heat-four"><article><h3>${t("Wärmequelle","Heat source")}</h3><p>${t("Temperaturbereich, verfügbare Entzugsleistung, Medium und Volumenstrom.","Temperature range, available source capacity, fluid and flow.")}</p></article><article><h3>${t("Wärmesenke","Heat sink")}</h3><p>${t("Vorlauf, Rücklauf und Leistung gemeinsam bewerten. Ein tiefer Rücklauf kann den CO₂-Prozess begünstigen.","Assess supply, return and capacity together. A low return temperature may benefit the CO₂ cycle.")}</p></article><article><h3>${t("Lastprofil","Load profile")}</h3><p>${t("Grundlast, Spitzenlast, Teillast, Speicher und Redundanz berücksichtigen.","Consider base load, peak load, part load, storage and redundancy.")}</p></article><article><h3>${t("Schnittstellen","Interfaces")}</h3><p>${t("Hydraulik, Elektroversorgung, Leittechnik und lokale Sicherheitsanforderungen abstimmen.","Coordinate hydraulics, electrical supply, controls and local safety requirements.")}</p></article></div>
 <div class="split heat-examples"><article class="heat-choice"><p class="eyebrow">${t("Hydraulik · Rechenbeispiel","Hydraulics · illustrative example")}</p><h3>${t("500 kW Heizleistung","500 kW heating capacity")}</h3><dl class="heat-spec"><dt>70/60 °C · ΔT 10 K</dt><dd><strong>${t("43,0","43.0")} m³/h</strong></dd><dt>70/40 °C · ΔT 30 K</dt><dd><strong>${t("14,3","14.3")} m³/h</strong></dd></dl><p class="heat-note">${t("Wasserrechnung mit 1,163 kWh/(m³·K). Kein COP-Nachweis und keine Empfehlung zur Änderung bestehender Systeme.","Water calculation using 1.163 kWh/(m³·K). This does not establish COP or recommend modifying an existing system.")}</p></article>
 <article class="heat-choice"><p class="eyebrow">${t("Energie · Rechenbeispiel","Energy · illustrative example")}</p><h3>${t("1.500","1,500")} MWh ${t("Nutzwärme pro Jahr","useful heat per year")}</h3><p>500 kW × ${t("3.000","3,000")} h</p><dl class="heat-spec"><dt>${t("Angenommene System-JAZ 3,0","Assumed seasonal system COP 3.0")}</dt><dd><strong>500 MWh</strong> ${t("Strom","electricity")}</dd><dt>${t("Kessel · Jahresnutzungsgrad 90 %","Boiler · seasonal efficiency 90%")}</dt><dd><strong>${t("1.667","1,667")} MWh</strong> ${t("Brennstoff","fuel")}</dd></dl><p class="heat-note">${t("Illustrative Annahmen, keine Leistungszusage. Kostenvergleich mit lokalen Energiepreisen, Investition, Wartung und Leistungstarifen separat erstellen.","Illustrative assumptions, not a performance promise. Compare costs using local tariffs, capital costs, maintenance and demand charges separately.")}</p></article></div></div></section>
 <section class="section"><div class="wrap split"><div><p class="eyebrow">${t("Engineering und Lieferung","Engineering & supply")}</p><h2>${t("Klare technische Leistungsabgrenzung.","Clearly defined scope of supply.")}</h2><p>${t("Maschinenselektion, vereinbarte technische Daten und Dokumentation, abgestimmte hydraulische, elektrische und regelungstechnische Schnittstellen. Lieferung und Inbetriebnahmeunterstützung nach Projektvereinbarung. Lokale Montage und Einhaltung der standortbezogenen Anforderungen durch die zuständigen Projektpartner.","Equipment selection, agreed technical data and documentation, coordinated hydraulic, electrical and control interfaces. Delivery and commissioning support by agreement. Local installation and site-specific compliance remain with the responsible project parties.")}</p></div><div class="heat-choice"><h3>${t("Ihre Anlage konkret auslegen","Prepare your project")}</h3><p>${t("Für eine erste Auswahl genügen Heizleistung, Vorlauf, Rücklauf, Wärmequelle und Standort. Fehlende Angaben klären wir gemeinsam.","Heating capacity, supply and return temperatures, heat source and destination are sufficient to start. We can clarify missing information together.")}</p><a class="button" href="${esc(enquiry("source",""))}">${t("Projekt anfragen","Request a quotation")} ↗</a></div></div></section>`;
}
const heatCss=".heat-choice{display:block;border:1px solid var(--line);border-radius:6px;padding:22px;background:#fff;color:var(--ink);text-decoration:none;overflow-wrap:anywhere}.heat-choice strong{color:var(--blue)}a.heat-choice:hover{border-color:var(--blue);box-shadow:0 3px 12px #132e3b12}.heat-four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-top:22px}.heat-four article{margin:0}.heat-note{font-size:.875rem;color:var(--muted);margin:16px 0 0}.heat-spec{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0;margin:20px 0}.heat-spec dt,.heat-spec dd{padding:10px 0;margin:0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.heat-spec dd{text-align:right}.heat-examples{margin-top:28px;gap:22px}.heat-examples article{margin:0}@media(max-width:1000px){.heat-four{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.heat-four{grid-template-columns:minmax(0,1fr)}.heat-choice{padding:17px}.heat-spec{grid-template-columns:1fr}.heat-spec dt{border:0;padding-bottom:0}.heat-spec dd{text-align:left;padding-top:4px}}";


const systemDetails={
 "/co2-kaelteanlagen":{
  label:"Anlagenkonzepte",heading:"Welche Kälteversorgung benötigen Sie?",
  choices:[
   ["Direktverdampfung","Verdichterverbund für definierte Verdampfungstemperaturen. Normal- und Tiefkühlkreise sowie Teillast und Redundanz projektbezogen auslegen.","COOL"],
   ["Kaltwasser","R744-Kaltwassersatz für einen sekundären Wasserkreislauf. Leistung, Vor- und Rücklauf sowie Mindestvolumenstrom abstimmen.","CHILL"],
   ["Sole / Glykol","Kälteversorgung über einen frostsicheren Sekundärkreis. Medium, Konzentration, Viskosität und Wärmetauscher berücksichtigen.","CHILL"]
  ],
  profile:[["Kältemittel","R744 (CO₂)"],["Kälteleistung","Am vereinbarten Betriebspunkt"],["Wärmeabgabe","Luft, Wasser oder nutzbare Wärmesenke"],["Aufstellung / Redundanz","Projektbezogen"]],
  engineering:"Kältebedarf und Wärmeabgabe gemeinsam auslegen.",
  points:[["Kälteverbraucher","Leistungsbedarf, Verdampfung oder Medientemperaturen und zulässige Temperaturschwankungen."],["Wärmeabgabe","Umgebungstemperatur oder Kühlwasserprofil, verfügbare Wärmesenke und Betriebsgrenzen."],["Betriebsprofil","Minimale Last, Lastspitzen, Abtauung und Anforderungen an die Anlagenverfügbarkeit."]],
  exampleTitle:"100 kW Kaltwasserleistung",exampleIntro:"Vereinfachte Wasserrechnung für 6/12 °C gegenüber 6/9 °C.",
  numbers:[["6/12 °C · ΔT 6 K","14,3 m³/h"],["6/9 °C · ΔT 3 K","28,7 m³/h"]],
  note:"Berechnung mit 1,163 kWh/(m³·K). Für Sole und Glykol sind die tatsächlichen Stoffwerte zu verwenden. Kein Nachweis einer Leistungszahl.",
  checklist:"Kälteleistung, Verdampfungstemperatur oder Kaltwasser-Vor- und Rücklauf, Medium, Wärmeabgabe und Standort.",
  links:[["/wissen/co2-kaltwassersaetze","Kaltwassersätze richtig spezifizieren"],["/co2-energiezentralen","Wärmerückgewinnung und Energiezentralen"]],
  system:"CHILL",image:"anlage.webp"
 },
 "/co2-energiezentralen":{
  label:"Systemkonzepte",heading:"Wärme und Kälte sinnvoll verbinden.",
  choices:[
   ["Gleichzeitiger Bedarf","Kälte bereitstellen und die anfallende Wärme bei passendem Temperaturniveau nutzen.","ENERGY"],
   ["Wärmerückgewinnung","Nutzbare Abwärme aus der Kälteerzeugung für Warmwasser, Prozesswärme oder Gebäudewärme einsetzen.","ENERGY"],
   ["Wärme- oder kältegeführter Betrieb","Unterschiedliche Lastprofile und Betriebsprioritäten mit Speicher, alternativer Wärmeabgabe oder zusätzlicher Quelle berücksichtigen.","ENERGY"]
  ],
  profile:[["Kältemittel","R744 (CO₂)"],["Nutzleistungen","Wärme und Kälte an definierten Betriebspunkten"],["Wärmesenke / Quelle","Nach Temperatur und Verfügbarkeit"],["Regelung","Abgestimmte Betriebsprioritäten"]],
  engineering:"Die Nutzbarkeit beider Energieströme entscheidet.",
  points:[["Zeitgleiche Lasten","Wärme- und Kältelastprofile sowie saisonale Abweichungen erfassen."],["Temperaturniveaus","Wärmesenke und Kälteverbraucher bestimmen die geeigneten Betriebspunkte."],["Systemgrenzen","Speicher, Notkühlung, zusätzliche Wärmequellen und Hilfsenergie berücksichtigen."]],
  exampleTitle:"100 kW Kälte + 35 kW Verdichterleistung",exampleIntro:"Vereinfachte stationäre Energiebilanz eines Kältekreislaufs.",
  numbers:[["Kälteleistung Q₀","100 kW"],["Verdichterleistung an das Kältemittel","35 kW"],["Wärmeabgabe Qc","135 kW"]],
  note:"Idealisierte Bilanz ohne Wärmeverluste. Die nutzbare Wärme hängt von Temperaturniveau und tatsächlichem Bedarf ab; elektrische Hilfsenergie ist separat zu bilanzieren.",
  checklist:"Wärme- und Kälteleistung, Vor- und Rücklauftemperaturen beider Kreise, Betriebszeiten, Lastprofile, Redundanz und Standort.",
  links:[["/wissen/abwaermenutzung","Abwärmenutzung vertiefen"],["/co2-kaelteanlagen","Kälteanlagen"],["/co2-waermepumpen","Grosswärmepumpen"]],
  system:"ENERGY",image:"waermetauscher.webp"
 },
 "/high-temperature-heat-pumps":{
  label:"Applications",heading:"Where is high-temperature heat needed?",
  choices:[
   ["Process heat","Define the actual process temperature range, water return and hours of operation.","process"],
   ["Commercial hot water","Assess incoming cold water, storage and peak demand.","hotwater"],
   ["District heating","Match the required network temperatures and load profile.","network"]
  ],
  profile:[["Refrigerant","R744 (CO₂)"],["Heating capacity","Selected at agreed design conditions"],["Supply temperature","Confirmed for the selected equipment"],["Water return","Essential for performance assessment"]],
  engineering:"Evaluate the complete temperature profile.",
  points:[["Gas cooler","In transcritical operation, CO₂ rejects heat with a falling temperature. A suitable water temperature profile can help match the heat transfer process."],["Temperature lift","Assess source conditions, water inlet and outlet temperatures and heating capacity together."],["Annual performance","Compare actual load points, auxiliary electricity, storage and operating hours rather than a single COP."]],
  exampleTitle:"500 kW heating capacity",exampleIntro:"Illustrative water-flow comparison for two heating water temperature profiles.",
  numbers:[["90/60 °C · ΔT 30 K","14.3 m³/h"],["90/30 °C · ΔT 60 K","7.2 m³/h"]],
  note:"Simplified water calculation using 1.163 kWh/(m³·K). These temperatures are hypothetical system requirements, not equipment ratings or guaranteed achievable temperatures. No COP conclusion follows from this calculation.",
  checklist:"Heating capacity, supply and return temperatures, heat source, operating hours, project destination and required interfaces.",
  links:[["/industrial-heat-pumps","Industrial heat pump concepts"],["/waste-heat-recovery","Waste heat recovery"],["/engineering-supply","Engineering and equipment supply"]],
  system:"HEAT",image:"waermetauscher.webp"
 },
 "/waste-heat-recovery":{
  label:"Heat sources and applications",heading:"Match available heat to a real demand.",
  choices:[
   ["Industrial process heat","Recover available heat from suitable process cooling circuits and assess its compatibility with the heat pump.","process"],
   ["Commercial hot water","Use suitable recovered heat to meet hot water demand where source and sink profiles align.","hotwater"],
   ["District heating","Assess source availability against network demand, temperature levels and integration requirements.","network"]
  ],
  profile:[["Refrigerant","R744 (CO₂)"],["Source","Available waste heat, assessed by project"],["Source capacity","Temperature, flow and operating hours"],["Useful heat","Confirmed at agreed operating conditions"]],
  engineering:"Define the source before selecting the heat pump.",
  points:[["Source survey","Record inlet and outlet temperatures, fluid, available flow, permissible cooling and variability."],["Heat demand","Identify usable heat, required water temperatures and the timing of demand."],["Integration","Assess bypasses, existing cooling functions, storage, backup heat and controls. Avoid double counting recovered energy."]],
  exampleTitle:"300 kW source heat + 100 kW cycle input",exampleIntro:"Illustrative steady-state heat pump energy balance.",
  numbers:[["Heat extracted from source","300 kW"],["Work transferred to refrigerant","100 kW"],["Heat rejected to sink","400 kW"]],
  note:"Idealised cycle balance without heat losses. This is not an equipment rating or guaranteed electrical COP; motor losses and auxiliary electricity affect system performance.",
  checklist:"Source inlet and outlet temperatures, available flow, medium, heating demand, operating hours and destination.",
  links:[["/industrial-heat-pumps","Industrial heat pumps"],["/high-temperature-heat-pumps","High-temperature heat pumps"],["/engineering-supply","Engineering and supply"]],
  system:"HEAT",image:"anlage.webp"
 }
};
function systemProduct(path,market,preview=false){
 const d=systemDetails[path],en=market==="com";
 const t=(de,eng)=>en?eng:de;
 const q=(value,concept)=>en?"/request-quotation?system=HEAT&"+(path==="/waste-heat-recovery"?"source=waste&":"")+"application="+value+(preview?"&market=com":""):"/co2/anfrage?system="+value+(concept?"&concept="+concept:"");
 const link=p=>p+(en&&preview?"?market=com":"");
 const pairs=items=>items.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
 return `<section class="section"><div class="wrap"><p class="eyebrow">${d.label}</p><h2>${d.heading}</h2><div class="grid">${d.choices.map(([h,p,v],i)=>`<a class="heat-choice" href="${esc(q(v,path==="/co2-kaelteanlagen"?["direct","water","brine"][i]:["simultaneous","recovery","priority"][i]))}"><h3>${h}</h3><p>${p}</p><strong>${t("Für Projekt auswählen","Select for enquiry")} ↗</strong></a>`).join("")}</div><p class="heat-note">${t("Anlagenkonzepte, keine festen Modellreihen. Die konkreten Leistungsdaten werden für den jeweiligen Betriebspunkt bestätigt.","Application concepts, not fixed model ranges. Equipment performance is confirmed for the agreed operating conditions.")}</p></div></section>
 <section class="section pale"><div class="wrap split"><div><p class="eyebrow">R744 · ${t("Technisches Profil","Technical profile")}</p><h2>${d.engineering}</h2><dl class="heat-spec">${pairs(d.profile)}</dl></div><img class="plant" src="/assets/${d.image}" alt="${t("CO₂-Anlagentechnik","CO₂ equipment technology")}" loading="lazy"></div></section>
 <section class="section"><div class="wrap"><h2>${t("Planungsgrundlagen","Engineering fundamentals")}</h2><div class="grid">${d.points.map(([h,p])=>`<article><h3>${h}</h3><p>${p}</p></article>`).join("")}</div><div class="split heat-examples"><article class="heat-choice"><p class="eyebrow">${t("Rechenbeispiel","Illustrative calculation")}</p><h3>${d.exampleTitle}</h3><p>${d.exampleIntro}</p><dl class="heat-spec">${pairs(d.numbers)}</dl><p class="heat-note">${d.note}</p></article><article class="heat-choice"><h3>${t("Ihr Projekt vorbereiten","Prepare your project")}</h3><p>${d.checklist}</p><p>${t("Fehlende Daten klären wir gemeinsam. Lieferumfang, Schnittstellen und Inbetriebnahmeunterstützung werden projektspezifisch vereinbart.","We can clarify missing data together. Scope, interfaces and commissioning support are agreed for each project.")}</p><a class="button" href="${esc(en?"/request-quotation?system=HEAT"+(path==="/waste-heat-recovery"?"&source=waste":"")+(preview?"&market=com":""):q(d.system))}">${t("Projekt anfragen","Request a quotation")} ↗</a></article></div></div></section>
 <section class="section pale"><div class="wrap"><h2>${t("Passende Systeme und Fachinformationen","Related systems and engineering information")}</h2>${d.links.map(([p,h])=>`<p><a href="${esc(link(p))}">${h} ↗</a></p>`).join("")}</div></section>`;
}


const planningPagesDe={
 "/planungsrechner":{title:"Planungsrechner für CO₂-Wärme und Kälte",desc:"Kostenlose Rechner für Wasservolumenstrom, Jahresenergiekosten und Wärmerückgewinnung.",kicker:"Planungswerkzeuge · KLIMA-WP",heading:"Planungsrechner für Fachplaner.",lead:"Berechnen Sie hydraulische Größen, Energiekosten und nutzbare Abwärme. Kostenlos, ohne Anmeldung."},
 "/projektcheckliste":{title:"Projektcheckliste für CO₂-Großanlagen",desc:"Technische Projektangaben für Wärmepumpen, Kälteanlagen und Energiezentralen strukturiert erfassen.",kicker:"Projektwerkzeuge · KLIMA-WP",heading:"Ihre CO₂-Projektcheckliste.",lead:"Erfassen Sie die wesentlichen technischen Angaben für die Maschinenauswahl. Unbekannte Werte bleiben offen."}
};
Object.assign(pages,planningPagesDe);
const planningPagesEn={
 "/engineering-calculators":{title:"Heat Pump Engineering Calculators",heading:"Engineering calculators for heat pump projects.",kicker:"Engineering tools · KLIMA-WP",lead:"Estimate water flow, annual energy costs and recoverable heat. Free to use, no account required."},
 "/project-checklist":{title:"Industrial Heat Pump Project Checklist",heading:"Prepare your industrial heat pump project.",kicker:"Project tools · KLIMA-WP",lead:"Collect the technical inputs needed for equipment selection. Leave unknown values blank."}
};
function planningLinks(en,preview=false){
 const suffix=en&&preview?"?market=com":"",calc=en?"/engineering-calculators":"/planungsrechner",check=en?"/project-checklist":"/projektcheckliste";
 return `<section class="section pale"><div class="wrap"><p class="eyebrow">${en?"Engineering tools":"Für Fachplaner"}</p><h2>${en?"Prepare your project with our planning tools.":"Planungswerkzeuge für Ihr CO₂-Projekt."}</h2><div class="grid"><a class="heat-choice" href="${calc+suffix}"><h3>${en?"Engineering calculators":"Technische Rechner"}</h3><p>${en?"Water flow, annual energy costs and recoverable heat.":"Wasservolumenstrom, Jahresenergiekosten und Wärmerückgewinnung."}</p><strong>${en?"Calculate":"Berechnen"} ↗</strong></a><a class="heat-choice" href="${check+suffix}"><h3>${en?"Project checklist":"Projektcheckliste"}</h3><p>${en?"Collect project requirements and print or save as PDF.":"Technische Anforderungen erfassen, drucken oder als PDF speichern."}</p><strong>${en?"Open checklist":"Checkliste öffnen"} ↗</strong></a><a class="heat-choice" href="https://klima-wp.ch/co2-planungsrechner"><h3>${en?"CO₂ preliminary planning (German)":"CO₂-Vorplanung (Schweiz)"}</h3><p>${en?"Swiss website: German-language preliminary assessment. Verify applicable local requirements separately.":"Geführte Vorplanung auf unserer Schweizer Website. Lokale Anforderungen separat prüfen."}</p><strong>${en?"Open Swiss tool":"Schweizer Tool öffnen"} ↗</strong></a></div></div></section>`;
}
function planningCalculators(en,preview=false){
 const t=(de,eng)=>en?eng:de;
 const currency=en?'<label>Currency<select name="currency"><option>EUR</option><option>USD</option><option>GBP</option><option>CHF</option><option>CAD</option><option>AUD</option><option>Other</option></select></label>':'<input type="hidden" name="currency" value="EUR">';
 const field=(name,label,value,min,max)=>`<label>${label}<input required type="number" name="${name}" value="${value}" min="${min}" max="${max}" step="any"></label>`;
 const card=(id,title,intro,fields,note)=>`<section class="heat-choice calc-card" id="${id}"><h2>${title}</h2><p>${intro}</p><form data-calculator="${id}" method="dialog"><div class="fields">${fields}</div><button class="button" type="submit">${t("Berechnen","Calculate")}</button><div class="calc-result" aria-live="polite" role="status"></div></form><p class="heat-note">${note}</p></section>`;
 return `<section class="section"><div class="wrap calc-stack">${card("volume",t("01 · Wasser-Volumenstrom","01 · Water flow"),t("Wärme- oder Kälteleistung und positive Temperaturspreizung eingeben.","Enter heating or cooling capacity and a positive water temperature difference."),field("power",t("Leistung (kW)","Capacity (kW)"),500,0.01,100000)+field("delta",t("Temperaturspreizung (K)","Temperature difference (K)"),20,0.1,100),t("V = 3,6 × P / (4,18 × ΔT) in m³/h. Wasser: 1.000 kg/m³, 4,18 kJ/(kg·K). Für Sole/Glykol gelten andere Stoffwerte. Mindestvolumenstrom und Druckverlust separat prüfen.","V = 3.6 × P / (4.18 × ΔT) in m³/h. Water: 1,000 kg/m³, 4.18 kJ/(kg·K). Brine/glycol require different fluid properties. Check minimum flow and pressure losses separately."))}
 ${card("energy",t("02 · Jahresenergiekosten","02 · Annual energy costs"),t("Vergleich von Wärmepumpe und Heizkessel bei identischer Nutzwärme. Die Vorgaben sind frei änderbare Rechenannahmen, keine aktuellen Marktpreise.","Compare a heat pump and a boiler at the same annual useful heat. Defaults are editable illustrative assumptions, not current market prices."),currency+field("heat",t("Nutzwärme (MWh/a)","Useful heat (MWh/year)"),1500,0.01,10000000)+field("spf",t("System-Jahresarbeitszahl","Seasonal system COP"),3,0.1,15)+field("electricity",t("Strompreis (EUR/kWh)","Electricity price (currency/kWh)"),0.2,0,10000)+field("efficiency",t("Kessel-Jahresnutzungsgrad (%)","Seasonal boiler efficiency (%)"),90,1,100)+field("fuel",t("Brennstoffpreis (EUR/kWh)","Fuel price (currency/kWh)"),0.09,0,10000),t("Gleiche Brennstoff-Bezugsbasis verwenden. Keine vollständige Wirtschaftlichkeit: Investition, Wartung, Leistungstarife, Spitzenlast, Finanzierung und Quellenerschließung fehlen. Die JAZ ist eine Eingabe, keine Produkteigenschaft.","Use a consistent fuel energy basis. This is not a full economic assessment: capital, maintenance, demand charges, peak heating, finance and source development are excluded. Seasonal COP is an input, not a product rating."))}
 ${card("recovery",t("03 · Wärmerückgewinnung","03 · Heat recovery"),t("Vereinfachte stationäre Energiebilanz des Kältekreises.","Simplified steady-state refrigerant cycle energy balance."),field("cooling",t("Kälteleistung (kW)","Cooling capacity (kW)"),300,0,100000)+field("compressor",t("Dem Kältemittel zugeführte Verdichterleistung (kW)","Compressor work transferred to refrigerant (kW)"),100,0,100000)+field("fraction",t("Nutzbarer Wärmeanteil (%)","Usable heat fraction (%)"),75,0,100)+field("hours",t("Stunden am Betriebspunkt (h/a)","Hours at this operating point (h/year)"),2000,0,8760),t("Nutzwärme = (Kälteleistung + Verdichterleistung) × Nutzungsanteil. Vernachlässigt Verluste und setzt zeitgleich geeigneten Bedarf voraus. Keine Aussage zur erreichbaren Temperatur oder zum zusätzlichen Strombedarf.","Useful heat = (cooling capacity + compressor work) × usable fraction. Neglects losses and assumes simultaneous suitable heat demand. Does not establish achievable temperature or additional electricity use."))}
 <noscript>${t("Die Rechner benötigen JavaScript. Die Formeln und Hinweise bleiben lesbar.","JavaScript is required for interactive calculations. The formulas and notes remain available.")}</noscript></div></section>`;
}
function planningChecklist(en,preview=false){
 const t=(de,eng)=>en?eng:de,groups=[
 ["Projekt und Anwendung","Project and application",[["Projekt / Standort","Project / destination"],["Neuanlage, Ersatz oder Erweiterung","New installation, replacement or extension"],["Anwendung / Verbraucher","Application / consumers"],["Gewünschter Termin","Required delivery date"]]],
 ["Wärme","Heating",[["Heizleistung (kW)","Heating capacity (kW)"],["Vorlauf / Rücklauf (°C)","Supply / return (°C)"],["Minimale Heizleistung (kW)","Minimum heating capacity (kW)"],["Jahreswärmebedarf (MWh/a)","Annual heat demand (MWh/year)"]]],
 ...(!en?[["Kälte","Cooling",[["Kälteleistung je Temperaturniveau","Cooling capacity by temperature"],["Verdampfungstemperatur (°C)","Evaporation temperature (°C)"],["Kaltwasser / Sole Vorlauf und Rücklauf","Chilled water / brine supply and return"],["Medium / Frostschutz","Fluid / antifreeze"]]]]:[]),
 ["Wärmequelle und Wärmeabfuhr","Heat source and heat rejection",[["Quellenart / Medium","Source type / fluid"],["Eintritt / Austritt (°C)","Inlet / outlet (°C)"],["Verfügbarer Volumenstrom (m³/h)","Available flow (m³/h)"],["Verfügbare Quellenleistung / Betriebszeiten","Available source capacity / operating hours"]]],
 ["Aufstellung und Schnittstellen","Installation and interfaces",[["Innen / Außen, Standort und Höhe","Indoor / outdoor, location and altitude"],["Abmessungen / Einbringung","Dimensions / access"],["Elektroanschluss / Leistung","Electrical supply / capacity"],["Hydraulik / Regelung / Kommunikation","Hydraulics / controls / communication"]]],
 ["Betriebs- und Lieferumfang","Operating profile and scope",[["Lastprofil / Betriebszeiten","Load profile / operating hours"],["Redundanz / Notbetrieb","Redundancy / backup"],["Gewünschter Lieferumfang","Required scope of supply"],["Offene Punkte / Nachweise","Open issues / documentation"]]]
 ];
 return `<section class="section" id="project-sheet"><div class="wrap narrow"><div class="print-hide"><p>${t("Die Angaben verbleiben im Browser und werden nicht automatisch gesendet. Speichern Sie die Checkliste über die Druckfunktion als PDF und hängen Sie sie bei Bedarf an Ihre separate Anfrage an.","Entries stay in your browser and are not sent automatically. Print or save as PDF and attach the checklist to your separate enquiry if required.")}</p><button type="button" class="button" id="print-checklist">${t("Drucken / als PDF speichern","Print / save as PDF")}</button></div><h2 class="print-only">KLIMA-WP · ${t("Projektcheckliste","Project checklist")}</h2>${groups.map(([de,eng,items],i)=>`<fieldset class="check-group"><legend>0${i+1} · ${t(de,eng)}</legend><div class="fields">${items.map(([a,b])=>`<label>${t(a,b)}<textarea rows="2" maxlength="500" class="check-entry"></textarea><span class="print-only check-value"></span></label>`).join("")}</div></fieldset>`).join("")}<p class="heat-note">${t("Orientierung für eine Maschinenanfrage; kein Ersatz für Fachplanung oder Sicherheitsnachweise.","Equipment enquiry preparation only; not a substitute for engineering or safety verification.")}</p></div></section>`;
}
const planningCss=".calc-stack{display:grid;gap:24px;max-width:900px}.calc-card{padding:clamp(18px,3vw,32px)}.calc-card .button{margin-top:16px}.calc-result{margin-top:20px}.calc-result dl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin:0}.calc-result dt,.calc-result dd{padding:9px 0;border-bottom:1px solid var(--line);margin:0;overflow-wrap:anywhere}.calc-result dd{text-align:right;font-weight:700}.check-group{border:1px solid var(--line);border-radius:6px;margin:22px 0;padding:18px;min-width:0}.check-group legend{font-weight:700}.check-group label{display:block;font-weight:600}.check-entry{display:block;width:100%;font:inherit;border:1px solid var(--line);padding:8px;border-radius:4px;resize:vertical}.print-only{display:none}@media(max-width:600px){.calc-result dl{grid-template-columns:1fr}.calc-result dt{border:0;padding-bottom:0}.calc-result dd{text-align:left;padding-top:3px}}@media print{body:has(#project-sheet) header,body:has(#project-sheet) footer,body:has(#project-sheet) main>section:not(#project-sheet),body:has(#project-sheet) .skip,.print-hide,.check-entry{display:none!important}#project-sheet{padding:0}#project-sheet .wrap{width:100%;max-width:none}.print-only{display:block}.check-value{white-space:pre-wrap;overflow-wrap:anywhere;font-weight:400;min-height:1.6em;border-bottom:1px solid #aaa}.check-group label{break-inside:avoid}.check-group{padding:8px;margin:12px 0}.check-group .fields{grid-template-columns:repeat(2,minmax(0,1fr))}}";
function planningScript(){
 const en=document.documentElement.lang==="en", t=(de,eng)=>en?eng:de, fmt=(n,d=1)=>new Intl.NumberFormat(en?"en":"de-DE",{maximumFractionDigits:d}).format(n);
 for(const form of document.querySelectorAll("[data-calculator]")){
  const out=form.querySelector(".calc-result"),n=k=>form.elements.namedItem(k).valueAsNumber;
  function calculate(){
   if(!form.checkValidity()){out.textContent=t("Bitte alle Werte im zulässigen Bereich eingeben.","Enter all values within the permitted ranges.");return;}
   const rows=[];
   if(form.dataset.calculator==="volume"){const mass=n("power")/(4.18*n("delta"));rows.push([t("Volumenstrom","Volume flow"),fmt(3.6*mass,2)+" m³/h"],[t("Massenstrom","Mass flow"),fmt(mass,2)+" kg/s"]);}
   if(form.dataset.calculator==="energy"){
    const heat=n("heat"),spf=n("spf"),eff=n("efficiency")/100,elec=heat/spf,fuel=heat/eff,ec=elec*1000*n("electricity"),fc=fuel*1000*n("fuel"),diff=fc-ec,currency=form.elements.namedItem("currency").value,money=v=>fmt(v,0)+" "+currency;
    rows.push([t("Strombedarf","Electricity demand"),fmt(elec)+" MWh/a"],[t("Brennstoffbedarf","Fuel demand"),fmt(fuel)+" MWh/a"],[t("Stromkosten","Electricity cost"),money(ec)+"/a"],[t("Brennstoffkosten","Fuel cost"),money(fc)+"/a"],[diff>=0?t("Energiekostenvorteil Wärmepumpe","Heat pump energy cost saving"):t("Energiekostenmehrbedarf Wärmepumpe","Additional heat pump energy cost"),money(Math.abs(diff))+"/a"],[t("Strompreis bei gleichen Energiekosten","Break-even electricity price"),fmt(n("fuel")/eff*spf,4)+" "+currency+"/kWh"]);
   }
   if(form.dataset.calculator==="recovery"){const total=n("cooling")+n("compressor"),useful=total*n("fraction")/100;rows.push([t("Abzuführende Wärme","Heat rejected"),fmt(total)+" kW"],[t("Nutzbare Wärme (Annahme)","Usable heat (assumed)"),fmt(useful)+" kW"],[t("Nutzwärme pro Jahr","Annual useful heat"),fmt(useful*n("hours")/1000)+" MWh/a"]);}
   const dl=document.createElement("dl");for(const [label,value] of rows){const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=label;dd.textContent=value;dl.append(dt,dd);}out.replaceChildren(dl);
  }
  form.addEventListener("input",calculate);form.addEventListener("submit",e=>{e.preventDefault();calculate();});calculate();
 }
 const sync=()=>document.querySelectorAll(".check-entry").forEach(el=>{el.nextElementSibling.textContent=el.value;});
 document.querySelector("#print-checklist")?.addEventListener("click",()=>{sync();window.print();});window.addEventListener("beforeprint",sync);
}


function partnerRoles(market){
 if(market==="com")return [["planner","Engineering consultant"],["installer","Installation contractor"],["operator","Industrial operator"],["energy","Energy service company"],["other","Other business"]];
 return [["planner",market==="at"?"HKLS-Planungsbüro":"TGA-Planungsbüro"],["refrigeration",market==="at"?"Kälte- und Klimatechnikbetrieb":"Kälteanlagenbauer"],["installer",market==="at"?"Installationsunternehmen":"SHK-Fachbetrieb"],["operator","Industrie / Gewerbe"],["energy","Energieversorger / Contractor"],["other","Sonstiges Unternehmen"]];
}
function partnerOptions(market,params){
 const role=params?.get("role");
 return partnerRoles(market).map(([key,label])=>`<option value="${esc(label)}"${role===key?" selected":""}>${esc(label)}</option>`).join("");
}
function partnerProduct(market,preview=false){
 const en=market==="com",at=market==="at",t=(de,eng)=>en?eng:de;
 const base=en?"/request-quotation":"/co2/anfrage",calc=en?"/engineering-calculators":"/planungsrechner",check=en?"/project-checklist":"/projektcheckliste";
 const suffix=preview?(en?"?market=com":"?market=at"):"";
 const querySuffix=preview?(en?"&market=com":"&market=at"):"";
 const q=role=>base+"?role="+role+querySuffix;
 const roles=en?[
 ["planner","Engineering consultants","Equipment selection at defined operating points, technical documentation and interface coordination for your specification."],
 ["installer","Installation contractors","A defined equipment package and agreed interfaces for integration by your local installation team."],
 ["operator","Industrial operators","Assessment of heating demand, available heat sources, operating profiles and equipment requirements."],
 ["energy","Energy service companies","Technical input for project development and comparison of system concepts; performance and scope agreed per project."]
 ]:[
 ["planner",at?"HKLS-Planungsbüros":"TGA-Planungsbüros","Technische Eckdaten, Betriebspunkte, Maschinenselektion und Schnittstellen für Ihre Ausschreibung."],
 ["refrigeration",at?"Kälte- und Klimatechnikbetriebe":"Kälteanlagenbauer","CO₂-Anlagenkonzepte für Wärme, Kälte und kombinierte Systeme. Definierte Maschinenlieferung für die Integration durch Ihren Betrieb."],
 ["installer",at?"Installationsunternehmen":"SHK-Fachbetriebe","Großwärmepumpen mit abgestimmten hydraulischen, elektrischen und regelungstechnischen Schnittstellen."],
 ["operator","Betreiber und Energieversorger","Projektbezogene Auswahl anhand des Bedarfs, vorhandener Quellen, Lastprofile und lokaler Projektpartner."]
 ];
 const phases=en?[
 ["01","Requirements","Capacity, temperatures, medium, load profile, project destination and installation constraints."],
 ["02","Equipment selection","Assess feasible system concepts and agree the operating points used for equipment selection."],
 ["03","Quotation and interfaces","Confirm the equipment package, agreed data, exclusions, documentation and delivery terms."],
 ["04","Delivery and support","Coordinate delivery and agreed commissioning support with the local project team."]
 ]:[
 ["01","Projektanforderungen","Leistung, Temperaturen, Medium, Lastprofil, Standort und Aufstellungsbedingungen."],
 ["02","Maschinenselektion","Geeignete Anlagenkonzepte und relevante Betriebspunkte abstimmen."],
 ["03","Angebot und Schnittstellen","Lieferumfang, technische Daten, Dokumentation, Abgrenzung und Lieferbedingungen vereinbaren."],
 ["04","Lieferung und Unterstützung","Anlagenlieferung sowie vereinbarte Inbetriebnahmeunterstützung mit den lokalen Fachpartnern koordinieren."]
 ];
 const supplier=en?["Application-specific equipment selection","Agreed technical data and interface documentation","Equipment supply to the agreed destination","Commissioning support and monitoring for supplied equipment, if agreed"]:["Projektbezogene Maschinenselektion","Vereinbarte technische Daten und Schnittstellendokumentation","Maschinenlieferung zum vereinbarten Lieferort","Inbetriebnahmeunterstützung und Monitoring für gelieferte Anlagen nach Vereinbarung"];
 const local=en?["Overall system design and site-specific approvals","Local installation, piping and electrical supply","Building controls integration and site safety provisions","Local acceptance, responsibilities and maintenance arrangements as agreed"]:["Gesamtanlagenplanung und standortbezogene Genehmigungen","Bauseitige Montage, Rohrleitungen und Elektroversorgung","Gebäudeleittechnik und standortbezogene Schutzmaßnahmen","Lokale Abnahmen und vereinbarte Betriebsverantwortung"];
 const items=a=>a.map(v=>`<li>${esc(v)}</li>`).join("");
 return `<section class="section"><div class="wrap"><p class="eyebrow">B2B · ${t("Zusammenarbeit","Cooperation")}</p><h2>${t("Spezialisierte CO₂-Technik für Ihren Betrieb.","CO₂ engineering for your local project team.")}</h2><p>${t("Wir ergänzen Ihre Fachkompetenz mit projektbezogener Maschinenauslegung und Anlagenlieferung. Die Kundenbeziehung und die vereinbarte Projektverantwortung bleiben bei Ihnen.","We complement your local expertise with application-specific equipment selection and supply. Your client relationship and agreed project responsibilities remain with you.")}</p><div class="heat-four">${roles.map(([key,title,desc])=>`<a class="heat-choice" href="${esc(q(key))}"><h3>${esc(title)}</h3><p>${esc(desc)}</p><strong>${t("Projekt besprechen","Discuss a project")} ↗</strong></a>`).join("")}</div></div></section>
 <section class="section pale"><div class="wrap"><p class="eyebrow">${t("Technische Leistungsabgrenzung","Scope and interfaces")}</p><h2>${t("Klare Zuständigkeiten von Anfang an.","Clear responsibilities from the outset.")}</h2><div class="split"><article class="heat-choice"><h3>KLIMA-WP</h3><ul class="partner-list">${items(supplier)}</ul></article><article class="heat-choice"><h3>${t("Planer und lokale Fachbetriebe","Local engineering and installation partners")}</h3><ul class="partner-list">${items(local)}</ul></article></div><p class="heat-note">${t("Die konkrete Aufgabenverteilung, Konformitätsverantwortung und der Leistungsumfang werden projektbezogen vertraglich festgelegt. Serviceleistungen beziehen sich auf von uns gelieferte Anlagen.","The precise division of work, conformity responsibilities and scope are agreed contractually for each project. Service arrangements apply to equipment supplied by KLIMA-WP.")}</p></div></section>
 <section class="section"><div class="wrap"><h2>${t("Von der Anfrage zur Anlagenlieferung.","From enquiry to equipment delivery.")}</h2><div class="heat-four">${phases.map(([nr,h,p])=>`<article><p class="eyebrow">${nr}</p><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div></div></section>
 <section class="section pale"><div class="wrap split"><div><h2>${t("Technische Unterlagen für Ihre Planung.","Technical information for your project.")}</h2><p>${t("Für die erste Abstimmung sind Betriebspunkte, Lastprofile, Hydraulikschema, Aufstellung und gewünschte Schnittstellen besonders hilfreich. Je nach Projekt werden technische Datenblätter, Abmessungen, Anschlussdaten und Dokumentation im vereinbarten Umfang bereitgestellt.","Operating points, load profiles, hydraulic diagrams, installation constraints and interface requirements help prepare a first assessment. Technical data, dimensions, connection details and documentation are supplied as agreed for the selected equipment.")}</p><p><a href="${check+suffix}">${t("Projektcheckliste öffnen","Open project checklist")} ↗</a></p><p><a href="${calc+suffix}">${t("Planungsrechner verwenden","Use engineering calculators")} ↗</a></p></div><div class="heat-choice"><h3>${t("Lieferung und lokale Integration","Delivery and local integration")}</h3><p>${en?"Worldwide project enquiries are welcome. Delivery feasibility, distribution rights, export requirements, local approvals, electrical standards and commercial terms are confirmed before order acceptance.":"Lieferung nach "+(at?"Österreich":"Deutschland")+" nach projektbezogener Abstimmung. Transport, Lieferbedingungen, lokale Anforderungen und Inbetriebnahmeunterstützung werden im Angebot klar abgegrenzt."}</p><a class="button" href="${base+suffix}">${t("Projekt anfragen","Request a quotation")} ↗</a></div></div></section>
 <section class="section"><div class="wrap narrow"><h2>${t("Häufige Fragen zur Zusammenarbeit","Frequently asked questions")}</h2><div class="partner-faq"><details><summary>${t("Bleibt mein Kunde mein Kunde?","Do I retain my client relationship?")}</summary><p>${t("Ja. Wir arbeiten mit Ihnen im vereinbarten Projektumfang zusammen. Zuständigkeiten und direkte Kundenkontakte werden gemeinsam abgestimmt.","Yes. We work within the agreed project scope. Responsibilities and direct client communication are coordinated with you.")}</p></details><details><summary>${t("Kann ich ohne vollständige Auslegung anfragen?","Can I enquire before completing the design?")}</summary><p>${t("Ja. Erste Leistungs- und Temperaturangaben genügen zur Abstimmung. Fehlende Informationen werden im Projektverlauf geklärt.","Yes. Initial capacity and temperature requirements are sufficient to start. Missing information is clarified during project development.")}</p></details><details><summary>${t("Übernimmt KLIMA-WP die lokale Installation?","Does KLIMA-WP perform local installation?")}</summary><p>${t("Lokale Montage und Gesamtanlagenintegration erfolgen durch die zuständigen Projektpartner. Die Maschinenlieferung und mögliche Unterstützung bei der Inbetriebnahme werden separat vereinbart.","Local installation and overall system integration are performed by the responsible project partners. Equipment supply and possible commissioning support are agreed separately.")}</p></details></div></div></section>`;
}
const partnerCss=".partner-list{padding-left:20px;margin:10px 0}.partner-list li{margin:0 0 12px}.partner-faq details{border-bottom:1px solid var(--line);padding:16px 0}.partner-faq summary{cursor:pointer;font-weight:700}.partner-faq p{margin:12px 0 0}";


const localApplications={
 "/wissen/gewerbliche-warmwasserbereitung":{
  title:"CO₂-Wärmepumpen für gewerbliche Warmwasserbereitung",
  desc:"R744-Wärmepumpen für zentrale Warmwasserbereitung in Hotels, Sportanlagen und gewerblichen Gebäuden. Planung nach Bedarf und Temperaturen.",
  kicker:"Fachwissen · Warmwasser",heading:"Warmwasser mit CO₂-Wärmepumpen bereitstellen.",
  lead:"Bei zentraler Warmwasserbereitung kann die Erwärmung von kaltem Wasser auf das benötigte Temperaturniveau gut zum Temperaturverlauf eines CO₂-Gaskühlers passen. Maßgeblich sind Zapfprofil, Eintrittstemperatur und Speicherhydraulik.",
  sections:[
   ["Bedarf erfassen","Tagesbedarf, Spitzenzapfung, verfügbare Nachladezeit und Zirkulationsverluste getrennt erfassen. Wärmeleistung und Speichervolumen anhand des Betriebsprofils bestimmen."],
   ["Temperaturen und Speicher","Kaltwassereintritt, Solltemperatur, Zirkulationsrücklauf und Schichtung berücksichtigen. Trinkwasserhygiene und örtliche Anforderungen sind durch die zuständige Fachplanung zu klären."],
   ["Rechenbeispiel","10 m³ Wasser täglich von 10 auf 60 °C erwärmen: rund 581 kWh Nutzwärme pro Tag bei einer vereinfachten Wasserrechnung mit 1,163 kWh/(m³·K). Speicher- und Zirkulationsverluste sind nicht enthalten."],
   ["Maschinenauswahl","Heizleistung, Wärmequelle, Temperaturen, Zapfprofil, Speicher und hydraulische Schnittstellen definieren. Erreichbare Temperaturen und Effizienz werden für den konkreten Betriebspunkt bestätigt."]
  ],related:[["/co2-waermepumpen","CO₂-Großwärmepumpen"],["/planungsrechner","Technische Rechner"],["/projektcheckliste","Projektcheckliste"]]
 },
 "/wissen/waermenetze":{
  title:"CO₂-Großwärmepumpen für Nah- und Fernwärmenetze",
  desc:"Planungsgrundlagen für R744-Großwärmepumpen in Nahwärme, Fernwärme und zentralen Energieanlagen.",
  kicker:"Fachwissen · Wärmenetze",heading:"Großwärmepumpen in Wärmenetze integrieren.",
  lead:"Die Eignung einer CO₂-Wärmepumpe für ein Wärmenetz hängt von den Quell- und Netztemperaturen sowie vom zeitlichen Lastprofil ab. Eine niedrige Rücklauftemperatur kann für den transkritischen Prozess vorteilhaft sein.",
  sections:[
   ["Netzanforderungen","Vorlauf- und Rücklauftemperaturen im Jahresverlauf, Grund- und Spitzenlast, Mindestleistung und mögliche Netzverluste erfassen."],
   ["Wärmequellen","Verfügbare Abwärme, Wasser, Sole oder Luft nach Temperatur, Entzugsleistung und zeitlicher Verfügbarkeit beurteilen."],
   ["Rechenbeispiel","Bei 1 MW Heizleistung und 30 K wasserseitiger Spreizung beträgt der vereinfachte Volumenstrom rund 28,7 m³/h. Bei 15 K sind es rund 57,3 m³/h. Kein Nachweis einer höheren Leistungszahl."],
   ["Integration","Hydraulische Einbindung, Speicher, Spitzenlastversorgung, Redundanz, Regelung und Schnittstellen gemeinsam mit dem Netzplaner abstimmen."]
  ],related:[["/co2-waermepumpen","CO₂-Großwärmepumpen"],["/co2-energiezentralen","Energiezentralen"],["/planungsrechner","Volumenstrom berechnen"]]
 }
};
Object.assign(knowledge,localApplications);Object.assign(pages,localApplications);
const englishApplications={
 "/commercial-hot-water":{
  title:"Commercial CO₂ Heat Pumps for Hot Water",
  heading:"CO₂ heat pumps for commercial hot water.",kicker:"Engineering applications · Hot water",
  lead:"A CO₂ heat pump can suit central hot water applications when the incoming water temperature, required outlet temperature and draw-off profile match the gas cooler temperature profile.",
  sections:[["Demand and peak load","Assess daily demand, peak draw-off, available recovery time and circulation losses. Size equipment and storage against the operating profile."],["Storage and temperature","Consider cold water inlet, hot water setpoint, circulation return and storage stratification. The local engineering team must verify potable water hygiene and applicable requirements."],["Illustrative calculation","Heating 10 m³ of water from 10 to 60 °C requires approximately 581 kWh of useful heat, using 1.163 kWh/(m³·K). Excludes storage and circulation losses."],["Equipment selection","Define capacity, source temperatures, water temperatures, storage and interfaces. Confirm achievable temperatures and efficiency at the actual operating point."]]
 },
 "/district-heating":{
  title:"Industrial CO₂ Heat Pumps for District Heating",
  heading:"Integrate CO₂ heat pumps into heat networks.",kicker:"Engineering applications · District heating",
  lead:"Assess network supply and return temperatures, heat source and annual load profile together. A low return temperature can be beneficial for transcritical CO₂ operation.",
  sections:[["Network demand","Record seasonal network temperatures, base and peak load, minimum capacity and distribution losses."],["Source availability","Assess industrial waste heat, water, brine or ambient air by temperature, available capacity and operating hours."],["Illustrative calculation","At 1 MW heating capacity, a 30 K water temperature difference requires approximately 28.7 m³/h; at 15 K it requires approximately 57.3 m³/h. These figures do not establish COP."],["System integration","Coordinate hydraulics, storage, peak heating, redundancy, controls and project interfaces with the local network engineer."]]
 }
};
const marketSEO={
 de:{
 "/":["CO₂-Großwärmepumpen und Kälteanlagen","CO₂-Systeme für Industrie, Gewerbe und TGA-Planer in Deutschland: Industriewärmepumpen, R744-Kälteanlagen und Energiezentralen mit projektbezogener Anlagenlieferung."],
 "/co2-waermepumpen":["CO₂-Industriewärmepumpen und Großwärmepumpen","R744-Industriewärmepumpen für Prozesswärme, Warmwasser und Wärmenetze in Deutschland. Projektbezogene Auslegung und Lieferung."],
 "/co2-kaelteanlagen":["CO₂-Kälteanlagen und R744-Kaltwassersätze","CO₂-Verdichterverbunde, Kaltwassersätze und Soleanlagen für Gewerbe und Industrie. Technische Auswahl und Anlagenlieferung in Deutschland."],
 "/fachpartner":["CO₂-Systempartner für TGA-Planer und SHK-Fachbetriebe","Schweizer CO₂-Engineering und Anlagenlieferung für TGA-Planungsbüros, Kälteanlagenbauer und SHK-Fachbetriebe in Deutschland."]
 },
 at:{
 "/":["CO₂-Großwärmepumpen und Kältetechnik","CO₂-Systeme für Industrie, Gewerbe und HKLS-Fachplanung in Österreich: Industriewärmepumpen, R744-Kälteanlagen und Energiezentralen."],
 "/co2-waermepumpen":["CO₂-Großwärmepumpen für Industrie und HKLS","R744-Wärmepumpen für Prozesswärme, Warmwasser und Nahwärme in Österreich. Maschinenselektion für HKLS-Planer und Installationsunternehmen."],
 "/co2-kaelteanlagen":["CO₂-Kälteanlagen und Kaltwassersätze für HKLS","R744-Kälteanlagen und Kaltwassersätze für Kälte- und Klimatechnikbetriebe in Österreich. Projektbezogene Auslegung und Lieferung."],
 "/fachpartner":["CO₂-Systempartner für HKLS und Kältetechnik","CO₂-Maschinenselektion und Anlagenlieferung für HKLS-Planungsbüros, Installationsunternehmen und Kältefachbetriebe in Österreich."]
 }
};
function localContext(path,market){
 const at=market==="at";
 const data={
 "/":at?["CO₂-Technik für österreichische HKLS-Projekte","Wir unterstützen HKLS-Planungsbüros, Installationsunternehmen und Kälte- und Klimatechnikbetriebe bei der Maschinenwahl für gewerbliche Wärme, Kälte und Nahwärmeprojekte. Lokale Integration und Zuständigkeiten werden mit den Projektpartnern abgestimmt."]:["CO₂-Technik für deutsche TGA-Projekte","Wir unterstützen TGA-Planungsbüros, SHK-Fachbetriebe und Kälteanlagenbauer bei der Maschinenauswahl für Prozesswärme, gewerbliche Warmwasserbereitung und Wärme- oder Kältenetze. Lokale Integration und Zuständigkeiten werden mit den Projektpartnern abgestimmt."],
 "/co2-waermepumpen":at?["Großwärmepumpen für österreichische HKLS- und Nahwärmeprojekte","Für Heizungszentralen, gewerbliche Warmwasserbereitung und Nahwärme sind die verfügbare Wärmequelle, der Jahresbedarf und die Netztemperaturen wesentlich. HKLS-Planer und Installationsunternehmen erhalten projektbezogene technische Eckdaten."]:["Industriewärmepumpen für deutsche TGA- und Prozesswärmeprojekte","Für die Elektrifizierung von Prozesswärme und die Versorgung größerer Gebäude sind die tatsächlichen Betriebspunkte, Lastprofile und hydraulischen Schnittstellen ausschlaggebend. Die Maschinenauswahl wird mit TGA-Planern und Fachbetrieben abgestimmt."],
 "/co2-kaelteanlagen":at?["Kältetechnik für österreichische Gewerbe- und HKLS-Projekte","Kälte- und Klimatechnikbetriebe erhalten abgestimmte Verdichterverbunde oder Kaltwassersätze zur Integration in die lokale Anlage. Die Anforderungen an Medium, Aufstellung und Rückkühlung werden gemeinsam definiert."]:["Kälteanlagen für deutsche Industrie- und TGA-Projekte","Für Kälteanlagenbauer und TGA-Fachplanung werden Kälteleistung, Temperaturniveaus, Wärmeabgabe und Regelungsschnittstellen zur Maschinenselektion abgestimmt."]
 };
 const row=data[path];return row?`<section class="section pale"><div class="wrap narrow"><h2>${row[0]}</h2><p>${row[1]}</p><a href="/fachpartner">Zusammenarbeit mit Fachpartnern ↗</a></div></section>`:"";
}
function applicationLinks(en,preview=false){
 const list=en?englishApplications:localApplications;
 return `<section class="section"><div class="wrap"><p class="eyebrow">${en?"Application knowledge":"Anwendungswissen"}</p><h2>${en?"Engineering guidance for heat applications.":"Planungswissen für Wärmeanwendungen."}</h2><div class="grid">${Object.entries(list).map(([p,d])=>`<a class="heat-choice" href="${p+(en&&preview?"?market=com":"")}"><h3>${esc(d.heading)}</h3><p>${esc(d.lead)}</p><strong>${en?"Read engineering guide":"Fachbeitrag lesen"} ↗</strong></a>`).join("")}</div></div></section>`;
}
const equivalentEn={"/":"/","/co2-waermepumpen":"/industrial-heat-pumps","/planungsrechner":"/engineering-calculators","/wissen/gewerbliche-warmwasserbereitung":"/commercial-hot-water","/wissen/waermenetze":"/district-heating"};
function seoAlternates(path,market){
 const dePath=market==="com"?Object.keys(equivalentEn).find(p=>equivalentEn[p]===path):path;
 if(!dePath)return "";
 return `<link rel="alternate" hreflang="de-DE" href="https://klima-wp.de${dePath}"><link rel="alternate" hreflang="de-AT" href="https://klima-wp.at${dePath}">${equivalentEn[dePath]?`<link rel="alternate" hreflang="en" href="https://klima-wp.com${equivalentEn[dePath]}">`:""}`;
}


// Same approved product-card design as the Swiss homepage, with localized market scope.
const appHomeCss=".app-home{text-align:left}.app-home .app-launch{padding-block:clamp(24px,4vw,44px);text-align:center}.app-home .app-launch .eyebrow{margin:0 0 8px}.app-home .app-launch h1{font-size:clamp(1.65rem,3.4vw,2.7rem);line-height:1.13;margin:0 0 10px;letter-spacing:-.035em}.app-home .app-launch>p:not(.eyebrow){font-size:1rem;line-height:1.45;color:var(--muted);max-width:660px;margin:0 auto}.app-home .app-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;margin:22px auto 16px}.app-home .app-tile{min-width:0;overflow:hidden;text-align:left}.app-home .app-tile summary{cursor:pointer;list-style:none}.app-home .app-tile summary::-webkit-details-marker{display:none}.app-home .app-tile strong,.app-home .app-tile small{display:block}.app-home .app-choices{display:grid}.app-home .app-choices .button{white-space:normal;min-height:44px;font-size:.88rem;padding:10px 12px}.app-home .app-choices .secondary{background:white;color:var(--blue);border-color:var(--blue)}.app-home .app-info{font-size:.82rem;text-align:center}.app-home .app-shortcut{font-size:.9rem!important}.app-home .app-tool-note{font-size:.77rem!important;max-width:750px!important;margin:6px auto 0!important}.app-home-overview{background:#f2f6f8;border-block:1px solid #e0e8ec;padding-block:clamp(24px,3.5vw,42px)}.app-home-overview h2,.app-home-background h2,.app-home-contact h2{font-size:clamp(1.28rem,2.3vw,1.85rem);margin:0 0 8px}.app-overview-intro{font-size:.98rem;color:var(--muted);margin:0 0 18px}.app-overview-steps{list-style:none;padding:0;margin:0 0 14px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.app-overview-steps li{display:grid;grid-template-columns:30px minmax(0,1fr);gap:10px;background:#fff;border:1px solid #dce5e9;border-radius:10px;padding:14px}.app-step-number{font-size:.88rem;font-weight:750;color:#126783}.app-overview-steps h3{font-size:1rem;margin:0 0 4px}.app-overview-steps p,.app-home-background p:not(.eyebrow),.app-home-contact p{font-size:.91rem;line-height:1.48;color:var(--muted);margin:0}.app-home-background{display:grid;grid-template-columns:1fr 1fr;gap:24px;padding-block:clamp(20px,3vw,36px)}.app-home-background article+article{border-left:1px solid #dce5e9;padding-left:24px}.app-home-background a{display:inline-block;margin-top:9px;font-size:.9rem;font-weight:650}.app-home-contact{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-block:20px;border-top:1px solid #dce5e9}.app-home-contact h2{font-size:1.1rem}.app-home-contact .button{flex-shrink:0;white-space:normal}.app-home-links{display:flex;justify-content:center;flex-wrap:wrap;gap:8px 20px;padding-block:12px 20px;border-top:1px solid #e0e8ec;font-size:.82rem}.app-home-links a{color:var(--muted)}@media(max-width:700px){.app-home .app-launch{padding-block:22px 14px}.app-overview-steps{grid-template-columns:1fr;gap:0;background:white;border:1px solid #dce5e9;border-radius:10px;overflow:hidden}.app-overview-steps li{border:0;border-radius:0;padding:11px 12px;grid-template-columns:26px 1fr}.app-overview-steps li+li{border-top:1px solid #e0e8ec}.app-home-background{grid-template-columns:1fr;gap:16px}.app-home-background article+article{border-left:0;border-top:1px solid #dce5e9;padding:16px 0 0}.app-home-contact{align-items:stretch;flex-direction:column;gap:10px}.app-home-links{gap:6px 14px}.app-home .app-grid{margin-top:17px}}\n/* Premium product selection: original photography, diagonal accents and a\n   single native disclosure target. Home only; all planner flows unchanged. */\n.app-home .app-heat{--tile-accent:#57965f;--tile-ink:#245c32;--tile-tint:#e6f3e6}\n.app-home .app-cold{--tile-accent:#39a6e2;--tile-ink:#16547f;--tile-tint:#e4f3fe}\n.app-home .app-energy{--tile-accent:#e98431;--tile-ink:#8e430d;--tile-tint:#fff0df}\n.app-home .app-grid{gap:16px;max-width:1100px}\n.app-home .app-tile{border:1px solid #d4e0e5;border-radius:16px;background:linear-gradient(145deg,#fff 50%,#f1f5f7);box-shadow:0 5px 16px #102c3b14,0 1px 2px #102c3b0a;transition:box-shadow .18s,border-color .18s}\n.app-home .app-tile summary{display:grid;grid-template-columns:minmax(0,1fr) 34px;grid-template-rows:auto 1fr;align-items:center;gap:0 9px;padding:0 14px 17px 14px;text-align:left;overflow:hidden;min-width:0}\n.app-home .app-photo{position:relative;grid-column:1/-1;display:block;width:calc(100% + 28px);height:auto;aspect-ratio:16/8.5;margin:0 -14px 15px;overflow:hidden;border-radius:0;background:var(--tile-accent);clip-path:polygon(0 0,100% 0,100% 91%,0 100%)}\n.app-home .app-photo img{width:100%;height:100%;object-fit:cover;display:block;clip-path:polygon(0 0,100% 0,100% calc(91% - 4px),0 calc(100% - 4px))}\n.app-home .app-tile-copy{display:block;min-width:0}\n.app-home .app-tile-category{display:inline-flex;align-items:center;gap:5px;max-width:100%;box-sizing:border-box;background:var(--tile-tint);color:var(--tile-ink);border-radius:999px;padding:4px 8px;font-size:.65rem;font-weight:700;line-height:1.25;text-transform:uppercase;letter-spacing:.015em;margin-bottom:7px}\n.app-home .app-tile-category svg{width:15px;height:15px;flex:0 0 15px}\n.app-home .app-tile-category span{min-width:0;overflow-wrap:normal}\n.app-home .app-tile strong{color:#102d3d;font-size:clamp(1.12rem,1.75vw,1.5rem);line-height:1.18;letter-spacing:-.025em;overflow-wrap:normal}\n.app-home .app-tile small{font-size:.84rem;color:#425b6a;line-height:1.4;margin-top:5px}\n.app-home .app-chevron{position:static;display:grid;place-items:center;justify-self:end;align-self:center;width:34px;height:34px;border-radius:50%;background:linear-gradient(145deg,#164d63,#092837);color:#fff;transform:none;box-shadow:0 2px 4px #102c3b1a;transition:transform .18s}\n.app-home .app-chevron svg{width:20px;height:20px}\n.app-home .app-tile details[open] .app-chevron{transform:rotate(90deg)}\n.app-home .app-tile:has(details[open]){border-color:var(--tile-accent);box-shadow:0 5px 18px #102c3b1c}\n.app-home .app-tile summary:focus-visible{outline:3px solid #16738a;outline-offset:-4px;border-radius:15px}\n.app-home .app-choices{padding:14px;border-top:1px solid #dce5e9;background:#fff;gap:9px}\n@media(hover:hover){.app-home .app-tile:hover{border-color:var(--tile-accent);box-shadow:0 9px 22px #102c3b22}}\n@media(max-width:900px){\n .app-home .app-grid{grid-template-columns:1fr;max-width:640px;gap:12px}\n .app-home .app-tile summary{grid-template-columns:minmax(0,36%) minmax(0,1fr) 29px;grid-template-rows:1fr;gap:8px;min-height:106px;padding:0 10px 0 0}\n .app-home .app-photo{grid-column:auto;align-self:stretch;width:100%;height:100%;min-height:106px;aspect-ratio:auto;margin:0;border-radius:0;clip-path:polygon(0 0,100% 0,80% 100%,0 100%)}\n .app-home .app-photo img{position:absolute;inset:0;clip-path:polygon(0 0,calc(100% - 4px) 0,calc(80% - 4px) 100%,0 100%);object-position:center}\n .app-home .app-tile-copy{padding:10px 0}\n .app-home .app-tile strong{font-size:clamp(1.04rem,4.2vw,1.36rem)}\n .app-home .app-tile small{font-size:.76rem;margin-top:4px}\n .app-home .app-tile-category{font-size:.58rem;padding:3px 6px;gap:4px;margin-bottom:5px}\n .app-home .app-tile-category svg{width:13px;height:13px;flex-basis:13px}\n .app-home .app-chevron{width:29px;height:29px;transform:none}\n .app-home .app-chevron svg{width:17px;height:17px}\n}\n@media(max-width:365px){.app-home .app-tile summary{grid-template-columns:minmax(0,30%) minmax(0,1fr) 25px;gap:6px;padding-right:8px}.app-home .app-chevron{width:25px;height:25px}.app-home .app-tile-category{letter-spacing:0;font-size:.54rem}.app-home .app-tile-category svg{width:11px;height:11px;flex-basis:11px}.app-home .app-tile strong{font-size:1rem}}\n@media(prefers-reduced-motion:reduce){.app-home .app-tile,.app-home .app-chevron{transition:none}}\n";
const appIcons={
 heat:'<path d="M20 4c-7 0-14 4-14 11a5 5 0 0 0 5 5c7 0 9-7 9-16Z"/><path d="M4 22c3-6 7-10 12-13"/>',
 cold:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3l3 3 3-3M9 21l3-3 3 3"/>',
 energy:'<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>'
};
const swissPlanner=(mode="")=>"https://klima-wp.ch/co2-planungsrechner"+(mode?"?mode="+mode+"&start=1":"");
const swissSizer=(mode="")=>"https://klima-wp.ch/co2-kreisprozess-simulator"+(mode?"?mode="+mode:"");
function appMarketHome(market,preview=false){
 const en=market==="com",at=market==="at",local=p=>p+(preview?(p.includes("?")?"&":"?")+"market="+market:"");
 const a=(p,label,cls="")=>'<a href="'+esc(local(p))+'"'+(cls?' class="'+cls+'"':'')+'>'+esc(label)+'</a>';
 const cards=en?[
 ["heat","verdichter.webp","Industrial heat pump","Heating · Hot water · Process heat","Heat & efficiency","/industrial-heat-pumps","/request-quotation?system=HEAT&flow=app","heat"],
 ["cold","waermetauscher.webp","High-temperature heat pump","Elevated supply temperatures","High-temperature heating","/high-temperature-heat-pumps","/request-quotation?system=HEAT&application=process&flow=app","heat"],
 ["energy","anlage.webp","Waste heat recovery","Recover useful process heat","Integrated energy","/waste-heat-recovery","/request-quotation?system=HEAT&source=waste&flow=app","heat"]
 ]:[
 ["heat","verdichter.webp","Wärmepumpe","Heizung · Warmwasser · Prozesswärme","Wärme & Umwelt","/co2-waermepumpen","/co2/anfrage?system=HEAT&flow=app","heat"],
 ["cold","anlage.webp","Kälteanlage","Kühlung · Kaltwasser · Prozesse","Kälte & Prozesse","/co2-kaelteanlagen","/co2/anfrage?system=COOL&flow=app","cold"],
 ["energy","waermetauscher.webp","Energiezentrale","Wärme und Kälte kombinieren","Integrierte Versorgung","/co2-energiezentralen","/co2/anfrage?system=ENERGY&flow=app","energy"]
 ];
 const tiles=cards.map(([kind,img,title,desc,cat,info,form,mode])=>'<article class="app-tile app-'+kind+'"><details name="app-products"><summary><span class="app-photo"><img src="/assets/'+img+'" alt="" width="160" height="120" decoding="async"></span><span class="app-tile-copy"><span class="app-tile-category" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+appIcons[kind]+'</svg><span>'+esc(cat)+'</span></span><strong>'+esc(title)+'</strong><small>'+esc(desc)+'</small></span><span class="app-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></span></summary><div class="app-choices">'+a(form,en?"Request a quotation ↗":title+" anfragen","button")+'<a class="button secondary" href="'+esc(en?swissSizer(mode):swissPlanner(mode))+'">'+(en?"Design tool (German) ↗":title+" auslegen ↗")+'</a>'+a(info,en?"Explore solution ↗":"Informationen zur Anlage ↗","app-info")+'</div></details></article>').join("");
 const steps=en?[["Design & quote","Application-specific equipment selection and operating data."],["Supply & coordinate","Defined interfaces, delivery feasibility and local installation by project partners."],["Support in operation","Commissioning assistance and remote support for supplied equipment by agreement."]]:[["Auslegen & offerieren","Passende Maschinenauswahl, Leistungsdaten und definierter Lieferumfang."],["Liefern & in Betrieb nehmen","Abgestimmte Anlage und technische Unterlagen. Lokale Installation bauseits."],["Im Betrieb begleiten","Service, Ersatzteile und Fernüberwachung für unsere gelieferten Anlagen nach Vereinbarung."]];
 const coverage=en?"Worldwide project enquiries · B2B only":marketCopy[market].coverage+" · Ausschließlich B2B";
 const form=en?"/request-quotation":"/co2/anfrage",partner=en?"/engineering-supply":"/fachpartner";
 const techLinks=en?a("/high-temperature-heat-pumps","High-temperature heat pumps")+" · "+a("/waste-heat-recovery","Waste heat recovery"):a("/wissen/hochtemperatur-waermepumpen","Hochtemperatur")+" · "+a("/wissen","CO₂-Fachwissen");
 const lowerLinks=en?[["/commercial-hot-water","Commercial hot water"],["/district-heating","District heating"],[partner,"Engineering & supply"],["/about","About us"]]:[["/wissen","CO₂-Wissen"],[partner,"Fachpartner"],["/ueber-uns","Über uns"]];
 return '<div class="app-home"><section class="wrap app-launch"><p class="eyebrow">'+(en?"KLIMA-WP · Swiss CO₂ engineering":"KLIMA-WP · Ihr Schweizer CO₂-Spezialist")+'</p><h1>'+(en?"Which system do you need?":"Welche Anlage benötigen Sie?")+'</h1><p>'+(en?"Choose your application – request a quotation or start the design.":"Wählen Sie Ihre Anlage – direkt anfragen oder Schritt für Schritt auslegen.")+'</p><div class="app-grid">'+tiles+'</div><p class="app-shortcut"><a href="'+swissSizer(en?"heat":"")+'">'+(en?"Automatic system design (German) ↗":"Direkt zur automatischen Anlagenauslegung ↗")+'</a></p><p class="app-tool-note">'+(en?"Design tool on our Swiss website in German. Local regulatory requirements must be verified separately.":"Planungswerkzeug auf unserer Schweizer Website. Anforderungen am lokalen Aufstellungsort separat prüfen.")+'</p></section><section class="app-home-overview"><div class="wrap"><p class="eyebrow">'+esc(coverage)+'</p><h2>'+(en?"From planning to operation.":"Von der Planung bis zum Betrieb.")+'</h2><p class="app-overview-intro">'+(en?"Swiss engineering and international equipment supply for industrial heat pump projects. Delivery terms are confirmed for each destination.":"Wir unterstützen "+esc(marketCopy[market].role)+" mit projektspezifischer CO₂-Technik und klaren Schnittstellen.")+'</p><ol class="app-overview-steps">'+steps.map(([h,d],i)=>'<li><span class="app-step-number">0'+(i+1)+'</span><div><h3>'+esc(h)+'</h3><p>'+esc(d)+'</p></div></li>').join("")+'</ol>'+a(partner,en?"Engineering & supply ↗":"Unsere Zusammenarbeit im Detail ↗")+'</div></section><section class="wrap app-home-background"><article><p class="eyebrow">'+(en?"Technology":"Technologie")+'</p><h2>'+(en?"Why CO₂?":"Warum CO₂?")+'</h2><p>'+(en?"Natural refrigerant R744 (GWP 1, A1). Suitable for a range of industrial heating applications; performance depends on the operating conditions.":"Natürliches Kältemittel R744 (GWP 1, A1). Vielseitig einsetzbar für hohe Nutztemperaturen, Kälte und kombinierte Energiezentralen.")+'</p>'+techLinks+'</article><article><p class="eyebrow">'+(en?"For engineering partners":"Für Fachpartner")+'</p><h2>'+(en?"Your local partner. Our expertise.":"Gemeinsam zum Projekt.")+'</h2><p>'+(en?"We work with local engineers and installation partners. Responsibilities and delivery feasibility are agreed for each project.":"Wir unterstützen Fachplaner und ausführende Betriebe mit CO₂-Know-how. Ihre Kunden bleiben Ihre Kunden.")+'</p>'+a(partner,en?"Discover our cooperation ↗":"Zusammenarbeit kennenlernen ↗")+'</article></section><section class="wrap app-home-contact"><div><h2>'+(en?"Not all project details available yet?":"Noch nicht alle Projektdaten vorhanden?")+'</h2><p>'+(en?"Tell us about your requirements and destination.":"Schildern Sie uns Ihr Vorhaben. Wir klären die nächsten Schritte gemeinsam.")+'</p></div>'+a(form,en?"Request a quotation ↗":"Projekt anfragen ↗","button")+'</section><nav class="wrap app-home-links" aria-label="'+(en?"More information":"Weitere Informationen")+'">'+lowerLinks.map(([p,l])=>a(p,l)).join("")+'</nav></div>';
}

function renderDach(path,market,live,env,send=live,params){
 const preset=heatPreset(params,false),appFlow=params?.get("flow")==="app";
 const conceptMap={direct:["COOL","Direktverdampfung"],water:["CHILL","Kaltwasser"],brine:["CHILL","Sole / Glykol"],simultaneous:["ENERGY","Gleichzeitiger Wärme- und Kältebedarf"],recovery:["ENERGY","Wärmerückgewinnung"],priority:["ENERGY","Wärme- oder kältegeführter Betrieb"]};
 const conceptKey=params?.get("concept"),concept=Object.hasOwn(conceptMap,conceptKey)&&conceptMap[conceptKey][0]===preset.system?conceptMap[conceptKey][1]:"";
 const country=market==="at"?"Österreich":"Deutschland", domain="https://klima-wp."+market, data=pages[path], legal=path==="/impressum"||path==="/datenschutz";
 const locale=marketCopy[market];
 const title=legal?(path==="/impressum"?"Impressum":"Datenschutz"):(marketSEO[market][path]?.[0]||data.title)+" | "+country;
 const desc=legal?title+" – KLIMA-WP":(marketSEO[market][path]?.[1]||data.desc+" "+locale.delivery+".");
 const href=(p,label)=>`<a href="${p}"${p===path?' aria-current="page"':""}>${label}</a>`;
 const cta=`<a class="button" href="/co2/anfrage">Projekt anfragen ↗</a>`;
 const home=appMarketHome(market,false);
 const detail=data?.sections?`<section class="section"><div class="wrap split"><div>${data.sections.map(([h,d])=>`<article><h2>${esc(h)}</h2><p>${esc(d)}</p></article>`).join("")}</div>${data.image?`<img class="plant" src="/assets/${data.image}" alt="${esc(data.title)}" loading="lazy">`:`<div class="callout"><h2>Ein Ansprechpartner für Ihre Anlagenlieferung.</h2><p>Schweizer Engineering. Deutschland- und österreichweite Lieferung. B2B.</p>${cta}</div>`}</div></section>`:"";
 const resources=`<section class="section"><div class="wrap"><p class="eyebrow">CO₂-Fachwissen</p><h2>Technische Grundlagen für Ihr Projekt.</h2><div class="grid">${Object.entries(knowledge).map(([p,d])=>`<article><h3>${esc(d.title)}</h3><p>${esc(d.desc)}</p><a href="${p}">Fachbeitrag lesen ↗</a></article>`).join("")}</div></div></section>`;
 const related=data?.related?`<section class="section pale"><div class="wrap"><h2>Passende Systeme und Fachinformationen.</h2>${data.related.map(([p,label])=>`<p><a href="${p}">${esc(label)} ↗</a></p>`).join("")}</div></section>`:"";
 const form=`<section class="section"><div class="wrap narrow"><h2>Ihre Projektangaben</h2>${send?"":'<p class="notice">Das Formular ist auf dieser Vorschauadresse nicht aktiv.</p>'}<form id="inquiry" action="/api/form" method="post" enctype="multipart/form-data"><input type="hidden" name="_form_type" value="co2_projekt"><div hidden aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><div class="fields"><label>Firma *<input name="firma" required maxlength="150" autocomplete="organization"></label><label>Projektland *<select name="projektland" required><option${market==="de"?" selected":""}>Deutschland</option><option${market==="at"?" selected":""}>Österreich</option></select></label><label>Vorname *<input name="vorname" required maxlength="100" autocomplete="given-name"></label><label>Nachname *<input name="name" required maxlength="100" autocomplete="family-name"></label><label>Geschäftliche E-Mail *<input name="email" type="email" required maxlength="254" autocomplete="email"></label><label>Telefon<input name="telefon" type="tel" maxlength="60" autocomplete="tel"></label><label>Sie sind *<select name="kundenrolle" required><option value="">Bitte wählen</option>${partnerOptions(market,params)}</select></label><label>Projektstandort (PLZ / Ort)<input name="standort_ort" maxlength="150"></label><label>Anlagentyp *<select name="system" required><option value="">Bitte wählen</option><option value="HEAT"${preset.system==="HEAT"?" selected":""}>Großwärmepumpe</option><option value="COOL"${preset.system==="COOL"?" selected":""}>Kälteanlage</option><option value="CHILL"${preset.system==="CHILL"?" selected":""}>Kaltwassersatz / Sole</option><option value="ENERGY"${preset.system==="ENERGY"?" selected":""}>Energiezentrale</option><option value="OPEN"${preset.system==="OPEN"?" selected":""}>Noch offen</option></select></label><label>Projektart<select name="projektart"><option>Noch offen</option><option>Neuanlage</option><option>Anlagenersatz</option><option>Erweiterung</option></select></label></div><label>Projektbeschreibung<textarea name="bemerkungen" rows="5" maxlength="5000"${appFlow?" required":""}>${concept?esc("Gewähltes Anlagenkonzept: "+concept)+"\n":""}</textarea></label><details${!appFlow&&(preset.source||preset.app||preset.system)?" open":""}><summary>Technische Angaben ergänzen</summary><div class="fields"><label>Heizleistung (kW)<input type="number" name="heizleistung_kw" min="0" max="100000" step="any"></label><label>Kälteleistung (kW)<input type="number" name="kaelteleistung_kw" min="0" max="100000" step="any"></label><label>Heizwasser Vorlauf (°C)<input type="number" name="heizwasser_vorlauf_c" min="-100" max="150" step="any"></label><label>Heizwasser Rücklauf (°C)<input type="number" name="heizwasser_ruecklauf_c" min="-100" max="150" step="any"></label><label>Wärmequelle<input name="waermequelle" maxlength="150" value="${esc(preset.source)}"></label><label>Wärmeanwendung<input name="waermeanwendung" maxlength="150" value="${esc(preset.app)}"></label><label>Wärmequelle Eintritt (°C)<input type="number" name="quelle_eintritt_c" min="-100" max="150" step="any"></label><label>Kaltwasser Vorlauf (°C)<input type="number" name="kaltwasser_vorlauf_c" min="-100" max="150" step="any"></label><label>Kaltwasser Rücklauf (°C)<input type="number" name="kaltwasser_ruecklauf_c" min="-100" max="150" step="any"></label><label>Medium<input name="kaltwasser_medium" maxlength="100"></label><label>Glykolanteil (%)<input type="number" name="glykol_prozent" min="0" max="100" step="any"></label><label>NK-Leistung (kW)<input type="number" name="nk_leistung_kw" min="0" max="100000" step="any"></label><label>NK Verdampfung (°C)<input type="number" name="nk_t0_c" min="-100" max="150" step="any"></label><label>TK-Leistung (kW)<input type="number" name="tk_leistung_kw" min="0" max="100000" step="any"></label><label>TK Verdampfung (°C)<input type="number" name="tk_t0_c" min="-100" max="150" step="any"></label><label>Wärmerückgewinnung (kW)<input type="number" name="wrg_leistung_kw" min="0" max="100000" step="any"></label><label>Wärmequelle Austritt (°C)<input type="number" name="quelle_austritt_c" min="-100" max="150" step="any"></label></div></details><label>Projektunterlagen (optional)<input type="file" name="unterlagen" multiple accept=".pdf,.jpg,.jpeg,.png,.webp"><small>Maximal 5 Dateien, 3 MB je Datei, insgesamt 5 MB.</small></label><p>Nur für gewerbliche Projekte. Ihre Daten werden zur Bearbeitung Ihrer Anfrage an KLIMA-WP in der Schweiz übermittelt. Bitte keine unberechtigten Daten Dritter hochladen.</p><label class="check"><input type="checkbox" name="datennutzung" value="Ja" required> Ich bin mit der Verarbeitung zur Anfragebearbeitung einverstanden. ${live?`<a href="/datenschutz">Datenschutzhinweise</a>`:""}</label><button class="button" type="submit" disabled>Projektanfrage senden ↗</button><p id="result" role="status" aria-live="polite"></p><noscript>Bitte kontaktieren Sie uns per E-Mail: info@klima-wp.ch.</noscript></form></div></section>`;
 const content=path==="/"?home:legal?`<section class="section"><div class="wrap narrow"><h1>${title}</h1><div class="legal">${esc((path==="/impressum"?env.DACH_IMPRINT:env.DACH_PRIVACY)||"Vorschau – rechtlich geprüfte Angaben vor Veröffentlichung ergänzen.")}</div></div></section>`:`<section class="hero"><div class="wrap"><p class="eyebrow">${data.kicker}</p><h1>${data.heading}</h1><p class="lead">${data.lead}</p><p class="coverage">${esc(locale.coverage)} · Ausschließlich B2B</p>${path==="/co2/anfrage"?'<a class="button" href="#inquiry">Anfrage starten ↓</a>':cta}</div></section>${path==="/"?home+resources+planningLinks(false)+localContext(path,market):path==="/wissen"?resources+planningLinks(false):path==="/planungsrechner"?planningCalculators(false):path==="/projektcheckliste"?planningChecklist(false):path==="/fachpartner"?partnerProduct(market,!send&&!live&&params?.get("market")==="at"):path==="/co2/anfrage"?form:path==="/co2-waermepumpen"?heatProduct(false,market,!send&&!live&&params?.get("market")==="at")+related+localContext(path,market)+applicationLinks(false)+planningLinks(false):Object.hasOwn(systemDetails,path)?systemProduct(path,market)+localContext(path,market)+planningLinks(false):detail+related}${path==="/co2/anfrage"?"":`<section class="section dark"><div class="wrap split"><div><h2>Ihr nächstes CO₂-Projekt.</h2><p>Besprechen Sie Ihre Anforderungen mit uns – auch wenn noch nicht alle technischen Daten feststehen.</p></div><div>${cta}</div></div></section>`}`;
 const css=sharedCss+heatCss+planningCss+partnerCss+appHomeCss;
 const schema=JSON.stringify({"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":"https://klima-wp.ch/#organization",name:"KLIMA-WP",url:"https://klima-wp.ch/",email:"info@klima-wp.ch",areaServed:[{"@type":"Country",name:"Germany"},{"@type":"Country",name:"Austria"}]},{"@type":"WebSite","@id":domain+"/#website",url:domain+"/",name:"KLIMA-WP "+country,inLanguage:"de-"+market.toUpperCase(),publisher:{"@id":"https://klima-wp.ch/#organization"}},{"@type":knowledge[path]?"Article":"WebPage","@id":domain+path+"#page",url:domain+path,name:title,headline:title,description:desc,inLanguage:"de-"+market.toUpperCase(),isPartOf:{"@id":domain+"/#website"},publisher:{"@id":"https://klima-wp.ch/#organization"}}]});
 const robots=live?"index,follow,max-image-preview:large":"noindex,nofollow";
 return `<!doctype html><html lang="de-${market.toUpperCase()}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | KLIMA-WP</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="${robots}"><link rel="canonical" href="${domain}${path}">${seoAlternates(path,market)}<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${domain}${path}"><meta property="og:locale" content="de_${market.toUpperCase()}"><meta property="og:image" content="${domain}/assets/klima-wp-logo.png"><script type="application/ld+json">${schema}</script><style>${css}</style>${Object.hasOwn(planningPagesDe,path)?'<script src="/planning-tools.js" defer></script>':""}${path==="/co2/anfrage"&&send?'<script src="/dach-form.js" defer></script>':""}</head><body><a class="skip" href="#main">Zum Inhalt</a><header class="header"><div class="wrap head"><a class="brand" href="/" aria-label="KLIMA-WP Startseite"><img src="/assets/klima-wp-logo-header.png" alt="KLIMA-WP" width="936" height="153"></a><nav class="nav desktop-nav" aria-label="Hauptnavigation">${href("/co2-waermepumpen","Großwärmepumpen")}${href("/co2-kaelteanlagen","Kälteanlagen")}${href("/co2-energiezentralen","Energiezentralen")}${href("/fachpartner","Fachpartner")}${href("/wissen","Fachwissen")}<a href="https://klima-wp.ch/co2-planungsrechner">Planerbereich</a>${href("/ueber-uns","Über uns")}${cta}</nav><details class="mobile-menu"><summary>Menü <span aria-hidden="true">☰</span></summary><nav class="nav" aria-label="Mobile Hauptnavigation">${href("/co2-waermepumpen","Großwärmepumpen")}${href("/co2-kaelteanlagen","Kälteanlagen")}${href("/co2-energiezentralen","Energiezentralen")}${href("/fachpartner","Fachpartner")}${href("/wissen","Fachwissen")}<a href="https://klima-wp.ch/co2-planungsrechner">Planerbereich</a>${href("/ueber-uns","Über uns")}${cta}</nav></details></div></header><main id="main">${content}</main><footer><div class="wrap foot"><div><strong>KLIMA-WP · Schweizer Unternehmen</strong><p>CO₂-Systeme für Deutschland und Österreich.<br><a href="mailto:info@klima-wp.ch">info@klima-wp.ch</a></p></div><div><a href="https://klima-wp.ch/">Schweiz 🇨🇭</a><a href="https://klima-wp.de${path}">Deutschland 🇩🇪</a><a href="https://klima-wp.at${path}">Österreich 🇦🇹</a><a href="https://klima-wp.com/">International · EN</a><p>${href("/impressum","Impressum")} ${href("/datenschutz","Datenschutz")}</p></div></div></footer></body></html>`;
}

async function dachFetch(request,env){
 const url=new URL(request.url), host=url.hostname.toLowerCase(), validHost=host==="klima-wp.de"||host==="klima-wp.at", market=host==="klima-wp.at"||(!validHost&&url.searchParams.get("market")==="at")?"at":"de";
 const live=validHost&&env.DACH_PUBLIC==="true"&&Boolean(env.DACH_IMPRINT?.trim())&&Boolean(env.DACH_PRIVACY?.trim());
 const send=validHost&&(live||env.ENQUIRY_PUBLIC==="true");
 const path=url.pathname.replace(/\/+$/,"")||"/";
 const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin",...(!live?{"X-Robots-Tag":"noindex, nofollow"}:{})};
 const respond=(body,status=200,type="text/html; charset=utf-8",extra={})=>new Response(request.method==="HEAD"?null:body,{status,headers:{...headers,"Content-Type":type,...extra}});
 const json=(body,status)=>respond(JSON.stringify(body),status,"application/json; charset=utf-8");
 if(["www.klima-wp.de","www.klima-wp.at"].includes(host)){url.hostname=host.slice(4);return Response.redirect(url.href,301);}
 if(path==="/api/form"){
  if(request.method!=="POST")return json({success:false,error:"Method not allowed"},405);
  if(!send)return json({success:false,error:"Anfrageversand noch nicht freigegeben."},503);
  if(request.headers.get("Origin")!==url.origin)return json({success:false,error:"Ungültige Herkunft."},403);
  if(!(request.headers.get("content-type")||"").toLowerCase().startsWith("multipart/form-data"))return json({success:false,error:"Ungültiges Formular."},415);
  const max=8*1024*1024;
  if(Number(request.headers.get("content-length")||0)>max)return json({success:false,error:"Anfrage zu groß."},413);
  try{
   const reader=request.body.getReader(), chunks=[];let total=0;
   while(true){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();return json({success:false,error:"Anfrage zu groß."},413);}chunks.push(value);}
   const raw=new Blob(chunks);
   const f=await new Response(raw,{headers:{"content-type":request.headers.get("content-type")}}).formData();
   const land=String(f.get("projektland")||"");
   if(!["Deutschland","Österreich"].includes(land)||!String(f.get("firma")||"").trim()||!String(f.get("kundenrolle")||"").trim())return json({success:false,error:"Bitte Firma, Funktion und Projektland angeben."},400);
   if(String(f.get("datennutzung"))!=="Ja")return json({success:false,error:"Bitte Datenschutzhinweise bestätigen."},400);
   f.set("_form_type","co2_projekt");f.set("anfragekanal",host+" / B2B / "+land);f.set("standort_ort",land+" "+String(f.get("standort_ort")||"").trim());f.delete("projektland");
   const result=await env.CH_BACKEND.fetch(new Request("https://klima-wp.ch/api/form",{method:"POST",body:f}));
   return new Response(result.body,{status:result.status,headers:{...headers,"Content-Type":"application/json; charset=utf-8"}});
  }catch(e){return json({success:false,error:"Anfrage konnte nicht verarbeitet werden. Bitte kontaktieren Sie uns per E-Mail."},500);}
 }
 if(!["GET","HEAD"].includes(request.method))return respond("Method not allowed",405,"text/plain; charset=utf-8");
 if(path==="/dach-form.js")return respond(`(()=>{const form=document.querySelector("#inquiry");if(!form)return;const button=form.querySelector("button"),result=document.querySelector("#result");button.disabled=false;form.addEventListener("submit",async e=>{e.preventDefault();button.disabled=true;result.textContent="Anfrage wird gesendet …";try{const r=await fetch("/api/form",{method:"POST",body:new FormData(form)});const d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||"Versand fehlgeschlagen.");result.textContent="Vielen Dank. Ihre Anfrage wurde übermittelt. "+(d.reference||"");form.reset();}catch(e){result.textContent=e.message;}finally{button.disabled=false;}});})();`,200,"application/javascript; charset=utf-8");
 if(path==="/robots.txt")return respond(live?`User-agent: *\nAllow: /\nSitemap: https://klima-wp.${market}/sitemap.xml\n`:"User-agent: *\nDisallow: /\n",200,"text/plain; charset=utf-8");
 if(path==="/sitemap.xml"){if(!live)return respond("Not found",404,"text/plain; charset=utf-8");return respond(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(pages).map(p=>`<url><loc>https://klima-wp.${market}${p}</loc></url>`).join("")}</urlset>`,200,"application/xml; charset=utf-8");}
 if(/^\/assets\/(klima-wp-logo(?:-header)?\.png|verdichter\.webp|anlage\.webp|waermetauscher\.webp)$/.test(path))return env.ASSETS.fetch(request);
 if(Object.hasOwn(pages,path)||["/impressum","/datenschutz"].includes(path)){let html=renderDach(path,market,live,env,send,url.searchParams);if(!validHost&&market==="at")html=html.replace(/href="(\/(?!\/)[^"#]*)"/g,(all,p)=>p.includes("market=at")?all:'href="'+p+(p.includes("?")?'&amp;':'?')+'market=at"');return respond(html);}
 return respond('<!doctype html><html lang="de"><meta charset="utf-8"><title>Seite nicht gefunden</title><h1>Seite nicht gefunden</h1><a href="/">Zur Startseite</a></html>',404);
}


const internationalPages={
 "/":{title:"Industrial CO₂ Heat Pumps | Swiss Engineering & International Supply",heading:"Industrial CO₂ heat pumps.",kicker:"Swiss CO₂ engineering · International B2B",lead:"High-temperature heat pumps using natural refrigerant R744. Application-specific equipment selection, technical engineering and international supply."},
 "/industrial-heat-pumps":{title:"Industrial CO₂ Heat Pumps & Large-Scale Heat Pumps",heading:"CO₂ heat pumps for industrial applications.",kicker:"Industrial heat pumps · R744",lead:"Project-specific heat pump systems for process heat, commercial hot water, district heating and waste heat recovery.",image:"verdichter.webp",sections:[["Application-specific selection","We assess required heating capacity, source temperatures, supply and return temperatures, operating hours and the installation environment before selecting equipment."],["Heat sources","Water, brine, ambient air and industrial waste heat may be suitable depending on the available source and operating conditions."],["Equipment supply","Technical specifications, defined equipment scope and interface documentation support integration by your local engineering and installation partners."]]},
 "/high-temperature-heat-pumps":{title:"High-Temperature CO₂ Heat Pumps | R744",heading:"High-temperature heat pumps with R744.",kicker:"High-temperature heating",lead:"For applications requiring elevated water temperatures, CO₂ heat pumps can be an attractive option when the heat source, return temperature and temperature lift are appropriate.",image:"waermetauscher.webp",sections:[["Temperature requirements","A high supply temperature alone does not establish performance. The water inlet temperature, temperature glide, heat source and operating profile are critical."],["Transcritical CO₂ technology","Above the critical pressure, heat is rejected in a gas cooler without condensation. A suitable water temperature profile can improve heat transfer and cycle performance."],["Performance evaluation","Heating capacity, achievable temperatures and COP must be confirmed for the selected equipment and actual operating points, including auxiliary power."]]},
 "/waste-heat-recovery":{title:"Industrial Waste Heat Recovery with CO₂ Heat Pumps",heading:"Turn available waste heat into useful heat.",kicker:"Industrial waste heat recovery",lead:"Recover heat from cooling circuits, refrigeration systems or technical processes and assess its potential for useful hot water or process heating.",image:"anlage.webp",sections:[["Assess the heat source","Record available temperature range, flow, medium, permissible cooling and operating hours."],["Match the heat demand","Define required heating capacity, supply and return temperatures and simultaneous demand. Consider storage and variable load when relevant."],["Compare system options","Evaluate energy consumption, installation interfaces and expected operating hours. Avoid counting the same recovered heat twice in the energy balance."]]},
 "/engineering-supply":{title:"Heat Pump Engineering & International Equipment Supply",heading:"Engineering and equipment supply, from Switzerland.",kicker:"International B2B",lead:"We work with engineering consultants, industrial operators, energy service companies and local installation contractors.",sections:[["Engineering","Equipment selection and technical coordination based on your application, including agreed documentation and interface requirements."],["International delivery","Worldwide project enquiries are welcome. Delivery availability, manufacturer distribution rights, export restrictions, local approvals, electrical requirements and commercial terms are confirmed individually before an order is accepted."],["Local installation","Installation and local regulatory compliance are allocated to the appropriate project parties. Commissioning support and remote monitoring for supplied equipment may be agreed separately."]]},
 "/about":{title:"About KLIMA-WP | Swiss CO₂ Engineering",heading:"Swiss expertise in CO₂ heat pump systems.",kicker:"About KLIMA-WP",lead:"KLIMA-WP is a Swiss CO₂ system supplier focused on professional heating and cooling technology. Our international offering focuses on industrial heat pumps.",sections:[["One technical focus","Application-specific selection and technical coordination of systems using natural refrigerant R744."],["International cooperation","We work with local professional partners and industrial clients. Our international website is not a claim of local branches or nationwide service coverage."],["Your project","Share your operating requirements and destination. We will assess equipment suitability and delivery feasibility before making an offer."]]},
 "/request-quotation":{title:"Request a Quotation | Industrial CO₂ Heat Pumps",heading:"Tell us about your heat pump project.",kicker:"International B2B enquiry",lead:"Send your project requirements and destination. Detailed technical information is optional at this stage."}
};
Object.assign(internationalPages,planningPagesEn,englishApplications);
function internationalHtml(path,preview,live,env,send=live,params){
 const preset=heatPreset(params,true),appFlow=params?.get("flow")==="app";
 const d=internationalPages[path],legal=path==="/legal-notice"||path==="/privacy",title=legal?(path==="/legal-notice"?"Legal notice":"Privacy notice"):d.title,desc=legal?title+" | KLIMA-WP":d.lead,domain="https://klima-wp.com";
 const local=p=>p+(preview?"?market=com":"");
 const link=(p,label,cls="")=>'<a href="'+local(p)+'"'+(cls?' class="'+cls+'"':'')+(p===path?' aria-current="page"':'')+'>'+esc(label)+'</a>';
 const cta=link("/request-quotation","Request a quotation ↗","button");
 const nav=link("/industrial-heat-pumps","Industrial heat pumps")+link("/high-temperature-heat-pumps","High-temperature")+link("/waste-heat-recovery","Waste heat")+link("/engineering-supply","Engineering & supply")+'<a href="https://klima-wp.ch/co2-kreisprozess-simulator?mode=heat">Design tool (DE)</a>'+link("/about","About us")+cta;
 const home=appMarketHome("com",preview);
 const details=d?.sections?`<section class="section"><div class="wrap split"><div>${d.sections.map(([h,t])=>`<article><h2>${esc(h)}</h2><p>${esc(t)}</p></article>`).join("")}</div>${d.image?`<img class="plant" src="/assets/${d.image}" alt="${esc(d.heading)}" loading="lazy">`:`<div class="callout"><h2>Discuss your application.</h2><p>Worldwide project enquiries welcome. Supply subject to project and destination review.</p>${cta}</div>`}</div></section>`:"";
 const form=`<section class="section"><div class="wrap narrow"><h2>Project details</h2>${send?"":'<p class="notice">This form is not available on the preview address.</p>'}<form id="inquiry" action="/api/form" method="post" enctype="multipart/form-data"><div hidden aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><div class="fields"><label>Company *<input name="firma" required maxlength="150" autocomplete="organization"></label><label>Destination country *<input name="projektland" required maxlength="100" autocomplete="country-name"></label><label>First name *<input name="vorname" required maxlength="100" autocomplete="given-name"></label><label>Last name *<input name="name" required maxlength="100" autocomplete="family-name"></label><label>Business email *<input name="email" type="email" required maxlength="254" autocomplete="email"></label><label>Phone<input name="telefon" type="tel" maxlength="60" autocomplete="tel"></label><label>Your role *<select name="kundenrolle" required><option value="">Please select</option>${partnerOptions("com",params)}</select></label><label>Project city / region<input name="standort_ort" maxlength="150"></label></div><label>Project description<textarea name="bemerkungen" rows="5" maxlength="5000"></textarea></label><details${!appFlow&&(preset.source||preset.app)?" open":""}><summary>Technical requirements (optional)</summary><div class="fields"><label>Heating capacity (kW)<input name="heizleistung_kw" type="number" min="0" max="100000" step="any"></label><label>Supply water temperature (°C)<input name="heizwasser_vorlauf_c" type="number" min="-100" max="150" step="any"></label><label>Return water temperature (°C)<input name="heizwasser_ruecklauf_c" type="number" min="-100" max="150" step="any"></label><label>Source inlet temperature (°C)<input name="quelle_eintritt_c" type="number" min="-100" max="150" step="any"></label><label>Source outlet temperature (°C)<input name="quelle_austritt_c" type="number" min="-100" max="150" step="any"></label><label>Heat source<input name="waermequelle" maxlength="150" value="${esc(preset.source)}"></label><label>Heat application<input name="waermeanwendung" maxlength="150" value="${esc(preset.app)}"></label></div></details><label>Project documents (optional)<input type="file" name="unterlagen" multiple accept=".pdf,.jpg,.jpeg,.png,.webp"><small>Up to 5 files, 3 MB each, 5 MB total.</small></label><p>Business enquiries only. Your details are sent to KLIMA-WP in Switzerland for enquiry processing.</p><label class="check"><input type="checkbox" name="datennutzung" value="Ja" required> I agree to the processing of my details to respond to this enquiry. ${live?link("/privacy","Privacy notice"):""}</label><button class="button" type="submit" disabled>Send enquiry ↗</button><p id="result" role="status" aria-live="polite"></p><noscript>Please email info@klima-wp.ch.</noscript></form></div></section>`;
 const content=path==="/"?home:legal?`<section class="section"><div class="wrap narrow"><h1>${title}</h1><div class="legal">${esc((path==="/legal-notice"?env.INT_IMPRINT:env.INT_PRIVACY)||"Preview — legal information pending approval.")}</div></div></section>`:`<section class="hero"><div class="wrap"><p class="eyebrow">${d.kicker}</p><h1>${d.heading}</h1><p class="lead">${d.lead}</p><p class="coverage">Swiss expertise · Worldwide project enquiries · B2B only</p>${path==="/request-quotation"?'<a class="button" href="#inquiry">Start your enquiry ↓</a>':cta}</div></section>${path==="/"?home+applicationLinks(true,preview)+planningLinks(true,preview):path==="/engineering-calculators"?planningCalculators(true,preview):path==="/project-checklist"?planningChecklist(true,preview):path==="/engineering-supply"?partnerProduct("com",preview):path==="/request-quotation"?form:path==="/industrial-heat-pumps"?heatProduct(true,"com",preview)+applicationLinks(true,preview)+planningLinks(true,preview):Object.hasOwn(systemDetails,path)?systemProduct(path,"com",preview)+applicationLinks(true,preview)+planningLinks(true,preview):details+(Object.hasOwn(englishApplications,path)?applicationLinks(true,preview)+planningLinks(true,preview):"")}${path==="/request-quotation"?"":`<section class="section dark"><div class="wrap split"><div><h2>Let’s discuss your next heat pump project.</h2><p>Equipment availability and delivery terms are assessed for each destination.</p></div><div>${cta}</div></div></section>`}`;
 const schema=JSON.stringify({"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":"https://klima-wp.ch/#organization",name:"KLIMA-WP",url:"https://klima-wp.ch/",email:"info@klima-wp.ch"},{"@type":"WebSite","@id":domain+"/#website",url:domain+"/",name:"KLIMA-WP International",inLanguage:"en",publisher:{"@id":"https://klima-wp.ch/#organization"}},{"@type":"WebPage","@id":domain+path+"#page",url:domain+path,name:title,description:desc,inLanguage:"en",isPartOf:{"@id":domain+"/#website"}}]});
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | KLIMA-WP</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="${live?"index,follow,max-image-preview:large":"noindex,nofollow"}"><link rel="canonical" href="${domain}${path}">${seoAlternates(path,"com")}<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${domain}${path}"><meta property="og:image" content="${domain}/assets/klima-wp-logo.png"><script type="application/ld+json">${schema}</script><style>${sharedCss+heatCss+planningCss+partnerCss+appHomeCss}</style>${Object.hasOwn(planningPagesEn,path)?'<script src="/planning-tools.js" defer></script>':""}${path==="/request-quotation"&&send?'<script src="/international-form.js" defer></script>':""}</head><body><a class="skip" href="#main">Skip to content</a><header class="header"><div class="wrap head"><a class="brand" href="${local("/")}" aria-label="KLIMA-WP home"><img src="/assets/klima-wp-logo-header.png" alt="KLIMA-WP" width="936" height="153"></a><nav class="nav desktop-nav" aria-label="Main navigation">${nav}</nav><details class="mobile-menu"><summary>Menu <span aria-hidden="true">☰</span></summary><nav class="nav" aria-label="Mobile navigation">${nav}</nav></details></div></header><main id="main">${content}</main><footer><div class="wrap foot"><div><strong>KLIMA-WP · Swiss CO₂ engineering</strong><p>International industrial heat pump supply.<br><a href="mailto:info@klima-wp.ch">info@klima-wp.ch</a></p></div><div><a href="https://klima-wp.ch/">Switzerland</a><a href="https://klima-wp.de/">Germany</a><a href="https://klima-wp.at/">Austria</a>${link("/","International")}<p>${link("/legal-notice","Legal notice")} ${link("/privacy","Privacy")}</p></div></div></footer></body></html>`;
}
async function internationalFetch(request,env){
 const url=new URL(request.url),host=url.hostname.toLowerCase(),preview=host!=="klima-wp.com",live=!preview&&env.INT_PUBLIC==="true"&&Boolean(env.INT_IMPRINT?.trim())&&Boolean(env.INT_PRIVACY?.trim());
 const send=!preview&&(live||env.ENQUIRY_PUBLIC==="true");
 const path=url.pathname.replace(/\/+$/,"")||"/",headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin",...(!live?{"X-Robots-Tag":"noindex, nofollow"}:{})};
 const respond=(body,status=200,type="text/html; charset=utf-8")=>new Response(request.method==="HEAD"?null:body,{status,headers:{...headers,"Content-Type":type}});
 const json=(body,status)=>respond(JSON.stringify(body),status,"application/json; charset=utf-8");
 if(host==="www.klima-wp.com"){url.hostname="klima-wp.com";return Response.redirect(url.href,301);}
 if(path==="/api/form"){
  if(request.method!=="POST")return json({success:false,error:"Method not allowed"},405);
  if(!send)return json({success:false,error:"Enquiry submission is not enabled."},503);
  if(request.headers.get("Origin")!==url.origin)return json({success:false,error:"Invalid origin."},403);
  if(!(request.headers.get("content-type")||"").toLowerCase().startsWith("multipart/form-data"))return json({success:false,error:"Invalid form."},415);
  const max=8*1024*1024;
  if(Number(request.headers.get("content-length")||0)>max)return json({success:false,error:"Enquiry too large."},413);
  try{
   const reader=request.body.getReader(),chunks=[];let total=0;
   while(true){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();return json({success:false,error:"Enquiry too large."},413);}chunks.push(value);}
   const f=await new Response(new Blob(chunks),{headers:{"content-type":request.headers.get("content-type")}}).formData(), country=String(f.get("projektland")||"").trim();
   if(!country||country.length>100||!String(f.get("firma")||"").trim()||!String(f.get("kundenrolle")||"").trim()||f.get("datennutzung")!=="Ja")return json({success:false,error:"Please complete the required fields."},400);
   f.set("_form_type","co2_projekt");f.set("system","HEAT");f.set("projektart","Noch offen");f.set("anfragekanal","klima-wp.com / International B2B / "+country);f.set("standort_ort",country+" "+String(f.get("standort_ort")||"").trim());f.delete("projektland");
   const result=await env.CH_BACKEND.fetch(new Request("https://klima-wp.ch/api/form",{method:"POST",body:f}));
   const data=await result.json();return json(data.success?{success:true,reference:data.reference}:{success:false,error:"Enquiry could not be sent. Please check your details and attachments or contact us by email."},result.status);
  }catch{return json({success:false,error:"Enquiry could not be sent. Please contact us by email."},500);}
 }
 if(!["GET","HEAD"].includes(request.method))return respond("Method not allowed",405,"text/plain");
 if(path==="/international-form.js")return respond(`(()=>{const form=document.querySelector("#inquiry");if(!form)return;const button=form.querySelector("button"),out=document.querySelector("#result");button.disabled=false;form.addEventListener("submit",async e=>{e.preventDefault();button.disabled=true;out.textContent="Sending enquiry…";try{const r=await fetch("/api/form",{method:"POST",body:new FormData(form)});const d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||"Unable to send enquiry.");out.textContent="Thank you. Your enquiry has been received. "+(d.reference||"");form.reset();}catch(e){out.textContent=e.message;}finally{button.disabled=false;}});})();`,200,"application/javascript; charset=utf-8");
 if(path==="/robots.txt")return respond(live?"User-agent: *\nAllow: /\nSitemap: https://klima-wp.com/sitemap.xml\n":"User-agent: *\nDisallow: /\n",200,"text/plain; charset=utf-8");
 if(path==="/sitemap.xml")return live?respond(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(internationalPages).map(p=>`<url><loc>https://klima-wp.com${p}</loc></url>`).join("")}</urlset>`,200,"application/xml; charset=utf-8"):respond("Not found",404,"text/plain");
 if(/^\/assets\/(klima-wp-logo(?:-header)?\.png|verdichter\.webp|anlage\.webp|waermetauscher\.webp)$/.test(path))return env.ASSETS.fetch(request);
 if(Object.hasOwn(internationalPages,path)||["/legal-notice","/privacy"].includes(path))return respond(internationalHtml(path,preview,live,env,send,url.searchParams));
 return respond('<!doctype html><html lang="en"><meta charset="utf-8"><title>Page not found | KLIMA-WP</title><h1>Page not found</h1><a href="/?market=com">Home</a></html>',404);
}
async function routeFetch(request,env){
 if(new URL(request.url).pathname==="/planning-tools.js"&&["GET","HEAD"].includes(request.method))return new Response(request.method==="HEAD"?null:"("+planningScript.toString()+")();",{headers:{"Content-Type":"application/javascript; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"}});
 const url=new URL(request.url),host=url.hostname.toLowerCase();
 if(host==="klima-wp.com"||host==="www.klima-wp.com"||(!["klima-wp.de","klima-wp.at","www.klima-wp.de","www.klima-wp.at"].includes(host)&&url.searchParams.get("market")==="com"))return internationalFetch(request,env);
 return dachFetch(request,env);
}
export default {fetch:routeFetch};

