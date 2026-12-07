# WP-Statistik Community Card

[![Version v1.5.0](https://img.shields.io/badge/version-v1.5.0-2563eb.svg)](https://github.com/Allgaeuer-Bua/wp-statistik-card/releases/latest)
[![Validate](https://github.com/Allgaeuer-Bua/wp-statistik-card/actions/workflows/validate.yaml/badge.svg)](https://github.com/Allgaeuer-Bua/wp-statistik-card/actions/workflows/validate.yaml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Die **WP-Statistik Community Card** bringt die Wärmepumpen-Auswertung direkt in dein Home-Assistant-Dashboard. Sie liest deine WP-Energiewerte und Temperaturen aus Home Assistant, berechnet die Arbeitszahlen sowie den Carnot-Gütegrad für verschiedene Zeiträume und übermittelt deine Ergebnisse auf Wunsch an das forenübergreifende **[WP-Statistik & Community-Archiv](https://allgaeuer-bua.github.io/wp-statistik/)**.

Unterstützt werden **TAZ** (Tag), **WAZ** (Woche/KW), **MAZ** (Monat), **JAZ** (Jahr), **PAZ** (Heizperiode) und **GAZ** (Gesamtarbeitszahl seit Inbetriebnahme). Die Einrichtung erfolgt komfortabel über den Home-Assistant-Visual-Editor – YAML ist optional.

![Vorschau der WP-Statistik Community Card v1.5.0](images/ha-card-v1.5.0.webp)

## Das Community-Archiv

Das integrierte Archiv macht aus einzelnen Messwerten einen Anlagenvergleich: eigene Einträge und Community-Daten lassen sich nach Zeitraum und Wärmepumpen-Merkmalen filtern. Dazu kommen sieben Kennzahlen (inkl. Carnot-Gütegrad), ein interaktiver Data Explorer und eine DACH-PLZ-Karte.

![Vorschau des WP-Statistik Community-Archivs – Webtool v1.5](images/community-archive-v1.5.0.webp)

*Vorschau des verbundenen Web-Archivs v1.5 (mit neutralisierten Beispieldaten). Die Home-Assistant-Karte nutzt dieselben Community-Daten und stellt die wesentlichen Vergleichs- und Filterfunktionen direkt im Dashboard bereit.*

## Funktionsumfang

### Erfassung und Berechnung

- **Sechs Auswertungszeiträume:** Tag (`TAZ`), Woche (`WAZ`), Monat (`MAZ`), Jahr (`JAZ`), Heizperiode (`PAZ`) und Gesamt seit Inbetriebnahme (`GAZ`).
- **Einfacher Sensor-Modus:** Gesamtzähler und Temperatursensoren einmalig auswählen; die Karte berechnet `TAZ` bis `PAZ` über die Home-Assistant-Langzeitstatistik und liest `GAZ` direkt aus den aktuellen Gesamtzählerständen (z. B. aus der Hydraulikstation/HMU).
- **Erweiterter Sensor-Modus:** Eigene Sensoren und Snapshots für laufende und vorherige Zeiträume zuordnen – getrennt für Heizen und Warmwasser oder als Gesamtwerte.
- **Wärmequelle & Quelltemperatur (`SWWP`/`WWWP`):** Kontextabhängige Auswahl der Wärmequelle (Erdsonde, Ringgrabenkollektor, Flächenkollektor, Grundwasser/Brunnen) und optionaler `Ø Quelltemperatur`.
- **Carnot-Gütegrad ($\eta$):** Automatische Berechnung aus Arbeitszahl (bevorzugt Heizen), `Ø Außentemperatur` bzw. `Ø Quelltemperatur` und `Ø Vorlauftemperatur`.
- **Umweltertrag-Modus:** Erzeugte Gesamtwärme aus Stromverbrauch und Umweltertrag berechnen, beispielsweise für passende Vaillant-eBUS-/Regler-Sensoren.
- **Lokaler Wärmepreis-Rechner (privat):** Wahlweise einfacher Strompreis oder detaillierter **PV-, Speicher- & Netz-Mix** inkl. Vergleich mit Erdgas, Heizöl (`ct/kWh` oder `€/Liter`) und Pellets (`ct/kWh` oder `€/Tonne`), optionalem Kessel-Nutzungsgrad und HA-Sensor-Anbindung.
- **Live-Prüfung, Schnellkorrektur & Hell-/Dunkel-Umschalter:** Unplausible oder nicht verfügbare Sensorwerte werden erkannt. Werte, Zuheizung und Kommentar lassen sich vor dem Versand gezielt anpassen; das Farbschema ist direkt auf der Karte (und im Web-Tool) umschaltbar.
- **Visual-Editor:** Stammdaten, WP-Modell-Presets, Wärmeverteilung, Messmethode, Foren und Sensoren ohne YAML konfigurieren.

### Community-Archiv und Vergleich

- **Sieben Kennzahlen:** Anlagen-Schnitt, energiegewichtete AZ, Median/Q20–Q80, durchschnittlicher Carnot-Gütegrad ($\eta$), Strom und Wärme pro m² sowie Warmwasseranteil.
- **WP-Typ-Vergleich:** LWWP, SWWP und WWWP mit durchschnittlicher Arbeitszahl und Eintragsanzahl.
- **Data Explorer:** Arbeitszahl (`AZ`) oder Carnot-Gütegrad ($\eta$) gegen Außentemperatur, Vorlauftemperatur oder Temperaturhub; Farbgebung nach AZ, WP-Typ, Wärmeverteilung oder Messmethode.
- **OLS-Trendlinie:** Lineare Trendlinie mit $R^2$-Anzeige, optional ein- und ausschaltbar.
- **DACH-PLZ-Karte:** Grobe zweistellige PLZ-Leitbereiche in Deutschland sowie Österreich und Schweiz. Ein Klick auf eine Region filtert die Einträge.
- **Archivfilter:** WP-Typ, Wärmeverteilung, Messmethode, Forum, Freitextsuche und Tages-Zeitraum. Zusätzlich gibt es Schnellfilter für externen WMZ und Einträge ohne Zuheizung.
- **Eigene Einträge verwalten:** Eigene Archiv-Einträge können mit einer zweistufigen Bestätigung und der optionalen Schutz-PIN gelöscht werden.

### Web-Tool und Datenschutz

- **Web / PNG:** Die Karte übergibt die aktuellen Werte per Magischem Link an das [Web-Tool](https://allgaeuer-bua.github.io/wp-statistik/). Dort stehen unter anderem PNG-, CSV- und Excel-Export sowie ein umschaltbares Hell-/Dunkel-Design zur Verfügung.
- **Kein separates Benutzerkonto:** Für die Erfassung und den Archivvergleich ist kein zusätzlicher Account erforderlich.
- **Lokale Preisdaten:** Strom-, PV-, Speicher- und Brennstoffpreise bleiben lokal auf deinem Gerät und werden nicht an das öffentliche Archiv gesendet.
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
sensor_mode: base
default_type: MAZ
default_period_mode: previous
ibn_datum: "2023-10"
umweltertrag_modus: true
show_archive_tab: true
nickname: WP-Nutzer
wohngegend: Musterregion / 12xxx
wp_typ: LWWP
wp_modell: Vaillant aroTHERM plus 75/6
kaeltemittel: R290
flaeche: 160
gebaeude: EFH 1990, teilsaniert
verteilung: Heizkörper (HK)
messmethode: intern
foren:
  - Photovoltaikforum
  - Wärmepumpenforum
base_sensors:
  strom_heizen: sensor.wp_energie_heizen_gesamt
  waerme_heizen: sensor.wp_umweltertrag_heizen_gesamt
  strom_ww: sensor.wp_energie_ww_gesamt
  waerme_ww: sensor.wp_umweltertrag_ww_gesamt
  aussen_temp: sensor.wp_aussentemperatur
  vl_temp: sensor.wp_vorlauftemperatur
  rl_temp: sensor.wp_ruecklauftemperatur
```
<!-- ha-marketplace:exclude-end -->

## Community und Support

- **Online-Generator und Community-Archiv:** https://allgaeuer-bua.github.io/wp-statistik/
- **Quellcode und Releases:** https://github.com/Allgaeuer-Bua/wp-statistik-card
- **Fehler melden und Ideen einreichen:** https://github.com/Allgaeuer-Bua/wp-statistik-card/issues

## Versionshinweise

### v1.5.0
- **Neuer Auswertungstyp `GAZ` (seit IBN):** Gesamtarbeitszahl seit Inbetriebnahme direkt aus den Gesamtzählern (z. B. HMU) sowie als eigener Filter im Community-Archiv.
- **Wärmequelle & `Ø Quelltemperatur`:** Kontextabhängige Felder für Sole- (`SWWP`) und Wasser-Wärmepumpen (`WWWP`) in Karte, Editor, Web-Tool und Archiv.
- **Carnot-Gütegrad ($\eta$):** Automatische Berechnung aus AZ (bevorzugt Heizen), Quell-/Außentemperatur und Vorlauftemperatur inkl. Anzeige auf der Karte, neuer Archiv-Kennzahl und Y-Achsen-Auswahl im Data Explorer.
- **Erweiterter Wärmepreis-Rechner:** Optionaler Modus für **PV, Speicher & Netzbezug** (Mischpreis, Deckungsgrad) sowie verbesserter Brennstoff-Vergleich (Gas, Heizöl in `€/l`, Pellets in `€/t`, optionaler Kessel-Nutzungsgrad und HA-Sensor).
- **Hell-/Dunkel-Modus im Web-Tool:** Direkter Umschalter im Header mit Browser-Speicherung (`localStorage`), passend zur Home-Assistant-Karte.
- **DACH-PLZ-Karte & Bugfixes:** Bezeichnung auf „DACH-PLZ-Karte“ vereinheitlicht und CSV-Export im Web-Tool repariert.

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