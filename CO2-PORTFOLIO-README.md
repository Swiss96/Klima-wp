# CO₂-Portfolio – erste Ausbaustufe

- Neue KWP-Lösungskategorien und dynamische Projektanfrage, R744 exklusiv für Neuanlagen.
- Hersteller und konkrete Maschinentypen bleiben in technischen Angeboten korrekt auszuweisen. Keine Herstellerbilder oder unbestätigte Leistungsdaten verwendet.
- POST /api/form mit co2_projekt; nutzt bestehende E-Mail-Bindung und Upload-Limits. Keine automatische Terminbuchung; kein ERP-Lead und keine Kundenbestätigung per E-Mail in dieser Stufe.
- Bestehende Service- und NuLite-Seiten bleiben bestehen; NuLite wird auf der neuen Startseite nicht mehr beworben. Bestehende URLs und Sitemap-Einträge bleiben bis zu einer expliziten Bereinigungsentscheidung erhalten.
- Vor Freigabe: Vorschau auf Mobil/Desktop, alle sechs Vorauswahlen testen, Fehlerantwort und Upload testen, realen E-Mail-Eingang kontrollieren, rechtliche Angaben und Datenschutz prüfen. ERP ist ausdrücklich ausserhalb dieses Ausbaus und wird nicht angebunden.

## Zweite Ausbaustufe

- CO₂-zentrierte Startseite mit eigenem schematischem Systemmotiv, sechs Produktkarten, Fachpartnerbereich, Service-Einstieg und Projektablauf. Der bisherige interaktive Split-Hero wird durch den neuen CO₂-Einstieg ersetzt; alle sechs Serviceformular-Links und die bisherigen Service-Anker bleiben erhalten.
- Neue Fachpartnerseite, gemeinsame Navigation und Kontaktwidget auf CO₂-Seiten, vertiefte Anwendungs- und Auslegungsinformationen, mobile CSS-Anpassungen.
- Anfrage erfasst freiwillig die Kundenrolle und den Fachpartner-Anfragekanal; die bestehende E-Mail-Verarbeitung übernimmt beide Felder ohne ERP.
- Kein Herstellerbild, keine Hersteller-Typbezeichnung, keine erfundene Leistung, keine behauptete Vertriebspartnerschaft.

## Technische Ausbaustufe

- Technische Leistungsorientierung aus öffentlich zugänglichen Herstellerunterlagen, Stand 29.11.2026; keine verbindlichen Auslegungspunkte. KWP ist Lösungskategorie, keine Fabrikatsangabe. CHILL ist eine Kombination aus Verbund und Flüssigkeitskühlmodul.
- Referenzbedingungen bei POWER explizit; bei übrigen Maximalwerten Abhängigkeit von Konfiguration und Betriebspunkt erläutert. Keine Herstellerfotos eingebaut.
- Anfrage ergänzt um Wärmeabgabe und WRG, Quellenvolumenstrom, Betriebsart, Redundanz, Regler, Netzanschluss, Anschlussleistung, min./max. Aussentemperatur und Höhe. Optionale Zahlen werden serverseitig auf plausibles Eingabeformat und breite Wertebereiche geprüft; keine automatische technische Auslegung.
- E-Mail-Betreff enthält Systemfamilie; keine ERP-Anbindung.

## Sichere lokale Vorschau

Voraussetzung: Node.js 22 oder neuer. Im Entwicklungszweig `feature/co2-portfolio-anfrage` ausführen:

- `npm run test:co2` – Backend- und Verlinkungstests ohne echten Versand.
- `npm run preview` – http://localhost:8788 auf dem Computer.
- `npm run preview:lan` – Vorschau im gleichen vertrauenswürdigen WLAN; das Terminal zeigt die Adresse für das Smartphone. Nur Testdaten eingeben, mit Ctrl+C beenden.

