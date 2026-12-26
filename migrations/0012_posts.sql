-- Pubmats the owner plans for Facebook and Instagram. The picture is in R2 as posts/<id>.webp.
-- Each place is 'off' (not chosen), 'wait' or 'up'. After three failed tries a post stops, until the owner says to try again.
CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  caption TEXT NOT NULL,
  facebook TEXT NOT NULL CHECK (facebook IN ('off', 'wait', 'up')),
  instagram TEXT NOT NULL CHECK (instagram IN ('off', 'wait', 'up')),
  due_at INTEGER NOT NULL,
  bytes INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  problem TEXT NOT NULL DEFAULT '',
  CHECK (facebook <> 'off' OR instagram <> 'off')
);
