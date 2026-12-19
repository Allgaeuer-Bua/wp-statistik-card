/**
 * WP-Statistik Community Card for Home Assistant (v1.6.2)
 * Passend zu WP-Statistik & Community-Archiv (https://allgaeuer-bua.github.io/wp-statistik/)
 *
 * Features:
 * - ZWEI SENSOR-MODI:
 *   1) Einfach (Basis-Sensoren / HA-Langzeitstatistik): Nur 4–10 normale Gesamtzähler &
 *      Temperatursensoren einmalig wählen – TAZ/WAZ/MAZ/JAZ/PAZ inkl. Gestern, Vorwoche,
 *      Vormonat, Vorjahr, Min/Max AT & Blättern (◀/▶) sowie GAZ (seit IBN aus Gesamtzählern)!
 *   2) Erweitert (Eigene Zeiträume & Snapshots): Eigene Tages-/Monats- & Snapshot-Sensoren pro Typ.
 * - Wahlweise umschaltbar (Tabs) oder dauerhaft nebeneinander (Erfassen + Archiv)
 * - Einstellbare Kartenbreite 1–4 (12 / 24 / 36 / 48 HA-Grid-Spalten) + Container-Responsive
 * - Helleres Hell-Design + direkter Hell/Dunkel-Umschalter (🌙 / ☀️)
 * - Optionaler Umweltertrag-Modus (+ Strom automatisch addieren, inkl. Snapshot-Schutz)
 * - Integriertes Community- & eigenes Archiv inkl. Mini-Streudiagramm (AZ vs. Ø AT)
 * - 2-Klick-Löschfunktion eigener Einträge per SHA-256-Schutz-PIN (auch über lokales HTTP)
 * - 1-Klick-"Magischer Link" ins Web-Tool für PNG-Export & Foren-Tabelle
 * - Vollständiger Home Assistant Visual-Editor (kein YAML erforderlich)
 */

const WP_CARD_VERSION = "1.6.2";
const DEFAULT_API_URL = "https://script.google.com/macros/s/AKfycbxtO2_vKIAWossNfT6zdp_YQBHUEYar7o39sYO7LpUaxTKEpoU11QDQrb4IhcvmziY/exec";
const DEFAULT_TOOL_URL = "https://allgaeuer-bua.github.io/wp-statistik/";
const DEFAULT_MODELS_URL = "https://allgaeuer-bua.github.io/wp-statistik/wp-models.json";
const MODELS_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const KAELTEMITTEL_LISTE = [
  "", "R290", "R32", "R410A", "R454C", "R454B", "R407C", "R134a", "R744 (CO2)", "Sonstiges",
];
const QUELLEN_LISTE = [
  "",
  "Erdsonde (Tiefenbohrung)",
  "Ringgrabenkollektor",
  "Flächenkollektor",
  "Grundwasser / Brunnen",
  "Eisspeicher / Sonstige Quelle",
];
const FALLBACK_WP_MODELS = [{"id":"vaillant_arotherm_plus_35_81","brand":"Vaillant","model":"aroTHERM plus VWL 35/8.1","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":4.3,"modMinKw":1.6,"modMaxKw":4.3},{"id":"vaillant_arotherm_plus_55_81","brand":"Vaillant","model":"aroTHERM plus VWL 55/8.1","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":5.6,"modMinKw":2.0,"modMaxKw":5.6},{"id":"vaillant_arotherm_plus_75_81","brand":"Vaillant","model":"aroTHERM plus VWL 75/8.1","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":6.9,"modMinKw":2.2,"modMaxKw":7.0},{"id":"vaillant_arotherm_plus_105_81","brand":"Vaillant","model":"aroTHERM plus VWL 105/8.1","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":10.6,"modMinKw":2.8,"modMaxKw":10.6},{"id":"vaillant_arotherm_plus_125_81","brand":"Vaillant","model":"aroTHERM plus VWL 125/8.1","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.1,"modMinKw":3.0,"modMaxKw":12.1},{"id":"vaillant_arotherm_plus_35_6","brand":"Vaillant","model":"aroTHERM plus VWL 35/6","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":3.5,"modMinKw":1.6,"modMaxKw":4.0},{"id":"vaillant_arotherm_plus_55_6","brand":"Vaillant","model":"aroTHERM plus VWL 55/6","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":5.4,"modMinKw":2.1,"modMaxKw":5.5},{"id":"vaillant_arotherm_plus_75_6","brand":"Vaillant","model":"aroTHERM plus VWL 75/6","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":7.0,"modMinKw":2.4,"modMaxKw":7.0},{"id":"vaillant_arotherm_plus_105_6","brand":"Vaillant","model":"aroTHERM plus VWL 105/6","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":10.0,"modMinKw":3.0,"modMaxKw":10.0},{"id":"vaillant_arotherm_plus_125_6","brand":"Vaillant","model":"aroTHERM plus VWL 125/6","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.1,"modMinKw":3.3,"modMaxKw":12.1},{"id":"vaillant_arotherm_pro_55_71","brand":"Vaillant","model":"aroTHERM pro VWL 55/7.1","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":4.8,"modMinKw":1.6,"modMaxKw":4.8},{"id":"vaillant_arotherm_pro_75_71","brand":"Vaillant","model":"aroTHERM pro VWL 75/7.1","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":6.4,"modMinKw":1.8,"modMaxKw":6.4},{"id":"vaillant_arotherm_pro_115_71","brand":"Vaillant","model":"aroTHERM pro VWL 115/7.1","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":11.1,"modMinKw":2.6,"modMaxKw":11.1},{"id":"vaillant_arotherm_perform_155_81","brand":"Vaillant","model":"aroTHERM perform VWL 155/8.1","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":15.5,"modMinKw":4.0,"modMaxKw":15.5},{"id":"vaillant_arotherm_perform_205_81","brand":"Vaillant","model":"aroTHERM perform VWL 205/8.1","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":19.1,"modMinKw":4.5,"modMaxKw":20.5},{"id":"vaillant_arotherm_split_plus_35_82","brand":"Vaillant","model":"aroTHERM Split plus VWL 35/8.2 AS","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":3.5,"modMinKw":1.5,"modMaxKw":3.6},{"id":"vaillant_arotherm_split_plus_55_82","brand":"Vaillant","model":"aroTHERM Split plus VWL 55/8.2 AS","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":4.9,"modMinKw":1.8,"modMaxKw":4.9},{"id":"vaillant_arotherm_split_plus_75_82","brand":"Vaillant","model":"aroTHERM Split plus VWL 75/8.2 AS","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":6.4,"modMinKw":2.1,"modMaxKw":6.4},{"id":"vaillant_arotherm_split_35_5","brand":"Vaillant","model":"aroTHERM Split VWL 35/5 AS","wpTyp":"LWWP","kaeltemittel":"R410A","nennKw":3.6,"modMinKw":1.6,"modMaxKw":3.6},{"id":"vaillant_arotherm_split_55_5","brand":"Vaillant","model":"aroTHERM Split VWL 55/5 AS","wpTyp":"LWWP","kaeltemittel":"R410A","nennKw":4.9,"modMinKw":1.9,"modMaxKw":4.9},{"id":"vaillant_arotherm_split_75_5","brand":"Vaillant","model":"aroTHERM Split VWL 75/5 AS","wpTyp":"LWWP","kaeltemittel":"R410A","nennKw":6.7,"modMinKw":2.2,"modMaxKw":6.7},{"id":"vaillant_arotherm_split_105_5","brand":"Vaillant","model":"aroTHERM Split VWL 105/5 AS","wpTyp":"LWWP","kaeltemittel":"R410A","nennKw":10.2,"modMinKw":3.0,"modMaxKw":10.2},{"id":"vaillant_arotherm_split_125_5","brand":"Vaillant","model":"aroTHERM Split VWL 125/5 AS","wpTyp":"LWWP","kaeltemittel":"R410A","nennKw":11.9,"modMinKw":3.2,"modMaxKw":11.9},{"id":"vaillant_geocompact_5","brand":"Vaillant","model":"geoCOMPACT exclusive 5 kW","wpTyp":"SWWP","kaeltemittel":"R290","nennKw":5.0,"modMinKw":1.5,"modMaxKw":5.0},{"id":"vaillant_flexotherm_57_4","brand":"Vaillant","model":"flexoTHERM / flexoCOMPACT VWF 57/4","wpTyp":"SWWP","kaeltemittel":"R410A","nennKw":5.3,"modMinKw":null,"modMaxKw":null},{"id":"vaillant_flexotherm_87_4","brand":"Vaillant","model":"flexoTHERM / flexoCOMPACT VWF 87/4","wpTyp":"SWWP","kaeltemittel":"R410A","nennKw":8.8,"modMinKw":null,"modMaxKw":null},{"id":"vaillant_flexotherm_117_4","brand":"Vaillant","model":"flexoTHERM / flexoCOMPACT VWF 117/4","wpTyp":"SWWP","kaeltemittel":"R410A","nennKw":11.2,"modMinKw":null,"modMaxKw":null},{"id":"panasonic_j_5","brand":"Panasonic","model":"Aquarea J-Serie 5 kW (WH-MDC05J3E5)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":5.0,"modMinKw":1.8,"modMaxKw":5.0},{"id":"panasonic_j_7","brand":"Panasonic","model":"Aquarea J-Serie 7 kW (WH-MDC07J3E5)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":7.0,"modMinKw":2.0,"modMaxKw":7.0},{"id":"panasonic_j_9","brand":"Panasonic","model":"Aquarea J-Serie 9 kW (WH-MDC09J3E5)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":9.0,"modMinKw":2.2,"modMaxKw":9.0},{"id":"panasonic_k_5","brand":"Panasonic","model":"Aquarea K-Serie 5 kW (Split)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":5.0,"modMinKw":1.8,"modMaxKw":5.0},{"id":"panasonic_k_7","brand":"Panasonic","model":"Aquarea K-Serie 7 kW (Split)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":7.0,"modMinKw":2.0,"modMaxKw":7.0},{"id":"panasonic_k_9","brand":"Panasonic","model":"Aquarea K-Serie 9 kW (Split)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":9.0,"modMinKw":2.2,"modMaxKw":9.0},{"id":"panasonic_l_5","brand":"Panasonic","model":"Aquarea L-Serie 5 kW (WH-WDG05LE5)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":5.0,"modMinKw":1.8,"modMaxKw":5.0},{"id":"panasonic_l_7","brand":"Panasonic","model":"Aquarea L-Serie 7 kW (WH-WDG07LE5)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":7.0,"modMinKw":2.0,"modMaxKw":7.0},{"id":"panasonic_l_9","brand":"Panasonic","model":"Aquarea L-Serie 9 kW (WH-WDG09LE5)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":9.0,"modMinKw":2.2,"modMaxKw":9.0},{"id":"panasonic_m_9","brand":"Panasonic","model":"Aquarea M-Serie 9 kW (T-CAP)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":9.0,"modMinKw":2.8,"modMaxKw":9.0},{"id":"panasonic_m_12","brand":"Panasonic","model":"Aquarea M-Serie 12 kW (T-CAP)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.0,"modMinKw":3.2,"modMaxKw":12.0},{"id":"lambda_eu08l","brand":"Lambda","model":"EU08L","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":8.0,"modMinKw":2.0,"modMaxKw":8.5},{"id":"lambda_eu10l","brand":"Lambda","model":"EU10L","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":10.0,"modMinKw":2.2,"modMaxKw":10.5},{"id":"lambda_eu13l","brand":"Lambda","model":"EU13L","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":13.0,"modMinKw":2.9,"modMaxKw":13.5},{"id":"lambda_eu15l","brand":"Lambda","model":"EU15L","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":15.0,"modMinKw":3.2,"modMaxKw":15.5},{"id":"lambda_eu20l","brand":"Lambda","model":"EU20L","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":20.0,"modMinKw":4.5,"modMaxKw":20.0},{"id":"wolf_cha_07","brand":"Wolf","model":"CHA-07/400V","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":7.0,"modMinKw":1.6,"modMaxKw":6.8},{"id":"wolf_cha_10","brand":"Wolf","model":"CHA-10/400V","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":10.0,"modMinKw":2.2,"modMaxKw":9.8},{"id":"wolf_cha_16_20","brand":"Wolf","model":"CHA-16/20","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":16.0,"modMinKw":4.0,"modMaxKw":16.6},{"id":"viessmann_250a_a08","brand":"Viessmann","model":"Vitocal 250-A / 252-A (A08)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":8.0,"modMinKw":2.1,"modMaxKw":8.0},{"id":"viessmann_250a_a10","brand":"Viessmann","model":"Vitocal 250-A / 252-A (A10)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":10.0,"modMinKw":2.6,"modMaxKw":9.7},{"id":"viessmann_250a_a13","brand":"Viessmann","model":"Vitocal 250-A / 252-A (A13)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":13.0,"modMinKw":2.6,"modMaxKw":13.4},{"id":"viessmann_250a_a16","brand":"Viessmann","model":"Vitocal 250-A / 252-A (A16)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":16.0,"modMinKw":3.6,"modMaxKw":14.9},{"id":"bosch_5800i_4","brand":"Bosch / Buderus","model":"Compress 5800i/6800i AW 4 (WLW186i-4)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":4.0,"modMinKw":1.5,"modMaxKw":4.5},{"id":"bosch_5800i_5","brand":"Bosch / Buderus","model":"Compress 5800i/6800i AW 5 (WLW186i-5)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":5.0,"modMinKw":1.7,"modMaxKw":5.5},{"id":"bosch_5800i_7","brand":"Bosch / Buderus","model":"Compress 5800i/6800i AW 7 (WLW186i-7)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":7.0,"modMinKw":2.0,"modMaxKw":7.0},{"id":"bosch_5800i_10","brand":"Bosch / Buderus","model":"Compress 5800i/6800i AW 10 (WLW186i-10)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":10.0,"modMinKw":2.8,"modMaxKw":10.0},{"id":"bosch_5800i_12","brand":"Bosch / Buderus","model":"Compress 5800i/6800i AW 12 (WLW186i-12)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.0,"modMinKw":3.1,"modMaxKw":12.0},{"id":"daikin_a3_mt_8","brand":"Daikin","model":"Altherma 3 H MT (8 kW)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":8.0,"modMinKw":2.4,"modMaxKw":8.0},{"id":"daikin_a3_mt_10","brand":"Daikin","model":"Altherma 3 H MT (10 kW)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":10.0,"modMinKw":2.7,"modMaxKw":10.0},{"id":"daikin_a3_ht_14","brand":"Daikin","model":"Altherma 3 H HT (14 kW)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":14.0,"modMinKw":3.5,"modMaxKw":14.0},{"id":"daikin_a4_8","brand":"Daikin","model":"Altherma 4 H (8 kW)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":8.0,"modMinKw":2.0,"modMaxKw":8.0},{"id":"daikin_a4_10","brand":"Daikin","model":"Altherma 4 H (10 kW)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":10.0,"modMinKw":2.4,"modMaxKw":10.0},{"id":"daikin_a4_12","brand":"Daikin","model":"Altherma 4 H (12 kW)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.0,"modMinKw":2.8,"modMaxKw":12.0},{"id":"midea_arctic_4","brand":"Midea","model":"M-Thermal Arctic 4 kW (R290)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":4.0,"modMinKw":1.6,"modMaxKw":4.3},{"id":"midea_arctic_6","brand":"Midea","model":"M-Thermal Arctic 6 kW (R290)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":6.0,"modMinKw":1.9,"modMaxKw":6.3},{"id":"midea_arctic_8","brand":"Midea","model":"M-Thermal Arctic 8 kW (R290)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":8.0,"modMinKw":2.3,"modMaxKw":8.4},{"id":"midea_arctic_10","brand":"Midea","model":"M-Thermal Arctic 10 kW (R290)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":10.0,"modMinKw":2.7,"modMaxKw":10.0},{"id":"midea_arctic_12","brand":"Midea","model":"M-Thermal Arctic 12 kW (R290)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.0,"modMinKw":3.2,"modMaxKw":12.1},{"id":"midea_arctic_14","brand":"Midea","model":"M-Thermal Arctic 14 kW (R290)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":14.0,"modMinKw":3.6,"modMaxKw":14.5},{"id":"midea_arctic_16","brand":"Midea","model":"M-Thermal Arctic 16 kW (R290)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":16.0,"modMinKw":4.0,"modMaxKw":16.0},{"id":"midea_arctic_mhc_4_r32","brand":"Midea","model":"M-Thermal Arctic MHC 4 kW (R32)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":4.0,"modMinKw":null,"modMaxKw":null},{"id":"midea_arctic_mhc_6_r32","brand":"Midea","model":"M-Thermal Arctic MHC 6 kW (R32)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":6.0,"modMinKw":null,"modMaxKw":null},{"id":"midea_arctic_mhc_8_r32","brand":"Midea","model":"M-Thermal Arctic MHC 8 kW (R32)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":8.0,"modMinKw":null,"modMaxKw":null},{"id":"midea_arctic_mhc_10_r32","brand":"Midea","model":"M-Thermal Arctic MHC 10 kW (R32)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":10.0,"modMinKw":null,"modMaxKw":null},{"id":"midea_arctic_mhc_12_r32","brand":"Midea","model":"M-Thermal Arctic MHC 12 kW (R32)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":12.0,"modMinKw":null,"modMaxKw":null},{"id":"midea_arctic_mhc_14_r32","brand":"Midea","model":"M-Thermal Arctic MHC 14 kW (R32)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":14.0,"modMinKw":null,"modMaxKw":null},{"id":"midea_arctic_mhc_16_r32","brand":"Midea","model":"M-Thermal Arctic MHC 16 kW (R32)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":16.0,"modMinKw":null,"modMaxKw":null},{"id":"midea_nature_8","brand":"Midea","model":"M-Thermal Nature 8 kW (R290)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":8.0,"modMinKw":2.2,"modMaxKw":8.5},{"id":"midea_nature_12","brand":"Midea","model":"M-Thermal Nature 12 kW (R290)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.0,"modMinKw":3.0,"modMaxKw":12.0},{"id":"midea_nature_16","brand":"Midea","model":"M-Thermal Nature 16 kW (R290)","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":16.0,"modMinKw":3.8,"modMaxKw":16.0},{"id":"midea_split_8","brand":"Midea","model":"M-Thermal Split 8 kW (R32)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":8.0,"modMinKw":2.4,"modMaxKw":8.2},{"id":"midea_split_10","brand":"Midea","model":"M-Thermal Split 10 kW (R32)","wpTyp":"LWWP","kaeltemittel":"R32","nennKw":10.0,"modMinKw":2.8,"modMaxKw":10.0},{"id":"nibe_s2125_8","brand":"NIBE","model":"S2125-8","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":8.0,"modMinKw":1.8,"modMaxKw":6.6},{"id":"nibe_s2125_12","brand":"NIBE","model":"S2125-12","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.0,"modMinKw":2.4,"modMaxKw":9.5},{"id":"nibe_f2120_12","brand":"NIBE","model":"F2120-8 / 12","wpTyp":"LWWP","kaeltemittel":"R410A","nennKw":10.0,"modMinKw":2.5,"modMaxKw":10.0},{"id":"nibe_s1155_6","brand":"NIBE","model":"S1155-6 / S1255-6 (Sole)","wpTyp":"SWWP","kaeltemittel":"R407C","nennKw":6.0,"modMinKw":1.5,"modMaxKw":6.0},{"id":"nibe_s1155_12","brand":"NIBE","model":"S1155-12 / S1255-12 (Sole)","wpTyp":"SWWP","kaeltemittel":"R407C","nennKw":12.0,"modMinKw":3.0,"modMaxKw":12.0},{"id":"nibe_s1156_8","brand":"NIBE","model":"S1156-8 / S1256-8 (Sole)","wpTyp":"SWWP","kaeltemittel":"R454B","nennKw":8.0,"modMinKw":1.5,"modMaxKw":8.0},{"id":"stiebel_wpla_05","brand":"Stiebel Eltron","model":"WPL-A 05 HK 230 Plus","wpTyp":"LWWP","kaeltemittel":"R454C","nennKw":5.0,"modMinKw":1.9,"modMaxKw":5.3},{"id":"stiebel_wpla_07","brand":"Stiebel Eltron","model":"WPL-A 07 HK 230 Plus","wpTyp":"LWWP","kaeltemittel":"R454C","nennKw":7.0,"modMinKw":2.1,"modMaxKw":7.0},{"id":"stiebel_wpla_10","brand":"Stiebel Eltron","model":"WPL-A 10 HK 230 Plus","wpTyp":"LWWP","kaeltemittel":"R454C","nennKw":10.0,"modMinKw":3.0,"modMaxKw":10.0},{"id":"stiebel_wpla_13","brand":"Stiebel Eltron","model":"WPL-A 13 HK 400 Plus","wpTyp":"LWWP","kaeltemittel":"R454C","nennKw":13.0,"modMinKw":3.6,"modMaxKw":13.0},{"id":"lg_therma_v_7","brand":"LG","model":"Therma V R290 Monobloc 7 kW","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":7.0,"modMinKw":2.0,"modMaxKw":7.0},{"id":"lg_therma_v_9","brand":"LG","model":"Therma V R290 Monobloc 9 kW","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":9.0,"modMinKw":2.2,"modMaxKw":9.0},{"id":"lg_therma_v_12","brand":"LG","model":"Therma V R290 Monobloc 12 kW","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.0,"modMinKw":2.8,"modMaxKw":12.0},{"id":"lg_therma_v_14","brand":"LG","model":"Therma V R290 Monobloc 14 kW","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":14.0,"modMinKw":3.2,"modMaxKw":14.0},{"id":"lg_therma_v_16","brand":"LG","model":"Therma V R290 Monobloc 16 kW","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":16.0,"modMinKw":3.6,"modMaxKw":16.0},{"id":"samsung_ehs_5","brand":"Samsung","model":"EHS Mono R290 5 kW","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":5.0,"modMinKw":1.7,"modMaxKw":5.0},{"id":"samsung_ehs_8","brand":"Samsung","model":"EHS Mono R290 8 kW","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":8.0,"modMinKw":2.2,"modMaxKw":8.0},{"id":"samsung_ehs_12","brand":"Samsung","model":"EHS Mono R290 12 kW","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.0,"modMinKw":3.0,"modMaxKw":12.0},{"id":"samsung_ehs_16","brand":"Samsung","model":"EHS Mono R290 16 kW","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":16.0,"modMinKw":3.8,"modMaxKw":16.0},{"id":"ovum_ac208p","brand":"Ovum","model":"AC208P","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":8.0,"modMinKw":1.8,"modMaxKw":8.0},{"id":"ovum_ac312p","brand":"Ovum","model":"AC312P","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":12.0,"modMinKw":2.5,"modMaxKw":12.0},{"id":"ovum_ac417p","brand":"Ovum","model":"AC417P","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":17.0,"modMinKw":3.5,"modMaxKw":17.0},{"id":"weishaupt_wab_8","brand":"Weishaupt","model":"Aeroblock WAB 8","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":8.0,"modMinKw":2.0,"modMaxKw":8.0},{"id":"weishaupt_wab_11","brand":"Weishaupt","model":"Aeroblock WAB 11","wpTyp":"LWWP","kaeltemittel":"R290","nennKw":11.0,"modMinKw":2.8,"modMaxKw":11.0},{"id":"weishaupt_wbb_12","brand":"Weishaupt","model":"Biblock WBB 12","wpTyp":"LWWP","kaeltemittel":"R410A","nennKw":12.0,"modMinKw":3.0,"modMaxKw":10.0},{"id":"weishaupt_wgb_8","brand":"Weishaupt","model":"Geoblock WGB 8 (Sole)","wpTyp":"SWWP","kaeltemittel":"R410A","nennKw":8.0,"modMinKw":2.0,"modMaxKw":8.0}];
let _wpModelsCache = { ts: 0, list: FALLBACK_WP_MODELS, promise: null };

async function loadWpModels(modelsUrl = DEFAULT_MODELS_URL) {
  if (Date.now() - _wpModelsCache.ts < MODELS_CACHE_TTL_MS && _wpModelsCache.ts > 0) {
    return _wpModelsCache.list;
  }
  if (_wpModelsCache.promise) return _wpModelsCache.promise;
  _wpModelsCache.promise = (async () => {
    try {
      const res = await fetch(modelsUrl, { method: "GET", cache: "default" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      const list = Array.isArray(data) ? data : (Array.isArray(data?.models) ? data.models : null);
      if (list && list.length > 0) {
        _wpModelsCache.list = list;
        _wpModelsCache.ts = Date.now();
      }
    } catch (_) {
      // Fallback bleibt aktiv
    } finally {
      _wpModelsCache.promise = null;
    }
    return _wpModelsCache.list;
  })();
  return _wpModelsCache.promise;
}

function formatModelSpecs(m) {
  if (!m) return "";
  const parts = [];
  if (Number.isFinite(Number(m.nennKw))) parts.push(`Nennleistung: ${fmtNum(Number(m.nennKw), 1)} kW`);
  if (Number.isFinite(Number(m.modMinKw)) && Number.isFinite(Number(m.modMaxKw))) {
    parts.push(`Modulation: ${fmtNum(Number(m.modMinKw), 1)}–${fmtNum(Number(m.modMaxKw), 1)} kW`);
  }
  if (m.kaeltemittel) parts.push(m.kaeltemittel);
  return parts.join(" · ");
}

function computeCarnotEta({ typ, wpTyp, azHeizen, azGesamt, aussenTemp, quellTemp, vlTemp }) {
  const tNorm = String(typ || "").trim().toUpperCase();
  if (tNorm !== "TAZ" && tNorm !== "WAZ") return null;
  const wp = String(wpTyp || "LWWP").toUpperCase();
  const isBrineOrWater = wp === "SWWP" || wp === "WWWP";
  const isAir = wp === "LWWP" || wp === "LLWP";
  const tSource = isBrineOrWater ? quellTemp : (isAir ? aussenTemp : quellTemp);
  if (tSource === null || tSource === undefined || !Number.isFinite(tSource)) return null;
  if (vlTemp === null || vlTemp === undefined || !Number.isFinite(vlTemp)) return null;
  if (vlTemp <= tSource + 1.0 || tSource < -50 || vlTemp > 95) return null;
  const useHeizen = azHeizen !== null && azHeizen !== undefined && Number.isFinite(azHeizen) && azHeizen > 0;
  const cop = useHeizen ? azHeizen : azGesamt;
  if (cop === null || cop === undefined || !Number.isFinite(cop) || cop <= 0) return null;
  const carnotFactor = 1 - ((tSource + 273.15) / (vlTemp + 273.15));
  if (carnotFactor <= 0) return null;
  const etaPct = cop * carnotFactor * 100;
  if (etaPct < 10 || etaPct > 90) return null;
  return {
    eta: Math.round(etaPct * 10) / 10,
    basis: useHeizen ? "Heizen" : "Gesamt",
    tSource,
  };
}

function parseSingleDateUtc(str) {
  const s = String(str || "").trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  m = s.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (m) return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return null;
}

function parseGazStartUtc(str) {
  const s = String(str || "").trim();
  let m = s.match(/^(?:seit\s*)?(\d{4})-(\d{2})(?:-(\d{2}))?$/i);
  if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, m[3] ? Number(m[3]) : 1);
  m = s.match(/^(?:seit\s*)?(\d{2})[./](\d{4})$/i);
  if (m) return Date.UTC(Number(m[2]), Number(m[1]) - 1, 1);
  m = s.match(/^(?:seit\s*)?(\d{2})\.(\d{2})\.(\d{4})$/i);
  if (m) return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return null;
}

function computeSpecificAreaMetrics({ typ, zeitraum, waermeGesamt, stromGesamt, flaeche, refDate }) {
  const typUp = String(typ || "MAZ").trim().toUpperCase();
  const hasArea = flaeche !== null && flaeche !== undefined && Number.isFinite(flaeche) && flaeche > 0;
  const rawWaerme = (hasArea && waermeGesamt !== null && waermeGesamt !== undefined && Number.isFinite(waermeGesamt) && waermeGesamt > 0)
    ? (waermeGesamt / flaeche) : null;
  const rawStrom = (hasArea && stromGesamt !== null && stromGesamt !== undefined && Number.isFinite(stromGesamt) && stromGesamt > 0)
    ? (stromGesamt / flaeche) : null;

  let isAnnual = false;
  let factor = 1;
  let prefix = "";
  let unit = "kWh/m²";
  let shortUnit = "kWh/m²";
  let subHint = hasArea ? `${flaeche} m²` : "";
  let days = null;
  let years = null;

  if (typUp === "JAZ") {
    isAnnual = true;
    unit = "kWh/(m²·a)";
    shortUnit = "kWh/(m²·a)";
    subHint = hasArea ? `${flaeche} m² (Jahr)` : "";
  } else if (typUp === "PAZ") {
    const mPaz = String(zeitraum || "").trim().match(/^(\d{4}-\d{2}-\d{2}|\d{2}\.\d{2}\.\d{4})\s*(?:\.\.|–|—|bis|\s-\s)\s*(\d{4}-\d{2}-\d{2}|\d{2}\.\d{2}\.\d{4})$/i);
    if (mPaz) {
      const t1 = parseSingleDateUtc(mPaz[1]);
      const t2 = parseSingleDateUtc(mPaz[2]);
      if (t1 !== null && t2 !== null && t2 >= t1) {
        days = Math.round((t2 - t1) / 86400000) + 1;
      }
    }
    if (days !== null && days >= 350 && days <= 380) {
      isAnnual = true;
      factor = 365 / days;
      unit = "kWh/(m²·a)";
      shortUnit = "kWh/(m²·a)";
      subHint = days === 365 ? `${flaeche} m² (365 d)` : `normiert auf 365 d (${days} d)`;
    } else {
      unit = "kWh/m² (Periode)";
      shortUnit = "kWh/m²";
      subHint = hasArea ? `${flaeche} m²${days ? ` (${days} d)` : ""}` : "";
    }
  } else if (typUp === "GAZ") {
    const ibnUtc = parseGazStartUtc(zeitraum);
    let refUtc = Date.now();
    if (refDate) {
      const rd = refDate instanceof Date ? refDate : new Date(refDate);
      if (!isNaN(rd.getTime())) {
        refUtc = Date.UTC(rd.getUTCFullYear(), rd.getUTCMonth(), rd.getUTCDate());
      }
    }
    if (ibnUtc !== null && refUtc > ibnUtc) {
      days = Math.round((refUtc - ibnUtc) / 86400000);
      years = days / 365.25;
    }
    if (days !== null && days >= 365 && years > 0) {
      isAnnual = true;
      factor = 1 / years;
      prefix = "Ø ";
      unit = "kWh/(m²·a)";
      shortUnit = "kWh/(m²·a)";
      subHint = hasArea ? `Ø über ${fmtNum(years, 1)} J. (${flaeche} m²)` : "";
    } else {
      unit = "kWh/m² (seit IBN)";
      shortUnit = "kWh/m²";
      subHint = hasArea ? `unter 12 Mon. (${flaeche} m²)` : "";
    }
  } else {
    const noun = typUp === "MAZ" ? "Monat" : (typUp === "WAZ" ? "Woche" : "Tag");
    unit = `kWh/m² (${noun})`;
    shortUnit = "kWh/m²";
    subHint = hasArea ? `${flaeche} m² (${noun})` : "";
  }

  const waerme = rawWaerme !== null ? rawWaerme * factor : null;
  const strom = rawStrom !== null ? rawStrom * factor : null;
  const formattedWaermeCompact = waerme !== null ? `${prefix}${fmtNum(waerme, 1)} ${shortUnit}` : "–";
  const formattedStromCompact = strom !== null ? `${prefix}${fmtNum(strom, 1)} ${shortUnit}` : "–";

  return {
    waerme,
    strom,
    rawWaerme,
    rawStrom,
    isAnnual,
    prefix,
    unit,
    shortUnit,
    subHint,
    days,
    years,
    formattedWaermeCompact,
    formattedStromCompact,
  };
}

function summarizeArchiveAreaMetrics(rows, activeType) {
  const t = String(activeType || "ALL").toUpperCase();
  const hasW = (r) => r.kwhProQm !== null && r.kwhProQm > 0;
  const hasS = (r) => r.stromProQm !== null && r.stromProQm > 0;
  const avg = (arr) => arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : null;

  const annualRows = rows.filter((r) => r.spezInfo && r.spezInfo.isAnnual);
  const nonAnnualRows = rows.filter((r) => !r.spezInfo || !r.spezInfo.isAnnual);

  if (t === "MAZ" || t === "WAZ" || t === "TAZ") {
    const noun = t === "MAZ" ? "Monat" : (t === "WAZ" ? "Woche" : "Tag");
    const wArr = rows.filter(hasW).map((r) => r.kwhProQm);
    const sArr = rows.filter(hasS).map((r) => r.stromProQm);
    return {
      stromLabel: "Ø Strom / m²",
      waermeLabel: "Ø Wärme / m²",
      unit: "kWh/m²",
      avgStrom: avg(sArr),
      avgWaerme: avg(wArr),
      stromSub: `${sArr.length} mit Fläche (${noun})`,
      waermeSub: `Spez. Wärme (${noun})`,
    };
  }

  if (t === "JAZ" || t === "PAZ" || t === "GAZ") {
    const wAnn = annualRows.filter(hasW).map((r) => r.kwhProQm);
    const sAnn = annualRows.filter(hasS).map((r) => r.stromProQm);
    if (wAnn.length > 0 || sAnn.length > 0 || t === "JAZ") {
      const subTag = t === "GAZ" ? "Anlagen ≥ 12 Mon." : (t === "PAZ" ? "12-Mon.-Perioden" : "mit Wohnfläche");
      return {
        stromLabel: "Ø Strom / m²·a",
        waermeLabel: "Ø Wärme / m²·a",
        unit: "kWh/(m²·a)",
        avgStrom: avg(sAnn),
        avgWaerme: avg(wAnn),
        stromSub: `${sAnn.length} ${subTag}`,
        waermeSub: `${wAnn.length} ${subTag}`,
      };
    }
    const subTag = t === "GAZ" ? "seit IBN (< 12 Mon.)" : "Periode";
    const wRaw = nonAnnualRows.filter(hasW).map((r) => r.kwhProQm);
    const sRaw = nonAnnualRows.filter(hasS).map((r) => r.stromProQm);
    return {
      stromLabel: "Ø Strom / m²",
      waermeLabel: "Ø Wärme / m²",
      unit: "kWh/m²",
      avgStrom: avg(sRaw),
      avgWaerme: avg(wRaw),
      stromSub: `${sRaw.length} (${subTag})`,
      waermeSub: `Spez. Wärme (${subTag})`,
    };
  }

  const wAnn = annualRows.filter(hasW).map((r) => r.kwhProQm);
  const sAnn = annualRows.filter(hasS).map((r) => r.stromProQm);
  return {
    stromLabel: "Ø Strom / m²·a",
    waermeLabel: "Ø Wärme / m²·a",
    unit: "kWh/(m²·a)",
    avgStrom: avg(sAnn),
    avgWaerme: avg(wAnn),
    stromSub: sAnn.length ? `${sAnn.length} Jahreswerte (JAZ/PAZ/GAZ)` : "Typ einzeln wählen",
    waermeSub: wAnn.length ? `${wAnn.length} Jahreswerte (JAZ/PAZ/GAZ)` : "Typ einzeln wählen",
  };
}

const ARCHIVE_CACHE_TTL_MS = 10 * 60 * 1000;
const STATS_CACHE_CURRENT_TTL_MS = 60 * 1000;
const STATS_CACHE_PAST_TTL_MS = 15 * 60 * 1000;
const THEME_STORAGE_KEY = "wp_statistik_card_theme_v1";

const PERIOD_TYPES = [
  { key: "TAZ", label: "TAZ", full: "Tagesarbeitszahl" },
  { key: "WAZ", label: "WAZ", full: "Wochenarbeitszahl" },
  { key: "MAZ", label: "MAZ", full: "Monatsarbeitszahl" },
  { key: "JAZ", label: "JAZ", full: "Jahresarbeitszahl" },
  { key: "PAZ", label: "PAZ", full: "Perioden-AZ" },
  { key: "GAZ", label: "GAZ", full: "Gesamt-AZ (seit IBN)" },
];

const WP_TYPEN = ["LWWP", "SWWP", "WWWP", "LLWP", "BWWP"];
const VERTEILUNGEN = [
  "Heizkörper (HK)",
  "Fußbodenheizung (FBH)",
  "Mix (HK + FBH)",
  "Wand-/Deckenheizung",
  "Luft (Split)",
];
const MESSMETHODEN = [
  { value: "extern", label: "Externer WMZ + Stromzähler" },
  { value: "mix", label: "Mix (ext. Stromzähler + int. Wärme)" },
  { value: "intern", label: "Interne WP-Sensoren" },
];
const FOREN_LISTE = [
  "Photovoltaikforum",
  "Wärmepumpenforum",
  "HTD Forum",
  "Akkudoktor",
  "Heizungsforum",
  "Energiesparhaus.at",
  "Hausbau-Forum",
  "simon42 / HA-Community",
  "ioBroker Forum",
];
const ZUHEIZUNG_OPTIONEN = [
  "Kachelofen / Holzofen",
  "Klimaanlage (Split)",
  "Heizstab",
  "Gas / Öl Hybrid",
  "Solarthermie",
];

const MONTHS_DE = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];
const MONTHS_SHORT = [
  "Jan", "Feb", "Mär", "Apr", "Mai", "Jun",
  "Jul", "Aug", "Sep", "Okt", "Nov", "Dez",
];

