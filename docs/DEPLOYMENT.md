# Deployment

## Voraussetzungen

Separates Cloudflare-Workers-Projekt, D1-Datenbank und Access-Organisation. Family Hub darf Crate nicht verändern oder dessen Datenbank/Buckets verwenden. Vorhandene Kontotarife beachten; keine zusätzliche R2-Bindung.

1. `npm ci`, `npm run check`, `npm test`.
2. `wrangler.example.toml` außerhalb von Git als `wrangler.toml` mit eigener Kontokennung und eigener D1-ID konfigurieren. `run_worker_first = true` beibehalten, Versions-Preview-URLs deaktivieren.
3. Beide Migrationen in der eigenen D1-Datenbank anwenden: `npx wrangler d1 migrations apply family-hub --remote`.
4. Access für **All traffic** am gesamten App-Hostname aktivieren. Explizite E-Mail-Allow-Regel; kein Everyone, kein Bypass für die App/API. One-time PIN als Anmeldemethode aktivieren. Gewünschte Sitzungsdauer prüfen.
5. Worker-Secrets `ACCESS_ISSUER`, `ACCESS_AUD`, `ALLOWED_EMAILS` setzen. Der Worker prüft diese zusätzlich zu Access; fehlende Konfiguration sperrt den Betrieb. Echte Werte nicht im Repository speichern.
6. `INTEGRATION_KEY`: zufällige 32 Bytes als base64url, ausschließlich Secret. Nicht unkontrolliert ersetzen, wenn damit gespeicherte Integrationsdaten verschlüsselt wurden.
7. Dienstkonto nach [SERVICE-ACCOUNT.md](SERVICE-ACCOUNT.md) konfigurieren.
8. App mit `npx wrangler deploy` bereitstellen. `workers.dev` ist im aktuellen Aufbau aktiviert und durch Access geschützt; vor jeder Nutzung ohne Anmeldung testen. Eigene Domain ist optional.

## Öffentliches Homescreen-Icon

`wrangler.icons.example.toml` beschreibt den separaten Icon-Worker. Er enthält keine Datenbank, Secrets oder Proxy-Funktion und liefert nur das fest eingebettete PNG und SVG. Beim eigenen Deployment Icon-URL in `public/index.html` und erlaubten Bildhost in der CSP des Hauptworkers anpassen. Beispielkonfigurationen enthalten keine privaten Schlüssel. Nach Logoänderungen den eingebetteten Grafikinhalt aktualisieren.

## Verifikation und Datenumzug

- App und `/api/state`, Foto-/Kalender-API ohne Anmeldung müssen blockiert oder zur Anmeldung umgeleitet werden. Icon darf öffentlich abrufbar sein, Icon-API-Pfade müssen 404 liefern.
- Gültige Anmeldung, falsche E-Mail, ungültige Signatur und abgelaufene Sitzung prüfen. Automatisierte Tests decken JWT-Prüfung ab; reale Geräteprüfung zusätzlich erforderlich.
- Änderungen zwischen Geräten in beide Richtungen prüfen. Gleichzeitige Änderungen dürfen nicht still überschreiben.
- Bestehenden lokalen Browserstand zuerst über Daten & Sicherung exportieren. Geschützte Cloud-App öffnen und Backup dort nur nach Ersetzungsbestätigung wiederherstellen. Keine automatische Zusammenführung verschiedener alter Browserstände.
- Export-/Restoreprobe inklusive eigener Fotos durchführen. Eine GitHub-Kopie des Codes sichert keine Familieninhalte oder Cloud-Secrets.

## Betrieb und Grenzen

Gemeinsamer Zustand maximal 256 KiB pro Schreibvorgang, eigene Fotos maximal 1 MB pro Foto. Sichtbare Geräte fragen alle fünf Sekunden ab; das sind pro Gerät bis zu 17.280 Zustandsabfragen pro vollem Tag, zusätzlich Google-Abfragen, Assets und Schreibvorgänge. Hintergrundtabs pausieren. Verbrauch im Dashboard beobachten, kostenlose Kontingente gelten teilweise kontoweit. Kein Nullkostenversprechen unabhängig von Tarif und Nutzung.

Secrets nicht in Befehlsargumenten oder Logs ausgeben. Temporäre Credentials-Dateien nur geschützt und nach erfolgreicher Übertragung entfernen. Keine private Schlüsseldatei ins Repository legen. Für D1-Exports einen privaten Speicherort außerhalb des Repositorys verwenden. Berechtigungen entziehen: Access-Regel und Worker-Freigabeliste ändern, Sitzungen widerrufen. Kalenderzugriff: Kalenderfreigabe bei Google entfernen und bei Bedarf Dienstkonto-Schlüssel sperren.
