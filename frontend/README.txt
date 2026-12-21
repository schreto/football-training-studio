Football Training Studio · 0.2.1

Start und Daten
----------------
1. Wähle für die ZIP-Datei „Alle extrahieren“. Lass den Ordner frontend,
   die Projektdatei pyproject.toml und start.py zusammen.
2. Installiere uv. Starte danach im Hauptordner:
   uv run python -m football_training_studio
   Die Umgebung und Abhängigkeiten werden ausschließlich über uv
   eingerichtet. Python 3.12 und 3.13 werden unterstützt.
3. Das Studio öffnet sich im Browser. Falls das nicht passiert, kopiere
   die angezeigte Adresse mit 127.0.0.1 in deinen Browser. Lass das
   Startfenster geöffnet. Speichere deinen Entwurf und beende das
   Studio mit Strg+C im Startfenster.
4. Bei der ersten Verwendung sind Entwürfe, Archiv, Katalog und
   Kalender leer. Über „PDFs importieren“ kannst du Testdateien laden.

Die Testdaten liegen im lokalen Datenverzeichnis des Betriebssystems:
Windows: %LOCALAPPDATA%\FootballTrainingStudio\0.2.1
macOS:   ~/Library/Application Support/FootballTrainingStudio/0.2.1
Linux:   $XDG_DATA_HOME/FootballTrainingStudio/0.2.1
         oder ~/.local/share/FootballTrainingStudio/0.2.1

Die Datei planung.sqlite3 enthält eigene Katalogformen, die Auswahl
der PDF-Seiten im Katalog, Einheiten und Kalenderdaten. Sichere immer den
gesamten Datenordner mit den Originalen und Entwürfen.

Aktive und passive Spieler/-innen
---------------------------------
Wähle links unter „Mannschaften“ den Status „Aktiv“ oder „Passiv“ und
dann eine Teamfarbe. Aktive Personen werden normal dargestellt. Passive
Personen erhalten einen gestrichelten Rand und ohne Positionskürzel
zusätzlich ein Pausensymbol.

Über Rechtsklick oder Strg + Klick auf einen Spielerkreis oder einen
Torwart kannst du den Status nachträglich ändern. Verschieben allein
ändert ihn nicht. Die Gesamtzahl wird in der Planung verwendet; die
Anzeige zeigt zusätzlich, wie viele Personen aktiv und passiv sind.

Tore einem Team zuordnen
------------------------
Klicke mit Rechtsklick oder Strg + Klick auf ein Tor und wähle ein
aktives Team. Die Torfarbe folgt der Teamfarbe. Mehrere Tore können
zum selben Team gehören. „Ohne Team“ hebt die Zuordnung auf.

Designer, Torwart und Coach
---------------------------
Klicke ein Objekt mit der rechten Maustaste oder mit Strg + Klick an.
So kommst du direkt zur Auswahl, auch bei aktivem Zeichenwerkzeug.
Bei Wegen ist anschließend die Spitze zum Versetzen aktiviert. Esc bricht
das Versetzen ab. Die Auswahl bleibt erhalten.

Torhüter den Teams zuordnen
---------------------------
1. Wähle „Torwart (T)“ und klicke für jeden Torhüter ins Feld.
   Jeder neue Torhüter erscheint als schwarzes T, auch wenn gerade
   keine Mannschaft aktiv ist. Du kannst ihn so stehen lassen.
2. Öffne mit Rechtsklick oder Strg + Klick auf ein T die Teamauswahl.
   Wähle eine aktive Mannschaft. Überzahlfarben stehen hier nicht zur
   Wahl. Du kannst dieselbe Mannschaft beliebig oft wählen.
3. Der Torhüter erscheint als Kreis in der Mannschaftsfarbe mit einem
   schwarzen T. Bei dunklen Teamfarben hat das T eine helle Kontur. Eine Änderung der Mannschaftsfarbe gilt auch für
   alle zugehörigen Torhüter.

