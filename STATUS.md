# STATUS – Rauchfrei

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
