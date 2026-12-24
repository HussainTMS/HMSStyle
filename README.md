# HMSstyle

Online gallery for HMSstyle original paintings.

- **Gallery** (`/`): every published artwork, with price in CA$ or "Sold".
- **Artwork page** (`/art/<id>`): large photo, details, and a "Request to buy" form.
- **Request to buy**: emails the artist (name, email, phone, message) and keeps a backup copy in the database. No payments.
- **Admin** (`/admin`): the artist logs in to add, edit, hide, mark sold, or delete artworks. Photos are resized automatically before upload.

Built with Next.js, Supabase (database, image storage, login) and Resend (email). Hosted on Vercel.

## One-time setup

1. **Supabase** (supabase.com, free plan): create a project. Open *SQL Editor*, paste `supabase/schema.sql`, press *Run*.
   Under *Authentication*, turn off "Allow new users to sign up", then *Users → Add user* with the artist's email and a password.
2. **Resend** (resend.com, free plan): sign up with the email that should receive requests, create an API key.
   Later, add and verify `hmsstyle.com` under *Domains* so emails come from `requests@hmsstyle.com`.
3. **Vercel** (vercel.com, free plan): import this GitHub repository and add the variables from `.env.example`.
4. **Domains**: in Vercel → *Settings → Domains*, add `hmsstyle.com`, `www.hmsstyle.com` and `hmsstyle.ca` (set `.ca` to redirect to `.com`), then copy the DNS records Vercel shows into your domain registrar.

## Changing the look

All colours and fonts live at the top of `src/app/globals.css` (`--bg`, `--accent`, …) and in `src/app/layout.tsx`.

## Local development

```bash
cp .env.example .env.local   # fill in values
npm install
npm run dev
```

Without Supabase keys the site shows four sample artworks so the design can be previewed.
