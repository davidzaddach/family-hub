# Architektur

Buildlose ES5-Oberfläche unter public/, serverseitige Cloudflare-Worker-API, eigene D1-Datenbank. Zwei voneinander getrennte Betriebsarten: lokale Browserdemo und privater Cloud-Datenstand.

- `public/core.js`: Datenlogik, Mengen, Rezeptskalierung, Kalender-Datumsbereiche.
- `public/app.js`: Ansichten und Bedienung, XHR, Zustandspolling alle fünf Sekunden, Google-Polling jede Minute und bei Rückkehr.
- `public/photos.js`: lokal IndexedDB/Textfallback, im Cloud-Modus geschützte D1-Fototransfers.
- `public/transfer.js`: Rezeptparsing und Sicherungsformat; keine Zugangstokens in Backups.
- `public/press.js`: Haltegesten mit Scrollabbruch.
- `server/auth.mjs`: RS256-Access-JWT-Prüfung, Issuer/Audience/Zeit/E-Mail.
- `server/worker.mjs`: Authentifizierung vor App/API, Sicherheitsheader und versionierte State-API.
- `server/validation.mjs`: Größen-, Format- und Referenzprüfung.
- `server/photos.mjs`: private Binärfotos, Größen-/Herkunfts-/Formatprüfung.
- `server/google-service.mjs`: Dienstkonto-JWT ohne User-Impersonation, kurzlebige Tokens nur im Serverspeicher.
- `server/google.mjs`: eine serverseitig gebundene Kalenderkennung, Terminabfragen und ETag-geschützte Bearbeitung. Persönlicher OAuth bleibt als alternative Implementierung erhalten, ist im Dienstkonto-Modus aber deaktiviert.
- `server/images.mjs`: begrenzter Bildabruf von freigegebenen Anbietern; kein allgemeiner Proxy.
- `server/instagram.mjs`: begrenzter öffentlicher Instagram-Import.
- `server/icons-worker.mjs`: separater öffentlicher Worker mit zwei festen Branding-Dateien und ohne Bindings.
- `scripts/preview.mjs`: lokale Testvorschau, lokale PDF-/Webseitenimporte.
- `migrations/`: versionierter gemeinsamer JSON-Zustand, Fotos und verschlüsselte alternative Integrationsdaten.

## Datenspeicherung

`hub_state` enthält eine versionierte Familie mit Rezepten, Mahlzeitenzuordnung, Einkauf und eigenen Terminen. Compare-and-swap verhindert stille Überschreibungen. Cloud-Daten werden nicht als Offline-Schreibbestand im localStorage vorgehalten. Timer und Anzeigepräferenzen bleiben gerätespezifisch. Google-Termine werden aus dem freigegebenen Kalender gelesen, nicht in den State oder dessen Backups kopiert.

Google-Ganztagestermine haben ein exklusives Enddatum. UI und Tests berücksichtigen dies sowie Mitternachtsenden, Monats-/Jahresgrenzen und Zeitumstellungen. Mehrtägige Listeneinträge bleiben einmalig; Wochen-/Monatszellen zeigen Überschneidungen.

## Grenzen

Eine Familie, gleiche App-Rechte für alle freigegebenen Nutzer, keine Offline-Schreibwarteschlange, keine Hintergrund-/Push-Garantie. Externe Dienste können Importe blockieren. Private Familiendaten und Server-Secrets sind keine Repository-Dateien.
