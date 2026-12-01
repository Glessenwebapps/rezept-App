# Changelog

## 0.2.0 – 2026-12-01
- Neue Bereichsnavigation: Start, Rezepte, Favoriten und Einstellungen; mobil als feste untere Leiste, Desktop als Seitenleiste.
- Neue helle Oberfläche in Weiß- und Hellgrüntönen.
- Fünf Standardkategorien; Kategorien in den Einstellungen erweiterbar, umbenennbar und löschbar, sofern unbenutzt.
- Rezeptstatus (Idee, Rezept vorhanden, Ausprobiert) und getrennte Vollständigkeitsanzeige über vorhandene Zutaten/Zubereitung; Status und Vollständigkeit werden unabhängig angezeigt.
- Suche nach Rezeptname, Beschreibung, Zutaten und Tags; kombinierbare Kategorie-, Status- und Favoritenfilter.
- Titelbild und zusätzliche Bildergalerie je Rezept.
- Einzelrezept teilen über den nativen Teilen-Dialog, mit WhatsApp-Fallback und vorbereiteter Textnachricht.
- Admin-Funktionen aus dem Rezeptbereich in Einstellungen verschoben: Backup, Wiederherstellung, KI-Import, Kategorien und Speicherinformation.
- Backupformat 2.0 enthält Rezepte, Kategorien und Bilder.
- Datenbankmigration von Version 1 auf 2 ohne Löschen bestehender Rezepte; alte Rezepte erhalten Standardwerte für neue Felder.
- Bestehende Funktionen erhalten: IndexedDB, Suche, Favoriten, Portionsanpassung, manuelle Pflege, JSON-Import und Backup.

## 0.1.1 – 2026-11-30
- Vollständiges erstes App-Paket neu zusammengestellt.
- Import für `recipe-app-import` Version 1.0 ergänzt.
- Lokale IndexedDB-Speicherung, Suche, Kategorien, Favoriten und Portionsanpassung.
- Manuelle Rezeptpflege sowie Backup/Wiederherstellung.

## 0.1.0
- Erste geplante Grundversion.
