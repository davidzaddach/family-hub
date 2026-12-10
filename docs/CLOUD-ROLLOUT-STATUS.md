## Aktueller Stand: Dienstkonto verbunden

Cloudflare-Anmeldung und beidseitige Synchronisation auf Nutzergeräten bestätigt. Google-Kalender nun über dediziertes Dienstkonto statt persönlichem OAuth. Nur bestehender Family-Kalender an diese Identität freigegeben, keine Projektrollen oder Impersonation. Geheimschlüssel ausschließlich Worker-Secret, lokale Übergabe-/Downloadkopien entfernt. Deployment e9e48bc8-21b5-4bcc-99da-fdfe343f5dfa, 70 Tests bestanden. Echte Kalenderanzeige im geschützten Cloud-Zugang geprüft: Verbindung zu Family und vorhandener Termin sichtbar. Keine privaten Termininhalte dokumentiert. Echte Schreibvorgänge noch nicht getestet. iPad-Anzeige nach Neuladen noch vom Nutzer zu prüfen. Details: SERVICE-ACCOUNT.md. Die nachfolgenden Abschnitte sind ältere Zwischenstände, persönliche OAuth-Konfiguration wird im aktiven Dienstkonto-Modus nicht verwendet.

## Google-Einrichtung: neuer Stand

Google-Projekt Family Hub (pure-loop-517307-t9), OAuth-Webclient Family Hub Cloudflare angelegt, exakter /api/google/callback eingetragen. GOOGLE_CLIENT_ID und GOOGLE_CLIENT_SECRET als Cloudflare-Secrets übertragen, keine Geheimwerte im Repository. Testnutzer eigenes Konto eingetragen. Calendar API noch nicht aktiviert: Aktivierung verlangt Zustimmung zu Google API-/Workspace-Bedingungen. Browser steht auf der API-Produktseite und wartet auf Nutzerbestätigung. Anschließend OAuth-Freigabe in der App und bestehenden Familienkalender auswählen. Publishing status Testing: Kalender-Refresh-Token läuft im Testmodus nach sieben Tagen ab; dauerhafter Betrieb erfordert weitere Prüfung/Produktionskonfiguration. Synchronisation iPhone/iPad in beide Richtungen vom Nutzer bestätigt, Safari-Anmeldung ebenfalls erfolgreich nach Korrektur eines Tippfehlers der E-Mail-Adresse.

## Aktualisierung: Access aktiviert

Der Nutzer hat All traffic mit der Regel Family Hub – privat aktiviert. Unauthentifizierter curl-Aufruf von /api/state liefert 302 zur Team-Anmeldung. ACCESS_ISSUER und ACCESS_AUD aus der per HTTPS von Cloudflare gelieferten Access-Umleitung als Worker-Secrets gesetzt (keine Zugangstokens). Temporäre Übergabedatei gelöscht. Aktueller Deploy 8056a997-be86-47cb-a3ac-8dbf82b17b4c; Syntaxprüfung und 67 Tests bestanden. Noch ausstehend: echte Anmeldung auf Nutzergeräten, autorisierter Daten-Roundtrip und Synchronisation zwischen Geräten. Google-OAuth-Client weiterhin nicht eingerichtet. Keine Familiendaten durch diese Einrichtung importiert. Die folgenden älteren Abschnitte beschreiben den vorherigen Stand.

# Cloud-Rollout: Stand 10. Dezember 2026

## Bereits ausgeführt

Eigener Worker `family-hub`, eigene D1-Datenbank `family-hub` (EU). Crate wurde nicht verändert. Beide Migrationen wurden remote angewendet. Adresse: https://family-hub.crate-0b58701e.workers.dev . Diese Adresse verwendet die vorhandene workers.dev-Konto-Subdomain, aber einen separaten Worker und eine separate Datenbank.

Die Bereitstellung verweigert ohne vollständige Access-Einrichtung sämtliche App- und API-Zugriffe. Unangemeldeter API-Aufruf wurde mit HTTP 503 geprüft. Noch keine Familiendaten hochgeladen. Die bestehenden lokalen Daten liegen weiter in den bisherigen Browsern. Synchronisierung ist daher noch nicht produktiv freigeschaltet.

Cloudflare-Secrets ALLOWED_EMAILS und INTEGRATION_KEY angelegt. Der Schlüssel ist zufällig und ausschließlich im Cloudflare-Secret gespeichert; temporäre Übergabedatei gelöscht. INTEGRATION_KEY NICHT erneut erzeugen, sobald Google-Verbindungen gespeichert wurden, da sonst vorhandene verschlüsselte Verbindungen unlesbar werden. Die echte wrangler.toml ist Git-ignoriert; Zugangsdaten stehen nicht darin. .dev.vars*, .env*, .secrets und übliche OAuth-Downloadnamen sind ignoriert. Keine Schlüsselwerte dokumentieren.

## Nächster erforderlicher Schritt

