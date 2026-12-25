-- People the owner lets help, and what they may do. Checked on the server for every request.
CREATE TABLE helpers (
  user_id TEXT NOT NULL PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('moderator', 'contributor')),
  since INTEGER NOT NULL DEFAULT (unixepoch())
) WITHOUT ROWID;

-- What contributors send. Nothing here shows on the site until the owner uses it.
-- A waiting photo's files are in R2 as waiting/<id>-1200.webp and waiting/<id>-480.webp, which no public address serves.
CREATE TABLE suggestions (
  id TEXT NOT NULL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('photo', 'fact', 'mistake', 'translation')),
  about TEXT NOT NULL,
  text TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT '',
  bytes INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting', 'used', 'no')),
  sent_at INTEGER NOT NULL DEFAULT (unixepoch())
) WITHOUT ROWID;
CREATE INDEX suggestions_by_user ON suggestions (user_id, sent_at);

-- Which moderator hid a nickname. Empty when the owner did, and then only the owner can show it again.
ALTER TABLE hidden_fans ADD COLUMN by_user TEXT REFERENCES "user" ("id") ON DELETE SET NULL;
