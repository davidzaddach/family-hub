## 11. Dezember 2026 · Zutaten und Wochenplan

Direkte Auswahl im Rezept: Listentitel markieren Gruppen, eigene Pfeile klappen sie ein. Select all und anschließende Gruppen-/Einzelabwahl lokal im Browser geprüft; nur Kartoffeln, Feta und Thymian wurden ohne Popup übernommen, abgewählte Paprika und Olivenöl blieben aus. Wochenplan unterstützt mehrere Gerichte je Tag, bestehende Einzelzuordnungen bleiben lesbar. Filter und Beilagenauswahl lokal geprüft. Plus und Bearbeiten verwenden gleiche Maße und vertikale Ausrichtung. Zubereitung wächst im Editor mit. 123 automatisierte Tests einschließlich Mehrfachplanung, Einkaufsaggregation, Backup- und Servervalidierung bestanden.

# Aktuelle Abnahme, 10. Dezember 2026

76 automatisierte Tests bestanden. Syntax und ES5-Kompatibilität erfolgreich geprüft. Enthalten: Access-JWT/Origin/Größenprüfung, D1-Versionierung und Fotos, Kalender-Dienstkonto ohne Impersonation, feste Kalenderbindung, Verschlüsselung des alternativen OAuth-Flows, Foto-Backup-Restore mit Rollback, optionale Zutatenmengen und mehrtägige Kalenderbereiche.

Nutzerbestätigt: private Anmeldung am Mac, iPhone und iPad (Chrome/Safari), beidseitige Synchronisation, Google-Kalenderanzeige und automatische Aktualisierung auf dem iPhone. Agentenprüfung: echte Kalenderanzeige im geschützten Cloud-Zugang; keine privaten Termine zu Testzwecken verändert. Separate lokale Testdaten für Listen-, Monats- und Wochendarstellung und unveränderte Einzeltermin-Icongröße.

Noch offen: finaler Homescreen-Icon-/Sitzungstest auf iOS 12, reale Google-Termin-Schreibprobe, vollständiger Backup-/Restore-Durchlauf inklusive Fotos auf Nutzergeräten, Cloud-Unterstützung für allgemeinen URL-/PDF-Import. Kein unabhängiges Sicherheitsaudit und keine vollständige Abnahme aller alten-iPad-Gesten behauptet.

Die nachfolgenden Einträge sind historische Entwicklungsprüfungen; alte Testzahlen und damalige Einschränkungen sind keine aktuelle Statusbeschreibung.

# Prüfergebnisse · 9. Dezember 2026

Aktueller Gesamtstand nach der zweiten Einkaufsüberarbeitung: **27 Tests bestanden**. Die folgenden früheren Abschnitte dokumentieren historische Prüfschritte; der letzte Abschnitt beschreibt die neue Einkaufsbedienung.

## Automatisierte Prüfung

`npm run check` erfolgreich. `npm test`: **8 Tests bestanden, 0 Fehler** auf Node.js 26.

1. Signierte Access-Tokens: gültiges Token erlaubt; falsche Signatur, Aussteller, Audience, Ablauf, zukünftiger Ausstellungszeitpunkt/nbf, nicht freigegebene Adresse und fehlende/malformed Tokens abgewiesen. RSA-Schlüssel werden nur für den Test erzeugt.
2. Datenmodell: fehlerhafte Datumswerte, ungültige Mengen, doppelte IDs und fehlende Rezeptreferenzen abgewiesen.
3. Unkonfigurierter Worker liefert 503; nicht angemeldete Anfragen bleiben auch bei Assets gesperrt.
4. Worker-Datenfluss mit echter lokaler SQLite-Datenbank: leer lesen, erstmalig schreiben, aktualisieren, Konflikte, Herkunftsprüfung, Datenvalidierung, Payload-Grenze und Sicherheitsheader. D1 wird durch einen kleinen SQLite-Adapter nachgebildet; dies ist kein echter Cloudflare-Integrationstest.
5. Beide Browser-Skripte mit Acorn 8.15.0 als **ES5 classic scripts** geparst.
6. Wochen-/Datumsrechnung über Jahreswechsel, Schaltjahr und Sommerzeitgrenze.
7. Einkauf aus Wochenplan: Mengen gleicher Namen/Einheiten zusammengeführt, andere Wochen ausgeschlossen.
8. HTML-Escaping von nicht vertrauenswürdigem Inhalt.

## Bedienprüfung im modernen integrierten Browser

- Dashboard und Rezeptanzeige sichtbar.
- Neues Rezept mit Zutaten und Schritten gespeichert und im Wochenplan ausgewählt.
- Wochenzutaten übernommen: Reis korrekt auf 500 g, Paprika auf 4 Stück addiert.
- Einkaufsartikel hinzugefügt und vorhandenen Artikel abgehakt.
- Termin angelegt und im Kalender/Dashboard angezeigt.
- Küchenmodus blendet Verwaltung aus; Wechsel zurück ist vorgesehen.
- 5-Minuten-Timer gestartet und pausiert; Anzeige und Preset korrekt. Pausierter Timer blieb nach Neuladen erhalten. Akustisches Signal, Sleep-Wakeup und Ablauf im Hintergrund nicht bestätigt.
- Helles/dunkles Design geprüft.
- Layout bei 375 × 812, 768 × 1024 und 1024 × 768 geprüft. Bei den drei Breiten kein horizontaler Seitenüberlauf; Navigationsleiste auf dem Telefon bewusst horizontal scrollbar. Tablet-Hochformat nachgebessert und erneut geprüft.
- Dekoration hinter Text gelegt und am Telefon erneut angesehen.
- Browserfehlerprotokoll nach der Prüfung: keine Fehler.
- Teständerungen über „Über Family Hub → Beispieldaten zurücksetzen“ entfernt. Nur synthetische Ausgangsdaten bleiben.

## Nicht durchgeführt

- Kein echtes iPad/iOS-12-Safari, kein physischer iPhone-Test.
- Keine Cloudflare-Anmeldung, kein Wrangler-Dry-run oder Deployment, keine Remote-D1-Migration.
- Keine echte Synchronisierung zwischen Geräten und kein „Mac aus“-Test.
- Kein abgeschlossener Security-Audit, keine Zusicherung über Access auf alten Browsern.
- Kein Kalenderprovider-Import, keine Offline-Synchronisation oder zuverlässige Hintergrundalarme.

