# Family Hub · gesammelte Verbesserungsvorschläge

Aktueller nächster Schwerpunkt: Rezeptübernahme aus einer bestehenden iPhone-Rezepte-App. App und Exportformat noch zu klären. Cloud-URL-/PDF-Import und Wiederherstellungsprobe bleiben offen. Kalenderintegration, Synchronisation und mehrtägige Darstellung sind umgesetzt.

Historische Rückmeldungen und Zwischenstände folgen; aktuelle Grenzen siehe README.md.

Status nach Freigabe: Bedienverbesserungen, Zutatenkacheln und Rezeptbilder im lokalen Prototyp umgesetzt. Rezeptimporte bleiben ausdrücklich für später. Historische Ist-Zustände unten beschreiben die Ausgangslage des Feedbacks. Weitere Rückmeldungen hier ergänzen.

## Kalender

- [x] Gut auffindbarer Knopf zum Hinzufügen eines Termins.
- [x] Zwischen Listen-, Wochen- und Monatsansicht wechseln.

Umgesetzt: „Termin hinzufügen“ und Bearbeiten sind auf allen Geräten direkt erreichbar. Die frühere Ausblendung im Küchenmodus entfällt.

## Einkaufsliste

- [x] **Ausdrücklicher MVP-Wunsch:** Bei einer übernommenen Zutat klein das zugehörige Rezept anzeigen.
- [x] Bei zusammengeführten Zutaten die Herkunft aus mehreren Rezepten nachvollziehbar halten.
- [x] Eingabe zum Hinzufügen eines Artikels oberhalb der Liste platzieren.
- [x] Erledigte Artikel automatisch unter offene Artikel verschieben.
- [x] Im Rezept einzelne Zutaten auswählen und ausschließlich diese zur Einkaufsliste hinzufügen können.

Manuelle Artikel sollen weiterhin möglich bleiben. Für sie ist keine Rezeptzuordnung erforderlich. Die bisherige Summierung gleicher Zutaten mit gleicher Einheit soll erhalten bleiben.

Die Formulierung „In der Einkaufsliste vielleicht nicht“ war im Zusammenhang mit den Kalenderansichten nicht eindeutig. Daraus wird vorerst keine weitere Anforderung abgeleitet; eine Kalenderansicht der Einkaufsliste ist nicht vorgesehen.

## Wochenplan

- [x] Eine klar erkennbare Möglichkeit anbieten, Gerichte auszuwählen und Tagen zuzuordnen.

Umgesetzt: Tagesauswahl mit Rezeptbild und deutlich erkennbarem „Gericht auswählen“. Auf allen Geräten bedienbar. „Bestellmöglichkeit“ wird im Kontext als Auswahl-/Planungsmöglichkeit verstanden; eine Essensbestellung ist nicht beauftragt.

## Rezepte

- [x] Kategorien/Tags als Filter anbieten. Genannte Beispiele: Mittagessen, Abendessen, Frühstück, Suppe, Kartoffeln.
- [x] Ein Rezept durch Antippen der Karte öffnen; ein separater „Ansehen“-Knopf soll nicht nötig sein.
- [x] Bearbeiten gut auffindbar machen.
- [x] Einzelne Zutaten zur Übernahme in die Einkaufsliste auswählen können (siehe Einkaufsliste).

Umgesetzt: Mehrere Kategorien pro Rezept (mit Komma eingeben), Filterchips und Textsuche. „Rezept bearbeiten“ erscheint direkt im geöffneten Rezept auf allen Geräten. Kategorien können Mahlzeiten, Gerichtstypen oder Zutaten beschreiben; der Filter „Kartoffeln“ findet auch passende Rezeptzutaten.

## Allgemeine Bedienung und Navigation

- [x] Die wiederkehrende Box „Beispieldaten · Änderungen bleiben in diesem Browser · Noch keine Synchronisierung zwischen Geräten“ auf allen Seiten entfernen.
- [x] Zweck und Platzierung des Knopfs „Verwalten“ überarbeiten; der derzeitige Moduswechsel ist nicht verständlich.
- [x] Kochtimer als eigenen Eintrag im Hauptmenü anbieten. Der Dashboard-Timer bleibt zusätzlich erhalten.
- [x] Menü ausblenden und über einen klar erkennbaren Schalter wieder öffnen können.

Beim Entfernen der Box kann die bestehende kompakte Statusanzeige den Demo-/Verbindungsstatus weiterhin vermitteln. Eine tatsächliche Synchronisierung darf dadurch nicht vorgetäuscht werden.

## Langfristig ausdrücklich benötigt

- [ ] Rezeptimport aus PDFs.
- [ ] Rezeptimport über Internet-URLs.
- [ ] Rezeptimport aus Instagram-Inhalten.

