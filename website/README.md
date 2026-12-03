# KLIMA-WP Website-Neuaufbau – technisches Fundament

Dieser Zweig enthält zunächst ausschliesslich ein isoliertes neues Frontend-Grundgerüst unter `website/`. Bestehende Produktionsseiten in `public/`, APIs, Conversion-Tracking und SEO-Routen bleiben unangetastet. Die Vorschau wird nach `.rebuild-preview/` geschrieben, ausserhalb des Cloudflare-Asset-Verzeichnisses. Keine Veröffentlichung unfertiger Seiten.

## Bedienung
- `npm run rebuild:preview`: statische Strukturvorschau generieren. Lokal mit einem statischen Webserver aus `.rebuild-preview/` aufrufen.
- `npm run test:rebuild`: Strukturtests.
- Die Vorschau verwendet noindex, keine Tracking-Skripte und keinen Formularversand.

## Design
Swiss Engineering / Industrial Hightech. Navy #0B2534, Blau #146A8B, Cyan #82E9FF, Fläche #F3F6F8, Text #132E3B. 8px Raster, max. 1240px, mobile 20px Seitenabstand, 6px Rundungen, 50px primäre Buttons. Inter als bevorzugte Schrift; bis zur Bereitstellung einer lizenzierten lokalen Font-Datei System-Fallback. Keine externen Font-Requests. Mobile Navigation, Tastaturbedienung, sichtbarer Fokus, reduced motion. Ziel WCAG 2.2 AA, nicht bereits zertifiziert.

## Inhaltliche Leitplanken
CO₂-Grosswärmepumpen, Kälteanlagen, Energiezentralen. Bewährte Anlagen bedarfsgerecht ausgelegt; Standardkonfigurationen und Anpassungen nach Bedarf. KLIMA-WP als Systemanbieter, keine Behauptung eigener Produktion. Service, Wartung, Fernüberwachung ausschliesslich für eigene gelieferte Anlagen. Schweizweit. Kein NuLite-Neugeschäft, keine aktive Zielgruppe Supermärkte/Lebensmittelproduktion. Keine Fundamentals auf der Website. Keine erfundenen Referenzen, Teamgrössen oder Zertifikate.

## Reihenfolge
Startseite (sieben definierte Abschnitte), Grosswärmepumpen, Kälteanlagen, Energiezentralen, Anlagenübersicht, Anlagenservice, Anwendungen, Fachpartner, Über uns, CO₂-Wissen/Fachportal, Projektanfrage. Je Seite zuerst SEO-Recherche und Inhalt, dann Design/Implementierung, Prüfung und Freigabe. Bestehende SEO-URLs erhalten; Veröffentlichung nur mit geprüften Canonicals, Sitemap, Weiterleitungen und Produktionsmessung. Datenschutzhinweise und tatsächliche Leistungsversprechen vor Veröffentlichung prüfen. Keine internen Fundamentals veröffentlichen.

## Release-Prüfung
Der Workflow auf website-rebuild führt die nativen Builds und bestehenden Tests sowie Offline-Tests der Erfolgsmessung aus. Keine Zugangsdaten, keine E-Mail, kein Deployment. Der Release-Kandidat bleibt ausserhalb von public/. Letzte KI-Glättung der Anlagenfotos verworfen; keine neuen Bilder öffentlich abgelegt. Eine grüne CI ersetzt weder visuelle Abnahme noch echte Versandprüfung oder Nutzungsrechte.

## Lokaler Produktionskandidat mit abgenommenem Bildsatz
Die sechs Fotos der Abnahmeversion sind in photo-set.mjs über SHA-256 identifiziert. Die korrigierte Sensorikdatei wird unter ihrem kanonischen Namen sensorik.webp verwendet. `KWP_PRIVATE_IMAGE_DIR=/pfad/zu/lokalen/fotos npm run rebuild:release-candidate` erzeugt den Kandidaten ausserhalb public/; keine Veröffentlichung, keine Übertragung der Bilddateien zu GitHub. Der normale CI-Kandidat ohne Bildsatz ist ausdrücklich nur ein Platzhalter-Kandidat. Der Workflow archiviert die bereits im Repository vorhandenen Quelldateien für lokale Builds. RELEASE-NOT-APPROVED.json bleibt bis zu einer ausdrücklichen Freigabe bestehen. Bildrechte und rechtliche Angaben sind nicht bestätigt. Produktivstand main wurde nicht geändert.
