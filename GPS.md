# GPS auf dem iPhone

Der SkiWelt Explorer 1.1 bestimmt auf Wunsch deinen Standort und wertet Spuren direkt auf dem Gerät aus. Die Karte funktioniert nach der Offline-Installation auch ohne Empfang im Mobilfunknetz. Für einen Punkt auf der Karte muss iOS weiterhin eine Position liefern.

**Für einen ganzen Skitag mit gesperrtem iPhone empfehle ich eine native Aufzeichnung mit anschließendem GPX-Import.** Probiere den Ablauf vor der Reise für zehn Minuten zu Fuß aus. Die direkte Aufnahme im Explorer eignet sich vor allem für Abschnitte mit sichtbarer App.

<img src="docs/gps-map.png" width="31%" alt="Standort und tatsächliche Spur auf der Tageskarte"> <img src="docs/gps-live.png" width="31%" alt="Aufnahme mit Zeit, Abfahrtskilometern und GPS-Status"> <img src="docs/gps-day.png" width="31%" alt="Zeitanteile, Messlücke und Planvergleich">

Abbildungen aus einem simulierten WebKit-Test mit künstlichen Fahrten. [Detail mit Genauigkeitskreis](docs/gps-accuracy.png) · [Höhenprofil und Tempo](docs/gps-profile.png). Kartengrundlage © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), ODbL, [Copernicus DEM](data/NOTICE.md).

## Vor dem Urlaub