Per Rechtsklick kannst du einen einzelnen Torhüter umteilen. „Ohne Team“
macht aus ihm wieder ein schwarzes T. Die anderen Torhüter behalten
ihre Zuordnung. Du findest dieselbe Auswahl auch unter dem Spielfeld,
wenn du den Torhüter mit „Auswählen / verschieben“ anklickst.

Zugeordnete Torhüter zählen in der Mannschaftsstärke mit. Sind bei
Team 1 drei Feldspieler/-innen und zwei Torhüter, zählt das Team fünf
Personen. Torhüter ohne Team sind im Format separat als TW ausgewiesen.
Jede Person zählt genau einmal. Unter „Automatische Beschreibung“ siehst
du die Gesamtzahl und die Verteilung der Torhüter.

In Entwürfen bis einschließlich 1.6 starten Torhüter ohne Zuordnung.
C steht weiterhin für Coach und zählt nicht als Spieler/-in.

Red Zone anpassen
-----------------
Wähle „Red Zone“ und klicke zwei gegenüberliegende Ecken an. Bei einer
vorhandenen Fläche öffnet ein Rechtsklick die Bearbeitung. Verschiebe
die Fläche mit der Maus oder ziehe an den weißen Griffen. Unter dem
Spielfeld kannst du Breite, Tiefe und Winkel eingeben und die Deckkraft
am Regler einstellen.

„Ecken einzeln ziehen“ zeigt gelbe Griffe für eine freie Form. „Größe
ändern“ skaliert die angepasste Fläche. „Rechteck wiederherstellen“
setzt Form und Winkel zurück.

Spielerkreise beschriften
-------------------------
Ein Rechtsklick oder Strg + Klick auf einen Spielerkreis öffnet drei
freiwillige Textfelder. Das Positionskürzel steht im Kreis, die Rolle
darüber und der Name darunter. Du kannst beliebige Kombinationen nutzen.
Die Vorschau aktualisiert sich beim Tippen. „Fertig“ schließt das Menü.
Leere ein Feld, wenn du den entsprechenden Text entfernen möchtest.

Die Größe von Spieler/-innen, Torhütern, Beschriftungen, Material und
Linien passt sich den Feldmaßen an. Es gibt eine Mindestgröße für die
Lesbarkeit. Mit „Größe“ unter dem Spielfeld kannst du einzelne Objekte
weiter vergrößern oder verkleinern.

Regeln auswählen
-----------------
Öffne „Regel hinzufügen …“ und wähle eine oder mehrere Regeln
nacheinander aus. Die Liste enthält auch Regeln aus importierten PDFs.
Trage eigene Regeln unter dem Menü ein und drücke Enter oder „+“.
Klicke zum Entfernen auf die ausgewählte Regel mit dem ×.

Das rote Ausrufezeichen in einem Eingabefeld verschwindet nach dem
Ausfüllen. Die freiwilligen Spielertexte sind von dieser Markierung ausgenommen.
Null ist ein gültiger Wert. Das Zeichen allein verhindert kein Speichern.

Unten im Designer stehen drei getrennte Aktionen zur Verfügung.
• „Speichern“ sichert den bearbeitbaren Entwurf. Mit „Löschen“ bei
  „Gespeicherte Entwürfe“ kannst du ihn nach Bestätigung entfernen.
• „Zum Katalog hinzufügen“ übernimmt den aktuellen Stand direkt in den
  Katalog. Vergib am besten vorher einen Grundtitel und eine Kategorie.
  Eine identische Kopie wird nur einmal abgelegt.
• „Zu Planer hinzufügen“ fügt eine eigenständige Kopie in die aktuell
  geöffnete Einheit ein und öffnet den Planer.

Archiv und Katalog
------------------
Im Archiv liegt jede importierte Trainingseinheit als vollständige PDF.
Du kannst das Original öffnen, das Datum ergänzen oder ändern, die
enthaltenen Formen im Katalog ansehen oder die gesamte Einheit in den
aktuellen Planer übernehmen.