Das MVP ist damit lokal reviewbar. Produktive Freigabe und echte Familiendaten setzen die Einrichtung und Abnahme nach DEPLOYMENT.md und COMPATIBILITY.md voraus.

## Bedienungs- und Bildupdate nach Nutzerfreigabe

Aktueller Stand: **17 automatisierte Tests bestanden**, einschließlich neuer Prüfungen für einzelne Zutatenauswahl, Rezeptquellen bei Mengenzusammenführung, wiederholte Gerichte mit Datum, Montag-beginnende Monatsraster/Schaltjahre, lokale Bildauswahl, optionale Schemafelder sowie den IndexedDB-Fotospeicher. Die IndexedDB-Prüfung verwendet `fake-indexeddb`; sie bestätigt nicht die reale iOS-Fotomediathek oder Bilddecodierung.

Im modernen Browser geprüft:

- Kategorie „Frühstück“ reduziert auf das passende Rezept; neue Kategorie „Suppe“ wurde mit einem Testrezept angelegt.
- Rezeptkarte öffnet direkt. Einzelne Zutat Mehl ausgewählt, übernommen und mit Rezeptzuordnung angezeigt.
- Kachel durch Antippen nach „Erledigt“ verschoben und durch erneutes Antippen wieder geöffnet.
- Liste bearbeiten und Artikel entfernen funktionieren; Eingabe steht oberhalb.
- Listen-, Wochen- und Monatskalender umgeschaltet. Testtermin angelegt und im Monatsraster gesehen; anschließend ausschließlich den eigenen Testtermin gelöscht.
- Neues Testrezept gespeichert, Beispielbild geändert und nach Neuladen wiedergefunden; anschließend ausschließlich dieses Testrezept gelöscht.
- Planung per Tagesauswahl sichtbar und getestet. Löschen des Testrezepts entfernt dessen Planzuordnung.
- Timer-Menüpunkt, 5-Minuten-Preset, Start/Pause/Zurücksetzen sowie Menü aus-/einblenden funktionieren.
- Telefonbreite 375 Pixel: Einkauf und Monatskalender ohne horizontalen Seitenüberlauf; Tabletbreite 768 Pixel ebenfalls geprüft. Wochenkalender ist auf kleinen Geräten bewusst innerhalb seines Bereichs horizontal scrollbar.
- Alle vier Rezeptfotodateien im Browser vollständig geladen (900 Pixel Bildbreite); keine externen Bildabrufe und keine Browserfehler im Protokoll.
- Die vom Test hinzugefügten Daten wurden einzeln entfernt; bestehende Nutzerdaten wurden nicht zurückgesetzt.

Grenze der Prüfung: Der automatisierte Dateiauswahldialog des integrierten Browsers lieferte kein nutzbares Filechooser-Ereignis. Deshalb wurde das Auswählen eines eigenen Fotos dort nicht vollständig durchgespielt. IndexedDB-Speichern/Wiederladen und Speicherfehler sind automatisiert geprüft; Auswahl, Komprimierung, Orientierung und Anzeige eines eigenen Fotos müssen zusätzlich auf iPhone/iPad getestet werden. Kein echter iOS-12-Gerätetest, kein Cloud-Deployment und keine Gerätesynchronisierung durchgeführt.

## Kompakte, gruppierte Einkaufsliste

`npm run check` und alle **27 Tests** bestanden. Neue Prüfungen decken Artikelidentität, Dublettenmigration ohne erneutes Addieren bereits gekaufter Mengen, Wiederverwendung erledigter Kacheln, g/kg-Konvertierung und getrennte Mengenarten, alle 14 Einkaufsbereiche, Mengen-/Bereichsvalidierung sowie die Haltegeste ab.

Die Haltegeste ist mit kontrollierter Zeit geprüft: kurzer Klick öffnet keinen Editor; langer Druck öffnet genau einmal und unterdrückt den anschließenden Klick; Bewegung/Scrollen brechen ab; Touch plus synthetische Mausereignisse öffnen nicht doppelt; Rechtsklick/F2 funktionieren. Ein im Browser gefundener Aufruffehler der nativen Timer wurde korrigiert und durch einen eigenen Regressionstest für den korrekten Window-Empfänger abgedeckt.

Moderne Browser-Bedienprüfung:

- Name „Testkarotte“ zeigt sofort das Karottensymbol; unbekannter Testname zeigt das Ersatzsymbol.
- In der kompakten Eingabe keine Mengen-/Einheitenfelder. Auf 375 Pixel Breite misst die Eingabe 56 Pixel Höhe.
- Symbol öffnet Dialog; Menge und Einheit eingegeben, gespeichert und in der richtigen Gruppe gesehen.
- Physisch simulierter 750-ms-Druck öffnet nach der Korrektur den Editor, ohne den Artikel zu erledigen.
- Menge und Bereich geändert; Kachel in „Eigene Artikel“ wiedergefunden.
- Erneute Eingabe desselben Namens in Großbuchstaben öffnet die vorhandene Bearbeitung, ohne eine zweite Kachel anzulegen.
- Umbenennen auf „Brot“ abgefangen; sichtbare Meldung mit Verweis zur vorhandenen Kachel.
- Erledigten Testartikel erneut eingegeben, über „Wieder auf die Liste“ zurückgeholt und anschließend den eigenen Testartikel gelöscht.
- Rezeptzutaten testweise übertragen; Gruppierung und Rezeptzuordnung sichtbar. Diese ausschließlich im Test hinzugefügten Artikel danach einzeln wieder entfernt. Bestehende Äpfel/Brot unverändert gelassen.
- 375- und 768-Pixel-Ansichten ohne horizontalen Seitenüberlauf; keine neuen Browserfehler nach der Timer-Korrektur.

Noch erforderlich: tatsächlicher Touch-Test auf iPhone/iPad, insbesondere Halten gegenüber Scrollen auf Safari unter iOS 12.5.8. Keine Aussage über bereits geprüfte physische Geräte.

