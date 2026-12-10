# iPad Air · iOS 12.5.8

## Technische Zielsetzung

Frontend: ES5-Syntax in klassischen, mit `defer` geladenen Skripten. Kein Framework, kein `type=module`, keine optionalen Verkettungen, Pfeilfunktionen, async/await oder JavaScript-Build-Abhängigkeiten im Browser. XHR statt moderner Fetch-Abhängigkeiten. Lokale Datumskonstruktion über Zahlen statt mehrdeutigem Safari-Datumsparser. Flexbox mit Außenabständen statt Flex-gap, keine Container Queries, kein `:has()`, kein `backdrop-filter`. `inset` hat explizite top/right/bottom/left-Fallbacks. Systemschrift und lokale Assets.

Safari auf iOS 12 ist das Ziel; es wurde **kein echtes iOS-12-Gerät ferngesteuert oder getestet**. Moderne Browser mit iPad-Bildschirmgröße ersetzen diesen Test nicht. Insbesondere Cloudflare Access, heutige TLS-/Zertifikatsketten, Datums-/Zeitauswahl, Audio und Home-Screen können erst auf dem Gerät bestätigt werden.

Das Backend darf moderne Worker-Syntax verwenden: Sie wird auf Cloudflare und nicht auf dem iPad ausgeführt.

Die vier Browser-Skripte werden zusätzlich mit Acorn auf ES5-Syntax geprüft. Das bestätigt die Sprachsyntax, nicht das Verhalten aller Browser-APIs.

## Gerätetest vor Veröffentlichung

| Prüfung | Erwartung | Status |
|---|---|---|
| HTTPS + Zertifikat | Hostname lädt ohne Zertifikatswarnung | Auf echtem iPad offen |
| Access-Anmeldung | E-Mail-Code, erlaubte Adresse, Session-Erneuerung funktionieren | Offen |
| Hoch-/Querformat | Lesbare Karten, kein Seitenüberlauf | Moderne Größenprüfung durchgeführt; echtes Gerät offen |
| Bedienung / große Schrift | Bearbeiten und Planen direkt erreichbar; Menü klappbar, große Schrift optional | Moderne Bedienprüfung bestanden |
| Touch | Mindestens 44px Hauptschaltflächen, Listen-Häkchen 30px | Auf echtem Gerät offen |
| Einkauf | Hinzufügen, abhaken, wieder öffnen | Moderne Bedienprüfung bestanden |
| Rezeptanzeige | Zutaten und nummerierte Schritte vollständig lesbar | Moderne Ansicht vorhanden; echtes Gerät offen |
| Kalender | Termine korrekt, Zeitzone des Geräts richtig | Moderne Bedienprüfung bestanden |
| Timer | Start/Pause/Reset, Neuladen, Ende nach App-Wechsel korrekt | Grundbedienung modern geprüft; Sleep/Reload/Signal auf Gerät offen |
| Safari-Audio | Signal nach bewusster Touch-Aktivierung hörbar | Auf echtem Gerät offen |
| Home-Screen | Teilen → Zum Home-Bildschirm; Icon und Vollbild | Offen |
| Mac ausgeschaltet | Cloud-Zugriff und Synchronisation funktionieren | Nach Cloud-Einrichtung offen |
| Verbindungsabbruch | Keine falsche Speicherbestätigung; nach Rückkehr neu laden | Cloud-Gerätetest offen |

Die Einkaufsbearbeitung nutzt Touch-/Maus-Ereignisse statt einer Abhängigkeit von Pointer Events. 550 ms Halten öffnet den Editor; Bewegung über 10 Pixel und Scrollen brechen ab. Native Bild-Kontextmenüs sind nur auf Zutatenkacheln unterdrückt. Rechtsklick und F2 bieten Desktop-Alternativen. Halten, Scrollen und das Ausbleiben eines unbeabsichtigten Abhakens sind auf dem echten iPad zusätzlich zu prüfen.

## Grenzen

- iOS kann Tabs und Audio im Hintergrund anhalten. Der Timer nutzt eine absolute Endzeit und korrigiert die Anzeige beim Zurückkehren. Ein Signal bei gesperrtem Bildschirm ist nicht zuverlässig; für kritische Kochzeiten einen System- oder Hardwaretimer verwenden.
- Keine Wake-Lock-Abhängigkeit. Das Display kann nach den Geräteeinstellungen ausgehen; automatisches Sperren gegebenenfalls direkt am iPad anpassen.
- Kein Service Worker und kein dauerhafter Offline-Cache in diesem MVP. Damit werden private Cloud-Daten nicht versehentlich als öffentliche Offline-App gespeichert. Cloud braucht Netzwerk; nur die lokale Demo speichert Inhalte im Browser.
- localStorage kann im privaten Modus oder bei Speicherproblemen scheitern. Die App meldet das; dann bleiben Demo-Änderungen nur bis zum Schließen erhalten.
- Alle Termine und „Heute“ richten sich nach der Zeitzone des jeweiligen Geräts. Kalenderdatum und Uhrzeit werden ohne Zeitzonen-Konvertierung gespeichert. Geräte für dieselbe Familie gleich konfigurieren.
- Lokale Beispielfotos und SVG-Zutatenicons brauchen keine externen Bildserver. Eigene Fotos werden über Dateiauswahl, FileReader, Canvas und IndexedDB verarbeitet. Fotoauswahl aus der iOS-Fotomediathek, JPEG/PNG, Orientierung und Speicherung auf echtem iOS 12 bleiben zu testen. Nicht unterstützte Formate führen zu einer Meldung.
- Ein mögliches Scheitern der Access-Anmeldung wird nicht durch öffentliche Freigabe kompensiert. Dann ist eine andere private Login-Lösung nötig.

