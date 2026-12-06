# Jakobs Rezeptbuch – Release 0.3.3

Dieses Paket enthält die geänderte `index.html` sowie zwei neue UI-Dateien. Die vorhandenen `app.js` und `styles.css` aus dem Repository bleiben unverändert und müssen im selben Hauptverzeichnis liegen.

## Einspielen
1. `index.html` im Repository-Hauptverzeichnis durch die Version aus diesem Paket ersetzen.
2. `release-ui.js` und `release-ui.css` zusätzlich ins Hauptverzeichnis legen.
3. Die vorhandenen `app.js` und `styles.css` nicht löschen oder ersetzen.
4. GitHub Pages neu laden. Auf dem iPhone ggf. Safari-Seite aktualisieren.

## Änderungen
- Dezenter Plus-Button auf der Startseite statt des breiten „Neues Rezept“-Buttons.
- Plus-Button zusätzlich im Reiter „Rezepte“.
- Weniger Überschriften im oberen Startseitenbereich.
- Bei Rezeptkarten ohne eigenes Bild wird das passende Kategorie-Icon als Bildplatzhalter verwendet. Vorhandene Rezeptbilder bleiben unverändert.
- Einstellungen-Zahnrad dezenter dargestellt.
- Bestehende Rezeptlogik, JSON-Import, Backup und IndexedDB bleiben unverändert.

## Technischer Hinweis
Die Datenbankversion bleibt 2. Es ist keine Datenbankmigration vorgesehen. Das Paket setzt auf dem Repository-Stand 0.3.1 auf.
