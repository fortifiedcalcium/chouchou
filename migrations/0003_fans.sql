-- A fan's card: a nickname and an animal, never the name or email from Google.
-- `code` is random and is all that a link or QR code holds. Others can open the card only while `shared` is 1.
CREATE TABLE fans (
  user_id TEXT PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  nickname TEXT NOT NULL,
  animal TEXT NOT NULL,
  shared INTEGER NOT NULL DEFAULT 0 CHECK (shared IN (0, 1)),
  named_at INTEGER NOT NULL DEFAULT (unixepoch())
) WITHOUT ROWID;
CREATE INDEX fans_by_name_date ON fans (named_at DESC);

-- Nicknames the owner hid. Kept apart from the card, so deleting the card and making a new one does not undo it.
CREATE TABLE hidden_fans (user_id TEXT PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE) WITHOUT ROWID;

-- One row per pair. `other` has to accept before the two are friends.
CREATE TABLE friends (
  asker TEXT NOT NULL REFERENCES fans (user_id) ON DELETE CASCADE,
  other TEXT NOT NULL REFERENCES fans (user_id) ON DELETE CASCADE,
  accepted INTEGER NOT NULL DEFAULT 0 CHECK (accepted IN (0, 1)),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (asker, other),
  CHECK (asker <> other)
) WITHOUT ROWID;
CREATE INDEX friends_by_other ON friends (other, accepted);

CREATE TABLE blocks (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  blocked_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  PRIMARY KEY (user_id, blocked_id)
) WITHOUT ROWID;
CREATE INDEX blocks_by_blocked ON blocks (blocked_id);

-- Ready-made cheers: one per person for each member, each UTC day.
CREATE TABLE cheers (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  member_id TEXT NOT NULL,
  day TEXT NOT NULL,
  cheer TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch('subsec') * 1000),
  PRIMARY KEY (user_id, member_id, day)
) WITHOUT ROWID;
CREATE INDEX cheers_latest ON cheers (member_id, created_at DESC);

-- Totals, so that showing a member's cheers does not read every cheer ever sent.
CREATE TABLE cheer_counts (
  member_id TEXT NOT NULL,
  cheer TEXT NOT NULL,
  total INTEGER NOT NULL,
  PRIMARY KEY (member_id, cheer)
) WITHOUT ROWID;
CREATE TRIGGER cheer_added AFTER INSERT ON cheers BEGIN
  INSERT INTO cheer_counts VALUES (NEW.member_id, NEW.cheer, 1) ON CONFLICT DO UPDATE SET total = total + 1;
END;
CREATE TRIGGER cheer_removed AFTER DELETE ON cheers BEGIN
  UPDATE cheer_counts SET total = total - 1 WHERE member_id = OLD.member_id AND cheer = OLD.cheer;
END;
CREATE TRIGGER cheer_changed AFTER UPDATE OF cheer ON cheers WHEN NEW.cheer <> OLD.cheer BEGIN
  UPDATE cheer_counts SET total = total - 1 WHERE member_id = OLD.member_id AND cheer = OLD.cheer;
  INSERT INTO cheer_counts VALUES (NEW.member_id, NEW.cheer, 1) ON CONFLICT DO UPDATE SET total = total + 1;
END;
