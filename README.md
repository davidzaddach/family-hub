# Family Hub

Private Familien-Web-App für Rezepte, Wochenplan, Einkaufsliste, gemeinsamen Kalender und Kochtimer. iPad Air mit iOS 12.5.8 als Küchenanzeige; iPhone und Mac zur Verwaltung. Eigenständiges Projekt, getrennt von Crate. Kein R2.

## Aktueller Stand

- Private Cloudflare-App mit Access-Anmeldung per E-Mail-Code. Worker prüft zusätzlich Signatur und Claims des Access-JWT.
- Gemeinsamer Datenstand und Rezeptfotos in separater D1-Datenbank. Sichtbare Geräte lesen Änderungen alle fünf Sekunden; Konflikte werden gemeldet statt still überschrieben.
- Google-Familienkalender über dediziertes Dienstkonto. Nur ausdrücklich für dieses Konto freigegebene Kalender sind erreichbar; Family Hub verwendet genau eine serverseitig konfigurierte Kalenderkennung. Keine persönliche Google-Anmeldung nötig.
- Google-Termine werden etwa jede Minute und beim Zurückkehren in die App aktualisiert. Mehrtägige Termine erscheinen als Zeitraum, laufende zuerst und in Woche/Monat an allen betroffenen Tagen.
- Responsive Bedienung, Zutatenkacheln mit Mengen/Quellen, Rezeptfilter, Portionsskalierung, bebilderter Wochenplan und Timer.
- Versionierte Datenexporte/-importe inklusive eigener Rezeptfotos. Backups enthalten private Daten und sind unverschlüsselt; Zugangsdaten und externe Google-Termine gehören nicht zum Backup.
- 156 automatisierte Tests sowie Browserprüfungen. Anmeldung und beidseitige Synchronisation auf Nutzergeräten bestätigt; Kalenderanzeige und Aktualisierung auf dem iPhone bestätigt. Nicht jede Funktion ist auf dem physischen iPad vollständig abgenommen.

## Lokal starten

Node.js >=22.13:

```sh
npm ci
npm start
```

Lokale Vorschau: http://127.0.0.1:4173 . Alternativ `Family-Hub-starten.command` starten. WLAN-Test: `npm run start:lan` oder `Family-Hub-WLAN-starten.command`; die Ausgabe nennt die private Mac-Adresse auf Port 4174. Dafür muss der Mac laufen und alle Geräte müssen im selben Netz sein.

**Lokale Vorschau und Cloud-App haben getrennte Datenstände.** Die HTTP-Vorschau ohne Anmeldung ist nur für lokale Tests gedacht, nicht als öffentlich erreichbarer Server. Keine Router-Portfreigaben einrichten. Die Cloud-App funktioniert unabhängig von einem eingeschalteten Mac.

## Rezepte importieren

- Cloud und lokale Vorschau: öffentliche HTTPS-Webseiten mit strukturierten Rezeptdaten; Rezeptbilder werden mit übernommen, sofern die Quelle sie öffentlich bereitstellt.
- PDF, JPEG und PNG bis 10 MB: Verarbeitung im aktuellen Browser auf Mac/iPhone. Text-PDFs werden direkt ausgelesen; Bilder und Scans erhalten deutsche Texterkennung im Browser. Maximal 15 PDF-Seiten. Erkannte Angaben vor dem Speichern prüfen.
- OCR/PDF-Bibliotheken und Sprachmodell werden nur bei Bedarf von derselben privaten App geladen (zusammen ca. 19 MB Assets; je nach Gerät wird nur eine der beiden OCR-Varianten benötigt). Kein externer OCR-Dienst, kein zusätzlicher Schlüssel, kein R2. Der Import auf dem alten Küchen-iPad wird nicht vorausgesetzt; dort bleiben Anzeige und Synchronisation erhalten.
- Rezeptbilder: größtes eingebettetes PDF-Foto bzw. erkannter Fotobereich eines Screenshots. Die Erkennung ist eine Heuristik; die Vorschau prüfen und gegebenenfalls ein anderes Foto wählen. Fehlt das Originalbild, ist vor dem Speichern eine Bestätigung erforderlich.
- Instagram: öffentliche Rezeptbeschreibungen nur, sofern Instagram sie bereitstellt. Ein reiner Körbchen-Teilen-Link enthält eventuell nur Titel/Bild und ersetzt keinen vollständigen Export.
- Bibliotheksdateien sind mit Lizenzhinweisen eingecheckt; nach `npm ci` reproduzierbar mit `npm run build:imports` aktualisieren.

