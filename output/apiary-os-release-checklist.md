# Apiary OS: Veröffentlichungs-Checkliste

## Was schon vorbereitet ist

- Bundle-ID: `com.apiaryos.app`
- Anzeigename: `Apiary OS`
- Version: `1.0`
- Build-Nummer: `1`
- iOS-Projekt in Xcode vorhanden
- Lokale Entwicklung über Xcode + Vite + API-Server vorbereitet
- Release-Befehl stoppt absichtlich, wenn keine Produktions-API gesetzt ist

## Lokale Entwicklung

1. `pnpm run local:api`
2. `pnpm run local:web`
3. `pnpm run ios:dev:sync`
4. Xcode öffnen und `Run` drücken

## Für TestFlight oder App Store

1. Eine echte Online-API bereitstellen
2. `VITE_API_BASE_URL=https://deine-api-domain.de/api pnpm run ios:release:prepare`
3. In Xcode das Projekt öffnen
4. Signing prüfen
5. `Product > Archive`
6. Archiv in App Store Connect / TestFlight hochladen

## Was noch fehlt

- Produktions-API-URL
- Privacy-Policy-URL
- App-Privacy-Angaben in App Store Connect
- App-Store-Screenshots
- App-Store-Beschreibung, Keywords und Support-URL

## Wichtige Hinweise

- Die veröffentlichte App darf nicht auf `127.0.0.1` oder einen lokalen Server zeigen.
- Wenn sich die Datennutzung ändert, müssen die Privacy-Angaben in App Store Connect angepasst werden.
- Vor einem echten Release immer den Release-Befehl mit Produktions-API verwenden.
