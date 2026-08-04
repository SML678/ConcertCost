# Concert Cost Tracker

Track the true cost of concerts and see fun per dollar.

## Setup

1. Copy `.env.local.example` to `.env.local` if needed.
2. In Supabase, open your project → Connect or Settings → API Keys:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - Publishable key (or legacy anon public key) → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Never put the service role / secret key in the frontend.
3. Install: `npm install`
4. Run: `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000)

After editing `.env.local`, stop the server (Ctrl+C) and run `npm run dev` again.
