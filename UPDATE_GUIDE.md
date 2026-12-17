# Aktualisierung am Sonntag, 3. Januar 2027, 09:00 Uhr MEZ

Ziel ist eine belastbare Planung für den 4.–9. Januar in der SkiWelt. Deutschland und Tirol haben dann dieselbe Uhrzeit (08:00 UTC). Diese Anleitung ist für einen externen Agenten mit Internet, GitHub-Zugriff und Node.js gedacht. Sie richtet keinen Zeitplan ein. Die bereits geplante ChatGPT-Aufgabe braucht Zugriff auf dieses Repository, die Anweisung, diese Datei zu lesen, und Rechte zum Schreiben eines Branches und Öffnen eines Pull Requests. Die App führt keine externen Aufgaben aus.

**Offline-Cache-Version erhöhen.** Bei einem Datenupdate ist `data/tours.json → revision` die Versionsnummer des offline gespeicherten Datenpakets. Diese für jede neue Veröffentlichung auf einen späteren Prüfzeitpunkt setzen. Auch bei unveränderten Routen die Revision erhöhen, wenn sich die anderen Meldungen ändern. Der statische App-Cache in `sw.js` hat einen eigenen Lebenszyklus und wird nur für Programm- oder Stammdatenänderungen ersetzt. Bei schlechtem Netz bleibt der zuletzt erfolgreich geladene Datenstand verfügbar.

## Ablauf für den Agenten

1. Aktuellen Stand von `WilhelmOttoKlaus/skiwelt-explorer` auf `main` lesen. Den aktuell veröffentlichten Stand ab 1.0 verwenden. Auf einem neuen Branch arbeiten. Vorher mit `node scripts/check.mjs --steps` das Ausgangsprogramm und die Rückwege ausgeben.
2. Quellen unten für jeden Reisetag und gesondert für Mittwochabend vergleichen. Datum, Uhrzeit, Gebiet und Gültigkeit beachten. Den Status von Sonntag weder als verbindliche Öffnung noch pauschal als Sperre für die Woche einsetzen. Bei fehlendem Zugriff die Lücke in der Zusammenfassung nennen. Unbekannte Werte auslassen. Keine Messwerte erfinden.
3. Nur die folgenden vier Dateien in `data/` bearbeiten. Alle zusammen prüfen und in einem Commit veröffentlichen. `tours.revision` bei jeder Veröffentlichung erhöhen, auch wenn nur die Meldungen wechseln.

| Datei | Inhalt | Vorgehen |
|---|---|---|
| [operations.json](data/operations.json) | Pisten, Bahnen, Verbindungen, Hütten, Zeitfenster und Nachtbetrieb | Bestätigte Ausfälle und Einschränkungen pro Reisedatum eintragen |
| [weather.json](data/weather.json) | Wind, Temperatur, Sicht und planerische Entscheidung | Prognose einschließlich Höhenlage und Warnungen bewerten |
| [snow.json](data/snow.json) | Schneelage, Neuschnee und Entscheidung | Messzeit und Gültigkeit von Prognosen trennen |
| [tours.json](data/tours.json) | Sieben Programme, Alternativen, Pausen, Start- und Umkehrzeiten | Geänderte Hinweise, Varianten und Zeitgrenzen nachführen, Revision anheben |

4. `node scripts/check.mjs --steps` erneut ausführen. Die App berechnet aus exakt diesen Dateien dieselbe automatische Auswahl. Sperrgründe aller Varianten, ggf. „AUSSETZEN“, letzte Bahn und vollständige Rückkehr lesen. Bei geänderten Strecken auch Hinweise, Pausen, Rettungswege und Alternativen abgleichen. Für eine erzwungene Umplanung ausschließlich verifizierte Varianten behalten. Keine neuen Wege aus räumlicher Nähe ableiten.
5. Lokal testen, Datenänderungen und Unsicherheiten im Pull Request auflisten. Die Freigabe zum Zusammenführen separat beachten. Die Änderung erreicht das iPhone erst nach der Veröffentlichung über Pages.

