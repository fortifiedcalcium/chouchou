# The Chouchou ad

A 25.5 second vertical film (1080 × 1920, 60 pictures a second) of the real site. To make it again, with Playwright, FFmpeg and Python with numpy:

1. `npm run build && npx next start -p 3100`, then `node ad/capture.mjs` takes pictures of the site.
2. `python3 ad/sound.py` makes the music and sounds.
3. `node ad/render.mjs chouchou-ad.mp4` draws the film. All timing is in `ad/stage.html`.

- The music and sounds are made by `sound.py`. Nobody else's recording is used.
- IZNA is the star of the film. Their photos are the ones the owner uploaded: put the 1200 px files in `ad/photos/<space>.webp`, for example `member-izna-mai.webp`, before step 1. They are not saved in the repo. A space without a photo shows the member's animal.
- Home is as it was on 2026-12-25. The birthday part is set on 2027-01-18, four days before Saebi's birthday.

## The holiday demo

A 38.5 second film (2026-12-27) in which two drawn hands use the live site on a phone: the Christmas look, peeling stickers, dark mode, then December 31 and the New Year look in several languages.

1. `node ad/demo-record.mjs` uses the live site by itself and saves every picture. The page's clock waits for each one, so nothing stutters. It writes down where the finger is, and the drawn hand follows that.
2. `python3 ad/demo-clean.py` replaces pictures that the browser left partly empty.
3. `python3 ad/demo-sound.py` makes the music ("Jingle Bells" and "Auld Lang Syne", both old enough to be free for anyone) and the sounds, from the same recording.
4. `FILM=demo node ad/render.mjs ad/chouchou-holidays.mp4` draws the film. The timing is in `ad/demo-stage.html`.

It works for these holidays only, because the site shows the looks by date. Both films share `ad/instruments.py`.

To post a film on Facebook and Instagram (2026-12-27): add its caption to `ad/post-video.mjs`, push the film in a commit of its own on a working branch (never `main`), start `video.yml` with the name and the file's `git hash-object`, then take that commit off the branch again.

## The poster

`node ad/poster.mjs` makes `ad/chouchou-poster.png` (2160 × 2700, for Instagram and X) from the live site: real screens, with the photos and the next birthday as they are that day. The picture is not saved in the repo.

`node ad/fan-poster.mjs` makes `ad/chouchou-fan-poster.png`, the same size, about fan cards. The site draws the cards itself, for three made-up fans, and they use no photos. Everything both posters share (logo, headline, icons, bottom strip) is in `ad/poster-parts.mjs`, so change the look there and make both again.

`node ad/contributor-poster.mjs` makes `ad/chouchou-contributor-poster.png`, which asks for contributors and gives the four steps to join. It is in bold color tiles and shows a real page being edited, with a stand-in account, so nothing is sent. Do not post it when `APPLICATIONS_OPEN` is off. `.github/workflows/contributors-january.yml` posts it on January 2, 2027 at 7 in the evening in the Philippines, in the same way as the New Year poster below.

`node ad/birthday-poster.mjs twice/sana` makes `ad/birthday-twice-sana.png`, a birthday greeting for one member, in bold color tiles, with their group's color and their animal. It uses no photos of members. The name, day and group come from the live site. Add `--photo` to put the member's photo from the site on it (saved with `-photo` in its name). Post that one only if the photo may be used that way. None of these pictures are saved in the repo.

`node ad/new-group-poster.mjs enhypen` makes `ad/new-group-enhypen.png`, which says a group is new on Chouchou, in bold color tiles, for groups of 2 to 10. It works for any group on the live site, so publish the group first. `--photo` works the same way as for birthdays. `node ad/post-poster.mjs enhypen --try` shows its captions (`contributors` for the poster below); the job Poster post on GitHub posts it to Facebook and Instagram, only when the owner asks.

`node ad/new-year-poster.mjs` makes `ad/new-year-2027.png`, the New Year greeting, in bold color tiles (the owner's choice out of six styles, 2026-12-27). Add `--story` for a tall one. `.github/workflows/new-year.yml` posts it at midnight in the Philippines, January 1, 2027 (`node ad/post-poster.mjs new-year`). GitHub often starts jobs hours late or not at all, so it tries many times that day, the first one to start waits for midnight, and the rest see that it is up. The workflow can be removed after that.

`node ad/follow-poster.mjs` makes `ad/follow-us.png`, the poster that says Chouchou is on Facebook and Instagram.

`node ad/facebook-cover.mjs` makes `ad/facebook-cover.png`, the cover photo of the Facebook Page.

## Automatic birthday posts

Greetings go up at 11 at night in the Philippines, the night before the birthday, which is midnight in Korea (owner's standard, `src/lib/greeting-time.ts`). GitHub starts `ad/post-birthdays.mjs` (`.github/workflows/birthdays.yml`) many times from five hours before, because it skips a lot of them (2026-12-27), and the first run waits for 11. For everyone whose birthday it is, it makes the poster with their photo from the live site and posts it to the Chouchou Page on Facebook and to Instagram. Later runs only do what failed, and never posts the same greeting twice. The captions are in `ad/birthday-words.mjs`; `node ad/post-birthdays.mjs --try 2026-12-29` shows them, with the pictures, and posts nothing.

## Planned posts

The owner plans other pubmats on `/admin`, Posts: a picture, a caption, where and when. GitHub runs `ad/post-pubmats.mjs` about every 15 minutes (`.github/workflows/posts.yml`), and it posts what is due. But GitHub skips most of those starts: on 2026-12-27 they were 3 to 7 hours apart, so a post can go out hours after its time. For one that must be on time, start the workflow by hand. A post that fails is tried three times, and the reason shows on `/admin`. The site lets in only this job, by a note that GitHub signs for it (`src/lib/github-job.ts`), so there is no password for it. If the workflow file or the repo is renamed, change the names there too.

Both jobs talk to Meta through `ad/meta.mjs`, and only to the Chouchou Page and @mychouchou.fans.

## The key for both

It needs the secret `META_TOKEN` in the settings of the GitHub repo (Secrets and variables, Actions). Without it, nothing is posted. To stop the posts: Actions, Birthday posts or Planned posts, the three dots, Disable workflow. GitHub also stops it by itself, with an email, when the repo has had no changes for 60 days.