Keine npm-Installation für diese beiden Werkzeuge erforderlich. Die Vorschau nutzt dieselben HTML/CSS/JS-Dateien und den CO₂-Worker mit simuliertem E-Mail-Binding. Keine Kalenderabfragen, kein echter Versand, keine Produktions-Analytics aus der Vorschau. Sie ersetzt keinen Cloudflare-End-to-End-Test. Keine Änderungen an ERP oder produktivem Deployment.

## Designkorrektur nach Smartphone-Vorschau

- Originales Logo auf dunklem Header/Footer, Originalfarbwelt Eisblau und Kupferorange statt Grün, mobile Navigation als Menü. Startseite wieder mit zwei visuellen Fachwelten und der bestehenden schematischen Maschinenillustration, ohne vorgetäuschte Messwerte. Kein Produktfoto eingebaut. WhatsApp-Schaltfläche bleibt, störende Textblase wird auf den neuen Seiten ausgeblendet. Sechs Produktfamilien, Formulare und Service-Links unverändert.

## Produktkatalog und Leistungsübersicht

- Kompakter Einstieg, vier Leistungsfelder, sechs Maschinen in zwei Kategorien, klare Aufteilung KLIMA-WP / Fachbetrieb. Mobile Karten zeigen Bild links und Daten rechts.
- Originale Herstellerabbildungen mit Quellenhinweis ausschliesslich in lokaler Testvorschau; unveränderte URLs und Logos. Kein Bilddownload ins Repository. Produktions-HTML enthält versteckte Vorschau-Elemente ohne src. Vor öffentlicher Verwendung Bildrechte und Freigabe klären. Keine Behauptung eigener Herstellung oder offizieller Partnerschaft. Vorschau-Server nach Update neu starten.

## Zielgruppen und CHILL-Bild

- Keine Supermärkte oder Lebensmittelproduktion als Zielgruppen im neuen CO₂-Portfolio. KWP POWER auf technische Gewerbe-/Industriekälte, KWP ENERGY auf Hotels, Gewerbegebäude und Industrie ausgerichtet.
- CHILL zeigt in der Testvorschau das originale CuBig-Verbundfoto aus dem Herstellerprojekt https://www.advansor.com/case-advansorac statt der Modul-Werbegrafik. Das Foto ist ein Herstellerbeispiel, keine eigene Referenz und keine Zusicherung des exakten Lieferumfangs. Bildrechte vor Veröffentlichung weiterhin offen.

## Übersicht v3

Einheitliche Vergleichsliste mit Bild, Produktname, Leistung und Einsatzgebiet. Drei Anwendungsgruppen, ein zentraler Anfragebutton; keine wiederholten Produktkarten. Originalbilder weiterhin ausschliesslich im Preview. Nach Änderungen am Vorschau-Server diesen neu starten; Banner v3 zeigt den aktuellen Serverstand. Keine ERP- oder Produktionsänderungen.

## Anwendungsportfolio v4

Drei Anwendungsbereiche statt fest zugeordneter Maschinen. Herstellerbilder als ausdrücklich gekennzeichnete Beispiele in der Testvorschau; keine eigenen Referenzprojekte. Heizleistung 100–5’000 kW anhand Hersteller-FAQ (CuBig II 100–650 kW, SteelXL 650 kW–5 MW); Kälteobergrenze 2,7 MW, kombinierte Plattform 4 MW Wärme (SteelXL). 10 kW ist ein gewählter Anfrage-Orientierungswert, keine bestätigte Mindestleistung. Kleinere Heizleistungen individuell prüfen. Quellen: https://www.advansor.com/en/faq/what-are-the-capacity-ranges-for-advansor-heat-pumps ; https://www.advansor.com/product/steelxl ; https://www.advansor.com/product/minibooster . Anfrage nach Anwendung statt Plattform; alte Werte serverseitig kompatibel. ERP und Live unverändert.

## Systemübersicht v5

- Kundenformular ohne Regelungswahl, Netzanschluss, max. elektrische Anschlussleistung, Schallanforderungen und Betriebsprofil. Diese Punkte werden intern projektbezogen geklärt.
- Maschinenbilder: private Vorschau mit fünf exakt erlaubten Hersteller-URLs über eigenen Vorschau-Endpunkt, temporärer Cache im RAM, Fallback zum Original bei Abruffehlern. Keine Bilder in der Produktionswebsite. Direktlink zu den Maschinenbeispielen im Preview, grössere Galerie. Keine Änderung an ERP oder Live. Bildrechte weiterhin offen.

