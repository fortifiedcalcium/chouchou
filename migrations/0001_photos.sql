-- One row per photo slot. The files live in R2 as <slot>/<version>-1200.webp and <slot>/<version>-480.webp.
CREATE TABLE photos (
  slot TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  bytes INTEGER NOT NULL CHECK (bytes > 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
