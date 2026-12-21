# Klima-WP Telefonagent — Pilot, nicht produktiv
Eigenständiger Node-24-Dienst. Keine Änderung an Website, ERP oder bestehender Telefonnummer. Standardmässig deaktiviert. Nur eingehende SIP-Anrufe, Rückrufnotiz per SMTP, keine Aufzeichnung/Transkriptspeicherung im eigenen Dienst. OpenAI und Telefonieanbieter verarbeiten Gesprächsdaten; vor Live-Betrieb Datenschutzinformationen, Verträge und Aufbewahrung prüfen.
## Einrichtung
1. Separates OpenAI-API-Projekt mit Abrechnung anlegen. API-Schlüssel im Secret-Manager des Hosts hinterlegen (nie GitHub/Chat). Modellzugang zu gpt-realtime-2.1-mini prüfen.
2. Always-on Node/Docker-Hosting mit HTTPS und persistentem privaten Volume für DATA_DIR bereitstellen. Cloudflare-Website-Worker unverändert lassen. Ein einzelner Prozess/Replica. Konfiguration gemäss .env.example, PHONE_ENABLED zunächst false. Node 24: npm install, npm test; Start lokal: node --env-file=.env server.mjs.
3. HTTPS-Webhook https://<phone-host>/webhook im OpenAI-Projekt anlegen, nur realtime.call.incoming auswählen. Webhook-Signing-Secret speichern. SMTP-Zugang eines dedizierten Postfachs hinterlegen, MAIL_TO=info@klima-wp.ch, SMTP-Port 465 (TLS) oder 587 (STARTTLS). E-Mail-Zustellung testen.
4. Separate Schweizer Testnummer bei SIP-Anbieter, z.B. Twilio, beschaffen; dessen Origination SIP URI auf sip:PROJECT_ID@sip.api.openai.com;transport=tls setzen. Bei eingerichtetem EU-Datenresidenzprojekt passenden EU-Endpunkt gemäss OpenAI-Dokumentation verwenden; nicht voraussetzen. Provider-Anforderungen an Schweizer Adresse und SRTP/TLS prüfen. Keine Umleitung der aktuellen Mobilnummer.
5. Limits prüfen (300 Sekunden je Gespräch, 20 angenommene Anrufe/Tag, 2 gleichzeitig; konservative Pilotlimits, keine garantierte CHF-Kostengrenze), PHONE_ENABLED=true setzen. Testanrufe durchführen: Schweizerdeutsch, Privat/B2B, Feiertage, Ablehnung der Datenweitergabe, SMTP-Fehler, Gefahrensituation, Abbruch, Dubletten, Dauerlimit. Erst nach erfolgreicher Abnahme bestehende Nummer optional weiterleiten (Gebühren abhängig vom Provider).
6. Abrechnung beobachten. OpenAI Projektbudgetwarnungen sind kein verlässliches hartes Ausgabenlimit. Provider-Sperren/Alarmierung einrichten. Keine ERP-Integration, keine Terminbuchung, kein automatischer ausgehender Anruf in diesem Pilot.
## Betrieb
GET /health meldet nur enabled/disabled; kein Nachweis von SIP- oder SMTP-Funktion. Signierte Webhooks, Zeitstempelprüfung im SDK. SQLite speichert nur gehashte Call-IDs, Tage, Zeitstempel und Versandstatus für Dubletten und Limits, Bereinigung nach 7 Tagen bei neuen Calls. Kontaktdaten gehen bei Zustimmung per E-Mail an festen Empfänger; keine Daten im Log. Bei unklarem SMTP-Erfolg keine erneute automatische Nachricht (Dublettenrisiko); dem Anrufer wird E-Mail als Alternative angeboten. Ein offener Anruf ist bei Neustart nicht wiederherstellbar; für Produktivbetrieb Wiederanlauf und Provider-Fallback testen.
## Referenzen
- https://developers.openai.com/api/docs/guides/voice-sip?api=realtime
- https://developers.openai.com/api/docs/guides/realtime-conversations
- https://developers.openai.com/api/docs/guides/webhooks
- https://www.twilio.com/en-us/sip-trunking/pricing/ch
