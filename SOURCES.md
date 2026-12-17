# Datenquellen, Nutzungsrechte und Betriebsentscheidung

Stand 17. Dezember 2026. Diese technische Risikoeinschätzung für eine persönliche, nicht kommerzielle Skireise ersetzt keine verbindliche Rechtsberatung. Ob ein bestimmter Bestand geschützt ist, welche Rechte Dritte daran haben und welche Rechtsordnung im Einzelfall gilt, lässt sich aus öffentlich zugänglichen Webseiten allein nicht abschließend bestimmen.

## Entscheidung für den Betrieb

Die App verwendet für den öffentlichen Katalog und die Offline-Karte einen eigenen, auf offenen Geodaten beruhenden Bestand. Konkrete Tagesentscheidungen können einzelne nachgeprüfte Tatsachen und Quellenlinks enthalten. Persönliche Fahrten, Notizen und individuelle Ergänzungen werden lokal auf dem iPhone gespeichert. **Repository, PR, Reisezeitraum, Touren und publizierte Meldungen sind öffentlich.** Die App enthält keine privaten Kontaktdaten oder persönlichen Exporte.

Die vier Datenarten verlangen unterschiedliche Entscheidungen.

| Kategorie | Einordnung | Umsetzung |
|---|---|---|
| Einzelfakten | Eine einzelne Nummer, eine gemessene Höhe oder die Nachricht, dass heute eine bestimmte Bahn ausfällt, sind als Tatsachen grundsätzlich keine persönlichen geistigen Schöpfungen. Die Formulierung, die Sammlung, ein Logo oder Nutzungsbedingungen können eigene Rechte betreffen. | Für die Orientierung notwendige Einzelangaben, eigene Beschreibungen und Link zur maßgeblichen Quelle. Kein Kopieren von Beschreibungstexten. |
| Datenbanken | Die kreative Auswahl oder Anordnung kann als Datenbankwerk geschützt sein. Unabhängig davon kann eine wesentliche Investition in Beschaffung, Überprüfung oder Darstellung ein Herstellerrecht begründen. Auch wiederholte systematische Übernahmen kleiner Teile können die gesetzlichen Voraussetzungen eines Eingriffs erfüllen. | Die im früheren PR-Entwurf enthaltene Übernahme des Betreiberverzeichnisses, dessen technische Kennungen, Detail-Links, Zeitentabelle und der Abruf der vollständigen Listen entfallen. Kein automatischer Neuaufbau aus Betreiberfeeds. |
| Urheberrechtlich geschützte Karten | Individuell gestaltete Panoramen, Zeichnungen, Fotos und Planbilder können geschützt sein. Auch die Offline-Kopie erfordert eine rechtliche Grundlage. | Die [Originalkarte](https://map.skiwelt.at/de/) bleibt ein externer Link. Keine eingebetteten Bilder, nachgezeichneten Betreiberlinien, fremden Kacheln oder Logos. |
| Offen lizenzierte Geodaten | OSM erlaubt Weiterverwendung unter der ODbL. Urhebernennung und Pflichten zur Lizenzierung und Bereitstellung abgeleiteter Datenbanken sind zu beachten. Für das Höhenmodell gelten eigene Bedingungen. | Lokale Vektordaten, selbst berechnetes Relief, sichtbare Hinweise, [Datennotiz](data/NOTICE.md) und vollständige maschinenlesbare Dateien im Repository. |

### Warum privater Gebrauch allein nicht ausreicht

Die Nutzung auf dem eigenen Gerät und die Bereitstellung einer frei abrufbaren Kopie sind getrennte Handlungen. Ein öffentlicher GitHub-Branch macht die Dateien bereits vor dem Merge abrufbar. Die Ausnahmen für private Vervielfältigung wesentlicher Datenbankteile greifen nach den unten genannten deutschen und österreichischen Vorschriften gerade bei einzeln elektronisch zugänglichen Elementen nicht. Ob und in welchem Umfang beim Betreiber tatsächlich Schutz besteht, bleibt offen. Sein [Impressum](https://www.skiwelt.at/de/impressum.html) enthält Schutzvermerke zu Texten, Grafiken und Bildern. Eine pauschale offene Lizenz für den gesamten Winterdatenbestand ließ sich nicht belegen.

- Deutschland, [§ 2 UrhG, insbesondere Abs. 1 Nr. 7 und Abs. 2](https://www.gesetze-im-internet.de/urhg/__2.html), [§ 4](https://www.gesetze-im-internet.de/urhg/__4.html), [§ 53 Abs. 5](https://www.gesetze-im-internet.de/urhg/__53.html), [§ 87a](https://www.gesetze-im-internet.de/urhg/__87a.html), [§ 87b](https://www.gesetze-im-internet.de/urhg/__87b.html) und [§ 87c Abs. 1 Nr. 1](https://www.gesetze-im-internet.de/urhg/__87c.html).
- Österreich, [§ 40f UrhG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001848&Paragraf=40f), [§ 76c](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001848&Paragraf=76c) und [§ 76d Abs. 1 und Abs. 3 Z 1](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001848&Paragraf=76d).

### Zugriffsschutz und Alternativen

| Modell | Folgen für das iPhone und das Update | Bewertung |
|---|---|---|
| Bestehende Pages-Adresse mit offenem Datenpaket | Einmal online laden, dann lokale Nutzung. Vier Änderungsdateien unter derselben Adresse. Kein Login. | Gewählt. Der öffentliche Bestand ist auf offene Geodaten, Planungsentscheidungen und einzelne Sachangaben beschränkt. |
| Private Auslieferung mit serverseitiger Anmeldung vor allen Dateien | Benötigt geschützten Ursprung samt privatem Repository, Berechtigungen für den Agenten, Prüfung von Anmeldung, Wiederanmeldung und Offline-Cache. Bereits gespeicherte lokale Kopien bleiben auch nach Zugangsentzug möglich. | Sinnvoll bei vertraulichen Reiseplänen. Schützt vor öffentlichem Abruf. Die Rechtsgrundlage für eine Datenbankentnahme muss separat bestehen. |
| Vollständiger Betreiberkatalog | Schriftliche Erlaubnis oder passende Lizenz für Entnahme, Umfang, Veröffentlichung, Offline-Speicherung und Aktualisierung einholen. | Nur so lässt sich der gewünschte volle Betreiberumfang mit belastbar dokumentierter Freigabe herstellen, falls Schutz besteht und keine andere Erlaubnis greift. |

Der Inhaber des Repositorys ist ein persönliches GitHub-Konto. Die [GitHub-Dokumentation](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site) verlangt für privat veröffentlichte Projektseiten eine Organisation mit GitHub Enterprise Cloud. Allein eine Änderung der Repository-Sichtbarkeit schützt Pages nicht zuverlässig. Ein Passwort im JavaScript, eine geheime URL oder `noindex` verhindert keine direkten Dateiabrufe. Die Suchmaschinenangabe der App ist eine Bitte an Suchmaschinen. Es wurde kein Zugangsschutz vorgetäuscht.

### Persönliche Standortdaten in 1.1

Die Standortanzeige beginnt nach einer bewussten Aktion. Erst eine Aufnahme schreibt Messpunkte mit Zeit, Koordinaten, Genauigkeit, optionaler Höhe und Geschwindigkeit in die lokale IndexedDB. Der optionale Bewegungssensor liefert nur einen Ruhehinweis. Die App speichert keine rohen Beschleunigungswerte. Sie übermittelt weder Messpunkte noch Zuordnungen an GitHub, Kartenanbieter oder Analysedienste. Der Abgleich verwendet ausschließlich die vorhandenen, unten dokumentierten offenen Geometrien. Die Screenshots unter `docs/gps-*.png` zeigen künstliche Verläufe auf diesen Linien. Für diese Ansichten gelten dieselben Quellenhinweise wie für die Karte.

Die Dateien aus **Tracker → GPX / JSON** enthalten genaue Zeiten und Orte, potenziell einschließlich Unterkunft. Ausschließlich privat speichern. Das Löschen in der App entfernt keine Dateiexporte oder Gerätesicherungen. Für über iOS ausgewählte Speicherziele, Ortungsdienste des Betriebssystems und fremde Aufnahme-Apps gelten deren eigene Einstellungen und Bedingungen. Private GPX-Dateien sind kein Bestandteil der angebotenen Kartendatenbank. Bei Weitergabe abgeleiteter Geodaten die ODbL und die Rechte an den jeweiligen Quelldaten erneut prüfen. [Bedienung und technische Grenzen](GPS.md)

Die App hat keine Uploadfunktion, keine externe Nutzeranalyse und keine externen Laufzeitbibliotheken. Eine Content Security Policy begrenzt Netzwerkanfragen der Seite auf denselben Ursprung. Beim Öffnen externer Links sieht die Zielseite die Anfrage, beim Laden über Pages sieht GitHub die üblichen Verbindungsdaten. Der lokale Webspeicher ist an den Ursprung gebunden und nicht separat verschlüsselt. Andere Inhalte derselben GitHub-Pages-Domain können grundsätzlich denselben Ursprung nutzen. Das iPhone mit Gerätecode schützen, exportierte Dateien privat halten und keine sensiblen Informationen in Notizen aufnehmen.

**Ältere Stände.** Diese Änderung bereinigt den auszuliefernden Stand. Bereits veröffentlichte Commits, vorhandene Altversionen auf `main`, Kopien, Caches oder GitHub-PR-Referenzen können abrufbar bleiben. Ein geänderter Branch ist keine Garantie für vollständige Löschung. Siehe [GitHubs Hinweise zu früheren Commit-Referenzen](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). Wer eine vollständige Entfernung benötigt, muss die historischen Fundstellen separat mit GitHub klären.

## Datenbasis und verbleibende Lücken

Der offene Bestand enthält **178 Pisteneinträge** einschließlich Varianten, Übungshängen und Skirouten, **79 Lifte** und **81 Einkehrziele**. Zu jedem Eintrag gibt es mindestens eine OSM-Referenz und Geometrie, in drei Fällen lediglich Flächenumrisse. 84 Einträge sind blau, 67 rot, 10 schwarz und 17 Skirouten. Die Auswahl ist weder vollständig noch deckungsgleich mit dem Betreiberverzeichnis. Eine höhere Zahl an Einkehrzielen bedeutet keine bestätigte Winteröffnung. Die Abdeckung in der App bezieht sich auf den eigenen Katalog einschließlich lokaler Ergänzungen.

Alle 33 aktuell vorbereiteten Runden, die sieben Ausfahrten, die Ski-Safari, das Nachtskifahren und der Sammler bleiben nutzbar. Fehlende Pisten lassen sich unter **Katalog → Fehlende Piste ergänzen** auf dem iPhone nachtragen. Private Ergänzungen enthalten keine automatisch erfundene Geometrie. Von den 42 bisherigen Einträgen werden 40 auf offene Datensätze abgebildet. Zwei nicht eindeutig vermessene Varianten bleiben bei einem vorhandenen Häkchen als eigene Einträge ohne Messwerte erhalten. Die bisherigen Gesamtkilometer sind mit der neuen Schätzmethode nur begrenzt vergleichbar.

### Betreiberquellen zur Einzelprüfung

| Gegenstand | Externe Originalquellen |
|---|---|
| Einzelne Sperren und Abzweige | [Pistenstatus](https://www.skiwelt.at/de/pistenstatus.html), [Winterverzeichnis](https://skimap.skiwelt.at/de/suche.html), [interaktive Karte](https://map.skiwelt.at/de/) |
| Abfahrtszeiten und Rückkehr | [Liftstatus](https://www.skiwelt.at/de/liftstatus.html), [Betriebszeiten](https://www.skiwelt.at/de/betriebszeiten-lifte-bergbahnkassen.html) |
| Übergänge | [Verbindungen und Rückwege](https://www.skiwelt.at/de/verbindungen.html), [Uhrzeigersinn](https://www.skiwelt.at/de/skigebiet/skiwelt-tour-im-uhrzeigersinn.html), [Gegenrichtung](https://www.skiwelt.at/de/skigebiet/skiwelt-tour-gegen-den-uhrzeigersinn.html) |
| Nachtski | [SkiWelt](https://www.skiwelt.at/de/nachtskifahren-in-soell.html), [SkiNacht](https://skinacht.at/nachtskifahren/), [Bergbahnen Söll](https://www.skiwelt-soell.at/skinacht/nachtski) |
| Einzelmeldung und Prognose | [Schneebericht als PDF](https://www.skiwelt.at/schneebericht.pdf), [Schneelage](https://www.skiwelt.at/de/schneebericht.html), [Wetter](https://www.skiwelt.at/de/wetter.html) |

Die drei angefragten Domains waren im Dezember per HTTPS erreichbar. Keine Übertragung von Dezember-Öffnungen auf Januar. Nur benötigte Ausnahmen mit Prüfung von Gültigkeit und Nutzungsbedingungen veröffentlichen. Die [Anleitung](UPDATE_GUIDE.md) beschreibt den Ablauf.

## Grenzen der Planung

- **Zeiten.** Die Grundplanung verwendet eigene Zeitgrenzen, standardmäßig 08:45–15:30 Uhr mit acht abweichenden Startgrenzen für Einstieg und Anschlüsse. Aktuelle Einzelfälle haben Vorrang. Bei abweichendem Betrieb muss die Planung überprüft werden. Umstiegs-, Warte- und Fahrzeiten sind Modellwerte. Die Formeln und Puffer stehen im [Update-Leitfaden](UPDATE_GUIDE.md). Keine Wartezeitmessungen, Taxizusagen oder verbindlichen Fahrpläne.
- **Rückwege.** Beispiele sind der Rückweg von Hochsöll mit 42 und rot 22, die Brixener Rückfahrt über 111, 112, 11, 18 und 12 sowie die Safari über 71 und 2. Bei Störungen nur freigegebene Talabfahrten nutzen. Talfahrten mit Gondeln und Alternativtransfers jeweils vorab bestätigen. Das Netz enthält eine gezielte Auswahl von Übergängen.
- **Richtungsfragen.** Hinter Fleiding Richtung Gampenkogel nennt die Betreiberrunde 118, die OSM-Zuordnung lautet 118a. Beim Wechsel Tanzboden → Osthang/Eiberg gibt es Abweichungen um 99c, 64a und den Auslauf der 64. Die Wegbeschreibung benennt Ziele und Unsicherheit. Bei widersprüchlicher Beschilderung den Übergang auslassen. Auf dem Kamm zur Alpenrosenbahn und bei Hochsöll können Schiebewege nötig sein.
- **Nacht.** Mittwoch, 6. Januar, liegt im veröffentlichten Mi–Sa-Fenster vom 25.12.2026 bis 13.03.2027. Geplant sind 40, 45, 47 mit Keat, Hexen6er, Hans im Glück und 40a, 18:30–21:30 Uhr, Talabfahrt frühestens 19 Uhr. Die Kasse öffnet laut Betreiber um 18 Uhr. Der unnummerierte Weg von Hochsöll nach Stöckl wird separat geführt und setzt den offenen Stöcklbereich voraus. Die konkrete Beleuchtung und Freigabe am Abend müssen bestätigt werden.
- **Lücken.** Auch an den Stationen enden vorhandene Linien teils versetzt. Bei mindestens 90 m zwischen benachbarten Linien weist die App auf den Abstand hin. Der größte im Variantenbestand ermittelte Abstand liegt bei rund 171 m. Kein automatischer Lückenschluss. Ein geometrisch nahes Ziel kann oberhalb einer Kante oder hinter einer Absperrung liegen. Es gab keine Befahrung vor Ort.

## Offene Daten und Reproduzierbarkeit

### OpenStreetMap

© [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright). [Tirol-Auszug von OpenStreetMap France](https://download.openstreetmap.fr/extracts/europe/austria/tirol-latest.osm.pbf), Replikationszeit 15.12.2026 02:25:13 UTC. Die laufende Adresse ändert sich. Die abgeleitete Datenbank wird unter der [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) angeboten. Siehe [Daten und Lizenzumfang](data/NOTICE.md).

1. [selection.json](scripts/selection.json) gruppiert ausgewählte OSM-Objekte nach Region und Variante. `w` bezeichnet einen Weg oder Umriss, `n` einen Knoten. Die erste Referenz bestimmt den P- oder H-Schlüssel, bei Liften dient die Nummer als Schlüssel. Einige Benennungen und Orientierungshinweise sind redaktionell ergänzt. Die Einstufung beruht auf OSM-Merkmalen und einer vorsichtigen Zuordnung unpräparierter Varianten. Bei Widersprüchen aktuelle Beschilderung prüfen.
2. [derive.py](scripts/derive.py) liest diese Objekte aus dem Tirol-Auszug. Eingaben sind OSM und das Höhenraster, ohne Betreiber-Feed. Hütten sind Punkte oder Zentren der Gebäudeumrisse. Die Darstellung nutzt WGS84 als `[Länge, Breite]` und Linien mit etwa 1,7 m Vereinfachungstoleranz.
3. Für manuell markierte Katalogeinträge verwendet die App den längsten einzelnen kartierten Weg der Gruppe, damit parallele Varianten nicht addiert werden. Pistenlänge horizontal, Liftlänge mit Höhenanteil. Für Flächenumrisse keine Längen. Unklare Höhen werden ausgelassen.
4. Touren verwenden gesonderte, an Abzweigen geteilte OSM-Abschnitte in [tracks.json](data/tracks.json). Schlüssel aus Way-ID und Startversatz in Metern. Lokale Näherung um 47,46° mit 75.300 m pro Längengrad und 111.190 m pro Breitengrad. [measures.json](data/measures.json) enthält geschätzte Horizontallänge und positiven Höhenverlust je Abschnitt. Die Ableitung des Katalogs erzeugt keine neuen Tourwege. Diese werden im [gerichteten Netz](data/network.json) separat geprüft.

Optionale Neuerstellung mit Python, osmium 4.4.0, Shapely 2.2.0 und Pillow 13.0.0 im Repository. Für das Januar-Update nicht erforderlich.

```sh
python3 scripts/derive.py /pfad/tirol.osm.pbf /pfad/N47E012.tif /tmp/skiwelt-pruefung
diff data/catalog.json /tmp/skiwelt-pruefung/catalog.json
diff data/geo.json /tmp/skiwelt-pruefung/geo.json
python3 scripts/audit.py
```

Der Ausgabepfad muss frei sein. Die Eingangsdaten des geprüften Stands hatten folgende SHA-256-Prüfsummen.

- Tirol-PBF `62fd347cdb6193af8df7582a3e9f42c01111c917c94c3f64219fbcdec8ba2ea1`
- DEM `e7bce586555fa9f6c9b4739d62d3979251566d10e53019b64ab0f7a83a4f4180`

### Copernicus DEM GLO-30

[Produkt und Nutzungsbedingungen](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) · [verwendete Rasterkachel N47 E012](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N47_00_E012_00_DEM/Copernicus_DSM_COG_10_N47_00_E012_00_DEM.tif)

> produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

Das frei nutzbare Oberflächenmodell dient den Höhenabschätzungen und dem selbst berechneten [Relief](data/terrain.webp). Ausschnitt 47,34–47,58° N und 12,12–12,36° E. Schummerung aus den Rastergradienten, farbliche Höhenabstufung und angedeutete 100-m-Stufen mit NumPy und Pillow. Abtastung am nächstgelegenen Rasterpunkt. Das Relief ist ein Orientierungshintergrund. Schneedecke, Gebäude und Vegetation können Abweichungen verursachen.

### Karten, Code und Betreiberangaben

[Leaflet 1.9.4](https://leafletjs.com/) ist lokal eingebunden. Die [BSD-2-Clause-Lizenz](vendor/Leaflet-LICENSE.txt) liegt bei. Für die Offline-Karte werden keine fremden Kartenkacheln gespeichert. Bergmotiv und App-Symbol sind eigene Grafiken.
