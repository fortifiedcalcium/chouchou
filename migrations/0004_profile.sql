-- How a fan dresses up their profile and card. Every value comes from a fixed list in src/lib/fan-rules.ts, never free text.
-- These only add columns, so the site works the same before and after.
ALTER TABLE fans ADD COLUMN color TEXT NOT NULL DEFAULT 'pink';
ALTER TABLE fans ADD COLUMN wears TEXT NOT NULL DEFAULT 'none';
ALTER TABLE fans ADD COLUMN says TEXT NOT NULL DEFAULT 'none';
-- One member the fan chose to show, as 'izna/mai'. Not taken from their votes.
ALTER TABLE fans ADD COLUMN favorite TEXT;
