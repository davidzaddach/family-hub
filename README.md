# Family Hub

Private Familien-Web-App für Rezepte, Wochenplan, Einkaufsliste, gemeinsamen Kalender und Kochtimer. iPad Air mit iOS 12.5.8 als Küchenanzeige; iPhone und Mac zur Verwaltung. Eigenständiges Projekt, getrennt von Crate. Kein R2.

## Aktueller Stand

- Private Cloudflare-App mit Access-Anmeldung per E-Mail-Code. Worker prüft zusätzlich Signatur und Claims des Access-JWT.
- Gemeinsamer Datenstand und Rezeptfotos in separater D1-Datenbank. Sichtbare Geräte lesen Änderungen alle fünf Sekunden; Konflikte werden gemeldet statt still überschrieben.
- Google-Familienkalender über dediziertes Dienstkonto. Nur ausdrücklich für dieses Konto freigegebene Kalender sind erreichbar; Family Hub verwendet genau eine serverseitig konfigurierte Kalenderkennung. Keine persönliche Google-Anmeldung nötig.
- Google-Termine werden etwa jede Minute und beim Zurückkehren in die App aktualisiert. Mehrtägige Termine erscheinen als Zeitraum, laufende zuerst und in Woche/Monat an allen betroffenen Tagen.
- Responsive Bedienung, Zutatenkacheln mit Mengen/Quellen, Rezeptfilter, Portionsskalierung, bebilderter Wochenplan und Timer.
- Versionierte Datenexporte/-importe inklusive eigener Rezeptfotos. Backups enthalten private Daten und sind unverschlüsselt; Zugangsdaten und externe Google-Termine gehören nicht zum Backup.
- 76 automatisierte Tests sowie Browserprüfungen. Anmeldung und beidseitige Synchronisation auf Nutzergeräten bestätigt; Kalenderanzeige und Aktualisierung auf dem iPhone bestätigt. Nicht jede Funktion ist auf dem physischen iPad vollständig abgenommen.

## Lokal starten

Node.js >=22.13:

```sh
npm ci
npm start
```

Lokale Vorschau: http://127.0.0.1:4173 . Alternativ `Family-Hub-starten.command` starten. WLAN-Test: `npm run start:lan` oder `Family-Hub-WLAN-starten.command`; die Ausgabe nennt die private Mac-Adresse auf Port 4174. Dafür muss der Mac laufen und alle Geräte müssen im selben Netz sein.

**Lokale Vorschau und Cloud-App haben getrennte Datenstände.** Die HTTP-Vorschau ohne Anmeldung ist nur für lokale Tests gedacht, nicht als öffentlich erreichbarer Server. Keine Router-Portfreigaben einrichten. Die Cloud-App funktioniert unabhängig von einem eingeschalteten Mac.

## Rezepte importieren

- Lokale Vorschau: öffentliche Webseiten mit strukturierten Rezeptdaten, Text-PDFs und eingefügter Rezepttext. Kein OCR für reine Scans.
- Instagram: öffentliche Rezeptbeschreibungen können gelesen werden, sofern Instagram sie bereitstellt; kein Zugriff auf private oder loginpflichtige Beiträge.
- Cloud: Instagram- und Bildrouten vorhanden; **PDF- und allgemeiner Webseitenimport noch nicht cloudfähig**. Rezeptimporte aus anderen iPhone-Apps sind der nächste geplante Schritt; unterstützte Exportformate stehen noch nicht fest.
- Importierte Inhalte vor dem Speichern prüfen. Fehlende Zeit-/Portionswerte werden als Vorschläge markiert. Bildabruf hängt von Anbieter, Hostfreigabe und Quelle ab; alternativ eigenes Foto verwenden.

## Sicherheit und Deployment

Siehe [Deployment](docs/DEPLOYMENT.md), [Dienstkonto](docs/SERVICE-ACCOUNT.md) und [Architektur](docs/ARCHITECTURE.md). Echte Konfigurationen, Tokens, private Schlüssel, Datenbankexporte und Familienbackups gehören nicht in Git. Geheimnisse ausschließlich als Worker-Secrets speichern. Die `.gitignore` schließt lokale Konfigurationen und übliche Credential-Dateien aus; das ersetzt keine Prüfung vor jedem Upload.

Der separate Icon-Worker liefert ausschließlich öffentliche Branding-Grafiken ohne Datenbank-/Secret-Bindings. App, Fotos und API bleiben hinter Access. Alte iOS-Versionen können beim ersten Homescreen-Start eine eigene Anmeldung verlangen. Sitzungen sind zeitlich begrenzt; kein unbegrenzt dauerhafter Login zugesichert.

Cloudflare-Nutzung bleibt innerhalb der jeweiligen Kontingente; keine kostenpflichtigen Zusatzdienste oder R2 eingebaut. Bestehende Kontotarife und mögliche Mehrverbrauchsabrechnung müssen berücksichtigt werden.

## Prüfen

```sh
npm run check
npm test
```

Frontend ohne Build-Schritt: ES5, XHR, Flexbox und lokal ausgelieferte Dateien. Serverfunktionen verwenden moderne JavaScript-APIs. [Kompatibilität](docs/COMPATIBILITY.md), [Prüfergebnisse](docs/VALIDATION.md), [Backlog](docs/BACKLOG.md), [Bildnachweise](public/images/CREDITS.md).

## Bekannte Grenzen

Keine Offline-Schreibwarteschlange, kein verlässliches Hintergrundsignal des Timers, keine Push-Aktualisierung von Google-Terminen und keine getrennten Familienrollen. Alle für die App freigegebenen Nutzer können den gemeinsamen Bestand verwalten. Echte Google-Schreibvorgänge sind automatisiert mit Testantworten geprüft; ein vollständiger realer Schreib-Roundtrip und ein kompletter Foto-Backup-Restore auf den Nutzergeräten bleiben offen. Bestehende echte Termine wurden für Tests nicht verändert.
