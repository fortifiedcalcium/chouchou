# The Chouchou ad

A 21 second vertical film (1080 × 1920, 60 pictures a second) of the real site. To make it again, with Playwright, FFmpeg and Python with numpy:

1. `npm run build && npx next start -p 3100`, then `node ad/capture.mjs` takes pictures of the site.
2. `python3 ad/sound.py` makes the music and sounds.
3. `node ad/render.mjs chouchou-ad.mp4` draws the film. All timing is in `ad/stage.html`.

- The music and sounds are made by `sound.py`. Nobody else's recording is used.
- No photos of members. Where the site says "Photo", the film shows the member's animal instead.
- The birthdays are as they were on 2026-12-25.