Diese drei Importwege sind langfristige Anforderungen und werden nicht automatisch Teil des ersten MVP. Unterstützte PDF-Arten, URL-Quellen sowie Instagram-Posts/Reels/Bild-/Textinhalte und der jeweilige Übergabeweg sind vor Umsetzung zu konkretisieren.

## Langfristig: visuelle Einkaufsliste und Rezeptbilder

### Einkaufsliste mit Zutatenkacheln

- [x] Bilder/Icons für Zutaten anzeigen; als funktionale Referenz wurde die Einkaufslisten-App Bring! genannt.
- [x] Mehrere Zutaten als Kacheln nebeneinander darstellen, abhängig von Gerätebreite und ausreichend großen Touch-Flächen.
- [x] Antippen des Zutatenbilds bzw. der Kachel markiert den Artikel als erledigt und verschiebt ihn in den unteren Erledigt-Bereich.
- [x] Separate Häkchen-/Markierungsschalter und das dauerhaft sichtbare X entfallen in dieser Ansicht.
- [x] Menge, Zutatenname und die zuvor gewünschte Rezeptzuordnung bleiben lesbar.

Umgesetzt: Erledigte Kachel erneut antippen zum Wiederöffnen; 550 ms gedrückt halten für Mengenänderung, Bereichswechsel und Löschen; alternativ Rechtsklick oder F2. Der Knopf „Liste bearbeiten“ wurde nach weiterer Rückmeldung entfernt. Unbekannte Zutaten erhalten eine neutrale Illustration. Herkunft/Lizenz und Zuordnung der Zutatenbilder sowie ein Ersatzsymbol für Zutaten ohne Bild sind vor Umsetzung zu klären. Die Bring!-Referenz beschreibt die gewünschte Bedienidee; es wurden keine Bring!-Grafiken übernommen.

### Rezeptbilder

Umgesetzt: lokaler Fotokatalog, automatische Zuordnung daraus und manuelles Ersetzen durch ein Katalogbild oder ein eigenes lokales Foto. Allgemeine Internet-Bildsuche und Bilder aus Rezeptimporten bleiben offen.

- [x] Rezepte erhalten ein Bild, sichtbar in der Sammlung und der Rezeptansicht.
- [ ] Beim Rezeptimport das verfügbare Bild aus dem importierten Rezept übernehmen.
- [ ] Alternativ ein passendes Bild aus dem Internet automatisch zuordnen können.
- [x] Automatisch vorgeschlagene Bilder manuell ändern bzw. durch eigene Fotos ersetzen können. Dasselbe Bedienprinzip soll später für importierte Bilder gelten.

Bildauswahl, Nutzungsrechte, Datenschutz bei externen Bildquellen, lokale Speicherung/Übertragung und Größenoptimierung sind bei der späteren Umsetzung zu berücksichtigen. Keine zusätzliche R2-Nutzung oder kostenpflichtige Bildquelle ist damit beauftragt. Die lokalen Bildfunktionen sind nach ausdrücklicher Freigabe Bestandteil dieses Prototyps. Übertragung eigener Bilder, Rezeptimporte und allgemeine Internet-Bildsuche bleiben spätere Schritte.

## Vorschlag für die nächste Priorisierung

Historischer Priorisierungsvorschlag vor der Freigabe; Punkte 1–4 und die lokalen Bildfunktionen sind inzwischen umgesetzt:

1. Auffindbarkeit der bestehenden Bearbeitungs-/Planungsfunktionen und verständliche Navigation.
2. Einkaufsliste: Rezeptherkunft, Eingabe oben, Erledigtes unten und selektive Zutatenübernahme.
3. Antippbare Rezeptkarten und Entfernung der wiederkehrenden Demo-Box.
4. Timer-Menüeintrag, einklappbares Menü, Rezeptfilter und zusätzliche Kalenderansichten nach Aufwand und weiterer Rückmeldung.
5. Importfunktionen, Zutatenkacheln und Rezeptbilder als spätere Ausbauschritte.

## Weiterhin geltender Prototyp-Kontext

- Crate bleibt eigenständig und unverändert.
- iOS-12.5.8-Kompatibilität und große Touch-Flächen weiter beachten.
- Aktuelle WLAN-Demo hat lokale, voneinander unabhängige Browser-Datenstände.
- iPhone als maßgeblicher Datenspeicher mit bewusster Übertragung ist diskutiert, noch nicht umgesetzt.
- Keine Veröffentlichung privater Familiendaten und keine stillschweigende Cloud-Anbindung durch diese Sammlung.

## Zweite Rückmeldung: kompakte Einkaufsbedienung