const SENSOR_FIELDS = [
  { key: "strom_heizen", label: "Strom Heizen (kWh)", group: "split" },
  { key: "waerme_heizen", label: "Wärme Heizen (kWh)", group: "split" },
  { key: "strom_ww", label: "Strom Warmwasser (kWh)", group: "split" },
  { key: "waerme_ww", label: "Wärme Warmwasser (kWh)", group: "split" },
  { key: "strom_gesamt", label: "Strom Gesamt (kWh, alternativ)", group: "total" },
  { key: "waerme_gesamt", label: "Wärme Gesamt (kWh, alternativ)", group: "total" },
  { key: "aussen_temp", label: "Ø Außentemperatur (°C)", group: "opt" },
  { key: "min_at", label: "Min. Außentemperatur (°C)", group: "opt" },
  { key: "max_at", label: "Max. Außentemperatur (°C)", group: "opt" },
  { key: "vl_temp", label: "Ø Vorlauf (°C)", group: "opt" },
  { key: "rl_temp", label: "Ø Rücklauf (°C)", group: "opt" },
  { key: "raum_temp", label: "Ø Raumtemperatur (°C)", group: "opt" },
  { key: "quell_temp", label: "Ø Quelltemperatur (°C, Sole/Brunnen)", group: "opt" },
  { key: "takte", label: "Kompressorstarts / Takte", group: "opt" },
  { key: "abtauungen", label: "Abtauzyklen", group: "opt" },
  { key: "zeitraum_entity", label: "Zeitraum-Sensor (optional)", group: "meta" },
];

const BASE_SENSOR_FIELDS = [
  { key: "strom_heizen", label: "Strom Heizen – Gesamtzähler (kWh)", group: "split", kind: "energy" },
  { key: "waerme_heizen", label: "Wärme / Umweltertrag Heizen – Gesamtzähler (kWh)", group: "split", kind: "energy" },
  { key: "strom_ww", label: "Strom Warmwasser – Gesamtzähler (kWh)", group: "split", kind: "energy" },
  { key: "waerme_ww", label: "Wärme / Umweltertrag WW – Gesamtzähler (kWh)", group: "split", kind: "energy" },
  { key: "strom_gesamt", label: "Strom Gesamt – Gesamtzähler (kWh, alternativ)", group: "total", kind: "energy" },
  { key: "waerme_gesamt", label: "Wärme / Umweltertrag Gesamt (kWh, alternativ)", group: "total", kind: "energy" },
  { key: "aussen_temp", label: "Außentemperatur (°C → Ø, Min & Max auto)", group: "opt", kind: "temp_minmax" },
  { key: "vl_temp", label: "Vorlauftemperatur (°C → Ø auto)", group: "opt", kind: "temp" },
  { key: "rl_temp", label: "Rücklauftemperatur (°C → Ø auto)", group: "opt", kind: "temp" },
  { key: "raum_temp", label: "Raumtemperatur (°C → Ø auto)", group: "opt", kind: "temp" },
  { key: "quell_temp", label: "Quelltemperatur Sole/Brunnen (°C → Ø auto)", group: "opt", kind: "temp" },
  { key: "takte", label: "Kompressorstarts – Gesamtzähler", group: "opt", kind: "counter" },
  { key: "abtauungen", label: "Abtauzyklen – Gesamtzähler", group: "opt", kind: "counter" },
];

// Zuordnung von Karten-Feld -> moegliche Attributnamen in einem Snapshot-Sensor
const SNAPSHOT_ATTR_MAP = {
  zeitraum_entity: ["zeitraum", "period", "datum"],
  strom_heizen: ["strom_heizen", "stromHeizen"],
  waerme_heizen: ["waerme_heizen", "waermeHeizen"],
  strom_ww: ["strom_ww", "stromWW"],
  waerme_ww: ["waerme_ww", "waermeWW"],
  strom_gesamt: ["strom_gesamt", "strom_ges", "stromGesamt"],
  waerme_gesamt: ["waerme_gesamt", "waerme_ges", "waermeGesamt"],
  aussen_temp: ["aussen_temp", "aussenTemp", "at_mittel"],
  min_at: ["min_at", "minAt"],
  max_at: ["max_at", "maxAt"],
  vl_temp: ["vl_temp", "vlTemp"],
  rl_temp: ["rl_temp", "rlTemp"],
  raum_temp: ["raum_temp", "raumTemp"],
  quell_temp: ["quell_temp", "quellTemp", "sole_temp"],
  takte: ["takte", "starts"],
  abtauungen: ["abtauungen", "defrosts"],
};

// Gemeinsamer Archiv-Cache pro API-URL (schont Apps Script bei mehreren Karten)
const _sharedArchiveCache = new Map();


const DE_PLZ2_COORDS = {
  "01":[295,212],"02":[318,205],"03":[312,182],"04":[268,204],"06":[248,195],"07":[246,224],"08":[258,232],"09":[274,225],
  "10":[288,152],"12":[292,158],"13":[286,144],"14":[274,158],"15":[308,162],"16":[286,132],"17":[286,102],"18":[254,84],"19":[232,110],
  "20":[196,106],"21":[194,118],"22":[200,98],"23":[216,88],"24":[186,66],"25":[166,72],"26":[132,108],"27":[162,112],"28":[162,124],"29":[206,138],
  "30":[186,154],"31":[184,164],"32":[156,164],"33":[154,176],"34":[176,198],"35":[162,222],"36":[192,216],"37":[198,186],"38":[216,162],"39":[238,164],
  "40":[108,194],"41":[98,202],"42":[118,196],"44":[124,184],"45":[114,184],"46":[106,174],"47":[98,186],"48":[126,156],"49":[136,142],
  "50":[104,214],"51":[116,212],"52":[90,218],"53":[112,226],"54":[96,252],"55":[134,252],"56":[122,236],"57":[136,212],"58":[128,196],"59":[142,184],
  "60":[154,244],"61":[152,236],"63":[166,246],"64":[154,256],"65":[142,242],"66":[114,274],"67":[140,268],"68":[152,272],"69":[160,272],
  "70":[168,302],"71":[160,302],"72":[162,318],"73":[182,302],"74":[172,286],"75":[152,296],"76":[144,292],"77":[136,316],"78":[154,334],"79":[134,338],
  "80":[226,334],"81":[228,338],"82":[220,348],"83":[246,346],"84":[248,324],"85":[232,322],"86":[204,324],"87":[194,346],"88":[176,338],"89":[188,316],
  "90":[214,272],"91":[206,276],"92":[238,274],"93":[242,294],"94":[264,306],"95":[232,248],"96":[212,246],"97":[186,254],"98":[216,226],"99":[224,208]
};
const COUNTRY_FALLBACK_COORDS = {
  AT: { x: 295, y: 365, label: "Österreich (AT)" },
  CH: { x: 145, y: 378, label: "Schweiz (CH)" }
};

function parseDachPlzFromRegion(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  if (/\b(at|a)[-\s]?\d{4}\b/i.test(s) || /(österreich|austria|wien|linz|graz|salzburg|tirol|vorarlberg|kärnten|steiermark)/i.test(s)) {
    return { key: "AT", label: "Österreich (AT)", x: COUNTRY_FALLBACK_COORDS.AT.x, y: COUNTRY_FALLBACK_COORDS.AT.y };
  }
  if (/\bch[-\s]?\d{4}\b/i.test(s) || /(schweiz|switzerland|zürich|bern|basel|luzern|aargau|st\.?\s*gallen)/i.test(s)) {
    return { key: "CH", label: "Schweiz (CH)", x: COUNTRY_FALLBACK_COORDS.CH.x, y: COUNTRY_FALLBACK_COORDS.CH.y };
  }
  const m4 = s.match(/(?:^|\D)(\d{4})(?:\D|$)/);
  if (m4 && !/\d{5}/.test(s)) {
    return { key: "AT", label: "AT / CH (4-stellig)", x: COUNTRY_FALLBACK_COORDS.AT.x, y: COUNTRY_FALLBACK_COORDS.AT.y };
  }
  const mDe = s.match(/(?:^|\D)(\d{2})(?:\d{0,3}|x{1,3}|X{1,3}|\*{1,3})(?:\D|$)/);
  if (mDe) {
    const p2 = mDe[1];
    const coords = DE_PLZ2_COORDS[p2];
    if (coords) return { key: "DE-" + p2, label: "PLZ " + p2 + "xxx (DE)", x: coords[0], y: coords[1] };
  }
  return null;
}

function archiveQuantile(sortedValues, q) {
  if (!sortedValues.length) return null;
  if (sortedValues.length === 1) return sortedValues[0];
  const pos = (sortedValues.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  return sortedValues[base + 1] !== undefined
    ? sortedValues[base] + rest * (sortedValues[base + 1] - sortedValues[base])
    : sortedValues[base];
}


// ---- Hilfsfunktionen ----

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseHaNumber(raw) {
  if (raw === null || raw === undefined) return { ok: false, invalid: false, value: null };
  const s = String(raw).trim();
  if (!s) return { ok: false, invalid: false, value: null };
  const low = s.toLowerCase();
  if (["unavailable", "unknown", "none", "nan", "null", "inf", "-inf"].includes(low)) {
    return { ok: false, invalid: true, value: null, raw: s };
  }
  const cleaned = s.replace(/\s*(kwh|mwh|wh|°c|c|m²|m2|%)$/i, "").replace(",", ".");
  const n = Number(cleaned);
  if (!Number.isFinite(n)) {
    return { ok: false, invalid: true, value: null, raw: s };
  }
  return { ok: true, invalid: false, value: n };
}

function parseArchiveNum(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim();
  if (!s) return null;
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function fmtNum(val, decimals = 1) {
  if (val === null || val === undefined || !Number.isFinite(val)) return "–";
  return val.toLocaleString("de-DE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function roundNum(val, decimals = 2) {
  if (val === null || val === undefined || !Number.isFinite(val)) return "";
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

function getEffectiveCardWidth(cfg) {
  const explicit = Number(cfg?.card_width);
  if (Number.isFinite(explicit) && explicit >= 1 && explicit <= 4) {
    return Math.round(explicit);
  }
  const gridCols = Number(cfg?.grid_options?.columns);
  if (Number.isFinite(gridCols) && gridCols > 0) {
    return Math.max(1, Math.min(4, Math.round(gridCols / 12)));
  }
  return cfg?.layout_mode === "side_by_side" ? 2 : 1;
}

function resolveSensorMode(cfg) {
  if (cfg?.sensor_mode === "base" || cfg?.sensor_mode === "periods") {
    return cfg.sensor_mode;
  }
  // Rueckwaertskompatibel: Bestehende Konfigurationen mit periods behalten "periods"
  const hasBase = BASE_SENSOR_FIELDS.some((f) => Boolean(cfg?.base_sensors?.[f.key] && String(cfg.base_sensors[f.key]).trim()));
  if (hasBase) return "base";
  const hasPeriods = PERIOD_TYPES.some((p) => {
    const pc = cfg?.periods?.[p.key] || cfg?.periods?.[p.key.toLowerCase()];
    const ppc = cfg?.periods_previous?.[p.key] || cfg?.periods_previous?.[p.key.toLowerCase()];
    const c1 = pc && SENSOR_FIELDS.some((f) => Boolean(pc[f.key] && String(pc[f.key]).trim()));
    const c2 = ppc && (Boolean(ppc.snapshot_entity) || SENSOR_FIELDS.some((f) => Boolean(ppc[f.key] && String(ppc[f.key]).trim())));
    return c1 || c2;
  });
  return hasPeriods ? "periods" : "base";
}

function readStoredTheme() {
  try {
    const v = window.localStorage?.getItem(THEME_STORAGE_KEY);
    if (v === "dark" || v === "light") return v;
  } catch (_) {}
  return null;
}

function writeStoredTheme(mode) {
  try {
    if (mode === "dark" || mode === "light") {
      window.localStorage?.setItem(THEME_STORAGE_KEY, mode);
    } else {
      window.localStorage?.removeItem(THEME_STORAGE_KEY);
    }
  } catch (_) {}
}

function getAzStyle(az) {
  if (az === null || az === undefined || !Number.isFinite(az)) {
    return {
      color: "#64748b", darkColor: "#94a3b8",
      bg: "#f8fafc", darkBg: "rgba(100,116,139,0.16)",
      border: "#cbd5e1", darkBorder: "rgba(148,163,184,0.35)",
      label: "Keine Daten", ratio: 0,
    };
  }
  const ratio = Math.max(0.1, Math.min(1, (az - 2.0) / 3.2));
  if (az >= 4.5) return {
    color: "#1d4ed8", darkColor: "#60a5fa",
    bg: "#eff6ff", darkBg: "rgba(37,99,235,0.18)",
    border: "#93c5fd", darkBorder: "rgba(96,165,250,0.45)",
    label: "Hervorragend", ratio,
  };
  if (az >= 4.0) return {
    color: "#15803d", darkColor: "#4ade80",
    bg: "#f0fdf4", darkBg: "rgba(22,163,74,0.18)",
    border: "#86efac", darkBorder: "rgba(74,222,128,0.45)",
    label: "Sehr gut", ratio,
  };
  if (az >= 3.5) return {
    color: "#a16207", darkColor: "#facc15",
    bg: "#fefce8", darkBg: "rgba(202,138,4,0.18)",
    border: "#fde047", darkBorder: "rgba(250,204,21,0.45)",
    label: "Gut", ratio,
  };
  if (az >= 3.0) return {
    color: "#c2410c", darkColor: "#fb923c",
    bg: "#fff7ed", darkBg: "rgba(234,88,12,0.18)",
    border: "#fdba74", darkBorder: "rgba(251,146,60,0.45)",
    label: "Befriedigend", ratio,
  };
  return {
    color: "#b91c1c", darkColor: "#f87171",
    bg: "#fef2f2", darkBg: "rgba(220,38,38,0.18)",
    border: "#fca5a5", darkBorder: "rgba(248,113,113,0.45)",
    label: "Optimierungsbedarf", ratio,
  };
}

function getISOWeekInfo(dateObj) {
  const d = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return { year: d.getUTCFullYear(), week: weekNo };
}

function getIsoWeekRangeText(year, week) {
  if (!year || !week) return "";
  const simple = new Date(Date.UTC(year, 0, 1 + (week - 1) * 7));
  const dow = simple.getUTCDay();
  const monday = new Date(simple);
  if (dow <= 4) monday.setUTCDate(simple.getUTCDate() - simple.getUTCDay() + 1);
  else monday.setUTCDate(simple.getUTCDate() + 8 - simple.getUTCDay());
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  const fmt = (dt) => `${String(dt.getUTCDate()).padStart(2, "0")}.${String(dt.getUTCMonth() + 1).padStart(2, "0")}.`;
  return `${fmt(monday)}–${fmt(sunday)}`;
}

function fmtIsoDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatGazSince(ibnDatum) {
  const s = String(ibnDatum || "").trim();
  const mIso = s.match(/^(?:seit\s*)?(\d{4})-(\d{2})/i);
  if (mIso) return `seit ${mIso[2]}/${mIso[1]}`;
  const mDe = s.match(/^(?:seit\s*)?(\d{2})[./](\d{4})$/i);
  if (mDe) return `seit ${mDe[1]}/${mDe[2]}`;
  return s || "seit IBN";
}

function computePeriodWindow(typ, offset = -1, pazStartMonth = 5, ibnDatum = "") {
  const now = new Date();
  const off = Math.min(0, Math.round(Number(offset) || 0));
  const startMonth = Math.max(1, Math.min(12, Math.round(Number(pazStartMonth) || 5)));

  let start, endExclusive, zeitraum, granularity;

  if (typ === "GAZ") {
    const mIso = String(ibnDatum || "").trim().match(/^(\d{4})-(\d{2})/);
    const startY = mIso ? Number(mIso[1]) : now.getFullYear() - 1;
    const startM = mIso ? Number(mIso[2]) - 1 : 0;
    start = new Date(startY, startM, 1, 0, 0, 0, 0);
    endExclusive = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    zeitraum = formatGazSince(ibnDatum);
    granularity = "month";
    return { start, endExclusive, queryEnd: now, zeitraum, granularity, isOngoing: true, offset: 0 };
  } else if (typ === "TAZ") {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + off, 0, 0, 0, 0);
    endExclusive = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1, 0, 0, 0, 0);
    zeitraum = fmtIsoDate(start);
    granularity = "hour";
  } else if (typ === "WAZ") {
    const dow = now.getDay(); // 0=So..6=Sa
    const daysSinceMon = (dow + 6) % 7;
    const currMon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMon, 0, 0, 0, 0);
    start = new Date(currMon.getFullYear(), currMon.getMonth(), currMon.getDate() + off * 7, 0, 0, 0, 0);
    endExclusive = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7, 0, 0, 0, 0);
    const info = getISOWeekInfo(start);
    zeitraum = `${info.year}-KW${String(info.week).padStart(2, "0")}`;
    granularity = "hour";
  } else if (typ === "MAZ") {
    start = new Date(now.getFullYear(), now.getMonth() + off, 1, 0, 0, 0, 0);
    endExclusive = new Date(start.getFullYear(), start.getMonth() + 1, 1, 0, 0, 0, 0);
    zeitraum = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
    granularity = "day";
  } else if (typ === "JAZ") {
    const y = now.getFullYear() + off;
    start = new Date(y, 0, 1, 0, 0, 0, 0);
    endExclusive = new Date(y + 1, 0, 1, 0, 0, 0, 0);
    zeitraum = String(y);
    granularity = "day";
  } else {
    // PAZ
    const baseStartY = (now.getMonth() + 1) >= startMonth ? now.getFullYear() : now.getFullYear() - 1;
    const startY = baseStartY + off;
    start = new Date(startY, startMonth - 1, 1, 0, 0, 0, 0);
    endExclusive = new Date(startY + 1, startMonth - 1, 1, 0, 0, 0, 0);
    const lastDay = new Date(endExclusive.getTime() - 1000);
    zeitraum = `${fmtIsoDate(start)} bis ${fmtIsoDate(lastDay)}`;
    granularity = "day";
  }

  const isOngoing = off === 0;
  // 1 Sekunde vor naechster Grenze, damit der Folge-Bucket nie mit eingelesen wird
  const queryEnd = isOngoing ? now : new Date(endExclusive.getTime() - 1000);

  return {
    start,
    endExclusive,
    queryEnd,
    zeitraum,
    granularity,
    isOngoing,
    offset: off,
  };
}

function computeDefaultPeriod(typ, mode = "previous", pazStartMonth = 5, ibnDatum = "") {
  return computePeriodWindow(typ, mode === "current" ? 0 : -1, pazStartMonth, ibnDatum).zeitraum;
}

function formatPeriodDisplay(typ, zeitraum, shortForm = false) {
  if (!zeitraum) return "–";
  const z = String(zeitraum).trim();
  if (typ === "MAZ" && /^\d{4}-\d{2}$/.test(z)) {
    const [y, m] = z.split("-");
    const mIdx = Number(m) - 1;
    const list = shortForm ? MONTHS_SHORT : MONTHS_DE;
    return `${list[mIdx] || m} ${y}`;
  }
  if (typ === "WAZ") {
    const m = z.match(/^(\d{4})-?(?:KW|W)(\d{1,2})$/i);
    if (m) {
      const y = Number(m[1]);
      const kw = Number(m[2]);
      if (shortForm) return `KW${String(kw).padStart(2, "0")}/${String(y).slice(-2)}`;
      const range = getIsoWeekRangeText(y, kw);
      return `KW ${String(kw).padStart(2, "0")}/${y} (${range})`;
    }
  }
  if (typ === "TAZ" && /^\d{4}-\d{2}-\d{2}$/.test(z)) {
    const [y, m, d] = z.split("-");
    return shortForm ? `${d}.${m}.` : `${d}.${m}.${y}`;
  }
  if (typ === "GAZ") {
    return formatGazSince(z);
  }
  return z;
}

// ---- HA-Langzeitstatistik-Auswertung ----

const REPORT_CATEGORIES = [
  "Sensoren / falsche Werte",
  "Anzeige / Layout",
  "Archiv / Senden",
  "Wunsch / Idee",
  "Sonstiges",
];

const ENERGY_FIELD_KEYS = new Set([
  "strom_heizen", "waerme_heizen", "strom_ww", "waerme_ww", "strom_gesamt", "waerme_gesamt",
]);

function isPowerSensorState(entityState) {
  if (!entityState) return false;
  const u = String(entityState.attributes?.unit_of_measurement || "").trim().toLowerCase();
  const dc = String(entityState.attributes?.device_class || "").trim().toLowerCase();
  if (dc === "power") return true;
  return ["w", "kw", "mw", "watt", "kilowatt", "megawatt"].includes(u);
}

function fmtShortDateMs(ms) {
  if (typeof ms !== "number" || !Number.isFinite(ms)) return "";
  const d = new Date(ms);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
}

function getEnergyScaleFactor(entityState) {
  const u = String(entityState?.attributes?.unit_of_measurement || "").trim().toLowerCase();
  if (u === "wh") return 0.001;
  if (u === "mwh") return 1000;
  return 1;
}

function extractCounterDelta(rows, entityState, isOngoingPeriod, isEnergy = true, prevRow = null) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return { value: null, glitchFixed: false };
  }

  let hasChange = false;
  let sumChange = 0;
  for (const r of rows) {
    if (typeof r.change === "number" && Number.isFinite(r.change)) {
      hasChange = true;
      sumChange += r.change;
    }
  }

  let delta = null;
  if (hasChange) {
    delta = sumChange;
  } else {
    const sums = rows.map((r) => r.sum).filter((v) => typeof v === "number" && Number.isFinite(v));
    if (sums.length >= 2) {
      delta = sums[sums.length - 1] - sums[0];
    } else if (sums.length === 1) {
      delta = 0;
    }
  }

  if (delta === null) {
    return { value: null, glitchFixed: false };
  }

  // Ausreisser-Schutz gegen alte HA-Recorder-Reset-Spruenge (z. B. kurzes Absacken bei ebusd-Neustart)
  let glitchFixed = false;
  let rawDeltaBeforeFix = delta;

  const stateSeries = [];
  if (prevRow && typeof prevRow.state === "number" && Number.isFinite(prevRow.state)) {
    stateSeries.push(prevRow.state);
  }
  for (const r of rows) {
    if (typeof r.state === "number" && Number.isFinite(r.state)) {
      stateSeries.push(r.state);
    }
  }

  let hadTrueZeroReset = false;
  for (let i = 1; i < stateSeries.length; i++) {
    const prevS = stateSeries[i - 1];
    const curS = stateSeries[i];
    if (prevS > 10 && curS >= 0 && curS < prevS * 0.1 && curS < 5) {
      hadTrueZeroReset = true;
      break;
    }
  }

  if (!hadTrueZeroReset && stateSeries.length >= 2) {
    const hasPrevBaseline = Boolean(prevRow && typeof prevRow.state === "number" && Number.isFinite(prevRow.state));
    const firstState = stateSeries[0];
    const lastState = stateSeries[stateSeries.length - 1];
    if (lastState >= firstState) {
      let stateDelta = lastState - firstState;
      if (!hasPrevBaseline) {
        const firstChg = (typeof rows[0]?.change === "number" && Number.isFinite(rows[0].change)) ? rows[0].change : 0;
        if (firstChg > 0 && firstChg <= Math.max(stateDelta * 0.5 + 15, 25)) {
          stateDelta += firstChg;
        }
      }
      const threshold = hasPrevBaseline
        ? Math.max(stateDelta * 1.5 + 10, stateDelta + 15)
        : Math.max(stateDelta * 2.0 + 25, stateDelta + 30);
      if (delta > threshold) {
        rawDeltaBeforeFix = delta;
        delta = stateDelta;
        glitchFixed = true;
      }
    }
  }

  // Laufende unvollstaendige Stunde bei aktuellem Zeitraum separat ermitteln (total_increasing & total)
  let liveTailRaw = 0;
  let hasLiveTail = false;
  const sc = String(entityState?.attributes?.state_class || "").trim().toLowerCase();
  if (isOngoingPeriod && entityState && (sc === "total_increasing" || sc === "total")) {
    const lastRow = rows[rows.length - 1];
    const curParsed = parseHaNumber(entityState.state);
    const nowMs = Date.now();
    if (
      curParsed.ok &&
      typeof lastRow?.state === "number" &&
      Number.isFinite(lastRow.state) &&
      curParsed.value >= lastRow.state &&
      typeof lastRow.end === "number" &&
      (nowMs - lastRow.end) >= 0 &&
      (nowMs - lastRow.end) < 2.5 * 3600 * 1000
    ) {
      liveTailRaw = curParsed.value - lastRow.state;
      hasLiveTail = true;
    }
  }

  const scale = isEnergy ? getEnergyScaleFactor(entityState) : 1;
  const baseValue = Math.max(0, delta * scale);
  const liveTail = Math.max(0, liveTailRaw * scale);
  return {
    value: Math.max(0, (delta + liveTailRaw) * scale),
    baseValue,
    liveTail,
    hasLiveTail,
    glitchFixed,
    rawValue: glitchFixed ? Math.max(0, rawDeltaBeforeFix * scale) : null,
  };
}

function extractTempStats(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return { mean: null, min: null, max: null };
  }
  let meanSum = 0;
  let meanWeight = 0;
  let minVal = Infinity;
  let maxVal = -Infinity;

  for (const r of rows) {
    const m = (typeof r.mean === "number" && Number.isFinite(r.mean))
      ? r.mean
      : ((typeof r.state === "number" && Number.isFinite(r.state)) ? r.state : null);
    if (m !== null) {
      const w = (typeof r.start === "number" && typeof r.end === "number" && r.end > r.start)
        ? (r.end - r.start)
        : 1;
      meanSum += m * w;
      meanWeight += w;
    }
    if (typeof r.min === "number" && Number.isFinite(r.min)) {
      if (r.min < minVal) minVal = r.min;
    } else if (m !== null && m < minVal) {
      minVal = m;
    }
    if (typeof r.max === "number" && Number.isFinite(r.max)) {
      if (r.max > maxVal) maxVal = r.max;
    } else if (m !== null && m > maxVal) {
      maxVal = m;
    }
  }

  return {
    mean: meanWeight > 0 ? meanSum / meanWeight : null,
    min: Number.isFinite(minVal) ? minVal : null,
    max: Number.isFinite(maxVal) ? maxVal : null,
  };
}

