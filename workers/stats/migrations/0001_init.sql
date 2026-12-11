-- Running total per thing: what the site shows.
CREATE TABLE totals (
  kind TEXT NOT NULL,
  key  TEXT NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (kind, key)
) WITHOUT ROWID;

-- Per-day counts, kept for later charts.
CREATE TABLE daily (
  kind TEXT NOT NULL,
  key  TEXT NOT NULL,
  day  TEXT NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (kind, key, day)
) WITHOUT ROWID;

-- Salted hash of visitor + thing + day, so a reload does not count twice. Pruned daily.
CREATE TABLE seen (
  h   TEXT PRIMARY KEY,
  day TEXT NOT NULL
) WITHOUT ROWID;

CREATE INDEX seen_day ON seen (day);
