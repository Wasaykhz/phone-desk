-- Report storage schema. Keep private and apply before enabling collection.
CREATE TABLE IF NOT EXISTS report_items (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  ref TEXT UNIQUE NOT NULL,
  origin TEXT NOT NULL CHECK(origin IN ('linkedin','gmail')),
  score INTEGER NOT NULL,
  received INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  payload TEXT NOT NULL,
  request TEXT,
  handed INTEGER
);
CREATE INDEX IF NOT EXISTS report_priority ON report_items(request,score DESC,received DESC);
CREATE INDEX IF NOT EXISTS report_expiry ON report_items(expires);
CREATE TABLE IF NOT EXISTS report_events (
  ref TEXT PRIMARY KEY, stamp INTEGER NOT NULL, partial INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS report_time ON report_events(stamp);