Per Rechtsklick oder Strg + Klick auf die Einheit öffnest du die
Datumseingabe. Wähle bei mehreren Terminen den passenden Eintrag
oder füge einen neuen hinzu. Du kannst auch direkt in ein Datum klicken.
Der Kalender übernimmt deine Änderung. Die PDF bleibt unverändert.

Über „Löschen“ entfernst du eine vollständige Einheit nach Bestätigung
aus Archiv und Kalender. „Einzelformen im Katalog behalten“ ist anfangs
angekreuzt. Entfernst du den Haken, verschwinden auch die Einzelformen
aus dem Katalog. Kopien in geplanten Einheiten bleiben in beiden Fällen
abrufbar. Die Original-PDF liegt zur Sicherheit in „Papierkorb“ im
Datenordner des Studios. Ein erneuter manueller Import ist möglich.

Im Katalog stehen die einzelnen PDF-Seiten und die eigenen Formen.
Wähle „Eigene Formen“ oder „PDF-Formen“, um die Quelle einzugrenzen.
Eigene Formen lassen sich im Designer als Kopie öffnen. Bei einer
Änderung kannst du die neue Variante erneut in den Katalog übernehmen.
PDF-Seiten sind schreibgeschützt.

Wähle im Katalog im ersten Menü „! Spieleranzahl fehlt“. Klicke auf
ein rotes ! oder öffne die PDF-Form mit Rechtsklick bzw. Strg + Klick.
Trage die Spieleranzahl ein und speichere. Die Form verschwindet aus
dieser gefilterten Liste und ist über die neue Spieleranzahl auffindbar.
Die Korrektur bleibt bei einer erneuten Auswertung der PDFs erhalten.
Per Rechtsklick kannst du sie ändern oder durch Leeren des Feldes auf
die automatische Erkennung zurücksetzen.

„Löschen“ fragt im Katalog zweimal nach. Erst nach beiden Bestätigungen
wird die eigene Form gelöscht oder die PDF-Seite dauerhaft aus der
Katalogansicht entfernt. Die vollständige PDF bleibt im Archiv. Bereits
übernommene Kopien in der Planung und gespeicherte Entwürfe bleiben
erhalten.

Eine Einheit planen
--------------------
1. Öffne den Planer. Hier erscheint auch nach einem Neustart die zuletzt
   bearbeitete Einheit. „Neue Einheit“ beginnt eine separate Planung.
   Begonnene Einheiten findest du unter „Geplante Einheiten“ in der
   Gruppe „In Arbeit“.
2. Füge eigene Formen oder Katalogeinträge hinzu. Die Pfeile verschieben
   eine Form im Ablauf. Das × entfernt sie aus der aktuellen Einheit.
   „Im Designer öffnen“ und „Im Planer aktualisieren“ ersetzen gezielt
   eine bereits eingeplante eigene Form.
3. Der Planer summiert die Minuten einschließlich der im Designer
   eingetragenen Pausen und Erklärzeiten. Bei PDF-Seiten sind die Zeiten
   Vorschläge. Kontrolliere sie, besonders bei parallelen Stationen.
   „Zeit offen“ weist auf fehlende oder widersprüchliche Angaben hin.
   Die Teilsumme ist mit ≥ gekennzeichnet. Die Minuten im Planer ändern
   nur die Zeitplanung der aktuellen Einheit.
4. Gib Name, Datum und bei Bedarf den Beginn ein. Bei bekannten Zeiten
   zeigt der Planer den Ablauf und das Ende an. „Einheit einplanen“
   übernimmt die Einheit in den Kalender. „Drucken / PDF“ gibt den
   zeitlichen Ablauf aus.
5. Änderungen speichert der Planer automatisch. Warte vor dem Schließen
   auf „Lokal gespeichert“. Über „Geplante Einheiten“ kannst du Einheiten
   erneut öffnen, duplizieren oder löschen. „Aus Kalender nehmen“ erhält
   die Planung und nimmt nur den Termin zurück.

