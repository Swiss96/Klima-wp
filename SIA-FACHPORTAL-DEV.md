# Fachplanerportal / Ausschreibung (Entwicklungsstand)
- Keine KI, kein LLM, keine externe API. Anforderungen sind versionierte Originaltexte.
- Öffentliche Navigation: bestehende Inhalte unter /fachplanung nach SIA-Hauptphasen, direkte Rechnerlinks, bestehende URLs erhalten.
- Ausschreibungsbibliothek v0.1: 39 Anforderungen, eindeutige IDs und zugehörige Prüfnachweise. Nicht normativ geprüft; kein öffentliches Generator-UI in diesem Stand.
- Fachlicher Freigabeprozess: technische Prüfung, projektspezifische Anwendbarkeit, Quellen und Ausgaben der Normen, Prüfverfahren, Toleranzen und verantwortliche Fachstelle festlegen. Keine pauschale Konformitätsbescheinigung.
- Ausbauschritte: unabhängige Kreisläufe und mehrere Betriebspunkte pro Modus, projektspezifische Garantien und Vergleichssystemgrenzen, komponentenbezogene Textbausteine, MSRL-Datenpunktliste, Schnittstellen- und Leistungspositionen, lokale Projektdatei und editierbare DOCX/XLSX/PDF-Ausgabe. Abnahme aus tatsächlich vertraglich vereinbarten Anforderungen, nicht bloss aus Ausschreibungsentwurf.
- Keine automatischen Garantiewerte aus Simulationen. Keine NPK-Texte ohne Lizenz. Kein öffentlicher Live-Link bis Freigabe.

## v0.2
- 104 Originalanforderungen, 20 Kapitel. Technologieoptionen werden als zulässig (bedingt bei Angebot), gefordert (Begründung erforderlich) oder ausgeschlossen modelliert.
- Projektmodell v2: mehrere Fluidkreisläufe pro Nutzungsart, explizite Eintritts-/Austrittstemperaturen am Maschinenanschluss, flexible Betriebspunkte und optionale geschlossene Energiebilanz mit Verlusten und projektspezifischer Toleranz. Offene Bilanz wird als Warnung gekennzeichnet.
- Garantiewerte ausschliesslich als Projekteingabe, je Betriebspunkt und ggf. Kreislauf; Systemgrenze, Prüfverfahren und Messunsicherheitsregel erforderlich. Keine aus Simulatorwerten erzeugten Vertragsgarantien.
- Schnittstellen und GLT-Datenpunkte sind Vorschläge mit offenen Zuständigkeiten, Adressen, Schreibrechten etc. Nicht automatisch vertraglich vereinbart.
- Abnahmeentwurf aus explizit bestätigtem Vertragsstand; unveränderter Textsnapshot, keine Aktualisierung durch spätere Bibliotheksänderungen. Kein juristischer Vertragsabschluss durch das Tool.
- Alle Anforderungen weiterhin Entwurf. Normenregister und Fachprüfung, UI, editierbare Dokumente und öffentlicher Release ausstehend.

## v0.3 – Bedienoberfläche (Entwicklung)
- Nicht indexierte, nicht öffentlich verlinkte Seite /tender-dev, ausschliesslich im Entwicklungszweig. Sieben Schritte, dynamische Projektfelder, Kreisläufe, Betriebspunkte, Restleistungen, Konzeptvorgaben und Garantien.
- Live-Prüfhinweise und Anforderungszahl; bearbeitbare Schnittstellen und GLT-Kandidaten mit offener Zuordnung. Vorschau enthält Projektwerte, technische Anforderungen, Prüfnachweise und Tabellen.
- Projektdatei als JSON lokal importieren/exportieren; Druckdialog für PDF-Entwurf. Keine Analytics, kein Login, keine Serverübertragung aus dem Werkzeug. Kein automatischer Word-/Excel-Export, keine vollständige LV- oder Abnahmeoberfläche. Browser- und Regressionstests eingerichtet; Fach- und Normenprüfung ausstehend.

## v0.4 – Office-Export
- Lokale echte DOCX- und XLSX-Dateien als OOXML, ohne externe API oder CDN. DOCX mit Deckblatt, TOC-Feld (in Word aktualisieren), Überschriften, technischen IDs, Tabellen und Seitenzahl. Excel mit zwölf Arbeitsblättern, Eingabefeldern für Anbieter und positionsbezogener Preisformel. Keine automatische Mengenannahme, keine ungeklärte Summierung.
- Dokumente sind weiterhin Entwürfe; Vollständigkeit und Normenprüfung bleiben erforderlich. Automatisierter Offertvergleich entfällt auf Wunsch des Auftraggebers; die Angebotsbewertung bleibt beim Fachplaner. Separate Vertrags-/Abnahmeoberfläche folgt. Dateiparser-, ZIP-, Browser- und Datenschutztests ergänzt.

## v0.5 – Inbetriebnahme und Abnahme
- Eigenständiges Werkzeug mit 32 allgemeinen und bedingten Prüfpositionen, Zusatzprüfungen, Messwerten, Nachweisen, Mängeln und manueller Entscheidung. Optionaler Import eines ausdrücklich bestätigten Vertragsstands mit fixierten Texten und Garantien. Keine automatische Freigabe, keine automatische Angebotsbewertung. Word- und Druckentwürfe, lokale JSON-Datei. Fachliche Freigabe ausstehend.

## v0.6 – Fachliche Vertiefung und Normenregister
- 147 technische Originalanforderungen; zusätzliche Plausibilisierung von Garantien und Weitergabe sicherheitsrelevanter Vertragspositionen.
- Normenregister mit öffentlichen Quellen (SVK, SECO, BAG, BAFU, suissetec; Quellen am 15.12.2026 geprüft). Keine automatische Anwendbarkeit oder Normkonformität. Ausgabe, Verantwortlichkeit, Nachweis und Begründung projektspezifisch. Register im Projekt, DOCX und XLSX (13. Blatt). Volltexte und fachliche Validierung ausstehend.

## v0.7 – Musterprojekte und End-to-End-Tests
- Drei ausdrücklich fiktive Projekte: Hochtemperatur-Wärmepumpe 350 kW / 95 °C, wassergekühlter Kaltwassersatz 300 kW, Energiezentrale 300 kW Wärme und 240 kW Kälte im kombinierten Muster-Nennpunkt. Insgesamt acht rechnerisch geschlossene Betriebspunkte, 16 Garantievorgaben. Keine thermodynamische Auslegung oder Herstellerzusage.
- Muster in der Oberfläche auswählbar. Regressionstests prüfen Bedingungen, Anforderungs-IDs, Kreislaufzuordnung, Normenregister, Vertragsstand und Word-/Excel-Ausgaben mit unabhängigen Parsern. Garantien im Abnahmeprotokoll zeigen explizit den zugeordneten Kreislauf. Normative Fachfreigabe bleibt offen.

## v0.8 – öffentliche Routen (Release-Kandidat)
- /co2-ausschreibungsplaner und /co2-inbetriebnahme-abnahme, direkte Einstiege in /fachplanung und SIA 41/53, Canonical und Sitemap. Keine alten dev-Seiten. Veröffentlichung ausschliesslich als fachlich zu prüfende Planungshilfen, keine Normenvalidierung oder Anlagenfreigabe. Produktivstatus erst nach erfolgreich geprüftem Deployment bestätigen.