Importierte Nährwerte (Brennwert/Kalorien, Kohlenhydrate, Fett, Eiweiß) behalten ihre angegebene Bezugsgröße. Es werden keine fehlenden Werte berechnet; Angaben lassen sich im Rezepteditor ändern und sind in Datensicherungen enthalten.

Optionale Zutaten haben einen eigenen Editorbereich und erscheinen nur, wenn er gefüllt ist. Bei normalen oder wöchentlichen Übernahmen auf die Einkaufsliste bleiben sie außen vor; einzeln markiert lassen sie sich übernehmen. Rezeptbezüge können auf der Einkaufsliste ausgeblendet werden. Kalendertermine unterstützen Ort sowie Start-/Enddatum, einschließlich mehrtägiger ganztägiger Termine.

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

Cloud-Änderungen werden vor der Übertragung lokal gesichert und beim Wiederverbinden automatisch abgeglichen. Der Status zeigt erst nach Serverbestätigung „Synchronisiert“; ausstehende Änderungen und Verbindungsfehler erscheinen als rote Statusanzeige unten. Unabhängige Änderungen zweier Geräte werden zusammengeführt, widersprüchliche Angaben bleiben bis zur Auswahl lokal erhalten. Die Sicherung ersetzt kein externes Backup: Löschen der App oder der Website-Daten kann noch nicht übertragene Änderungen entfernen. Kein verlässliches Hintergrundsignal des Timers, keine Push-Aktualisierung von Google-Terminen und keine getrennten Familienrollen. Alle für die App freigegebenen Nutzer können den gemeinsamen Bestand verwalten. Echte Google-Schreibvorgänge sind automatisiert mit Testantworten geprüft; ein vollständiger realer Schreib-Roundtrip und ein kompletter Foto-Backup-Restore auf den Nutzergeräten bleiben offen. Bestehende echte Termine wurden für Tests nicht verändert.

### Ingredient symbol catalog

The optional “Symbol auswählen” picker bundles 358 SVGs in the OpenMoji style, searchable by German labels, English metadata and ingredient aliases. Default ingredient SVGs use the same bright, black-outline visual system as the catalog; explicit saved assignments are preserved. Only explicit choices create `ingredientSymbols` entries keyed by the existing normalized ingredient identity. These are stored in the shared state, covered by compare-and-swap updates, and included in JSON backups. Resetting to “Bisheriges Symbol” removes the override. No family ingredient names are sent to a third-party catalog or AI service. Catalog art is by [OpenMoji](https://openmoji.org/), licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); original SVGs, documented bottle color adaptations under the same license, license text and pinned source revision are in `public/images/catalog/openmoji/`. German search labels and aliases are app metadata.

The running timer stays visible at the bottom left across pages; tapping it opens the timer without discarding open edits. PDF/image imports open the system file chooser directly. Image OCR separates common two-column recipe sheets and compact nutrition tables. Imported values still require user review; an unspecified nutrition basis is presented as a proposed “Pro Portion” selection and requires confirmation when saving. Explicit per-100-g/ml values remain available without conversion.

Rezeptlisten und die Auswahl im Wochenplan priorisieren abwechselnd neue und häufig eingeplante Rezepte. Neue Rezepte erhalten ein Erstellungsdatum; bestehende Rezepte nutzen ihre bisherige Reihenfolge als Rückfall. „Zuletzt verwendet“ und gleich passende Artikelvorschläge priorisieren jüngste und häufige Nutzung. Nutzungsdaten werden mit den normalen Rezept- und Einkaufsdaten synchronisiert und gesichert.