## Veröffentlichung mit wenigen Einzelfakten

**Der Branch und die Website sind öffentlich.** Ausschließlich notwendige, einzeln überprüfte Abweichungen für diese Touren eintragen. Anstelle eines kompletten Öffnungsberichts etwa eine konkrete Liftsperre mit eigener knapper Formulierung, Geltung, Prüfzeit und Quellenlink festhalten. Keine systematischen Betreiberabfragen, vollständigen Listen, fortlaufenden Archive, Screenshots, Kartenausschnitte, Logos, Wettergrafiken, fremden Berichtstexte oder privaten Informationen ins Repository aufnehmen. Das gilt auch für PR-Beschreibungen und Testdateien.

Bei nicht geklärten Nutzungsbedingungen die Originalquelle verlinken und nur eine eigene planerische Entscheidung wie `short`, `stop`, `avoid` oder ein früheres Umkehrziel festhalten. Auch aus automatischer Wiederholung kleiner Auszüge kann eine unerlaubte Datenübernahme werden. Bei Wetter und Schnee den jeweiligen Lizenzumfang prüfen. Falls nur die eigene Entscheidung veröffentlicht wird, Messfelder weglassen. Die Anwendung lädt ausschließlich die bei Pages veröffentlichten Daten. Es gibt keinen periodischen Abruf fremder Listen.

## Quellen und Beurteilung