## Tageskarten und direkter Kreis-Timer

28 Tests bestanden, einschließlich zusätzlichem Regressionstest für Halten des Timerkreises ohne anschließenden Startklick. Browserprüfung: gesamter Tag öffnet Rezeptgalerie; angeheftetes Menü bleibt nach Seitenauswahl sichtbar; Lösen blendet es aus; Kreis per Tippen gestartet und pausiert; 750-ms-Druck öffnet Minuteneingabe, 12 Minuten übernommen. Kein physischer iPad-Test.

## Symbole und Timer-Auswahl

28 Tests weiterhin bestanden. Browserprüfung: 3-Minuten-Schnellwahl zeigt 03:00; 750-ms-Druck öffnet Auswahl Stunden/Minuten/Sekunden ohne Textmarkierung; zusätzlich 30 Sekunden ausgewählt und 03:30 übernommen. „Rezept ansehen“ im Wochenplan öffnet das zugehörige Rezept. Einkaufsartikel erledigt und wieder geöffnet: sichtbare Speichermeldungen jeweils 0, ursprünglicher Zustand wiederhergestellt. Symbolaktionen behalten zugängliche Namen. Echtes Verhalten der nativen Auswahl auf iOS 12 weiter am Gerät prüfen.

## Reset und Wochenzutaten-Auswahl

31 Tests bestanden: neue Tests für Wiederherstellung der letzten Timerdauer, Zutaten aus ausgewählten Wochentagen und lokale Filterpriorität. Browser: 20 Minuten gewählt, gestartet, Reset ergibt wieder 20:00 und pausierten Zustand. Bei 1024 × 768 liegen alle sieben Tageszeilen innerhalb der Ansicht (Unterkante Wochenkarte ca. 636 Pixel). Dialog enthält vier geplante Gerichte, alle anfangs markiert; eines abgewählt, drei verbleiben markiert. Dialog ohne Datenspeicherung geschlossen. Filter zunächst „Alle“, „Mittagessen“, „Abendessen“, „Vegetarisch“, „Frühstück“. Kein physischer iPad-Test.

## Direkte Zeiträder

Browserprüfung: 2 Stunden, 30 Minuten, 15 Sekunden gewählt, Anzeige 02:30:15. Minutenrad mit Scrollgeste auf 39 bewegt, nach Einrasten Anzeige 02:39:15. Rezept-Tageskarte öffnet Rezept, Stift und leerer Dienstag öffnen jeweils die Galerie. Zurück auf 10 Minuten gestellt; keine Rezept-/Planänderungen gespeichert. Footer entfernt, Design-/Anheftenaktionen neben Menü. Fingerbedienung auf echtem iOS 12 weiterhin durch Nutzer zu prüfen.

## Einzeilige Zeiträder, Portionen und Endzeit

33 Tests bestanden. Neuer Test: Portionsskalierung und Einkaufsquellen übernehmen proportionale Mengen, während das Original unverändert bleibt. Neuer Test: Kalender-Endzeit optional; muss nach Start liegen und eine gültige Uhrzeit sein.

Browser: Rezept von 4 auf 5 Portionen erhöht: Kartoffeln 600→750 g, Paprika 2→2,5 Stück, Feta 200→250 g. Menü enthält zwei Einstellknöpfe, außerhalb nur den Menüknopf. Timerrahmen links/rechts je 32 Pixel bei ausgeblendetem Menü. Alle drei Zeiträder 44 Pixel hoch und ein Wert sichtbar; Scrollgeste stellt Minutenrad von 3 auf 12, Anzeige anschließend 12:00. 3-Minuten-Schnellwahl startet sofort („Tippen zum Pausieren“). Kalenderformular: aktives Feld nach Öffnen `e-title`; optionale Endzeit 19:30 eingegeben, ohne einen Testtermin zu speichern. Weiterhin kein physischer iPad-Test.

## Unabhängiges Scrollen

Browserprüfung mit angeheftetem Menü: rechter Inhaltsbereich von 0 auf 324 Pixel gescrollt, Menüoberkante bleibt bei 0, Seiten-Scrollposition ebenfalls 0. 33 Tests bestehen weiterhin. Echtes iPad-Verhalten beim elastischen Wischen muss am Gerät gegengeprüft werden.

## Timerende

Echten Ein-Sekunden-Countdown im Browser gestartet: Nach Ablauf erscheint die bildschirmfüllende Meldung „Timer fertig!“ mit 00:00 und fokussiertem „Fertig“-Knopf. Bestätigung entfernt die Meldung. Anschließend auf 10 Minuten gestellt und pausiert. Wochensprungknöpfe im Wochenplan: 0. Bestehende 33 Tests und Syntaxprüfung erfolgreich; physischer iPad-/Hintergrundtest weiterhin offen.

## Import/Sicherung und Bedienwünsche, 9. Dezember (aktuell)
41 Node-Tests erfolgreich, einschließlich ES5-Parsing, Archivvalidierung, Bildsignaturen/fehlenden Fotos, vollständiger Foto-Wiederherstellung mit frischen IDs sowie Rollback bei Foto-/State-Speicherfehlern. URL-Schutz gegen private/Metadata-Ziele und unsichere URLs getestet. Lokaler HTTP-PDF-Import mit synthetischer einseitiger Rezept-PDF erfolgreich. Öffentliche BBC-Good-Food-Rezeptseite lieferte Titel, sechs Zutaten und Zubereitung; URL-Import auch über die reale Browseroberfläche bis zur Vorschau geprüft. PDF-Dateiauswahl führte im Browser ebenfalls zur befüllten Vorschau. Kein Testrezept im Nutzerbestand gespeichert. Sicherungsdialog und Downloadlink im Browser erfolgreich erzeugt. Wiederherstellung über Adaptertests geprüft; bestehende Nutzerdaten für UI-Tests nicht überschrieben.

Plus-Untermenü, Stiftbuttons und Zutaten-Aktion neben Überschrift visuell geprüft. Seitenaktionen liegen rechts in der Titelzeile, leere Wochenplantage haben abweichende Schrift, Dunkelmodus nutzt neutrale Grauflächen. Bestehende Preview-Server wurden für die neuen API-Endpunkte neu gestartet; normale Links bleiben gleich. Geplante spätere Automation pausiert.