Mehrere Gruppen gleichzeitig planen
------------------------------------
1. Füge eine Trainingsform zum Planer hinzu. Trage bei „Anwesende
   Spieler/-innen“ die Gesamtzahl ein.
2. Klicke an der Form auf „Parallel planen“. Der Planer schlägt eine
   passende Anzahl Gruppen vor. „+ Gruppe“ fügt eine Kopie hinzu.
3. Wähle für weitere Gruppen einen Entwurf, einen Katalogeintrag oder
   eine Form aus dem Ablauf. Prüfe Spielerzahl und Minuten je Gruppe.
4. Die Gruppen starten gemeinsam. Die längste Dauer bestimmt den
   Abschnitt. „Gruppen bearbeiten“ öffnet die Aufteilung erneut.
   „Nacheinander“ macht daraus einzelne aufeinanderfolgende Formen.

Kalender
--------
Wähle im Kalender einen Tag aus. Rechts erscheinen die zugehörigen
Originale und Planungen. Mit den Pfeilen wechselst du den Monat.
„Letzter Termin“ und „Nächster Termin“ springen zum jeweils nächsten
belegten Tag in der entsprechenden Richtung.

Mit „Für diesen Tag planen“ öffnest du eine neue Einheit. Mit „PDF für
diesen Tag importieren“ ordnest du eine oder mehrere PDFs gezielt dem
gewählten Datum zu. Dieselbe Datei kann an mehreren Tagen stehen und
erscheint am selben Tag nur einmal. „Termin entfernen“ entfernt nur den
Kalendereintrag.

Benutze für neue PDFs das Schema JJMMTT_TR_Besonderheit_Mannschaft.
261218_TR_H_U19.pdf wird als Hallentraining der U19 am 18.12.2026
erkannt. Zweistellige Jahresangaben stehen für 2000 bis 2099.
Ältere Namen wie 20260501_TR_Team.pdf und eindeutige Datumsangaben
im Text werden weiterhin berücksichtigt.
Prüfe die Zuordnung im Archiv. Einheiten ohne Datum bleiben dort und
erscheinen im Kalender, sobald du ein Datum ergänzt hast.

Feldvorlagen
------------
Ein neuer Entwurf beginnt mit einem leeren Feld. Wähle rechts unter
„Feldvorlage“ eine der sieben Varianten. Alle Maße sind Breite × Tiefe.
Die Toröffnungen zeigen ins Feld. Voreingestellt sind zwei 7,32-m-Tore.

• Ganzes Feld (68 × 105 m)
  Je ein Tor in der Mitte der oberen und unteren Torlinie.
• Halbes Feld (68 × 52,5 m)
  Originaltor unten, zweites Tor mittig auf der Mittellinie oben.
• Halbes Feld quer (68 × 52,5 m)
  Die Tore stehen mittig an den beiden Seitenlinien, jeweils 26,25 m
  von der Mittellinie entfernt.
• Halbes Feld quer (schmal) (68 × 36 m)
  Die verlängerte 16er-Kante ist die neue untere Auslinie. Oben liegt
  die Mittellinie. Die Tore stehen links und rechts jeweils 18 m von
  der Mittellinie und der verlängerten 16er-Kante entfernt.
• Halbes Feld schmal (40,32 × 52,5 m)
  Auf Strafraumbreite zugeschnitten, Tore mittig oben und unten.
• Doppelter 16er mit Toren an den Stirnseiten (40,32 × 33 m)
  Der Strafraum wird um 16,5 m ins Feld verlängert. Tore oben und unten.
• Doppelter 16er mit Toren an den Seitenkanten (40,32 × 33 m)
  Tore mittig an den beiden Seiten, auf Höhe der ursprünglichen
  Strafraumkante.

Die Option „Platzmarkierungen zeigen“ blendet die weißen Linien der
Vorlage ein oder aus. Du kannst Maße und Zonen wie gewohnt anpassen.
Auf sehr kleinen Feldern werden die Platzmarkierungen verkleinert.
Die Breite der Tore in Metern bleibt bei einer Größenänderung gleich.