Nach ausdrücklichem Auftrag umgesetzt:

- [x] Artikelname eintippen zeigt ein passendes Symbol oder Ersatzsymbol direkt neben der Eingabe.
- [x] Menge und Einheit erscheinen erst nach Antippen des Symbols, in einem separaten Dialog.
- [x] Kleinere Kacheln; drei pro Reihe auf schmalen Telefonen, mehr bei ausreichender Breite. Wesentliche Beschriftungen bleiben lesbar.
- [x] Automatische Gruppierung in Obst und Gemüse, Brot und Gebäck, Fleisch und Fisch, Milch und Käse, Getreideprodukte, Fertig- und Tiefkühlprodukte, Zutaten und Gewürze, Snacks und Süßwaren, Getränke, Haushalt, Pflege und Gesundheit, Tierbedarf, Baumarkt und Garten sowie Eigene Artikel.
- [x] Bereich im Editor manuell ändern; leere Gruppen ausblenden.
- [x] Doppelte manuelle Einträge abfangen, ebenso Umbenennen auf einen bestehenden Artikel. Häufige Schreib-/Pluralvarianten werden erkannt.
- [x] Rezeptmengen in einer Kachel zusammenführen. Unterschiedliche Mengenarten nicht fälschlich addieren; kompatible Einheiten umrechnen.
- [x] Langes Antippen öffnet Artikel-/Mengenbearbeitung und Löschen. Scrollen bricht die Haltegeste ab, Loslassen nach der Bearbeitung hakt nicht versehentlich ab.
- [x] Den überholten Knopf „Liste bearbeiten“ entfernen. Rechtsklick und F2 als zusätzliche Desktop-Bedienung.

Kein Cloud-Deployment, keine Gerätesynchronisierung und keine Änderung an Crate im Rahmen dieses Updates.

## Weitere Ansichtsüberarbeitung

Umgesetzt: Datum-/Uhrzeit-/Demo-Kopfzeile entfernt; randständiger Menüschalter und temporäres Menü nach Einklappen; feste Einkaufskachelbreiten und umschaltbare Gruppierung; „Zuletzt verwendet“ ohne Sammellöschknopf. Rezeptfilter auf zwei horizontal verschiebbare Zeilen begrenzt, mehrfach kombinierbar (UND); Listen-/Kachelansicht und Kategorie-Vorschläge im Editor. Rezeptdialog mit kleinteiligen Zutatenkacheln, optionaler Mehrfachmarkierung, feststehendem Schließen/Bearbeiten und nebeneinander angeordneter Zubereitung ab Tabletbreite. Wochenplan öffnet eine Rezeptgalerie. Timer bietet Digital-, Kreis- und Balkendarstellung.

Bildbearbeitung liegt im Foto. Internetsuche öffnet ausdrücklich eine externe Suchseite; ein gefundenes Bild muss auf dem Gerät gespeichert und danach als eigenes Foto ausgewählt werden. Kein automatischer Download fremder Bilder. Der unveränderte WLAN-Link bleibt gültig; interne Asset-Versionierung dient nur der Cache-Aktualisierung.

## Verfeinerung von Tageskarten, Menü und Timer

Umgesetzt: Der gesamte Tag im Wochenplan ist eine einzige antippbare Fläche; Gerichtstitel ohne separaten Knopfrahmen. Menü über separaten Schalter anheften/lösen, mit dauerhaftem Seitenplatz bei angehefteter und temporärer Überlagerung bei kurz geöffneter Ansicht. Randknopf und Seitenabstände überlagern die Überschrift nicht. Abstand unter der Einkaufseingabe vergrößert.

Timer ausschließlich als Kreis: kurz tippen startet/pausiert, 550 ms halten öffnet die Minuteneingabe. Tastaturalternative F2/Rechtsklick bleibt über die Haltebedienung verfügbar. Digital-/Kreis-/Balkenschalter entfernt.

## Weitere Bedienverfeinerung

Umgesetzt: Rezeptansicht und Hinzufügen mit SVG-Listen-/Kachel-/Plus-Symbolen und zugänglichen Beschriftungen; „Rezept ansehen“ als separate Aktion im Wochenplan; keine Speichermeldung beim Erledigen/Wiederöffnen eines Einkaufsartikels (Fehler werden weiter gemeldet). Kreis-Langdruck öffnet native Auswahlfelder für Stunden, Minuten und Sekunden, keine markierbaren Ziffern am Kreis. Schnellwahl 3/5/10/20/30 Minuten stellt die Dauer ein; Tippen auf den Kreis startet. Menüanheften als kleines Symbol, getrennt vom Randknopf; temporäres Menü leicht transparent mit vollständig deckender Schrift.