### Importbilder / Vorschlagswerte
44 Tests bestanden, zusätzlich PDF-Text mit eingebettetem JPEG synthetisch erzeugt und die tatsächliche Bildextraktion im Worker geprüft. Schema-Bildquellen und vorgeschlagene vs. vorhandene Zeit/Portionen getestet. Quellenangaben überleben Sicherung und Wiederherstellung; unsichere Links werden abgewiesen. Browserprüfung: vier Plus-Menüpunkte, rote Vorschlagswerte, Speichern öffnet Bestätigungsdialog (Test abgebrochen, keine Nutzerdaten geändert), Commons-Suche liefert sechs Bildkacheln; Anklicken übernimmt ein geladenes lokales JPEG. URL-Rezeptimport übernimmt geladenes JPEG im Bildeditor. Kein Testrezept gespeichert. Interne Asset-Version 20261209-19; normale Adresse gleich.

### Foto-Speichern / schnelle Einkaufseingabe
50 Tests erfolgreich: Bildtext statt Blob in IndexedDB, Fallback bei nicht verfügbarer IndexedDB über Reload, Lesbarkeit alter Blob-Bilder, getrennte Kacheln pro Einheit, Migration gemischter Altbestände, Teilwortvorschläge und Mengenänderung nur für die letzte Hinzufügung. Vollständiger Browserablauf in eigener Vorschau-Origin auf Port 4175 (von Nutzerdaten getrennt): URL-Rezeptbild importiert, Rezept gespeichert, Seite neu geladen, gespeichertes Foto geladen. Schnelleingabe „Pap“ zeigt Paprika, Symbol übernimmt, Menge 3 antippen; währenddessen eingegebener Folgetext „Mil“ und Cursor bleiben im Eingabefeld. Testvorschau nach Prüfung beendet. Produktive lokale Vorschauen auf 4173/4174 weiter aktiv; interne Asset-Version 20261209-21. Echte iOS-12-Tastatur noch vom Nutzer prüfen.

### 10. Dezember: Einkaufsverbesserungen und Plus im Rezept
52 Tests bestanden, zusätzliche Prüfungen für Großschreibung, benachbarte gleiche Artikelnamen bei verschiedenen Einheiten sowie vollständige, duplikatfreie Kategorienreihenfolge und Verschieben. Browserprüfung auf separater Test-Origin: „ban“ → 3 Stück wählen → Symbol übernehmen ergibt 3 Bananen. Neuer Text „mil“ schaltet die Mengenwahl auf Milch, ohne den Bananeneintrag zu verändern. Klick auf Überschrift blendet Mengenfeld aus. Langes Drücken der Kategorieüberschrift öffnet die Sortierung, Pfeil verschiebt „Brot und Gebäck“ nach oben; Liste zeigt neue Reihenfolge. Artikelbearbeitung hat Speichern bei Y=102, Mengenfeld bei Y=350 (Speichern oberhalb der Eingaben). Echte Gerätetastatur bleibt Nutzerprüfung.

Plus in geöffnetem Rezept öffnet sieben Tage mit bestehenden Gerichten und Wochennavigation. Pasta für den bisher leeren Donnerstag eingetragen; Wochenplan zeigt danach Pasta am Donnerstag und unveränderte andere Tage. Prüfung nur im separaten Datenstand auf Port 4175; Nutzerdaten auf 4173/4174 nicht geändert. Testvorschau beendet. Normale Vorschauen weiter aktiv. Interne Asset-Version 20261210-03.

### Auswahlfarbe, Mengenfeld und Sortierfeedback
52 Tests bestehen weiterhin; Syntax-/ES5-Prüfung erfolgreich. Browserprüfung nur im getrennten Testdatenstand: alle Wochen-Gerichtskacheln sind zunächst ausgewählt/eingefärbt; Antippen entfernt ausgewählt/Farbe. Kein sichtbares Checkbox-Element. Nach „mil“ im Einkaufsfeld blendet Klick auf die nicht fokussierbare Überschrift „Zuletzt verwendet“ das Mengenfeld aus. Sortierdialog zeigt „Fertig“ im Kopf; auch nach Scrollen bleibt der Button im sichtbaren Fenster. Reales Ziehen am Kategoriegriff verschiebt „Brot und Gebäck“ und meldet das Ergebnis; Dragover-Code aktualisiert währenddessen CSS-Reihenfolge/Markierung/Positionsstatus, Touch zusätzlich Plakette. Echtes iPad-Touchfeedback noch vom Nutzer prüfen. Testvorschau wieder beendet; Nutzerdaten unberührt. Interne Asset-Version 20261210-04.

### Instagram-URL, optionale Mengen, Dialogfokus und kompakte Navigation
60 Tests erfolgreich (inklusive öffentlicher Instagram-Metadaten/oEmbed-Fallback über kontrollierte Testantworten, Linknormalisierung, Auswahl des passenden Posts statt Empfehlungen, optionaler Mengen im Backup und Erhalt unbekannter Mengen beim Skalieren/Einkauf). Live-Netzwerkprüfung des vom Nutzer gelieferten Reels DfuzfPpt9mw: Hähnchensalat, 14 Zutaten, zwei Portionen, Zubereitung und Bildquelle erkannt. Im getrennten Browserdatenstand per URL importiert, ohne erfundene Mengen gespeichert und wieder geöffnet; 14 Zutaten, davon drei ohne Menge. Dialogfokus liegt nicht auf X, Speichern im Kopf, Löschen unten. Google-Bilder-Knopf öffnet korrekte Bildersuche mit Rezepttitel; Google zeigte im Test eine CAPTCHA-Abfrage, nicht umgangen. Mini-Navigation mit sechs Direktbuttons visuell geprüft. Keine Änderungen an den eigentlichen Browser-Nutzerdaten. Interne Asset-Version 20261210-06.

## 2026-12-10: Cloud recipe file and URL imports

