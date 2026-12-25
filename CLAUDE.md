# Chouchou

A K-pop fan web app: find groups, meet the members, collect them as stickers, vote for your bias, see birthdays. Cute sticker-album feel, with a smiling star mascot. The name is French for "the favorite one". The owner is a designer: explain steps in plain words.

## Status
Done: build order steps 1 to 3 (every page, light and dark, phone and desktop, compared with `design/screens`), and the code for step 4 (`/admin` photo upload), tested locally only.
Not done: the D1 database and R2 bucket do not exist in the Cloudflare account, nothing is deployed, and there is no login (step 5).
Good to know:
- Only BLACKPINK is filled in. Group and member content is in `src/lib/data.ts`; adding a `profile` to a group fills in its page.
- "Remind me" only remembers the choice in the browser. Nothing sends a reminder yet.
- The poll shows only your own vote until votes are stored in D1.
- `src/lib/saved.ts` is the one place that reads and writes saved choices, so step 5 starts there.

## Going live (ask the owner first; each step changes their Cloudflare account)
1. `npx wrangler d1 create chouchou`, then add the `database_id` it prints to `wrangler.jsonc`.
2. `npx wrangler r2 bucket create chouchou-photos`
3. `npm run db:remote`
4. `npm run deploy`
5. `npx wrangler secret put ADMIN_KEY` with a long random value. Uploads stay off until it is set.

## Design
- `design/screens/*.png` is what each screen must look like: Dark and Light, desktop (1280) and Phone (390).
- `design/html/*.dc.html` has the exact sizes, copy and interactions. Read them; do not ship them (inline styles, special template syntax). They need their design tool to run, so open the PNGs to look.
- One responsive page replaces the desktop and phone versions. Phone uses a bottom menu, desktop a top menu.
- Colors are CSS variables in `src/app/globals.css`. Use them, never raw hex in components.
- Headings: Dela Gothic One. Body: Figtree. Buttons are pills with a 4px solid bottom edge that press down on click. Pink = main action, one per area; other buttons use `--surface`, or `--quiet` on top of cards.
- `public/logo.svg` for large sizes, `public/logo-small.svg` below about 60px high. Never redraw the logo.
- Photo spaces stay as labelled placeholders until the owner uploads photos they may use.
- Never invent votes, quotes or facts about real idols. Vote counts start at 0.

## Stack decisions
- Next.js 16 App Router, TypeScript. Styling is plain CSS variables (Tailwind was discussed earlier but is not installed).
- Cloudflare Workers through OpenNext (`@opennextjs/cloudflare`), chosen over vinext because vinext is in beta.
- Database: Cloudflare D1. Photos: Cloudflare R2 (switched on, no buckets yet). Supabase was considered and dropped.
- Login later: Better Auth with Google sign-in only. Password hashing exceeds the free plan's 10 ms CPU limit.
- If login needs request interception, use `middleware.ts`: OpenNext support for `proxy.ts` is experimental.
- Check permissions in server code on every write. D1 has no row level security.

## Stay inside the free plan
- Workers: 100,000 requests a day and 10 ms CPU per request, shared by the whole account. Pre-build group and member pages as static.
- D1: 5M rows read and 100k written a day, 500 MB per database. R2: 10 GB stored.

## Photos: convert to WebP before storing (owner's request)
- Convert in the browser, not in the Worker (CPU limit). Use `@jsquash/webp`, because Safari may not export WebP from canvas.
- Correct rotation, then make two sizes: longest side 1200px and 480px, quality about 78. Drop the original file and its metadata.
- The server accepts only real WebP (check the RIFF/WEBP bytes) under a size cap, and only for known photo slots.
- Record each file's bytes in D1 and refuse uploads that would pass 8 GB in total.
- Replacing a photo deletes the old files. Give each upload a new versioned file name so it can be cached for a year.
- Upload lives on an `/admin` page protected by an `ADMIN_KEY` secret until login exists. Show size before and after.
- HEIC files may not open in every browser: show a clear message asking for JPG or PNG.

## Routes
`/`, `/groups`, `/groups/[group]`, `/groups/[group]/[member]`, `/birthdays`, `/stickers`, `/poll`, `/search`, `/admin`

## Build order
1. Menu, buttons, light/dark switch, mascot bubble
2. Home, Groups, Group and Member pages with sample data (8 groups; BLACKPINK members only; content is in `design/html`)
3. Birthdays, Stickers, Poll, Search. Until login exists, save follows, stickers, votes and reminders in the browser (localStorage)
4. D1 and R2 bindings, `/admin` photo upload with WebP
5. Google login, then move saved choices into D1

## Commands
`npm install`, `npm run dev` (http://localhost:3000), `npm run typecheck`, `npm run preview` (runs the Cloudflare build locally).
`npm run deploy`, `npm run db:remote` and creating D1 or R2 change the owner's Cloudflare account: ask first. The account also has a Pages site called `teenfresh`; never touch it.
Bindings: D1 as `DB` (database `chouchou`), R2 as `PHOTOS` (bucket `chouchou-photos`). Run `npm run db:local` once before using photos locally.
Copy `.dev.vars.example` to `.dev.vars` for local settings, and set `ADMIN_KEY` there to try `/admin`. Never commit secrets.
