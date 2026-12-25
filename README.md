# Chouchou

A fan web app for girl groups and boy groups from anywhere: find groups, meet the members, collect them as stickers, vote for your favorite and see birthdays.

Fan-made. Not affiliated with any of the artists or their agencies.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000.

To try the photo upload page at `/admin`, copy `.dev.vars.example` to `.dev.vars`, set `ADMIN_KEY` in it, and run `npm run db:local` once.

Built with Next.js for Cloudflare Workers. Design notes and next steps are in [CLAUDE.md](CLAUDE.md).
