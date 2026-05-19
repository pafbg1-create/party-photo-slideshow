# Party Photo Slideshow

A production-ready Next.js app for event photo uploads, realtime slideshows, and lightweight host moderation.

## Features

- Hosts create a party with a unique event code.
- Each party gets `/upload/[code]`, `/slideshow/[code]`, and `/admin/[code]`.
- Guests upload images without logging in.
- Images are stored in Supabase Storage bucket `party-photos`.
- Photo records are stored in the Supabase `photos` table.
- The slideshow subscribes to realtime photo changes.
- The admin page lets the host delete photos and their Storage objects.

## Tech Stack

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- Supabase Database, Storage, Realtime, and RLS policies

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project.

3. Open the Supabase SQL editor and run the complete SQL in [`supabase/schema.sql`](supabase/schema.sql).

4. Copy the environment example:

   ```bash
   cp .env.example .env.local
   ```

5. Add your Supabase values to `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000).

## Supabase Notes

The app intentionally uses the anonymous Supabase key because guests upload without accounts. Security is handled with Row Level Security policies in `supabase/schema.sql`.

The admin page is protected only by possession of the event code URL. For private or paid events, add host authentication and replace the broad delete policies with authenticated host-only policies.

The SQL file creates:

- `public.parties`
- `public.photos`
- Storage bucket `party-photos`
- RLS policies for public party creation, upload, approved photo reads, and admin deletion
- Realtime publication for `public.photos`

## Production Deployment

1. Deploy the app to Vercel or any Next.js-compatible host.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the host's environment settings.
3. Run `npm run build` before deploying to confirm the production build is healthy.

## Main Routes

- `/` creates a party and shows shareable links.
- `/upload/[code]` accepts guest image uploads.
- `/slideshow/[code]` displays approved photos and updates in realtime.
- `/admin/[code]` lists photos and lets the host delete them.
