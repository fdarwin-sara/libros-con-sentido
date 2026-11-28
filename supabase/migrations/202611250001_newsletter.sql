BEGIN;

CREATE SCHEMA IF NOT EXISTS newsletter;
REVOKE ALL ON SCHEMA newsletter FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS newsletter.subscribers (
  email text PRIMARY KEY,
  consent_version text NOT NULL,
  subscribed_at timestamptz NOT NULL,
  CONSTRAINT subscribers_email_length CHECK (char_length(email) BETWEEN 3 AND 254)
);

ALTER TABLE newsletter.subscribers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE newsletter.subscribers FROM PUBLIC, anon, authenticated;

COMMIT;