// Reiner JS-SHA-256-Fallback (wichtig fuer lokale HTTP-HA-Instanzen ohne crypto.subtle!)
function sha256PureJs(text) {
  const bytes = new TextEncoder().encode(String(text));
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const rrot = (v, n) => (v >>> n) | (v << (32 - n));
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rrot(w[i - 15], 7) ^ rrot(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rrot(w[i - 2], 17) ^ rrot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rrot(e, 6) ^ rrot(e, 11) ^ rrot(e, 25);
      const ch = (e & f) ^ ((~e) & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rrot(a, 2) ^ rrot(a, 13) ^ rrot(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e;
      e = (d + temp1) >>> 0;
      d = c; c = b; b = a;
      a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return Array.from(H).map((x) => x.toString(16).padStart(8, "0")).join("");
}

async function computeSha256(text) {
  const clean = String(text || "").trim();
  if (!clean) return "";
  try {
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      const data = new TextEncoder().encode(clean);
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
  } catch (_) {
    // Fallback auf reines JS
  }
  return sha256PureJs(clean);
}

// ============================================================================
// HAUPTKARTE: <wp-statistik-card>
// ============================================================================

class WpStatistikCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;

    this._view = "erfassen";
    this._themeOverride = readStoredTheme();

    // Erfassen-State
    this._activeType = "MAZ";
    this._periodMode = "previous";
    this._periodOffset = -1; // 0 = aktuell, -1 = vorherig, -2 = vorletzter ...
    this._editOpen = false;
    this._overrides = {};
    this._zuheizung = [];
    this._zuheizungHinweis = "";
    this._kommentar = "";
    this._confirmStep = false;
    this._confirmTimer = null;
    this._sending = false;
    this._feedback = null;

    // Problem-Melden-State
    this._reportOpen = false;
    this._reportCategory = REPORT_CATEGORIES[0];
    this._reportMessage = "";
    this._reportContact = "";
    this._reportIncludeDiag = true;
    this._reportSending = false;
    this._reportFeedback = null;

    // HA Langzeitstatistik-State (fuer Basis-Sensoren-Modus)
    this._statsCache = new Map();
    this._statsLoading = false;
    this._statsError = null;
    this._statsReqId = 0;
    this._statsData = null;
    this._statsLoadedKey = "";

    // Archiv-State
    this._archiveEntries = [];
    this._archiveLoaded = false;
    this._archiveLoading = false;
    this._archiveError = null;
    this._archiveScope = "community";
    this._archiveType = "MAZ";
    this._archiveSelectedPeriods = [];
    this._archiveInitDone = false;
    this._selectedEntryId = null;
    this._deleteConfirmId = null;
    this._deleteTimer = null;
    this._deletingId = null;
    this._archiveMsg = null;
    this._archivePlzFilter = "";
    this._archiveWpTypeFilter = "";
    this._archiveExternalOnly = false;
    this._archiveNoZuh = false;
    this._archiveDistributionFilter = "ALL";
    this._archiveMessFilter = "ALL";
    this._archiveForumFilter = "ALL";
    this._archiveSearch = "";
    this._archiveTazFrom = "";
    this._archiveTazTo = "";
    this._archiveExplorerY = "az";
    this._archiveExplorerX = "aussenTemp";
    this._archiveExplorerColor = "az";
    this._archiveExplorerTrend = true;

    this._lastStateSignature = "";
    this._rendered = false;
  }

  static getConfigElement() {
    return document.createElement("wp-statistik-card-editor");
  }

  static getStubConfig() {
    return {
      title: "WP-Statistik Community",
      sensor_mode: "base",
      layout_mode: "tabs",
      card_width: 1,
      theme_mode: "auto",
      default_type: "MAZ",
      default_period_mode: "previous",
      paz_start_month: 5,
      ibn_datum: "",
      umweltertrag_modus: false,
      show_unconfigured_tabs: false,
      show_archive_tab: true,
      nickname: "",
      wohngegend: "",
      foren: ["Photovoltaikforum"],
      forum_freitext: "",
      wp_typ: "LWWP",
      quelle: "",
      wp_preset_id: "",
      wp_modell: "",
      kaeltemittel: "",
      flaeche: "",
      gebaeude: "",
      verteilung: "Heizkörper (HK)",
      messmethode: "intern",
      pin: "",
      base_sensors: {
        strom_heizen: "",
        waerme_heizen: "",
        strom_ww: "",
        waerme_ww: "",
        aussen_temp: "",
      },
      periods: {},
      periods_previous: {},
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Konfiguration fehlt.");
    const prevThemeCfg = this._config?.theme_mode;
    const merged = {
      title: "WP-Statistik Community",
      api_url: DEFAULT_API_URL,
      tool_url: DEFAULT_TOOL_URL,
      layout_mode: "tabs",
      card_width: null,
      theme_mode: "auto",
      default_type: "MAZ",
      default_period_mode: "previous",
      paz_start_month: 5,
      ibn_datum: "",
      umweltertrag_modus: false,
      show_unconfigured_tabs: false,
      show_archive_tab: true,
      wp_typ: "LWWP",
      quelle: "",
      wp_preset_id: "",
      kaeltemittel: "",
      models_url: DEFAULT_MODELS_URL,
      verteilung: "Heizkörper (HK)",
      messmethode: "intern",
      foren: [],
      forum_freitext: "",
      base_sensors: {},
      periods: {},
      periods_previous: {},
      ...config,
    };
    merged.sensor_mode = resolveSensorMode(merged);
    this._config = merged;

    if (prevThemeCfg !== undefined && prevThemeCfg !== this._config.theme_mode) {
      this._themeOverride = null;
      writeStoredTheme(null);
    }

    const available = this._getVisibleTypes();
    const preferred = String(this._config.default_type || "MAZ").toUpperCase();
    this._activeType = available.includes(preferred) ? preferred : (available[0] || "MAZ");
    this._periodMode = this._config.default_period_mode === "current" ? "current" : "previous";
    this._periodOffset = this._periodMode === "current" ? 0 : -1;
    if (this._config.show_archive_tab === false && this._view === "archiv") {
      this._view = "erfassen";
    }
    this._lastStateSignature = "";
    this._statsLoadedKey = "";

    if (this._isBaseMode() && this._hass) {
      this._ensureBaseStatsLoaded(false);
    }
    if (this._isSideBySide() && !this._archiveLoaded && !this._archiveLoading) {
      this._loadArchive(false);
    } else {
      this._render();
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const sideBySide = this._isSideBySide();
    if (!sideBySide && this._view === "archiv") {
      if (!this._rendered) this._render();
      return;
    }
    if (this._isBaseMode()) {
      if (this._activeType === "GAZ") {
        const sig = this._computeSensorSignature();
        if (sig !== this._lastStateSignature || !this._rendered) {
          this._lastStateSignature = sig;
          if (!this._editOpen) this._render();
          else this._updateLivePreviewOnly();
        }
        return;
      }
      const neededKey = this._getBaseStatsCacheKey();
      if (neededKey && neededKey !== this._statsLoadedKey && !this._statsLoading) {
        this._ensureBaseStatsLoaded(false);
      } else if (!this._rendered) {
        this._render();
      }
      return;
    }

    const sig = this._computeSensorSignature();
    if (sig !== this._lastStateSignature || !this._rendered) {
      this._lastStateSignature = sig;
      if (!this._editOpen) {
        this._render();
      } else {
        this._updateLivePreviewOnly();
      }
    }
  }

  _isBaseMode() {
    return this._config?.sensor_mode === "base";
  }

  _isDarkMode() {
    if (this._themeOverride === "dark") return true;
    if (this._themeOverride === "light") return false;
    const cfgMode = this._config?.theme_mode;
    if (cfgMode === "dark") return true;
    if (cfgMode === "light") return false;
    return Boolean(this._hass?.themes?.darkMode);
  }

  _toggleTheme() {
    const next = this._isDarkMode() ? "light" : "dark";
    this._themeOverride = next;
    writeStoredTheme(next);
    this._render();
  }

  _isSideBySide() {
    return this._config?.layout_mode === "side_by_side" && this._config?.show_archive_tab !== false;
  }

  getCardSize() {
    return 7;
  }

  getGridOptions() {
    const w = getEffectiveCardWidth(this._config);
    return {
      columns: w * 12,
      min_columns: 6,
      max_columns: 48,
      rows: "auto",
    };
  }

  // ---- Basis-Sensoren & HA-Langzeitstatistik ----

  _getConfiguredBaseSensors() {
    const bs = this._config?.base_sensors || {};
    const out = {};
    for (const f of BASE_SENSOR_FIELDS) {
      const val = bs[f.key];
      if (val && String(val).trim()) {
        out[f.key] = String(val).trim();
      }
    }
    return out;
  }

  _hasAnyBaseSensor() {
    return Object.keys(this._getConfiguredBaseSensors()).length > 0;
  }

  _getCurrentBaseWindow() {
    return computePeriodWindow(
      this._activeType,
      this._periodOffset,
      this._config?.paz_start_month || 5,
      this._config?.ibn_datum || ""
    );
  }

  _getBaseStatsCacheKey() {
    if (!this._isBaseMode()) return "";
    const bs = this._getConfiguredBaseSensors();
    const ids = Object.entries(bs).map(([k, v]) => `${k}=${v}`).sort().join(",");
    if (!ids) return "";
    const win = this._getCurrentBaseWindow();
    return `${this._activeType}|${win.zeitraum}|${win.granularity}|${ids}`;
  }

  async _ensureBaseStatsLoaded(force = false) {
    if (!this._isBaseMode() || !this._hass) return;
    if (this._activeType === "GAZ") {
      this._statsLoading = false;
      this._statsError = null;
      this._lastStateSignature = this._computeSensorSignature();
      this._render();
      return;
    }
    const bs = this._getConfiguredBaseSensors();
    const uniqueIds = [...new Set(Object.values(bs))];
    if (uniqueIds.length === 0) {
      this._statsData = null;
      this._statsLoadedKey = "";
      this._statsError = null;
      this._render();
      return;
    }

    const win = this._getCurrentBaseWindow();
    const cacheKey = this._getBaseStatsCacheKey();
    const ttl = win.isOngoing ? STATS_CACHE_CURRENT_TTL_MS : STATS_CACHE_PAST_TTL_MS;
    const cached = this._statsCache.get(cacheKey);

    if (!force && cached && (Date.now() - cached.ts < ttl)) {
      this._statsData = cached.parsed;
      this._statsLoadedKey = cacheKey;
      this._statsError = null;
      this._statsLoading = false;
      this._render();
      return;
    }

    const reqId = ++this._statsReqId;
    this._statsLoading = true;
    this._statsError = null;
    this._statsLoadedKey = cacheKey;
    this._render();

    try {
      const lookbackMs = win.granularity === "hour" ? 2 * 3600 * 1000 : 2 * 86400 * 1000;
      const queryStart = new Date(win.start.getTime() - lookbackMs);
      const rawStats = await this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: queryStart.toISOString(),
        end_time: win.queryEnd.toISOString(),
        statistic_ids: uniqueIds,
        period: win.granularity,
        types: ["change", "sum", "mean", "min", "max", "state"],
      });

      if (reqId !== this._statsReqId) return;

      const startMs = win.start.getTime() - 1000;
      const endMs = win.endExclusive.getTime() - 1;
      const parsed = {};
      const meta = {};
      const missingStats = [];

      for (const f of BASE_SENSOR_FIELDS) {
        const entId = bs[f.key];
        if (!entId) continue;
        const st = this._hass.states?.[entId];
        const rawRows = Array.isArray(rawStats?.[entId]) ? rawStats[entId] : [];
        const preRows = rawRows.filter((r) => typeof r.start === "number" && r.start < startMs);
        const prevRow = preRows.length > 0 ? preRows[preRows.length - 1] : null;
        const rows = rawRows.filter((r) => {
          if (typeof r.start !== "number") return true;
          return r.start >= startMs && r.start <= endMs;
        });

        if (rows.length === 0) {
          missingStats.push({ key: f.key, label: f.label, entity: entId, kind: f.kind });
          continue;
        }

        if (f.kind === "energy" || f.kind === "counter") {
          const res = extractCounterDelta(rows, st, win.isOngoing, f.kind === "energy", prevRow);
          parsed[f.key] = res.value;
          meta[f.key] = {
            entity: entId,
            label: f.label,
            kind: f.kind,
            bucketCount: rows.length,
            firstStart: rows[0]?.start ?? null,
            lastEnd: rows[rows.length - 1]?.end ?? null,
            baseValue: res.baseValue,
            liveTail: res.liveTail,
            hasLiveTail: res.hasLiveTail,
            glitchFixed: res.glitchFixed,
            rawValue: res.rawValue,
            correctedValue: res.value,
          };
        } else if (f.kind === "temp_minmax") {
          const ts = extractTempStats(rows);
          parsed.aussen_temp = ts.mean;
          parsed.min_at = ts.min;
          parsed.max_at = ts.max;
        } else if (f.kind === "temp") {
          const ts = extractTempStats(rows);
          parsed[f.key] = ts.mean;
        }
      }

      // Synchron-Schutz fuer laufende Zeitraeume (z. B. TAZ Heute):
      // Angebrochene Live-Stunde nur addieren, wenn BEIDE Partner (Strom & Waerme) sie liefern koennen,
      // damit kein bis zu 1h-Versatz bei gemischtem state_class entsteht.
      if (win.isOngoing) {
        const syncPairs = [
          ["strom_heizen", "waerme_heizen"],
          ["strom_ww", "waerme_ww"],
          ["strom_gesamt", "waerme_gesamt"],
        ];
        for (const [sKey, wKey] of syncPairs) {
          const sm = meta[sKey];
          const wm = meta[wKey];
          if (!sm || !wm) continue;
          if (sm.hasLiveTail !== wm.hasLiveTail) {
            if (typeof sm.baseValue === "number") parsed[sKey] = sm.baseValue;
            if (typeof wm.baseValue === "number") parsed[wKey] = wm.baseValue;
            sm.liveTailSyncedOut = true;
            wm.liveTailSyncedOut = true;
          }
        }
      }

      const resultObj = { values: parsed, meta, missingStats, window: win, loadedAt: Date.now() };
      this._statsCache.set(cacheKey, { ts: Date.now(), parsed: resultObj });
      this._statsData = resultObj;
      this._statsError = null;
    } catch (err) {
      if (reqId !== this._statsReqId) return;
      this._statsData = null;
      this._statsError = `HA-Langzeitstatistik konnte nicht geladen werden: ${err?.message || err}`;
    } finally {
      if (reqId === this._statsReqId) {
        this._statsLoading = false;
        this._render();
      }
    }
  }

  // ---- Erfassen-Logik (Beide Modi) ----

  _getPeriodConfig(typ) {
    const periods = this._config?.periods || {};
    return periods[typ] || periods[typ.toLowerCase()] || {};
  }

  _getPrevPeriodConfig(typ) {
    const periodsPrev = this._config?.periods_previous || {};
    return periodsPrev[typ] || periodsPrev[typ.toLowerCase()] || {};
  }

  _hasDedicatedPreviousSource(typ) {
    const ppc = this._getPrevPeriodConfig(typ);
    if (ppc.snapshot_entity && String(ppc.snapshot_entity).trim()) return true;
    if (ppc.auto_last_period) return true;
    return SENSOR_FIELDS.some((f) => Boolean(ppc[f.key] && String(ppc[f.key]).trim()));
  }

  _hasAnySensor(typ) {
    if (this._isBaseMode()) {
      return this._hasAnyBaseSensor();
    }
    const pc = this._getPeriodConfig(typ);
    if (SENSOR_FIELDS.some((f) => Boolean(pc[f.key] && String(pc[f.key]).trim()))) return true;
    return this._hasDedicatedPreviousSource(typ);
  }

  _getVisibleTypes() {
    if (this._isBaseMode() || this._config?.show_unconfigured_tabs) {
      return PERIOD_TYPES.map((p) => p.key);
    }
    const configured = PERIOD_TYPES.map((p) => p.key).filter((k) => this._hasAnySensor(k));
    return configured.length > 0 ? configured : PERIOD_TYPES.map((p) => p.key);
  }

  _computeSensorSignature() {
    if (!this._hass || !this._config) return "";
    const pc = this._getPeriodConfig(this._activeType);
    const ppc = this._getPrevPeriodConfig(this._activeType);
    const parts = [this._activeType, this._periodMode, String(this._isDarkMode())];

    if (ppc.snapshot_entity) {
      const st = this._hass.states[ppc.snapshot_entity];
      const attrSig = st?.attributes
        ? `${st.attributes.zeitraum || ""}|${st.attributes.erfasst_am || ""}|${st.attributes.strom_ges || st.attributes.strom_heizen || ""}`
        : "";
      parts.push(`snap:${ppc.snapshot_entity}=${st ? st.state : "MISSING"}:${attrSig}`);
    }

    for (const f of SENSOR_FIELDS) {
      const ent = pc[f.key];
      if (ent) {
        const baseEnt = String(ent).split("::")[0];
        const st = this._hass.states[baseEnt];
        const lp = ppc.auto_last_period && st?.attributes?.last_period !== undefined ? `:lp=${st.attributes.last_period}` : "";
        parts.push(`c:${ent}=${st ? st.state : "MISSING"}${lp}`);
      }
      const pEnt = ppc[f.key];
      if (pEnt) {
        const baseEnt = String(pEnt).split("::")[0];
        const st = this._hass.states[baseEnt];
        parts.push(`p:${pEnt}=${st ? st.state : "MISSING"}`);
      }
    }
    if (this._isBaseMode() && this._activeType === "GAZ") {
      const bs = this._getConfiguredBaseSensors();
      for (const f of BASE_SENSOR_FIELDS) {
        const ent = bs[f.key];
        if (ent) {
          const st = this._hass.states[ent];
          parts.push(`gaz:${ent}=${st ? st.state : "MISSING"}`);
        }
      }
    }
    return parts.join("|");
  }

  _getOverrideKey() {
    if (this._isBaseMode()) {
      return `base_${this._activeType}_${this._periodOffset}`;
    }
    return `${this._activeType}_${this._periodMode}`;
  }

  _getOverrides() {
    const k = this._getOverrideKey();
    if (!this._overrides[k]) {
      this._overrides[k] = {};
    }
    return this._overrides[k];
  }

  _readEntityOrAttr(spec, isText = false) {
    if (!spec || !String(spec).trim()) {
      return { value: null, source: "none", invalid: false, entity: null };
    }
    const str = String(spec).trim();
    const parts = str.split("::");
    const entityId = parts[0].trim();
    const attrName = parts[1] ? parts[1].trim() : null;

    const st = this._hass?.states?.[entityId];
    if (!st) {
      return { value: null, source: "sensor", invalid: true, entity: entityId, raw: "nicht gefunden" };
    }
    const rawVal = attrName ? st.attributes?.[attrName] : st.state;
    if (isText) {
      const s = String(rawVal ?? "").trim();
      const inv = ["unavailable", "unknown", "none", ""].includes(s.toLowerCase());
      return { value: inv ? null : s, source: "sensor", invalid: inv, entity: str, raw: rawVal };
    }
    const parsed = parseHaNumber(rawVal);
    return { value: parsed.value, source: "sensor", invalid: parsed.invalid, entity: str, raw: rawVal };
  }

  _readSnapshotAttr(snapshotEntityId, fieldKey, isText = false) {
    const st = this._hass?.states?.[snapshotEntityId];
    if (!st) {
      return { value: null, source: "snapshot", invalid: true, entity: snapshotEntityId, raw: "nicht gefunden" };
    }
    const stLow = String(st.state || "").toLowerCase();
    if (["unavailable", "unknown"].includes(stLow)) {
      return { value: null, source: "snapshot", invalid: true, entity: snapshotEntityId, raw: st.state };
    }
    const attrs = st.attributes || {};
    const candidates = SNAPSHOT_ATTR_MAP[fieldKey] || [fieldKey];
    let foundKey = null;
    for (const c of candidates) {
      if (Object.prototype.hasOwnProperty.call(attrs, c)) {
        foundKey = c;
        break;
      }
    }
    if (!foundKey) {
      return { value: null, source: "none", invalid: false, entity: null };
    }
    const rawVal = attrs[foundKey];
    if (rawVal === null || rawVal === undefined || String(rawVal).trim() === "") {
      return { value: null, source: "snapshot", invalid: false, entity: snapshotEntityId };
    }
    if (isText) {
      const s = String(rawVal).trim();
      const inv = ["unavailable", "unknown", "none"].includes(s.toLowerCase());
      return { value: inv ? null : s, source: "snapshot", invalid: inv, entity: `${snapshotEntityId}.${foundKey}`, raw: rawVal };
    }
    const parsed = parseHaNumber(rawVal);
    return { value: parsed.value, source: "snapshot", invalid: parsed.invalid, entity: `${snapshotEntityId}.${foundKey}`, raw: rawVal };
  }

  _readMetric(fieldKey, isText = false, sourceCtx = null) {
    const ov = this._getOverrides();
    if (Object.prototype.hasOwnProperty.call(ov, fieldKey)) {
      const ovVal = ov[fieldKey];
      if (isText) return { value: ovVal, source: "manual", invalid: false, entity: null };
      const parsed = parseHaNumber(ovVal);
      return { value: parsed.value, source: "manual", invalid: parsed.invalid, entity: null, raw: ovVal };
    }

    // Modus 1: Basis-Sensoren (GAZ direkt aus Gesamtzählerstand, sonst HA-Langzeitstatistik)
    if (this._isBaseMode()) {
      if (this._activeType === "GAZ") {
        const fDef = BASE_SENSOR_FIELDS.find((f) => f.key === fieldKey);
        if (!fDef || (fDef.kind !== "energy" && fDef.kind !== "counter")) {
          return { value: null, source: "none", invalid: false, entity: null };
        }
        const entId = this._config?.base_sensors?.[fieldKey];
        if (!entId || !String(entId).trim()) {
          return { value: null, source: "none", invalid: false, entity: null };
        }
        const st = this._hass?.states?.[String(entId).trim()];
        if (!st) {
          return { value: null, source: "counter", invalid: true, entity: entId, raw: "nicht gefunden" };
        }
        const parsed = parseHaNumber(st.state);
        if (!parsed.ok) {
          return { value: null, source: "counter", invalid: parsed.invalid, entity: entId, raw: parsed.raw };
        }
        const scale = fDef.kind === "energy" ? getEnergyScaleFactor(st) : 1;
        return { value: Math.max(0, parsed.value * scale), source: "counter", invalid: false, entity: entId };
      }
      const vals = this._statsData?.values || {};
      if (Object.prototype.hasOwnProperty.call(vals, fieldKey)) {
        const v = vals[fieldKey];
        if (v !== null && v !== undefined && Number.isFinite(v)) {
          return { value: v, source: "stats", invalid: false, entity: this._config?.base_sensors?.[fieldKey] || null };
        }
      }
      return { value: null, source: "none", invalid: false, entity: null };
    }

    // Modus 2: Eigene Zeiträume / Snapshots
    const typ = this._activeType;
    const pc = this._getPeriodConfig(typ);
    const ppc = this._getPrevPeriodConfig(typ);

    if (this._periodMode === "previous" && sourceCtx?.usePreviousBranch) {
      if (ppc[fieldKey] && String(ppc[fieldKey]).trim()) {
        return this._readEntityOrAttr(ppc[fieldKey], isText);
      }
      if (ppc.snapshot_entity && String(ppc.snapshot_entity).trim()) {
        return this._readSnapshotAttr(String(ppc.snapshot_entity).trim(), fieldKey, isText);
      }
      if (ppc.auto_last_period && !isText && pc[fieldKey]) {
        const baseEnt = String(pc[fieldKey]).split("::")[0].trim();
        const st = this._hass?.states?.[baseEnt];
        if (st && st.attributes && st.attributes.last_period !== undefined) {
          const parsed = parseHaNumber(st.attributes.last_period);
          return {
            value: parsed.value,
            source: "last_period",
            invalid: parsed.invalid,
            entity: `${baseEnt} (last_period)`,
            raw: st.attributes.last_period,
          };
        }
        return { value: null, source: "none", invalid: false, entity: null };
      }
      return { value: null, source: "none", invalid: false, entity: null };
    }

    return this._readEntityOrAttr(pc[fieldKey], isText);
  }

  _collectData() {
    const cfg = this._config || {};
    const typ = this._activeType;
    const isBase = this._isBaseMode();
    const pc = this._getPeriodConfig(typ);
    const ppc = this._getPrevPeriodConfig(typ);

    const hasPrevBranch = !isBase && this._hasDedicatedPreviousSource(typ);
    const usePreviousBranch = !isBase && this._periodMode === "previous" && hasPrevBranch;
    const usingSnapshot = usePreviousBranch && Boolean(ppc.snapshot_entity && String(ppc.snapshot_entity).trim());
    const snapshotIsTotalHeat = ppc.snapshot_waerme_ist_gesamt !== false;

    const switchedWithoutPrevSensors =
      !isBase &&
      this._periodMode === "previous" &&
      !hasPrevBranch &&
      cfg.default_period_mode === "current";
    const switchedWithoutCurrSensors =
      !isBase &&
      this._periodMode === "current" &&
      !SENSOR_FIELDS.some((f) => Boolean(pc[f.key] && String(pc[f.key]).trim())) &&
      hasPrevBranch;

    const sourceCtx = { usePreviousBranch };

    let hasSplitConfig = false;
    let hasTotalConfig = false;
    if (isBase) {
      const bs = this._getConfiguredBaseSensors();
      hasSplitConfig = Boolean(bs.strom_heizen || bs.waerme_heizen || bs.strom_ww || bs.waerme_ww);
      hasTotalConfig = Boolean(bs.strom_gesamt || bs.waerme_gesamt);
    } else if (usePreviousBranch) {
      hasSplitConfig = Boolean(ppc.strom_heizen || ppc.waerme_heizen || ppc.strom_ww || ppc.waerme_ww);
      hasTotalConfig = Boolean(ppc.strom_gesamt || ppc.waerme_gesamt);
      if (!hasSplitConfig && !hasTotalConfig && usingSnapshot) {
        const snapAttrs = this._hass?.states?.[String(ppc.snapshot_entity).trim()]?.attributes || {};
        hasSplitConfig = Boolean(
          snapAttrs.strom_heizen !== undefined || snapAttrs.stromHeizen !== undefined ||
          snapAttrs.waerme_heizen !== undefined || snapAttrs.waermeHeizen !== undefined
        );
        hasTotalConfig = Boolean(
          snapAttrs.strom_ges !== undefined || snapAttrs.strom_gesamt !== undefined ||
          snapAttrs.waerme_ges !== undefined || snapAttrs.waerme_gesamt !== undefined
        );
      }
      if (!hasSplitConfig && !hasTotalConfig && ppc.auto_last_period) {
        hasSplitConfig = Boolean(pc.strom_heizen || pc.waerme_heizen || pc.strom_ww || pc.waerme_ww);
        hasTotalConfig = Boolean(pc.strom_gesamt || pc.waerme_gesamt);
      }
    } else {
      hasSplitConfig = Boolean(pc.strom_heizen || pc.waerme_heizen || pc.strom_ww || pc.waerme_ww);
      hasTotalConfig = Boolean(pc.strom_gesamt || pc.waerme_gesamt);
    }
    const mode = hasSplitConfig ? "split" : (hasTotalConfig ? "total" : "split");

    const ov = this._getOverrides();
    let zeitraum = "";
    if (Object.prototype.hasOwnProperty.call(ov, "zeitraum") && ov.zeitraum !== "") {
      zeitraum = String(ov.zeitraum).trim();
    } else if (isBase) {
      zeitraum = this._getCurrentBaseWindow().zeitraum;
    } else {
      const zeitraumSensor = this._readMetric("zeitraum_entity", true, sourceCtx);
      zeitraum = zeitraumSensor.value || computeDefaultPeriod(typ, this._periodMode, cfg.paz_start_month || 5, cfg.ibn_datum || "");
    }

    const sh = this._readMetric("strom_heizen", false, sourceCtx);
    const whRaw = this._readMetric("waerme_heizen", false, sourceCtx);
    const sww = this._readMetric("strom_ww", false, sourceCtx);
    const wwwRaw = this._readMetric("waerme_ww", false, sourceCtx);
    const sg = this._readMetric("strom_gesamt", false, sourceCtx);
    const wgRaw = this._readMetric("waerme_gesamt", false, sourceCtx);

    const at = this._readMetric("aussen_temp", false, sourceCtx);
    const minAt = this._readMetric("min_at", false, sourceCtx);
    const maxAt = this._readMetric("max_at", false, sourceCtx);
    const vl = this._readMetric("vl_temp", false, sourceCtx);
    const rl = this._readMetric("rl_temp", false, sourceCtx);
    const rt = this._readMetric("raum_temp", false, sourceCtx);
    const qt = this._readMetric("quell_temp", false, sourceCtx);
    const takte = this._readMetric("takte", false, sourceCtx);
    const abtauungen = this._readMetric("abtauungen", false, sourceCtx);

    const snapshotCoversHeat = usingSnapshot && snapshotIsTotalHeat && (
      whRaw.source === "snapshot" || wwwRaw.source === "snapshot" || wgRaw.source === "snapshot"
    );
    const effectiveUmweltMode = Boolean(cfg.umweltertrag_modus) && !snapshotCoversHeat;

    const addUmwelt = (waermeMetric, stromMetric) => {
      if (waermeMetric.value === null) return null;
      if (!effectiveUmweltMode) return waermeMetric.value;
      const stVal = stromMetric.value !== null ? stromMetric.value : 0;
      return waermeMetric.value + stVal;
    };

    let stromHeizen = null, waermeHeizen = null, stromWW = null, waermeWW = null;
    let stromGesamt = null, waermeGesamt = null;

    const blockingErrors = [];
    const warnings = [];

    if (mode === "split") {
      if (sh.invalid) blockingErrors.push(`Strom Heizen (${sh.entity}): ${sh.raw}`);
      if (whRaw.invalid) blockingErrors.push(`Wärme Heizen (${whRaw.entity}): ${whRaw.raw}`);
      if (sww.invalid) blockingErrors.push(`Strom WW (${sww.entity}): ${sww.raw}`);
      if (wwwRaw.invalid) blockingErrors.push(`Wärme WW (${wwwRaw.entity}): ${wwwRaw.raw}`);

      stromHeizen = sh.value;
      waermeHeizen = addUmwelt(whRaw, sh);
      stromWW = sww.value;
      waermeWW = addUmwelt(wwwRaw, sww);

      if (stromHeizen !== null || stromWW !== null) {
        stromGesamt = (stromHeizen || 0) + (stromWW || 0);
      }
      if (waermeHeizen !== null || waermeWW !== null) {
        waermeGesamt = (waermeHeizen || 0) + (waermeWW || 0);
      }
    } else {
      if (sg.invalid) blockingErrors.push(`Strom Gesamt (${sg.entity}): ${sg.raw}`);
      if (wgRaw.invalid) blockingErrors.push(`Wärme Gesamt (${wgRaw.entity}): ${wgRaw.raw}`);

      stromGesamt = sg.value;
      waermeGesamt = addUmwelt(wgRaw, sg);
    }

    // Leistungssensor-Pruefung (W / kW statt kWh)
    const energyCheckDefs = [
      ["strom_heizen", "Strom Heizen"],
      ["waerme_heizen", "Wärme Heizen"],
      ["strom_ww", "Strom Warmwasser"],
      ["waerme_ww", "Wärme Warmwasser"],
      ["strom_gesamt", "Strom Gesamt"],
      ["waerme_gesamt", "Wärme Gesamt"],
    ];
    for (const [fKey, fLabel] of energyCheckDefs) {
      const entSpec = isBase
        ? cfg.base_sensors?.[fKey]
        : (usePreviousBranch ? (ppc[fKey] || pc[fKey]) : pc[fKey]);
      if (!entSpec || !String(entSpec).trim()) continue;
      const baseEnt = String(entSpec).split("::")[0].trim();
      const st = this._hass?.states?.[baseEnt];
      if (isPowerSensorState(st)) {
        const unitTxt = st?.attributes?.unit_of_measurement || "W/kW";
        blockingErrors.push(
          `Leistungssensor statt Energiezähler bei ${fLabel} (${baseEnt}, Einheit: ${unitTxt}). Bitte einen fortlaufenden Energie-Zähler in kWh auswählen.`
        );
      }
    }

    if (isBase && typ !== "GAZ" && this._statsData) {
      if (this._statsData.missingStats?.length > 0) {
        const missingEnergy = this._statsData.missingStats.filter((m) => m.kind === "energy");
        const missingOpt = this._statsData.missingStats.filter((m) => m.kind !== "energy");
        if (missingEnergy.length > 0 && (stromGesamt === null || waermeGesamt === null)) {
          blockingErrors.push(
            `Keine HA-Langzeitstatistik für ${missingEnergy.map((m) => m.entity).join(", ")} in diesem Zeitraum (state_class: total_increasing prüfen oder anderen Zeitraum wählen).`
          );
        }
        for (const m of missingOpt) {
          warnings.push(`Keine Statistik für ${m.entity} in diesem Zeitraum – wird ausgelassen.`);
        }
      }

      // Ausreisser-Schutz-Hinweis (wenn Recorder-Reset-Spruenge automatisch bereinigt wurden)
      const statsMeta = this._statsData.meta || {};
      for (const [mKey, mInfo] of Object.entries(statsMeta)) {
        if (mInfo && mInfo.glitchFixed) {
          const dec = mInfo.kind === "counter" ? 0 : 1;
          const shortLbl = mKey === "takte" ? "Takte"
            : (mKey === "abtauungen" ? "Abtauungen" : (mInfo.label?.split("–")[0]?.trim() || mKey));
          warnings.push(
            `Ausreißer-Schutz (${shortLbl}): HA-Recorder-Sprung (${fmtNum(mInfo.rawValue, dec)}) automatisch auf Zählerdifferenz (${fmtNum(mInfo.correctedValue, dec)}) korrigiert.`
          );
        }
      }

      // Luecken-Warnung bei ungleicher Datenabdeckung zwischen Strom und Waerme
      const gran = this._statsData.window?.granularity || "day";
      const pairChecks = mode === "split"
        ? [["strom_heizen", "waerme_heizen", "Heizen"], ["strom_ww", "waerme_ww", "Warmwasser"]]
        : [["strom_gesamt", "waerme_gesamt", "Gesamt"]];
      for (const [sKey, wKey, areaLbl] of pairChecks) {
        const sm = statsMeta[sKey];
        const wm = statsMeta[wKey];
        if (!sm || !wm || !sm.bucketCount || !wm.bucketCount) continue;
        const minC = Math.min(sm.bucketCount, wm.bucketCount);
        const maxC = Math.max(sm.bucketCount, wm.bucketCount);
        const diff = maxC - minC;
        const minDiffReq = gran === "hour" ? 3 : 2;
        if (diff >= minDiffReq && (minC / maxC) < 0.85) {
          const unitWord = gran === "hour" ? "Std." : "Tage";
          const sFrom = sm.firstStart ? ` (ab ${fmtShortDateMs(sm.firstStart)})` : "";
          const wFrom = wm.firstStart ? ` (ab ${fmtShortDateMs(wm.firstStart)})` : "";
          warnings.push(
            `Lücken-Warnung (${areaLbl}): Strom deckt ${sm.bucketCount} ${unitWord}${sFrom} ab, Wärme ${wm.bucketCount} ${unitWord}${wFrom} – die Arbeitszahl kann dadurch verzerrt sein.`
          );
          break;
        }
      }
    }

    const optCheck = [
      ["Ø AT", at], ["Min. AT", minAt], ["Max. AT", maxAt],
      ["Ø VL", vl], ["Ø RL", rl], ["Ø RT", rt], ["Ø Quelle", qt],
      ["Takte", takte], ["Abtauungen", abtauungen],
    ];
    for (const [lbl, m] of optCheck) {
      if (m.invalid) warnings.push(`${lbl} (${m.entity}): ${m.raw} – wird ausgelassen`);
    }

    const wpTypNorm = String(cfg.wp_typ || "LWWP").toUpperCase();
    const isBrineOrWater = wpTypNorm === "SWWP" || wpTypNorm === "WWWP";
    const quelle = isBrineOrWater ? String(cfg.quelle || "").trim() : "";
    const quellTemp = isBrineOrWater ? qt.value : null;

    const azHeizen = stromHeizen > 0 && waermeHeizen > 0 ? waermeHeizen / stromHeizen : null;
    const azWW = stromWW > 0 && waermeWW > 0 ? waermeWW / stromWW : null;
    const azGesamt = stromGesamt > 0 && waermeGesamt > 0 ? waermeGesamt / stromGesamt : null;
    const deltaT = vl.value !== null && rl.value !== null ? vl.value - rl.value : null;
    const carnotEta = computeCarnotEta({
      typ,
      wpTyp: wpTypNorm,
      azHeizen,
      azGesamt,
      aussenTemp: at.value,
      quellTemp,
      vlTemp: vl.value,
    });

    const flaecheParsed = parseHaNumber(cfg.flaeche);
    const flaeche = flaecheParsed.ok && flaecheParsed.value > 0 ? flaecheParsed.value : null;
    const spezInfo = computeSpecificAreaMetrics({
      typ,
      zeitraum,
      waermeGesamt,
      stromGesamt,
      flaeche,
      refDate: new Date(),
    });
    const kwhProQm = spezInfo.waerme;
    const stromProQm = spezInfo.strom;
    const wwAnteilPct = mode === "split" && waermeWW !== null && waermeGesamt > 0
      ? (waermeWW / waermeGesamt) * 100
      : null;

    if (!cfg.nickname || !String(cfg.nickname).trim()) {
      blockingErrors.push("Nickname fehlt (bitte im Karten-Editor eintragen).");
    }
    if (!zeitraum) {
      blockingErrors.push("Zeitraum fehlt.");
    }
    if (isBase && this._statsError) {
      blockingErrors.push(this._statsError);
    }
    if (usingSnapshot && stromGesamt === null && waermeGesamt === null && blockingErrors.length === 0) {
      blockingErrors.push(`Snapshot-Sensor (${ppc.snapshot_entity}) enthält noch keine Messwerte.`);
    }
    if (!(isBase && this._statsLoading)) {
      if (stromGesamt === null || stromGesamt <= 0) {
        if (blockingErrors.length === 0) blockingErrors.push("Stromverbrauch Gesamt muss > 0 kWh sein.");
      }
      if (waermeGesamt === null || waermeGesamt <= 0) {
        if (blockingErrors.length === 0) blockingErrors.push("Erzeugte Wärme Gesamt muss > 0 kWh sein.");
      }
      if (azGesamt !== null && (azGesamt < 0.5 || azGesamt > 12)) {
        blockingErrors.push(`Unplausible Arbeitszahl (${fmtNum(azGesamt, 2)}) – bitte Strom- und Wärmesensoren prüfen.`);
      }
    }

    const forenArr = Array.isArray(cfg.foren) ? cfg.foren.filter(Boolean) : [];
    const extraForum = String(cfg.forum_freitext || "").trim();
    const allForen = extraForum ? [...forenArr, extraForum] : forenArr;

    return {
      typ,
      mode,
      isBase,
      umweltMode: effectiveUmweltMode,
      usingSnapshot,
      snapshotCoversHeat,
      switchedWithoutPrevSensors,
      switchedWithoutCurrSensors,
      zeitraum,
      zeitraumDisplay: formatPeriodDisplay(typ, zeitraum),
      stromHeizen,
      waermeHeizen,
      stromWW,
      waermeWW,
      stromGesamt,
      waermeGesamt,
      rawWaermeHeizen: whRaw.value,
      rawWaermeWW: wwwRaw.value,
      rawWaermeGesamt: wgRaw.value,
      azHeizen,
      azWW,
      azGesamt,
      aussenTemp: at.value,
      minAt: minAt.value,
      maxAt: maxAt.value,
      vlTemp: vl.value,
      rlTemp: rl.value,
      deltaT,
      raumTemp: rt.value,
      quelle,
      quellTemp,
      carnotEta,
      takte: takte.value !== null ? Math.round(takte.value) : null,
      abtauungen: abtauungen.value !== null ? Math.round(abtauungen.value) : null,
      flaeche,
      kwhProQm,
      stromProQm,
      spezInfo,
      wwAnteilPct,
      forumString: allForen.join(", "),
      hasManualOverrides: Object.keys(ov).length > 0,
      blockingErrors,
      warnings,
      hasConfiguredSensors: this._hasAnySensor(typ),
    };
  }

  _buildMagicUrl(d) {
    const base = (this._config?.tool_url || DEFAULT_TOOL_URL).replace(/\?.*$/, "");
    const params = new URLSearchParams();
    params.set("typ", d.typ);
    if (d.typ === "PAZ" && d.zeitraum.includes("bis")) {
      const parts = d.zeitraum.split("bis").map((s) => s.trim());
      if (parts[0]) params.set("zeitraumVon", parts[0]);
      if (parts[1]) params.set("zeitraumBis", parts[1]);
    } else if (d.zeitraum) {
      params.set("zeitraum", d.zeitraum);
    }

    if (d.mode === "split") {
      if (d.stromHeizen !== null) params.set("stromHeizen", String(roundNum(d.stromHeizen, 1)));
      if (d.waermeHeizen !== null) params.set("waermeHeizen", String(roundNum(d.waermeHeizen, 1)));
      if (d.stromWW !== null) params.set("stromWW", String(roundNum(d.stromWW, 1)));
      if (d.waermeWW !== null) params.set("waermeWW", String(roundNum(d.waermeWW, 1)));
    } else {
      if (d.stromGesamt !== null) params.set("stromGesamt", String(roundNum(d.stromGesamt, 1)));
      if (d.waermeGesamt !== null) params.set("waermeGesamt", String(roundNum(d.waermeGesamt, 1)));
    }

    if (d.aussenTemp !== null) params.set("aussenTemp", String(roundNum(d.aussenTemp, 1)));
    if (d.minAt !== null) params.set("minAt", String(roundNum(d.minAt, 1)));
    if (d.maxAt !== null) params.set("maxAt", String(roundNum(d.maxAt, 1)));
    if (d.vlTemp !== null) params.set("vlTemp", String(roundNum(d.vlTemp, 1)));
    if (d.rlTemp !== null) params.set("rlTemp", String(roundNum(d.rlTemp, 1)));
    if (d.raumTemp !== null) params.set("raumTemp", String(roundNum(d.raumTemp, 1)));
    if (d.quellTemp !== null) params.set("quellTemp", String(roundNum(d.quellTemp, 1)));
    if (d.quelle) params.set("quelle", d.quelle);
    if (d.takte !== null) params.set("takte", String(d.takte));
    if (d.abtauungen !== null) params.set("abtauungen", String(d.abtauungen));
    if (this._zuheizung.length) params.set("zuheizung", this._zuheizung.join(", "));
    if (this._zuheizungHinweis.trim()) params.set("zuheizungHinweis", this._zuheizungHinweis.trim());
    if (this._kommentar.trim()) params.set("kommentar", this._kommentar.trim());

    const cfg = this._config || {};
    if (cfg.nickname) params.set("nickname", cfg.nickname);
    if (cfg.wohngegend) params.set("wohngegend", cfg.wohngegend);
    if (d.forumString) params.set("forum", d.forumString);
    if (cfg.wp_typ) params.set("wpTyp", cfg.wp_typ);
    if (cfg.wp_modell) params.set("wpModell", cfg.wp_modell);
    if (cfg.kaeltemittel) params.set("kaeltemittel", cfg.kaeltemittel);
    if (d.flaeche) params.set("flaeche", String(d.flaeche));
    if (cfg.gebaeude) params.set("gebaeude", cfg.gebaeude);
    if (cfg.verteilung) params.set("verteilung", cfg.verteilung);
    if (cfg.messmethode) params.set("messmethode", cfg.messmethode);

    return `${base}?${params.toString()}`;
  }

  async _handleSend() {
    const d = this._collectData();
    if (d.blockingErrors.length > 0 || this._sending || (d.isBase && this._statsLoading)) return;

    if (!this._confirmStep) {
      this._confirmStep = true;
      clearTimeout(this._confirmTimer);
      this._confirmTimer = setTimeout(() => {
        this._confirmStep = false;
        this._render();
      }, 6000);
      this._render();
      return;
    }

    clearTimeout(this._confirmTimer);
    this._confirmStep = false;
    this._sending = true;
    this._feedback = { type: "info", text: "Übertrage Datensatz ins Community-Archiv …" };
    this._render();

    try {
      const cfg = this._config || {};
      const apiUrl = cfg.api_url || DEFAULT_API_URL;
      const pinHash = cfg.pin ? await computeSha256(cfg.pin) : "";

      const payload = {
        typ: d.typ,
        zeitraum: d.zeitraum,
        nickname: String(cfg.nickname || "").trim(),
        wohngegend: String(cfg.wohngegend || "").trim(),
        wpTyp: cfg.wp_typ || "LWWP",
        wpModell: String(cfg.wp_modell || "").trim(),
        flaeche: d.flaeche !== null ? String(d.flaeche) : "",
        gebaeude: String(cfg.gebaeude || "").trim(),
        verteilung: cfg.verteilung || "",
        messmethode: cfg.messmethode || "intern",
        stromHeizen: d.stromHeizen !== null ? String(roundNum(d.stromHeizen, 1)) : "",
        waermeHeizen: d.waermeHeizen !== null ? String(roundNum(d.waermeHeizen, 1)) : "",
        stromWW: d.stromWW !== null ? String(roundNum(d.stromWW, 1)) : "",
        waermeWW: d.waermeWW !== null ? String(roundNum(d.waermeWW, 1)) : "",
        stromGesamt: String(roundNum(d.stromGesamt, 1)),
        waermeGesamt: String(roundNum(d.waermeGesamt, 1)),
        azHeizen: d.azHeizen !== null ? String(roundNum(d.azHeizen, 2)) : "",
        azWW: d.azWW !== null ? String(roundNum(d.azWW, 2)) : "",
        azGesamt: d.azGesamt !== null ? String(roundNum(d.azGesamt, 2)) : "",
        aussenTemp: d.aussenTemp !== null ? String(roundNum(d.aussenTemp, 1)) : "",
        vlTemp: d.vlTemp !== null ? String(roundNum(d.vlTemp, 1)) : "",
        rlTemp: d.rlTemp !== null ? String(roundNum(d.rlTemp, 1)) : "",
        deltaT: d.deltaT !== null ? String(roundNum(d.deltaT, 1)) : "",
        takte: d.takte !== null ? String(d.takte) : "",
        abtauungen: d.abtauungen !== null ? String(d.abtauungen) : "",
        zuheizung: this._zuheizung.join(", "),
        zuheizungHinweis: this._zuheizungHinweis.trim(),
        forum: d.forumString,
        minAt: d.minAt !== null ? String(roundNum(d.minAt, 1)) : "",
        maxAt: d.maxAt !== null ? String(roundNum(d.maxAt, 1)) : "",
        kommentar: this._kommentar.trim(),
        pinHash,
        raumTemp: d.raumTemp !== null ? String(roundNum(d.raumTemp, 1)) : "",
        kaeltemittel: String(cfg.kaeltemittel || "").trim(),
        quelle: d.quelle || "",
        quellTemp: d.quellTemp !== null ? String(roundNum(d.quellTemp, 1)) : "",
      };

      const res = await fetch(apiUrl, {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      const txt = await res.text();
      let json = null;
      try { json = JSON.parse(txt); } catch (_) {}

      if (res.ok && json && json.status === "ok") {
        const nowStr = new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
        this._feedback = {
          type: "ok",
          text: `${d.typ} (${d.zeitraumDisplay}) erfolgreich eingetragen! (${nowStr} Uhr)`,
        };
        _sharedArchiveCache.delete(apiUrl);
        this._archiveLoaded = false;
        if (this._isSideBySide()) {
          this._loadArchive(true);
        }
      } else {
        throw new Error(json?.message || `HTTP ${res.status}`);
      }
    } catch (err) {
      this._feedback = {
        type: "err",
        text: `Senden fehlgeschlagen: ${err.message || err}`,
      };
    } finally {
      this._sending = false;
      this._render();
    }
  }

  _buildDiagnostics(d) {
    const cfg = this._config || {};
    const lines = [
      `Version: v${WP_CARD_VERSION} (HA-Card)`,
      `Modus: ${cfg.sensor_mode || "base"} | Layout: ${cfg.layout_mode || "tabs"} | Breite: ${getEffectiveCardWidth(cfg)}`,
      `Zeitraum: ${d?.typ || this._activeType} (${d?.zeitraum || "–"}) | Slot: ${this._periodMode} (Offset ${this._periodOffset})`,
      `WP-Typ: ${cfg.wp_typ || "LWWP"} | Umweltertrag-Modus: ${cfg.umweltertrag_modus ? "ja" : "nein"}`,
    ];
    if (d) {
      lines.push(`Werte: Strom=${fmtNum(d.stromGesamt, 1)} kWh | Wärme=${fmtNum(d.waermeGesamt, 1)} kWh | AZ=${fmtNum(d.azGesamt, 2)}`);
      if (d.blockingErrors?.length) lines.push(`Sperren: ${d.blockingErrors.join(" ; ")}`);
      if (d.warnings?.length) lines.push(`Warnungen: ${d.warnings.join(" ; ")}`);
    }
    if (this._statsError) lines.push(`Stats-Fehler: ${this._statsError}`);
    if (this._isBaseMode()) {
      const bs = this._getConfiguredBaseSensors();
      const sensorSummary = Object.entries(bs).map(([k, entId]) => {
        const st = this._hass?.states?.[entId];
        const u = st?.attributes?.unit_of_measurement || "?";
        const sc = st?.attributes?.state_class || "?";
        const dc = st?.attributes?.device_class || "?";
        return `${k}: ${u} (${sc}, ${dc})`;
      });
      if (sensorSummary.length) lines.push(`Basis-Sensoren: ${sensorSummary.join(" | ")}`);
    }
    return lines.join("\n");
  }

  async _handleSendReport(d) {
    if (this._reportSending) return;
    const msg = String(this._reportMessage || "").trim();
    if (msg.length < 5) {
      this._reportFeedback = { type: "warn", text: "Bitte beschreibe das Problem kurz (mindestens 5 Zeichen)." };
      this._render();
      return;
    }

    this._reportSending = true;
    this._reportFeedback = { type: "info", text: "Sende Meldung …" };
    this._render();

    try {
      const cfg = this._config || {};
      const apiUrl = cfg.api_url || DEFAULT_API_URL;
      const payload = {
        action: "feedback",
        source: "HA-Card",
        version: WP_CARD_VERSION,
        category: this._reportCategory || REPORT_CATEGORIES[0],
        nickname: String(cfg.nickname || "").trim(),
        contact: String(this._reportContact || "").trim(),
        message: msg,
        diagnostics: this._reportIncludeDiag ? this._buildDiagnostics(d) : "",
      };

      const res = await fetch(apiUrl, {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      const txt = await res.text();
      let json = null;
      try { json = JSON.parse(txt); } catch (_) {}

      if (res.ok && json && json.status === "ok") {
        this._reportMessage = "";
        this._reportFeedback = { type: "ok", text: "Vielen Dank! Deine Meldung wurde erfolgreich übermittelt." };
      } else {
        throw new Error(json?.message || `HTTP ${res.status}`);
      }
    } catch (err) {
      this._reportFeedback = { type: "err", text: `Meldung fehlgeschlagen: ${err.message || err}` };
    } finally {
      this._reportSending = false;
      this._render();
    }
  }

  _renderReportDrawer() {
    const cfg = this._config || {};
    const contactVal = this._reportContact || cfg.nickname || "";
    return `
      <div class="report-drawer">
        <div class="report-head">
          <strong>🐛 Problem oder Feedback melden</strong>
          <button type="button" class="btn-link-sm" id="btn-report-close">Schließen ✕</button>
        </div>
        <div class="edit-grid">
          <div class="field">
            <label>Kategorie</label>
            <select id="rep-cat">
              ${REPORT_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${this._reportCategory === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>Foren-Name / Kontakt (optional)</label>
            <input type="text" id="rep-contact" value="${escapeHtml(contactVal)}" placeholder="z. B. Nickname im Forum" />
          </div>
          <div class="field full">
            <label>Was stimmt nicht oder was wünschst du dir?</label>
            <textarea id="rep-msg" rows="3" placeholder="Kurz beschreiben, z. B. falscher Wert bei Takten, Darstellung auf Handy …">${escapeHtml(this._reportMessage)}</textarea>
          </div>
        </div>
        <label class="report-chk">
          <input type="checkbox" id="rep-diag" ${this._reportIncludeDiag ? "checked" : ""} />
          <span>Technische Diagnosedaten anhängen (Version, Modus, Sensoreinheiten, Warnungen – <strong>ohne PIN</strong>)</span>
        </label>
        ${this._reportFeedback ? `<div class="alert ${this._reportFeedback.type}" style="margin:6px 0 8px;">${escapeHtml(this._reportFeedback.text)}</div>` : ""}
        <div class="actions" style="margin-top:8px;">
          <button type="button" class="btn-primary" id="btn-report-send" ${this._reportSending ? "disabled" : ""}>
            ${this._reportSending ? "Wird gesendet …" : "📨 Meldung absenden"}
          </button>
          <button type="button" class="btn-secondary" id="btn-report-cancel">Abbrechen</button>
        </div>
      </div>
    `;
  }

  // ---- Archiv-Logik ----

  _normalizeArchiveRow(row) {
    const typ = String(row.typ || "MAZ").trim().toUpperCase();
    const zeitraum = String(row.zeitraum || "").trim();
    let periodKey = zeitraum;
    if (typ === "TAZ") {
      const dateMatch = zeitraum.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
      if (dateMatch) periodKey = `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`;
    } else if (typ === "GAZ") {
      const mSeit = zeitraum.match(/^(?:seit\s*)?(\d{2})[./](\d{4})$/i);
      const mIso = zeitraum.match(/^(?:seit\s*)?(\d{4})-(\d{2})/i);
      if (mSeit) periodKey = `${mSeit[2]}-${mSeit[1]}`;
      else if (mIso) periodKey = `${mIso[1]}-${mIso[2]}`;
    }
    const stromGes = parseArchiveNum(row.stromGesamt);
    const waermeGes = parseArchiveNum(row.waermeGesamt);
    let azGes = parseArchiveNum(row.azGesamt);
    if (azGes === null && stromGes > 0 && waermeGes > 0) azGes = waermeGes / stromGes;
    const flaeche = parseArchiveNum(row.flaeche);
    const spezInfo = computeSpecificAreaMetrics({
      typ,
      zeitraum,
      waermeGesamt: waermeGes,
      stromGesamt: stromGes,
      flaeche,
      refDate: row.timestamp || null,
    });
    const kwhProQm = spezInfo.waerme;
    const stromProQm = spezInfo.strom;
    const wWW = parseArchiveNum(row.waermeWW);
    const wwAnteil = wWW !== null && waermeGes > 0 ? (wWW / waermeGes) * 100 : null;

    return {
      id: String(row.id || ""),
      timestamp: String(row.timestamp || ""),
      typ,
      zeitraum,
      periodKey,
      nickname: String(row.nickname || "").trim(),
      wohngegend: String(row.wohngegend || "").trim(),
      forum: String(row.forum || "").trim(),
      forumList: String(row.forum || "").split(/[,;+|]/).map((value) => value.trim()).filter(Boolean),
      gebaeude: String(row.gebaeude || "").trim(),
      plzKey: (parseDachPlzFromRegion(row.wohngegend) || {}).key || "",
      plzLabel: (parseDachPlzFromRegion(row.wohngegend) || {}).label || "",
      zuheizung: String(row.zuheizung || "Keine").trim(),
      zuheizungHinweis: String(row.zuheizungHinweis || "").trim(),
      wpTyp: String(row.wpTyp || "LWWP").trim(),
      wpModell: String(row.wpModell || "").trim(),
      flaeche,
      kwhProQm,
      stromProQm,
      spezInfo,
      wwAnteil,
      kaeltemittel: String(row.kaeltemittel || "").trim(),
      verteilung: String(row.verteilung || "").trim(),
      messmethode: (() => {
        const value = String(row.messmethode || "").trim().toLowerCase();
        if (value.includes("extern") || value.includes("wmz")) return "extern";
        if (value.includes("mix")) return "mix";
        if (value.includes("intern") || value.includes("app")) return "intern";
        return value;
      })(),
      stromGesamt: stromGes,
      waermeGesamt: waermeGes,
      azGesamt: azGes,
      azHeizen: parseArchiveNum(row.azHeizen),
      azWW: parseArchiveNum(row.azWW),
      aussenTemp: parseArchiveNum(row.aussenTemp),
      vlTemp: parseArchiveNum(row.vlTemp),
      rlTemp: parseArchiveNum(row.rlTemp),
      raumTemp: parseArchiveNum(row.raumTemp),
      quelle: String(row.quelle || "").trim(),
      quellTemp: parseArchiveNum(row.quellTemp),
      carnotEta: (() => {
        const obj = computeCarnotEta({
          typ,
          wpTyp: String(row.wpTyp || "LWWP").trim(),
          azHeizen: parseArchiveNum(row.azHeizen),
          azGesamt: azGes,
          aussenTemp: parseArchiveNum(row.aussenTemp),
          quellTemp: parseArchiveNum(row.quellTemp),
          vlTemp: parseArchiveNum(row.vlTemp),
        });
        return obj ? obj.eta : null;
      })(),
      kommentar: String(row.kommentar || "").trim(),
    };
  }

  _isOwnEntry(entry) {
    const myNick = String(this._config?.nickname || "").trim().toLowerCase();
    if (!myNick) return false;
    return String(entry.nickname || "").trim().toLowerCase() === myNick;
  }

  async _loadArchive(force = false) {
    const apiUrl = this._config?.api_url || DEFAULT_API_URL;
    const cached = _sharedArchiveCache.get(apiUrl);
    if (!force && cached && (Date.now() - cached.ts < ARCHIVE_CACHE_TTL_MS)) {
      this._archiveEntries = cached.data;
      this._archiveLoaded = true;
      this._archiveError = null;
      this._initArchiveDefaults();
      this._render();
      return;
    }

    if (this._archiveLoading) return;
    this._archiveLoading = true;
    this._archiveError = null;
    this._render();

    try {
      const res = await fetch(apiUrl, { method: "GET", redirect: "follow" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      if (!Array.isArray(raw)) throw new Error("Unerwartetes Datenformat vom Archiv.");
      const normalized = raw
        .map((r) => this._normalizeArchiveRow(r))
        .filter((r) => r.id && r.zeitraum)
        .sort((a, b) => {
          const zCmp = b.zeitraum.localeCompare(a.zeitraum);
          if (zCmp !== 0) return zCmp;
          return b.timestamp.localeCompare(a.timestamp);
        });

      _sharedArchiveCache.set(apiUrl, { ts: Date.now(), data: normalized });
      this._archiveEntries = normalized;
      this._archiveLoaded = true;
      this._initArchiveDefaults();
    } catch (err) {
      this._archiveError = `Archiv konnte nicht geladen werden: ${err.message || err}`;
    } finally {
      this._archiveLoading = false;
      this._render();
    }
  }

  _initArchiveDefaults() {
    if (this._archiveInitDone) return;
    this._archiveInitDone = true;
    const mazPeriods = [...new Set(
      this._archiveEntries.filter((e) => e.typ === "MAZ").map((e) => e.zeitraum)
    )].sort((a, b) => b.localeCompare(a));

    if (mazPeriods.length > 0) {
      this._archiveType = "MAZ";
      this._archiveSelectedPeriods = [mazPeriods[0]];
    } else {
      this._archiveType = "ALL";
      this._archiveSelectedPeriods = [];
    }
  }

  _getArchiveScopedAndTyped() {
    let list = this._archiveEntries;
    if (this._archiveScope === "mine") {
      list = list.filter((e) => this._isOwnEntry(e));
    }
    if (this._archiveType !== "ALL") {
      list = list.filter((e) => e.typ === this._archiveType);
    }
    return list;
  }

  _getArchiveAvailablePeriods(typedList) {
    const counts = new Map();
    for (const e of typedList) {
      counts.set(e.zeitraum, (counts.get(e.zeitraum) || 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 12);
  }

  _getFilteredArchive() {
    const typed = this._getArchiveScopedAndTyped();
    const periods = this._getArchiveAvailablePeriods(typed);
    const validSet = new Set(periods.map((p) => p[0]));
    const activeSel = this._archiveSelectedPeriods.filter((p) => validSet.has(p));
    const useTazRange = this._archiveType === "TAZ" && (this._archiveTazFrom || this._archiveTazTo);

    const periodRows = useTazRange
      ? typed.filter((e) => {
          const key = String(e.periodKey || e.zeitraum || "");
          return (!this._archiveTazFrom || key >= this._archiveTazFrom) &&
            (!this._archiveTazTo || key <= this._archiveTazTo);
        })
      : (activeSel.length > 0
          ? typed.filter((e) => activeSel.includes(e.zeitraum))
          : typed);

    const baseFiltered = periodRows.filter((e) => {
      if (this._archiveDistributionFilter !== "ALL" && e.verteilung !== this._archiveDistributionFilter) return false;
      if (this._archiveMessFilter !== "ALL" && e.messmethode !== this._archiveMessFilter) return false;
      if (this._archiveForumFilter !== "ALL" &&
          !e.forumList.some((forum) => forum.toLowerCase() === this._archiveForumFilter.toLowerCase())) return false;

      const query = this._archiveSearch.trim().toLowerCase();
      if (query) {
        const haystack = [
          e.nickname, e.wohngegend, e.forum, e.wpModell, e.wpTyp,
          e.kaeltemittel, e.zeitraum, e.gebaeude, e.kommentar,
        ].join(" ").toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (this._archiveExternalOnly && e.messmethode !== "extern") return false;
      if (this._archiveNoZuh) {
        const z = String(e.zuheizung || "Keine").trim().toLowerCase();
        if (z && !["keine", "none", "nein", "0"].includes(z)) return false;
        if (String(e.zuheizungHinweis || "").trim()) return false;
      }
      return true;
    });

    const compareRows = this._archivePlzFilter
      ? baseFiltered.filter((e) => e.plzKey === this._archivePlzFilter)
      : baseFiltered;
    const mapEntries = this._archiveWpTypeFilter
      ? baseFiltered.filter((e) => e.wpTyp === this._archiveWpTypeFilter)
      : baseFiltered;
    const filtered = this._archivePlzFilter
      ? mapEntries.filter((e) => e.plzKey === this._archivePlzFilter)
      : mapEntries;

    return { typed, periods, activeSel, filtered, mapEntries, compareRows, useTazRange };
  }

  async _handleDeleteEntry(entry) {
    if (this._deletingId) return;
    const cfg = this._config || {};
    if (!cfg.pin || !String(cfg.pin).trim()) {
      this._archiveMsg = {
        type: "warn",
        text: "Zum Löschen bitte deine Schutz-PIN in den Karten-Einstellungen (Tab 1) hinterlegen.",
      };
      this._render();
      return;
    }

    if (this._deleteConfirmId !== entry.id) {
      this._deleteConfirmId = entry.id;
      clearTimeout(this._deleteTimer);
      this._deleteTimer = setTimeout(() => {
        this._deleteConfirmId = null;
        this._render();
      }, 5000);
      this._render();
      return;
    }

    clearTimeout(this._deleteTimer);
    this._deleteConfirmId = null;
    this._deletingId = entry.id;
    this._archiveMsg = { type: "info", text: "Lösche Eintrag …" };
    this._render();

    try {
      const apiUrl = cfg.api_url || DEFAULT_API_URL;
      const pinHash = await computeSha256(cfg.pin);
      const res = await fetch(apiUrl, {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "delete", id: entry.id, pinHash }),
      });
      const txt = await res.text();
      let json = null;
      try { json = JSON.parse(txt); } catch (_) {}

      if (res.ok && json && json.status === "ok") {
        this._archiveEntries = this._archiveEntries.filter((e) => e.id !== entry.id);
        _sharedArchiveCache.set(apiUrl, { ts: Date.now(), data: this._archiveEntries });
        if (this._selectedEntryId === entry.id) this._selectedEntryId = null;
        this._archiveMsg = { type: "ok", text: `Eintrag (${entry.typ} ${entry.zeitraum}) wurde gelöscht.` };
      } else {
        throw new Error(json?.message || `HTTP ${res.status}`);
      }
    } catch (err) {
      this._archiveMsg = { type: "err", text: `Löschen fehlgeschlagen: ${err.message || err}` };
    } finally {
      this._deletingId = null;
      this._render();
    }
  }

  _renderScatterSvg(filtered, isDarkTheme) {
    const xOptions = {
      aussenTemp: { label: "Ø Außentemperatur", unit: "°C", get: (e) => e.aussenTemp },
      vlTemp: { label: "Ø Vorlauftemperatur", unit: "°C", get: (e) => e.vlTemp },
      tempHub: { label: "Temperaturhub VL − AT", unit: "K", get: (e) => e.vlTemp !== null && e.aussenTemp !== null ? e.vlTemp - e.aussenTemp : null },
    };
    const yOptions = {
      az: { label: "AZ", unit: "", decimals: 2, get: (e) => e.azGesamt },
      carnotEta: { label: "Gütegrad η", unit: "%", decimals: 1, get: (e) => e.carnotEta },
    };
    const xMeta = xOptions[this._archiveExplorerX] || xOptions.aussenTemp;
    const yMeta = yOptions[this._archiveExplorerY] || yOptions.az;
    const isCarnotY = this._archiveExplorerY === "carnotEta";
    const pts = filtered.map((entry) => ({ entry, x: xMeta.get(entry), y: yMeta.get(entry) }))
      .filter((p) => p.x !== null && Number.isFinite(p.x) && p.y !== null && Number.isFinite(p.y));
    const W = 520, H = 250, padL = 44, padR = 16, padT = 20, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const textFill = isDarkTheme ? "#94a3b8" : "#64748b";
    const gridStroke = isDarkTheme ? "rgba(148,163,184,0.22)" : "rgba(148,163,184,0.38)";
    const zeroStroke = isDarkTheme ? "rgba(148,163,184,0.72)" : "rgba(71,85,105,0.65)";
    const control = '<div class="explorer-controls">' +
      '<label>Y-Achse <select id="arch-explorer-y">' +
      '<option value="az"' + (this._archiveExplorerY === "az" ? ' selected' : '') + '>Arbeitszahl (AZ)</option>' +
      '<option value="carnotEta"' + (this._archiveExplorerY === "carnotEta" ? ' selected' : '') + '>Carnot-Gütegrad η (%) [nur TAZ/WAZ]</option>' +
      '</select></label>' +
      '<label>X-Achse <select id="arch-explorer-x">' +
      '<option value="aussenTemp"' + (this._archiveExplorerX === "aussenTemp" ? ' selected' : '') + '>Ø Außentemperatur</option>' +
      '<option value="vlTemp"' + (this._archiveExplorerX === "vlTemp" ? ' selected' : '') + '>Ø Vorlauftemperatur</option>' +
      '<option value="tempHub"' + (this._archiveExplorerX === "tempHub" ? ' selected' : '') + '>Temperaturhub VL − AT</option>' +
      '</select></label>' +
      '<label>Farbe <select id="arch-explorer-color">' +
      '<option value="az"' + (this._archiveExplorerColor === "az" ? ' selected' : '') + '>Arbeitszahl (AZ)</option>' +
      '<option value="verteilung"' + (this._archiveExplorerColor === "verteilung" ? ' selected' : '') + '>Wärmeverteilung</option>' +
      '<option value="wpTyp"' + (this._archiveExplorerColor === "wpTyp" ? ' selected' : '') + '>WP-Typ</option>' +
      '<option value="messmethode"' + (this._archiveExplorerColor === "messmethode" ? ' selected' : '') + '>Messmethode</option>' +
      '</select></label>' +
      '<label class="explorer-trend"><input type="checkbox" id="arch-explorer-trend"' +
      (this._archiveExplorerTrend ? ' checked' : '') + '> OLS-Trendlinie</label></div>';

    if (pts.length === 0) {
      const emptyMsg = isCarnotY
        ? 'Der Carnot-Gütegrad η wird bewusst nur bei TAZ &amp; WAZ berechnet (längere Zeiträume werden durch zeitliche Temperaturmittel ohne Heizlast-Gewichtung verzerrt).'
        : 'Keine Datenpunkte für diese Achsen- und Filterauswahl vorhanden.';
      return control + '<div class="scatter-empty">' + emptyMsg + '</div>';
    }

    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    let minX = Math.min(...xs), maxX = Math.max(...xs);
    if (maxX - minX < 1) { minX -= 2; maxX += 2; }
    else {
      const padX = Math.max(0.7, (maxX - minX) * 0.08);
      minX -= padX; maxX += padX;
    }
    const minY = isCarnotY
      ? Math.max(10, Math.floor((Math.min(...ys) - 3) / 5) * 5)
      : Math.max(1.5, Math.floor((Math.min(...ys) - 0.4) * 2) / 2);
    let maxY = isCarnotY
      ? Math.min(90, Math.ceil((Math.max(...ys) + 3) / 5) * 5)
      : Math.min(7.5, Math.ceil((Math.max(...ys) + 0.4) * 2) / 2);
    if (!isCarnotY && maxY - minY < 1.5) maxY = minY + 1.5;
    if (isCarnotY && maxY - minY < 15) maxY = Math.min(90, minY + 15);

    const sx = (v) => padL + ((v - minX) / (maxX - minX)) * plotW;
    const sy = (v) => padT + plotH - ((v - minY) / (maxY - minY)) * plotH;
    const xStep = (maxX - minX) > 20 ? 5 : ((maxX - minX) > 10 ? 2 : 1);
    let xLines = "";
    const xStart = Math.ceil(minX / xStep) * xStep;
    for (let x = xStart; x <= maxX + 0.001; x += xStep) {
      const px = sx(x), isZero = Math.abs(x) < 0.0001;
      xLines += '<line x1="' + px.toFixed(1) + '" y1="' + padT + '" x2="' + px.toFixed(1) +
        '" y2="' + (padT + plotH) + '" stroke="' + (isZero ? zeroStroke : gridStroke) +
        '" stroke-width="' + (isZero ? 1.8 : 1.1) + '"/><text x="' + px.toFixed(1) +
        '" y="' + (H - 9) + '" text-anchor="middle" font-size="10" fill="' + textFill + '">' +
        fmtNum(x, 0) + '</text>';
    }
    const yStep = isCarnotY ? ((maxY - minY) > 35 ? 10 : 5) : (maxY - minY > 3.5 ? 1 : 0.5);
    let yLines = "";
    for (let y = minY; y <= maxY + 0.001; y += yStep) {
      const py = sy(y);
      yLines += '<line x1="' + padL + '" y1="' + py.toFixed(1) + '" x2="' + (padL + plotW) +
        '" y2="' + py.toFixed(1) + '" stroke="' + gridStroke +
        '" stroke-width="0.9" stroke-dasharray="2,3"/><text x="' + (padL - 6) +
        '" y="' + (py + 3.2).toFixed(1) + '" text-anchor="end" font-size="10" fill="' +
        textFill + '">' + (isCarnotY ? Math.round(y) + "%" : fmtNum(y, 1)) + '</text>';
    }

    let trendPath = "", trendInfo = "";
    if (this._archiveExplorerTrend && pts.length >= 2) {
      const n = pts.length;
      const sumX = pts.reduce((s, p) => s + p.x, 0);
      const sumY = pts.reduce((s, p) => s + p.y, 0);
      const sumXY = pts.reduce((s, p) => s + p.x * p.y, 0);
      const sumXX = pts.reduce((s, p) => s + p.x * p.x, 0);
      const denom = n * sumXX - sumX * sumX;
      if (Math.abs(denom) > 1e-9) {
        const slope = (n * sumXY - sumX * sumY) / denom;
        const intercept = (sumY - slope * sumX) / n;
        const meanY = sumY / n;
        let ssTot = 0, ssRes = 0;
        pts.forEach((p) => {
          const predicted = slope * p.x + intercept;
          ssTot += Math.pow(p.y - meanY, 2);
          ssRes += Math.pow(p.y - predicted, 2);
        });
        const r2 = ssTot > 1e-9 ? Math.max(0, 1 - ssRes / ssTot) : 0;
        trendPath = '<path d="M' + sx(minX).toFixed(1) + ',' + sy(slope * minX + intercept).toFixed(1) +
          ' L' + sx(maxX).toFixed(1) + ',' + sy(slope * maxX + intercept).toFixed(1) +
          '" fill="none" stroke="' + (isDarkTheme ? "#60a5fa" : "#2563eb") +
          '" stroke-width="2" stroke-dasharray="5,4" opacity="0.9"/>';
        trendInfo = ' · OLS R² ' + fmtNum(r2, 2);
      }
    }

    const wpColors = { LWWP: "#2563eb", SWWP: "#16a34a", WWWP: "#0891b2", LLWP: "#f59e0b", BWWP: "#8b5cf6" };
    const distributionColors = {
      "Fußbodenheizung (FBH)": "#16a34a", "Heizkörper (HK)": "#ea580c",
      "Mix (HK + FBH)": "#2563eb", "Wand-/Deckenheizung": "#8b5cf6", "Luft (Split)": "#06b6d4"
    };
    const methodColors = { extern: "#16a34a", mix: "#f59e0b", intern: "#64748b" };
    const pointColor = (entry) => {
      if (this._archiveExplorerColor === "wpTyp") return wpColors[entry.wpTyp] || "#64748b";
      if (this._archiveExplorerColor === "verteilung") return distributionColors[entry.verteilung] || "#64748b";
      if (this._archiveExplorerColor === "messmethode") {
        const m = String(entry.messmethode || "intern").toLowerCase();
        return methodColors[m] || (m.includes("extern") ? methodColors.extern : (m.includes("mix") ? methodColors.mix : methodColors.intern));
      }
      const style = getAzStyle(entry.azGesamt);
      return isDarkTheme ? style.darkColor : style.color;
    };

    const ordered = [...pts].sort((a, b) => Number(this._isOwnEntry(a.entry)) - Number(this._isOwnEntry(b.entry)));
    const dots = ordered.map((p) => {
      const x = sx(p.x), y = sy(p.y), own = this._isOwnEntry(p.entry);
      const selected = this._selectedEntryId === p.entry.id;
      const radius = selected ? 7 : (own ? 5.8 : 4.5);
      const fill = pointColor(p.entry);
      const title = (p.entry.nickname || "Anonym") + " · " + p.entry.typ + " " +
        formatPeriodDisplay(p.entry.typ, p.entry.zeitraum, true) + " · " + yMeta.label + " " +
        fmtNum(p.y, yMeta.decimals) + (yMeta.unit ? " " + yMeta.unit : "") +
        " · " + xMeta.label + ": " + fmtNum(p.x, 1) + " " + xMeta.unit;
      return '<g class="scatter-pt" data-pt-id="' + escapeHtml(p.entry.id) +
        '" style="cursor:pointer;"><title>' + escapeHtml(title) + '</title>' +
        (selected ? '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) +
          '" r="11" fill="' + fill + '" opacity="0.22"/>' : '') +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + radius +
        '" fill="' + fill + '" stroke="' + (own || selected ? (isDarkTheme ? "#f8fafc" : "#0f172a") : (isDarkTheme ? "#0f172a" : "#fff")) +
        '" stroke-width="' + (own || selected ? 2 : 1.2) + '"/>' +
        (own ? '<text x="' + x.toFixed(1) + '" y="' + (y - 10.5).toFixed(1) +
          '" text-anchor="middle" font-size="9" font-weight="700" fill="' + (isDarkTheme ? "#f8fafc" : "#0f172a") +
          '">Du</text>' : '') + '</g>';
    }).join("");

    const avgAz = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    const avgX = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    let legend = "";
    if (this._archiveExplorerColor === "az") {
      legend = '<span>Farbcodierung: <strong>Arbeitszahl-Skala</strong> (Blau ≥ 4,50 · Grün ≥ 4,00 · Gelb ≥ 3,50 · Orange ≥ 3,00 · Rot &lt; 3,00)</span>';
    } else {
      const entries = this._archiveExplorerColor === "wpTyp" ? Object.entries(wpColors) :
        (this._archiveExplorerColor === "verteilung" ? Object.entries(distributionColors) : Object.entries(methodColors));
      legend = entries.map((item) => '<span><i class="legend-dot" style="background:' + item[1] +
        ';"></i>' + escapeHtml(item[0]) + '</span>').join("");
    }

    const carnotNote = isCarnotY
      ? '<div class="explorer-legend" style="margin-top:3px;"><span>ℹ️ Carnot-Gütegrad η wird bewusst nur für <strong>TAZ &amp; WAZ</strong> berechnet (Monats-/Jahresmittel ohne Heizlast-Gewichtung verzerren η).</span></div>'
      : '';
    return control +
      '<div class="scatter-wrap"><div class="scatter-head"><span>' + escapeHtml(yMeta.label) + ' vs. ' + escapeHtml(xMeta.label) +
      ' (' + pts.length + ' Punkte)</span><span>Ø ' + escapeHtml(yMeta.label) + ' ' + fmtNum(avgAz, yMeta.decimals) +
      (yMeta.unit ? ' ' + yMeta.unit : '') + ' bei ' +
      fmtNum(avgX, 1) + ' ' + xMeta.unit + trendInfo + '</span></div>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" class="scatter-svg" role="img" aria-label="Data Explorer: ' + escapeHtml(yMeta.label) + ' gegen ' +
      escapeHtml(xMeta.label) + '">' + yLines + xLines + trendPath + dots + '</svg></div>' +
      '<div class="explorer-legend">' + legend + '</div>' + carnotNote;
  }


  _updateLivePreviewOnly() {
    const d = this._collectData();
    const azEl = this.shadowRoot.getElementById("live-az-val");
    const azLbl = this.shadowRoot.getElementById("live-az-lbl");
    const barEl = this.shadowRoot.getElementById("live-az-bar");
    const azStyle = getAzStyle(d.azGesamt);
    const isDarkTheme = this._isDarkMode();
    const col = isDarkTheme ? azStyle.darkColor : azStyle.color;
    if (azEl) {
      azEl.textContent = fmtNum(d.azGesamt, 2);
      azEl.style.color = col;
    }
    if (azLbl) azLbl.textContent = azStyle.label;
    if (barEl) {
      barEl.style.width = `${Math.round(azStyle.ratio * 100)}%`;
      barEl.style.background = col;
    }
  }

  // ---- Haupt-Render ----

  _render() {
    if (!this._config) return;
    this._rendered = true;
    const cfg = this._config;
    const isDarkTheme = this._isDarkMode();
    const sideBySide = this._isSideBySide();
    const showErfassen = sideBySide || this._view === "erfassen";
    const showArchiv = sideBySide || this._view === "archiv";
    const d = showErfassen ? this._collectData() : null;
    const azStyle = d ? getAzStyle(d.azGesamt) : getAzStyle(null);
    const azColor = isDarkTheme ? azStyle.darkColor : azStyle.color;
    const azBg = isDarkTheme ? azStyle.darkBg : azStyle.bg;
    const azBorder = isDarkTheme ? azStyle.darkBorder : azStyle.border;

    const t = isDarkTheme ? {
      cardBg: "#111827",
      cardBorder: "#1f2937",
      surface: "#1e293b",
      surfaceSoft: "#172033",
      inputBg: "#0f172a",
      border: "#334155",
      borderStrong: "#475569",
      text: "#f1f5f9",
      textMuted: "#94a3b8",
      btnSecBg: "#1e293b",
      trackBg: "rgba(148,163,184,0.22)",
      selBg: "rgba(37,99,235,0.18)",
    } : {
      cardBg: "#ffffff",
      cardBorder: "#e2e8f0",
      surface: "#f8fafc",
      surfaceSoft: "#f1f5f9",
      inputBg: "#ffffff",
      border: "#e2e8f0",
      borderStrong: "#cbd5e1",
      text: "#0f172a",
      textMuted: "#64748b",
      btnSecBg: "#ffffff",
      trackBg: "rgba(15,23,42,0.1)",
      selBg: "#eff6ff",
    };

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: var(--paper-font-body1_-_font-family, system-ui, -apple-system, sans-serif);
        }
        ha-card {
          container-type: inline-size;
          container-name: wpcard;
          padding: 14px 16px;
          color: ${t.text};
          background: ${t.cardBg};
          border: 1px solid ${t.cardBorder};
          border-radius: var(--ha-card-border-radius, 12px);
          box-sizing: border-box;
          transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 12px;
        }
        .title-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .header-right {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .theme-btn {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          border: 1px solid ${t.borderStrong};
          background: ${t.surface};
          color: ${t.text};
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0;
          line-height: 1;
        }
        .theme-btn:hover { border-color: var(--primary-color, #2563eb); }
        .theme-btn.active {
          border-color: var(--primary-color, #2563eb);
          background: ${t.selBg};
        }
        .report-drawer {
          padding: 11px 12px;
          margin-bottom: 12px;
          border-radius: 10px;
          background: ${t.surface};
          border: 1.5px solid var(--primary-color, #2563eb);
        }
        .report-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 8px;
          font-size: 12.5px;
        }
        .report-drawer select, .report-drawer textarea {
          padding: 6px 8px;
          border-radius: 6px;
          border: 1px solid ${t.borderStrong};
          background: ${t.inputBg};
          color: ${t.text};
          font-size: 12.5px;
          font-family: inherit;
          width: 100%;
          box-sizing: border-box;
        }
        .report-drawer textarea { resize: vertical; }
        .report-chk {
          display: flex;
          align-items: flex-start;
          gap: 7px;
          font-size: 11px;
          color: ${t.textMuted};
          line-height: 1.35;
          cursor: pointer;
          margin-top: 2px;
        }
        .report-chk input { margin-top: 2px; accent-color: var(--primary-color, #2563eb); }
        .logo-badge {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: linear-gradient(135deg, #2563eb, #0ea5e9);
          color: #fff;
          font-weight: 800;
          font-size: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .title {
          font-size: 15px;
          font-weight: 700;
          color: ${t.text};
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sub-meta {
          font-size: 11px;
          color: ${t.textMuted};
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .mode-switch {
          display: inline-flex;
          border-radius: 8px;
          padding: 2px;
          background: ${t.surfaceSoft};
          border: 1px solid ${t.border};
          flex-shrink: 0;
        }
        .mode-switch button {
          border: none;
          background: transparent;
          color: ${t.textMuted};
          font-size: 11.5px;
          font-weight: 700;
          padding: 4px 9px;
          border-radius: 6px;
          cursor: pointer;
          font-family: inherit;
        }
        .mode-switch button.active {
          background: var(--primary-color, #2563eb);
          color: #fff;
        }

        .split-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
          gap: 16px;
          align-items: start;
        }
        .split-pane { min-width: 0; }
        .split-pane-right {
          border-left: 1px solid ${t.border};
          padding-left: 16px;
        }
        .pane-heading {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: ${t.textMuted};
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        @container wpcard (max-width: 700px) {
          .split-layout {
            grid-template-columns: 1fr;
            gap: 14px;
          }
          .split-pane-right {
            border-left: none;
            padding-left: 0;
            border-top: 1px solid ${t.border};
            padding-top: 14px;
          }
        }

        .tabs-mode-archiv-grid { display: block; }
        @container wpcard (min-width: 720px) {
          .tabs-mode-kpis {
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          }
          .tabs-mode-kpis .kpi-box.span-full {
            grid-column: auto !important;
          }
          .tabs-mode-archiv-grid {
            display: grid;
            grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
            gap: 14px;
            align-items: start;
          }
          .tabs-mode-archiv-grid .arch-list {
            margin-top: 0 !important;
            max-height: 330px;
          }
        }
        @container wpcard (min-width: 1080px) {
          .tabs-mode-kpis {
            grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          }
          .split-layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
          }
        }

        .pill-row {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          margin-bottom: 10px;
        }
        .tab-btn {
          flex: 1 1 auto;
          min-width: 44px;
          border: 1px solid ${t.borderStrong};
          background: ${t.btnSecBg};
          color: ${t.textMuted};
          font-size: 12px;
          font-weight: 700;
          padding: 6px 8px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.15s ease;
          font-family: inherit;
        }
        .tab-btn.active {
          background: var(--primary-color, #2563eb);
          border-color: var(--primary-color, #2563eb);
          color: #fff;
        }
        .period-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          flex-wrap: wrap;
          margin-bottom: 10px;
          padding: 7px 10px;
          border-radius: 9px;
          background: ${t.surface};
          border: 1px solid ${t.border};
          font-size: 12px;
        }
        .period-nav {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .step-btn {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          border: 1px solid ${t.borderStrong};
          background: ${t.btnSecBg};
          color: ${t.text};
          font-size: 11px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0;
          font-family: inherit;
        }
        .step-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
        .period-text { font-weight: 600; color: ${t.text}; }
        .period-controls {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        .period-switch {
          display: inline-flex;
          border-radius: 7px;
          overflow: hidden;
          background: ${t.btnSecBg};
          border: 1px solid ${t.borderStrong};
        }
        .period-switch button {
          border: none;
          background: transparent;
          color: ${t.textMuted};
          font-size: 11px;
          font-weight: 600;
          padding: 3px 9px;
          cursor: pointer;
          font-family: inherit;
        }
        .period-switch button.active {
          background: var(--primary-color, #2563eb);
          color: #fff;
        }
        .az-hero {
          border-radius: 10px;
          padding: 12px 14px;
          margin-bottom: 10px;
          border: 1px solid ${azBorder};
          background: ${azBg};
        }
        .az-top {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 10px;
        }
        .az-left { display: flex; align-items: baseline; gap: 8px; }
        .az-value {
          font-size: 30px;
          font-weight: 800;
          line-height: 1;
          color: ${azColor};
          font-variant-numeric: tabular-nums;
        }
        .az-tag {
          font-size: 11px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 999px;
          background: ${isDarkTheme ? "rgba(15,23,42,0.35)" : "rgba(255,255,255,0.75)"};
          border: 1px solid ${azBorder};
          color: ${azColor};
        }
        .az-splits {
          display: flex;
          gap: 10px;
          font-size: 11px;
          color: ${t.textMuted};
          font-weight: 600;
        }
        .az-bar-track {
          margin-top: 8px;
          height: 6px;
          border-radius: 999px;
          background: ${t.trackBg};
          overflow: hidden;
        }
        .az-bar-fill {
          height: 100%;
          border-radius: 999px;
          width: ${Math.round(azStyle.ratio * 100)}%;
          background: ${azColor};
          transition: width 0.25s ease;
        }
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 10px;
        }
        .kpi-box {
          padding: 9px 11px;
          border-radius: 9px;
          background: ${t.surface};
          border: 1px solid ${t.border};
        }
        .kpi-box.span-full { grid-column: 1 / -1; }
        .kpi-label { font-size: 11px; color: ${t.textMuted}; margin-bottom: 2px; }
        .kpi-val { font-size: 14.5px; font-weight: 700; color: ${t.text}; font-variant-numeric: tabular-nums; }
        .kpi-sub {
          font-size: 10.5px;
          color: ${t.textMuted};
          margin-top: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .badge-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 10px;
          font-size: 11px;
        }
        .info-chip {
          padding: 2px 8px;
          border-radius: 6px;
          background: ${t.surface};
          color: ${t.textMuted};
          border: 1px solid ${t.border};
        }
        .info-chip.accent {
          color: ${azColor};
          border-color: ${azBorder};
          background: ${azBg};
          font-weight: 600;
        }
        .alert {
          padding: 8px 10px;
          border-radius: 8px;
          font-size: 12px;
          line-height: 1.4;
          margin-bottom: 10px;
        }
        .alert.err {
          background: ${isDarkTheme ? "rgba(220,38,38,0.16)" : "#fef2f2"};
          border: 1px solid ${isDarkTheme ? "rgba(248,113,113,0.45)" : "#fca5a5"};
          color: ${isDarkTheme ? "#fca5a5" : "#991b1b"};
        }
        .alert.warn {
          background: ${isDarkTheme ? "rgba(234,179,8,0.16)" : "#fefce8"};
          border: 1px solid ${isDarkTheme ? "rgba(250,204,21,0.45)" : "#fde047"};
          color: ${isDarkTheme ? "#fde047" : "#854d0e"};
        }
        .alert.ok {
          background: ${isDarkTheme ? "rgba(22,163,74,0.16)" : "#f0fdf4"};
          border: 1px solid ${isDarkTheme ? "rgba(74,222,128,0.45)" : "#86efac"};
          color: ${isDarkTheme ? "#86efac" : "#166534"};
        }
        .alert.info {
          background: ${isDarkTheme ? "rgba(37,99,235,0.16)" : "#eff6ff"};
          border: 1px solid ${isDarkTheme ? "rgba(96,165,250,0.45)" : "#93c5fd"};
          color: ${isDarkTheme ? "#93c5fd" : "#1e40af"};
        }
        .edit-toggle {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 10px;
          margin-bottom: 10px;
          border-radius: 8px;
          border: 1px dashed ${t.borderStrong};
          background: ${t.surface};
          color: ${t.text};
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
        }
        .edit-drawer {
          padding: 10px;
          margin-bottom: 10px;
          border-radius: 9px;
          background: ${t.surface};
          border: 1px solid ${t.border};
        }
        .edit-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 8px;
        }
        .field { display: flex; flex-direction: column; gap: 3px; }
        .field.full { grid-column: 1 / -1; }
        .field label { font-size: 11px; color: ${t.textMuted}; font-weight: 600; }
        .field input {
          padding: 6px 8px;
          border-radius: 6px;
          border: 1px solid ${t.borderStrong};
          background: ${t.inputBg};
          color: ${t.text};
          font-size: 12.5px;
          font-family: inherit;
          width: 100%;
          box-sizing: border-box;
        }
        .chip-row { display: flex; flex-wrap: wrap; gap: 5px; margin: 4px 0 8px; }
        .z-chip {
          font-size: 11px;
          padding: 4px 8px;
          border-radius: 999px;
          border: 1px solid ${t.borderStrong};
          background: ${t.btnSecBg};
          color: ${t.textMuted};
          cursor: pointer;
          font-family: inherit;
        }
        .z-chip.active {
          background: var(--primary-color, #2563eb);
          border-color: var(--primary-color, #2563eb);
          color: #fff;
          font-weight: 600;
        }
        .actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .btn-primary {
          flex: 1 1 180px;
          padding: 10px 14px;
          border: none;
          border-radius: 9px;
          background: ${this._confirmStep ? "#16a34a" : "var(--primary-color, #2563eb)"};
          color: #fff;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
        }
        .btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
        .btn-secondary {
          flex: 0 1 auto;
          padding: 9px 11px;
          border-radius: 9px;
          border: 1px solid ${t.borderStrong};
          background: ${t.btnSecBg};
          color: ${t.text};
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }
        .btn-link-sm {
          border: none;
          background: transparent;
          color: var(--primary-color, #2563eb);
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          padding: 2px 0;
          font-family: inherit;
        }

        /* Archiv-Styles */
        .arch-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 8px;
          flex-wrap: wrap;
        }
        .scope-btns {
          display: inline-flex;
          border-radius: 8px;
          overflow: hidden;
          background: ${t.btnSecBg};
          border: 1px solid ${t.borderStrong};
        }
        .scope-btns button {
          border: none;
          background: transparent;
          color: ${t.textMuted};
          font-size: 11.5px;
          font-weight: 700;
          padding: 5px 10px;
          cursor: pointer;
          font-family: inherit;
        }
        .scope-btns button.active {
          background: var(--primary-color, #2563eb);
          color: #fff;
        }
        .arch-periods {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          margin-bottom: 10px;
        }
        .p-chip {
          font-size: 11px;
          padding: 3px 9px;
          border-radius: 999px;
          border: 1px solid ${t.borderStrong};
          background: ${t.btnSecBg};
          color: ${t.textMuted};
          cursor: pointer;
          font-family: inherit;
        }
        .p-chip.active {
          background: var(--primary-color, #2563eb);
          border-color: var(--primary-color, #2563eb);
          color: #fff;
          font-weight: 600;
        }
        .scatter-wrap {
          border-radius: 10px;
          padding: 9px 11px 6px;
          margin-bottom: 10px;
          background: ${t.surface};
          border: 1px solid ${t.border};
        }
        .scatter-head {
          display: flex;
          justify-content: space-between;
          gap: 6px;
          font-size: 11px;
          color: ${t.textMuted};
          font-weight: 600;
          margin-bottom: 4px;
          flex-wrap: wrap;
        }
        .scatter-svg { width: 100%; height: auto; display: block; user-select: none; }
        .scatter-empty {
          padding: 16px 10px;
          text-align: center;
          font-size: 12px;
          color: ${t.textMuted};
          border-radius: 10px;
          background: ${t.surface};
          border: 1px solid ${t.border};
          margin-bottom: 10px;
        }
        .arch-v14-stats { margin: 8px 0 10px; }
        .arch-kpi-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(118px,1fr)); gap:6px; }
        .arch-kpi { min-width:0; padding:8px 9px; border-radius:9px; background:${t.surface}; border:1px solid ${t.border}; }
        .arch-kpi-label { font-size:9.5px; font-weight:800; color:${t.textMuted}; text-transform:uppercase; letter-spacing:.02em; }
        .arch-kpi-value { margin-top:3px; font-size:15px; line-height:1.2; font-weight:800; color:${t.text}; font-variant-numeric:tabular-nums; }
        .arch-kpi-sub { margin-top:3px; font-size:9.5px; color:${t.textMuted}; }
        .arch-compare-row { display:flex; flex-wrap:wrap; align-items:center; gap:5px; padding-top:8px; margin-top:7px; border-top:1px solid ${t.border}; }
        .arch-compare-label { font-size:10px; font-weight:800; color:${t.textMuted}; }
        .arch-wptyp { display:inline-flex; align-items:center; gap:5px; padding:4px 7px; border:1px solid ${t.borderStrong}; border-radius:8px; color:${t.text}; background:${t.btnSecBg}; font:inherit; font-size:10px; cursor:pointer; }
        .arch-wptyp.active { border-color:var(--primary-color,#2563eb); background:${t.selBg}; }
        .arch-filter-grid {
          display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr));
          gap:6px; margin:7px 0 6px;
        }
        .arch-filter-field {
          min-width:0; display:flex; flex-direction:column; gap:3px;
          color:${t.textMuted}; font-size:9.5px; font-weight:800;
        }
        .arch-filter-field select, .arch-filter-field input {
          min-width:0; width:100%; box-sizing:border-box; padding:6px 7px;
          border:1px solid ${t.borderStrong}; border-radius:7px;
          color:${t.text}; background:${t.inputBg}; font:inherit; font-size:10px;
        }
        .arch-date-range {
          display:flex; flex-wrap:wrap; align-items:center; gap:6px;
          padding:6px 7px; margin:0 0 7px; border-radius:8px;
          background:${t.surface}; border:1px dashed ${t.borderStrong};
          color:${t.textMuted}; font-size:10px;
        }
        .arch-date-range > span { font-weight:800; margin-right:4px; }
        .arch-date-range label { display:inline-flex; align-items:center; gap:4px; }
        .arch-date-range input {
          width:auto; max-width:142px; padding:4px 5px; border:1px solid ${t.borderStrong};
          border-radius:6px; color:${t.text}; background:${t.inputBg}; font:inherit; font-size:10px;
        }
        .arch-quick-row { display:flex; flex-wrap:wrap; align-items:center; gap:5px; margin:6px 0 9px; }
        .arch-filter-reset { margin-left:auto; font-size:10px; padding:4px 7px; }
        .arch-viz-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:8px; margin:6px 0 10px; }
        .arch-viz-panel, .arch-map-panel { min-width:0; border:1px solid ${t.border}; border-radius:10px; background:${t.surfaceSoft}; padding:8px; }
        .arch-viz-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:5px; margin-bottom:6px; font-size:10.5px; color:${t.text}; }
        .arch-viz-head span { color:${t.textMuted}; font-size:9.5px; }
        .explorer-controls { display:flex; flex-wrap:wrap; align-items:center; gap:5px; margin:0 0 6px; padding:5px 6px; border-radius:8px; background:${t.surface}; border:1px solid ${t.border}; font-size:10px; }
        .explorer-controls label { display:inline-flex; align-items:center; gap:3px; color:${t.textMuted}; font-weight:700; }
        .explorer-controls select { width:auto; max-width:142px; padding:3px 4px; border-radius:6px; border:1px solid ${t.borderStrong}; background:${t.inputBg}; color:${t.text}; font:inherit; font-size:10px; }
        .explorer-controls input { width:13px; height:13px; margin:0; accent-color:var(--primary-color,#2563eb); }
        .explorer-legend { display:flex; flex-wrap:wrap; align-items:center; gap:5px; margin:5px 0 0; font-size:9.5px; color:${t.textMuted}; }
        .legend-dot { display:inline-block; width:8px; height:8px; border-radius:50%; margin-right:3px; }
        .arch-map-wrap { min-height:210px; display:flex; justify-content:center; align-items:center; padding:3px; border-radius:8px; border:1px solid ${t.border}; background:${t.surface}; overflow:hidden; }
        .arch-map-svg { width:100%; height:auto; max-height:285px; display:block; }
        .plz-bubble { cursor:pointer; transition:opacity .15s ease; }
        .plz-bubble .main-dot { transition:stroke-width .15s ease; }
        .plz-bubble:hover .main-dot { stroke:${t.text}; stroke-width:2.5; }
        .arch-map-footnote { margin-top:5px; color:${t.textMuted}; font-size:9.5px; }
        .arch-map-clear { margin-top:5px; padding:3px 7px; border:1px solid ${t.borderStrong}; border-radius:6px; background:${t.btnSecBg}; color:${t.text}; font:inherit; font-size:10px; cursor:pointer; }
        @container wpcard (min-width:740px) { .arch-viz-grid { grid-template-columns:minmax(0,1.28fr) minmax(220px,.82fr); align-items:stretch; } .arch-map-wrap { flex:1; } }
        .arch-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          max-height: 290px;
          overflow-y: auto;
          padding-right: 2px;
        }
        .arch-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 8px 10px;
          border-radius: 9px;
          background: ${t.surface};
          border: 1px solid ${t.border};
          cursor: pointer;
          transition: border-color 0.15s, background 0.15s;
        }
        .arch-row.own { border-left: 3px solid var(--primary-color, #2563eb); }
        .arch-row.selected { border-color: var(--primary-color, #2563eb); background: ${t.selBg}; }
        .arch-main { min-width: 0; flex: 1; }
        .arch-top {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12.5px;
          font-weight: 700;
          color: ${t.text};
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .arch-sub {
          font-size: 11px;
          color: ${t.textMuted};
          margin-top: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .arch-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .az-pill {
          font-size: 12px;
          font-weight: 800;
          padding: 3px 8px;
          border-radius: 999px;
          font-variant-numeric: tabular-nums;
        }
        .btn-del {
          border: 1px solid ${t.borderStrong};
          background: ${t.btnSecBg};
          color: ${t.textMuted};
          border-radius: 6px;
          padding: 3px 6px;
          font-size: 11px;
          cursor: pointer;
          font-family: inherit;
        }
        .btn-del.confirm { background: #dc2626; border-color: #dc2626; color: #fff; font-weight: 700; }
        .arch-detail {
          margin-bottom: 8px;
          padding: 8px 10px;
          border-radius: 9px;
          font-size: 11.5px;
          line-height: 1.45;
          background: ${t.selBg};
          border: 1px solid var(--primary-color, #2563eb);
          color: ${t.text};
        }
      </style>

      <ha-card>
        <div class="header">
          <div class="title-wrap">
            <div class="logo-badge">WP</div>
            <div style="min-width:0">
              <div class="title">${escapeHtml(cfg.title || "WP-Statistik Community")}</div>
              <div class="sub-meta">
                ${escapeHtml(cfg.nickname || "Kein Nickname")}${cfg.wp_modell ? " · " + escapeHtml(cfg.wp_modell) : ""}
              </div>
            </div>
          </div>
          <div class="header-right">
            <button class="theme-btn ${this._reportOpen ? "active" : ""}" id="btn-report-toggle" title="Problem oder Fehler melden">
              🐛
            </button>
            <button class="theme-btn" id="btn-theme-toggle" title="${isDarkTheme ? "Auf helles Design umschalten" : "Auf dunkles Design umschalten"}">
              ${isDarkTheme ? "☀️" : "🌙"}
            </button>
            ${sideBySide ? `
              <span class="info-chip">${escapeHtml(cfg.wp_typ || "LWWP")}</span>
            ` : (cfg.show_archive_tab !== false ? `
              <div class="mode-switch">
                <button class="${this._view === "erfassen" ? "active" : ""}" data-view="erfassen">Erfassen</button>
                <button class="${this._view === "archiv" ? "active" : ""}" data-view="archiv">Archiv</button>
              </div>
            ` : `<span class="info-chip">${escapeHtml(cfg.wp_typ || "LWWP")}</span>`)}
          </div>
        </div>

        ${this._reportOpen ? this._renderReportDrawer() : ""}

        ${sideBySide ? `
          <div class="split-layout">
            <div class="split-pane">
              <div class="pane-heading"><span>Erfassen &amp; Prüfen</span></div>
              ${this._renderErfassenBody(d, azStyle, isDarkTheme, true)}
            </div>
            <div class="split-pane split-pane-right">
              <div class="pane-heading"><span>Community-Archiv &amp; Vergleich</span></div>
              ${this._renderArchivBody(isDarkTheme, true)}
            </div>
          </div>
        ` : (this._view === "erfassen"
          ? this._renderErfassenBody(d, azStyle, isDarkTheme, false)
          : this._renderArchivBody(isDarkTheme, false))}
      </ha-card>
    `;

    this._bindEvents(d, showErfassen, showArchiv);
  }

  _renderErfassenBody(d, azStyle, isDarkTheme, isSideBySide) {
    const cfg = this._config;
    const visibleTypes = this._getVisibleTypes();
    const canSend = d.blockingErrors.length === 0 && !this._sending && !(d.isBase && this._statsLoading);

    const periodToggleLabels = {
      TAZ: ["Gestern", "Heute"],
      WAZ: ["Vorwoche", "Akt. Woche"],
      MAZ: ["Vormonat", "Akt. Monat"],
      JAZ: ["Vorjahr", "Akt. Jahr"],
      PAZ: ["Vorperiode", "Akt. Periode"],
    };
    const [prevLbl, currLbl] = periodToggleLabels[d.typ] || ["Vorherig", "Aktuell"];

    const isPrevActive = d.isBase ? this._periodOffset === -1 : this._periodMode === "previous";
    const isCurrActive = d.isBase ? this._periodOffset === 0 : this._periodMode === "current";

    const subKpis = [];
    if (d.aussenTemp !== null || d.minAt !== null || d.maxAt !== null) {
      const mm = (d.minAt !== null || d.maxAt !== null)
        ? `Min ${fmtNum(d.minAt, 1)} / Max ${fmtNum(d.maxAt, 1)} °C`
        : "Außentemperatur";
      subKpis.push({ title: "Ø Außen", val: `${fmtNum(d.aussenTemp, 1)} °C`, sub: mm });
    }
    if (d.quellTemp !== null) {
      subKpis.push({
        title: "Ø Quelle",
        val: `${fmtNum(d.quellTemp, 1)} °C`,
        sub: d.quelle || "Sole / Brunnen",
      });
    }
    if (d.vlTemp !== null || d.rlTemp !== null) {
      const vlSubParts = [];
      if (d.deltaT !== null) vlSubParts.push(`ΔT ${fmtNum(d.deltaT, 1)} K`);
      if (d.carnotEta) vlSubParts.push(`Gütegrad η: ${fmtNum(d.carnotEta.eta, 1)} %`);
      subKpis.push({
        title: "Ø VL / RL",
        val: `${fmtNum(d.vlTemp, 1)} / ${fmtNum(d.rlTemp, 1)} °C`,
        sub: vlSubParts.length ? vlSubParts.join(" · ") : "Heizkreis",
      });
    }
    if (d.raumTemp !== null) {
      subKpis.push({ title: "Ø Raum", val: `${fmtNum(d.raumTemp, 1)} °C`, sub: "Innentemperatur" });
    }
    if (d.takte !== null || d.abtauungen !== null) {
      subKpis.push({
        title: "Takte / Abtau.",
        val: `${d.takte !== null ? d.takte : "–"} / ${d.abtauungen !== null ? d.abtauungen : "–"}`,
        sub: "Starts / Zyklen",
      });
    }

    const totalKpiCount = 2 + subKpis.length;
    const isOddTotal = totalKpiCount % 2 === 1;

    return `
      <div class="pill-row">
        ${visibleTypes.map((t) => `
          <button class="tab-btn ${t === d.typ ? "active" : ""}" data-tab="${t}">${t}</button>
        `).join("")}
      </div>

      <div class="period-bar">
        <div class="period-nav">
          ${d.isBase && d.typ !== "GAZ" ? `<button class="step-btn" id="btn-step-prev" title="Einen Zeitraum zurück">◀</button>` : ""}
          <div class="period-text">
            ${d.typ}: ${escapeHtml(d.zeitraumDisplay)}
            ${d.hasManualOverrides ? ' <span style="opacity:0.75">(angepasst)</span>' : ""}
          </div>
          ${d.isBase && d.typ !== "GAZ" ? `<button class="step-btn" id="btn-step-next" ${this._periodOffset >= 0 ? "disabled" : ""} title="Einen Zeitraum vor">▶</button>` : ""}
        </div>
        <div class="period-controls">
          ${d.typ === "GAZ" ? `
            <span class="info-chip" style="margin:0;">Gesamtzähler seit IBN</span>
          ` : `
            <div class="period-switch">
              <button class="${isPrevActive ? "active" : ""}" data-pmode="previous">${prevLbl}</button>
              <button class="${isCurrActive ? "active" : ""}" data-pmode="current">${currLbl}</button>
            </div>
          `}
          ${d.isBase ? `<button class="step-btn" id="btn-stats-refresh" title="Werte neu abrufen">${this._statsLoading ? "…" : "↻"}</button>` : ""}
        </div>
      </div>

      ${d.isBase && this._statsLoading ? `
        <div class="alert info">Lade Werte aus der Home-Assistant-Langzeitstatistik …</div>
      ` : ""}

      ${d.switchedWithoutPrevSensors ? `
        <div class="alert warn">
          Für <strong>${d.typ} (${prevLbl})</strong> sind noch keine eigenen Vorperioden- oder Snapshot-Sensoren hinterlegt – es werden die aktuellen Sensoren angezeigt. Ordne im Editor unter <em>2. Sensoren → Vorherig</em> einen Snapshot-Sensor zu oder wechsle auf den Modus <em>Basis-Sensoren</em>.
        </div>
      ` : ""}

      ${d.switchedWithoutCurrSensors ? `
        <div class="alert info">
          Für <strong>${d.typ} (${currLbl})</strong> sind noch keine laufenden Sensoren hinterlegt.
        </div>
      ` : ""}

      ${!d.hasConfiguredSensors && !d.hasManualOverrides ? `
        <div class="alert info">
          ${d.isBase
            ? `Noch keine <strong>Basis-Sensoren</strong> gewählt. Öffne den Karten-Editor (Stift-Symbol) unter <em>2. Sensoren</em> und wähle deine normalen Gesamtzähler (kWh) + Außentemperatur aus.`
            : `Für <strong>${d.typ}</strong> sind noch keine Sensoren hinterlegt. Öffne den Karten-Editor (Stift-Symbol) oder nutze unten <em>„Werte anpassen“</em>.`}
        </div>
      ` : ""}

      <div class="az-hero">
        <div class="az-top">
          <div class="az-left">
            <span class="az-value" id="live-az-val">${fmtNum(d.azGesamt, 2)}</span>
            <span class="az-tag" id="live-az-lbl">${azStyle.label}</span>
          </div>
          <div class="az-splits">
            ${d.azHeizen !== null ? `<span>Hz: ${fmtNum(d.azHeizen, 2)}</span>` : ""}
            ${d.azWW !== null ? `<span>WW: ${fmtNum(d.azWW, 2)}</span>` : ""}
          </div>
        </div>
        <div class="az-bar-track">
          <div class="az-bar-fill" id="live-az-bar"></div>
        </div>
      </div>

      <div class="kpi-grid ${isSideBySide ? "" : "tabs-mode-kpis"}">
        <div class="kpi-box" title="${escapeHtml(d.spezInfo.subHint)}">
          <div class="kpi-label">Strom Gesamt</div>
          <div class="kpi-val">${fmtNum(d.stromGesamt, 1)} kWh</div>
          <div class="kpi-sub">
            ${d.mode === "split"
              ? `Hz ${fmtNum(d.stromHeizen, 1)} · WW ${fmtNum(d.stromWW, 1)}${d.stromProQm !== null ? ` · ${d.spezInfo.formattedStromCompact}` : ""}`
              : (d.stromProQm !== null ? `${d.spezInfo.formattedStromCompact} (${d.flaeche} m²)` : "Gesamtzähler")}
          </div>
        </div>
        <div class="kpi-box" title="${escapeHtml(d.spezInfo.subHint)}">
          <div class="kpi-label">Wärme Gesamt${d.umweltMode ? " (+Strom)" : ""}</div>
          <div class="kpi-val">${fmtNum(d.waermeGesamt, 1)} kWh</div>
          <div class="kpi-sub">
            ${d.kwhProQm !== null
              ? `${d.spezInfo.formattedWaermeCompact}${d.wwAnteilPct !== null ? ` · WW ${fmtNum(d.wwAnteilPct, 0)} %` : ` (${d.flaeche} m²)`}`
              : (d.mode === "split" ? `Hz ${fmtNum(d.waermeHeizen, 1)} · WW ${fmtNum(d.waermeWW, 1)}` : "Erzeugte Wärme")}
          </div>
        </div>
        ${subKpis.map((k, idx) => `
          <div class="kpi-box ${isOddTotal && idx === subKpis.length - 1 ? "span-full" : ""}">
            <div class="kpi-label">${escapeHtml(k.title)}</div>
            <div class="kpi-val">${escapeHtml(k.val)}</div>
            <div class="kpi-sub">${escapeHtml(k.sub)}</div>
          </div>
        `).join("")}
      </div>

      <div class="badge-strip">
        ${d.quelle ? `<span class="info-chip">🌍 ${escapeHtml(d.quelle)}</span>` : ""}
        ${cfg.kaeltemittel ? `<span class="info-chip">❄️ ${escapeHtml(cfg.kaeltemittel)}</span>` : ""}
        ${d.isBase ? `<span class="info-chip">${d.typ === "GAZ" ? "🔢 HMU-Gesamtzähler" : "📊 HA-Langzeitstatistik"}</span>` : ""}
        ${d.usingSnapshot ? `<span class="info-chip accent">📸 24h/Perioden-Snapshot aktiv</span>` : ""}
        ${d.umweltMode ? `<span class="info-chip accent">Umweltertrag + Strom aktiv</span>` : ""}
        ${cfg.pin ? `<span class="info-chip">🔒 PIN-Schutz aktiv</span>` : `<span class="info-chip">Ohne Schutz-PIN</span>`}
        ${this._zuheizung.length ? `<span class="info-chip">🔥 ${escapeHtml(this._zuheizung.join(", "))}</span>` : ""}
      </div>

      ${d.blockingErrors.length > 0 ? `
        <div class="alert err">
          <strong>Senden gesperrt:</strong><br/>
          ${d.blockingErrors.map((e) => "• " + escapeHtml(e)).join("<br/>")}
        </div>
      ` : ""}

      ${d.warnings.length > 0 ? `
        <div class="alert warn">
          ${d.warnings.map((w) => "• " + escapeHtml(w)).join("<br/>")}
        </div>
      ` : ""}

      ${this._feedback ? `
        <div class="alert ${this._feedback.type}">
          ${escapeHtml(this._feedback.text)}
        </div>
      ` : ""}

      <button class="edit-toggle" id="btn-toggle-edit">
        <span>✏️ Werte, Zuheizung & Kommentar anpassen</span>
        <span>${this._editOpen ? "▲" : "▼"}</span>
      </button>

      ${this._editOpen ? this._renderEditDrawer(d) : ""}

      <div class="actions">
        <button class="btn-primary" id="btn-send" ${canSend ? "" : "disabled"}>
          ${this._sending
            ? "Wird gesendet …"
            : (this._confirmStep ? "✓ Jetzt verbindlich absenden?" : "Ins Community-Archiv senden")}
        </button>
        ${this._confirmStep ? `<button class="btn-secondary" id="btn-cancel-confirm">✕</button>` : ""}
        <button class="btn-secondary" id="btn-open-web" title="Im Web-Tool für PNG-Export & Forum-Tabelle öffnen">
          🌐 Web / PNG
        </button>
      </div>
    `;
  }

  _renderArchiveStats(rows, compareRows, isDarkTheme) {
    const validAz = rows.map((e) => e.azGesamt).filter((v) => v !== null && v > 0).sort((a, b) => a - b);
    const avgAz = validAz.length ? validAz.reduce((sum, v) => sum + v, 0) / validAz.length : null;
    let totalStrom = 0;
    let totalWaerme = 0;
    rows.forEach((e) => {
      if (e.stromGesamt > 0 && e.waermeGesamt > 0) {
        totalStrom += e.stromGesamt;
        totalWaerme += e.waermeGesamt;
      }
    });
    const weightedAz = totalStrom > 0 && totalWaerme > 0 ? totalWaerme / totalStrom : null;
    const q20 = archiveQuantile(validAz, 0.20);
    const median = archiveQuantile(validAz, 0.50);
    const q80 = archiveQuantile(validAz, 0.80);
    const areaStats = summarizeArchiveAreaMetrics(rows, this._archiveType);
    const wwShare = rows.map((e) => e.wwAnteil).filter((v) => v !== null && v >= 0 && v <= 100);
    const etaVals = rows.map((e) => e.carnotEta).filter((v) => v !== null && v > 0);
    const avg = (values) => values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null;
    const card = (label, value, sub) =>
      '<div class="arch-kpi"><div class="arch-kpi-label">' + label + '</div>' +
      '<div class="arch-kpi-value">' + value + '</div><div class="arch-kpi-sub">' + sub + '</div></div>';

    const cards = [
      card("Anlagen-Schnitt (Ø AZ)", fmtNum(avgAz, 2), validAz.length + " gültige AZ"),
      card("Energiegewichtet", fmtNum(weightedAz, 2), "Σ Wärme / Σ Strom"),
      card("Median &amp; Q20–80", fmtNum(median, 2), "Q20: " + fmtNum(q20, 2) + " · Q80: " + fmtNum(q80, 2)),
      '<div class="arch-kpi" title="Carnot-Gütegrad η wird bewusst nur bei TAZ &amp; WAZ berechnet, da längere Zeiträume durch zeitliche Temperaturmittel ohne Heizlast-Gewichtung verzerrt werden."><div class="arch-kpi-label">Ø Gütegrad <span style="text-transform:none;">η</span></div><div class="arch-kpi-value">' + (etaVals.length ? fmtNum(avg(etaVals), 1) + " %" : "–") + '</div><div class="arch-kpi-sub">' + (etaVals.length ? etaVals.length + " TAZ/WAZ-Werte" : "Nur bei TAZ &amp; WAZ") + '</div></div>',
      card(escapeHtml(areaStats.stromLabel), areaStats.avgStrom !== null ? fmtNum(areaStats.avgStrom, 1) + " " + escapeHtml(areaStats.unit) : "–", escapeHtml(areaStats.stromSub)),
      card(escapeHtml(areaStats.waermeLabel), areaStats.avgWaerme !== null ? fmtNum(areaStats.avgWaerme, 1) + " " + escapeHtml(areaStats.unit) : "–", escapeHtml(areaStats.waermeSub)),
      card("Ø WW-Anteil", wwShare.length ? fmtNum(avg(wwShare), 1) + " %" : "–", wwShare.length + " getrennt erfasst"),
    ].join("");

    const coreTypes = ["LWWP", "SWWP", "WWWP"];
    const compare = coreTypes.map((type) => {
      const subset = compareRows.filter((e) => e.wpTyp === type && e.azGesamt !== null && e.azGesamt > 0);
      const mean = subset.length ? subset.reduce((sum, e) => sum + e.azGesamt, 0) / subset.length : null;
      const style = getAzStyle(mean);
      const badgeColor = isDarkTheme ? style.darkColor : style.color;
      const badgeBg = isDarkTheme ? style.darkBg : style.bg;
      const badgeBorder = isDarkTheme ? style.darkBorder : style.border;
      const active = this._archiveWpTypeFilter === type ? " active" : "";
      return '<button type="button" class="arch-wptyp' + active + '" data-arch-wptyp="' + type + '">' +
        '<strong>' + type + '</strong><span class="az-pill" style="color:' + badgeColor +
        ';background:' + badgeBg + ';border:1px solid ' + badgeBorder + ';">Ø ' + fmtNum(mean, 2) +
        '</span><span class="arch-kpi-sub">(' + subset.length + ')</span></button>';
    }).join("");

    return '<div class="arch-v14-stats"><div class="arch-kpi-grid">' + cards +
      '</div><div class="arch-compare-row"><span class="arch-compare-label">WP-Typ-Vergleich:</span>' +
      compare + '</div></div>';
  }

  _renderDachMap(entries, isDarkTheme) {
    const groups = new Map();
    let mappedCount = 0;
    entries.forEach((entry) => {
      if (!entry.plzKey) return;
      mappedCount += 1;
      if (!groups.has(entry.plzKey)) {
        const info = parseDachPlzFromRegion(entry.wohngegend) || { x: 210, y: 210 };
        groups.set(entry.plzKey, {
          key: entry.plzKey,
          label: entry.plzLabel || entry.plzKey,
          x: info.x,
          y: info.y,
          count: 0,
          azSum: 0,
          azCount: 0,
        });
      }
      const group = groups.get(entry.plzKey);
      group.count += 1;
      if (entry.azGesamt !== null && entry.azGesamt > 0) {
        group.azSum += entry.azGesamt;
        group.azCount += 1;
      }
    });

    const maxCount = Math.max(1, ...Array.from(groups.values()).map((g) => g.count));
    const bubbles = Array.from(groups.values()).sort((a, b) => b.count - a.count).map((g) => {
      const average = g.azCount ? g.azSum / g.azCount : null;
      const style = getAzStyle(average);
      const fill = style.accent || (isDarkTheme ? style.darkColor : style.color);
      const radius = 8 + Math.round((Math.sqrt(g.count) / Math.sqrt(maxCount)) * 13);
      const selected = this._archivePlzFilter === g.key;
      const opacity = this._archivePlzFilter && !selected ? 0.38 : 0.92;
      return '<g class="plz-bubble" data-arch-plz="' + escapeHtml(g.key) +
        '" style="cursor:pointer;opacity:' + opacity + ';">' +
        (selected ? '<circle cx="' + g.x + '" cy="' + g.y + '" r="' + (radius + 5) +
          '" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-dasharray="3,2"/>' : '') +
        '<circle class="main-dot" cx="' + g.x + '" cy="' + g.y + '" r="' + radius +
          '" fill="' + fill + '" stroke="#ffffff" stroke-width="1.8"/>' +
        '<text x="' + g.x + '" y="' + (g.y + 3.5) +
          '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffffff" pointer-events="none">' +
          g.count + '</text><title>' + escapeHtml(g.label) + ' · ' + g.count +
          ' Einträge · Ø AZ ' + fmtNum(average, 2) + '</title></g>';
    }).join("");

    const countryFill = isDarkTheme ? "#334155" : "#cbd5e1";
    const countryFillSoft = isDarkTheme ? "#263449" : "#e2e8f0";
    const mapText = isDarkTheme ? "#cbd5e1" : "#64748b";
    const svg = [
      '<defs><linearGradient id="wpde-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + countryFillSoft +
        '"/><stop offset="100%" stop-color="' + countryFill + '"/></linearGradient></defs>',
      '<path d="M168 48 L196 54 L218 82 L262 80 L296 98 L314 146 L328 198 L312 222 L268 238 L246 266 L274 304 L254 348 L222 354 L194 352 L166 344 L130 344 L134 302 L110 278 L88 256 L88 214 L100 172 L132 104 L160 106 L164 72 Z" fill="url(#wpde-fill)" stroke="' + mapText + '" stroke-width="1.6" stroke-linejoin="round"/>',
      '<path d="M112 354 L168 350 L182 368 L172 396 L122 400 L104 380 Z" fill="' + countryFillSoft + '" stroke="' + mapText + '" stroke-width="1.4" stroke-linejoin="round"/>',
      '<text x="145" y="392" text-anchor="middle" font-size="10" font-weight="700" fill="' + mapText + '">CH</text>',
      '<path d="M184 354 L256 352 L272 326 L336 330 L348 368 L316 394 L250 390 L186 374 Z" fill="' + countryFillSoft + '" stroke="' + mapText + '" stroke-width="1.4" stroke-linejoin="round"/>',
      '<text x="295" y="385" text-anchor="middle" font-size="10" font-weight="700" fill="' + mapText + '">AT</text>',
      '<text x="210" y="32" text-anchor="middle" font-size="10.5" font-weight="700" fill="' + mapText + '">DE · AT · CH (2-stellige PLZ-Bereiche)</text>',
      bubbles,
    ].join("");

    const plzText = this._archivePlzFilter ? " · Filter: " + this._archivePlzFilter : "";
    return '<div class="arch-map-panel"><div class="arch-viz-head"><strong>🗺️ DACH-PLZ-Karte</strong>' +
      '<span>' + mappedCount + ' von ' + entries.length + ' mit PLZ/Land · ' + groups.size + ' Regionen' + plzText + '</span></div>' +
      '<div class="arch-map-wrap"><svg class="arch-map-svg" viewBox="0 0 420 430" role="img" aria-label="DACH-PLZ-Verteilungskarte">' +
      svg + '</svg></div>' +
      '<div class="arch-map-footnote">Kreisgröße = Anzahl · Farbe = durchschnittliche AZ · Klick filtert die Region</div>' +
      (this._archivePlzFilter ? '<button type="button" class="arch-map-clear" data-arch-clear-plz>PLZ-Filter entfernen ✕</button>' : '') +
      '</div>';
  }

  _renderArchivBody(isDarkTheme, isSideBySide) {
    if (this._archiveLoading && !this._archiveLoaded) {
      return `<div class="alert info">Lade Community-Archiv …</div>`;
    }
    if (this._archiveError) {
      return `
        <div class="alert err">${escapeHtml(this._archiveError)}</div>
        <button class="btn-secondary" id="btn-arch-reload">↻ Erneut versuchen</button>
      `;
    }

    const myCount = this._archiveEntries.filter((e) => this._isOwnEntry(e)).length;
    const { periods, activeSel, filtered, mapEntries, compareRows, useTazRange } = this._getFilteredArchive();
    const selEntry = filtered.find((e) => e.id === this._selectedEntryId) || null;
    const typeOptions = ["MAZ", "WAZ", "TAZ", "JAZ", "PAZ", "GAZ", "ALL"];

    const detailBoxHtml = selEntry ? `
      <div class="arch-detail">
        <div style="display:flex;justify-content:space-between;gap:8px;font-weight:700;">
          <span>${escapeHtml(selEntry.nickname || "Anonym")} · ${selEntry.typ} ${escapeHtml(formatPeriodDisplay(selEntry.typ, selEntry.zeitraum))}</span>
          <button class="btn-link-sm" id="btn-close-detail">✕</button>
        </div>
        <div style="opacity:0.8;margin-top:2px;">
          ${escapeHtml(selEntry.wpTyp)}${selEntry.quelle ? " (" + escapeHtml(selEntry.quelle) + ")" : ""}${selEntry.kaeltemittel ? " · " + escapeHtml(selEntry.kaeltemittel) : ""}${selEntry.wpModell ? " · " + escapeHtml(selEntry.wpModell) : ""}${selEntry.wohngegend ? " · " + escapeHtml(selEntry.wohngegend) : ""}
        </div>
        <div style="margin-top:4px;">
          <strong>AZ ${fmtNum(selEntry.azGesamt, 2)}</strong>
          ${selEntry.azHeizen !== null ? ` (Hz ${fmtNum(selEntry.azHeizen, 2)}` : ""}
          ${selEntry.azWW !== null ? ` / WW ${fmtNum(selEntry.azWW, 2)})` : (selEntry.azHeizen !== null ? ")" : "")}
          · Strom ${fmtNum(selEntry.stromGesamt, 1)} kWh${selEntry.stromProQm !== null ? ` (${escapeHtml(selEntry.spezInfo.formattedStromCompact)})` : ""}
          · Wärme ${fmtNum(selEntry.waermeGesamt, 1)} kWh${selEntry.kwhProQm !== null ? ` (${escapeHtml(selEntry.spezInfo.formattedWaermeCompact)})` : ""}
          ${selEntry.wwAnteil !== null ? ` · WW ${fmtNum(selEntry.wwAnteil, 0)} %` : ""}
        </div>
        <div style="margin-top:2px;opacity:0.8;">
          Ø AT: ${fmtNum(selEntry.aussenTemp, 1)} °C
          ${selEntry.quellTemp !== null ? ` · Quelle: ${fmtNum(selEntry.quellTemp, 1)} °C` : ""}
          ${selEntry.vlTemp !== null ? ` · VL/RL: ${fmtNum(selEntry.vlTemp, 1)}/${fmtNum(selEntry.rlTemp, 1)} °C` : ""}
          ${selEntry.carnotEta !== null ? ` · η: ${fmtNum(selEntry.carnotEta, 1)} %` : ""}
          ${selEntry.raumTemp !== null ? ` · RT: ${fmtNum(selEntry.raumTemp, 1)} °C` : ""}
        </div>
        ${selEntry.kommentar ? `<div style="margin-top:4px;font-style:italic;">„${escapeHtml(selEntry.kommentar)}“</div>` : ""}
      </div>
    ` : "";

    const listHtml = `
      <div class="arch-list" style="margin-top:${isSideBySide ? "6px" : "8px"};">
        ${filtered.length === 0 ? `
          <div class="scatter-empty" style="margin:0;">
            ${this._archiveScope === "mine" && !this._config?.nickname
              ? "Bitte Nickname im Karten-Editor eintragen, um eigene Einträge zu filtern."
              : "Keine Einträge für diese Auswahl vorhanden."}
          </div>
        ` : filtered.slice(0, 40).map((e) => {
          const st = getAzStyle(e.azGesamt);
          const col = isDarkTheme ? st.darkColor : st.color;
          const bg = isDarkTheme ? st.darkBg : st.bg;
          const brd = isDarkTheme ? st.darkBorder : st.border;
          const isOwn = this._isOwnEntry(e);
          const isSel = this._selectedEntryId === e.id;
          const isDelConf = this._deleteConfirmId === e.id;
          return `
            <div class="arch-row ${isOwn ? "own" : ""} ${isSel ? "selected" : ""}" data-entry-id="${escapeHtml(e.id)}">
              <div class="arch-main">
                <div class="arch-top">
                  <span>${escapeHtml(e.nickname || "Anonym")}${isOwn ? " (Du)" : ""}</span>
                  <span style="font-weight:500;font-size:11px;opacity:0.72;">
                    ${e.typ} · ${escapeHtml(formatPeriodDisplay(e.typ, e.zeitraum, true))}
                  </span>
                </div>
                <div class="arch-sub">
                  ${e.aussenTemp !== null ? `Ø ${fmtNum(e.aussenTemp, 1)} °C · ` : ""}${fmtNum(e.stromGesamt, 0)} / ${fmtNum(e.waermeGesamt, 0)} kWh${e.wpModell ? " · " + escapeHtml(e.wpModell) : ""}
                </div>
              </div>
              <div class="arch-right">
                <span class="az-pill" style="color:${col};background:${bg};border:1px solid ${brd};">
                  ${fmtNum(e.azGesamt, 2)}
                </span>
                ${isOwn ? `
                  <button class="btn-del ${isDelConf ? "confirm" : ""}" data-del-id="${escapeHtml(e.id)}" title="Eigenen Eintrag löschen">
                    ${this._deletingId === e.id ? "…" : (isDelConf ? "Löschen?" : "🗑️")}
                  </button>
                ` : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    return `
      <div class="arch-toolbar">
        <div class="scope-btns">
          <button class="${this._archiveScope === "mine" ? "active" : ""}" data-scope="mine">👤 Meine (${myCount})</button>
          <button class="${this._archiveScope === "community" ? "active" : ""}" data-scope="community">🌍 Alle (${this._archiveEntries.length})</button>
        </div>
        <div style="display:flex;gap:6px;">
          <button class="btn-secondary" style="padding:5px 8px;font-size:11.5px;" id="btn-arch-reload" title="Archiv neu laden">
            ${this._archiveLoading ? "…" : "↻"}
          </button>
          <button class="btn-secondary" style="padding:5px 8px;font-size:11.5px;" id="btn-open-arch-web" title="Vollständiges Web-Archiv öffnen">
            🌐
          </button>
        </div>
      </div>

      <div class="pill-row">
        ${typeOptions.map((t) => `
          <button class="tab-btn ${this._archiveType === t ? "active" : ""}" data-arch-type="${t}" style="padding:4px 6px;font-size:11px;">
            ${t === "ALL" ? "Alle" : t}
          </button>
        `).join("")}
      </div>

      ${periods.length > 0 ? `
        <div class="arch-periods">
          <button class="p-chip ${activeSel.length === 0 ? "active" : ""}" data-arch-period="__ALL__">
            Alle Zeiträume
          </button>
          ${periods.map(([p, cnt]) => `
            <button class="p-chip ${activeSel.includes(p) ? "active" : ""}" data-arch-period="${escapeHtml(p)}">
              ${escapeHtml(formatPeriodDisplay(this._archiveType === "ALL" ? "MAZ" : this._archiveType, p, true))} (${cnt})
            </button>
          `).join("")}
        </div>
      ` : ""}

      ${this._archiveMsg ? `
        <div class="alert ${this._archiveMsg.type}">${escapeHtml(this._archiveMsg.text)}</div>
      ` : ""}

      ${this._renderArchiveStats(filtered, compareRows, isDarkTheme)}

      <div class="arch-filter-grid">
        <label class="arch-filter-field">WP-Typ
          <select data-arch-filter="wpTyp">
            <option value="ALL"${this._archiveWpTypeFilter === "ALL" || !this._archiveWpTypeFilter ? " selected" : ""}>Alle WP-Typen</option>
            ${WP_TYPEN.map((type) => `<option value="${type}"${this._archiveWpTypeFilter === type ? " selected" : ""}>${type}</option>`).join("")}
          </select>
        </label>
        <label class="arch-filter-field">Verteilung
          <select data-arch-filter="verteilung">
            <option value="ALL"${this._archiveDistributionFilter === "ALL" ? " selected" : ""}>Alle Verteilungen</option>
            ${VERTEILUNGEN.map((value) => `<option value="${escapeHtml(value)}"${this._archiveDistributionFilter === value ? " selected" : ""}>${escapeHtml(value)}</option>`).join("")}
          </select>
        </label>
        <label class="arch-filter-field">Messmethode
          <select data-arch-filter="messmethode">
            <option value="ALL"${this._archiveMessFilter === "ALL" ? " selected" : ""}>Alle Messmethoden</option>
            ${MESSMETHODEN.map((method) => `<option value="${method.value}"${this._archiveMessFilter === method.value ? " selected" : ""}>${escapeHtml(method.label)}</option>`).join("")}
          </select>
        </label>
        <label class="arch-filter-field">Forum
          <select data-arch-filter="forum">
            <option value="ALL"${this._archiveForumFilter === "ALL" ? " selected" : ""}>Alle Foren</option>
            ${[...new Set(this._archiveEntries.flatMap((e) => e.forumList))].sort((a, b) => a.localeCompare(b, "de")).map((forum) => `<option value="${escapeHtml(forum)}"${this._archiveForumFilter === forum ? " selected" : ""}>${escapeHtml(forum)}</option>`).join("")}
          </select>
        </label>
        <label class="arch-filter-field arch-search-field">Suche
          <input type="search" id="arch-search" value="${escapeHtml(this._archiveSearch)}" placeholder="Nickname, Modell, Region …" />
        </label>
      </div>
      ${this._archiveType === "TAZ" ? `
        <div class="arch-date-range">
          <span>TAZ-Zeitraum eingrenzen</span>
          <label>Von <input type="date" id="arch-taz-from" value="${escapeHtml(this._archiveTazFrom)}" /></label>
          <label>Bis <input type="date" id="arch-taz-to" value="${escapeHtml(this._archiveTazTo)}" /></label>
          ${(this._archiveTazFrom || this._archiveTazTo) ? `<button type="button" class="btn-secondary" data-arch-clear-taz>Bereich löschen</button>` : ""}
        </div>
      ` : ""}

      <div class="arch-quick-row">
        <button type="button" class="p-chip ${this._archiveExternalOnly ? "active" : ""}" data-arch-quick="extern">🔬 Nur externer WMZ</button>
        <button type="button" class="p-chip ${this._archiveNoZuh ? "active" : ""}" data-arch-quick="no-zuh">🚫 Ohne Zuheizung</button>
        ${this._archivePlzFilter ? `<button type="button" class="p-chip active" data-arch-clear-plz>📍 ${escapeHtml(this._archivePlzFilter)} ✕</button>` : ""}
        ${(this._archivePlzFilter || this._archiveWpTypeFilter || this._archiveExternalOnly || this._archiveNoZuh) ? `<button type="button" class="btn-secondary arch-filter-reset" data-arch-quick="reset">Alle Filter zurücksetzen</button>` : ""}
      </div>

      <div class="arch-viz-grid">
        <div class="arch-viz-panel">
          <div class="arch-viz-head"><strong>📈 Data Explorer</strong></div>
          ${this._renderScatterSvg(filtered, isDarkTheme)}
        </div>
        ${this._renderDachMap(mapEntries, isDarkTheme)}
      </div>
      ${detailBoxHtml}
      ${listHtml}
    `;
  }

  _renderEditDrawer(d) {
    const cfg = this._config || {};
    const ov = this._getOverrides();
    const valOf = (key, fallbackNum) => {
      if (Object.prototype.hasOwnProperty.call(ov, key)) return ov[key];
      return fallbackNum !== null && fallbackNum !== undefined ? String(roundNum(fallbackNum, 1)) : "";
    };

    return `
      <div class="edit-drawer">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="font-size:12px;">Schnell-Korrektur (nur für diesen Versand)</strong>
          ${d.hasManualOverrides ? `<button class="btn-link-sm" id="btn-reset-ov">↺ Sensorwerte laden</button>` : ""}
        </div>
        <div class="edit-grid">
          <div class="field full">
            <label>Zeitraum (${d.typ === "MAZ" ? "JJJJ-MM" : d.typ === "WAZ" ? "JJJJ-KWxx" : d.typ === "TAZ" ? "JJJJ-MM-TT" : d.typ === "PAZ" ? "JJJJ-MM-TT bis JJJJ-MM-TT" : d.typ === "GAZ" ? "seit MM/JJJJ" : "JJJJ"})</label>
            <input type="text" data-ov="zeitraum" value="${escapeHtml(ov.zeitraum ?? d.zeitraum)}" />
          </div>
          ${d.mode === "split" ? `
            <div class="field">
              <label>Strom Heizen (kWh)</label>
              <input type="text" inputmode="decimal" data-ov="strom_heizen" value="${escapeHtml(valOf("strom_heizen", d.stromHeizen))}" />
            </div>
            <div class="field">
              <label>${d.umweltMode ? "Umweltertrag Heizen" : "Wärme Heizen"} (kWh)</label>
              <input type="text" inputmode="decimal" data-ov="waerme_heizen" value="${escapeHtml(valOf("waerme_heizen", d.rawWaermeHeizen))}" />
            </div>
            <div class="field">
              <label>Strom WW (kWh)</label>
              <input type="text" inputmode="decimal" data-ov="strom_ww" value="${escapeHtml(valOf("strom_ww", d.stromWW))}" />
            </div>
            <div class="field">
              <label>${d.umweltMode ? "Umweltertrag WW" : "Wärme WW"} (kWh)</label>
              <input type="text" inputmode="decimal" data-ov="waerme_ww" value="${escapeHtml(valOf("waerme_ww", d.rawWaermeWW))}" />
            </div>
          ` : `
            <div class="field">
              <label>Strom Gesamt (kWh)</label>
              <input type="text" inputmode="decimal" data-ov="strom_gesamt" value="${escapeHtml(valOf("strom_gesamt", d.stromGesamt))}" />
            </div>
            <div class="field">
              <label>${d.umweltMode ? "Umweltertrag Gesamt" : "Wärme Gesamt"} (kWh)</label>
              <input type="text" inputmode="decimal" data-ov="waerme_gesamt" value="${escapeHtml(valOf("waerme_gesamt", d.rawWaermeGesamt))}" />
            </div>
          `}
          <div class="field">
            <label>Ø Außentemp. (°C)</label>
            <input type="text" inputmode="decimal" data-ov="aussen_temp" value="${escapeHtml(valOf("aussen_temp", d.aussenTemp))}" />
          </div>
          <div class="field">
            <label>Ø Raumtemp. (°C)</label>
            <input type="text" inputmode="decimal" data-ov="raum_temp" value="${escapeHtml(valOf("raum_temp", d.raumTemp))}" />
          </div>
          ${(cfg.wp_typ === "SWWP" || cfg.wp_typ === "WWWP") ? `
          <div class="field">
            <label>Ø Quelltemp. (°C)</label>
            <input type="text" inputmode="decimal" data-ov="quell_temp" value="${escapeHtml(valOf("quell_temp", d.quellTemp))}" />
          </div>` : ""}
          <div class="field">
            <label>Ø Vorlauf (°C)</label>
            <input type="text" inputmode="decimal" data-ov="vl_temp" value="${escapeHtml(valOf("vl_temp", d.vlTemp))}" />
          </div>
          <div class="field">
            <label>Ø Rücklauf (°C)</label>
            <input type="text" inputmode="decimal" data-ov="rl_temp" value="${escapeHtml(valOf("rl_temp", d.rlTemp))}" />
          </div>
          <div class="field">
            <label>Takte</label>
            <input type="text" inputmode="numeric" data-ov="takte" value="${escapeHtml(valOf("takte", d.takte))}" />
          </div>
          <div class="field">
            <label>Abtauungen</label>
            <input type="text" inputmode="numeric" data-ov="abtauungen" value="${escapeHtml(valOf("abtauungen", d.abtauungen))}" />
          </div>
        </div>

        <div class="field" style="margin-bottom:6px;">
          <label>Zuheizung (optional)</label>
          <div class="chip-row">
            ${ZUHEIZUNG_OPTIONEN.map((z) => `
              <button type="button" class="z-chip ${this._zuheizung.includes(z) ? "active" : ""}" data-z="${escapeHtml(z)}">${escapeHtml(z)}</button>
            `).join("")}
          </div>
        </div>

        ${this._zuheizung.length ? `
          <div class="field" style="margin-bottom:8px;">
            <label>Zuheizung-Hinweis (z. B. ca. 200 kg Holz)</label>
            <input type="text" id="inp-zh-hinweis" value="${escapeHtml(this._zuheizungHinweis)}" placeholder="Optionaler Hinweis" />
          </div>
        ` : ""}

        <div class="field">
          <label>Kommentar (optional)</label>
          <input type="text" id="inp-kommentar" value="${escapeHtml(this._kommentar)}" placeholder="z. B. Heizkurve optimiert, viel Nebel..." />
        </div>
      </div>
    `;
  }

  _bindEvents(d, showErfassen, showArchiv) {
    const themeBtn = this.shadowRoot.getElementById("btn-theme-toggle");
    if (themeBtn) themeBtn.addEventListener("click", () => this._toggleTheme());

    const repToggle = this.shadowRoot.getElementById("btn-report-toggle");
    if (repToggle) {
      repToggle.addEventListener("click", () => {
        this._reportOpen = !this._reportOpen;
        this._reportFeedback = null;
        this._render();
      });
    }
    if (this._reportOpen) {
      const closeRep = () => { this._reportOpen = false; this._reportFeedback = null; this._render(); };
      const btnClose = this.shadowRoot.getElementById("btn-report-close");
      const btnCancel = this.shadowRoot.getElementById("btn-report-cancel");
      if (btnClose) btnClose.addEventListener("click", closeRep);
      if (btnCancel) btnCancel.addEventListener("click", closeRep);
      const catEl = this.shadowRoot.getElementById("rep-cat");
      if (catEl) catEl.addEventListener("change", () => { this._reportCategory = catEl.value; });
      const conEl = this.shadowRoot.getElementById("rep-contact");
      if (conEl) conEl.addEventListener("input", () => { this._reportContact = conEl.value; });
      const msgEl = this.shadowRoot.getElementById("rep-msg");
      if (msgEl) msgEl.addEventListener("input", () => { this._reportMessage = msgEl.value; });
      const diagEl = this.shadowRoot.getElementById("rep-diag");
      if (diagEl) diagEl.addEventListener("change", () => { this._reportIncludeDiag = diagEl.checked; });
      const sendRep = this.shadowRoot.getElementById("btn-report-send");
      if (sendRep) sendRep.addEventListener("click", () => this._handleSendReport(d || this._collectData()));
    }

    this.shadowRoot.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextView = btn.dataset.view;
        if (nextView === this._view) return;
        this._view = nextView;
        this._confirmStep = false;
        this._archiveMsg = null;
        if (this._view === "archiv" && !this._archiveLoaded) {
          this._loadArchive(false);
        } else {
          this._render();
        }
      });
    });

    if (showErfassen) {
      this.shadowRoot.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this._activeType = btn.dataset.tab;
          this._confirmStep = false;
          this._feedback = null;
          if (this._isBaseMode()) {
            this._periodOffset = this._periodMode === "current" ? 0 : -1;
            this._ensureBaseStatsLoaded(false);
          } else {
            this._lastStateSignature = this._computeSensorSignature();
            this._render();
          }
        });
      });

      this.shadowRoot.querySelectorAll("[data-pmode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this._periodMode = btn.dataset.pmode;
          this._confirmStep = false;
          this._feedback = null;
          if (this._isBaseMode()) {
            this._periodOffset = this._periodMode === "current" ? 0 : -1;
            this._ensureBaseStatsLoaded(false);
          } else {
            this._lastStateSignature = this._computeSensorSignature();
            this._render();
          }
        });
      });

      const stepPrev = this.shadowRoot.getElementById("btn-step-prev");
      if (stepPrev) {
        stepPrev.addEventListener("click", () => {
          this._periodOffset -= 1;
          this._periodMode = this._periodOffset === 0 ? "current" : "previous";
          this._confirmStep = false;
          this._feedback = null;
          this._ensureBaseStatsLoaded(false);
        });
      }

      const stepNext = this.shadowRoot.getElementById("btn-step-next");
      if (stepNext) {
        stepNext.addEventListener("click", () => {
          if (this._periodOffset >= 0) return;
          this._periodOffset = Math.min(0, this._periodOffset + 1);
          this._periodMode = this._periodOffset === 0 ? "current" : "previous";
          this._confirmStep = false;
          this._feedback = null;
          this._ensureBaseStatsLoaded(false);
        });
      }

      const statsRefresh = this.shadowRoot.getElementById("btn-stats-refresh");
      if (statsRefresh) {
        statsRefresh.addEventListener("click", () => this._ensureBaseStatsLoaded(true));
      }

      const toggleEdit = this.shadowRoot.getElementById("btn-toggle-edit");
      if (toggleEdit) {
        toggleEdit.addEventListener("click", () => {
          this._editOpen = !this._editOpen;
          this._render();
        });
      }

      const resetBtn = this.shadowRoot.getElementById("btn-reset-ov");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          this._overrides[this._getOverrideKey()] = {};
          this._render();
        });
      }

      this.shadowRoot.querySelectorAll("[data-ov]").forEach((inp) => {
        inp.addEventListener("input", () => {
          this._getOverrides()[inp.dataset.ov] = inp.value;
          this._updateLivePreviewOnly();
        });
        inp.addEventListener("change", () => this._render());
      });

      this.shadowRoot.querySelectorAll("[data-z]").forEach((chip) => {
        chip.addEventListener("click", () => {
          const z = chip.dataset.z;
          this._zuheizung = this._zuheizung.includes(z)
            ? this._zuheizung.filter((x) => x !== z)
            : [...this._zuheizung, z];
          this._render();
        });
      });

      const zhInp = this.shadowRoot.getElementById("inp-zh-hinweis");
      if (zhInp) zhInp.addEventListener("input", () => { this._zuheizungHinweis = zhInp.value; });

      const komInp = this.shadowRoot.getElementById("inp-kommentar");
      if (komInp) komInp.addEventListener("input", () => { this._kommentar = komInp.value; });

      const sendBtn = this.shadowRoot.getElementById("btn-send");
      if (sendBtn) sendBtn.addEventListener("click", () => this._handleSend());

      const cancelConfirm = this.shadowRoot.getElementById("btn-cancel-confirm");
      if (cancelConfirm) {
        cancelConfirm.addEventListener("click", () => {
          clearTimeout(this._confirmTimer);
          this._confirmStep = false;
          this._render();
        });
      }

      const openWeb = this.shadowRoot.getElementById("btn-open-web");
      if (openWeb) {
        openWeb.addEventListener("click", () => {
          window.open(this._buildMagicUrl(this._collectData()), "_blank", "noopener");
        });
      }
    }

    if (showArchiv) {
      this.shadowRoot.querySelectorAll("[data-scope]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this._archiveScope = btn.dataset.scope;
          this._selectedEntryId = null;
          this._archiveMsg = null;
          if (this._archiveScope === "mine") {
            this._archiveSelectedPeriods = [];
          } else {
            const typed = this._getArchiveScopedAndTyped();
            const periods = this._getArchiveAvailablePeriods(typed);
            this._archiveSelectedPeriods = periods.length > 0 ? [periods[0][0]] : [];
          }
          this._render();
        });
      });

      this.shadowRoot.querySelectorAll("[data-arch-type]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this._archiveType = btn.dataset.archType;
          this._archiveTazFrom = "";
          this._archiveTazTo = "";
          this._selectedEntryId = null;
          if (this._archiveScope === "community" && this._archiveType !== "ALL") {
            const typed = this._getArchiveScopedAndTyped();
            const periods = this._getArchiveAvailablePeriods(typed);
            this._archiveSelectedPeriods = periods.length > 0 ? [periods[0][0]] : [];
          } else {
            this._archiveSelectedPeriods = [];
          }
          this._render();
        });
      });

      this.shadowRoot.querySelectorAll("[data-arch-period]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = btn.dataset.archPeriod;
          this._archiveTazFrom = "";
          this._archiveTazTo = "";
          if (p === "__ALL__") {
            this._archiveSelectedPeriods = [];
          } else if (this._archiveSelectedPeriods.includes(p)) {
            this._archiveSelectedPeriods = this._archiveSelectedPeriods.filter((x) => x !== p);
          } else {
            this._archiveSelectedPeriods = [...this._archiveSelectedPeriods, p];
          }
          this._selectedEntryId = null;
          this._render();
        });
      });

      const reloadBtn = this.shadowRoot.getElementById("btn-arch-reload");
      if (reloadBtn) reloadBtn.addEventListener("click", () => this._loadArchive(true));

      const openArchWeb = this.shadowRoot.getElementById("btn-open-arch-web");
      if (openArchWeb) {
        openArchWeb.addEventListener("click", () => {
          window.open(this._config?.tool_url || DEFAULT_TOOL_URL, "_blank", "noopener");
        });
      }

      const closeDet = this.shadowRoot.getElementById("btn-close-detail");
      if (closeDet) {
        closeDet.addEventListener("click", () => {
          this._selectedEntryId = null;
          this._render();
        });
      }

      this.shadowRoot.querySelectorAll("[data-pt-id]").forEach((pt) => {
        pt.addEventListener("click", () => {
          const id = pt.dataset.ptId;
          this._selectedEntryId = this._selectedEntryId === id ? null : id;
          this._render();
        });
      });

      this.shadowRoot.querySelectorAll("[data-entry-id]").forEach((row) => {
        row.addEventListener("click", (ev) => {
          if (ev.target.closest("[data-del-id]")) return;
          const id = row.dataset.entryId;
          this._selectedEntryId = this._selectedEntryId === id ? null : id;
          this._render();
        });
      });

      this.shadowRoot.querySelectorAll("[data-arch-filter]").forEach((select) => {
        select.addEventListener("change", () => {
          const key = select.dataset.archFilter;
          if (key === "wpTyp") this._archiveWpTypeFilter = select.value === "ALL" ? "" : select.value;
          else if (key === "verteilung") this._archiveDistributionFilter = select.value;
          else if (key === "messmethode") this._archiveMessFilter = select.value;
          else if (key === "forum") this._archiveForumFilter = select.value;
          this._selectedEntryId = null;
          this._render();
        });
      });
      const archiveSearch = this.shadowRoot.getElementById("arch-search");
      if (archiveSearch) {
        archiveSearch.addEventListener("input", () => { this._archiveSearch = archiveSearch.value; });
        archiveSearch.addEventListener("change", () => {
          this._archiveSearch = archiveSearch.value;
          this._selectedEntryId = null;
          this._render();
        });
      }
      const tazFrom = this.shadowRoot.getElementById("arch-taz-from");
      const tazTo = this.shadowRoot.getElementById("arch-taz-to");
      const applyTazRange = () => {
        this._archiveTazFrom = tazFrom ? tazFrom.value : "";
        this._archiveTazTo = tazTo ? tazTo.value : "";
        this._archiveSelectedPeriods = [];
        this._selectedEntryId = null;
        this._render();
      };
      if (tazFrom) tazFrom.addEventListener("change", applyTazRange);
      if (tazTo) tazTo.addEventListener("change", applyTazRange);
      this.shadowRoot.querySelectorAll("[data-arch-clear-taz]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this._archiveTazFrom = "";
          this._archiveTazTo = "";
          this._selectedEntryId = null;
          this._render();
        });
      });

      const explorerY = this.shadowRoot.getElementById("arch-explorer-y");
      if (explorerY) explorerY.addEventListener("change", () => {
        this._archiveExplorerY = explorerY.value;
        this._render();
      });
      const explorerX = this.shadowRoot.getElementById("arch-explorer-x");
      if (explorerX) explorerX.addEventListener("change", () => {
        this._archiveExplorerX = explorerX.value;
        this._render();
      });
      const explorerColor = this.shadowRoot.getElementById("arch-explorer-color");
      if (explorerColor) explorerColor.addEventListener("change", () => {
        this._archiveExplorerColor = explorerColor.value;
        this._render();
      });
      const explorerTrend = this.shadowRoot.getElementById("arch-explorer-trend");
      if (explorerTrend) explorerTrend.addEventListener("change", () => {
        this._archiveExplorerTrend = explorerTrend.checked;
        this._render();
      });

      this.shadowRoot.querySelectorAll("[data-arch-wptyp]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const type = btn.dataset.archWptyp;
          this._archiveWpTypeFilter = this._archiveWpTypeFilter === type ? "" : type;
          this._selectedEntryId = null;
          this._render();
        });
      });
      this.shadowRoot.querySelectorAll("[data-arch-quick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const action = btn.dataset.archQuick;
          if (action === "extern") this._archiveExternalOnly = !this._archiveExternalOnly;
          else if (action === "no-zuh") this._archiveNoZuh = !this._archiveNoZuh;
          else if (action === "reset") {
            this._archiveExternalOnly = false;
            this._archiveNoZuh = false;
            this._archivePlzFilter = "";
            this._archiveWpTypeFilter = "";
            this._archiveDistributionFilter = "ALL";
            this._archiveMessFilter = "ALL";
            this._archiveForumFilter = "ALL";
            this._archiveSearch = "";
            this._archiveTazFrom = "";
            this._archiveTazTo = "";
          }
          this._selectedEntryId = null;
          this._render();
        });
      });
      this.shadowRoot.querySelectorAll("[data-arch-plz]").forEach((bubble) => {
        bubble.addEventListener("click", () => {
          const key = bubble.dataset.archPlz;
          this._archivePlzFilter = this._archivePlzFilter === key ? "" : key;
          this._selectedEntryId = null;
          this._render();
        });
      });
      this.shadowRoot.querySelectorAll("[data-arch-clear-plz]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this._archivePlzFilter = "";
          this._selectedEntryId = null;
          this._render();
        });
      });

      this.shadowRoot.querySelectorAll("[data-del-id]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const entry = this._archiveEntries.find((e) => e.id === btn.dataset.delId);
          if (entry) this._handleDeleteEntry(entry);
        });
      });
    }
  }
}

// ============================================================================
// HA VISUAL EDITOR: <wp-statistik-card-editor>
// ============================================================================

class WpStatistikCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._editorSection = "stamm";
    this._sensorTab = "MAZ";
    this._sensorPeriodSlot = "current";
    this._showPin = false;
    this._rendered = false;
    this._wpModels = _wpModelsCache.list || FALLBACK_WP_MODELS;
    this._modelsFetchStarted = false;
  }

  setConfig(config) {
    this._config = JSON.parse(JSON.stringify(config || {}));
    if (!this._config.base_sensors) this._config.base_sensors = {};
    if (!this._config.periods) this._config.periods = {};
    if (!this._config.periods_previous) this._config.periods_previous = {};
    if (!Array.isArray(this._config.foren)) this._config.foren = [];
    this._config.sensor_mode = resolveSensorMode(this._config);
    if (!this._modelsFetchStarted) {
      this._modelsFetchStarted = true;
      loadWpModels(this._config.models_url || DEFAULT_MODELS_URL).then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          this._wpModels = list;
          const act = this.shadowRoot?.activeElement;
          if (!act || (act.tagName !== "INPUT" && act.tagName !== "TEXTAREA")) {
            this._render();
          }
        }
      });
    }
    const active = this.shadowRoot?.activeElement;
    if (!this._rendered || !active || (active.tagName !== "INPUT" && active.tagName !== "TEXTAREA")) {
      this._render();
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._rendered) {
      this._render();
    } else {
      this.shadowRoot.querySelectorAll("ha-entity-picker").forEach((p) => {
        p.hass = hass;
      });
    }
  }

  _emitConfig() {
    const clean = JSON.parse(JSON.stringify(this._config));
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: clean },
      bubbles: true,
      composed: true,
    }));
  }

  _setRoot(key, val) {
    const next = { ...this._config, [key]: val };
    if (key === "wp_modell") next.wp_preset_id = "";
    this._config = next;
    this._emitConfig();
  }

  _applyWpPreset(presetId) {
    const id = String(presetId || "").trim();
    if (!id) {
      this._config = { ...this._config, wp_preset_id: "" };
      this._emitConfig();
      this._render();
      return;
    }
    const m = (this._wpModels || FALLBACK_WP_MODELS).find((x) => x.id === id);
    if (!m) return;
    this._config = {
      ...this._config,
      wp_preset_id: m.id,
      wp_modell: `${m.brand} ${m.model}`,
      wp_typ: m.wpTyp || this._config.wp_typ || "LWWP",
      kaeltemittel: m.kaeltemittel || "",
    };
    this._emitConfig();
    this._render();
  }

  _setBaseSensor(fieldKey, entityId) {
    const bs = { ...(this._config.base_sensors || {}) };
    const cleanVal = String(entityId || "").trim();
    if (cleanVal) bs[fieldKey] = cleanVal;
    else delete bs[fieldKey];
    this._config = { ...this._config, base_sensors: bs };
    this._emitConfig();
  }

  _setCardWidth(w) {
    const num = Math.max(1, Math.min(4, Number(w) || 1));
    const nextGrid = {
      ...(this._config.grid_options || {}),
      columns: num * 12,
      rows: this._config.grid_options?.rows || "auto",
    };
    this._config = { ...this._config, card_width: num, grid_options: nextGrid };
    this._emitConfig();
    this._render();
  }

  _setLayoutMode(mode) {
    const nextMode = mode === "side_by_side" ? "side_by_side" : "tabs";
    const updates = { layout_mode: nextMode };
    if (nextMode === "side_by_side" && getEffectiveCardWidth(this._config) < 2) {
      updates.card_width = 2;
      updates.grid_options = {
        ...(this._config.grid_options || {}),
        columns: 24,
        rows: this._config.grid_options?.rows || "auto",
      };
      updates.show_archive_tab = true;
    }
    this._config = { ...this._config, ...updates };
    this._emitConfig();
    this._render();
  }

  _setPeriodField(slot, typ, fieldKey, val) {
    const rootKey = slot === "previous" ? "periods_previous" : "periods";
    const container = { ...(this._config[rootKey] || {}) };
    const current = { ...(container[typ] || {}) };
    const isBool = typeof val === "boolean";
    const cleanVal = isBool ? val : String(val || "").trim();

    if (isBool) current[fieldKey] = cleanVal;
    else if (cleanVal) current[fieldKey] = cleanVal;
    else delete current[fieldKey];

    if (Object.keys(current).length > 0) container[typ] = current;
    else delete container[typ];

    this._config = { ...this._config, [rootKey]: container };
    this._emitConfig();
  }

  _getAllSensorEntities() {
    if (!this._hass?.states) return [];
    return Object.keys(this._hass.states)
      .filter((id) => id.startsWith("sensor.") || id.startsWith("input_number.") || id.startsWith("input_text.") || id.startsWith("counter."))
      .sort();
  }

  _countConfigured(obj) {
    if (!obj) return 0;
    return Object.entries(obj).filter(([k, v]) => {
      if (k === "snapshot_waerme_ist_gesamt") return false;
      if (typeof v === "boolean") return v;
      return Boolean(v && String(v).trim());
    }).length;
  }

  _render() {
    this._rendered = true;
    const cfg = this._config || {};
    const hasNativePicker = Boolean(customElements.get("ha-entity-picker"));
    const sensorIds = hasNativePicker ? [] : this._getAllSensorEntities();
    const sensorMode = resolveSensorMode(cfg);
    const bs = cfg.base_sensors || {};
    const pcCurr = (cfg.periods && cfg.periods[this._sensorTab]) || {};
    const pcPrev = (cfg.periods_previous && cfg.periods_previous[this._sensorTab]) || {};
    const activePc = this._sensorPeriodSlot === "previous" ? pcPrev : pcCurr;
    const effWidth = getEffectiveCardWidth(cfg);
    const layoutMode = cfg.layout_mode === "side_by_side" ? "side_by_side" : "tabs";
    const themeMode = cfg.theme_mode || "auto";
    const pazStart = Number(cfg.paz_start_month) || 5;
    const modelsList = this._wpModels || FALLBACK_WP_MODELS;
    const brandsMap = new Map();
    for (const m of modelsList) {
      if (!brandsMap.has(m.brand)) brandsMap.set(m.brand, []);
      brandsMap.get(m.brand).push(m);
    }
    const activePreset = modelsList.find((m) => m.id === cfg.wp_preset_id) || null;

    const slotLabels = {
      TAZ: ["Aktuell (Heute)", "Vorherig (Gestern)"],
      WAZ: ["Aktuell (Akt. Woche)", "Vorherig (Vorwoche)"],
      MAZ: ["Aktuell (Akt. Monat)", "Vorherig (Vormonat)"],
      JAZ: ["Aktuell (Akt. Jahr)", "Vorherig (Vorjahr)"],
      PAZ: ["Aktuell (Akt. Periode)", "Vorherig (Vorperiode)"],
      GAZ: ["Aktuell (Seit IBN)", "Vorherig (optional)"],
    };
    const [currSlotLbl, prevSlotLbl] = slotLabels[this._sensorTab] || ["Aktuell", "Vorherig"];

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: var(--paper-font-body1_-_font-family, system-ui, sans-serif);
          color: var(--primary-text-color);
        }
        .nav { display: flex; gap: 6px; margin-bottom: 12px; }
        .nav button {
          flex: 1;
          padding: 8px 10px;
          border-radius: 8px;
          border: 1px solid var(--divider-color, rgba(127,127,127,0.35));
          background: transparent;
          color: var(--secondary-text-color);
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
          font-family: inherit;
        }
        .nav button.active {
          background: var(--primary-color, #2563eb);
          border-color: var(--primary-color, #2563eb);
          color: #fff;
        }
        .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .grid.sensor-grid { grid-template-columns: 1fr; gap: 12px; }
        @media (max-width: 520px) { .grid { grid-template-columns: 1fr; } }
        .entity-id-preview {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11px;
          color: var(--secondary-text-color);
          padding: 2px 6px;
          border-radius: 5px;
          background: rgba(127, 127, 127, 0.08);
          word-break: break-all;
          margin-top: 2px;
        }
        .entity-id-preview.empty {
          opacity: 0.65;
          font-family: inherit;
        }
        .entity-power-warn {
          font-size: 11px;
          font-weight: 700;
          color: #b91c1c;
          background: rgba(220, 38, 38, 0.1);
          border: 1px solid rgba(220, 38, 38, 0.35);
          border-radius: 6px;
          padding: 4px 7px;
          margin-top: 3px;
          line-height: 1.35;
        }
        .field { display: flex; flex-direction: column; gap: 4px; }
        .field.full { grid-column: 1 / -1; }
        label { font-size: 12px; font-weight: 600; color: var(--secondary-text-color); }
        input[type="text"], input[type="password"], input[type="number"], input[type="month"], select {
          width: 100%;
          box-sizing: border-box;
          padding: 8px 10px;
          border-radius: 8px;
          border: 1px solid var(--divider-color, rgba(127,127,127,0.4));
          background: var(--card-background-color, #fff);
          color: var(--primary-text-color);
          font-size: 13px;
          font-family: inherit;
        }
        .hint { font-size: 11px; color: var(--secondary-text-color); line-height: 1.4; margin-top: 2px; }
        .info-box {
          padding: 9px 11px;
          border-radius: 8px;
          background: rgba(37,99,235,0.08);
          border: 1px solid rgba(59,130,246,0.35);
          font-size: 11.5px;
          line-height: 1.45;
          margin-bottom: 10px;
        }
        .chips { display: flex; flex-wrap: wrap; gap: 6px; }
        .chip {
          padding: 4px 9px;
          border-radius: 999px;
          border: 1px solid var(--divider-color, rgba(127,127,127,0.4));
          background: transparent;
          color: var(--secondary-text-color);
          font-size: 11.5px;
          cursor: pointer;
          font-family: inherit;
        }
        .chip.active {
          background: var(--primary-color, #2563eb);
          border-color: var(--primary-color, #2563eb);
          color: #fff;
          font-weight: 600;
        }
        .seg-row { display: flex; gap: 6px; }
        .seg-row button {
          flex: 1;
          padding: 8px 6px;
          border-radius: 8px;
          border: 1px solid var(--divider-color, rgba(127,127,127,0.4));
          background: transparent;
          color: var(--secondary-text-color);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
        }
        .seg-row button.active {
          background: var(--primary-color, #2563eb);
          border-color: var(--primary-color, #2563eb);
          color: #fff;
        }
        .switch-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 10px;
          border-radius: 8px;
          background: rgba(127,127,127,0.06);
          border: 1px solid var(--divider-color, rgba(127,127,127,0.22));
          margin-top: 4px;
        }
        .switch-row input[type="checkbox"] { width: 18px; height: 18px; margin-top: 2px; flex-shrink: 0; }
        .sub-tabs { display: flex; gap: 5px; margin-bottom: 8px; }
        .sub-tabs button {
          flex: 1;
          padding: 6px;
          border-radius: 7px;
          border: 1px solid var(--divider-color, rgba(127,127,127,0.35));
          background: transparent;
          color: var(--secondary-text-color);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
        }
        .sub-tabs button.active {
          background: var(--primary-color, #2563eb);
          border-color: var(--primary-color, #2563eb);
          color: #fff;
        }
        .group-title {
          grid-column: 1 / -1;
          font-size: 11.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: var(--secondary-text-color);
          margin-top: 6px;
          padding-bottom: 3px;
          border-bottom: 1px solid var(--divider-color, rgba(127,127,127,0.2));
        }
        .pin-wrap { display: flex; gap: 6px; }
        .pin-wrap button {
          padding: 0 10px;
          border-radius: 8px;
          border: 1px solid var(--divider-color, rgba(127,127,127,0.4));
          background: transparent;
          color: var(--primary-text-color);
          cursor: pointer;
        }
      </style>

      <div class="nav">
        <button class="${this._editorSection === "stamm" ? "active" : ""}" data-sec="stamm">1. Stammdaten</button>
        <button class="${this._editorSection === "sensoren" ? "active" : ""}" data-sec="sensoren">2. Sensoren</button>
        <button class="${this._editorSection === "optionen" ? "active" : ""}" data-sec="optionen">3. Optionen</button>
      </div>

      ${this._editorSection === "stamm" ? `
        <div class="grid">
          <div class="field">
            <label>Nickname (Pflichtfeld)</label>
            <input type="text" data-root="nickname" value="${escapeHtml(cfg.nickname || "")}" placeholder="z. B. MeinNickname" />
          </div>
          <div class="field">
            <label>Region / PLZ (erste 2 Ziffern für PLZ-Karte)</label>
            <input type="text" data-root="wohngegend" value="${escapeHtml(cfg.wohngegend || "")}" placeholder="z. B. Musterregion / 12xxx" />
          </div>
          <div class="field full">
            <label>WP-Modell Vorauswahl (Presets mit Leistungsdaten)</label>
            <select id="sel-wp-preset">
              <option value="">— Eigenes Modell / Freitext unten eingeben —</option>
              ${[...brandsMap.entries()].map(([brand, items]) => `
                <optgroup label="${escapeHtml(brand)}">
                  ${items.map((m) => {
                    const kwTxt = Number.isFinite(Number(m.nennKw)) ? ` (${fmtNum(Number(m.nennKw), 1)} kW` : " (";
                    const kmTxt = m.kaeltemittel ? ` · ${m.kaeltemittel})` : ")";
                    return `<option value="${escapeHtml(m.id)}" ${cfg.wp_preset_id === m.id ? "selected" : ""}>${escapeHtml(m.model)}${kwTxt}${kmTxt}</option>`;
                  }).join("")}
                </optgroup>
              `).join("")}
            </select>
            ${activePreset ? `<div class="hint" style="color:var(--primary-color,#2563eb);font-weight:600;">${escapeHtml(formatModelSpecs(activePreset))}</div>` : `<div class="hint">Füllt WP-Modell, WP-Typ und Kältemittel automatisch aus – oder einfach unten frei eintragen.</div>`}
          </div>
          <div class="field">
            <label>WP-Modell &amp; Leistung (Freitext / angepasst)</label>
            <input type="text" data-root="wp_modell" value="${escapeHtml(cfg.wp_modell || "")}" placeholder="z. B. Vaillant aroTHERM plus 75/6" />
          </div>
          <div class="field">
            <label>WP-Typ</label>
            <select id="sel-wp-typ" data-root="wp_typ">
              ${WP_TYPEN.map((t) => `<option value="${t}" ${cfg.wp_typ === t ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </div>
          ${(cfg.wp_typ === "SWWP" || cfg.wp_typ === "WWWP") ? `
          <div class="field">
            <label>Wärmequelle (optional)</label>
            <select data-root="quelle">
              ${QUELLEN_LISTE.map((q) => `<option value="${escapeHtml(q)}" ${(cfg.quelle || "") === q ? "selected" : ""}>${q ? escapeHtml(q) : "— Keine Angabe —"}</option>`).join("")}
            </select>
          </div>` : ""}
          <div class="field">
            <label>Inbetriebnahme-Monat (für GAZ seit IBN)</label>
            <input type="month" data-root="ibn_datum" value="${escapeHtml(cfg.ibn_datum || "")}" />
          </div>
          <div class="field">
            <label>Kältemittel (optional)</label>
            <select data-root="kaeltemittel">
              ${KAELTEMITTEL_LISTE.map((k) => `<option value="${escapeHtml(k)}" ${(cfg.kaeltemittel || "") === k ? "selected" : ""}>${k ? escapeHtml(k) : "— Keine Angabe —"}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>Beheizte Wohnfläche (m²)</label>
            <input type="number" data-root="flaeche" value="${escapeHtml(cfg.flaeche || "")}" placeholder="z. B. 160" />
          </div>
          <div class="field">
            <label>Gebäude / Baujahr</label>
            <input type="text" data-root="gebaeude" value="${escapeHtml(cfg.gebaeude || "")}" placeholder="z. B. Altbau 1985, teilsaniert" />
          </div>
          <div class="field">
            <label>Wärmeverteilung</label>
            <select data-root="verteilung">
              ${VERTEILUNGEN.map((v) => `<option value="${escapeHtml(v)}" ${cfg.verteilung === v ? "selected" : ""}>${escapeHtml(v)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>Messmethode</label>
            <select data-root="messmethode">
              ${MESSMETHODEN.map((m) => `<option value="${m.value}" ${cfg.messmethode === m.value ? "selected" : ""}>${escapeHtml(m.label)}</option>`).join("")}
            </select>
          </div>
          <div class="field full">
            <label>Foren (Mehrfachauswahl)</label>
            <div class="chips">
              ${FOREN_LISTE.map((f) => `
                <button type="button" class="chip ${(cfg.foren || []).includes(f) ? "active" : ""}" data-forum="${escapeHtml(f)}">${escapeHtml(f)}</button>
              `).join("")}
            </div>
          </div>
          <div class="field">
            <label>Weiteres Forum (Freitext)</label>
            <input type="text" data-root="forum_freitext" value="${escapeHtml(cfg.forum_freitext || "")}" placeholder="Optional" />
          </div>
          <div class="field">
            <label>Schutz-PIN (optional, wird per SHA-256 gehasht)</label>
            <div class="pin-wrap">
              <input type="${this._showPin ? "text" : "password"}" data-root="pin" value="${escapeHtml(cfg.pin || "")}" placeholder="Frei wählbar" />
              <button type="button" id="btn-toggle-pin" title="Anzeigen/Verbergen">${this._showPin ? "🙈" : "👁️"}</button>
            </div>
          </div>
        </div>
      ` : ""}

      ${this._editorSection === "sensoren" ? `
        <div class="field full" style="margin-bottom:10px;">
          <label>Sensor-Modus</label>
          <div class="seg-row">
            <button type="button" class="${sensorMode === "base" ? "active" : ""}" data-smode="base">
              ⚡ Einfach: Basis-Sensoren
            </button>
            <button type="button" class="${sensorMode === "periods" ? "active" : ""}" data-smode="periods">
              🛠️ Erweitert: Eigene Zeiträume
            </button>
          </div>
        </div>

        ${!hasNativePicker ? `
          <datalist id="ha-sensor-list">
            ${sensorIds.map((id) => `<option value="${escapeHtml(id)}"></option>`).join("")}
          </datalist>
        ` : ""}

        ${sensorMode === "base" ? `
          <div class="info-box">
            <strong>Ohne eigene Helfer oder YAML:</strong> Wähle einmalig deine normalen <strong>Gesamtzähler (kWh)</strong> und Temperatursensoren aus. Die Karte berechnet <strong>TAZ, WAZ, MAZ, JAZ, PAZ</strong> aus der Langzeitstatistik sowie <strong>GAZ (seit IBN)</strong> direkt aus den aktuellen Zählerständen.
          </div>
          <div class="grid sensor-grid">
            <div class="group-title">Getrennt: Heizen &amp; Warmwasser (Gesamtzähler)</div>
            ${BASE_SENSOR_FIELDS.filter((f) => f.group === "split").map((f) => this._renderEntityField(f, bs[f.key] || "", hasNativePicker, "base")).join("")}
            <div class="group-title">Alternativ: Nur Gesamtwerte (Gesamtzähler)</div>
            ${BASE_SENSOR_FIELDS.filter((f) => f.group === "total").map((f) => this._renderEntityField(f, bs[f.key] || "", hasNativePicker, "base")).join("")}
            <div class="group-title">Optionale Temperaturen &amp; Zähler</div>
            ${BASE_SENSOR_FIELDS.filter((f) => f.group === "opt").map((f) => this._renderEntityField(f, bs[f.key] || "", hasNativePicker, "base")).join("")}
            <div class="field full">
              <div class="hint">Hinweis zu Vorlauf/Rücklauf: Die HA-Langzeitstatistik mittelt Temperaturen über den gesamten Zeitraum (inkl. Stillstandszeiten). Für kompressor-gefilterte VL/RL-Werte kann alternativ der Modus <em>Erweitert</em> genutzt werden.</div>
            </div>
            <div class="field full">
              <label>Heizperiode (PAZ) beginnt im Monat</label>
              <select data-root-num="paz_start_month">
                ${MONTHS_DE.map((m, idx) => `<option value="${idx + 1}" ${pazStart === (idx + 1) ? "selected" : ""}>${m} (01.${String(idx + 1).padStart(2, "0")}.)</option>`).join("")}
              </select>
            </div>
          </div>
        ` : `
          <div class="sub-tabs">
            ${PERIOD_TYPES.map((p) => {
              const count = this._countConfigured(cfg.periods?.[p.key]) + this._countConfigured(cfg.periods_previous?.[p.key]);
              return `<button type="button" class="${this._sensorTab === p.key ? "active" : ""}" data-stab="${p.key}">
                ${p.key}${count > 0 ? ` (${count})` : ""}
              </button>`;
            }).join("")}
          </div>

          <div class="seg-row" style="margin-bottom:10px;">
            <button type="button" class="${this._sensorPeriodSlot === "current" ? "active" : ""}" data-pslot="current">
              ${currSlotLbl} (${this._countConfigured(pcCurr)})
            </button>
            <button type="button" class="${this._sensorPeriodSlot === "previous" ? "active" : ""}" data-pslot="previous">
              ${prevSlotLbl} (${this._countConfigured(pcPrev)})
            </button>
          </div>

          ${this._sensorPeriodSlot === "previous" ? `
            <div class="hint" style="margin-bottom:10px;">
              Datenquelle für <strong>${prevSlotLbl}</strong>: Wähle einen <strong>Snapshot-Sensor</strong> (z. B. <code>sensor.wp_taz_vortag_snapshot</code>) oder einzelne Vorperioden-Sensoren.
            </div>
            <div class="grid" style="margin-bottom:10px;">
              <div class="group-title">Snapshot-Sensor (empfohlen)</div>
              <div class="field full">
                ${hasNativePicker ? `
                  <ha-entity-picker
                    label="Snapshot-Sensor (Attribute wie strom_heizen, waerme_heizen, aussen_temp …)"
                    data-entity-field="snapshot_entity"
                    data-entity-target="period"
                    value="${escapeHtml(pcPrev.snapshot_entity || "")}"
                    allow-custom-entity
                  ></ha-entity-picker>
                ` : `
                  <label>Snapshot-Sensor (optional)</label>
                  <input type="text" list="ha-sensor-list" data-entity-input="snapshot_entity" data-entity-target="period" value="${escapeHtml(pcPrev.snapshot_entity || "")}" placeholder="sensor.wp_taz_vortag_snapshot" />
                `}
              </div>
              <div class="field full">
                <label class="switch-row">
                  <input type="checkbox" data-pcheck="snapshot_waerme_ist_gesamt" ${pcPrev.snapshot_waerme_ist_gesamt !== false ? "checked" : ""} />
                  <div>
                    <strong>Snapshot-Wärme ist bereits Gesamtwärme</strong>
                    <div class="hint">Verhindert doppeltes Addieren bei aktivem Umweltertrag-Modus.</div>
                  </div>
                </label>
              </div>
              <div class="field full">
                <label class="switch-row">
                  <input type="checkbox" data-pcheck="auto_last_period" ${pcPrev.auto_last_period ? "checked" : ""} />
                  <div>
                    <strong>HA Utility-Meter <code>last_period</code>-Attribut automatisch nutzen</strong>
                    <div class="hint">Aktivieren, wenn die laufenden Energie-Sensoren HA-Verbrauchszähler mit <code>last_period</code>-Attribut sind.</div>
                  </div>
                </label>
              </div>
            </div>
          ` : `
            <div class="hint" style="margin-bottom:10px;">
              Wähle für <strong>${this._sensorTab} (${currSlotLbl})</strong> deine laufenden Home-Assistant-Sensoren aus. Entweder <em>Getrennt (Heizen + WW)</em> oder nur <em>Gesamt</em> belegen.
            </div>
          `}

          <div class="grid sensor-grid">
            <div class="group-title">${this._sensorPeriodSlot === "previous" ? "Optional: Einzelne Vorperioden-Sensoren (überschreiben Snapshot)" : "Getrennt: Heizen & Warmwasser"}</div>
            ${SENSOR_FIELDS.filter((f) => f.group === "split").map((f) => this._renderEntityField(f, activePc[f.key] || "", hasNativePicker, "period")).join("")}
            <div class="group-title">Alternativ: Nur Gesamtwerte</div>
            ${SENSOR_FIELDS.filter((f) => f.group === "total").map((f) => this._renderEntityField(f, activePc[f.key] || "", hasNativePicker, "period")).join("")}
            <div class="group-title">Optionale Temperaturen, Takte & Zeitraum</div>
            ${SENSOR_FIELDS.filter((f) => f.group === "opt" || f.group === "meta").map((f) => this._renderEntityField(f, activePc[f.key] || "", hasNativePicker, "period")).join("")}
          </div>
        `}
      ` : ""}

      ${this._editorSection === "optionen" ? `
        <div class="grid">
          <div class="field full">
            <label>Farbschema (zusätzlich per 🌙 / ☀️ direkt auf der Karte umschaltbar)</label>
            <div class="seg-row">
              <button type="button" class="${themeMode === "auto" ? "active" : ""}" data-tmode="auto">Auto (HA)</button>
              <button type="button" class="${themeMode === "light" ? "active" : ""}" data-tmode="light">☀️ Hell</button>
              <button type="button" class="${themeMode === "dark" ? "active" : ""}" data-tmode="dark">🌙 Dunkel</button>
            </div>
          </div>

          <div class="field full">
            <label>Ansichts-Modus (Erfassen &amp; Archiv)</label>
            <div class="seg-row">
              <button type="button" class="${layoutMode === "tabs" ? "active" : ""}" data-lmode="tabs">
                🔀 Umschaltbar (Tabs)
              </button>
              <button type="button" class="${layoutMode === "side_by_side" ? "active" : ""}" data-lmode="side_by_side">
                ◫ Nebeneinander
              </button>
            </div>
            <div class="hint">Bei <em>Nebeneinander</em> werden Erfassen (links) und Archiv/Diagramm (rechts) gleichzeitig angezeigt; auf schmalen Displays stapeln sie sich automatisch untereinander.</div>
          </div>

          <div class="field full">
            <label>Kartenbreite (1–4 Spalten im HA Sections-Layout)</label>
            <div class="seg-row">
              ${[1, 2, 3, 4].map((w) => `
                <button type="button" class="${effWidth === w ? "active" : ""}" data-cwidth="${w}">
                  ${w} ${w === 1 ? "(Standard)" : w === 2 ? "(Ideal Split)" : w === 3 ? "(Breit)" : "(Voll)"}
                </button>
              `).join("")}
            </div>
            <div class="hint">Setzt die Grid-Breite auf ${effWidth * 12} Spalten. Tipp: Im Dashboard-Abschnitt (Section) die Spaltenbreite ggf. ebenfalls auf mindestens ${effWidth} stellen.</div>
          </div>

          <div class="field">
            <label>Kartentitel</label>
            <input type="text" data-root="title" value="${escapeHtml(cfg.title || "WP-Statistik Community")}" />
          </div>
          <div class="field">
            <label>Standard-Ansicht</label>
            <select data-root="default_type">
              ${PERIOD_TYPES.map((p) => `<option value="${p.key}" ${cfg.default_type === p.key ? "selected" : ""}>${p.key} (${p.full})</option>`).join("")}
            </select>
          </div>
          <div class="field full">
            <label>Standard-Zeitraum beim Öffnen</label>
            <select data-root="default_period_mode">
              <option value="previous" ${cfg.default_period_mode !== "current" ? "selected" : ""}>Vorheriger Zeitraum (z. B. Vormonat / Gestern – ideal für abgeschlossene Werte)</option>
              <option value="current" ${cfg.default_period_mode === "current" ? "selected" : ""}>Laufender Zeitraum (z. B. aktueller Monat / Heute)</option>
            </select>
          </div>
          <div class="field full">
            <label class="switch-row">
              <input type="checkbox" data-check="umweltertrag_modus" ${cfg.umweltertrag_modus ? "checked" : ""} />
              <div>
                <strong>Wärmesensoren liefern nur Umweltertrag (z. B. Vaillant eBUS / Regler)</strong>
                <div class="hint">Addiert automatisch den Stromverbrauch zur Wärmemenge, damit die erzeugte Gesamtwärme stimmt.</div>
              </div>
            </label>
          </div>
          <div class="field full">
            <label class="switch-row">
              <input type="checkbox" data-check="show_archive_tab" ${cfg.show_archive_tab !== false ? "checked" : ""} />
              <div>
                <strong>Archiv &amp; Streudiagramm anzeigen</strong>
                <div class="hint">Ermöglicht den direkten Vergleich deiner eigenen und der Community-Einträge direkt auf der Karte.</div>
              </div>
            </label>
          </div>
          ${sensorMode === "periods" ? `
            <div class="field full">
              <label class="switch-row">
                <input type="checkbox" data-check="show_unconfigured_tabs" ${cfg.show_unconfigured_tabs ? "checked" : ""} />
                <div>
                  <strong>Alle 6 Tabs (TAZ/WAZ/MAZ/JAZ/PAZ/GAZ) immer anzeigen</strong>
                  <div class="hint">Auch wenn für einzelne Zeiträume noch keine Sensoren zugeordnet wurden (z. B. für manuelle PAZ-Eingabe).</div>
                </div>
              </label>
            </div>
          ` : ""}
        </div>
      ` : ""}
    `;

    this._bindEditorEvents(hasNativePicker);
  }

  _getPowerWarnText(fieldKey, entitySpec) {
    if (!ENERGY_FIELD_KEYS.has(fieldKey) || !entitySpec) return "";
    const baseEnt = String(entitySpec).split("::")[0].trim();
    const st = this._hass?.states?.[baseEnt];
    if (!isPowerSensorState(st)) return "";
    const u = st?.attributes?.unit_of_measurement || "W/kW";
    return `⚠️ Achtung: Das ist ein Leistungssensor (${u})! Für Energie-Felder bitte einen fortlaufenden kWh-Gesamtzähler wählen.`;
  }

  _renderEntityField(f, val, hasNativePicker, target, fullWidth = false) {
    const cleanVal = String(val || "").trim();
    const cls = fullWidth ? "field full" : "field";
    const previewHtml = cleanVal
      ? `<div class="entity-id-preview" data-preview-for="${target}:${f.key}">Entity: ${escapeHtml(cleanVal)}</div>`
      : `<div class="entity-id-preview empty" data-preview-for="${target}:${f.key}">Kein Sensor gewählt</div>`;
    const warnTxt = this._getPowerWarnText(f.key, cleanVal);
    const warnHtml = `<div class="entity-power-warn" data-pwarn-for="${target}:${f.key}" style="display:${warnTxt ? "block" : "none"};">${escapeHtml(warnTxt)}</div>`;
    if (hasNativePicker) {
      return `
        <div class="${cls}">
          <ha-entity-picker
            label="${escapeHtml(f.label)}"
            data-entity-field="${f.key}"
            data-entity-target="${target}"
            value="${escapeHtml(cleanVal)}"
            allow-custom-entity
          ></ha-entity-picker>
          ${previewHtml}
          ${warnHtml}
        </div>
      `;
    }
    return `
      <div class="${cls}">
        <label>${escapeHtml(f.label)}</label>
        <input type="text" list="ha-sensor-list" data-entity-input="${f.key}" data-entity-target="${target}" value="${escapeHtml(cleanVal)}" placeholder="sensor.…" />
        ${previewHtml}
        ${warnHtml}
      </div>
    `;
  }

  _bindEditorEvents(hasNativePicker) {
    this.shadowRoot.querySelectorAll("[data-sec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._editorSection = btn.dataset.sec;
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-smode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._setRoot("sensor_mode", btn.dataset.smode);
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-stab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._sensorTab = btn.dataset.stab;
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-pslot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._sensorPeriodSlot = btn.dataset.pslot;
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-tmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        writeStoredTheme(null);
        this._setRoot("theme_mode", btn.dataset.tmode);
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-lmode]").forEach((btn) => {
      btn.addEventListener("click", () => this._setLayoutMode(btn.dataset.lmode));
    });

    this.shadowRoot.querySelectorAll("[data-cwidth]").forEach((btn) => {
      btn.addEventListener("click", () => this._setCardWidth(btn.dataset.cwidth));
    });

    const wpTypSel = this.shadowRoot.getElementById("sel-wp-typ");
    if (wpTypSel) {
      wpTypSel.addEventListener("change", () => {
        this._setRoot("wp_typ", wpTypSel.value);
        this._render();
      });
    }

    this.shadowRoot.querySelectorAll("[data-root]").forEach((el) => {
      const ev = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(ev, () => this._setRoot(el.dataset.root, el.value));
      if (ev === "input") {
        el.addEventListener("change", () => this._setRoot(el.dataset.root, el.value));
      }
    });

    this.shadowRoot.querySelectorAll("[data-root-num]").forEach((el) => {
      el.addEventListener("change", () => {
        this._setRoot(el.dataset.rootNum, Number(el.value) || 5);
      });
    });

    this.shadowRoot.querySelectorAll("[data-check]").forEach((el) => {
      el.addEventListener("change", () => this._setRoot(el.dataset.check, el.checked));
    });

    this.shadowRoot.querySelectorAll("[data-pcheck]").forEach((el) => {
      el.addEventListener("change", () => {
        this._setPeriodField(this._sensorPeriodSlot, this._sensorTab, el.dataset.pcheck, el.checked);
      });
    });

    this.shadowRoot.querySelectorAll("[data-forum]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const f = chip.dataset.forum;
        const curr = Array.isArray(this._config.foren) ? [...this._config.foren] : [];
        const next = curr.includes(f) ? curr.filter((x) => x !== f) : [...curr, f];
        this._setRoot("foren", next);
        this._render();
      });
    });

    const presetSel = this.shadowRoot.getElementById("sel-wp-preset");
    if (presetSel) {
      presetSel.addEventListener("change", () => this._applyWpPreset(presetSel.value));
    }

    const togglePin = this.shadowRoot.getElementById("btn-toggle-pin");
    if (togglePin) {
      togglePin.addEventListener("click", () => {
        this._showPin = !this._showPin;
        this._render();
      });
    }

    if (hasNativePicker) {
      this.shadowRoot.querySelectorAll("ha-entity-picker").forEach((picker) => {
        picker.hass = this._hass;
        picker.includeDomains = ["sensor", "input_number", "input_text", "counter"];
        picker.addEventListener("value-changed", (e) => {
          const val = e.detail?.value || "";
          const tgt = picker.dataset.entityTarget;
          const fld = picker.dataset.entityField;
          const prevEl = this.shadowRoot.querySelector(`[data-preview-for="${tgt}:${fld}"]`);
          if (prevEl) {
            const cVal = String(val || "").trim();
            prevEl.textContent = cVal ? `Entity: ${cVal}` : "Kein Sensor gewählt";
            prevEl.classList.toggle("empty", !cVal);
          }
          const warnEl = this.shadowRoot.querySelector(`[data-pwarn-for="${tgt}:${fld}"]`);
          if (warnEl) {
            const wTxt = this._getPowerWarnText(fld, val);
            warnEl.textContent = wTxt;
            warnEl.style.display = wTxt ? "block" : "none";
          }
          if (tgt === "root") {
            this._setRoot(fld, val);
          } else if (tgt === "base") {
            this._setBaseSensor(fld, val);
          } else {
            this._setPeriodField(this._sensorPeriodSlot, this._sensorTab, fld, val);
          }
        });
      });
    } else {
      this.shadowRoot.querySelectorAll("[data-entity-input]").forEach((inp) => {
        inp.addEventListener("change", () => {
          if (inp.dataset.entityTarget === "root") {
            this._setRoot(inp.dataset.entityInput, inp.value);
          } else if (inp.dataset.entityTarget === "base") {
            this._setBaseSensor(inp.dataset.entityInput, inp.value);
          } else {
            this._setPeriodField(this._sensorPeriodSlot, this._sensorTab, inp.dataset.entityInput, inp.value);
          }
        });
      });
    }
  }
}

if (!customElements.get("wp-statistik-card")) {
  customElements.define("wp-statistik-card", WpStatistikCard);
}
if (!customElements.get("wp-statistik-card-editor")) {
  customElements.define("wp-statistik-card-editor", WpStatistikCardEditor);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "wp-statistik-card")) {
  window.customCards.push({
    type: "wp-statistik-card",
    name: "WP-Statistik Community Card",
    description: "TAZ/WAZ/MAZ/JAZ/PAZ/GAZ aus Home Assistant Sensoren prüfen, vergleichen und per Klick ins Community-Archiv senden.",
    preview: true,
    documentationURL: DEFAULT_TOOL_URL,
  });
}

console.info(
  `%c WP-STATISTIK-CARD %c v${WP_CARD_VERSION} `,
  "color:#fff;background:#2563eb;font-weight:700;padding:2px 6px;border-radius:4px 0 0 4px;",
  "color:#2563eb;background:#dbeafe;font-weight:700;padding:2px 6px;border-radius:0 4px 4px 0;"
);
