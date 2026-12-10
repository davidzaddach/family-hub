# Auftrag: Rezeptimport und vollständige Sicherung

Stand: 9. Dezember 2026. Vom Nutzer beauftragt; wegen knappem Nutzungslimit jetzt vorbereitet, Fortsetzung in zwei Stunden geplant. Inzwischen umgesetzt; aktueller Funktionsumfang und Grenzen siehe README sowie COMPATIBILITY/VALIDATION. Die geplante spätere Automation ist pausiert, da der Nutzer sofortige Umsetzung beauftragt hat.

## Bestehende Daten schützen

Die lokale Datenbank ist localStorage unter fh.demo.v1. Fotos liegen separat in IndexedDB family-hub-photos/photos; HubPhotos bietet save, remove, clear, hydrate, prepare, aber noch keinen Export. Lokale Daten sind pro Origin getrennt. Bestehende Daten niemals durch Seed oder ein Schema-Update ersetzen. Keine Änderungen an Crate, keine Cloud-Veröffentlichung, keine Secrets.

## Vollständige Sicherung und Wiederherstellung

Eigenen Menüpunkt Daten & Sicherung ergänzen. Versioniertes JSON-Archiv mit eindeutiger Formatkennung, Schema-Version, Erstellungsdatum und vollständig validiertem state (recipes, meals, shopping, events). Alle referenzierten eigenen Bilder als begrenzte JPEG/PNG-Daten in die Datei aufnehmen. Keine Zugangsdaten oder OAuth-Tokens exportieren. Optional harmlose UI-Einstellungen separat, nicht mit Datenbank verwechseln. Datei enthält private unverschlüsselte Familiendaten; im Exportdialog knapp erklären.

Vor Export alle referenzierten Fotos lesen; bei fehlenden Bildern keinen stillschweigend unvollständigen Erfolg melden. Download mit Safari-12-kompatiblem Blob/ObjectURL und Fallback anbieten. Vor Restore Format, Version, Größenlimits, IDs, Referenzen, Felder und Fotos vollständig validieren. Vor Ersetzung Übersicht mit Anzahl Datensätze, ausdrückliche Bestätigung und Sicherungsmöglichkeit des bestehenden Stands. Restore zunächst nur lokal; im künftigen Cloud-Modus klar deaktivieren statt unkontrolliert andere Geräte überschreiben. Fotos unter frischen IDs zuerst speichern, erst bei Erfolg State schreiben; bei Fehler alte Daten erhalten und neue Fotos aufräumen. Vorhandene Fotos nicht vor erfolgreichem Commit löschen. Tests für Roundtrip einschließlich Fotos, ungültige Archive/Referenzen und Speicherfehler. Keine unvalidierten Objekte direkt rendern.

## Rezeptimport

Importbutton in Rezeptübersicht. Vorschau im vorhandenen Rezepteditor, explizites Speichern, Zutaten und Mengen vorher korrigierbar. Niemals direkt externe Inhalte als HTML rendern oder Skripte ausführen. Neue IDs, Duplikatwarnung, bestehende Rezepte behalten. Bestehende Validierungsgrenzen beachten.

Priorisierte Quellen: Webseiten mit schema.org Recipe/JSON-LD (auch @graph, mehrere Rezepte und HowToStep/HowToSection), Rezepttext, PDF und Instagram. Keine KI-Zugangsdaten nötig. HTML-Datei bzw. eingefügtes HTML kann lokal ausgewertet werden. Für URL-Import prüfen, wie ein sicherer Backend-Fetch in lokalem Preview und später Worker implementiert werden kann: ausschließlich https, keine Credentials, private/loopback/link-local/Metadata-Ziele und DNS-Rebinding verhindern, Weiterleitungen einzeln validieren, Zeit/Größe/Content-Type begrenzen, kein offener Proxy. Nicht eine unsichere generische Proxyroute implementieren. Falls sichere URL-Auflösung innerhalb des Auftrags nicht möglich ist, lokale HTML-/Textalternative anbieten und Einschränkung klar dokumentieren.

PDF-Text lokal mit etablierter, selbst gehosteter PDF-Bibliothek extrahieren, Bibliotheksversion für Safari 12 prüfen. Scans ohne OCR als solche erklären, nicht leere Rezepte erzeugen. Instagram ist häufig loginpflichtig und ohne öffentlich lesbare Rezeptdaten: über eingefügten Beschreibungstext/Datei arbeiten; keine automatische Übernahme versprechen, keine fremden Logins abfragen. Keine Scraping-Dienste, keine kostenpflichtigen Dienste. Rezepte aus Text regelbasiert vorbefüllen, Unsicherheit in Vorschau sichtbar machen; Mengen 1/2, ½, Dezimalkomma und Einheiten robust behandeln. Unklare Mengen zur Korrektur markieren, nicht stillschweigend 1 behaupten. Bilder nur über geprüfte lokale Vorbereitung speichern, keine fremden Bild-URLs im Browser laden. Bei nicht erreichbaren Quellen klaren Fallback anbieten.

## Bestehende Struktur und Prüfung

public/app.js ist ES5 mit delegierten Events, copy/commit und showModal/recipeForm. public/core.js enthält pure Funktionen. public/photos.js lokale Bildverwaltung. server/validation.mjs definiert State-Grenzen, tests/backend.test.mjs prüft diese; validierte Browser-Restore-Logik konsistent halten. npm run check und npm test ausführen; relevante Tests für Import und Sicherung ergänzen. Safari-12-Kompatibilität/ES5 nicht verlieren. Interne Asset-Version in public/index.html erhöhen (aktuell 20261209-14), normale Links unverändert lassen.

Preview läuft unter http://127.0.0.1:4173/ und LAN bisher http://192.168.178.43:4174/ (Sessions 41005 und 45130, Status prüfen). Statische Änderungen benötigen keinen Neustart; Preview-Serveränderungen schon. Bestehende Nutzer-Daten bei UI-Prüfung nicht löschen. Keine neuen Netzwerkdienste öffentlich bereitstellen. Dokumentation README/COMPATIBILITY/VALIDATION aktualisieren und Einschränkungen ehrlich nennen. Nach Fertigstellung Auftrag beenden, keine weitere periodische Arbeit.
