-- What each contributor wrote that went on the site, for their milestones. No words are kept here, only what kind of work it was.
-- `item` is the language of a story, or the id of an album.
CREATE TABLE page_credits (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  about TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('story', 'album')),
  item TEXT NOT NULL,
  PRIMARY KEY (user_id, about, kind, item)
) WITHOUT ROWID;
