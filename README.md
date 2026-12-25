# Chouchou

**[mychouchou.pages.dev](https://mychouchou.pages.dev)** · Version 1.1 · [What's new](CHANGELOG.md)

A fan-made web app for girl groups and boy groups from anywhere. *Chouchou* (say it "shoo-shoo") is French for "the favorite one".

![Chouchou: meet every member and collect your favorites](public/previews/en/home.jpg)

## About

- **Meet** every member of 12 groups, with facts and where they come from
- **Collect** your favorites as stickers and finish each group's sheet
- **Vote** for your favorite: every count starts at zero, one vote per person in each group
- **Remember** birthdays and add them to your own calendar
- **Make** a fan card and become friends with other fans

You can look around and collect without an account. There are no ads.

## Languages

| | Language | Address |
|---|---|---|
| <img src="public/flags/en.svg" width="24" alt=""> | English | [/](https://mychouchou.pages.dev) |
| <img src="public/flags/ko.svg" width="24" alt=""> | 한국어 | [/ko](https://mychouchou.pages.dev/ko) |
| <img src="public/flags/ja.svg" width="24" alt=""> | 日本語 | [/ja](https://mychouchou.pages.dev/ja) |
| <img src="public/flags/fil.svg" width="24" alt=""> | Filipino | [/fil](https://mychouchou.pages.dev/fil) |
| <img src="public/flags/id.svg" width="24" alt=""> | Bahasa Indonesia | [/id](https://mychouchou.pages.dev/id) |
| <img src="public/flags/es.svg" width="24" alt=""> | Español | [/es](https://mychouchou.pages.dev/es) |
| <img src="public/flags/fr.svg" width="24" alt=""> | Français | [/fr](https://mychouchou.pages.dev/fr) |

Found a word that sounds wrong? [Join the team](https://mychouchou.pages.dev/apply) as a contributor.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000.

To try the photo upload page at `/admin`, copy `.dev.vars.example` to `.dev.vars`, set `ADMIN_KEY` in it, and run `npm run db:local` once.

Built with Next.js for Cloudflare Workers. Design notes and next steps are in [CLAUDE.md](CLAUDE.md).

## Credits

Chouchou is part of Anthracite Systems. It is not affiliated with any of the artists or their agencies. Facts come from [kprofiles.com](https://kprofiles.com), written in our own words. Most flags are from [flag-icons](https://github.com/lipis/flag-icons) (MIT License).
