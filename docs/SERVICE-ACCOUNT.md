## Verbindung bestätigt

Der Nutzer hat die vorbereitete Freigabe mit Senden bestätigt. Echte private Cloud-App danach geöffnet: Google-Dienstkonto-Status verbunden, Kalender Family, bestehender Google-Termin in Dezemberansicht geladen. Kein persönlicher OAuth erforderlich. Keine realen Termine durch den Agenten angelegt, verändert oder gelöscht. Schreiben durch Unit-/Integrationstests mit Mock-API geprüft, echter Schreib-Roundtrip noch nicht durchgeführt. Anzeige auf iPad/iPhone nach Neuladen vom Nutzer noch zu bestätigen. Alle älteren „noch nicht geteilt“/„nicht deployt“-Angaben unten sind historische Stände.

## Aktualisierung nach Schlüsselübergabe

Nutzer hat JSON-Schlüssel selbst erzeugt. Passendes Dienstkonto und Projekt lokal geprüft; vier Worker-Secrets GOOGLE_AUTH_MODE, GOOGLE_SERVICE_ACCOUNT_JSON, GOOGLE_CALENDAR_ID und GOOGLE_CALENDAR_READ_ONLY erfolgreich hinterlegt. Modus service-account, Schreibzugriff explizit aktiviert. Kalenderkennung aus sichtbaren Einstellungen des bestehenden Family-Kalenders übernommen, nicht in Repository-Konfiguration gespeichert. Temporäre Schlüsseldatei und Download gelöscht. Deploy e9e48bc8-21b5-4bcc-99da-fdfe343f5dfa erfolgreich. Kalenderfreigabe-Dialog weiterhin vorbereitet; Senden NICHT durch Agent ausgeführt, Nutzer muss noch bestätigen. Echte Verbindung bleibt bis dahin ungeprüft. Ältere Stand-Angaben unten beachten.

# Kalender über ein dediziertes Dienstkonto

Dieser Modus ersetzt die persönliche OAuth-Verbindung. Keine neuen Kalender oder Datenmigration erforderlich. Google Calendar API im bestehenden Projekt aktiviert. Dienstkonto ohne IAM-Projektrollen, ohne Domain-wide Delegation und ohne User-Impersonation verwenden. Nur den gewünschten Kalender über die Google-Kalenderoberfläche an das Dienstkonto teilen. Die Berechtigung „Änderungen vornehmen und alle Details des Termins ansehen“ genügt für Termine; keine Freigabeverwaltung erlauben. Öffentlich freigeben bleibt aus.

## Server-Secrets

- GOOGLE_AUTH_MODE: service-account
- GOOGLE_SERVICE_ACCOUNT_JSON: vollständiges JSON des dedizierten Dienstkontos (privater RSA-Schlüssel).
- GOOGLE_CALENDAR_ID: genau die freigegebene Kalenderkennung.
- GOOGLE_CALENDAR_READ_ONLY: standardmäßig nur lesen; explizit false für Änderungen.

Alle tatsächlichen Werte ausschließlich als Worker-Secrets hinterlegen, nie im Repository. .secrets und übliche Credentials-Dateinamen werden ignoriert. Download nach bestätigter Übertragung entfernen. Bei Schlüsselverlust oder Verdacht auf Missbrauch den Schlüssel bei Google sperren/rotieren. Die App besitzt in diesem Modus keinen persönlichen OAuth-Start oder Callback, auch wenn alte Client-Secrets noch existieren. Keine Tokens oder Schlüssel in Statusantworten oder Backups. Das technische Konto und die gewählte Kalender-Metadaten dürfen angemeldeten App-Nutzern angezeigt werden.

Die Calendar-ID ist fest serverseitig gebunden. Keine CalendarList-Abfragen erforderlich: get liest die Metadaten direkt anhand der geteilten ID, Events nutzen nur diese ID. Andere Kalender benötigen eine zusätzliche ausdrückliche Google-Freigabe an das Dienstkonto. Default read-only wird sowohl im Token-Scope als auch bei Schreibendpunkten durchgesetzt. Google erzwingt zusätzlich die tatsächlich erteilte Kalenderfreigabe. Bearbeitung bestehender Termine verwendet ETags gegen Konflikte.

## Stand und Fortsetzung

10. Dezember 2026: Dienstkonto „Family Hub Calendar“ im bereits existierenden Family-Hub-Projekt angelegt. Code und drei zusätzliche Sicherheitstests fertig; 70 Tests bestanden, ES5-Prüfung bestanden. Noch nicht deployt. Keine Schlüssel erzeugt oder Kalenderberechtigungen erteilt.

Browser: serviceSetup Tab 612721391, Google-Konsole im Dialog „Create private key“, JSON ausgewählt, Create NOCH NICHT gedrückt. calendarShare Tab 612721398, Freigabedialog für bestehenden Kalender Family, einziges neues Ziel ist das Dienstkonto, Berechtigung „Änderungen vornehmen und alle Details des Termins ansehen“, Senden NOCH NICHT gedrückt. Beide Tabs als Handoff markiert. Nächster Schritt ist gebündelte Nutzerbestätigung für Schlüssel erstellen/sicher bei Cloudflare speichern und die vorbereitete Freigabe erteilen.

Nach Bestätigung Schlüssel einmal erstellen (Download), anhand Client-Mail und Projekt prüfen, Secrets mit mode und genau der Kalender-ID übertragen, lokale Kopien danach entfernen. Konto/ID aus der sichtbaren Kalenderoberfläche übernehmen, nicht in diesem Dokument oder Quellcode festschreiben. Aktuellen Code deployen. Echte Verbindung/status/events verifizieren, bei Bedarf minimalen eindeutig benannten Testtermin nur im Familienkalender prüfen. Google-Freigabe im UI muss angewendet sein. Verweigerten Zugriff auf einen nicht geteilten Kalender nur lesend prüfen, keine Fremddaten abrufen. Danach Anzeige auf iPad vom Nutzer bestätigen lassen.

Das zuvor angelegte persönliche OAuth-Clientpaar ist noch bei Google und als Worker-Secrets vorhanden, aber wurde vom Nutzer nicht für Kalenderzugriff autorisiert. Nach erfolgreicher Umstellung nicht mehr benötigt; Aufräumen gesondert beachten.

## Aktualisierung von Google-Terminen

Google-Termine werden bei sichtbarer App ungefähr alle 60 Sekunden abgefragt, nicht über Push. Seit Frontend 20261210-11 zusätzlich sofort bei visibilitychange auf sichtbar, Fensterfokus und pageshow (inklusive Wiederherstellung aus dem Browsercache). Doppelte Resume-Ereignisse innerhalb von zwei Sekunden und überlappende automatische Abfragen werden unterdrückt. Während Bearbeitungsdialogen oder Speichern wird automatisches Neuzeichnen vermieden. Hintergrund-Apps werden nicht abgefragt. Rezept-/Shopping-Synchronisation bleibt separat bei fünf Sekunden. Syntaxprüfung/71 Tests bestanden; tatsächlicher App-Wechsel auf dem iPhone noch vom Nutzer zu prüfen. Google kann Änderungen zusätzlich verzögert bereitstellen.
