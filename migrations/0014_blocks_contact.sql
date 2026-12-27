-- A block keeps the card as it was that day. The block list shows only this, so a fan's new code or new nickname never reaches someone who blocked them.
ALTER TABLE blocks ADD COLUMN code TEXT;
ALTER TABLE blocks ADD COLUMN nickname TEXT;
ALTER TABLE blocks ADD COLUMN animal TEXT NOT NULL DEFAULT 'bunny';
-- Older blocks get a made-up code and no name: they can be undone, and say nothing about the card as it is now.
UPDATE blocks SET code = lower(hex(randomblob(8)));

-- Messages from the Contact page. Anyone can write, also without an account, so nothing here says who sent it unless they gave an email address.
CREATE TABLE messages (
  id TEXT NOT NULL PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('photo', 'fact', 'fan', 'other')),
  -- The code of a fan card, when the message is about that fan.
  card TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
  sent_at INTEGER NOT NULL DEFAULT (unixepoch())
) WITHOUT ROWID;
CREATE INDEX messages_by_date ON messages (sent_at DESC);
