-- One chat for the owner, moderators and contributors. Without a user it is the owner. `role` is what the writer was at the time.
CREATE TABLE team_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT REFERENCES "user" ("id") ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'moderator', 'contributor')),
  text TEXT NOT NULL,
  sent_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX team_messages_by_user ON team_messages (user_id, sent_at);
