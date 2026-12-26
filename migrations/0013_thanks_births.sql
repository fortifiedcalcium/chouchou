-- Which pages each contributor helped with, so the page can thank them. No words are kept here.
CREATE TABLE page_helps (
  about TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  PRIMARY KEY (about, user_id)
) WITHOUT ROWID;
-- 1 only when the contributor ticked that their nickname may show on those pages.
ALTER TABLE helpers ADD COLUMN credit INTEGER NOT NULL DEFAULT 0 CHECK (credit IN (0, 1));
-- Work from before this table. No photo from a contributor was used yet, and photos name a photo space, not a page.
INSERT OR IGNORE INTO page_helps (about, user_id) SELECT about, user_id FROM suggestions WHERE state = 'used' AND kind <> 'photo' AND about <> 'site';
INSERT OR IGNORE INTO page_helps (about, user_id) SELECT about, user_id FROM page_credits;

-- Birthdays the owner accepted or changed on the site, as year-month-day. A job on GitHub puts them in the site's files (scripts/take-births.mjs).
CREATE TABLE births (
  about TEXT NOT NULL PRIMARY KEY,
  born TEXT NOT NULL
) WITHOUT ROWID;
