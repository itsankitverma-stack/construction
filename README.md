# ConstructionOS — Setup & Deploy

This is a real Next.js + Supabase app. You need to run these steps once before it works.

## 1. Create a Supabase project
1. Go to supabase.com, create a free project.
2. Go to **SQL Editor > New query**, paste the entire contents of `supabase/schema.sql`, click **Run**.
   This creates all tables, security rules, and seed data (materials + 3 sample businesses).
3. Go to **Project Settings > API** — copy the **Project URL** and the **anon public key**.

## 2. Create your admin login
1. In Supabase, go to **Authentication > Users > Add user**. Create yourself an account (your email + a password).
2. Copy that user's UUID from the users list.
3. Go back to **SQL Editor**, run:
   ```sql
   insert into profiles (id, role) values ('PASTE-YOUR-UUID-HERE', 'admin');
   ```
4. That's it — only this account can ever reach `/admin`. Nobody else, even if they guess the URL, gets past the login (checked both by the server middleware and by the database itself).

## 3. Run it locally
```bash
npm install
cp .env.local.example .env.local
# paste your Supabase URL + anon key into .env.local
npm run dev
```
Open http://localhost:3000 — Home, AI Consultant, Directory, Inventory are all public.
Go to http://localhost:3000/admin/login and sign in with the account you made in step 2.

## 4. Deploy to Vercel (free)
1. Push this folder to a GitHub repo.
2. Go to vercel.com, "Add New Project", import that repo.
3. In the Vercel project's **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (same values as your `.env.local`)
4. Deploy. Vercel gives you a live URL immediately; you can attach your own domain later under Project > Settings > Domains.

## What's real vs. what's next
**Real and working:** live database (materials/businesses/leads), server-enforced admin protection, AI Consultant estimate logic, quote request + inventory enquiry forms writing straight to your database.

**Not built yet (from the original architecture doc), add when you're ready:**
- Business owner self-signup + their own dashboard to edit their own listing
- Individual business profile pages with full gallery (`/business/[slug]` — currently the directory only shows a quick-view modal)
- Price history charts
- Blog/CMS, house plans library
- Express delivery module

Say which of these you want next and I'll build it into this same codebase.
