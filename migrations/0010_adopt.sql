-- Who looks after which group. One group for each person, and one person for each group once the owner said yes.
-- `credit` is 1 only when the person ticked that their nickname may show on the group's page.
CREATE TABLE keepers (
  user_id TEXT NOT NULL PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  group_id TEXT NOT NULL,
  credit INTEGER NOT NULL DEFAULT 0 CHECK (credit IN (0, 1)),
  yes INTEGER NOT NULL DEFAULT 0 CHECK (yes IN (0, 1)),
  since INTEGER NOT NULL DEFAULT (unixepoch())
) WITHOUT ROWID;
CREATE UNIQUE INDEX keepers_by_group ON keepers (group_id) WHERE yes = 1;