Feld zuschneiden
----------------
1. Wähle eine Feldvorlage und „Feld zuschneiden“. Helle Punkte zeigen
   die wählbaren Stellen der Spielfeldmarkierung an.
2. Ziehe zwischen zwei Punkten oder klicke beide nacheinander an.
   Auf dem ganzen Feld kannst du zum Beispiel vom oberen rechten
   Eck des unteren Strafraums zum rechten Ende der Mittellinie ziehen.
   Das Studio verlängert die Gerade bis an die Feldränder und zeigt
   zunächst die kleinere Teilfläche grau an.
3. Über „Seite wechseln“ kehrst du die Auswahl um. Mit drei oder mehr
   Punkten entsteht eine geschlossene Fläche. Wähle die Punkte der
   Reihe nach entlang des Randes, ohne die Linien zu kreuzen.
   Du kannst den Innen- oder den Außenbereich ausgrauen.
4. „Übernehmen“ speichert den Zuschnitt in der aktuellen Form.
   Weitere Zuschnitte sind möglich. Jeder lässt sich separat umkehren
   oder entfernen. Die Objekte auf dem Feld bleiben verschiebbar.
   Eine andere Vorlage oder „Zurücksetzen“ löscht die Zuschnitte.
   „Rückgängig“ stellt den vorigen Zustand wieder her.

Tore je Seite
-------------
Alle sieben Vorlagen unterstützen eigene Tore je Seite. Klicke unter
der Feldvorlage auf „Tore je Seite einstellen“ oder wähle im Modus
„Auswählen / verschieben“ eine Außenlinie. Wähle für jede Seite die Torart und die Anzahl.
Bei Mini-Toren kannst du zusätzlich die Breite je Seite angeben.
Bestätige die Anzahl mit Enter oder Tab. Mit „Kein Tor“ oder Anzahl 0
entfernst du diese Torreihe. Die anderen Seiten bleiben unverändert.

Beispiel für ein Spiel auf ein großes Tor gegen fünf Mini-Tore
1. Wähle „Halbes Feld“.
2. Lass unten ein 7,32m-Tor stehen.
3. Wähle oben „1,2m-Tor“ und gib als Anzahl 5 ein.
Bei 1,20 m Torbreite ergibt das sechs gleich große freie Abschnitte von
je rund 10,33 m, einschließlich der Abstände zu den Seitenauslinien.

Bei Trapez und Sechseck liegen die Tormitten auf der gewählten
Kante. Für schräge Seiten gilt die nächstgelegene 45-Grad-Drehung.

Ein einzelnes Tor lässt sich auswählen und in der Größe ändern. Bei
verschiedenen Torarten auf einer Seite steht dort „Gemischt“. Wähle
eine gemeinsame Torart, um die Anzahl wieder für alle einzustellen.
Verschieben oder Drehen löst ein Tor aus seiner Reihe. Die übrigen Tore
verteilen sich automatisch neu. Alle Tore zählen in der Materialliste.

Der Wechsel der Vorlage ersetzt die automatisch erzeugten Torreihen.
Frei gesetzte Objekte, Spieler/-innen und eigene Zonenteilungen bleiben
erhalten. „Eigene Feldgröße“ behält die aktuellen Maße und entfernt
die Vorlagenlinien und Torreihen. „Zurücksetzen“ stellt die Originalmaße
und Torreihen der gewählten Vorlage wieder her. „Rückgängig“ stellt den
vorherigen Stand wieder her.

Material platzieren und zählen
------------------------------
Links unter „Mannschaften“ findest du die Materialauswahl. Wähle zum
Beispiel „Ring“ und klicke für jeden Ring einmal auf das Feld. Die Ziffer
am Werkzeug zeigt die aktuelle Stückzahl.

