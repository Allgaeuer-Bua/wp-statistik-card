# WP-Statistik Community Card

[![HACS / Marketplace](https://img.shields.io/badge/HACS-Custom%20%2F%20Marketplace-41BDF5.svg)](https://github.com/allgaeuer-bua/wp-statistik-card)
[![Validate](https://github.com/allgaeuer-bua/wp-statistik-card/actions/workflows/validate.yaml/badge.svg)](https://github.com/allgaeuer-bua/wp-statistik-card/actions/workflows/validate.yaml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Home Assistant Lovelace Custom Card für das forenübergreifende **[WP-Statistik & Community-Archiv](https://allgaeuer-bua.github.io/wp-statistik/)**.

Lies deine Wärmepumpen-Sensoren (**TAZ, WAZ, MAZ, JAZ, PAZ**) direkt aus Home Assistant aus, prüfe Arbeitszahl, Spreizung (`ΔT`) und spezifischen Wärmebedarf (`kWh/m²`) live auf dem Dashboard und übermittle deine Werte per Knopfdruck ins Community-Archiv – inklusive integriertem **Archiv-Tab mit Data Explorer, DACH-PLZ-Karte und erweiterten Community-Kennzahlen**.

![WP-Statistik Community Card Vorschau](images/preview.png)

## Features

- **Alle 5 Auswertungs-Typen:** `TAZ` (Tag), `WAZ` (Woche/KW), `MAZ` (Monat), `JAZ` (Jahr) und `PAZ` (Heizperiode) – nicht belegte Tabs werden automatisch ausgeblendet.
- **Vollständiger Visual-Editor:** Stammdaten, Foren-Chips, Schutz-PIN und Home-Assistant-Sensoren bequem über die UI einrichten (kein YAML nötig).
- **Umweltertrag-Modus (z. B. Vaillant eBUS / Regler):** Optionaler Schalter addiert den Stromverbrauch automatisch zum Umweltertrag, damit immer die erzeugte Gesamtwärme gemeldet wird.
- **Sensor-Schutz & Schnell-Korrektur:** Sperrt den Versand automatisch bei `unavailable`/`unknown` oder unplausiblen Werten. Vor dem Senden lassen sich einzelne Werte, Zuheizung (z. B. Kachelofen, Split-Klima, Heizstab) und Kommentare direkt anpassen.
- **Integriertes Archiv & Streudiagramm:** Vergleiche deine eigenen Einträge (`Meine`) direkt mit anderen Anlagen (`Alle`) im kompakten **AZ-vs.-Außentemperatur-Streudiagramm** und lösche eigene Einträge bei Bedarf per 2-Klick-PIN-Schutz.
- **1-Klick-Übergabe ans Web-Tool:** Der Button **🌐 Web / PNG** öffnet das Online-Tool per Magischem Link mit allen aktuellen Werten für den PNG-Karten-Export oder die Foren-Tabelle.
- **Datenschutz:** Kein Account, kein Login. Die optionale Schutz-PIN wird lokal im Browser per SHA-256 gehasht (inkl. Fallback für lokale HTTP-Instanzen).

## Installation

### Über Home Assistant Marketplace / HACS (empfohlen)

[![Repository in HACS / Marketplace öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=allgaeuer-bua&repository=wp-statistik-card&category=plugin)

1. Öffne in Home Assistant **Einstellungen → Marketplace** (bzw. **HACS** in älteren HA-Versionen).
2. Falls die Karte noch nicht direkt über die Suche erscheint: Oben rechts über das Menü **(⋮) → Benutzerdefinierte Repositories** hinzufügen:
   - **Repository:** `https://github.com/allgaeuer-bua/wp-statistik-card`
   - **Kategorie / Typ:** `Dashboard` (bzw. `Lovelace` / `Plugin`)
3. **WP-Statistik Community Card** herunterladen und den Browser neu laden.

### Manuelle Installation

1. Lade `wp-statistik-card.js` aus dem [neuesten Release](https://github.com/allgaeuer-bua/wp-statistik-card/releases/latest) herunter.
2. Kopiere die Datei nach `/config/www/wp-statistik-card.js`.
3. Füge unter **Einstellungen → Dashboards → (⋮) → Ressourcen** eine neue Ressource hinzu:
   - **URL:** `/local/wp-statistik-card.js`
   - **Typ:** `JavaScript-Modul`

## Konfiguration

Füge auf deinem Dashboard eine neue Karte hinzu und wähle **WP-Statistik Community Card**. Alle Einstellungen können komfortabel im Visual-Editor vorgenommen werden.

### Beispiel-YAML (optional)

```yaml
type: custom:wp-statistik-card
title: WP-Statistik Community
default_type: MAZ
default_period_mode: current
umweltertrag_modus: true
show_archive_tab: true
nickname: MeinNickname
wohngegend: Allgäu / 87xxx
wp_typ: LWWP
wp_modell: Vaillant aroTHERM plus 75/6
flaeche: 160
gebaeude: EFH 1990, teilsaniert
verteilung: Heizkörper (HK)
messmethode: intern
foren:
  - Photovoltaikforum
  - Wärmepumpenforum
periods:
  MAZ:
    strom_heizen: sensor.wp_energie_heizen_monat
    waerme_heizen: sensor.wp_umweltertrag_heizen_monat
    strom_ww: sensor.wp_energie_ww_monat
    waerme_ww: sensor.wp_umweltertrag_ww_monat
    aussen_temp: sensor.wp_aussentemperatur_monat_mittel
    min_at: sensor.wp_aussentemperatur_monat_min
    max_at: sensor.wp_aussentemperatur_monat_max
    vl_temp: sensor.wp_vorlauf_monat_mittel
    rl_temp: sensor.wp_ruecklauf_monat_mittel
    takte: sensor.wp_kompressor_starts_monat
    abtauungen: sensor.wp_abtauungen_monat
```

## Community & Web-Tool

- 🌐 **Online-Generator & Community-Archiv:** https://allgaeuer-bua.github.io/wp-statistik/
- 🐛 **Fehler & Ideen:** Bitte direkt über [GitHub Issues](https://github.com/allgaeuer-bua/wp-statistik-card/issues) melden.


## Versionshinweise

### v1.4.1
- Community-Archiv an das Webtool v1.4 angeglichen.
- Anonyme DACH-PLZ-Karte für Deutschland (zweistellige PLZ-Leitbereiche), Österreich und Schweiz mit Regionsfilter.
- Sechs Community-Kennzahlen und interaktiver WP-Typ-Vergleich.
- Data Explorer mit X-Achsen-Auswahl (Außentemperatur, Vorlauf, Temperaturhub), Farbcodierung und optionaler OLS-Trendlinie.
- Archivfilter für WP-Typ, Wärmeverteilung, Messmethode, Forum und Freitextsuche sowie Datumsbereich für TAZ.
- Schnellfilter für externen Wärmemengenzähler und Einträge ohne Zuheizung.
- Bestehende Erfassung, Sensorberechnung und Archiv-API bleiben unverändert.