- 83 automated tests and syntax/ES5 checks pass, including URL origin checks, public A/AAAA DNS checks, private redirect rejection, response limits, OCR layout and line reconstruction.
- Chrome browser: JPEG/PNG selection through the native file chooser succeeds. A user-provided recipe screenshot was recognized with title, time, ingredients and four instructions; its photo was cropped into the draft. The same flow was verified on the Access-protected production app, with self-hosted OCR/WASM and no CSP errors.
- Chrome browser: synthetic text PDF with an embedded JPEG yielded the recipe text and photo in the draft.
- Production URL route: a public structured recipe page from Einfach Backen yielded ingredient data, steps and original photo in the editor. Test drafts were not saved to family state.
- OCR remains heuristic: source omissions, uncertain serving counts, text recognition and photo boundaries require review. The old iPad is a viewer; file import requires a modern browser. Safari on macOS and iPhone still need user verification.
- Source recipe screenshots and test files stay outside the repository. No new cloud credentials, OCR service or R2 bucket.

## 2026-12-10: Tile fitting, recipe focus views and nutrition

- 89 automated tests plus syntax/ES5 checks pass. Nutrition tests cover structured URL data, PDF/OCR text, source basis/units, zero values, backup validation and retention on portion scaling.
- Browser: synthetic long German ingredient names hyphenate, and icon/name/amount fit within all 12 shopping/recipe tiles checked by DOM measurements. Tile fitting retains the largest fitting size; fixture data is outside the repository.
- Browser: separate ingredients/preparation focus buttons use only the recipe dialog, hide the other section/photo and return to normal view. Collapse and ingredient selection remain separate actions.
- Browser: imported source text populated the optional editor fields with energy, carbohydrate, fat, protein and per-portion basis. No synthetic recipe was saved to family state.
- Nutrition values are source statements, not calculated estimates. They do not change with recipe portion controls. Old recipes without nutrition stay valid. Real iPad text wrapping still needs user verification.

## 2026-12-10: Optional ingredients, source basis and calendar ranges

- 98 automated tests and ES5/syntax checks pass. Optional ingredient flags survive backups/scaling; weekly/default shopping transfers omit them, explicitly selected optional tiles transfer normally. Legacy `(optional)` labels remain recognized.
- Nutrition import checks explicit serving size and visible source nutrition headings. Per portion, entire recipe, per 100 g/ml are recognized; missing/conflicting evidence is flagged rather than inferred from the number of recipe servings alone. No automatic nutrient estimation or external search from private screenshots.
- Browser: separate optional ingredient editor, always-visible nutrition fields, source-basis message, origin visibility toggle (tile height 135 -> 116 px with unchanged width), known pumpkin icon and unknown ingredient initials verified without saving test recipes to family state.
- Calendar: place field is displayed and sent/received through Google; mocked service-account write/read test covers location. No real Google test events were created.
- Browser: empty day opens new event directly with selected date/title focus; `18` normalizes to `18:00` on blur. Universal start/end dates and all-day checkbox verified. Backend/backup tests cover 18:00 first day -> 15:00 next day and inclusive two-day all-day display with exclusive storage end date.
- Five local ingredient SVGs added: pumpkin, ginger, seeds, broth, curry. Unknown names render safe text initials; no image inference API or AI binding enabled.

## SVG catalog, compact controls, image nutrition and floating timer · 2026-12-10

- 154 pinned, local OpenMoji SVGs checked for passive SVG markup, duplicate IDs and missing assets; license bundled and credited in picker and README. Existing default symbols unchanged.
- Shared-state and backup validation rejects unknown IDs, duplicate keys and oversized mappings. Authenticated D1 roundtrip/conflict tests include a symbol assignment. No database migration or secret is needed.
- Browser, isolated local demo: German search (“Baumkuchen”), preview, selection, save/reload persistence and inline shopping editor selection succeeded. No production family records changed during these checks.
- Original user-provided two-page screenshot: actual browser OCR populates energy 528 kcal, carbohydrate 44 g, fat 29 g, protein 20 g. The small g is separated from digits rather than becoming a trailing 9. Table row/column extraction tests ensure nutrient metadata does not become ingredient/step text; ordinary quantities such as 20 g butter remain recipe content.
- Scope of OCR limitation: the screenshot's first paper sheet is detected; secondary sheets in a tall screenshot and wrapped ingredient lines still need review. Separate PDF pages are processed individually. Nutrition basis cannot be proven from unlabeled values; the selector defaults to a marked proposal and asks for confirmation on save.
- Browser: new recipe basis defaults Pro Portion; Gesamt selectable; manual syllable break for Paprikapulver present and tile content fits at its scaled size.
- Browser: three-minute timer remains visible at lower left after navigation, opens timer page and disappears on pause. Native PDF/image picker opens directly from recipe plus menu, without the prior intermediate modal.
- Frontend syntax checks and full automated suite passed (106 tests); ES5 compatibility includes the new catalog module. Old iPad hardware was not directly available for this validation.

## Catalog expansion and quick entry · 2026-12-10

- Catalog expanded to 333 SVGs in one OpenMoji style, including 12 searchable bottle choices and broader household, clothing, garden and animal objects. Seven bottle-body color adaptations are documented in the bundled ADAPTATIONS.md under CC BY-SA 4.0. Existing defaults and saved assignments remain unchanged. The catalog area dropdown was removed; article aisle selection is retained.
- Browser: bottle search shows the new previews; catalog search has no area selector. All 333 SVG assets pass the passive-markup and presence checks.
- Proposed import defaults now use a custom in-app confirmation with Back and Accept controls, focus trapping and preserved form values. The native browser origin heading is absent from this confirmation. Other existing image/OCR/delete confirmations are unaffected.
- Browser: long recipe title renders fully at 14 px in a 220 px card, short title remains 23 px, no horizontal overflow. Font fitting is capped at a readable minimum and permits extra height for unusually long names.
- Browser: eggs offer 6, 10, 12 and 24 pieces; icon stays after adding and selecting 10, then changes to milk only on typing the next ingredient. Tests preserve mass/volume suggestions and avoid treating egg noodles as eggs.
- Syntax/ES5 checks and all 107 automated tests pass. Production family data was not modified by these UI tests.

## Uniform ingredient art and dairy tubs · 2026-12-10

