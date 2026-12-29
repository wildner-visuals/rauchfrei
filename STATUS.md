## 29.12.2026: Anmelden und Netzausfall ohne Datenverlust
- Erstes Anmelden mit Code fragt nach, wenn auf dem Gerät schon eigene Daten liegen; dann wird zusammengeführt. Warum: sie wurden still ersetzt.
- Bricht beim ersten Erstellen das Netz weg, bleiben die Daten als ungesendet gemerkt. Warum: Abmelden konnte sie löschen.
- Geprüft in headless Chrome mit nachgebauter Datenbank und erfundenen Daten. Nicht geprüft: iPhone.

## 29.12.2026: Design-Runde (rauchfrei-v30)
- Nur noch Grün als Leuchtfarbe, Hinweise und Navigation ruhig. Warum: blauer Verlauf und Fliederblau lenkten vom Wichtigen ab.
- Fortschritt: „gespart“ groß oben; Erholung markiert den nächsten Schritt in Worten. Warum: Hauptzahl zuerst, Offenes sichtbar.
- „Geschafft“ und Speichern zeigen Ring und Haken. Warum: schöner Abschluss.
- Zeit seit der letzten Zigarette bleibt einzeilig. `feinschliff.js` und Link-Vorschau eingebaut.
- Geprüft am Mac (390 px, erfundene Daten, ohne Netz). Nicht geprüft: iPhone.

## 25.12.2026: Optik-Prüfrunde (rauchfrei-v28)
- „Letzte 14 Tage“ zeigte am Handy nur 10 Tage, die leeren Balken waren zu breit (Klasse `leer` bekam Innenabstand). Gleiche Ursache machte Einträge ohne Auslöser unnötig hoch. Beides behoben.
- Hinter der Uhr liegt beim Scrollen ein ruhiger Verlauf in Hintergrundfarbe (nur als Home-Bildschirm-App sichtbar). Warum: Inhalt lief unter die Uhrzeit und war dort schwer lesbar.
- Geprüft am Mac in Handybreite mit nachgebauter Statusleiste, ohne Netz. Nicht geprüft: iPhone, angemeldet mit echten Daten.

## 22.12.2026 abends: Lebender Hintergrund
- Neu: `szene.js` (gemeinsamer Baustein aus `_gemeinsam`), Motiv: Atemkreis, 4 Sekunden ein, 6 Sekunden aus. Warum: Julius wollte alle Apps und Websites schöner, mit Animation im Hintergrund; jede soll ein eigenes, passendes Motiv haben.
- 30 Bilder pro Sekunde, Pause beim Scrollen und im Hintergrund, Standbild bei „Bewegung reduzieren“. Warum: Akku und Lesbarkeit.
- Geprüft am Mac (headless, hell und dunkel, erfundene Daten). Nicht geprüft: iPhone, Akkuverbrauch, angemeldete Ansicht mit echten Daten.

# STATUS – Rauchfrei

## 22. Dezember 2026, tiefe Prüfung (rauchfrei-v22)
- Behoben: Höchstgrenze 0 wurde als 10 gespeichert; „1.200“ als Wunschpreis galt als 1,20 €; am ersten Tag zählte der ganze Tag als gespart; Doppeltippen zählte zwei Zigaretten; kaputte Einträge legten die App lahm.
- Ergänzt: längste Pause als Rekord, Vergleich der letzten 7 Tage mit den 7 davor. Warum: Erfolg sichtbar machen.
- Offen: nicht am iPhone getestet. Gespartes kann bei vorhandenen Nutzern durch die Korrektur des ersten Tages etwas sinken.

## 18. Dezember 2026 (rauchfrei-v11)
- Karte „Nächster Meilenstein“ auf Heute. Warum: Meilensteine gab es, aber nur unter Fortschritt.
- Offen: nicht auf dem echten iPhone getestet.

## Optik-Runde 2 (17. Dezember 2026, Version rauchfrei-v10)
- „Ich hab gerade Lust zu rauchen“ steht vor „Zigarette geraucht“, Zurücknehmen daneben statt darunter. Warum: Die Hilfe soll zuerst ins Auge fallen, vorher war der orange Knopf am auffälligsten.
- Orange und Gelb durch Hellblau `#a9bcff` und Violett `#8f7bff` ersetzt. Gelb (`--warn`) bleibt nur am Ring ab 70 % der Grenze. Warum: Gelb ist jetzt eine echte Warnung.
- Hinweis auf riskante Uhrzeiten ruhiger. Warum: gleiche Aktion wie der Hauptknopf, zwei laute Knöpfe übereinander.
- Kachel-Texte gekürzt, Beschriftung der 14 Tage größer. Warum: ungleich hohe Kacheln, 10 px kaum lesbar.
- Herz im Menü durch Fahne ersetzt, Herzen in Texten entfernt. Reste des Capybara-CSS entfernt (nie benutzt).
- App-Symbol: durchgestrichene Zigarette im Ring auf Dunkelgrün. Warum: Das alte Verbotszeichen sagte nicht, worum es geht.
- Offen: nicht auf dem echten iPhone getestet; ein installiertes Symbol ändert sich erst nach erneutem Hinzufügen.

## Stand: Version 1 (01.12.2026)
- [x] Heute: Zähler mit Höchstgrenze (Start 10), Auslöser, Rückgängig, Suchtdruck-Knopf (10-Min-Timer, Atemkreis, Tipps)
- [x] Fortschritt: Tage, weniger Zigaretten, Geld, Lebenszeit, 14-Tage-Verlauf, Körper-Meilensteine, Auslöser-Auswertung
- [x] Mein Weg: Gründe, Plan (Grenze fest oder automatisch sinkend), Sichern/Laden
- [x] Standard-Bausteine: Zoom-Sperre, Hilfe, Web-Push (`data-app="Rauchfrei"`, in der Whitelist von `push-abo`), Neuigkeiten, Service Worker
- Daten nur lokal (localStorage `rauchfrei.v1`).

## Offen
- Keine offenen Fragen. Preis je Packung (Start 9 €) und Zigaretten vorher (Start 20) trägt Julius beim ersten Öffnen ein.
- Idee: gemeinsamer Zähler mit dem Habit-Tracker (heute zählen beide getrennt).

## 21.12.2026 Feinschliff-Durchgang
- Knöpfe reagieren beim Antippen, sauberere Überschriften, sichtbarer Tastaturfokus; wo vorhanden: Support/Account scrollen mit statt zu verdecken, Anmelde-Tor in App-Farbe mit Symbol. Warum: Julius wollte alle Apps schöner und feiner. Geprüft: Mac (headless, erfundene Daten), nicht am iPhone.
