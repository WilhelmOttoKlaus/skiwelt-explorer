# SkiWelt Explorer 1.1

**[App öffnen](https://wilhelmottoklaus.github.io/skiwelt-explorer/)** · [GPS auf dem iPhone](GPS.md) · [Daten am 3. Januar aktualisieren](UPDATE_GUIDE.md) · [Quellen und Rechte](SOURCES.md) · [Testbericht](TEST_REPORT.md)

Private Skireise vom **4. bis 9. Januar 2027** mit Unterkunft in Hopfgarten im Brixental. Die App plant sieben Ausfahrten einschließlich Söll am Abend. Sie läuft auf dem iPhone ohne Anmeldung. Die Bergbahnen sind weder Herausgeber noch Betreiber der App.

**Neu in 1.1** · Standort und Genauigkeit auf der Karte, Ski-Tracker mit automatischer Pisten- und Lifterkennung, Tages- und Urlaubsbilanz, lokale GPX- und JSON-Dateien. Die direkte Aufzeichnung benötigt eine sichtbare App. Für ein gesperrtes iPhone eine native Aufnahme wählen und anschließend GPX importieren. [Schritt für Schritt mit iOS-Grenzen](GPS.md).

<img src="docs/gps-map.png" alt="GPS-Spur und Standort" width="31%"> <img src="docs/gps-live.png" alt="Laufender Tracker" width="31%"> <img src="docs/gps-day.png" alt="Zeitanteile und Planvergleich" width="31%">

WebKit-Simulation mit künstlichen Spuren. [Genauigkeitskreis](docs/gps-accuracy.png) · [Höhenprofil und Tempo](docs/gps-profile.png) · Karte © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), ODbL und [Copernicus DEM](data/NOTICE.md).

**Was öffentlich ist.** GitHub Pages stellt die App, den Beispielreiseplan mit Orten und Daten und den offenen Kartenbestand öffentlich bereit. Die persönliche Sammlung, eigene Pisten, Häkchen, GPS-Aufzeichnungen und Notizen speichert die App nur lokal. Niemals eine persönliche Sicherung ins Repository legen. [Abwägung zu Datenrechten und Zugriffsschutz](SOURCES.md)

## Auf dem iPhone starten

