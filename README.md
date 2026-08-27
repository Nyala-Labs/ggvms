# Generasi Gemilang — Volunteer Management System (VMS)

Full-stack volunteer management system for the Malaysian nonprofit **Generasi Gemilang**.
Manage volunteers, events, attendance/hours, reports, documents, stories, issues, plus a
self-service **Volunteer Portal** with EN/BM language toggle and dark mode.

## Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Frontend  | React 18 · Vite · Tailwind CSS v4 (CSS-first, no `tailwind.config.js`) · Recharts · react-router v7 · axios |
| Backend   | Node.js · Express 5 (ESM) · Prisma 6 · bcryptjs · JWT · Multer |
| Database  | Supabase PostgreSQL |
| Storage   | Supabase Storage (avatar uploads) with local fallback |
| Email     | **Stubbed** — Resend intentionally skipped, emails are logged to the console |

## Repository Layout

```
├── client/                 # React + Vite frontend
│   └── src/
│       ├── api/            # axios instances + 401 interceptors
│       ├── components/     # layout, sidebar, breadcrumbs, cards, modals, forms…
│       ├── context/        # theme, language, toast, admin auth, portal auth
│       ├── i18n/           # full EN / BM translation dictionaries
│       └── pages/          # admin, portal, public pages (lazy loaded)
└── server/                 # Express 5 API
    ├── prisma/
    │   ├── schema.prisma   # full data model
    │   └── seed.js         # admin user + demo data
    └── src/
        ├── routes/         # all API route modules
        ├── middleware/     # authMiddleware, requireAdmin, requireSuperAdmin, volunteerAuth
        └── lib/            # prisma, jwt, email stub, storage
```

## Prerequisites

- Node.js **≥ 20** (tested on 24)
- npm
- A Supabase project (free tier is fine)

---

## 1. Set up the database (Supabase)

### What you need to fill in (string keys)

**`server/.env`** — copy from `server/.env.example`:

| Variable | What it is | Where to get it |
|---|---|---|
| `DATABASE_URL` | **Transaction pooler** connection string | Supabase Dashboard → *Project Settings → Database → Connection strings* → choose **Transaction pooler** (port `6543`) |
| `DIRECT_URL` | **Direct connection** string | Same page → choose **Direct connection** (port `5432`) — used by Prisma migrations/seed |
| `JWT_SECRET` | Random secret ≥ 32 chars | Generate with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `PORT` | API port | `5000` |
| `CLIENT_URL` | Frontend origin (used in password-reset links) | `http://localhost:5173` |
| `SUPABASE_URL` | Project URL | Supabase Dashboard → *Project Settings → API* → *Project URL* (e.g. `https://xxxx.supabase.co`) — **optional**, only needed for avatar uploads to Storage |
| `SUPABASE_SERVICE_KEY` | `service_role` key | Same API page → *service_role secret* — **optional** (see Storage note below) |

> ⚠️ The `.env` I created in this repo contains **placeholder values** — replace
> `postgres.yourprojectref` and `YOUR_DB_PASSWORD` with your real ones.

**`client/.env.local`** — copy from `client/.env.local.example`:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` |

### Install, push schema, seed

```bash
cd server
npm install
npx prisma generate          # already done in this repo, harmless to re-run
npx prisma db push           # creates all tables in Supabase
npm run seed                 # creates admin + demo data
```

If you ever re-seed, run `npx prisma db push` first (or after unpausing a paused Supabase project).

### Demo login

```
Email:    admin@gg.com
Password: changeme123
```

---

## 2. Run it locally

**Terminal 1 — API server**

```bash
cd server
npm run dev          # http://localhost:5000  (health: /api/health)
```

**Terminal 2 — Client**

```bash
cd client
npm install          # if not done
npm run dev          # http://localhost:5173
```

Open **http://localhost:5173**.

---

## 3. Features at a glance

**Staff side** (`/login`): dashboard with charts · volunteers (search/filter, profile, hours chart,
event history, avatar upload) · events (list + calendar view, roster approval, log hours) ·
attendance (global table + CSV export) · reports (trends, top volunteers, retention, hours report) ·
documents & stories · issues inbox · public volunteer registration at `/register`.

**Volunteer portal** (`/portal/login`): browse & apply for events, withdraw, view schedule and
hours. Admins enable the portal from a volunteer's profile (enable portal / set or reset password).

**Global UI**: EN ⇄ BM toggle · dark mode · toasts · breadcrumbs · custom loading screen · custom 404.

---

## 4. Email (Resend) — intentionally skipped

Per your instructions, **Resend is not integrated**. Every email the system would send
(approval, welcome, password resets) is **logged to the server console** instead, so all flows
work end-to-end. Password-reset links are printed in the console — click the URL from the log.

To go live later: install `resend`, create the client with `RESEND_API_KEY`, and swap the
`console.log` inside `sendEmail` in `server/src/lib/email.js`. Nothing else needs to change.

## 5. Avatar uploads (Supabase Storage)

- If `SUPABASE_URL` + `SUPABASE_SERVICE_KEY` are set, avatars upload to a bucket named **`gg-vms`**
  (create it in Supabase Storage) and are served from its public URL.
- If they're empty, avatars save to `server/uploads/` and are served at `/uploads/...` — works
  with zero extra setup for local development.
- ⚠️ If you use the local fallback *and* the Vite dev server, avatars will load from
  `http://localhost:5000/uploads/...` (the API origin). If you deploy the client separately from
  the API (e.g. Vercel + Railway), switch to Supabase Storage so URLs are absolute.

---

## 6. Deployment

### Client → Vercel

```bash
cd client
npm run build
```

Set `VITE_API_URL` to your Railway API URL (`https://your-app.up.railway.app/api`) in Vercel's
project environment variables, then deploy the `client/` directory.

### Server → Railway

1. Create a Railway project from the `server/` directory.
2. Set all variables from `server/.env` in Railway's variables panel.
3. Run `npx prisma db push` + `npm run seed` once against the production database
   (or a start script that runs them).

---

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| `prisma` CLI can't load env | Don't create `prisma.config.ts` — it overrides `.env` loading. The plain `.env` next to `schema.prisma` is correct. |
| `P1012` / datasource errors | Make sure `DATABASE_URL` is set in `server/.env` before running any `prisma` command. |
| Supabase project paused | Free projects pause after inactivity. Unpause it, then re-run `npx prisma db push` + `npm run seed`. |
| Login redirect loop | Tokens are stored as `vms_token` (staff) / `portal_token` (portal) in localStorage. Clear them if you see a loop. |
| 409 on create | A unique field (email, IC number) already exists — that's the new friendly error mapping. |

## 8. Key architecture notes

- **Assignments are the hour-tracking engine** — one row per volunteer + event + role
  (`@@unique([volunteerId, eventId, roleId])`), upserted by the attendance API.
- **EventRegistration (intent)** is separate from **Assignment (actuals)**.
- **Volunteers are soft-deleted** via `archivedAt` — never hard-deleted.
- Admin JWT: `{ id, role }`; volunteer JWT: `{ type: 'volunteer', id, email }`.
- Express routes are ordered so `PATCH /api/events/registrations/:id` is registered **before**
  `PATCH /api/events/:id`.
- All Prisma `DateTime` fields are wrapped in `new Date()` on the server (no bare date strings).
