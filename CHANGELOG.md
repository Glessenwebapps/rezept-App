# Changelog

## 0.3.1 – 2026-12-03
- Runde Outline-Kategorie-Icons ergänzt; Hauptgericht mit Teller und Besteck.
- Rezeptkarten auf Bild, Titel, Kategorie sowie optionale Zubereitungszeit und Portionen reduziert.
- Vorbereitungs- und Garzeit als optionale Rezeptfelder ergänzt; bestehende Rezepte ohne Zeitangaben bleiben unverändert.
- Rezeptideen als eigenen Schnellzugriff auf der Startseite ergänzt.
- Detailansicht zeigt die Gesamtzeit, sofern Zeitangaben vorhanden sind.
- IndexedDB-Datenbankversion 2 und vorhandene Rezeptdaten bleiben erhalten.

## 0.3.0 – 2026-12-03
- Startseite mit zentraler Aktion **Neues Rezept** und Auswahl zwischen manueller Anlage und JSON-Import.
- JSON-Import aus den Einstellungen in den Start-Workflow verschoben.
- Titelbild in der Rezeptdetailansicht direkt hinzufügen oder ändern.
- Sechs Standardkategorien einschließlich Snack; vorhandene benutzerdefinierte Kategorien bleiben erhalten.
- Rückfrage vor dem Aktualisieren gleichnamiger Rezepte beim JSON-Import.
- IndexedDB-Datenbankversion und Store unverändert gelassen.

## 0.2.0 – 2026-12-01
- Neue Bereichsnavigation: Start, Rezepte, Favoriten und Einstellungen; mobil als feste untere Leiste, Desktop als Seitenleiste.
- Neue helle Oberfläche in Weiß- und Hellgrüntönen.
- Fünf Standardkategorien; Kategorien in den Einstellungen erweiterbar, umbenennbar und löschbar, sofern unbenutzt.
- Rezeptstatus (Idee, Rezept vorhanden, Ausprobiert) und getrennte Vollständigkeitsanzeige über vorhandene Zutaten/Zubereitung.
- Suche nach Rezeptname, Beschreibung, Zutaten und Tags; kombinierbare Kategorie-, Status- und Favoritenfilter.
- Titelbild und zusätzliche Bildergalerie je Rezept.
- Einzelrezept teilen über den nativen Teilen-Dialog, mit WhatsApp-Fallback.
- Admin-Funktionen in Einstellungen: Backup, Wiederherstellung, KI-Import, Kategorien und Speicherinformation.
- Backupformat 2.0 enthält Rezepte, Kategorien und Bilder.
- Datenbankmigration von Version 1 auf 2 ohne Löschen bestehender Rezepte.

## 0.1.1 – 2026-11-30
- Vollständiges erstes App-Paket neu zusammengestellt.
- Import für `recipe-app-import` Version 1.0 ergänzt.
- Lokale IndexedDB-Speicherung, Suche, Kategorien, Favoriten und Portionsanpassung.
- Manuelle Rezeptpflege sowie Backup/Wiederherstellung.

## 0.1.0
- Erste geplante Grundversion.
