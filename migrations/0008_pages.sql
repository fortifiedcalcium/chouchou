-- What the owner or contributors wrote for a group or member page: a text, albums and a source, as JSON (src/lib/page-rules.ts).
-- `about` is a group's slug or a member's id. A page that is not shown keeps its words, but visitors do not get them.
CREATE TABLE pages (
  about TEXT NOT NULL PRIMARY KEY,
  content TEXT NOT NULL,
  shown INTEGER NOT NULL DEFAULT 1,
  posted_at INTEGER NOT NULL DEFAULT (unixepoch())
) WITHOUT ROWID;

-- Work that is not on the site. One draft for each person and page. Without a user it is the owner's own.
-- Only 'sent' ones show on /admin. `version` changes with every save, so the owner posts exactly what they saw.
CREATE TABLE page_drafts (
  id TEXT NOT NULL PRIMARY KEY,
  about TEXT NOT NULL,
  user_id TEXT REFERENCES "user" ("id") ON DELETE CASCADE,
  content TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'sent', 'no')),
  version TEXT NOT NULL,
  saved_at INTEGER NOT NULL DEFAULT (unixepoch())
) WITHOUT ROWID;
CREATE UNIQUE INDEX page_drafts_one_each ON page_drafts (about, COALESCE(user_id, ''));

-- Photos in drafts. The files are in R2 as waiting/<id>-1200.webp and waiting/<id>-480.webp, which no public address serves.
CREATE TABLE page_photos (
  id TEXT NOT NULL PRIMARY KEY,
  about TEXT NOT NULL,
  user_id TEXT REFERENCES "user" ("id") ON DELETE CASCADE,
  bytes INTEGER NOT NULL CHECK (bytes > 0),
  made_at INTEGER NOT NULL DEFAULT (unixepoch())
) WITHOUT ROWID;
CREATE INDEX page_photos_by_page ON page_photos (about, user_id);
