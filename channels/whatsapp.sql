-- Separate from Phase 8. Apply only to disposable test databases.
CREATE TABLE IF NOT EXISTS wa_probe (
  event_key TEXT PRIMARY KEY,
  received INTEGER NOT NULL,
  attempted INTEGER NOT NULL,
  reply_key TEXT UNIQUE,
  state TEXT NOT NULL CHECK (state IN ('claimed','expired','uncertain','accepted','sent','delivered','failed'))
);
CREATE INDEX IF NOT EXISTS wa_probe_time ON wa_probe(attempted);