Cloudflare-Dashboard-Anmeldung durch den Nutzer ist erforderlich. CLI ist angemeldet, hat aber keine Access-Verwaltungsrechte. Dashboard öffnete die Anmeldeseite; Versuch Google-SSO führte zur Google-Anmeldung. Der Browser-Tab wurde danach nicht mehr in der Sitzung gefunden. Für die Fortsetzung einen neuen Tab öffnen, nicht Kennwörter aus Dateien suchen oder vom Nutzer im Chat anfordern.

Nach Anmeldung: Worker Settings → Domains & Routes → workers.dev → Cloudflare Access einschalten; nur die vom Nutzer autorisierte eigene Adresse freigeben, keine Everyone-/Bypass-Regel. Access-Anwendung für die gesamte Worker-Hostname einschließlich API und Bilder. One-time PIN als Anmeldemethode reicht. Team-Domain und Application AUD ermitteln und als Secrets ACCESS_ISSUER / ACCESS_AUD setzen. Worker prüft JWT-Signatur, Audience, Issuer und die serverseitige erlaubte Benutzerliste. Danach ohne Anmeldung auf App/State/Photo testen (Zugriff verweigert), mit Anmeldung testen (Zugriff möglich). Keine Daten vor erfolgreichem Schutz hochladen.

Für Google-Kalender zusätzlich ein eigener Google OAuth Web Client nötig. GOOGLE_CLIENT_ID und GOOGLE_CLIENT_SECRET fehlen noch; sie gehören in Cloudflare-Secrets, nicht in Repository oder Chat. Google Calendar API aktivieren, OAuth-Consent konfigurieren, Redirect URI exakt `https://family-hub.crate-0b58701e.workers.dev/api/google/callback`. Google-Verbindung erfolgt optional über die App, Kalender wird dort ausgewählt (keine feste Kalender-ID im Code). Einrichtung/Anmeldung auf modernem iPhone/Mac; altes iPad muss nicht bei Google autorisieren. Google-Berechtigung calendar.events gilt kontoweit; Backend verwendet nach Auswahl ausschließlich den einen gespeicherten Kalender. Refresh Token und Kalenderauswahl werden AES-GCM-verschlüsselt in hub_integrations gespeichert; keine Tokens im Browser, State-API oder Backup. Konto-/Kalenderberechtigung erst nach Nutzerfreigabe erteilen.

## Funktionsumfang und noch nötige Prüfung

Gemeinsamer Zustand mit Version/CAS-Konfliktschutz; sichtbare Geräte prüfen alle fünf Sekunden. Fotos in D1, maximal 1 MB pro Foto, kein R2. API erwartet JPEG/PNG und schützt Ursprung/Authentifizierung. Backup-Restore kann inklusive Fotos in den gemeinsamen Datenstand übernommen werden (mit ausdrücklicher Ersetzungsbestätigung). Beim Umzug zuerst auf dem bisherigen Gerät sichern, dann im privaten Cloud-Zugang wiederherstellen, dann denselben Cloud-Link auf dem anderen Gerät öffnen. Datenstände werden nicht automatisch aus getrennten bisherigen Browsern zusammengeführt.

Optionale Kalenderoberfläche: Google anmelden, verfügbaren Kalender auswählen, Events laden/anlegen/ändern/löschen, ganztägige Datumsbereiche, If-Match/ETag gegen Überschreiben. Berliner Zeitzone standardmäßig (CALENDAR_TIME_ZONE kann serverseitig geändert werden). Alte Geräte lesen gemeinsame Kalenderdaten über Backend.

Instagram funktioniert lokal und hat eine Cloud-Route. Externe Bilder/Commons-Galerie haben eine authentifizierte Cloud-Route mit eng begrenzten, vertrauenswürdigen Anbieter-Hosts. Beliebige fremde Bildhosts werden in Cloud aus Sicherheitsgründen nicht als allgemeiner Proxy geladen; Bild kopieren/einfügen bzw. eigenes Foto nutzen. Kopierte PNG/JPEG-Bilder können im Editor eingefügt werden. Google Bilder öffnet separat; direkte Auswahl/Rückgabe von Google ist nicht möglich.

PDF-Import und generischer Webseitenimport bleiben derzeit nur im lokalen Node-Prototyp verfügbar. Cloud-UI erklärt diese Einschränkung. Sie sind nicht als vollständig cloudfähig ausgegeben. Vor einer abschließenden Meldung diese Grenze und die noch fehlende produktive Anmeldung klar benennen.

67 Tests inklusive Google-OAuth-State-Verschlüsselung, Auswahleinschränkung auf einen Kalender, Herkunfts-/Berechtigungsprüfung, ganztägigen Terminen, D1-Fototransfer, Cloud-Bildhost-/Redirect-Grenzen, bestehenden Rezept-/Shopping-Funktionen. UI: Link ohne https zeigt laufenden Import und lädt Nutzer-Reel; Bild-Paste per Clipboard liefert lokales JPEG; Mini-Navigation horizontal oben, alle sieben Buttons Y=8. Noch ausstehend: echte private Cloud-Anmeldung, Live-Synchronisation zwischen zwei Geräten, echte Google-OAuth-Verbindung und Kalender-Roundtrip mit Nutzerkonto, alte iPad-Anmeldung. Nicht als abgeschlossen melden, solange diese Schritte fehlen.
