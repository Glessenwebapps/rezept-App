# Jakobs Rezeptbuch – v0.1.1

Statische, lokale Rezept-App für GitHub Pages. Keine Anmeldung und kein Backend erforderlich.

## Dateien
- `index.html` – Oberfläche
- `styles.css` – Gestaltung
- `app.js` – Anwendung und IndexedDB
- `sample-import.json` – Testdatensatz für den KI-Import
- `CHANGELOG.md` – Versionshistorie

## GitHub Pages
Repository → Settings → Pages → Deploy from a branch → `main` → `/(root)` → Save. Alle Dateien liegen im Repository-Hauptverzeichnis.

## KI-Rezeptimport
Die App akzeptiert JSON mit `format: "recipe-app-import"`, `version: "1.0"` und einem Array `recipes`. Beispiel siehe `sample-import.json`. Der Import kann über den Button „KI-Rezept importieren“ durch Einfügen von JSON erfolgen.

## Speicherung und Backup
Rezepte werden lokal im Browser in IndexedDB gespeichert. Die Daten werden nicht automatisch zwischen Geräten synchronisiert. Über „Backup exportieren“ kann eine JSON-Sicherung erstellt und über „Backup wiederherstellen“ zurückgespielt werden. Ein Browserwechsel, das Löschen der Website-Daten oder ein privater Browsermodus kann lokale Daten entfernen.

## Hinweis
GitHub Pages stellt die App öffentlich bereit. Keine privaten Daten oder persönlichen Zugangsdaten in dieses Repository hochladen. Rezeptdaten liegen nicht im Repository, sondern lokal im Browser.