- [Liftstatus](https://www.skiwelt.at/de/liftstatus.html), [Pistenstatus](https://www.skiwelt.at/de/pistenstatus.html), [Betriebszeiten](https://www.skiwelt.at/de/betriebszeiten-lifte-bergbahnkassen.html) und [Verbindungen](https://www.skiwelt.at/de/verbindungen.html) mit dem datierten [Schneebericht als PDF](https://www.skiwelt.at/schneebericht.pdf) abgleichen. Übernacht gesperrt, vor Betriebsbeginn und saisonal geschlossen unterscheiden. Eine blaue oder rote Farbe beschreibt den Schwierigkeitsgrad.
- [Winterverzeichnis](https://skimap.skiwelt.at/de/suche.html) und [Karte](https://map.skiwelt.at/de/) für Ort und gleichlautende Nummern verwenden. `python3 scripts/audit.py` prüft die lokalen OSM-Referenzen und die Trennung der Dateien offline. Es holt keine Betreiberlisten ein. Keine Katalogübernahme aus der Winterkarte.
- [Wetter](https://www.skiwelt.at/de/wetter.html), [Schneelage](https://www.skiwelt.at/de/schneebericht.html), Webcams, lokale Warnungen und Aussagen des Betreibers berücksichtigen. Keine eigenen Windgrenzen für eine Bahn erfinden. Wenn eine exponierte Verbindung fraglich ist, die betreffenden gerichteten Wege über `avoid` vorsorglich ausschließen und den Grund in `note` angeben.
- Für den Abend [Söll](https://www.skiwelt.at/de/nachtskifahren-in-soell.html) und [Skinacht](https://skinacht.at/nachtskifahren/) gesondert prüfen. 40, 45 und 47, beleuchteten Weg nach Stöckl, 43, 45, 47, 40a und Zeitfenster abgleichen. Keine Übernahme eines bloßen Tagesstatus als Nachtfreigabe.
- Maßgeblich sind aktuelle, gültige Betreiberangaben. Bei Widersprüchen keine offene Strecke zusagen. In unsicheren Lagen kürzen oder aussetzen. Kurzfristige Einschränkungen täglich am Berg nachsehen. Die App ruft selbst keine Live-API des Skigebiets ab.

## Format der Meldungen

UTF-8-JSON, keine Kommentare, keine abschließenden Kommas. Feldnamen und Schlüssel beachten. Fremde Felder werden abgewiesen. Ohne Daten ist jede Meldungsdatei anfangs genau `{"updated":null,"source":null,"days":{}}`. Für veröffentlichte Meldungen gelten folgende Felder.

| Feld | Regel |
|---|---|
| `updated` | Zeitpunkt der letzten sachlichen Prüfung als ISO 8601 mit Sekunden und Zeitzone, z. B. `2027-01-03T09:00:00+01:00` oder UTC mit `Z`. Keine Rückdatierung |
| `source` | Vollständige HTTPS-URL der maßgeblichen Quelle. Ergänzende Quellen und genaue Messzeiten im PR bzw. in `note` nennen |
| `days` | Objekt mit Schlüsseln von `2027-01-04` bis `2027-01-09`. Leere Tage weglassen. Felder innerhalb eines Tages sind optional. Unbekannte Felder und Werte weglassen, keine Platzhalter oder leeren Notizen |

**Alle folgenden JSON-Beispiele sind fiktive Testdaten.** Niemals als reale Vorhersage oder Betriebsinformation veröffentlichen.

### Betriebsdaten

```json
{
  "updated": "2027-01-03T09:00:00+01:00",
  "source": "https://www.skiwelt.at/de/liftstatus.html",
  "days": {
    "2027-01-06": {
      "night": true,
      "nightHours": {"L45": ["18:30", "21:15"]}
    },
    "2027-01-05": {
      "closed": ["L69", "P399314262"],
      "open": ["L20"],
      "hours": {"L2": ["08:45", "15:30"]},
      "avoid": ["97-99"],
      "note": "Testszenario mit gesperrtem Lift und eingeschränkter Verbindung."
    }
  }
}
```

- `closed` und `open` sind Listen aus gültigen Katalog- oder Verbindungsschlüsseln der Varianten des jeweiligen Tages, einschließlich ihrer Abhängigkeiten und Pausen. Doppelte IDs und Überschneidungen sind verboten. IDs anderer Ausflüge, lokale Ergänzungen und Gesamtlisten werden abgelehnt. `open` dient der Anzeige. Eine fehlende Meldung belässt den regulären Plan ohne Öffnungsgarantie. `closed` sperrt eine Anlage, Piste, einen benötigten Anschluss (`requires`) oder alle mit der Verbindung markierten Schritte. Eine geschlossene Hütte entfernt die entsprechende Pause. Für lange Runden eine andere Pause einplanen.
- **Nummer ≠ ID.** In [catalog.json](data/catalog.json) steht etwa `P29979896` für die Talabfahrt 20a und `P399314262` für 1b. P- und H-Schlüssel verwenden die Zahl der ersten OSM-Referenz des Eintrags. L-Schlüssel enthalten die Nummer der Bahn einschließlich Buchstabe. Die Liste `osm` nennt die erfassten Wege (`w`) und Punkte (`n`). Die öffentliche App kennt keine IDs des Betreiber-Feeds. Lokale Ergänzungen mit `P-local-` dürfen nie in die Reise-JSON-Dateien gelangen. Bei ähnlichen Bezeichnungen immer Region, Nummer und Namen gemeinsam prüfen.
- Verbindungen sind `HB` Hopfgarten–Brixen, `HI` Hopfgarten–Itter, `IS` Itter–Söll, `BS` Brixen–Scheffau, `SE` Scheffau–Ellmau, `EG` Ellmau–Going, `BW` Brixen–Westendorf und `SB` Söll–Brixen. Die direkte SB-Querung wird aktuell von keiner Variante genutzt und ist daher keine zulässige Tagesmeldung. Bei gesperrtem Verbund Hopfgarten–Itter–Söll HI und IS prüfen. Bei unklarer Rückfahrt den jeweiligen Rücklift ebenfalls berücksichtigen.
- `avoid` ist eine Liste exakter Schlüssel aus [network.json](data/network.json), etwa `"20a"` oder `"Stöckl"`. Erlaubt sind nur Schritte in den Varianten des jeweiligen Datums. Damit einzelne Richtungen, Abzweige, Wege ohne Pisten-ID oder vorsorglich gemiedene Abschnitte ausschließen. Begründung im Freitext `note`. Der Operatorstatus und die eigene Entscheidung bleiben so unterscheidbar.
- `hours` ersetzt für einen an diesem Datum eingeplanten Lift das eigene Planfenster aus [hours.json](data/hours.json). Nur einzelne, belegte Änderungen eintragen. Für andere Bahnen bleibt der Link zum Live-Status verfügbar. `nightHours` gilt ausschließlich für L40, L45 und L47 im Nachtprogramm. Jeweils genau zwei Ortszeiten als `["HH:mm","HH:mm"]` in aufsteigender Reihenfolge. Bei Unterbrechungen ein vollständig nutzbares Fenster wählen oder den Lift auslassen.
- `night` ist ein Boolean. `false` setzt ausschließlich das Abendprogramm aus. Bei fehlender Information das Feld weglassen. Ein `true` hebt weder Sperren noch die Nachtgrenzen auf. `closed`, `open`, `avoid`, Wetter und Schnee gelten am 6. für beide Ausfahrten. Bei abweichenden Freigaben nur gemeinsam gültige Statusmeldungen setzen, die Varianten der betroffenen Ausfahrt separat anpassen und die Unterschiede beschreiben. Im Zweifel die Nacht aussetzen.

### Wetter und Schnee

Beispiel für `weather.json`

```json
{
  "updated": "2027-01-03T09:00:00+01:00",
  "source": "https://www.skiwelt.at/de/wetter.html",
  "days": {
    "2027-01-08": {
      "windKmh": 35, "tempC": -4, "visibility": "limited", "mode": "short",
      "note": "Testfall mit schlechter Fernsicht am Berg."
    }
  }
}
```

Beispiel für `snow.json`

```json
{
  "updated": "2027-01-03T09:00:00+01:00",
  "source": "https://www.skiwelt.at/de/schneebericht.html",
  "days": {
    "2027-01-08": {
      "valleyCm": 30, "mountainCm": 72, "freshCm": 4,
      "mode": "regular", "note": "Beispielwerte ohne Prognosecharakter."
    }
  }
}
```

`windKmh` in km/h, `tempC` in °C, Schneewerte in cm. JSON-Zahlen von 0 bis 2000, für Temperatur −80 bis 60. Das sind technische Wertebereiche, keine Sicherheitsschwellen. Für Wind in der Notiz angeben, ob Mittelwind oder Böen und auf welcher Höhe. Für Neuschnee den Zeitraum nennen. `visibility` erlaubt `good`, `limited`, `poor`. `note` ist jeweils ein nicht leerer Text.

Der Agent bewertet Wind, Sicht und Schnee. `mode` in beiden Dateien erlaubt `regular` (normal), `short` (lokal, kurze Runde), `stop` (aussetzen). Die strengste Entscheidung hat Vorrang. Schlechte Sicht (`poor`) erzwingt mindestens `short`. Wind- und Schneezahlen allein sperren keine Bahn. Konkrete Ausfälle in `operations.json` eintragen. Sind nur einzelne Bereiche bedenklich, gezielt `avoid` einsetzen.

## Touren ändern

[tours.json](data/tours.json) enthält `revision` im selben Zeitformat wie `updated` und `days` als geordnete Liste. Jeder der sieben Einträge bleibt erhalten, auch bei einer Absage. Die Reihenfolge und Daten sind fest.

**Aktueller Wochenplan.** Am Dienstag, 05.01., fährt die große Ski-Safari unter der stabilen Programm-ID `west`. Am Donnerstag, 07.01., steht Salve, Itter und Söll unter `safari`. Die Namen der IDs sind historisch. Die Tages-Hauptrunden vom 5. bis 8. Januar enthalten jeweils 30, 60 und 30 Minuten Hüttenpause. Diese Pausen und die frühen Rückfahrten am Mittwoch und Freitag in der Zeitprüfung berücksichtigen. Keine Verschiebung allein aufgrund der ID. Im obigen Wetterbeispiel führt `short` am Freitag ohne zulässige lokale Alternative zum Aussetzen.

| ID | Datum im Januar 2027 | Reguläre Basis |
|---|---|---|
| `arrival` | 04 | Hopfgarten |
| `west` | 05 | Hopfgarten |
| `south` | 06 | Brixen |
| `night` | 06 | Söll |
| `safari` | 07 | Hopfgarten |
| `east` | 08 | Ellmau |
| `departure` | 09 | Hopfgarten |

- `id`, `date` (`YYYY-MM-DD`), `title`, `tag`, `base`, `brief`, `rescue`, `color` (`#RRGGBB`) enthalten nicht leere Texte. Den Beginn `start` und die späteste Rückkehr `by` als lokale HH:mm setzen, Beginn vor Rückkehr. `minLifts` ist eine nicht negative ganzzahlige Zielgröße. `gates` ordnet Netzschlüsseln späteste Beginnzeiten zu und kann leer sein. Grenzen gelten für jedes Vorkommen.
- `options` enthält 1–12 Varianten. Die erste beschreibt die reguläre Hauptrunde. Jeder `label` ist innerhalb des Tages eindeutig. Bestehende Namen beibehalten, wenn der Inhalt gleich bleibt. Die App speichert die manuelle Wahl unter diesem Namen.
- `path` enthält 1–75 **gerichtete Netzschlüssel** in exakter Reihenfolge. Jeder Schritt beginnt am `end` seines Vorgängers. Der erste ist ein Lift ab `base`, der letzte führt nach `base` zurück. Mindestens eine Piste, keine Skiroute. Keine Verbindung nach Kitzbühel. Nachts sind nur `L40`, `Stöckl`, `L45`, `45`, `43`, `L47`, `47`, `40a` zulässig. Keine selbst erfundenen Kanten.
- `breaks` ist eine Liste, ggf. leer. Jedes Objekt nennt `after` als Schlüssel in der Route, `hut` als H-ID, `minutes` als ganze Zahl 5–90. Pro Schlüssel eine Pause nach dem ersten Vorkommen. Nähe, Erreichbarkeit und Öffnung prüfen. Ausreichende Pausen einplanen.
- Nur Varianten mit schwarzer Piste erhalten `"expert":true`. Sie erfordern eine Erläuterung `black` auf Tagesebene und eine verfügbare leichtere Runde. Andernfalls bleiben sie gesperrt. Kein schwarzer Pflichtabschnitt. Standardvarianten lassen `expert` weg oder setzen `false`.

Ein gültiges kurzes Alternativobjekt für Hopfgarten ist `{"label":"Direkt ins Tal","path":["L20","20a"],"breaks":[]}`. Es ist bereits vorhanden. Für eine Kürzung eine vorhandene Variante wählen oder eine ganze Schleife entfernen und Anschlüsse neu prüfen. Wenn eine beliebige Kombination nicht im Netz enthalten ist, eine bestätigte Bestandsrunde verwenden. Neue geografische Verbindungen gehören in eine separat geprüfte statische Version.

## Wie die Auswahl entsteht

[engine.js](engine.js) prüft erst alle Varianten, danach plant `optimize` die Woche. Das Verfahren vergleicht Kombinationen der aktuell 33 vorbereiteten Runden mit dynamischer Programmierung. Es speichert je Zwischenschritt nur bereits besuchte IDs, die an Folgetagen nochmals vorkommen können. Es durchsucht keine beliebigen Wege außerhalb des Netzes. Der Agent kann Varianten innerhalb dieses Netzes ergänzen. Persönliche Einträge werden nicht vom iPhone abgerufen.

- Ein Pistenabschnitt kostet im Modell 1 Minute plus aufgerundete Meter / 300. Für eine Bahn gelten 6 Minuten Wechsel- und Wartezeit plus aufgerundete Länge / (60 × Modellgeschwindigkeit). Standard 4,5 m/s, 2,2 m/s bei L8, L21, L43, L90, L100, L102, L118 und L119, 1 m/s bei L12 und L18. **Planungsannahmen**, keine gemessenen Geschwindigkeiten. Bei großem Andrang kürzen.
- Ohne tagesaktuelle Einzelmeldung verwendet die App ein eigenes Planfenster von 08:45 bis 15:30 mit abweichenden Startgrenzen unter `start`. Es ist kein Betreiberfahrplan. Jede modellierte Bergfahrt samt Wartezeit muss mindestens 30 Minuten vor der verwendeten Grenze enden. Bei bestätigten kürzeren Zeitfenstern unbedingt nachführen oder die Variante sperren. Die Rückwärtsrechnung begrenzt den spätesten Schrittbeginn anhand der Pausen, `by`, Liftfenster und `gates`. Nacht regulär 18:30–21:30, Talabfahrt ab 19 Uhr. Bei geänderter Sonderlage konservativ kürzen oder `night:false` setzen.
- Sperren und zeitlich unmögliche Varianten scheiden aus. Je neue Wochen-ID +100, je verschiedene rote Tages-ID +4, je Tagesgebiet +6, zusätzliche Pistenbesuche −14, je Minute −0,06 und je fehlender Lift bis `minLifts` −25. In `short` entfallen Gebietssprünge und Schwarz, jede Minute kostet 8 Punkte und die Mindestliftzahl entfällt.
- Die beste verbleibende Kombination wird angezeigt. Eine manuelle, weiterhin zulässige Wahl am iPhone bindet den jeweiligen Tag. Bei Bedarf dort „Automatische Wochenplanung“ wählen. Gibt es keine geeignete Variante, bleibt der Tag ausgesetzt. Keine Puffer reduzieren, um eine Ausgabe zu erzwingen.

## Prüfen, veröffentlichen und zurücknehmen

Im Repository mit Node.js 24 ohne Paketinstallation ausführen.

```sh
python3 scripts/audit.py
node scripts/check.mjs --steps
git diff --check
git diff -- data/tours.json data/operations.json data/weather.json data/snow.json
```

Die Planprüfung bricht bei ungültigem Schema, fehlenden Anschlüssen, zu großen Kartenlücken oder unpassenden Hüttenkoordinaten ab. Zeitlich oder betrieblich blockierte Varianten erscheinen mit Grund. Ein fachlich korrekt ausgesetzter Tag ist kein Programmfehler. Bei jeder gewählten Etappe sind Planzeit, Netzschlüssel, ID, Nummer, Name, Ziel und spätester Beginn ablesbar. Der Befehl prüft die gewählten Zeitpuffer und Sperren erneut. **Die Ausgabe fachlich lesen.** Ein erfolgreiches Skript bestätigt keine reale Befahrbarkeit.

Die Tests aus [TEST_REPORT.md](TEST_REPORT.md) enthalten Erwartungen für den regulären Erstauslieferungsstand. Diese vor dem Update auf dem unveränderten Stand prüfen. Für reale Sperren die aktuelle Ausgabe von `check.mjs`, die Quellen und einen lokalen Browserlauf mit den neuen Daten vergleichen. Kein Testergebnis durch Entfernen wirklicher Sperren erzwingen.

1. Nur die vier oben genannten Dateien für den Commit auswählen. Im PR Datum und Quellen, Unsicherheiten, betroffene IDs, geänderte Auswahl und ausgesetzte Tage nennen. Sicherstellen, dass keine privaten Exporte enthalten sind.
2. Nach autorisierter Übernahme auf `main` veröffentlicht GitHub Pages das Stammverzeichnis automatisch. In **Actions** den Pages-Lauf und anschließend den [veröffentlichten Tourenstand](https://wilhelmottoklaus.github.io/skiwelt-explorer/data/tours.json?fresh) prüfen. Die drei anderen Dateien unter demselben Pfad kontrollieren. Für reine Datenänderungen weder `sw.js` noch das Manifest ändern.
3. Auf dem iPhone die Home-App online öffnen, oben rechts **Jetzt aktualisieren** wählen, Stand und Tour kontrollieren. Die App sucht beim Start, bei Netzrückkehr, beim Wechsel in den Vordergrund und nach jeweils 30 Minuten im Vordergrund. Pages- oder Browser-Caches können die Bereitstellung verzögern. Nach kurzer Zeit nochmals prüfen.
4. Der Service Worker hält den Grundbestand offline. Neue Meldungen werden über `?fresh` am Worker vorbei geladen, gemeinsam validiert, berechnet und als ein Datenpaket unter `skiwelt-data-open-1` gesichert. Einzelne fehlerhafte Abrufe oder ältere Zeitstempel beim Aktualisieren verwerfen das neue Paket. Alle vier Dateien zusammen veröffentlichen und die sichtbaren Stände kontrollieren, da ein CDN sie einzeln ausliefern kann. Betrieb gilt nach 6 Stunden, Wetter und Schnee nach 24 Stunden als veraltet. Eine veraltete Sperre verschwindet nicht von selbst.
5. Zur Korrektur den fachlich richtigen Inhalt mit **neuer** Revision und neuen Prüfzeitpunkten der betroffenen Dateien veröffentlichen. Für das Zurückziehen sämtlicher Meldungen einer Datei `days: {}` mit aktuellem `updated` und gültiger `source` verwenden. Ein Rücksprung auf leere Nullwerte kann als älter abgewiesen werden.

## Was stabil bleiben muss

`catalog.json` und `hours.json` sind offener Katalog und Planannahmen. `geo.json`, `tracks.json`, `measures.json`, `network.json` und `terrain.webp` enthalten Kartendaten und das gerichtete Netz. Die App verknüpft `id` mit dem Katalog, `parts` mit Linien und Messwerten, `link` mit Verbindungen und `requires` mit zusätzlich benötigten IDs. Bei statischen Änderungen alle Verweise prüfen, die Dateiliste im Service Worker pflegen und dessen Cache-Version erhöhen.

Persönliche Daten bleiben in `skiwelt-personal-v1` mit Version, Ereignissen, Variantenwahl, Alt-Häkchen, eigenen Pisten (`local`) und Notizen. Ein Tourhäkchen verwendet Programm-ID, Netzschlüssel und laufendes Vorkommen, etwa `safari:22:1`. Nummern, Tages-IDs und Netzschlüssel niemals für andere Ziele wiederverwenden. Bei geänderter Reihenfolge gleichartiger Wiederholungen die Häkchen am Gerät prüfen. Manuelle Einträge haben eigene UUIDs. Die alten Schlüssel `skiwelt-progress` und `skiwelt-pistes` bleiben unberührt. Keine Site-Daten, persönlichen Exporte oder Benutzer-Caches löschen. Vor dem Update im **Sammler** eine Sicherung in „Dateien“ ablegen.


## GPS und Versionswechsel ab 1.1

Die geplante Prüfung am 03.01.2027 betrifft weiterhin nur die vier genannten Datendateien. Standort und Aufnahmen sind für den Agenten nicht erforderlich. Weder persönliche GPX-Dateien noch GPS-JSON, Screenshots persönlicher Verläufe oder Daten aus IndexedDB einchecken. GPS bleibt in `skiwelt-tracks-v1`, abgeleitete Häkchen werden mit dem aktuellen Plan lokal abgeglichen. Der statische Cache `skiwelt-app-1.1.0` enthält die Tracker-Module. Bei einem reinen Planupdate diesen Cache und die beiden persönlichen Speicher unberührt lassen. Vor einem Programmupdate zusätzlich im Tracker **Alle als JSON sichern**. Nach dem Wechsel die Etappenzuordnung prüfen. Ein früheres Programm ohne GPS-Oberfläche nutzt die lokale GPS-Datenbank nicht.
