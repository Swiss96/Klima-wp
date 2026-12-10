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

function renderDach(path,market,live,env){
 const country=market==="at"?"Österreich":"Deutschland", domain="https://klima-wp."+market, data=pages[path], legal=path==="/impressum"||path==="/datenschutz";
 const locale=marketCopy[market];
 const title=legal?(path==="/impressum"?"Impressum":"Datenschutz"):data.title+" | "+country;
 const desc=legal?title+" – KLIMA-WP":data.desc+" "+locale.delivery+".";
 const href=(p,label)=>`<a href="${p}"${p===path?' aria-current="page"':""}>${label}</a>`;
 const cards=[["/co2-waermepumpen","verdichter.webp","CO₂-Großwärmepumpen","Warmwasser, Prozesswärme, Abwärmenutzung und Gebäudewärme."],["/co2-kaelteanlagen","anlage.webp","CO₂-Kälteanlagen","Verdichterverbunde, Kaltwasser- und Soleanlagen."],["/co2-energiezentralen","waermetauscher.webp","CO₂-Energiezentralen","Kombinierte Wärme- und Kälteerzeugung."]];
 const cta=`<a class="button" href="/co2/anfrage">Projekt anfragen ↗</a>`;
 const home=`<section class="section"><div class="wrap"><p class="eyebrow">Unsere Anlagen</p><h2>Welches System benötigen Sie?</h2><div class="grid">${cards.map(([p,img,h,d])=>`<a class="tile" href="${p}"><img src="/assets/${img}" alt="${esc(h)}" loading="lazy"><div><h3>${h}</h3><p>${d}</p><strong>Mehr erfahren ↗</strong></div></a>`).join("")}</div></div></section><section class="section pale"><div class="wrap split"><div><p class="eyebrow">Für Fachpartner</p><h2>Ihre Kunden bleiben Ihre Kunden.</h2><p>Wir arbeiten mit ${esc(locale.role)} sowie gewerblichen Betreibern zusammen. Sie erhalten eine abgestimmte Anlage mit definierten Schnittstellen.</p><a href="/fachpartner">Fachpartnerschaft entdecken ↗</a></div><div><h2>Von der Auslegung zur Lieferung.</h2><ol><li>Betriebspunkte und Projektanforderungen klären.</li><li>Anlagenkonfiguration und Angebot abstimmen.</li><li>Lieferung nach Deutschland oder Österreich; lokale Installation bauseits.</li><li>Inbetriebnahmeunterstützung und Betreuung nach Vereinbarung.</li></ol></div></div></section>`;
 const detail=data?.sections?`<section class="section"><div class="wrap split"><div>${data.sections.map(([h,d])=>`<article><h2>${esc(h)}</h2><p>${esc(d)}</p></article>`).join("")}</div>${data.image?`<img class="plant" src="/assets/${data.image}" alt="${esc(data.title)}" loading="lazy">`:`<div class="callout"><h2>Ein Ansprechpartner für Ihre Anlagenlieferung.</h2><p>Schweizer Engineering. Deutschland- und österreichweite Lieferung. B2B.</p>${cta}</div>`}</div></section>`:"";
 const resources=`<section class="section"><div class="wrap"><p class="eyebrow">CO₂-Fachwissen</p><h2>Technische Grundlagen für Ihr Projekt.</h2><div class="grid">${Object.entries(knowledge).map(([p,d])=>`<article><h3>${esc(d.title)}</h3><p>${esc(d.desc)}</p><a href="${p}">Fachbeitrag lesen ↗</a></article>`).join("")}</div></div></section>`;
 const related=data?.related?`<section class="section pale"><div class="wrap"><h2>Passende Systeme und Fachinformationen.</h2>${data.related.map(([p,label])=>`<p><a href="${p}">${esc(label)} ↗</a></p>`).join("")}</div></section>`:"";
 const form=`<section class="section"><div class="wrap narrow"><h2>Ihre Projektangaben</h2>${live?"":'<p class="notice">Vorschau: Versand ist bis zur Freigabe deaktiviert.</p>'}<form id="inquiry" action="/api/form" method="post" enctype="multipart/form-data"><input type="hidden" name="_form_type" value="co2_projekt"><div hidden aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><div class="fields"><label>Firma *<input name="firma" required maxlength="150" autocomplete="organization"></label><label>Projektland *<select name="projektland" required><option${market==="de"?" selected":""}>Deutschland</option><option${market==="at"?" selected":""}>Österreich</option></select></label><label>Vorname *<input name="vorname" required maxlength="100" autocomplete="given-name"></label><label>Nachname *<input name="name" required maxlength="100" autocomplete="family-name"></label><label>Geschäftliche E-Mail *<input name="email" type="email" required maxlength="254" autocomplete="email"></label><label>Telefon<input name="telefon" type="tel" maxlength="60" autocomplete="tel"></label><label>Sie sind *<select name="kundenrolle" required><option value="">Bitte wählen</option><option>TGA-Planungsbüro</option><option>Kälteanlagenbauer</option><option>SHK-Fachbetrieb</option><option>Industrie / Gewerbe</option><option>Energieversorger / Contractor</option><option>Sonstiges Unternehmen</option></select></label><label>Projektstandort (PLZ / Ort)<input name="standort_ort" maxlength="150"></label><label>Anlagentyp *<select name="system" required><option value="">Bitte wählen</option><option value="HEAT">Großwärmepumpe</option><option value="COOL">Kälteanlage</option><option value="CHILL">Kaltwassersatz / Sole</option><option value="ENERGY">Energiezentrale</option><option value="OPEN">Noch offen</option></select></label><label>Projektart<select name="projektart"><option>Noch offen</option><option>Neuanlage</option><option>Anlagenersatz</option><option>Erweiterung</option></select></label></div><label>Projektbeschreibung<textarea name="bemerkungen" rows="5" maxlength="5000"></textarea></label><details><summary>Technische Angaben ergänzen</summary><div class="fields"><label>Heizleistung (kW)<input type="number" name="heizleistung_kw" min="0" max="100000" step="any"></label><label>Kälteleistung (kW)<input type="number" name="kaelteleistung_kw" min="0" max="100000" step="any"></label><label>Heizwasser Vorlauf (°C)<input type="number" name="heizwasser_vorlauf_c" min="-100" max="150" step="any"></label><label>Heizwasser Rücklauf (°C)<input type="number" name="heizwasser_ruecklauf_c" min="-100" max="150" step="any"></label><label>Wärmequelle Eintritt (°C)<input type="number" name="quelle_eintritt_c" min="-100" max="150" step="any"></label><label>Kaltwasser Vorlauf (°C)<input type="number" name="kaltwasser_vorlauf_c" min="-100" max="150" step="any"></label></div></details><label>Projektunterlagen (optional)<input type="file" name="unterlagen" multiple accept=".pdf,.jpg,.jpeg,.png,.webp"><small>Maximal 5 Dateien, 3 MB je Datei, insgesamt 5 MB.</small></label><p>Nur für gewerbliche Projekte. Ihre Daten werden zur Bearbeitung Ihrer Anfrage an KLIMA-WP in der Schweiz übermittelt. Bitte keine unberechtigten Daten Dritter hochladen.</p><label class="check"><input type="checkbox" name="datennutzung" value="Ja" required> Ich bin mit der Verarbeitung zur Anfragebearbeitung einverstanden und habe die <a href="/datenschutz">Datenschutzhinweise</a> zur Kenntnis genommen.</label><button class="button" type="submit" disabled>Projektanfrage senden ↗</button><p id="result" role="status" aria-live="polite"></p><noscript>Bitte kontaktieren Sie uns per E-Mail: info@klima-wp.ch.</noscript></form></div></section>`;
 const content=legal?`<section class="section"><div class="wrap narrow"><h1>${title}</h1><div class="legal">${esc((path==="/impressum"?env.DACH_IMPRINT:env.DACH_PRIVACY)||"Vorschau – rechtlich geprüfte Angaben vor Veröffentlichung ergänzen.")}</div></div></section>`:`<section class="hero"><div class="wrap"><p class="eyebrow">${data.kicker}</p><h1>${data.heading}</h1><p class="lead">${data.lead}</p><p class="coverage">${esc(locale.coverage)} · Ausschließlich B2B</p>${path==="/co2/anfrage"?'<a class="button" href="#inquiry">Anfrage starten ↓</a>':cta}</div></section>${path==="/"?home+resources:path==="/wissen"?resources:path==="/co2/anfrage"?form:detail+related}${path==="/co2/anfrage"?"":`<section class="section dark"><div class="wrap split"><div><h2>Ihr nächstes CO₂-Projekt.</h2><p>Besprechen Sie Ihre Anforderungen mit uns – auch wenn noch nicht alle technischen Daten feststehen.</p></div><div>${cta}</div></div></section>`}`;
 const css=`:root{color-scheme:light;--navy:#0B2534;--blue:#146A8B;--cyan:#82E9FF;--ink:#132E3B;--muted:#49616d;--line:#cbd7de;--surface:#F3F6F8;--gutter:clamp(20px,4vw,48px);--max:1240px}*,*::before,*::after{box-sizing:border-box}html{scroll-padding-top:96px}body{margin:0;color:var(--ink);background:#fff;font:400 1rem/1.6 Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}a{color:var(--blue);text-underline-offset:.2em}a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid var(--blue);outline-offset:4px}.wrap{width:min(calc(100% - 2 * var(--gutter)),var(--max));margin-inline:auto}.narrow{max-width:790px}.header{position:sticky;top:0;z-index:20;background:var(--navy);color:#fff;border-bottom:1px solid #ffffff20}.head{display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:84px;padding-block:12px}.brand{flex-shrink:0;display:block}.brand img{display:block;width:190px;max-width:100%;height:auto}.nav{display:flex;align-items:center;justify-content:flex-end;gap:clamp(12px,1.4vw,22px)}.nav a:not(.button){color:white;text-decoration:none;font-size:.9rem;font-weight:600;white-space:nowrap;min-height:44px;display:inline-flex;align-items:center}.nav a:hover,.nav a[aria-current]{text-decoration:underline;text-underline-offset:6px}.nav a[aria-current]{color:var(--cyan)}.mobile-menu{display:none}.header :focus-visible,.dark :focus-visible,.hero :focus-visible,footer :focus-visible{outline-color:var(--cyan)}.button{display:inline-flex;min-height:50px;align-items:center;justify-content:center;gap:8px;background:var(--blue);color:white;border:1px solid transparent;border-radius:6px;padding:12px 20px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer;white-space:nowrap}.button:hover{background:#0e526e}.button:disabled{opacity:.45;cursor:not-allowed}.hero,.dark{background:var(--navy);color:white}.hero{padding-block:clamp(38px,6vw,76px)}.hero h1{font-size:clamp(2.125rem,4.6vw,3.65rem);line-height:1.08;letter-spacing:-.035em;max-width:23ch;margin:0 0 18px}.lead{max-width:64ch;font-size:clamp(1.05rem,1.7vw,1.25rem);color:#e3edf2;margin:0 0 20px}.eyebrow{font-size:.8125rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;margin:0 0 12px;color:var(--blue)}.hero .eyebrow{color:var(--cyan)}.coverage{font-weight:600;font-size:.92rem;color:#d2e3eb;margin:20px 0 24px}.section{padding-block:clamp(36px,5vw,68px)}.pale{background:var(--surface)}h2,h3{line-height:1.2;letter-spacing:-.025em;margin:0 0 14px}h2{font-size:clamp(1.5rem,3vw,2.25rem)}h3{font-size:clamp(1.2rem,2vw,1.5rem)}p{margin:0 0 16px;max-width:72ch}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,3vw,36px);margin-top:24px}.tile{display:flex;flex-direction:column;min-width:0;text-decoration:none;color:var(--ink)}.tile img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:4px;display:block;margin-bottom:17px}.tile div{display:flex;flex-direction:column;flex:1}.tile p{color:var(--muted)}.tile strong{color:var(--blue);margin-top:auto}.tile:hover strong{text-decoration:underline}.split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(26px,6vw,84px);align-items:start}.plant{width:100%;max-height:500px;object-fit:cover;border-radius:4px}article{margin-bottom:28px}.callout{padding:25px;background:var(--surface);border-radius:6px}.pale ol{padding-left:24px;margin:0}.pale li{padding:0 0 12px 5px;margin-bottom:12px;border-bottom:1px solid var(--line)}footer{background:var(--navy);color:#d2e3eb;border-top:1px solid #ffffff20;padding:38px 0}.foot{display:flex;justify-content:space-between;gap:22px;flex-wrap:wrap}.foot a{color:#d2e3eb;display:inline-block;margin-right:14px;font-size:.94rem}.foot strong{color:#fff}.foot p{margin:12px 0 0}.legal{white-space:pre-wrap;overflow-wrap:anywhere}.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}form label{display:block;font-weight:600;margin:10px 0}form input:not([type=checkbox]),form select,form textarea{width:100%;padding:11px;border:1px solid #aabfc2;border-radius:4px;font:inherit;background:white;color:var(--ink)}form small{display:block;font-weight:400}form details{border:1px solid var(--line);border-radius:6px;padding:15px;margin:18px 0}form summary{cursor:pointer;font-weight:700}.check{font-weight:400;display:block}.notice{background:var(--surface);padding:13px}.skip{position:absolute;left:16px;top:8px;transform:translateY(-200%);z-index:100;background:#fff;padding:12px}.skip:focus{transform:none}@media(max-width:1250px){.desktop-nav{display:none}.head{min-height:72px;position:relative}.brand img{width:180px}.mobile-menu{display:block}.mobile-menu summary{display:flex;align-items:center;gap:10px;border:1px solid #ffffff60;border-radius:6px;padding:8px 12px;min-height:44px;cursor:pointer;font-weight:600;list-style:none}.mobile-menu summary::-webkit-details-marker{display:none}.mobile-menu .nav{position:absolute;top:100%;left:calc(-1 * var(--gutter));right:calc(-1 * var(--gutter));padding:14px var(--gutter) 22px;background:var(--navy);border-top:1px solid #ffffff20;display:flex;align-items:stretch;flex-direction:column;gap:4px;max-height:calc(100dvh - 85px);overflow:auto}.mobile-menu .nav .button{align-self:flex-start}.mobile-menu:not([open]) .nav{display:none}}@media(max-width:760px){.grid,.split,.fields{grid-template-columns:minmax(0,1fr);gap:20px}.tile{padding-bottom:20px;border-bottom:1px solid var(--line)}.tile:last-child{padding-bottom:0;border:0}.tile img{aspect-ratio:16/9;margin-bottom:12px}.brand img{width:164px}.head{min-height:68px}.hero .button{width:100%;white-space:normal}}`;
 const schema=JSON.stringify({"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":"https://klima-wp.ch/#organization",name:"KLIMA-WP",url:"https://klima-wp.ch/",email:"info@klima-wp.ch",areaServed:[{"@type":"Country",name:"Germany"},{"@type":"Country",name:"Austria"}]},{"@type":"WebSite","@id":domain+"/#website",url:domain+"/",name:"KLIMA-WP "+country,inLanguage:"de-"+market.toUpperCase(),publisher:{"@id":"https://klima-wp.ch/#organization"}},{"@type":knowledge[path]?"Article":"WebPage","@id":domain+path+"#page",url:domain+path,name:title,headline:title,description:desc,inLanguage:"de-"+market.toUpperCase(),isPartOf:{"@id":domain+"/#website"},publisher:{"@id":"https://klima-wp.ch/#organization"}}]});
 const robots=live?"index,follow,max-image-preview:large":"noindex,nofollow";
 return `<!doctype html><html lang="de-${market.toUpperCase()}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | KLIMA-WP</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="${robots}"><link rel="canonical" href="${domain}${path}"><link rel="alternate" hreflang="de-DE" href="https://klima-wp.de${path}"><link rel="alternate" hreflang="de-AT" href="https://klima-wp.at${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${domain}${path}"><meta property="og:locale" content="de_${market.toUpperCase()}"><meta property="og:image" content="${domain}/assets/klima-wp-logo.png"><script type="application/ld+json">${schema}</script><style>${css}</style>${path==="/co2/anfrage"&&live?'<script src="/dach-form.js" defer></script>':""}</head><body><a class="skip" href="#main">Zum Inhalt</a><header class="header"><div class="wrap head"><a class="brand" href="/" aria-label="KLIMA-WP Startseite"><img src="/assets/klima-wp-logo-header.png" alt="KLIMA-WP" width="936" height="153"></a><nav class="nav desktop-nav" aria-label="Hauptnavigation">${href("/co2-waermepumpen","Großwärmepumpen")}${href("/co2-kaelteanlagen","Kälteanlagen")}${href("/co2-energiezentralen","Energiezentralen")}${href("/fachpartner","Fachpartner")}${href("/wissen","Fachwissen")}${href("/ueber-uns","Über uns")}${cta}</nav><details class="mobile-menu"><summary>Menü <span aria-hidden="true">☰</span></summary><nav class="nav" aria-label="Mobile Hauptnavigation">${href("/co2-waermepumpen","Großwärmepumpen")}${href("/co2-kaelteanlagen","Kälteanlagen")}${href("/co2-energiezentralen","Energiezentralen")}${href("/fachpartner","Fachpartner")}${href("/wissen","Fachwissen")}${href("/ueber-uns","Über uns")}${cta}</nav></details></div></header><main id="main">${content}</main><footer><div class="wrap foot"><div><strong>KLIMA-WP · Schweizer Unternehmen</strong><p>CO₂-Systeme für Deutschland und Österreich.<br><a href="mailto:info@klima-wp.ch">info@klima-wp.ch</a></p></div><div><a href="https://klima-wp.ch/">Schweiz 🇨🇭</a><a href="https://klima-wp.de${path}">Deutschland 🇩🇪</a><a href="https://klima-wp.at${path}">Österreich 🇦🇹</a><p>${href("/impressum","Impressum")} ${href("/datenschutz","Datenschutz")}</p></div></div></footer></body></html>`;
}