- Reviewed all default ingredient SVGs as a rendered contact sheet. Existing default keys are retained while artwork now uses the same 72px canvas, bright palette and round black outlines as the OpenMoji catalog. Source mappings and licensing are documented in ingredients/CREDITS.md; saved user symbol assignments are preserved.
- Added catalog/default art for yoghurt, fruit yoghurt, crème fraîche, quark, plain cups, pumpkin, seeds, broth cubes, curry and flour. Catalog now contains 343 entries. New original drawings are licensed CC BY-SA 4.0 alongside existing OpenMoji assets.
- Search recognizes both accented and plain spellings of Crème fraîche. Automatic ingredient matching distinguishes yoghurt, quark and sour cream from milk/whipping cream, preserving coconut milk behavior.
- All 108 automated tests passed, including passive SVG markup, file presence, search, data validation and dairy matching. No private family data was changed.

## Specific symbols, inline selection and compact phone grid · 2026-12-10

- Added nine original SVGs in the shared style: tomato paste, paprika powder, orange/apple/mango juice, cola, oat/almond/soy milk. Matching rules precede generic tomato/apple/pepper/milk rules. Catalog count: 352. Asset licensing and source credits updated.
- Symbol picker is directly visible under the aisle field in article editing. There is no separate symbol-open button or hidden submenu. The article name prefilters the initial results and updates on article name changes.
- Pending quick quantity selection now adds the item immediately using the chosen amount/unit, clears the composer and refocuses it. Already-added item quantity edits retain their previous behavior.
- Isolated browser demo: typing Eier then tapping 12 Stück produces one 12-piece entry, empty text field and focused input. Last symbol remains with a green outline and no check mark until the first next character. Typing Milch and tapping 250 ml also adds directly.
- Responsive browser at 390px with menu hidden: four columns, 12px main side padding and no horizontal overflow. At 320px: three columns, no horizontal overflow. Open side menu reduces the available column count naturally. Desktop/iPad tile width rules are retained.
- New artwork reviewed as a rendered strip. All 109 automated tests and syntax checks passed. No production family records changed during these tests.

## Automatic matching and persistent last-item caption · 2026-12-10

- Added default matches for mandarins/clementines, diced ham/bacon, drinking/mineral water and chocolate. Added original ham-cube art; catalog is now 353 entries. Existing OpenMoji mandarin, glass-bottle and chocolate art is reused with source credits.
- If no explicit assignment or ingredient rule matches, exact normalized catalog labels and conservative plural variants are used automatically. Unknown names retain the generic icon; explicit user choices take precedence. No external lookup or inference is used.
- Last-item caption is separate from quick-quantity controls and lives directly below the retained composer icon. It remains visible after blur and quantity-panel dismissal and clears when the next ingredient is typed.
- Isolated browser: all four reported ingredients resolve correctly, Erdbeeren uses the catalog icon, an unknown Testartikel retains its name after leaving the input, and the name clears on first next character. At 390px, a longer generic name remains readable with no horizontal overflow.
- All 111 automated tests and syntax checks passed; no production family records changed in these tests.

## Tile provenance hierarchy and pointer navigation · 2026-12-10

- Shopping tiles show recipe provenance before the icon/name/quantity, in muted 10px scaled type, capped at two lines (25px at full scale). Existing recipe-reference visibility control remains functional. Quantity is 12px vs ingredient name 14px; recipe-detail quantity is 11px vs name 13px.
- Pointer/touch navigation removes the transient global focus outline and tap highlight from full/compact menu entries. Keyboard Tab navigation retains an explicit visible outline via input-modality tracking, including legacy Safari-compatible code.
- Isolated browser: recipe ingredients added to shopping show the expected DOM/visual order, two-line provenance cap and smaller quantities. Tab focus is visible; subsequent pointer navigation clears the keyboard-focus class. No production family data changed.
- All 111 automated tests, syntax checks and diff whitespace checks pass.

## 2026-12-10 · Schnell-Timer und kompaktere Ansichten

- Schnell-Timer unten links: halten, vertikal ziehen und beim Loslassen starten; derselbe Platz zeigt den laufenden Timer. Abbruch bei Fokusverlust und Touch-Abbruch.
- Browser: Ziehgeste startet Timer; neue Position mit 18 px Abstand links/unten bestätigt.
- Entfernte Hinweiszeilen, mittige Kochtimer-Überschrift, kompaktere Einkaufsabstände und transparente Mini-Navigation.
- 115 Tests bestanden; Syntaxprüfung und Git-Diff-Prüfung bestanden. Neue Gestenlogik wird auch als ES5 geprüft.

- Nachtrag: Kurzes Tippen pausiert/setzt den kleinen Timer fort; pausierter Timer bleibt sichtbar. Browserprüfung: 08:19 pausiert → 08:19 laufend → 08:19 pausiert. 116 Tests bestanden.

## 2026-12-10 · Navigation

- Mini-Menü: nur die umgebende Fläche transparent, ursprüngliche Buttonflächen und aktive Markierung wiederhergestellt. Im Browser per Screenshot und berechneten Farben bestätigt.
- Einheitliche SVG-Menüsymbole: Haus, Rezeptbuch, Teller mit Besteck, Einkaufskorb, Kalender, Wecker und Sicherung.
- Syntaxprüfung und 116 Tests bestanden.

## 2026-12-10 · Rezeptimport und Zutatensymbole

- Nummerierte Quellschritte werden bei der Anzeige von ihrer mitgelieferten Nummer befreit, damit die nummerierte Liste jeden Schritt nur einmal zählt.
- Spezifische Symbole für Sojasoße, Pflanzenöl, Erbsen, Sprossen und Kichererbsen; Reis als einzelne Körner, Brötchen als mehrere Brötchen. Katalog umfasst 356 Einträge.
- Optionaler HTTPS-Quellenlink unter der Zubereitung, bleibt beim Bearbeiten erhalten und wird bei Sicherung und serverseitig validiert.
- Privater Probeimport: drei Schritte ohne doppelte Nummern, alle elf Zutatensymbole im Produktionsbrowser geladen. Privater Folgeimport mit korrigierten Originalmengen und Bild in D1 bestätigt. Keine Nutzerexporte oder Rezeptbilder im Repository.

