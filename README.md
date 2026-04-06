# Motosaic Partnerships

A branded public sign-up site for car dealership partners + a private, searchable admin database.

- **Public site (`/`)** — partners enter contact info, location, brands carried, shipping, ID verification, deal opt-in.
- **Admin (`/admin`)** — Google sign-in gated. Search, filter, sort, export CSV, find dealers near a ZIP.

Built with Next.js 15 + Supabase + Tailwind 4. Hosted free on Vercel + Supabase.

---

## One-time setup (≈ 15 min, no coding required)

You only need to do this once. Follow each step exactly. If anything looks off, send me the screen and I'll fix it.

### 1. Create a Supabase project
1. Go to https://supabase.com → **Sign in with GitHub** → **New project**.
2. Name: `motosaic-partnerships`. Pick any region close to you. Set a database password (save it somewhere).
3. Wait ~1 minute for it to provision.
4. In the left sidebar click **SQL Editor → New query**, paste the entire contents of `supabase/migrations/0001_init.sql` (in this repo), and click **Run**.
5. Still in SQL editor, run:
   ```sql
   insert into public.admins (email) values ('YOUR_GOOGLE_EMAIL@gmail.com');
   ```
   Replace with the Google email you'll sign in with.
6. Click **Project Settings (gear) → API**. Copy these two values, you'll need them in step 3:
   - **Project URL**
   - **anon public** key

### 2. Enable Google sign-in
1. In Supabase → **Authentication → Providers → Google → Enable**.
2. Supabase shows a **Callback URL** — copy it.
3. Open https://console.cloud.google.com → create a new project (any name).
4. **APIs & Services → OAuth consent screen** → External → fill in app name "Motosaic", your email, save.
5. **APIs & Services → Credentials → Create Credentials → OAuth client ID** → Web application.
   - Authorized redirect URI: paste the Supabase callback URL from step 2.
6. Copy the **Client ID** and **Client Secret** Google gives you, paste them back into Supabase → Google provider → Save.

### 3. Deploy to Vercel
1. Go to https://vercel.com → **Sign in with GitHub** → **Add New → Project**.
2. Pick the `Motosaic-Partnerships` repo → **Import**.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = the Project URL from step 1.6
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the anon key from step 1.6
4. Click **Deploy**. Wait ~2 minutes. Vercel gives you a live URL like `motosaic-partnerships.vercel.app`.
5. Copy that URL, go back to **Supabase → Authentication → URL Configuration**, set:
   - **Site URL**: `https://motosaic-partnerships.vercel.app`
   - **Redirect URLs**: add `https://motosaic-partnerships.vercel.app/auth/callback`

### 4. Test it
1. Open your live URL → fill out the form → submit. You should land on the thank-you page.
2. Go to `https://your-url/admin` → sign in with Google. You should see the partner you just submitted.
3. Try the search box, the brand filter, the "find near ZIP" input, and Export CSV.

Done. Anyone with the URL can submit. Only emails in the `admins` table can view the database.

---

## Adding more admins later
In Supabase → SQL editor:
```sql
insert into public.admins (email) values ('teammate@example.com');
```

## Adding/removing brands on the form
Edit `lib/brands.ts`, commit + push. Vercel auto-redeploys.

## Local development (optional, only if you want to tinker)
```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL + anon key
npm run dev
```
Open http://localhost:3000.

---

## Tech
- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4, self-hosted Industry typeface
- **DB / Auth:** Supabase (Postgres + Row Level Security + Google OAuth)
- **Forms:** React Hook Form + Zod validation
- **Hosting:** Vercel (auto-deploys on every push to `main`)
