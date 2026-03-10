# Deploy Guide

## Production setup

The app can run as a single Node service in production:

- `npm ci`
- `npm run build`
- `npm start`

The Express server serves `/api/*` and, when a built frontend exists in `dist/`, also serves the React app with SPA fallback for routes like `/hives/:id` and `/invite/:token`.

## Environment variables

Copy values from [.env.example](/Users/davidwegener/Desktop/neue-apps/Bienen/.env.example) and adjust for production:

- `PORT`: HTTP port for the Node server
- `APP_ORIGIN`: public app URL used when generating invite links
- `SQLITE_PATH`: path to the SQLite database file

## Render blueprint

The included [render.yaml](/Users/davidwegener/Desktop/neue-apps/Bienen/render.yaml) prepares a single Render web service with:

- Node native runtime
- a persistent disk for the SQLite file
- `npm run build` during deploy
- `/api/health` as health check

Render Blueprints require a Git repository. This workspace currently has no Git remote, so the file is ready, but the actual Blueprint sync still needs a pushed repo.

## PostgreSQL migration prep

The app is still SQLite-based at runtime. The production prep in this step focuses on:

- stable environment-variable based config
- a deployable single-service topology
- clean SPA serving for invite and hive detail routes

To switch to Render Postgres next, the remaining engineering step is a database adapter or ORM migration so the current SQLite queries can run against `DATABASE_URL`.