async function dachFetch(request,env){
 const url=new URL(request.url), host=url.hostname.toLowerCase(), validHost=host==="klima-wp.de"||host==="klima-wp.at", market=host==="klima-wp.at"||(!validHost&&url.searchParams.get("market")==="at")?"at":"de";
 const live=validHost&&env.DACH_PUBLIC==="true"&&Boolean(env.DACH_IMPRINT?.trim())&&Boolean(env.DACH_PRIVACY?.trim());
 const path=url.pathname.replace(/\/+$/,"")||"/";
 const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin",...(!live?{"X-Robots-Tag":"noindex, nofollow"}:{})};
 const respond=(body,status=200,type="text/html; charset=utf-8",extra={})=>new Response(request.method==="HEAD"?null:body,{status,headers:{...headers,"Content-Type":type,...extra}});
 const json=(body,status)=>respond(JSON.stringify(body),status,"application/json; charset=utf-8");
 if(["www.klima-wp.de","www.klima-wp.at"].includes(host)){url.hostname=host.slice(4);return Response.redirect(url.href,301);}
 if(path==="/api/form"){
  if(request.method!=="POST")return json({success:false,error:"Method not allowed"},405);
  if(!live)return json({success:false,error:"Anfrageversand noch nicht freigegeben."},503);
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
 if(Object.hasOwn(pages,path)||["/impressum","/datenschutz"].includes(path)){let html=renderDach(path,market,live,env);if(!validHost&&market==="at")html=html.replace(/href="(\/(?!\/)[^"#?]*)"/g,'href="$1?market=at"');return respond(html);}
 return respond('<!doctype html><html lang="de"><meta charset="utf-8"><title>Seite nicht gefunden</title><h1>Seite nicht gefunden</h1><a href="/">Zur Startseite</a></html>',404);
}

export default {fetch:dachFetch};