1. **Vor dem Wechsel** in der bisherigen App unter **Sammler → Fortschritt exportieren** (in 0.4 unter Sammlung) die JSON-Datei in „Dateien“ sichern. Safari und die Home-App können getrennte Speicher haben.
2. Nach Veröffentlichung den [bestehenden Link](https://wilhelmottoklaus.github.io/skiwelt-explorer/) in Safari online öffnen. Bei bestehender Home-App zuerst dort online öffnen und den Stand unter **Betriebsdaten & Offline-Status** prüfen. Bei Bedarf schließen und erneut öffnen. Die alte Installation und die Websitedaten behalten, bis die Sicherung geprüft ist.
3. Für eine neue Installation in Safari **Teilen → Zum Home-Bildschirm** wählen. Falls angeboten **Als Web-App öffnen** einschalten. **Hinzufügen** und auf dem Home-Bildschirm starten.
4. Bei guter Verbindung auf **Offline bereit** warten. Im **Sammler** die bisherigen Einträge kontrollieren und bei Bedarf **Sicherung importieren** wählen. Zum Test Flugmodus anschalten, WLAN ausschalten, App schließen und wieder starten. Tour, Katalog und Karte ausprobieren. Anschließend wieder online gehen.
5. Jeden Morgen und vor dem Nachtski oben rechts **Status → Jetzt aktualisieren** wählen. Zeitstempel prüfen, Bergbericht, Verbindungen und Talabfahrten beim Betreiber nachsehen. Die App lädt die zuletzt veröffentlichten Daten von GitHub Pages. Sie überwacht den Betrieb nicht live.

**Am Berg haben Sperren, Schilder und Personal Vorrang.** Die Karte hat Lücken. Ein kurzer Abstand zweier Linien ist kein Nachweis für einen befahrbaren Übergang. Nur markierte, geöffnete Wege benutzen. Bei unklarer Rückfahrt vor der nächsten Bergfahrt nachfragen. Die App im Stand bedienen.

## Deine Woche im regulären Betrieb

Zeiten ab Talstation in MEZ. Enthalten sind Modellzeiten für Umstiege und Pausen. „Plangrenze“ und „Eigenes Planfenster“ sind selbst gesetzte Zeitlimits. Verbindliche Betriebszeiten vor jeder Fahrt beim Betreiber prüfen. Die Heimkehrgrenze ist eine zusätzliche Planungsgrenze. Einzelne Bahnen und Übergänge haben frühere Grenzen.

| Januar | Runde und Einstieg | Plan | Zurück bis | Abfahrt ca. | Hm ca. | Pisten-IDs |
|---|---|---|---|---:|---:|---:|
| Mo 4. | Optional ab Hopfgarten zum Rigi | 12:45–13:47 | 14:55 | 4,2 km | 887 | 3 |
| Di 5. | Große Ski-Safari ab Hopfgarten bis Hartkaiser und zurück | 08:10–15:14 | 15:20 | 25,7 km | 5.270 | 22 |
| Mi 6. | Brixen und Westendorf, über die Hollern | 08:25–13:04 | 14:25 | 17,9 km | 3.481 | 6 |
| Mi 6. | Söll, zwei Flutlichtrunden | 18:30–20:17 | 21:00 | 7,6 km | 1.611 | 4 |
| Do 7. | Hopfgarten, Salve, Itter und Söll | 08:20–14:11 | 15:05 | 22,7 km | 4.603 | 15 |
| Fr 8. | Ellmau, Sonnenlift und Hartkaiser | 08:05–12:58 | 15:10 | 13,9 km | 2.782 | 12 |
| Sa 9. | Optional ab Hopfgarten zum Schernthann | 08:40–09:36 | 11:30 | 3,9 km | 904 | 2 |

Insgesamt **55 verschiedene Katalogeinträge**, ca. **95,9 km** und **19.538 Abfahrtshöhenmeter** bei allen sieben Runden. Die Summen verwenden ungerundete Meter. Wiederholungen zwischen Tagen zählen bei der Anzahl einmal. Beide Randtage sind freiwillig und können einfach entfallen.

Dienstag bis Freitag sind tagsüber pro Hauptrunde 30, 60 und 30 Minuten Pause eingeplant. Am 6. und 8. Januar sind eigene Transfers ab Hopfgarten per Auto oder Taxi eingeplant. Fahrzeiten und Verfügbarkeit vorab klären. Der Shuttle nach Kitzbühel gehört zu keiner Tour. Für Söll den Nachtbetrieb bestätigen, ein eigenes Ticket einplanen und nur beleuchtete Abfahrten nutzen. Nach dem Tag in Westendorf eine längere Pause einlegen.

## Unterwegs

- **Woche** zeigt beim Start während der Reise den aktuellen Tag in Tirol, am Mittwoch ab 17 Uhr den Abend. Außerhalb des Reisezeitraums ist die Safari vorausgewählt.
- **Tour** zeigt die nächsten Schritte in Reihenfolge. Eine Zeile abhaken, erneut tippen zum Zurücknehmen. „Spätestens“ ist der errechnete späteste **Beginn** dieses Schritts. Bei Verzögerungen frühzeitig eine kürzere Runde nehmen. Unter **Varianten & Abkürzungen** stehen Alternativen samt Sperrgründen. Schwarz erfordert eine ausdrückliche Wahl. Die automatische Wochenplanung wählt ausschließlich Runden ohne schwarze Abschnitte.
- **Karte** zeigt die Tagesfolge mit Schrittnummern, die Woche in Tagesfarben, das Gebiet nach Schwierigkeit oder die persönliche Abdeckung. Hineinzoomen für Hütten und Nummern. Bei Überlagerungen eine Etappe im Auswahlfeld oder über „Karte“ neben dem Schritt zentrieren. Gestrichelte Linien sind Lifte. **Mein Standort** und **Folgen** aktivieren die Ortung. Die angezeigte Karte dient der Orientierung.
- **Tracker** startet, pausiert und beendet die Aufnahme für die gewählte Tour. Die gesonderte Abendtour ist am 6. Januar auswählbar. Nach Abschluss Vorschläge und unklare Abschnitte prüfen. **Alle als JSON sichern** exportiert GPS-Daten getrennt vom Sammler. [Aufzeichnung, GPX und Korrekturen](GPS.md).
- **Katalog** durchsucht 178 Pisten und Varianten, 79 Lifte sowie 81 Einkehrziele aus OpenStreetMap. Das ist eine eigene Auswahl. Vollständigkeit und Nummerngleichheit mit dem Betreiber sind nicht gesichert. Vor dem manuellen Eintragen den Tag prüfen. Das Plus erfasst eine Fahrt zum hinterlegten Schätzwert. Unter **Fehlende Piste ergänzen** kannst du eigene Beobachtungen mit optionalen Metern und Höhenangaben offline erfassen. Anschließend die Fahrt mit + bestätigen. Eigene Pisten ohne Fahrten kannst du im Katalog löschen. Wer die Tour abhakt, benötigt dafür keinen zusätzlichen manuellen Eintrag.
- **Sammler** zeigt Tages- und Wochenstatistik, einschließlich einer gemeinsamen Ansicht für Tag und Abend am 6. Januar. Mit „Fahrten & Korrekturen“ Einträge einzeln entfernen. Jeden Abend unter „Datensicherung“ exportieren. Bei einer iOS-Vorschau gegebenenfalls **Teilen → In Dateien sichern** nutzen.

### So zählt die App

Eine Abfahrt mit drei verschiedenen Pisten zwischen zwei Liften ergibt **eine Abfahrt, drei Pistenfahrten und drei verschiedene IDs**. Eine zweite identische Runde ergibt zwei Abfahrten, sechs Pistenfahrten und drei Wiederholungen. Jede ID pro Abfahrt zählt höchstens einmal. Teilstücke genügen für die ID. Ein manueller Eintrag ist eine eigene Abfahrt. Das Häkchen einer gleichen Piste im selben Tourabschnitt übernimmt einen noch unzugeordneten manuellen Eintrag desselben Tagesprogramms. Eine weitere Fahrt über das Plus bestätigen.

Tourkilometer und Höhenmeter beruhen auf den gefahrenen Kartenabschnitten. Bei manuellen Fahrten verwendet die App den hinterlegten Wert, bei OSM-Linien das längste kartierte Teilstück. Bei langen, aufgeteilten Pisten kann die Strecke dadurch zu kurz ausfallen. Für einzigartige Kilometer zählen identische Abschnittsschlüssel einmal. Ein manueller Messwert hat bei derselben ID in der einmaligen Summe Vorrang vor den Teilstücken. Räumliche Überlappungen verschiedener IDs oder unterschiedlich zugeschnittener Segmente können bleiben. Fehlende Werte werden ausgelassen und ausgewiesen. Abdeckung bezieht sich auf deinen Katalog inklusive eigener Einträge in den zugeordneten Regionen. Auch Varianten, Übungsflächen und Skirouten zählen. Die App misst keine befahrene Fläche.

### Speicher und Wiederherstellung

Keine Cloud-Synchronisierung. Fortschritt und Notizen bleiben auf dem Gerät. iOS kann lokale Daten etwa bei Speicherknappheit, beim Löschen einer App oder bei der Bereinigung von Websitedaten entfernen. Ein Export ist die unabhängige Sicherung. Import bis 5 MB ergänzt Einträge anhand ihrer Schlüssel. Ein älterer Export kann inzwischen gelöschte Fahrten zurückbringen. Nach dem Import das Protokoll prüfen.

Version 1.1 behält die Daten von 1.0, die alten Speicherfelder von 0.4 und die bisherigen JSON-Exporte bleiben lesbar. Von 42 historischen Bezeichnungen sind 40 offenen Einträgen zugeordnet. „Brixen 7 Umfahrung“ und „Hopfgarten/Itter 24b Schernthann“ werden nur bei vorhandenem Häkchen als eigene Einträge ohne Messwerte übernommen. Die Kilometer können sich durch die neue Datenbasis ändern. Mehrdeutige freie Einträge und alte Orts-Häkchen stehen unter **Notizen & Altbestand**. Sie erzeugen keine fiktiven Abfahrten. Frühere Pisten ohne Datum werden separat und in der Gesamtsumme angezeigt. Bei einer Variantenänderung bleiben erledigte identische Etappen markiert, abweichende Einträge im Protokoll.

## Technik und Veröffentlichung

GitHub Pages veröffentlicht den Stamm von `main` unter dem bisherigen Projektpfad. Nach dem Zusammenführen den Pages-Lauf in GitHub **Actions** und anschließend den Datenstand in der Home-App prüfen. Kein Build, Serverkonto, API-Schlüssel oder Paketdownload zur Laufzeit. Die Oberfläche nutzt Browser-Module, Systemschrift und lokal eingebundenes [Leaflet 1.9.4](vendor/Leaflet-LICENSE.txt). Für GPS sind eine Standortfreigabe und für die Speicherung IndexedDB erforderlich. Eine aktuelle Safari-Version mit Service Workern, Cache Storage, Local Storage und `AbortSignal.timeout` wird empfohlen.

| Pfad | Aufgabe |
|---|---|
| `index.html`, `style.css`, `ui.js`, `app.js` | Oberfläche, Aktualisierung und Bedienung |
| `engine.js`, `progress.js`, `map.js` | Validierung und Wochenplanung, Sammlung, Karten |
| `gps/` | Standort, Spur, lokaler Kartenabgleich, Auswertung, Import und Export |
| `data/` | Getrennte Stamm-, Karten- und Änderungsdaten gemäß [Anleitung](UPDATE_GUIDE.md) |
| `sw.js`, `manifest.json`, Icons | Installation, Offline-Paket, Versionswechsel |
| `scripts/`, `tests/` | Prüfungen ohne produktive Schreibzugriffe |

Lokal im Repository mit `python3 -m http.server 8000 --bind 127.0.0.1` starten und `http://127.0.0.1:8000/` auf demselben Rechner öffnen. Für Service Worker ist HTTPS oder localhost erforderlich. `node scripts/check.mjs --steps` gibt den aktuellen Ablauf aus. Die optionale Neuerstellung der Kartendaten ist unter [Datenquellen](SOURCES.md) dokumentiert. Weitere Befehle und Testgrenzen stehen im [Testbericht](TEST_REPORT.md).