Atlassian-Recherche: ein-/ausklappbare Sidebar und temporäre Vorschau sind etablierte Muster (https://support.atlassian.com/navigation/docs/what-is-the-new-navigation-in-jira/ und https://confluence.atlassian.com/jirasoftware/navigate-projects-with-the-sidebar-1528532974.html). Die Transparenz ist eine eigene Gestaltungsentscheidung, keine behauptete Atlassian-Vorgabe.

## Reset, Wochenzutaten-Auswahl und häufige Filter

Umgesetzt: Reset stoppt den Timer und stellt die zuletzt eingestellte Dauer wieder her (Schnellwahl oder Stunden-/Minuten-/Sekundenauswahl), auch nach Ablauf. „Reset“ direkt unter der Schnellwahl. Wochenplan komprimiert; „Auf Einkaufsliste“ öffnet eine nach Tagen getrennte Gerichtsauswahl, anfangs vollständig markiert. Nur ausgewählte Tage liefern Zutaten und Rezeptquellen. Filter werden lokal nach Auswahlhäufigkeit sortiert, danach nach Vorkommen in Rezepten; „Alle“ bleibt vorn. Keine externe Nutzungsstatistik.

## Direkte Zeiträder und getrennte Wochenplanaktionen

Umgesetzt: Belegte Tageskarte öffnet das Rezept; separater Stift öffnet die Gerichtsauswahl. Leere Tageskarten öffnen weiterhin die Auswahl. „Zur aktuellen Woche“ als eindeutiger Sprungknopf.

Timer mit vertikal wischbaren, einrastenden Stunden-/Minuten-/Sekundenrädern direkt unter dem Kreis: 0–23 / 0–59 / 0–59. Antippen einer Zahl oder Pfeiltasten sind zusätzliche Bedienwege. Neue Dauer pausiert den Timer; Start/Pause am Kreis. Alle Nullwerte dürfen eingestellt werden, Start bei 00:00 wird mit Hinweis abgefangen. Reset entfernt. Menü-, Anheften- und Designsymbol in gemeinsamer kompakter Leiste; Footer mit Design/Info entfernt.

## Abstände, Portionsanpassung und Kalender-Endzeit

Umgesetzt: Wochenplan etwas großzügiger; Timerrahmen ohne Menü mit identischen seitlichen Abständen; Menü enthält wieder Anheften und Designwechsel, außerhalb bleibt allein der kleine Menüknopf mit Abstand zur Überschrift. Plus/Minus in der Rezeptansicht skaliert Zutaten für 1–50 Portionen, ohne das gespeicherte Grundrezept zu verändern. Auch die Übernahme auf die Einkaufsliste verwendet diese Mengen.

Timer-Zeiträder zeigen nur noch den ausgewählten Wert, bleiben vertikal wischbar und einrastend. Schnellwahlen 3/5/10/20/30 starten den Timer sofort. Neue Kalendertermine bekommen eine optionale Endzeit am selben Tag; der Fokus springt direkt zum Titel.

## Feststehendes Menü

Menü fixiert, Inhaltsbereich rechts als eigener Scrollbereich mit iOS-Momentum-Scrolling. Die Seite selbst scrollt nicht mit. Inhaltsposition bleibt bei Aktualisierungen derselben Ansicht erhalten; Seitenwechsel beginnt oben.

## Bildschirmfüllendes Timerende

Wochensprung „Zur aktuellen Woche“ entfernt. Timerablauf zeigt auf jeder Seite eine bildschirmfüllende Meldung mit großem 00:00 und „Fertig“. Meldung bleibt bis zur Bestätigung sichtbar; der Bestätigungszustand wird lokal gespeichert. Tastaturfokus bleibt währenddessen in der Meldung. Browser-Vollbildmodus oder zuverlässiges Aufwecken des iPads wird dadurch nicht zugesichert.

### AI ingredient symbols: zero paid inference requirement

User prefers AI-generated ingredient art, with the generic ingredient symbol while missing. Not enabled in the current app: no Workers AI binding, endpoint, inference calls or model download. Keep existing SVGs and the generic fallback functional independently of any AI service.

Before implementing hosted generation, verify the actual Cloudflare Workers plan. Workers Free has a hard daily Workers AI free allowance; exceeding it fails requests rather than enabling paid usage. A Workers Paid account can incur overage, and budget notifications alone are not a spending cap. Never upgrade the plan or enable paid inference automatically. If free-only operation cannot be verified, keep generation disabled or offer local generation on the Mac. Cache approved results once per normalized ingredient, keep access private, avoid R2, transmit only the ingredient name, and fall back to the generic ingredient symbol on limit/errors. This inference constraint does not guarantee that all unrelated account services or storage are free.