- Produktion: Kumpir-Originalbild geladen, Quellenlink unter Zubereitung bestätigt, Salatgurke/Kichererbsen/Gouda mit den passenden SVGs. Artikelidentitäten Gurke und Salatgurke bleiben getrennt. 118 Tests bestanden.

## 2026-12-10 · Weitere optionale Zutatengruppen

- Frei bearbeitbare Überschrift und Plus für weitere optionale Gruppen mit eigenem Zutatenfeld. Nur gefüllte Gruppen erscheinen im Rezept; Zuordnungen bleiben bei Sicherung, Synchronisation, Skalierung und Bearbeitung erhalten.
- Lokaler Browsertest: zwei Gruppen eingegeben, gespeichert, im Rezept geprüft und im Editor erneut geöffnet. Beide Titel und Zutaten erhalten.
- Eigene Schalotten- und Thymiansymbole im selben SVG-Stil; Zweig/Stiel als Mengen-Einheit erkannt. 358 Katalogeinträge.
- Gezielte private Rezeptkorrektur: Olivenöl unter benannter optionaler Überschrift, ohne andere Daten zu ersetzen.

## 2026-12-10 · Mitwachsende Zutatenfelder und kurze Timer

- Zutatenfelder wachsen nach Eingabe, Import und beim Öffnen/Einblenden mit ihrer Textlänge. Browser: 18 Zeilen, Inhaltshöhe und Feldhöhe beide 454 px, keine innere Scrollleiste. Erster optionaler Bereich mit 20 px Abstand/Padding und 1 px Trennlinie.
- Timerwahl öffnet erst nach 350 ms Halten; kurzes Tippen pausiert/setzt fort, ohne Popup. Unter einer Minute Zehnerschritte, unter zehn Sekunden Einzelschritte, bis null; null setzt auf den Symbolbutton zurück, ohne Alarm/Start.
- Touch/Maus/Tastatur sowie Grenzwerte 60→50, 10→9, 1→0 und Gegenrichtung getestet. Abbruch räumt Halte- und Randtimer auf.
- Überlagerter Menü-Fußtext entfernt, Platz für den kleinen Timer reserviert.
- Syntaxprüfung und 121 Tests bestanden; Browserprüfung von Feldwachstum, Trennung, kurzem Tippen und freiem Menübereich.

## 11. Dezember · Gemeinsame Zutatenansicht und Tageszeilen

Select all wechselt bei vollständiger Auswahl auf Deselect all und hebt die Auswahl wieder auf. Ein gemeinsamer Pfeil blendet sämtliche Zutatenlisten und die Aktionsbuttons aus; nur Zutaten und Pfeil bleiben im Zutatenbereich. Optionale Gruppen stehen untereinander. Browserprüfung: vollständige Auswahl, Abwahl und Einklappen erfolgreich. Wochenplan zeigt Tagesnamen einmal, Gerichte bei Platz nebeneinander; einzelne Gerichte und alle Tagesgerichte über X lokal erfolgreich entfernt. Bestehende 123 Tests und Syntaxprüfung erfolgreich.

## 11. Dezember · Textsuche in der Wochenplan-Rezeptauswahl

Suchfeld ergänzt, kombiniert mit den vorhandenen Kategorien. Eingabe aktualisiert nur Treffer und behält den Fokus; Filterwechsel erhält den Suchtext. Browserprüfung: „pasta“ liefert Pasta, zusätzlicher Kartoffeln-Filter liefert den verständlichen Leerzustand. Syntaxprüfung und 123 Tests bestanden.

## Freie Gerichtstitel und Einkaufseingabe

Wochenplan erlaubt reine Titel ohne erfundene Zutaten oder Zubereitung; wahlweise nur geplant oder in der Rezeptsammlung zum Ergänzen. Server und Backup akzeptieren explizite Titelentwürfe; normale Rezepte behalten Pflichtangaben. Browserprüfung: direkter Suchfokus, freier Eintrag, nachträgliche Übernahme in die Sammlung, geschlossener/öffnender Zuletzt-verwendet-Abschnitt und sticky Einkaufsfeld. Filter im Picker horizontal statt mehrzeilig; echte iPhone-Tastatur noch nicht auf Gerät geprüft. 124 Tests einschließlich Titelentwurf-Validierung, Backup und Einkaufsaggregation bestanden.

## Einkaufssuche, reine Wochenplansuche und mobile Aktionen

Einkaufsfeld scrollt nach dem Antippen nach oben, ohne die laufende Tippgeste zu verschieben. Lokal bei 390 px geprüft: Fokus shopping-name, Scrollposition 0, Reis-Vorschläge und Mengen sichtbar. Zuletzt verwendet hat eine eigene Pfeiltaste an der Überschrift. Wochenplan nur Textsuche; Häkchen und Pfeil rechts im Eingabefeld, Desktop-Titelhinweise, kurze sichtbare Erklärung auf Touchgeräten. Mobile Schnellnavigation mit 44×44-px-Tippflächen bei 390 px geprüft. 124 Tests und Syntaxprüfung bestanden. Echte iPhone-Tastatur nicht auf Gerät geprüft.

## Kalendergerichte und gemerkte Einkaufshistorie

Geplante Gerichte mit Foto und Rezeptlink in Monat, Woche, Tagesdialog sowie gesondertem Bereich der kommenden Liste. Schalter im neuen Termin wechselt zur Rezeptplanung für das ausgewählte Datum; lokal erfolgreich Rezept hinzugefügt. Zuletzt verwendet initial offen, Zustand pro Gerät gespeichert; Schließen und Neuladen im Browser geprüft. Größere Menü-Illustrationen und mobile Tippflächen, mit horizontalem Überlauf auf schmalen Geräten. Syntax und 124 Tests bestanden.

## Kalenderbilder, Rezeptvervollständigung und Verschieben

Neue freie Gerichte öffnen direkt den Rezepteditor mit Bildsuche zum Titel. Zutaten/Zubereitung können ergänzt oder ein Foto allein am Titelentwurf gespeichert werden. Lokaler Browserdurchlauf: Tomatensuppe gesucht, passendes Commons-Foto gewählt, Entwurf gespeichert und Foto im Kalender angezeigt. Unbebilderte Titel erhalten einen neutralen Platzhalter statt eines falschen Standardfotos. Termine zeigen passende Katalogmotive oder das gespeicherte Bild eines gleichnamigen Rezepts.

