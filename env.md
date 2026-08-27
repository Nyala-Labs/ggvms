# 🔐 Environment Variables

Copy the examples below into the appropriate `.env` files. **Never commit real secrets.**

---

## Client (`client/`)

### Development — `client/.env.local`

```bash
# API base URL (Vite dev server proxy target)
VITE_API_URL=http://localhost:5000/api
```

### Production — set in your hosting dashboard (e.g. Vercel)

```bash
# Your deployed server URL
VITE_API_URL=https://your-server-url.com/api
```

---

## Server (`server/`)

Copy `server/.env.example` → `server/.env` and fill in real values:

```bash
# ============================================================
# Database (Supabase PostgreSQL)
# ============================================================
# Get these from: Supabase Dashboard → Project Settings → Database → Connection strings
#
# DATABASE_URL  → "Transaction pooler" (port 6543) — used by the app at runtime
# DIRECT_URL    → "Session pooler" (port 5432) — used by Prisma CLI (db push / seed)
#
# NOTE: The "Direct connection" URL uses IPv6-only. If it fails,
#       use the session pooler (port 5432) instead.
DATABASE_URL="postgresql://postgres.yourprojectref:YOUR_DB_PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.yourprojectref:YOUR_DB_PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"

# ============================================================
# Auth
# ============================================================
# Generate a secret: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
JWT_SECRET=change-me-to-a-long-random-secret-at-least-32-chars

# ============================================================
# Server
# ============================================================
PORT=5000

# ============================================================
# Email (Resend)
# ============================================================
# 1. Sign up at https://resend.com and get your API key
# 2. Verify your sending domain at https://resend.com/domains
#    → Add the DNS records (SPF, DKIM) shown in the dashboard
# 3. On free tier, you can only send to your own verified email
#    → Set RESEND_FROM to your verified address for testing
RESEND_API_KEY=
RESEND_FROM="Generasi Gemilang <noreply@gengemilang.org>"

# ============================================================
# Frontend URL (used in password reset links)
# ============================================================
CLIENT_URL=http://localhost:5173

# ============================================================
# CORS (comma-separated allowed origins)
# ============================================================
# If empty, defaults to CLIENT_URL
# For production: set to your live domain, e.g. https://app.generasigemilang.org
# CORS_ORIGIN=

# ============================================================
# Supabase Storage (optional — avatar uploads)
# ============================================================
# If left empty, avatars are saved to server/uploads and served locally
# Fill these in to upload avatars to Supabase Storage instead
SUPABASE_URL=
SUPABASE_SERVICE_KEY=
```

---

## Quick Setup Checklist

1. **Supabase** — Create a project at [supabase.com](https://supabase.com), grab the database connection strings
2. **Resend** — Sign up at [resend.com](https://resend.com), verify your domain, get an API key
3. **JWT_SECRET** — Run `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` and paste the output
4. **Database push** — Run `npx prisma db push` in the `server/` folder to create tables
5. **Seed data** — Run `npm run seed` in the `server/` folder to populate initial data
6. **Start dev** — Run `npm run dev` in both `server/` and `client/` folders
