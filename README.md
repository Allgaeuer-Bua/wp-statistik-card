# WP-Statistik Community Card für Home Assistant

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)
[![Version](https://img.shields.io/badge/Version-v1.6.2-2563eb.svg)](https://github.com/Allgaeuer-Bua/wp-statistik-card/releases)
[![Web-Tool](https://img.shields.io/badge/Web--Tool-WP--Statistik-16a34a.svg)](https://allgaeuer-bua.github.io/wp-statistik/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Die offizielle **Home Assistant Lovelace Card** zum forenübergreifenden [**WP-Statistik & Community-Archiv**](https://allgaeuer-bua.github.io/wp-statistik/).  
Lies deine Wärmepumpen-Daten direkt aus Home Assistant aus, prüfe alle Kennzahlen auf einen Blick, vergleiche dich im integrierten Community-Archiv (inkl. Data Explorer & DACH-PLZ-Karte) und übertrage abgeschlossene Zeiträume per Klick ins Archiv oder als **1-Klick-Link** ins Web-Tool für fertige Foren-PNGs und `[code]`-Tabellen.

---

## Vorschau

| Erfassen & Live-Prüfung (Hell / Dunkel) | Community-Archiv, Data Explorer & DACH-PLZ-Karte |
| :---: | :---: |
| ![Erfassen-Ansicht](images/card-erfassen.png) | ![Archiv-Ansicht](images/card-archiv.png) |

### Nebeneinander-Ansicht (Side-by-Side) & Visual-Editor

| Side-by-Side (Erfassen + Archiv gleichzeitig) | Visual-Editor (kein YAML nötig) |
| :---: | :---: |
| ![Side-by-Side-Ansicht](images/card-split.png) | ![Visual-Editor](images/card-editor.png) |

---

## Highlights & Funktionen (v1.6.2)

### 1. Zwei Sensor-Modi – für Einsteiger & Profis
* **⚡ Einfach: Basis-Sensoren (empfohlen, ohne Helfer/YAML):** Du wählst einmalig deine normalen **Gesamtzähler (kWh)** sowie optionale Temperatur-/Zählersensoren. Die Karte berechnet **TAZ, WAZ, MAZ, JAZ und PAZ** (inkl. Gestern, Vorwoche, Vormonat, Vorjahr, Min/Max AT & Blättern mit `◀` / `▶`) automatisch aus der **HA-Langzeitstatistik** – und **GAZ (seit IBN)** direkt aus den aktuellen Gesamtzählerständen.
* **🛠️ Erweitert: Eigene Zeiträume & Snapshots:** Für eigene Tages-/Monats-Helfer, Utility-Meter (`last_period`) oder Snapshot-Sensoren pro Zeitraum-Typ.

### 2. Alle 6 Auswertungs-Typen & saubere Kennzahlen
* **TAZ** (Tag) · **WAZ** (Woche) · **MAZ** (Monat) · **JAZ** (Jahr) · **PAZ** (Heizperiode, Startmonat frei wählbar) · **GAZ** (Gesamt seit Inbetriebnahme).
* **Spezifische Wärme & Strom (`kWh/(m²·a)`):**
  * **JAZ**, **12-Monats-PAZ** (350–380 Tage, auf 365 d normiert) und **GAZ** (ab 12 Monaten Laufzeit) werden automatisch als jährlicher Bedarf in **`kWh/(m²·a)`** ausgewiesen.
  * **MAZ / WAZ / TAZ** zeigen den ehrlichen Zeitraum-Wert (`kWh/m²` pro Monat/Woche/Tag) ohne verzerrte Hochrechnung.
* **Carnot-Gütegrad η (%):** Wird bewusst nur bei **TAZ & WAZ** berechnet (über längere Zeiträume verzerren zeitliche Temperaturmittel ohne Heizlast-Gewichtung das Ergebnis).
* **Sole- & Grundwasser-WP (SWWP / WWWP):** Eigene Felder für Wärmequelle (Erdsonde, Ringgrabenkollektor, Brunnen usw.) und Ø Quelltemperatur.
* **Umweltertrag-Modus:** Für Anlagen, deren Sensoren nur den reinen Umweltertrag liefern (z. B. Vaillant eBUS / Regler) – addiert den Stromverbrauch automatisch hinzu (mit Doppel-Additions-Schutz bei Snapshots).

### 3. Eingebaute Daten- & Plausibilitätsprüfungen
* **Leistungssensor-Schutz:** Warnt direkt im Editor und auf der Karte, falls versehentlich ein Leistungs-Sensor (`W`/`kW`) statt eines Energie-Zählers (`kWh`) gewählt wurde.
* **Ausreißer-Schutz:** Erkennt und korrigiert typische HA-Recorder-Sprünge (z. B. nach eBUSd-/Modbus-Neustarts) automatisch auf die reale Zählerdifferenz.
* **Lücken-Warnung:** Meldet deutlich abweichende Datenabdeckung zwischen Strom- und Wärmezähler.
* **Synchron-Schutz bei laufenden Zeiträumen:** Verhindert 1-Stunden-Versatz bei gemischten `state_class`-Sensoren (`total` vs. `total_increasing`).
* **Kein reiner AZ-Sensor-Import:** Echte `kWh`-Werte für Strom und Wärme sind bewusst Pflicht, damit im Archiv der energiegewichtete Schnitt (`Σ Wärme / Σ Strom`), `kWh/(m²·a)` und die Plausibilitätsprüfung einheitlich funktionieren.

### 4. Integriertes Community- & eigenes Archiv
* Umschaltbar zwischen **👤 Meine Einträge** (inkl. 2-Klick-Löschen per Schutz-PIN) und **🌍 Alle Einträge**.
* **Kennzahlen-Leiste:** Anlagen-Schnitt (`Ø AZ`), Energiegewichteter Schnitt (`Σ Wärme / Σ Strom`), Median & Q20–80, Ø Gütegrad `η`, `Ø Strom/m²` & `Ø Wärme/m²` (bzw. `kWh/(m²·a)`), Ø WW-Anteil und direkter **WP-Typ-Vergleich** (LWWP / SWWP / WWWP).
* **Data Explorer:** Interaktives Streudiagramm mit wählbarer Y-Achse (`AZ` oder `η`), X-Achse (`Ø AT`, `Ø VL`, `Temperaturhub VL − AT`), Farbcodierung (`AZ`, `Verteilung`, `WP-Typ`, `Messmethode`) und **OLS-Trendlinie**.
* **Interaktive DACH-PLZ-Karte:** 2-stellige PLZ-Bereiche (DE) + AT/CH – Klick auf eine Region filtert direkt das Archiv.
* **Schnellfilter:** `🔬 Nur externer WMZ`, `🚫 Ohne Zuheizung`, Suche, Forum, Verteilung, Messmethode und TAZ-Datumsbereich.

### 5. Flexibles Layout, Design & Web-Übergabe
* **Layout-Modus:** Wahlweise kompakt umschaltbar (**Tabs**) oder dauerhaft **Nebeneinander (Side-by-Side)** mit einstellbarer Kartenbreite (**1–4 Spalten** im HA Sections-Grid).
* **Hell-/Dunkel-Design:** Auto (folgt Home Assistant) oder direkt per **🌙 / ☀️**-Button auf der Karte umschaltbar.
* **🌐 Web / PNG-Übergabe:** Öffnet alle aktuellen Werte per 1-Klick im [Web-Tool](https://allgaeuer-bua.github.io/wp-statistik/) für den direkten **PNG-Karten-Export** und die fertige **`[code]`-Forentabelle**.
* **🐛 Problem melden:** Fehler oder Wünsche lassen sich direkt über das Käfer-Symbol in der Kopfzeile melden (optional mit technischen Diagnosedaten – garantiert ohne PIN).

---

## Wichtiger Hinweis für neue Nutzer (Spamschutz / Erst-Eintrag)

Zum Schutz des Community-Archivs vor automatisiertem Bot-Spam ist im Backend **Cloudflare Turnstile** aktiv:

1. **Neuer Nutzer (allererster Eintrag):** Trage im Karten-Editor unter **1. Stammdaten** deinen **Nickname** und eine eigene **Schutz-PIN** ein. Klicke beim allerersten Eintrag in der Karte auf **„🌐 Web / PNG“** und sende diesen ersten Eintrag einmalig über das Web-Tool (mit derselben Schutz-PIN) ab.
2. **Alle weiteren Einträge:** Sobald dein Nickname mit Schutz-PIN einmalig im Archiv steht, erkennt dich das Backend automatisch – **jeder weitere Eintrag funktioniert danach direkt per Klick aus der Home-Assistant-Karte**, ganz ohne Umweg über den Browser.

> 🔒 **Datenschutz zur Schutz-PIN:** Die PIN wird lokal im Browser bzw. in der HA-Karte per **SHA-256** gehasht und niemals im Klartext übertragen.

---

## Installation

### Über HACS (empfohlen)
1. Öffne **HACS** in Home Assistant.
2. Klicke oben rechts auf das **3-Punkte-Menü** → **Benutzerdefinierte Repositories**.
3. Trage als Repository-URL `https://github.com/Allgaeuer-Bua/wp-statistik-card` und als Typ **Dashboard** (bzw. *Lovelace*) ein und klicke auf **Hinzufügen**.
4. Suche nach **WP-Statistik Community Card**, klicke auf **Herunterladen** und lade danach deinen Browser-Cache neu (`Strg + F5` bzw. HA-App neu starten).

### Manuelle Installation
1. Lade die Datei `wp-statistik-card.js` aus dem [aktuellen Release](https://github.com/Allgaeuer-Bua/wp-statistik-card/releases) herunter.
2. Kopiere sie in deinen Home-Assistant-Ordner `/config/www/wp-statistik-card.js`.
3. Füge unter **Einstellungen → Dashboards → (3 Punkte) → Ressourcen** die neue JavaScript-Modul-Ressource `/local/wp-statistik-card.js` hinzu.

---

## Einrichtung im Visual-Editor

Füge die Karte über **„Karte hinzufügen → WP-Statistik Community Card“** auf dein Dashboard hinzu. Alle Einstellungen lassen sich bequem über 3 Reiter im grafischen Editor pflegen:

1. **1. Stammdaten:** Nickname, Region/PLZ (für die DACH-Karte), WP-Modell-Vorauswahl (Presets für Vaillant, Panasonic, Lambda, Wolf, Viessmann, Bosch/Buderus, Daikin, Midea, NIBE, Stiebel Eltron, LG, Samsung, Ovum, Weishaupt), WP-Typ, Kältemittel, Wohnfläche, Baujahr, Verteilung, Messmethode, Inbetriebnahme-Monat (für GAZ), Foren und Schutz-PIN.
2. **2. Sensoren:** Modus **Basis-Sensoren** (nur Gesamtzähler in `kWh` + Temperaturen wählen) oder **Erweitert** (eigene Zeitraum-/Snapshot-Sensoren).
3. **3. Optionen:** Farbschema, Tabs vs. Nebeneinander, Kartenbreite (1–4 Spalten), Standard-Zeitraum, Umweltertrag-Modus und Archiv-Anzeige.

> 💡 **Tipp für Basis-Sensoren:** Damit Home Assistant Langzeitstatistiken für deine Energiezähler und Takte speichert, müssen die gewählten Sensoren in HA das Attribut `state_class: total_increasing` (bzw. `measurement` bei Temperaturen) besitzen.

---

## Beispiel-Konfiguration (YAML)

```yaml
type: custom:wp-statistik-card
title: WP-Statistik Community
sensor_mode: base
layout_mode: side_by_side
card_width: 2
theme_mode: auto
default_type: MAZ
default_period_mode: previous
paz_start_month: 5
ibn_datum: "2025-07"
umweltertrag_modus: false
show_archive_tab: true
nickname: MeinNickname
wohngegend: Allgäu 87xxx
foren:
  - Photovoltaikforum
  - Wärmepumpenforum
wp_typ: LWWP
wp_modell: Vaillant aroTHERM plus VWL 75/6
kaeltemittel: R290
flaeche: 141
gebaeude: EFH 1990, unsaniert
verteilung: Heizkörper (HK)
messmethode: extern
pin: "MEINE_PIN"
base_sensors:
  strom_heizen: sensor.wp_strom_heizen_gesamt
  waerme_heizen: sensor.wp_waerme_heizen_gesamt
  strom_ww: sensor.wp_strom_ww_gesamt
  waerme_ww: sensor.wp_waerme_ww_gesamt
  aussen_temp: sensor.wp_aussentemperatur
  vl_temp: sensor.wp_vorlauftemperatur
  rl_temp: sensor.wp_ruecklauftemperatur
  raum_temp: sensor.wohnzimmer_temperatur
  takte: sensor.wp_kompressorstarts_gesamt
  abtauungen: sensor.wp_abtauungen_gesamt
```

---

## Weiterführende Links

* **Web-Tool & öffentliches Archiv:** https://allgaeuer-bua.github.io/wp-statistik/
* **Web-Tool Repository:** https://github.com/Allgaeuer-Bua/wp-statistik
* **Fehler melden / Ideen:** Direkt über den **🐛**-Button in der Karte oder als [GitHub Issue](https://github.com/Allgaeuer-Bua/wp-statistik-card/issues)

---

## Lizenz

MIT License – siehe [LICENSE](LICENSE).
