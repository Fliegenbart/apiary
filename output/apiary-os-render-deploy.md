# Apiary OS: Render Deployment

## Was diese Dateien tun

- `render.yaml` legt auf Render einen Web-Service und eine Postgres-Datenbank an.
- Der Web-Service baut und startet nur das Backend.
- Uploads landen auf einem persistenten Speicher, damit Fotos und Audios nach einem Neustart nicht verloren gehen.

## Warum ein persistenter Speicher nötig ist

Das Backend speichert Fotos und Audios lokal unter `uploads/`.
Ohne persistenten Speicher würden diese Dateien nach einem Redeploy verschwinden.

## Was noch manuell nötig ist

1. Das Git-Repository muss bei GitHub, GitLab oder Bitbucket liegen.
2. In Render muss das Repository verbunden werden.
3. Für die iPhone-App brauchst du später die öffentliche API-URL, zum Beispiel:
   `https://apiary-os-api.onrender.com/api`
4. Danach baust du den Release so:
   `VITE_API_BASE_URL=https://DEINE-API-URL/api pnpm run ios:release:prepare`

## Wichtiger Hinweis

Die App ist noch nicht vollständig produktionsreif, solange Uploads lokal im Web-Service gespeichert werden.
Für einen kleinen Start geht das mit persistentem Speicher.
Für eine größere App wäre später Objektspeicher wie S3 die sauberere Lösung.