1. Im bisherigen **Sammler → Fortschritt exportieren** wählen. In „Dateien“ möglichst unter **Auf meinem iPhone** ablegen. Die bisherige Home-App behalten.
2. Nach Freigabe und Veröffentlichung die [App](https://wilhelmottoklaus.github.io/skiwelt-explorer/) online öffnen. Bei bestehender Home-App direkt dort starten. Falls nötig schließen und erneut öffnen. Ohne Installation in Safari über **Teilen → Zum Home-Bildschirm** hinzufügen. Safari und Home-App können getrennte Speicher verwenden.
3. Unter Status Version 1.1 und **Offline bereit** kontrollieren. Einträge im Sammler prüfen. Kurz Flugmodus aktivieren, WLAN ausschalten und die App über das Home-Symbol neu öffnen. Tour, Tracker und Gebietskarte müssen erscheinen. Danach wieder online gehen.
4. Draußen auf **Karte → Mein Standort** tippen und präzisen Standort erlauben. Bei Problemen in **Einstellungen → Datenschutz & Sicherheit → Ortungsdienste** sowie den Website-Berechtigungen prüfen. Die Bezeichnung kann je nach iOS-Version abweichen. Ein ungenauer oder veralteter Punkt ist grau. **Standort ausschalten** beendet die reine Anzeige. Ohne Aufnahme wird keine Spur gespeichert.
5. Probefahrt oder Spaziergang aufzeichnen, beenden, exportieren und den Export in „Dateien“ prüfen. Eine Testaufzeichnung kann im Tracker einzeln gelöscht werden. Am 3. Januar und vor jedem Skitag mit Netz den veröffentlichten Datenstand und die Betriebsmeldungen prüfen. Details zur [Aktualisierung](UPDATE_GUIDE.md).

## Unterwegs

### Direkt im Explorer

1. Im Stand **Tracker → Tour wählen → Skitag starten**. Für den 5. Januar die große Ski-Safari wählen. Am Mittwoch die Tagestour beenden, später für **Flutlicht in Söll** separat **Nachtskifahren starten**. Die Auswahl bestimmt die Zuordnung, auch bei Testdaten mit anderem Datum.
2. Auf das erste Signal warten. Die Leiste unten zeigt den Aufnahmezustand auch in Tour und Karte. **Mein Standort** zentriert einmal. **Folgen** zentriert laufend, bis du die Karte verschiebst oder es ausschaltest. Der Pfeil zeigt den Bewegungskurs bei ausreichender Geschwindigkeit und brauchbarer Genauigkeit, nicht die Ausrichtung des Telefons.
3. **GPS-Spur zeigen** passt die Ansicht an die vorhandene Spur der gewählten Tour an. Die Gebietskarte bleibt auf die SkiWelt begrenzt. Grün zeigt Abfahrten, Violett Lift, Orange Fußweg und Grau sonstige Bewegungen. Die geplante Route und ihre Nummern bleiben in der Ansicht Tour erhalten. **Abstand** ist optional. Erst bei mindestens drei frischen, hinreichend genauen Messungen über mindestens zehn Sekunden mit über 200 Metern Abstand zur nächsten Planlinie erscheint ein Hinweis. Kartenlücken sind möglich. Daraus keine Fahranweisung ableiten.
4. **Display wach halten** bei Bedarf einschalten und die Bestätigung abwarten. Bewegungssensor nur bei Bedarf freigeben. Die App sichtbar lassen. Hoher Strombedarf, Kälte und versehentliche Berührungen in der Tasche sprechen für eine kurze Nutzung. Nur im Stand bedienen. Eine Powerbank für Pausen mitnehmen.
5. **Aufzeichnung pausieren** stoppt die Messung. **Aufzeichnung fortsetzen** startet einen neuen zusammenhängenden Abschnitt. Für eine automatische Hüttenvermutung braucht die App Messungen bei Ankunft und Abfahrt. Manuell pausierte Zeit gilt bereits als Pause. Bei einem normalen Wechsel zurück in die App wird eine laufende Messung erneut angefordert. Nach einem Neustart steht eine unvollendete aktive Aufnahme auf **Unterbrochen**. Erst nach **Aufzeichnung fortsetzen** wird wieder gemessen.
6. **Skitag beenden** und bestätigen. Danach **Vorschläge prüfen** und bei Bedarf **Alle Abschnitte → Korrigieren** wählen. „Ohne Zuordnung“ nimmt die Katalog-ID zurück. Mit **Automatik** eine Korrektur zurücksetzen. Eine verpasste Fahrt lässt sich im Katalog mit **+** oder in der Tour von Hand ergänzen. Das erzeugt keine GPS-Meter.

### Mit gesperrtem Gerät

Eine mögliche iPhone-App ist [OsmAnd mit Streckenaufzeichnung](https://osmand.net/docs/user/plugins/trip-recording/). Installation, aktuelle Kosten und Datenschutz vorab im App Store prüfen. Für die Aufzeichnung präzisen Standort und die für den Hintergrundbetrieb erforderliche Berechtigung erteilen. In der Fremd-App Cloud-Synchronisierung, Live-Freigaben und Uploads ausgeschaltet lassen. Eine fremde App hat eigene Datenverarbeitung und kann ebenfalls von iOS unterbrochen werden.

1. In der nativen App die Streckenaufzeichnung mit Zeitstempeln einschalten. Ein kurzes Intervall von etwa 1–3 Sekunden ist für enge Kurven hilfreich. Automatische Pausen können Aufenthaltszeiten entfernen. Vor dem ersten Lift starten, Bildschirm sperren und bei der nächsten Pause den Verlauf prüfen.
2. Am Ziel stoppen, gespeicherte Strecke wählen und [als GPX teilen oder exportieren](https://osmand.net/docs/user/personal/tracks/manage-tracks/). In „Dateien“ lokal speichern. Für Mittwoch getrennte Dateien für Tag und Abend verwenden.
3. Im Explorer den passenden Tag auswählen, **Tracker → GPX oder GPS-JSON importieren** und die Datei antippen. Die gleiche Auswertung läuft lokal. Während einer laufenden Aufnahme ist der Import gesperrt. Dateien mit zeitlichen Überschneidungen werden zum Schutz vor Doppelzählung übersprungen. Für denselben Zeitraum eine Aufzeichnungsmethode wählen. Beim Wechsel erst beide Originale sichern, dann bei Bedarf die unvollständige Aufnahme im Explorer löschen.
4. Auch eine Apple-Watch-App mit zeitgestempeltem GPX-Export kann liefern. FIT und TCX benötigen eine Konvertierung, möglichst direkt in der aufzeichnenden App. Keine privaten Spuren an Online-Konverter schicken.

## Was die Zahlen bedeuten

| Anzeige | Berechnung und Grenzen |
|---|---|
| Strecke | Horizontale Entfernung zwischen akzeptierten Messungen. Schlechter Empfang kann Meter hinzufügen, Ausdünnung und Filter können Kurven abschneiden. GPS-Werte sind Schätzungen. |
| Abfahrt, Lift und Rest | Die App ordnet Bewegungsabschnitte ein. Als Lift erkannte Strecken zählen nur zur Gesamtstrecke und Liftstrecke. Fußwege, sonstige Bewegungen und vermutete Transfers sind getrennt. Auch ohne Katalogtreffer bleibt die Spur erhalten. Starkes Gefälle und Tempo können eine unbenannte Abfahrt ergeben. Eine Bergstraße kann ähnlich aussehen. |
| Höhe und Tempo | Höhen werden nach benachbarten Messungen geglättet und kleine Schwankungen unterdrückt. Fehlende Höhen werden angezeigt. Aufstieg umfasst auch Wege bergauf. Der Abfahrtsschnitt ist Abfahrtsstrecke geteilt durch Abfahrtszeit. Für die Spitze müssen zwei benachbarte Intervalle das Tempo stützen. Das Profil zeigt Messwerte für alle Bewegungen, daher können dort höhere Einzelwerte stehen. |
| Pausen | Stillstand, bestätigte Hütte und manuelle Pause. Mindestens fünf Minuten Stillstand oder eine Messlücke mit beiden Randpunkten innerhalb von 65 m um dieselbe Hütte ergeben höchstens einen Vorschlag. Name, Uhrzeit und Dauer im Tagesprotokoll prüfen. Eine bestätigte Lücke zählt als Pause, der Hinweis auf fehlende Messungen bleibt. |
| Zeiten | Österreichische Ortszeit. Urlaub und Mittwoch gesamt summieren einzelne Aufzeichnungsdauern. Zeit zwischen getrennten Aufzeichnungen bleibt außen vor. Kurze Zeit vor oder nach der ersten bzw. letzten Messung erscheint unter „Weitere“. |
| Vergleich | Die Tour zeigt erledigte Etappen einschließlich manueller Häkchen. Der Tracker vergleicht geschätzte GPS-Meter mit dem Plan. Der Sammler verwendet für seine Entdeckungsquote und Kilometer weiterhin Katalog- und Etappenwerte. Teilgebiete werden aus zugeordneten Einträgen abgeleitet. |

### Wann ein Häkchen entsteht

[Map-Matching](gps/match.js) sucht in einem lokalen Raster nach gerichteten Linien in der Nähe. Der Vergleich nutzt seitlichen Abstand, Richtung, Genauigkeit, Nachbarintervalle, Fortschritt entlang der Linie, Geschwindigkeit und Höhenentwicklung. Geschlossene Umrisse liefern keine eindeutige Fahrtrichtung. Eine Linie kann nur einen Teil der ausgeschilderten Piste darstellen.

- **Sicher erkannt** setzt unter anderem sieben Bewegungsintervalle, mindestens 100 m, Start und Ende nahe den Linienenden, mindestens 80 Prozent Längsfortschritt und einen deutlichen Abstand zu Konkurrenzlinien über den Großteil der Strecke voraus. Diese Bezeichnung ist eine Regel im Programm. Sie garantiert keinen Treffer. Die Zuordnung fließt direkt in die Sammlung ein.
- **Wahrscheinlich erkannt** bietet nach der Fahrt eine Bestätigung an. Auch Teilstücke können als Vorschlag erscheinen. Für ein Tourhäkchen müssen zusätzlich die geplanten Teilstücke einschließlich ihrer Enden in der richtigen Reihenfolge nahe der Spur liegen.
- **Nicht eindeutig erkannt** bleibt ohne automatische ID. Einzelpunkte, Kreuzungen, gemeinsame Verläufe, parallele Pisten, ein Halt mitten im Hang oder fehlende Höhen können eine Erkennung verhindern. Die zugehörige Bewegungsart ist unabhängig davon geschätzt und korrigierbar.

Die Zuordnung zur Tour wird bei einem Variantenwechsel neu berechnet. Passende manuelle und GPS-Einträge werden pro Programm und Vorkommen zusammengeführt. Bei einer ausdrücklich zusätzlichen Fahrt über **+** bleibt die Wiederholung bestehen. Ein manueller Datensatz hat keinen genauen Aufnahmezeitpunkt. Deshalb können zwei tatsächlich verschiedene Fahrten im selben Programm als eine erscheinen. Das Protokoll prüfen.

## Daten, Sicherung und Wiederherstellung

- **Jeden Abend zwei Dateien sichern.** Im Tracker **Alle als JSON sichern** und im Sammler **Fortschritt exportieren**. Für einzelne beendete Aufzeichnungen gibt es **GPX** und **JSON**. Die Dateien enthalten sensible Orts- und Zeitangaben. Unter „Auf meinem iPhone“ sichern und Gerätesperre verwenden. Geräte-Backups und iCloud-Einstellungen separat prüfen.
- Der GPS-Export enthält Punkte, Zeiten, Pausen, automatische Zuordnungen, Korrekturen und Statistik. Beim Import berechnet die App die Auswertung aus den Punkten und Korrekturen neu. Eine laufende Sicherung wird als abgeschlossener Ausschnitt wiederhergestellt. Eine bereits vorhandene Aufnahme mit gleicher ID wird übersprungen. Separate manuelle Sammler-Sicherungen im Sammler importieren.
- GPX enthält die gefilterte Spur mit separaten Segmenten, Uhrzeiten und verfügbaren Höhen. Für den Import braucht es mindestens zwei chronologisch geordnete Trackpunkte mit Zeitzone. Reine Planrouten und Wegpunkte genügen nicht. [GPX 1.1](https://www.topografix.com/GPX/1/1/) liefert keine einheitliche horizontale Genauigkeit in Metern. Die Auswertung setzt 12 m als Arbeitsannahme an. Keine Korrekturen oder Pausenmarkierungen aus GPX erwarten. Maximal 48 MB pro GPS-Import. Für große Archive einzelne Aufnahmen als JSON exportieren.
- Bei schlechterer gemeldeter Genauigkeit als 35 m, unplausiblen Sprüngen und Stillstandsdrift greifen Filter. Über 30 Sekunden ohne verwertbare Punkte, Wechsel in den Hintergrund, manuelle Unterbrechungen und neue GPX-Segmente trennen die Spur. Keine Kilometer über eine solche Lücke. **Löschen** entfernt eine Aufnahme und ihre automatischen Zuordnungen. **Alle GPS-Daten löschen** leert nach Bestätigung den lokalen GPS-Speicher. Eigene Häkchen und exportierte Dateien bleiben erhalten.

## Grenzen von iOS und Alternativen

| Technik | Konsequenz für die Reise |
|---|---|
| [Geolocation](https://www.w3.org/TR/geolocation/) | HTTPS und Erlaubnis erforderlich. Der Browser entscheidet über Quelle, Frequenz und Genauigkeit. Die Spezifikation liefert Aktualisierungen an sichtbare, vollständig aktive Dokumente. iOS kann bei Sperre, App-Wechsel oder Speicherdruck die Seite anhalten oder beenden. Ein Service Worker hat keinen kontinuierlichen Standortzugriff. |
| [Screen Wake Lock](https://www.w3.org/TR/screen-wake-lock/) | Laut WebKit in [Safari 16.4](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/) und für [Home-Bildschirm-Apps ab iOS 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/). Kann abgelehnt oder entzogen werden. Verhindert nur die automatische Displayabschaltung bei aktiver Anforderung. Die Seitentaste sperrt weiterhin. |
| [Bewegungssensoren](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static) | Optional nach eigenem Tastendruck und ggf. iOS-Rückfrage. Mehrere ruhige Beschleunigungsmessungen verstärken nur den Driftfilter. Keine Speicherung roher Sensordaten. Ohne passende Werte bleibt GPS verfügbar. |
| [Lokaler Speicher](https://webkit.org/blog/14403/updates-to-storage-policy/) | Jeder angenommene Punkt wird mit dem Aufnahmestand in IndexedDB geschrieben. Blöcke von 256 Punkten begrenzen die Schreiblast. Ein Absturz kann die letzten offenen Schreibvorgänge kosten. iOS kann Daten bei Speicherknappheit oder beim Löschen von Website-Daten entfernen. Die Offline-Anzeige bestätigt den App-Cache, keine dauerhafte Sicherung der GPS-Daten. |
| [HealthKit](https://developer.apple.com/documentation/healthkit) | Eine spätere native Begleit-App kann mit expliziter Berechtigung Trainings und gegebenenfalls Routen lesen oder schreiben. Für diese PWA gibt es keinen direkten Webzugriff auf Apple Health. |

### Was eine eigene native App erfordern würde

Für eine eigene Hintergrundaufnahme sieht Apple [Core Location mit Hintergrundmodus](https://developer.apple.com/documentation/corelocation/handling-location-updates-in-the-background) und Standortberechtigungen vor. Eine kleine native Begleit-App mit GPX-Ausgabe könnte die PWA ergänzen. Entwicklung und Signierung erfordern üblicherweise einen Mac mit Xcode oder einen entsprechenden Build-Dienst. Ein iPhone allein bietet diesen Entwicklungsweg nicht. [Kostenloses Testen per Personal Team](https://developer.apple.com/help/account/basics/about-your-developer-account) erfordert spätestens nach sieben Tagen ein neues Bereitstellungsprofil und erneute Installation. Das [Apple Developer Program](https://developer.apple.com/programs/whats-included/) kostet regulär 99 USD jährlich oder den lokalen Gegenwert, zuzüglich möglicher Hardware-, Build- und Entwicklungskosten. Eine TestFlight- oder App-Store-Version könnte anschließend direkt auf dem iPhone installiert werden. Version 1.1 benötigt keine eigene Apple-Mitgliedschaft.

[Tests und Grenzen](TEST_REPORT.md) · [Datenrechte und Datenschutz](SOURCES.md)
