-- A contributor can look after many groups, and a group can have several people (owner's wish, 2026-12-27).
-- SQLite cannot change a primary key, so the table is made again with everyone in it.
CREATE TABLE keepers_new (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  group_id TEXT NOT NULL,
  credit INTEGER NOT NULL DEFAULT 0 CHECK (credit IN (0, 1)),
  yes INTEGER NOT NULL DEFAULT 0 CHECK (yes IN (0, 1)),
  since INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (user_id, group_id)
) WITHOUT ROWID;
INSERT INTO keepers_new (user_id, group_id, credit, yes, since) SELECT user_id, group_id, credit, yes, since FROM keepers;
DROP TABLE keepers;
ALTER TABLE keepers_new RENAME TO keepers;
