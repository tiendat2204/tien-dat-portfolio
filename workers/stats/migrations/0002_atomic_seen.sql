-- Dedupe mark and counters in one statement: inserting a new `seen` row bumps both counters
-- through the trigger, so a failure leaves neither behind. `seen` only holds today's marks.
DROP TABLE seen;

CREATE TABLE seen (
  h    TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  key  TEXT NOT NULL,
  day  TEXT NOT NULL
) WITHOUT ROWID;

CREATE INDEX seen_day ON seen (day);

CREATE TRIGGER seen_count AFTER INSERT ON seen
BEGIN
  INSERT OR IGNORE INTO totals (kind, key, n) VALUES (NEW.kind, NEW.key, 0);
  UPDATE totals SET n = n + 1 WHERE kind = NEW.kind AND key = NEW.key;
  INSERT OR IGNORE INTO daily (kind, key, day, n) VALUES (NEW.kind, NEW.key, NEW.day, 0);
  UPDATE daily SET n = n + 1 WHERE kind = NEW.kind AND key = NEW.key AND day = NEW.day;
END;