## Systemübersicht v6

Auf Wunsch alle neuen Hersteller-Maschinenbilder, Galerien und den separaten Vorschau-Bildabruf entfernt (auch auf den alten, nicht indexierten Produktdetailseiten). Originales KLIMA-WP-Logo, drei Anwendungsbereiche, Leistungsbereiche und vereinfachtes Anfrageformular unverändert. Bestehende Live-Website und ERP unverändert.

## Anfrage-E-Mail und Freigabe

CO₂-Projektmails enthalten verständliche deutsche Bezeichnungen, Einheiten und getrennte Abschnitte für Projekt, Kontakt, Wärme, Direktverdampfung, Kaltwasser, WRG, weitere Anforderungen, Lieferumfang und Anhänge. Nicht ausgefüllte Abschnitte entfallen. Kein ERP und keine automatische externe Lieferantenanfrage. Bestehende Service-Mailformate unverändert. Vor Live-Freigabe echter Versand, Datenschutz/Anbieterangaben und technische Leistungsbereiche abschliessend bestätigen.

## Echter Versandtest (separater Worker)

Im Codespace `git pull`, `npm ci` (oder `npm install`, falls kein Lockfile existiert), `npx wrangler login` falls erforderlich und `npm run mailtest:cloud` ausführen. Das Skript führt die Node-Tests aus, deployt ausschliesslich `klima-wp-mailtest`, setzt einen zufällig erzeugten geheimen Zugriffstoken und fragt die URL ab. Nur POST /test mit Token ist erlaubt, keine echten Kundendaten, keine Kalenderzugriffe oder Website-Assets. Der reguläre Anfragehandler erstellt eine fest definierte Testmail inklusive PNG-Anhang an info@klima-wp.ch, mit [TEST – KEIN AUFTRAG] im Betreff. Nach Zustellprüfung `npm run mailtest:delete`. Cloudflare-Account, Berechtigungen und Maildienst müssen vor Ort verfügbar sein. Kein Live-Deployment der Website.

## Korrektur nach Merge: bestehende Website ergänzen, nicht ersetzen

Originale Startseite aus 3bbcd5d wiederhergestellt, inkl. Split-Hero/Slider, aller Servicebereiche, Fachgebiete, NuLite-Fahne, Trust-Abschnitt und bisherigem Footer. Ausschliesslich ergänzender CO₂-Abschnitt, Navigation/Footer-Links und eigene isolierte CSS-Datei. Die vollständige bestätigte CO₂-Übersicht befindet sich auf /co2. Logo-Hintergrund in beiden Stylesheets dunkel. Alte Unterseiten und Worker/API unverändert.

## Google Ads: Angebotsanfrage

Google Ads AW-18603099184, Label pSDYCPL09MEdELCI06ZF. Das Event wird ausschliesslich bei erfolgreichem CO₂-Formularversand mit conversionEligible=true, ohne Preview, nach freiwilliger Zustimmung auf der Produktivdomain ausgelöst. Referenz als transaction_id zur Deduplizierung, CHF 1 symbolischer Messwert. Keine Formular-Kontaktdaten im Event. Bestehende Google-Tags auf bereits getaggten Seiten durch gemeinsamen zustimmungsabhängigen Loader ersetzt; keine personalisierte Werbung konfiguriert. Ablehnung und Widerruf jederzeit möglich, keine Einschränkung der Formulare. Vor Kampagnenstart Live-Mail und Tag Assistant prüfen, Conversion-Zählmethode 'Eine' setzen, automatische Enhanced Conversions bzw. automatische Erfassung von Nutzerdaten im Google-Konto prüfen/deaktivieren. Vollständige Datenschutzerklärung separat prüfen. Keine Änderung an ERP oder Serviceformularlogik.
