# 🚀 Supabase Setup Guide — Fresh Start

Follow these steps **in order**. Each step has a clear action, what to expect, and how to verify it worked.

---

## Step 1 — Create a Supabase Account

1. Go to **https://supabase.com/sign-up**
2. Sign up with GitHub (recommended) or email
3. Verify your email if prompted
4. You should land on the **Dashboard** showing "No projects yet"

> ✅ **Verify:** You see the Supabase dashboard with an empty project list.

---

## Step 2 — Create a New Project

1. Click **"New Project"** (big green button)
2. Choose your **organization** (create one if needed — name it anything, e.g. "Generasi Gemilang")
3. Fill in:
   | Field | Value |
   |-------|-------|
   | **Project name** | `gg-vms` |
   | **Database password** | Pick something strong (you'll need this later) |
   | **Region** | `Southeast Asia (ap-southeast-1)` |
4. Click **"Create new project"**
5. Wait 1-2 minutes for it to spin up

> ✅ **Verify:** The project dashboard loads. You see "Project is healthy" or the green status indicator.

---

## Step 3 — Get Your Database Connection Strings

1. In your project dashboard, click **Settings** (gear icon, bottom-left) → **Database**
2. Scroll down to **Connection string**
3. You'll see two tabs: **Transaction pooler** and **Direct connection**

### Transaction pooler (copy this one → DATABASE_URL)
- Click the **Transaction pooler** tab
- Select **URI** format
- Copy the full connection string. It looks like:
  ```
  postgresql://postgres.YOUR_REF:YOUR_PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
  ```
- **Important:** Replace `YOUR_PASSWORD` with the database password you set in Step 2

```

### Direct connection (copy this one → DIRECT_URL)
- Click the **Direct connection** tab
- Select **URI** format
- Copy the full connection string. It looks like:
  ```
  postgresql://postgres.YOUR_REF:YOUR_PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
  ```
- **Important:** Replace `YOUR_PASSWORD` with the same database password

```

> ⚠️ **Key difference:** Transaction pooler = port **6543** (for the app). Direct connection = port **5432** (for Prisma migrations). Don't mix them up!

---

## Step 4 — Get Your API Keys

1. Still in the Supabase Dashboard, go to **Settings** → **API** (left sidebar under "Configuration")
2. You'll find two things:
   - **Project URL** — looks like `https://xxxxxxxx.supabase.co`
   
   - **service_role key** — starts with `eyJ...` (click to reveal)


3. **Copy both** — you'll need them in Step 6.

> ⚠️ The `service_role` key bypasses all security rules. Never share it or commit it to git.

---

## Step 5 — Update Your .env File

1. Open `server/.env` in your code editor
2. Fill in the **DATABASE_URL** and **DIRECT_URL** with the strings from Step 3:

```env
# Paste the Transaction pooler URL here (port 6543)
DATABASE_URL="postgresql://postgres.YOUR_REF:YOUR_PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

# Paste the Direct connection URL here (port 5432)
DIRECT_URL="postgresql://postgres.YOUR_REF:YOUR_PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
```

3. Fill in the **SUPABASE_URL** and **SUPABASE_SERVICE_KEY** with the values from Step 4:

```env
# Paste your Project URL here
SUPABASE_URL=https://xxxxxxxx.supabase.co

# Paste your service_role key here
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIs...
```

> ✅ **Verify:** Your `.env` file has non-empty values for `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, and `SUPABASE_SERVICE_KEY`.

---

## Step 6 — Push Your Database Schema

Open a terminal and run:

```bash
cd server
```

Then push the schema to your new Supabase database:

```bash
npx prisma db push
```

You should see:
```
Environment variables loaded from .env
Prisma schema loaded from prisma/schema.prisma
Datasource "db": PostgreSQL database

✔ Your database is now in sync with your Prisma schema.
```

Then generate the Prisma client:

```bash
npx prisma generate
```

You should see:
```
✔ Generated Prisma Client
```

> ⚠️ **If you see an error:**
> - "Authentication failed" → Double-check your password in `.env`
> - "ENOTFOUND" → Your Supabase project might still be spinning up. Wait 1 minute and try again.
> - "Database does not exist" → Make sure you're using the right URL (port 6543 for pooler, 5432 for direct)

> ✅ **Verify:** Both commands complete without errors.

---

## Step 7 — Create the Storage Bucket (for Avatars)

1. In the Supabase Dashboard, go to **Storage** (left sidebar)
2. Click **"New bucket"**
3. Fill in:
   | Field | Value |
   |-------|-------|
   | **Name** | `gg-vms` |
   | **Public bucket** | ✅ **ON** |
   | **File size limit** | `2` MB |
   | **Allowed MIME types** | `image/*` |
4. Click **"Create bucket"**

### Add Storage Policies

After creating the bucket, go to **Storage** → **Policies**:

**Policy 1 — Public read (anyone can see avatars):**
- Click **"New policy"** → **For full customization**
- **Policy name:** `Public read access`
- **Operation:** `SELECT`
- **Target roles:** `public`
- **Policy definition:**
  ```sql
  (bucket_id = 'gg-vms')
  ```
- Click **"Review"** → **"Save policy"**

**Policy 2 — Authenticated upload:**
- Click **"New policy"** → **For full customization**
- **Policy name:** `Admin upload access`
- **Operation:** `INSERT`
- **Target roles:** `authenticated`
- **Policy definition:**
  ```sql
  (bucket_id = 'gg-vms')
  ```
- Click **"Review"** → **"Save policy"**

> ✅ **Verify:** Storage page shows the `gg-vms` bucket with 2 policies.

---

## Step 8 — Create Admin Account

Now that the database is connected, seed the first admin account:

```bash
cd server
node -e "
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
const hash = await bcrypt.hash('admin123', 10);
await prisma.user.upsert({
  where: { email: 'admin@gg.com' },
  update: {},
  create: { email: 'admin@gg.com', passwordHash: hash, name: 'Admin', role: 'SUPER_ADMIN' },
});
console.log('✅ Admin created: admin@gg.com / admin123');
await prisma.\$disconnect();
"
```

> ⚠️ Change the password before going live!

> ✅ **Verify:** Console prints "✅ Admin created: admin@gg.com / admin123"

---

## Step 9 — Start the Server & Test

Open **two terminals:**

**Terminal 1 — API Server:**
```bash
cd server
npm run dev
```
You should see:
```
🚀 API server listening on port 5000
```

**Terminal 2 — Client:**
```bash
cd client
npm run dev
```
You should see:
```
Local: http://localhost:5173/
```

### Quick Test

Open **http://localhost:5173/login** in your browser:
1. Login with `admin@gg.com` / `admin123`
2. ✅ You should see the dashboard

---

## Step 10 — Verify Supabase Connection

Run this quick check in a terminal:

```bash
curl -s http://localhost:5000/api/health
```

Expected response:
```json
{"status":"ok","service":"gg-vms-api","time":"..."}
```

Then check Prisma Studio to see your database tables:

```bash
cd server
npx prisma studio
```

This opens at **http://localhost:5555** — you can browse all your tables and data.

> ✅ **Verify:** Health check returns `ok`, Prisma Studio loads and shows tables.

---

## Step 11 — Verify Storage Upload

1. In the admin panel, go to any volunteer's detail page
2. Upload an avatar image
3. Check the image URL in the response:
   - If `SUPABASE_URL` is set → URL should be `https://xxx.supabase.co/storage/v1/object/public/gg-vms/avatars/...`
   - If not set → URL should be `http://localhost:5000/uploads/avatars/...`

> ✅ **Verify:** Avatar image displays correctly.

---

## Done! 🎉

Your Supabase connection is fully set up. Here's what's connected:

| Feature | Status | Where |
|---------|--------|-------|
| **PostgreSQL Database** | ✅ Connected | Prisma ORM → Supabase PostgreSQL |
| **Supabase Storage** | ✅ Connected | Avatar uploads → `gg-vms` bucket |
| **Email** | ⏳ Stubbed | Logs to console (see `email.js` to enable Resend) |

---

## Troubleshooting

### "FATAL: tenant/user not found"
→ Your Supabase project is paused or deleted. Go to supabase.com/dashboard and restore it.

### "Authentication failed"
→ Wrong password in `DATABASE_URL`. Go to Settings → Database → Reset password, then update `.env`.

### "Can't reach database server"
→ Check the port: **6543** for pooler, **5432** for direct. Also check your internet connection.

### Avatar upload returns `localhost:5000/uploads/...`
→ `SUPABASE_URL` or `SUPABASE_SERVICE_KEY` is empty. Fill them in and restart the server.

### Server crashes on `npm run dev`
→ Run `npx prisma generate` again. If still crashing, run `npx prisma validate` to check schema.
