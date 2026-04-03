# SummSumm

## Overview

SummSumm is a full-stack mobile-first app for urban beekeepers. It helps manage colonies, field checks, harvests, team members, neighborhood context, and seasonal knowledge in a calmer, more premium iPhone-first experience.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Wouter (routing) + TanStack React Query + Tailwind CSS + Framer Motion
- **Backend**: Express 5 (API server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: Session-based with cookie authentication (custom crypto scrypt hashing)
- **File uploads**: Multer (photos + audio stored locally in `/uploads`)
- **Build**: esbuild (CJS bundle for API server), Vite (frontend)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/          # Express API server
│   │   ├── src/routes/      # Route handlers: auth, hives, notes, treatments, queen, photos, voice-notes, harvests, members, conditions, learn, business
│   │   └── src/lib/         # Auth helpers, upload config
│   └── apiary-os/           # React + Vite frontend (iPhone-first)
│       ├── src/pages/       # Login, Register, Heute, Völker, HiveDetail, Checks, Umfeld, Wissen, Mehr, Nachbarschaft, Honig
│       ├── src/components/  # Shared UI components (ui.tsx, layout.tsx)
│       └── src/lib/         # Utilities (cn, formatDate)
├── lib/
│   ├── api-spec/            # OpenAPI spec + Orval codegen config
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   └── db/                  # Drizzle ORM schema + DB connection
│       └── src/schema/      # users, sessions, hives, notes, treatments, queen-history, photos, voice-notes, harvests, hive-members, invite-links
├── scripts/
│   └── src/seed.ts          # Demo data seeder
├── uploads/                 # User-uploaded photos and audio files
└── package.json
```

## Key Features

1. **Authentication** - Register, login, logout, account deletion (session/cookie based)
2. **Heute** - Daily companion view with weather, recent notes, priorities, and seasonal hints
3. **Hive Detail** - Story-driven hive profile with location context, notes, treatments, queen history, photos, and voice notes
4. **Checks** - Cross-hive care tracking with calmer planning language
5. **Camera Analysis** - Upload brood frame photos, get mock AI analysis
6. **Voice Memos** - Record/upload audio memos per hive
7. **Weather/Conditions** - Demo weather data for beekeeping
8. **Saison & Wissen** - Tips, seasonal hints, nectar calendar
9. **Nachbarschaft/Team** - Hive member management, invite links, and neighborhood notes
10. **Honig** - Harvest and provenance-oriented overview with demo data

## Database Schema

Tables: users, sessions, hives, hive_members, notes, treatments, queen_history, photos, voice_notes, harvests, invite_links

## Demo Account

- Email: `demo@summsumm.app`
- Password: `demo1234`

## Key Commands

- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks/schemas
- `pnpm --filter @workspace/db run push` — push DB schema changes
- `pnpm --filter @workspace/scripts run seed` — seed demo data
- `pnpm run typecheck` — full typecheck

## UI Language

All UI text is in German.

## API

All endpoints under `/api` prefix. Auth uses httpOnly cookies. File uploads use multipart/form-data. Protected endpoints require valid session cookie.
