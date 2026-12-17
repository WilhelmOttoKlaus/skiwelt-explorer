# Prüfbericht für SkiWelt Explorer 1.1

17. Dezember 2026 · Ausgangspunkt ist [main mit der verschobenen Ski-Safari](https://github.com/WilhelmOttoKlaus/skiwelt-explorer/tree/b0c3375abb6d13c6cbc620f1b18a5ae5ca161094). [Früherer Prüfbericht zu 1.0](https://github.com/WilhelmOttoKlaus/skiwelt-explorer/blob/b0c3375abb6d13c6cbc620f1b18a5ae5ca161094/TEST_REPORT.md).

**36 automatisierte Node-Tests bestanden.** Hinzu kommen Planprüfung, Datenprüfung und Browserabläufe mit Chromium und WebKit. Alle Aufnahmen sind synthetisch. Es stand kein physisches iPhone und keine Apple Watch zur Verfügung.

## Was tatsächlich ausgeführt wurde

| Bereich | Ergebnis |
|---|---|
| Reiseplan | 7 Programme, 33 Varianten, 127 gerichtete Netzschritte, 125 Schritte in der gewählten Woche. Große Ski-Safari am Dienstag, 05.01. Die vier Tages-Hauptrunden vom 05. bis 08.01. enthalten je 30, 60 und 30 Minuten Pause. |
| Daten | 178 Pisten, 79 Lifte, 81 Hütten und 120 Kartenabschnitte geprüft. 55 verschiedene Pisten-IDs im regulären Wochenplan, 95.892 m und 19.538 Hm geschätzte Abfahrt. Größter Übergang rund 171 m, größte Distanz einer Pause zum Linienende rund 118 m. Das belegt keine befahrbare Verbindung. |
| [22 Kernprüfungen](tests/core.test.js) | Planung, Sperren, Wetter, Schnee, Nachtbetrieb, gesperrte Hütten, schwarze Wahlvariante, Rückkehrpuffer, ungültige Daten, Deduplizierung, Migration, frühere Sicherungen, eigene Pisten, Manifest und Icons. |
| [14 GPS-Prüfungen](tests/gps.test.js) | Distanz, Höhenmeter, Geschwindigkeit, Lift, Abfahrt, Wiederholung, Gegenrichtung, Kreuzungen, parallele und gemeinsame Abschnitte, Einzelfix, Teilstrecke, Sprung, Genauigkeit, Drift, Pause, Aufenthalt bei einer Hütte, Transfer, Fußweg, unbekannte Bewegung, Messlücken, Korrekturen und JSON-Wiederherstellung. |
| Browser | Chromium 156.0.8078.79 und Playwright-WebKit Build 2336 unter Linux. Touch-Ansichten bei 320×568, 375×667, 390×844, 430×932, 844×390 und 1280×800 CSS-Pixeln auf horizontalen Überlauf geprüft. |
| Speicherung und Netz | Echte lokale IndexedDB, Service Worker, Cache Storage, Datei-Downloads und Datei-Importe auf einer wegwerfbaren Testkopie im Unterverzeichnis `/skiwelt-explorer/`. In den beobachteten App-Anfragen nur lokale Abrufe. Keine Uploads oder externen Kartenanfragen. |

Sechs bisherige Tests schlugen schon auf dem unveränderten Ausgangsstand fehl. Die alte Wochenzahl, die Zuordnung der Safari und der schwarzen Option sowie das Wetterbeispiel für Freitag passten nicht mehr zur aktualisierten Tourendatei. Die Prüfungen und das Datum des Safari-Beispiels wurden angepasst. Bei `short` am Freitag bleibt aktuell keine zulässige lokale Alternative. Ein zusätzlicher Test prüft die verkürzte lokale Runde am Donnerstag. Die Dateien in `data/` sind gegenüber dem genannten Ausgangspunkt unverändert.

## Wie aussagekräftig ist die Erkennung?

[Der Generator](tests/traces.js) setzt künstliche Zwischenpunkte auf die erste OSM-Linie jedes Katalogeintrags und simuliert Richtung, Höhe und Tempo. Er verwendet absichtlich dieselbe Kartengrundlage wie die Erkennung. Die Messgröße ist eine sichere Zuordnung zur erwarteten ID in mindestens einem Abschnitt des Durchlaufs.

| Idealer Verlauf | Sicher zugeordnet | Ohne sichere Zuordnung |
|---|---:|---:|
| Piste oder Variante | 163 von 178 | 15 |
| Lift | 72 von 79 | 7 |

Unter diesen kontrollierten Bedingungen gab es keine sichere Zuordnung zu einer falschen ID. **Diese Zahlen sind keine Trefferquote im Skigebiet.** Reale Linien können abweichen, eine Piste kann mehrere Verläufe haben. Die Simulation bildet Abschattung, niedrige Abtastraten, Stopps, wechselnde Schneegrenzen und Sensorfehler nur teilweise ab. Bei benachbarten Abfahrten und Teilstrecken ist mit offenen oder falschen Zuordnungen zu rechnen.

- Die Einzeltests für L20 und die Talabfahrt 20a liefern etwa 2,02 km Lift und 2,58 km Abfahrt. Die künstlichen Höhenänderungen von rund 505 und 515 m werden innerhalb von drei Metern reproduziert. Das Liftstück liefert null Abfahrtsmeter.
- Dieselben zwei Linien wurden mit reproduzierbaren Störungen bis ±2, ±4 und ±7 m je Achse erkannt. Das ist eine kleine Auswahl. Eine zweite, nur wenige Meter versetzte Testpiste bleibt unentschieden. Eine einzelne Kreuzung sperrt eine sonst eindeutige Fahrt nicht.
- Ein längerer Aufenthalt neben einem Hüttenpunkt zählt zunächst als Stillstand. Ein Indoor-Ausfall über 500 Sekunden löst einen Vorschlag aus. Nach Bestätigung bleibt die Messlücke kenntlich, ohne doppelte Zeit oder Entfernung.
- Ein Zeitraffer mit **25.740 Punkten über mehr als sieben simulierte Stunden** ergab 30 Lift- und 30 Abfahrtsabschnitte. Nach JSON-Import und Neuberechnung waren die Statistiken identisch. Dies ist ein Datenmengentest, kein siebenstündiger Akkutest.

## Browserabläufe

### Bestehende Anwendung und Updates

[Browserprüfung](tests/browser.py) mit echten früheren Dateien aus Git. 0.4 mit 42 historischen Bezeichnungen, Notiz und Häkchen wurde auf 1.1 umgestellt. 40 Bezeichnungen wurden offenen IDs zugeordnet, zwei eigene Varianten blieben erhalten. Ein eigener Durchlauf aktualisierte 1.0 vom aktuellen Hauptbranch auf 1.1. Der persönliche Speichereintrag blieb bytegleich, das Dienstagshäkchen für L20 sichtbar.

In beiden Browsern wurden die Karte verschoben und gezoomt, Ebenen gewechselt, Etappen bearbeitet, Pisten gefiltert, Wiederholungen und eigene Pisten gespeichert, Sicherungen exportiert und erneut eingelesen. Für die Aktualisierung im Januar wurden die vier veränderlichen Dateien lokal ersetzt. Die Sperre von L69 und 20a setzte die Safari aus. Nur L69 gesperrt ergab „Filzboden & Aualm“. Geänderte Startzeit, Wind und Neuschnee erschienen in der App. Eine ungültige ID wurde abgelehnt. Nach einem Offline-Neustart blieben der letzte gültige Stand, die Karte und der Sammler verfügbar.

### Tracker

[GPS-Browserprüfung](tests/tracking.py) mit simulierten Standort-, Bewegungs-, Sichtbarkeits- und Wake-Lock-Ereignissen. Standortfreigabe und Verweigerung, Richtungspfeil, schlechter Empfang, Folgen und Abbruch durch Ziehen, Abstandshinweis, gesonderter Nachtstart, Pausieren, Fortsetzen und Beenden wurden geprüft. Die native Berechtigungsabfrage von iOS gehört nicht zur Simulation.

Die Aufzeichnung lief ohne erreichbaren App-Server. Chromium wurde über Playwright offline geschaltet. Bei WebKit wurde der bereitgestellte Ordner vorübergehend entfernt und der Offline-Status für die Anzeige simuliert, weil die Playwright-Netzsperre dort auch Service-Worker-Antworten beeinträchtigt. Nach Neuladen im laufenden Betrieb blieben die Punkte erhalten. Der Tracker meldete „Unterbrochen“ und wartete auf Fortsetzen. Die Spur enthielt nach Abschluss eine zehnminütige Lücke und zwei Minuten manuelle Pause.

GPX mit drei getrennten Segmenten und vollständiges GPS-JSON wurden heruntergeladen und erneut eingelesen. Doppelimport, unzulässige XML-Deklaration mit DTD, Bestätigung und Änderung einer Zuordnung, Sammlerintegration, Löschen einer Fahrt und aller Aufnahmen wurden geprüft. Zwei lokal simulierte Cache-Wechsel von `skiwelt-app-1.1.0` auf Testversionen 1.1.1 und 1.1.2 erhielten die jeweils geprüften manuellen bzw. GPS-Daten. Die Testversionen wurden nicht veröffentlicht.

[Standort](docs/gps-map.png) · [Genauigkeitskreis](docs/gps-accuracy.png) · [Aufnahme](docs/gps-live.png) · [Bilanz](docs/gps-day.png) · [Profile](docs/gps-profile.png)

## Wiederholen

Node.js 24.22.3, Python 3 und Playwright 1.62.0 mit Chromium und WebKit. Für die Upgrade-Tests muss die Git-Historie mit `967c8b3` und `b0c3375` vorliegen. Die Browserprogramme arbeiten in temporären Kopien.

```sh
node --test tests/*.test.js
node scripts/check.mjs --steps
python3 scripts/audit.py
UPGRADE=1 python3 tests/browser.py
TRACKING=1 python3 tests/browser.py
```

Mit `SCREENSHOTS=1` im letzten Aufruf werden die fünf WebKit-Abbildungen in `docs/` neu aufgenommen. Keine persönlichen Trackdateien verwenden.

## Offen vor dem Einsatz

Direkt auf dem iPhone sind insbesondere die Standortfreigabe in der Home-App, die Dateiablage in „Dateien“, GPS-Verhalten bei gesperrtem Gerät, Sensorverfügbarkeit, Akkulaufzeit bei Kälte und Speicherbereinigung zu prüfen. Die PWA verspricht keine Hintergrundaufnahme. Für den Sperrbildschirm empfiehlt sich eine native App mit lokalem GPX-Export. [Vorgehen und Quellen](GPS.md). Die Veröffentlichung und ihr echter Pages-Lauf stehen bis zur Freigabe aus.
