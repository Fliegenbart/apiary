# SummSumm MVP Design

**Datum:** 2026-04-03

## Ziel

SummSumm soll sich im MVP wie ein ruhiger Alltagsbegleiter für urbane Imker anfühlen. Die App soll nicht zuerst verwalten, sondern zuerst helfen: Was ist heute wichtig, welches Volk braucht Aufmerksamkeit und wie kann ein kurzer Check schnell festgehalten werden?

## Nutzerbild

- Anfängerinnen und Anfänger in der Imkerei
- urbane Imker mit Dach-, Hof- oder Gartenstandorten
- mobile Nutzung direkt am Stand, mit wenig Zeit und wenig Geduld für komplizierte Formulare

## Produktprinzipien

- wenige klare Bereiche statt vieler Spezialfunktionen
- einfache Sprache statt Fachjargon
- schnelle Erfassung draußen am Volk
- Stadtimkerei als eigener Kontext, nicht als Nebenfunktion

## MVP-Bereiche

### Heute

- imkerisch erklärte Wetterlage
- offene Aufgaben
- nächster sinnvoller Schritt
- letzter relevanter Eintrag
- direkte Aktionen für Check, Völker und Foto

### Völker

- Liste aller Völker mit Standort, Status und letztem Besuch
- Standortkontext direkt sichtbar
- schneller Einstieg in Details und Verlauf

### Check erfassen

- schneller Check mit wenigen Feldern:
  - Brut
  - Königin gesehen
  - Futter
  - Schwarmzellen
  - Stimmung
  - freie Notiz
- nach dem Speichern direkt eine einfache Einordnung und ein nächster Schritt

### Standorte

- Sonne, Wind, Hitze, Wasser, Nachbarschaft und Besonderheiten
- Stadtstandorte sollen als eigener Nutzen sichtbar sein

### Saison

- aktuelle Phase
- kurze Erklärung in einfachen Worten
- 3 bis 5 typische Aufgaben

### Honig

- einfache Ernte-Dokumentation
- Menge, Datum, Charge, Herkunftsnotiz

### Mehr

- Wissen, Wetterdetails, Profil und spätere Zusatzbereiche

## Nutzerfluss

1. App öffnen und auf `Heute` sofort Orientierung bekommen
2. bei Bedarf direkt in ein Volk springen
3. einen kurzen Check erfassen
4. danach sofort sehen, was als Nächstes sinnvoll ist
5. später in Standort-, Saison- oder Honig-Bereiche wechseln

## Technische Umsetzung für diesen Bauabschnitt

Für den jetzt gewünschten Bauabschnitt wird das bestehende Frontend gezielt in Richtung des vereinbarten MVP angepasst:

- `Heute` wird stärker auf Orientierung und Handlungsaufforderungen ausgerichtet
- `Checks` bekommt eine echte schnelle Check-Erfassung
- `Völker`, `Saison`, `Honig` und `Mehr` werden sprachlich und strukturell stärker an das MVP angepasst
- bestehende lokale Datenwege für Völker, Notizen, Treatments und Fotos werden weiterverwendet

## Was bewusst später kommt

- komplexe KI-Diagnose
- automatische Schwarmprognose
- große Community-Funktionen im Hauptfluss
- umfangreiche Business- oder Statistik-Ansichten
