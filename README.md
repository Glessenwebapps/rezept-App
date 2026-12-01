# Jakobs Rezeptbuch – v0.2.0

Statische, lokale Rezept-App. Kein Login, kein Backend und keine automatische Cloud-Synchronisierung.

## Dateien
- `index.html` – App-Struktur und Dialoge
- `styles.css` – responsives Layout (iPhone-Navigation unten, Desktop-Navigation links)
- `app.js` – App-Logik und IndexedDB
- `sample-import.json` – Beispiel für den KI-Rezeptimport
- `CHANGELOG.md` – Versionshistorie

## Veröffentlichung mit GitHub Pages
Alle Dateien im Repository-Hauptverzeichnis ablegen. Unter **Settings → Pages** `Deploy from a branch`, Branch `main`, Ordner `/(root)` auswählen und speichern.

## Daten und Migration
Die App verwendet weiterhin die IndexedDB-Datenbank `jakobs-rezeptbuch` und den Store `recipes`. Die Datenbankversion wird von 1 auf 2 erhöht; vorhandene Rezepte werden nicht gelöscht. Neue Felder (Status, Tags, Titelbild und Galerie) erhalten für ältere Rezepte sichere Standardwerte.

Daten bleiben im jeweiligen Browser auf dem jeweiligen Gerät. Es gibt keinen Geräte-Sync. Backup/Wiederherstellung in den Einstellungen sichert Rezepte, Kategorien und eingebettete Bilder.

## KI-Rezeptimport
Die App akzeptiert JSON mit `format: "recipe-app-import"`, `version: "1.0"` und einem Array `recipes`. Die Daten werden vor dem Import geprüft. Gleichnamige Rezepte werden aktualisiert; Favoritenstatus und ursprüngliches Erstellungsdatum bleiben erhalten.

## Bilder und Teilen
Bilder werden beim Speichern auf maximal 1500 Pixel Kantenlänge verkleinert und als JPEG lokal gespeichert. Das Teilen verwendet den iOS-/Browser-Teilen-Dialog; falls nicht verfügbar, wird WhatsApp mit einer vorbereiteten Rezeptnachricht geöffnet.

## Kategorien
Startkategorien: Hauptgericht, Vorspeise, Dessert, Backen und Beilagen. Sie können in den Einstellungen ergänzt, umbenannt und – sofern nicht in Benutzung – gelöscht werden.