Stehende Stangen sind kleine Kreuze (×), liegende Stangen ein großes I.
Ringe sind offene Kreise. Wähle „Auswählen / verschieben“ und klicke
auf das Material, um es unter dem Spielfeld anzupassen. Bei Stangen
kannst du die Position zwischen stehend und liegend wechseln. Eine
liegende Stange lässt sich stufenweise um je ein Grad drehen. Bei Stangen
und Ringen kannst du auch die Farbe und die Symbolgröße ändern.

Tore werden als schwarze Klammern dargestellt. Die Öffnung ist im
Verhältnis zum Feld 7,32 m, 5 m, 3 m oder 1,20 m breit.
Wähle beim Mini-Tor links die Breite für die nächsten Platzierungen.
Voreingestellt sind 1,20 m. Du kannst in Schritten von 5 cm zwischen 1 m
und 1,50 m wählen. Über die Auswahl unter dem Feld kannst du die Größe
eines einzelnen Tores nachträglich wechseln. Alle vier Torarten lassen
sich in Schritten von 45 Grad drehen.

Tore in älteren Entwürfen behalten zunächst das bisherige Symbol.
„Größe offen“ bzw. „Breite offen“ bedeutet, dass damals kein Maß in
Metern gespeichert wurde. Wähle ein solches Tor aus und lege die Größe
fest, wenn du es maßstäblich darstellen möchtest.

Rechts unter „Automatische Beschreibung“ erscheinen die Stückzahlen
aller platzierten Bälle, Hütchen, Stangen, Ringe und Tore. Stehende und
liegende Stangen sowie unterschiedliche Torbreiten werden getrennt
gezählt. Beim Ändern, Löschen oder Rückgängigmachen passt sich die Liste
an. Sie erscheint auch in der Druckansicht für „Drucken / PDF“.
Die Liste enthält ausschließlich das Trainingsmaterial.

Balldepot
---------
Lege fünf Bälle dicht aufeinander oder schiebe den fünften in eine
Gruppe. Das Studio ersetzt die Gruppe durch ein verschiebbares Depot.
Weitere Bälle direkt am Depot gehen darin auf. Das Materialverzeichnis
zählt nur das Depot. Es speichert keine genaue Anzahl der darin liegenden
Bälle. „Rückgängig“ macht den letzten Schritt rückgängig.

Zonen individuell einteilen
----------------------------
Wähle rechts Rechteck, Quadrat, Trapez oder Sechseck. Stelle unter „Zonen“
für „Vertikal“ und „Horizontal“ getrennt je 1 bis 30 Zonen ein.
Drei vertikale und zwei horizontale Zonen ergeben sechs Teilfelder.
Bei einer Zone entfällt die Teilung in dieser Richtung. Ab zwei Zonen
erscheinen Eingabefelder für die einzelnen Maße in Metern.

Bei vertikaler Teilung gibst du die Breiten von links nach rechts ein,
bei horizontaler Teilung die Tiefen von oben nach unten. Bestätige eine
Eingabe mit Enter oder Tab. Auch ein Klick auf das Zonenmaß am Feld öffnet
die Eingabe. Dezimalstellen kannst du mit Komma oder Punkt eingeben.

Beispiel für ein 40 m breites Feld mit drei vertikalen Zonen
Gib bei Spalte 1 die Breite 8 m und bei Spalte 2 die Breite 12 m ein.
Für Spalte 3 bleiben automatisch 20 m.

Die Gesamtgröße bleibt beim Teilen gleich. Nach einer Eingabe verteilt
sich der Rest proportional auf die folgenden Zonen. Bei der letzten Zone
gleicht normalerweise die vorletzte die Änderung aus. Reicht der Platz
dafür nicht aus, passen sich auch die übrigen Zonen proportional an.

Für einen gezielten Tausch zwischen zwei Nachbarzonen wähle „Auswählen /
verschieben“ und ziehe die weiße Trennlinie mit der Maus. Alle anderen
Zonen behalten ihre Größe. „Gleich verteilen“ setzt alle Abschnitte auf
dasselbe Maß. „Rückgängig“ macht die letzte Änderung rückgängig.

