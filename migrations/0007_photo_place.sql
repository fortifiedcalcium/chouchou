-- How the owner lined up each photo in its frame: "x y" in percent, and a zoom in percent. The photo file itself never changes.
ALTER TABLE photos ADD COLUMN place TEXT NOT NULL DEFAULT '50 0';
ALTER TABLE photos ADD COLUMN zoom INTEGER NOT NULL DEFAULT 100 CHECK (zoom BETWEEN 100 AND 300);