Maus-Drag und Touch-Halten zum Verschieben in Monat/Woche; geplante Gerichte aktualisieren dieselbe Wochenplan-Zuordnung. Lokaler Browser: Gericht 9.→12. Dezember und Termin 10.→14. Dezember verschoben, Wochenplan und Uhrzeit geprüft. Google-Termine verwenden vorhandenes PUT/PATCH mit etag-Konfliktprüfung und Schreibrechten. Keine realen Google-Termine zu Testzwecken verändert. 129 Tests inklusive Touch-Abbruch, synthetischer Klickunterdrückung, Mehrfachgerichten, DST und Mehrtagesspannen sowie ES5-/Syntaxprüfung bestanden. Touchgesten nicht auf echtem iPhone geprüft.

## 14. Dezember · Fortlaufende Einkaufsspracheingabe

Mikrofonknopf startet de-DE-Browser-Spracherkennung, verarbeitet nur endgültige Ergebnisse und startet nach automatischem Ende weiter, bis gestoppt. Zutaten über Pausen/Ergebnisgrenzen, „und“, „Komma“, Satzzeichen oder Zeilen getrennt; Mengen und deutsche Zahl-/Einheitswörter werden geparst. Keine Tonaufnahmen in Family Hub gespeichert; Hinweis auf mögliche Verarbeitung durch den Browser-Sprachdienst. Alternativer Diktiertext mit Tastaturmikrofon für nicht unterstützte Browser, insbesondere iOS 12. Aufnahme endet bei Seitenwechsel, Dialog oder Hintergrund. Fehlgeschlagene Speicherungen bleiben in der laufenden Sitzung zum erneuten Speichern bereit. Doppelte finale Ergebnisse und wiederholte Zutaten je Aufnahme werden unterdrückt; bereits offene Artikel ohne neue Menge bleiben unverändert.

Browserprüfung ohne Mikrofonaufnahme: „Milch, Eier und 500 Gramm Mehl“ getrennt übernommen; Wiederholung erhöht Mehl nicht; vorhandene Eier bleiben unverändert; „250 Gramm Butter“ korrekt gespeichert. 134 Tests einschließlich simulierten fortlaufenden Ergebnissen, Neustart, Stoppen, Berechtigungs-/Netzfehlern, Dezimalmengen, Bildschirmwechsel und ES5 bestanden. Echte akustische Erkennung und iPhone-Berechtigungen nicht auf Gerät geprüft.

## 14. Dezember · Zutatennamen ohne Trennzeichen

„Milch Eier und 500 Gramm Mehl“ sowie „Milch Eier 500 Gramm Mehl“ werden als drei Artikel verarbeitet. Erkennung nutzt bekannte Zutaten und Namen aus vorhandenen Rezepten/Artikeln; längere Bezeichnungen bleiben erhalten, unbekannte Ausdrücke werden nicht willkürlich zerlegt. Früher gespeicherte zusammengefügte Namen verhindern die Korrektur nicht. Spracheingabe starten und Mikrofon verwenden denselben direkten Start im Klickereignis, Textliste bleibt separat. Browserprüfung: Originalbeispiel ohne Komma, keine Milch-Eier-Kachel. 138 Tests und Syntaxprüfung bestanden; echter Mikrofontest auf iPhone weiterhin ausstehend.

## 14. Dezember · Breitere Zutatenbegriffe für Spracheingabe

Fehlendes „Kürbis“ führte dazu, dass die vollständige Wortfolge „Tomaten Gurke Kürbis“ erhalten blieb. Worterkennung um Gemüse, Kräuter, Backzutaten und Katalogbezeichnungen mit Pluralformen erweitert. Tests für Originalfolge, Mengen im letzten Artikel, Auberginen/Fenchel/Kohlrabi und mehrteilige Rote Bete erfolgreich. 139 Tests und Syntaxprüfung bestanden. Unbekannte oder mehrdeutige Bezeichnungen können weiterhin explizite Trennwörter benötigen; keine akustische iPad-Prüfung behauptet.

## 14. Dezember · Vorrang für getrennte bekannte Zutaten

Zusätzlicher Regressionstest „Hafermilch Joghurt, Zitrone“ und ungetrennter Variante mit bereits gespeichertem Sammelnamen. Bekannte Grundzutaten werden bei der Zerlegung gegenüber zuvor gespeicherten Sammelbezeichnungen priorisiert. Alle 140 Tests und Syntaxprüfung erfolgreich.

## Sprachtextfeld nur auf Anforderung

Separaten Textlistenknopf entfernt. Sprachbereich startet geschlossen, öffnet beim direkten Sprachstart und schließt bei manuellem Stopp oder Navigation aus der Einkaufsliste. 140 Tests und Syntaxprüfung erfolgreich.

## 14. Dezember · Einzelübernahme im normalen Einkaufsfeld

Separaten Sprachbereich, Mikrofon und Browser-Spracherkennung vollständig entfernt. Neues Wort-für-Wort-Verfahren wird ausdrücklich über „Einzelne Zutaten übernehmen“ im normalen Einkaufsformular ausgeführt. Beliebige Namen werden getrennt, Zahlen und Einheiten bleiben beim unmittelbar folgenden Artikel; ohne Mengenangabe dieselbe Stück-Vorgabe wie beim normalen Hinzufügen. Das normale Plus erhält mehrteilige Artikelnamen.

Browserprüfung: fünf Artikel aus „Eier Tomate Kürbis Cola Fanta“, Mengen aus „6 Eier 500 Gramm Mehl Milch“, normales Plus für „rote Paprika“ sowie Fehler bei „Milch 500 Gramm“ ohne Teilübernahme. Kein Mikrofon-/Sprachpanel mehr im DOM. 133 Tests nach Entfernung der ersetzten Sprachsteuerungstests und Ergänzung gezielter Listenparser-Tests erfolgreich; Syntax und ES5 geprüft.