## Import und Sicherung
Browsercode transfer.js bleibt ES5 und verwendet FileReader, Blob, ObjectURL sowie vorhandenes IndexedDB. PDF.js läuft ausschließlich auf Node >=22.13 im lokalen Vorschauprozess. URL-/PDF-Endpunkte prüfen Origin und Custom Header; Vorschau akzeptiert nur ihre gebundene Host:Port-Adresse. HTTPS-Webabruf löst ausschließlich öffentliche IPv4-Ziele auf, pinnt die geprüfte Adresse für TLS, prüft jede Weiterleitung erneut und begrenzt Zeit/Größe. PDFs laufen in einem befristeten Worker mit deaktivierter Codeauswertung und Seitenlimit; Scans benötigen externe Texterkennung durch den Nutzer. Keine Importverarbeitung über fremde Dienste. Echte iOS-12-Dateiauswahl und Download/Teilen noch vom Nutzer testen.

Bildabruf verwendet dieselben öffentlichen HTTPS-/DNS-/Redirect-Prüfungen wie Rezept-URLs, akzeptiert nur JPEG/PNG/WebP und höchstens 8 MB, konvertiert serverseitig zu JPEG mit längster Seite 1000 Pixel. Damit muss Safari 12 kein WebP dekodieren. Bilddateien bis 20 Millionen Pixel, PDF-Rasterbilder bis 16 Millionen Pixel. Keine SVG- oder HTML-Bildquellen. Bildsuche über Commons-API ohne API-Schlüssel; Quellen-/Lizenzangaben werden lokal mitgespeichert. Echte iOS-12-Geräteprüfung bleibt erforderlich.

## Homescreen unter iOS 12

Safari und eine eigenständige Homescreen-Web-App können getrennte Cookies besitzen. Eine erste erneute Access-Anmeldung beim Start über das Symbol ist daher erwartbar. Wiederholte Anmeldungen bei jedem Start sind nicht als normales Zielverhalten anzusehen und müssen am Gerät geprüft werden. Access-Sitzungsdauer separat im Dashboard prüfen; keine Garantie unbegrenzter Anmeldung. Löschen von Website-Daten oder des Symbols kann die Sitzung verlieren.

Das apple-touch-icon ist explizit mit 180x180 und App-Titel Family Hub hinterlegt. Da iOS das Symbol möglicherweise ohne Safari-Anmeldecookies abruft, wird ausschließlich öffentliche Branding-Grafik vom getrennten Worker family-hub-icons ausgeliefert. Dieser Worker hat keine Bindings/Geheimnisse/Datenbank und liefert nur zwei fest kodierte Dateien, andere Pfade 404 und Schreibmethoden 405. Die gesamte eigentliche App einschließlich API bleibt hinter Access und Worker-JWT-Prüfung. Bei Accountwechsel Icon-URL und CSP anpassen. Deploymentkonfiguration: wrangler.icons.example.toml. Nach Änderungen des Original-Logos das eingebettete PNG/SVG im icons-worker neu generieren; Test vergleicht PNG-Inhalt.

Verifikation 10. Dezember 2026: 71 Tests bestanden; öffentlicher PNG-Download 200 image/png und bytegleich mit Original, /api/state am Icon-Endpunkt 404. Homescreen-Symbol am echten iPad nach erneutem Anlegen noch nicht bestätigt. Bestehende iOS-Symbole aktualisieren sich eventuell nicht automatisch.

## Mehrtägige Kalendertermine (Frontend 20261210-12)

Liste und Startseitenvorschau zeigen mehrtägige Termine einmal als Zeitraum. Laufende mehrtägige Termine bleiben bis zum letzten eingeschlossenen Datum sichtbar und werden mit „Läuft · noch bis …“ vor kommende Termine sortiert. Tagesdialog, Woche und Monat prüfen Datumsüberschneidung statt nur Startdatum; alle ganztägigen Termine tragen ein Ganztägig-Label statt 00:00. Google-All-day-Ende wird exklusiv behandelt; sieben Tage erscheinen auf genau sieben Datumszellen. Zeitgebundene Termine behalten Enddatum und Endzeit auch über Mitternacht; ein Ende exakt 00:00 belegt nicht den neuen Tag. Bearbeitung erhält das tatsächliche Enddatum. Rendering aktualisiert das heutige Datum auch bei länger geöffnetem Küchendisplay.

76 Tests bestanden, einschließlich sieben Tagen, aktiver Sortierung ohne Duplikate, Monats-/Jahresgrenzen, Schaltjahr, Zeitumstellungen und Erhalt des Enddatums beim Bearbeiten. Isolierte Browserprüfung mit erfundenem Urlaub 8.–14. Dezember: Zeitraum/7 Tage/aktiver Eintrag zuerst in Liste und Startseite, alle sieben Monatszellen und sechs überlappende Zellen der Woche 7.–13. Dezember bestätigt. Keine echten Kalenderdaten geschrieben. Testserver danach gestoppt. Anzeige auf echtem iPad/iPhone nach Neuladen noch zu prüfen.

Listenlayout 20261210-13: Mehrtägige Termine bekommen links einen Datumsblock mit zwei Datumsangaben und Gedankenstrich; Titel rechts, darunter nur Dauer/Ganztägig oder Uhrzeit. Zeitraum steht nicht mehr redundant unter dem Titel. Eintägige Termine behalten das bisherige Markup, Iconbreite 52 px und Schriftgröße; zusätzliche Größenregeln gelten ausschließlich für .event-date-range. Browserprüfung: mehrtägiger Block 104 px bei schmaler Ansicht, Einzeltermin 52 px, Titel und Details rechts. Syntax-/ES5-Prüfung bestanden, bisherige 76 Tests bestanden. Keine Kalenderdaten verändert.