Beim Ändern der Feldgröße bleiben die Anteile der Zonen erhalten. Eine
neue Zonenanzahl startet mit gleichen Abständen. Bei Trapez und Sechseck
gelten die Maße entlang der Gesamtbreite bzw. Höhe. Bei „Freie Form“ und
„Keine Form“ kannst du die Unterteilung mit Innenlinien selbst zeichnen.
Ältere Entwürfe ohne individuelle Maße öffnen sich mit gleichen Abständen.

Freies Zeichnen
---------------
Wähle „Freies Zeichnen“ und zeichne mit gedrückter Maustaste.
Ein Rechtsklick auf den Strich wählt ihn aus. Unter dem Feld stellst
du Farbe und Strichstärke ein. Ein Strich lässt sich als Ganzes
verschieben, löschen und rückgängig machen.

Linien und Wege bearbeiten
---------------------------
Wähle ein Werkzeug und klicke den Start- und den Endpunkt an. Passwege
sind weiß und durchgezogen, Dribbelwege weiß gepunktet, Laufwege farbig
gestrichelt. Jede Wegart hat eine eigene Nummerierung.

Mit „Auswählen / verschieben“ klickst du einen Weg oder eine selbst
gezeichnete Innen- oder Außenlinie an. Ziehe einen der runden Griffe,
um nur diesen Punkt zu versetzen. Ziehe in der Mitte, um das gesamte
Objekt zu verschieben. Unter dem Feld kannst du Länge und Winkel eingeben
und mit „Übernehmen“ bestätigen. 0° zeigt nach rechts, 90° nach oben.
Beim Ändern des Winkels bleibt der Startpunkt fest.

Ein Rechtsklick oder Strg+Klick auf einen Weg aktiviert die Pfeilspitze.
Klicke dann auf das neue Ziel. Du kannst auch direkt mit gedrückter
rechter Maustaste ziehen oder „Endpunkt setzen“ wählen. Esc bricht ab.

Mehrere Bälle nummerieren
-------------------------
Oben unter „Nummerierung“ kannst du bis zu sechs Bälle wählen. Pass-
und Dribble-Aktionen desselben Balls erhalten eine eigene laufende
Nummer. Gleiche Nummern beginnen gleichzeitig. Die Beschreibung und
der Ausdruck zeigen die Reihenfolge für jeden Ball.

Klicke mit „Auswählen / verschieben“ auf einen Pass oder ein Dribble.
Unter dem Feld lässt sich die Nummer ändern. Bei mehreren Bällen kannst
du dort auch den Ball wechseln. Eine Änderung der Ballanzahl verteilt
bereits gezeichnete Aktionen neu; „Rückgängig“ stellt die Zuordnung
wieder her.

Teams und PDF-Erkennung
------------------------
Aktiviere links die Team- und Überzahlfarben. Wähle eine Farbe und klicke
ins Feld, um Spieler/-innen hinzuzufügen. Die Zählung und Zeitplanung
werden automatisch aktualisiert. Zwischen zwei Durchgängen liegt je eine
Pause. „Speichern“ sichert den Entwurf samt Zonen. Über „Drucken / PDF“
kannst du die Darstellung im Druckdialog als PDF sichern.

Im Archiv bleiben die Originale unverändert. Jede Seite ist zusätzlich
als Einzelform verfügbar. Die Titelsuche berücksichtigt vor allem große
Schrift und die Position oben links. Regeln und Kategorien werden per
Stichwort erkannt. Die Erkennung kann bei ungewöhnlichen Layouts abweichen.
Bei reinen Bildseiten gibt es keine automatische Texterkennung (OCR).

Ein rotes Ausrufezeichen kennzeichnet Einzelformen ohne eindeutige
Spieleranzahl im Titel. Mit „+ Filter“ kombinierst du Name,
Spieleranzahl, Kategorie und Regel über UND, ODER und NICHT.
