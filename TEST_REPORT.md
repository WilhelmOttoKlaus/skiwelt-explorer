# Prüfbericht für SkiWelt Explorer 1.0

Stand 16.12.2026 MEZ · Ausgangsversion [0.4, Commit 967c8b3](https://github.com/WilhelmOttoKlaus/skiwelt-explorer/tree/967c8b391b9d3d394b65ba3556a409917f8d447a) · Linux in der Cloud. Es wurden ausschließlich lokale Testprofile und Testkopien verwendet. Das iPhone des Reisenden war nicht verbunden.

## Ergebnis

| Prüfung | Beobachtung |
|---|---|
| HTTPS, vollständige GET-Anfragen | [www.skiwelt.at](https://www.skiwelt.at/), [skimap.skiwelt.at](https://skimap.skiwelt.at/) und [map.skiwelt.at](https://map.skiwelt.at/) jeweils HTTP 200 mit Inhalt. Auch die beiden Verzeichnisse unter `/de/suche.html` bzw. `/de/` waren lesbar. |
| Offener Katalog | 178 Pisten und Varianten, 79 Lifte, 81 Einkehrziele mit je mindestens einer OSM-Referenz und Geometrie. Eigene Auswahl und Messungen. |
| Node.js | **22 bestanden, 0 fehlgeschlagen, 0 übersprungen** |
| Planprüfung | 7 Programme, 40 Varianten, 127 gerichtete Netzschritte zur Auswahl. Im regulären Stand 152 Schritte im gewählten Wochenplan. Alle Varianten kehren im Modell zum Ausgangspunkt zurück und erfüllen die Zeitpuffer. |
| Ergebnis der Wochenauswahl | 64 verschiedene Pisten-IDs, 112.279 m und 22.728 Hm geschätzte Abfahrt einschließlich optionaler Touren. Keine schwarze Pflichtpiste. |
| Browser | Chromium 156.0.8078.79 und Playwright-WebKit 26.5, Build 2336. Beide Testfolgen einschließlich Upgrade, Offline-Neustart und Cache-Wechsel bestanden. |
| GitHub Pages | Pages-API meldete `built`, Quelle `main` und `/`, bisherige veröffentlichte Startseite entsprach dem Ausgangsstand. Lokale Prüfung im identischen Unterpfad `/skiwelt-explorer/`. Keine Veröffentlichung von 1.0 während dieser Tests. |

## Was wurde geprüft?

### Daten, Geografie und Reiseprogramm

- Katalog und Anzeigegeometrien mit [derive.py](scripts/derive.py) aus 338 Gruppen von OSM-Elementen und dem Copernicus-Raster im Arbeitsverzeichnis erzeugt. [Lokale Prüfung](scripts/audit.py) auf OSM-Referenzen, zulässige Felder, Schlüssel, Anzeigegeometrien, 120 Kartenabschnitte mit Messwerten, Lizenzhinweise und Netzbezüge. Kein Zugriff auf vollständige Betreiberlisten im veröffentlichten Prüfprogramm. Grenzen siehe [SOURCES.md](SOURCES.md).
- [Kernprüfungen](tests/core.test.js) auf Datentypen, IDs, plausible Koordinatengrenzen, vorhandene Geometrie, aufeinanderfolgende Start- und Endknoten, zugelassene Nachtkanten, Rückkehr zur Basis, eindeutige Schritte, zulässige Zeitfenster und 30 Minuten Reserve nach modelliertem Liftende bis zur jeweiligen Plangrenze bzw. zum gemeldeten Schluss. Die Söll-Talabfahrt beginnt im Modell frühestens um 19 Uhr.
- Alle Übergänge der 40 Varianten einschließlich der Teilstücke auf Abstände geprüft. Maximal ungefähr **171 m** bei einer Prüfschwelle von 180 m. Alle vorgeschlagenen Pausen haben einen Kartenpunkt, höchstens rund **100 m** Luftlinie vom jeweiligen Linienende bei einer Prüfschwelle von 120 m. Diese Grenzen dienen der Fehlererkennung. Die Prüfung belegt keine direkte fußläufige oder fahrbare Verbindung.
- Die gewählte Safari deckt mindestens vier Katalogregionen ab. Die Prüfung variiert die Anreise und beobachtet die Auswirkung auf die Abreise. Alle Kombinationen für An- und Abreise wurden bei festen Zwischentagen gegen die Bewertungsfunktion geprüft. Die Optimierung betrachtet nur das vorbereitete Variantennetz. Kein Nachweis eines Optimums über alle denkbaren Wege im Skigebiet.

### Simulierte Einschränkungen

Alle Fälle wurden in Testdaten erzeugt. Die ausgelieferten Wetter-, Schnee- und Betriebsdateien enthalten keine dieser Meldungen.

| Eingriff | Erwartetes und beobachtetes Verhalten |
|---|---|
| Safari mit gesperrtem L69 | Browser wechselt von „Filzboden bis Hartkaiser“ auf „Filzboden & Aualm“. |
| L69 und Piste 1b gesperrt | Die Kernprüfung findet eine Variante ohne beide Abschnitte, auch bei zuvor gewählter großer Safari. |
| L69 und P29979896 (20a) gesperrt | Die Safari wird ausgesetzt. Auch ein alleiniger Ausfall von L20 oder eine Sperre aller Wege über 20a lässt keine gültige Runde ab Hopfgarten übrig. |
| Verkürztes Zeitfenster L20, gesperrte Verbindung SE oder einzelner gerichteter Weg | Unmögliche Varianten scheiden aus. Jede in einer Runde verwendete Anlage und jede zugeordnete Piste wurde zusätzlich einzeln als gesperrt simuliert. |
| Kein Nachtbetrieb | Abend ausgesetzt, Tag ab Brixen bleibt planbar. |
| Schlechte Sicht, Schneewarnung, geschlossene Hütte | Lokale Runde, Aussetzen bzw. Entfall der betroffenen Einkehr. |
| Schwarz gewählt, danach Sperre der schwarzen Piste | Automatisch auf zulässige Alternative zurückgefallen. |
| Unbekannte ID, widersprüchlicher Status, falscher Zeittyp, falscher Schlüssel, verdrehte Wegfolge oder fehlende Rückkehr | Validierung lehnt die betroffenen Daten ab. Bei einer fehlerhaften Betriebsdatei im Browser wird gewarnt. |
| Vier geänderte JSON-Dateien | Browser zeigt die Ersatzroute, 08:12 als neuen Start, 16 km/h Wind und 12 cm Neuschnee. Die drei Beispiele aus dem Update-Leitfaden wurden gemeinsam in einem separaten Test eingelesen. |

### Pisten-Sammler und Erhalt persönlicher Daten

- Den tatsächlichen Code von 0.4 aus Git in beiden Browsern geladen. Tourmarkierung und freien Text erfasst, alle 42 bisherigen Zeichenketten als gefahren im historischen Speicher hinterlegt. Bei Umstellung am gleichen Ursprung den neuen Export und die unveränderte Altliste kontrolliert. 40 Einträge konnten einer OSM-Piste zugeordnet werden, 2 blieben als private Einträge ohne Messwerte erhalten.
- Abhaken, Rücknahme, mehrere Pisten in einer Abfahrt, manuelle Wiederholung, Zusammenführen eines manuellen Eintrags mit der passenden Etappe und erneutes Importieren einer früheren Sicherung geprüft. Zwei Abfahrten auf derselben 40a ergeben zwei Pistenfahrten, eine ID, eine Wiederholung und einmalige Länge gleich der halben Gesamtstrecke.
- Für jedes der sieben Programme alle Schritte abgehakt. Summen der angehakten Routen stimmen mit den Modellwerten für Distanz, Höhe und eindeutige Pisten überein. Das prüft interne Konsistenz. GPS-Messungen lagen nicht vor.
- Download der JSON-Sicherung mit dem gespeicherten Zustand verglichen. Eintrag entfernt, Sicherung zweimal importiert, ungültige Datei abgelehnt. Wechsel des Datenpakets und des App-Caches mit vorhandenen persönlichen Einträgen geprüft.

### Browser, Mobilansichten und PWA

- [Playwright-Test](tests/browser.py) mit Touch-Kontext und Größen **320×568, 375×667, 390×844, 430×932, 844×390 und 1280×800** CSS-Pixel. Auf allen fünf Hauptansichten in beiden Browsern die Dokumentbreite geprüft. Keine horizontale Überbreite über 1 px Toleranz. [Start](docs/home.png), [Tour](docs/tour.png) und [Karte](docs/map.png) sind Aufnahmen des WebKit-Testszenarios mit 390×844 CSS-Pixeln und zweifacher Pixeldichte.
- Wechsel zwischen allen Kartenmodi, Zoomtaste, Ziehen, Hüttenumschalter, Sprung zu einer Etappe und vorhandenes Karten-Canvas. Pisten nach Gebiet, Farbe, Suchtext und Fahrstatus gefiltert, Lift- und Hüttenzahlen geprüft. Keine unbehandelten Seitenfehler im Hauptdurchlauf.
- Manifest auf relativen Geltungsbereich, Startpfad, Standalone und tatsächliche PNG-Abmessungen 180, 192, 512 geprüft. Der Service Worker installierte das Paket im Projekt-Unterverzeichnis.
- Chromium mit Playwright-Netzwerkabschaltung neu geladen. Die WebKit-Funktion für Netzabschaltung blockierte in dieser Umgebung auch Service-Worker-Antworten. Deshalb für WebKit das komplette bereitgestellte Projektverzeichnis vorübergehend vom Testserver entfernt. In beiden Fällen stammte die Startantwort nachweislich vom Service Worker. Ersatzroute, Karte mit geladenem Relief, 178 Pisten und neue Häkchen funktionierten nach Offline-Neustart.
- In einer wegwerfbaren Kopie den Cache von `skiwelt-app-1.0.0-open` auf `skiwelt-app-1.0.1-open` erhöht. Der neue Cache war vorhanden, der vorherige entfernt, alle sieben Testeinträge einschließlich eigener Piste erhalten. Keine echte 1.0.1 veröffentlicht.

### Trennung persönlicher und öffentlicher Daten

- Im Flugmodus-Szenario eine eigene Piste mit 660 m eingetragen, Fahrt markiert, in der Sicherung kontrolliert und nach erneutem Start sowie Cache-Wechsel geprüft. Der Name fehlte im separat gespeicherten öffentlichen Datenpaket. Im Hauptszenario wurden nur GET-Anfragen an den lokalen Testursprung bzw. lokale Browser-URLs beobachtet. Kein Versand des Testnamens in den beobachteten URLs. Die externen Informationslinks wurden dabei nicht geöffnet.
- Ein separater Kerntest prüft den Import eigener Pisten, doppelte Sicherungen und das Zurückweisen unzulässiger Felder. Ein weiterer lehnt eine Gesamtinventarliste, fremde Tages-IDs und doppelte Betriebseinträge ab. Einzelne Meldungen zu eingeplanten Varianten sind möglich.
- Die geplante Aufgabe wurde nur gelesen. Sie war zum Prüfzeitpunkt für den 03.01.2027, 09:00 Uhr Europe/Berlin aktiv. Das ist keine Garantie für späteren Zugriff oder automatische Zusammenführung.

### Im Testverlauf behoben

Die neue Content Security Policy unterbindet auch die Auswertung von Test-Code als Zeichenkette. Der Browser-Test wartet daher über ein sichtbares Seitenelement auf Offline-Bereitschaft. Die Schutzrichtlinie blieb für die Tests aktiv.

Beim raschen Wechsel der Kartenansicht konnte eine noch laufende Zoom-Animation auf eine entfernte Karte zugreifen. Der Kartenaufbau nutzt jetzt keine verzögerte Zoom-Animation. Die Zuordnung der Brixen–Scheffau-Sperre wurde auf tatsächliche Übergänge begrenzt. Bereits mit einer Tour verknüpfte manuelle Einträge bleiben bei erneutem Import einer alten Sicherung zusammengeführt.

Im ersten Chromium-Test des Versionswechsels lieferte der lokale Testserver weiterhin die frühere HTML-Seite. Die gerade erst erzeugten Dateien von 0.4 hatten gegenüber der bereitliegenden 1.0 ein zu neues Änderungsdatum. Für den Test gelten nun die ursprünglichen Git-Zeitstempel. Zusätzlich verwendet jede statische Version eigene HTTP-Cache-Adressen. Anschließende Wiederholungen in beiden Browsern waren erfolgreich.

## Reproduzieren

Node.js 24.22.3 und Python 3.12.14 mit Playwright 1.62.0. Der Kern benötigt keine externen npm-Pakete. Für die Browserprüfung sind Playwright samt Browsern und deren Linux-Systembibliotheken nötig. Sie verwendet vorhandenes Chromium, falls installiert, und sonst den mit Playwright installierten Browser. In der Cloud wurden zusätzliche WebKit-Bibliotheken in einem separaten Testverzeichnis bereitgestellt und die automatische Hostprüfung für diesen Aufbau deaktiviert. Für den Upgrade-Test wird der Git-Verlauf einschließlich `967c8b3` benötigt.

```sh
node --test tests/*.test.js
node scripts/check.mjs --steps
python3 scripts/audit.py
python3 -m pip install playwright==1.62.0
python3 -m playwright install --with-deps chromium webkit
UPGRADE=1 python3 tests/browser.py
```

Die Installationsbefehle gelten für eine neue Entwicklungsumgebung. Die Testläufe in der Cloud erfolgten je Browser separat mit `BROWSERS=chromium` und `BROWSERS=webkit`. Ohne `UPGRADE=1` entfällt der Test mit dem historischen Checkout. Die Browserprüfung nutzt einen kurzlebigen lokalen Server, temporäre Daten und ein neues Browserprofil. Keine Produktionsdaten erforderlich. Das Bestandsaudit arbeitet offline. Der optionale Neuaufbau des Katalogs erfordert die [Geodaten und Zusatzpakete](SOURCES.md).

## Offen bis zur tatsächlichen Nutzung

- **Reales iPhone.** Keine physische iOS-Installation, keine Tests von Teilen-Menü, Dateiauswahl in der Home-App, Safe-Area-Ausschnitt, Speicherdruck oder Offline-Kaltstart direkt unter iOS. Dafür auf dem Zielgerät die [Schritte in der README](README.md#auf-dem-iphone-starten) ausführen.
- **Veröffentlichung.** Erst nach Übernahme auf `main` können der produktive Pages-Lauf, die Auslieferung von 1.0 und der konkrete Versionswechsel auf dem Zielgerät bestätigt werden.
- **Betrieb und Sicherheit.** Keine Ortsbesichtigung, keine Zusage von Öffnungen, beleuchteten Einzelwegen, Hüttenbetrieb, Befahrbarkeit, Wartezeiten oder Rücktransport. Am 3. Januar und vor jedem Start mit aktuellen Angaben und Betriebspersonal prüfen. Die geplante Aufgabe wurde weder geändert noch ausgeführt.
- **Karten und Rechte.** Gegenüber dem vollständigen Betreiberbestand gibt es Unterschiede in Nummern, Abdeckung, Öffnungszeiten und Messwerten. Zuordnung, Rechte und öffentlich erreichbare frühere Stände siehe [SOURCES.md](SOURCES.md). Die technischen Prüfungen ersetzen keine verbindliche Rechtsberatung.
