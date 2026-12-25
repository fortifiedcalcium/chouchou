-- Applications to help run Chouchou, one per person. Only the owner reads them, on /admin.
-- Deleting an account deletes its application too.
CREATE TABLE applications (
  user_id TEXT NOT NULL PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('moderator', 'contributor')),
  helps TEXT NOT NULL DEFAULT '[]',
  languages TEXT NOT NULL DEFAULT '[]',
  why TEXT NOT NULL,
  -- The owner's own mark. Nobody else sees it.
  mark TEXT NOT NULL DEFAULT 'new' CHECK (mark IN ('new', 'yes', 'no')),
  sent_at INTEGER NOT NULL DEFAULT (unixepoch())
) WITHOUT ROWID;
