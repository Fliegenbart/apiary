# SummSumm

SummSumm ist eine mobile-first App für urbane Imkerinnen und Imker. Die App verbindet Völkerverwaltung, Feldnotizen, Pflege, Ernte, Standortprofil und Nachbarschaftskontext in einer ruhigen, hochwertigen Oberfläche für iPhone-nahe Nutzung.

## Stack

- `pnpm` Workspaces Monorepo
- React + Vite + Wouter + TanStack Query + Tailwind + Framer Motion
- Express 5 + PostgreSQL + Drizzle + Zod
- OpenAPI + Orval für generierte API-Hooks

## Produktidee

SummSumm ist kein klassisches Verwaltungs-Dashboard, sondern ein täglicher Begleiter für urbane Imkerei:

- `Heute` für Wetter, Hinweise, offene Checks und letzte Notizen
- `Völker` für Standorte und ihre Geschichten
- `Checks` für Pflege und geplante Schritte
- `Honig` für Ernte, Chargenideen und Herkunft
- `Mehr` für Umfeld, Wissen und Nachbarschaft

## Wichtige Befehle

- `pnpm run typecheck`
- `pnpm build`
- `pnpm --filter @workspace/api-spec run codegen`
- `pnpm --filter @workspace/db run push`
- `pnpm --filter @workspace/scripts run seed`

## Demo-Zugang

- E-Mail: `demo@summsumm.app`
- Passwort: `demo1234`
