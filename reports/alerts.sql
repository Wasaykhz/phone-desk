-- Apply after reports/schema.sql. No new copy of mail text, titles or sender details.
CREATE TABLE IF NOT EXISTS report_alerts (
 ref TEXT PRIMARY KEY REFERENCES report_items(ref) ON DELETE CASCADE,
 opens INTEGER NOT NULL,
 closes INTEGER NOT NULL,
 batch INTEGER,
 state TEXT NOT NULL DEFAULT 'queued' CHECK(state IN
 ('queued','reserved','android','discord','retry','failed','uncertain','digest','closed','expired'))
);
CREATE INDEX IF NOT EXISTS alert_ready ON report_alerts(batch, opens, closes);
CREATE INDEX IF NOT EXISTS report_unread ON report_items(request, expires);
