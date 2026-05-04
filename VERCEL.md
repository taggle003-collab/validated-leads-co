# Deploying UserOath to Vercel

This project is a standard **Vite + React + TypeScript** app. The backend
(Supabase / Lovable Cloud — database, edge functions, auth, payments) is
hosted separately and keeps working from any frontend host. So you can move
just the frontend to Vercel without migrating anything backend-side.

---

## 1. Push the project to GitHub

In Lovable, click **GitHub → Connect to GitHub** (top right) and push the
project to a new repository.

## 2. Import the repo on Vercel

1. Go to [vercel.com/new](https://vercel.com/new).
2. Select the GitHub repo you just created.
3. Vercel will auto-detect Vite. Confirm the settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Install command:** `npm install`

## 3. Add environment variables

In the Vercel import screen (or later in **Project → Settings → Environment
Variables**), add these three from your local `.env`:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | (copy from `.env`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | (copy from `.env`) |
| `VITE_SUPABASE_PROJECT_ID` | (copy from `.env`) |

Apply them to **Production**, **Preview**, and **Development**.

## 4. Deploy

Click **Deploy**. First build takes ~1–2 minutes. Vercel gives you a
`*.vercel.app` URL.

## 5. Connect your custom domain (optional)

1. In Vercel → **Project → Settings → Domains**, add `useroath.com` and
   `www.useroath.com`.
2. Vercel will show DNS records to add at your registrar.
3. **Important:** before pointing DNS to Vercel, remove the existing
   Lovable DNS records for the same hostnames so they don't conflict.

---

## SPA routing (already handled)

The included `vercel.json` rewrites all paths to `/index.html` so React
Router deep links (`/dashboard`, `/blog/my-post`, etc.) don't 404 on
refresh.

## What does NOT need to move

These keep running on Lovable Cloud (Supabase) regardless of where the
frontend is hosted:

- Database (waitlist signups, payments, blog posts, withdrawals, …)
- Edge functions (Dodo Payments, broadcasts, withdrawals, custom domain
  verification, scheduled blog publishing)
- Authentication
- Secrets (Dodo, Resend, etc.)

## Continuing to edit in Lovable

You can keep editing in Lovable. Every change auto-pushes to GitHub, and
Vercel auto-deploys on push. You get Lovable's editor + Vercel's hosting.

## Creator custom domains

Your in-app feature where creators connect their own domain to a waitlist
page (`useroath.com/waitlist/<id>` rendered on `their-domain.com`) keeps
working — it's resolved client-side via the `custom_domains` table and the
`HostnameRouter` component, independent of the host.