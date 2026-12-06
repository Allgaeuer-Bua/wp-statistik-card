# WP-Statistik Community Card

[![Version v1.4.1](https://img.shields.io/badge/version-v1.4.2-2563eb.svg)](https://github.com/Allgaeuer-Bua/wp-statistik-card/releases/latest)
[![Validate](https://github.com/Allgaeuer-Bua/wp-statistik-card/actions/workflows/validate.yaml/badge.svg)](https://github.com/Allgaeuer-Bua/wp-statistik-card/actions/workflows/validate.yaml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Die **WP-Statistik Community Card** bringt die Wärmepumpen-Auswertung direkt in dein Home-Assistant-Dashboard. Sie liest deine WP-Energiewerte und Temperaturen aus Home Assistant, berechnet die Arbeitszahlen für verschiedene Zeiträume und übermittelt deine Ergebnisse auf Wunsch an das forenübergreifende **[WP-Statistik & Community-Archiv](https://allgaeuer-bua.github.io/wp-statistik/)**.

Unterstützt werden **TAZ** (Tag), **WAZ** (Woche/KW), **MAZ** (Monat), **JAZ** (Jahr) und **PAZ** (Heizperiode). Die Einrichtung erfolgt komfortabel über den Home-Assistant-Visual-Editor – YAML ist optional.

## Das Community-Archiv

Das integrierte Archiv macht aus einzelnen Messwerten einen Anlagenvergleich: eigene Einträge und Community-Daten lassen sich nach Zeitraum und Wärmepumpen-Merkmalen filtern. Dazu kommen Kennzahlen, ein interaktiver Data Explorer und eine anonymisierte DACH-PLZ-Karte.

![Vorschau des WP-Statistik Community-Archivs – Webtool v1.4](images/community-archive-v1.4.1.webp)

*Vorschau des verbundenen Web-Archivs v1.4. Die Home-Assistant-Karte nutzt dieselben Community-Daten und stellt die wesentlichen Vergleichs- und Filterfunktionen direkt im Dashboard bereit.*

## Funktionsumfang

### Erfassung und Berechnung

- **Fünf Auswertungszeiträume:** Tag, Woche, Monat, Jahr und Heizperiode.
- **Einfacher Sensor-Modus:** Gesamtzähler und Temperatursensoren auswählen; die Karte berechnet die Zeiträume über die Home-Assistant-Langzeitstatistik.
- **Erweiterter Sensor-Modus:** Eigene Sensoren für laufende und vorherige Zeiträume zuordnen – getrennt für Heizen und Warmwasser oder als Gesamtwerte.
- **Umweltertrag-Modus:** Erzeugte Gesamtwärme aus Stromverbrauch und Umweltertrag berechnen, beispielsweise für passende Vaillant-eBUS-/Regler-Sensoren.
- **Live-Prüfung und Schnellkorrektur:** Unplausible oder nicht verfügbare Sensorwerte werden erkannt. Vor dem Versand lassen sich Werte, Zuheizung und Kommentar gezielt anpassen.
- **Visual-Editor:** Stammdaten, WP-Modell, Wärmeverteilung, Messmethode, Foren und Sensoren ohne YAML konfigurieren.

### Community-Archiv und Vergleich

- **Sechs Kennzahlen:** Anlagen-Schnitt, energiegewichtete AZ, Median/Q20–Q80, Strom und Wärme pro m² sowie Warmwasseranteil.
- **WP-Typ-Vergleich:** LWWP, SWWP und WWWP mit durchschnittlicher Arbeitszahl und Eintragsanzahl.
- **Data Explorer:** AZ gegen Außentemperatur, Vorlauftemperatur oder Temperaturhub; Farbgebung nach AZ, WP-Typ, Wärmeverteilung oder Messmethode.
- **OLS-Trendlinie:** Lineare Trendlinie mit R²-Anzeige, optional ein- und ausschaltbar.
- **Anonyme DACH-PLZ-Karte:** Grobe zweistellige PLZ-Leitbereiche in Deutschland sowie Österreich und Schweiz. Ein Klick auf eine Region filtert die Einträge.
- **Archivfilter:** WP-Typ, Wärmeverteilung, Messmethode, Forum, Freitextsuche und Tages-Zeitraum. Zusätzlich gibt es Schnellfilter für externen WMZ und Einträge ohne Zuheizung.
- **Eigene Einträge verwalten:** Eigene Archiv-Einträge können mit einer zweistufigen Bestätigung und der optionalen Schutz-PIN gelöscht werden.

### Web-Tool und Datenschutz

- **Web / PNG:** Die Karte übergibt die aktuellen Werte per Magischem Link an das [Web-Tool](https://allgaeuer-bua.github.io/wp-statistik/). Dort stehen unter anderem PNG-, CSV- und Excel-Export zur Verfügung.
- **Kein separates Benutzerkonto:** Für die Erfassung und den Archivvergleich ist kein zusätzlicher Account erforderlich.
- **Schutz-PIN:** Die optionale PIN wird im Browser lokal per SHA-256 gehasht; ein JavaScript-Fallback unterstützt auch lokale HTTP-HA-Instanzen.

<!-- ha-marketplace:exclude-start -->
## Installation

### Home Assistant Marketplace

1. Öffne in Home Assistant **Einstellungen → Marketplace**.
2. Suche nach **WP-Statistik Community Card**.
3. Öffne den Eintrag und wähle **Herunterladen**.

### HACS (für ältere Home-Assistant-Versionen)

[![Repository in HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=allgaeuer-bua&repository=wp-statistik-card&category=plugin)

Falls das Repository nicht in der Suche erscheint, füge es über **⋮ → Benutzerdefinierte Repositories** hinzu:

- **Repository:** `https://github.com/Allgaeuer-Bua/wp-statistik-card`
- **Kategorie / Typ:** `Dashboard` (bzw. `Lovelace` / `Plugin`)

Danach die **WP-Statistik Community Card** herunterladen und Home Assistant bzw. den Browser neu laden.

### Manuelle Installation

1. Lade `wp-statistik-card.js` aus dem [neuesten Release](https://github.com/Allgaeuer-Bua/wp-statistik-card/releases/latest) herunter.
2. Kopiere die Datei nach `/config/www/wp-statistik-card.js`.
3. Lege unter **Einstellungen → Dashboards → Ressourcen** eine Ressource an:
   - **URL:** `/local/wp-statistik-card.js`
   - **Typ:** `JavaScript-Modul`

## Konfiguration

Füge auf deinem Dashboard eine neue Karte hinzu und wähle **WP-Statistik Community Card**. Die meisten Einstellungen lassen sich im Visual-Editor vornehmen.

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
<!-- ha-marketplace:exclude-end -->

## Community und Support

- **Online-Generator und Community-Archiv:** https://allgaeuer-bua.github.io/wp-statistik/
- **Quellcode und Releases:** https://github.com/Allgaeuer-Bua/wp-statistik-card
- **Fehler melden und Ideen einreichen:** https://github.com/Allgaeuer-Bua/wp-statistik-card/issues

## Versionshinweise

### v1.4.2
- Marketplace-/README-Aktualisierung mit neuer Vorschau des Community-Archivs (Webtool v1.4).
- Versions- und Repository-Metadaten an den veröffentlichten Dokumentationsstand angepasst.
- Keine Änderungen an Berechnung, Erfassung oder Darstellung der HA-Karte gegenüber v1.4.1.

### v1.4.1
- Community-Archiv an das Webtool v1.4 angeglichen.
- DACH-PLZ-Karte mit Regionsfilter.
- Sechs Community-Kennzahlen und interaktiver WP-Typ-Vergleich.
- Data Explorer mit frei wählbarer X-Achse, Farbcodierung und OLS-Trendlinie.
- Archivfilter für WP-Typ, Wärmeverteilung, Messmethode, Forum, Freitext und TAZ-Datumsbereich.
- Schnellfilter für externen WMZ und Einträge ohne Zuheizung.
