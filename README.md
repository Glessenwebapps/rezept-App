# Jakobs Rezeptbuch – v0.3.0

Statische, lokale Rezept-App. Kein Login, kein Backend und keine automatische Cloud-Synchronisierung.

## Dateien
- `index.html` – App-Struktur und Dialoge
- `styles.css` – responsives Layout
- `app.js` – App-Logik und IndexedDB
- `CHANGELOG.md` – Versionshistorie

## Veröffentlichung mit GitHub Pages
Alle Dateien im Repository-Hauptverzeichnis ablegen. Unter **Settings → Pages** `Deploy from a branch`, Branch `main`, Ordner `/(root)` auswählen und speichern.

## Daten und Migration
Die App verwendet weiterhin die IndexedDB-Datenbank `jakobs-rezeptbuch`, Datenbankversion 2 und den Store `recipes`. Die Datenbankstruktur wird in diesem Release nicht geändert. Bestehende Rezepte und Bilder bleiben erhalten.

Daten bleiben im jeweiligen Browser auf dem jeweiligen Gerät. Es gibt keinen Geräte-Sync. Backup/Wiederherstellung in den Einstellungen sichert Rezepte, Kategorien und eingebettete Bilder.

## Rezeptanlage und JSON-Import
Auf der Startseite führt **Neues Rezept** zur Auswahl zwischen manueller Anlage und JSON-Import. Der Import akzeptiert `format: "recipe-app-import"`, `version: "1.0"` und ein Array `recipes`. Gleichnamige Rezepte werden vor dem Aktualisieren zur Bestätigung angezeigt.

## Bilder und Teilen
Das Titelbild kann direkt in der Rezeptdetailansicht über **Foto hinzufügen** bzw. **Foto ändern** ausgewählt oder ersetzt werden. Die Bildergalerie wird weiterhin in der Rezeptbearbeitung gepflegt. Bilder werden beim Speichern auf maximal 1500 Pixel Kantenlänge verkleinert und lokal gespeichert. Das Teilen verwendet den iOS-/Browser-Teilen-Dialog; falls nicht verfügbar, wird WhatsApp mit einer vorbereiteten Rezeptnachricht geöffnet.

## Kategorien
Standardkategorien: Hauptgericht, Vorspeise, Dessert, Backen, Beilagen und Snack. Sie können in den Einstellungen ergänzt, umbenannt und – sofern nicht in Benutzung – gelöscht werden.
