-- Form rate limiting (server/rate-limit.ts). One row per visitor, form and time window.
-- "key" is an HMAC, never an IP address. Expired rows are deleted by the daily purge.
CREATE TABLE IF NOT EXISTS rate_limits (
  key        text        PRIMARY KEY,
  count      integer     NOT NULL DEFAULT 1,
  expires_at timestamptz NOT NULL
);
